// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({
  flashesApi: { getFlashes: vi.fn() },
}));

vi.mock("~/lib/api.flashcastr.app/globalFlashes", () => ({
  globalFlashesApi: { getGlobalFlashes: vi.fn() },
}));

import { DEFAULT_STALE_TIME_MS } from "~/lib/queryClient";
import Feed from "./Feed";
import { FETCH } from "~/lib/constants";
import { globalFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
import { parseFlash, parseFlashFeedItem, type Flash } from "~/lib/flash";

const getFlashes = vi.mocked(flashesApi.getFlashes);
const getGlobalFlashes = vi.mocked(globalFlashesApi.getGlobalFlashes);

function flashBy(player: string, userFid: number, flashId = 1): Flash {
  return parseFlashFeedItem({
    user_fid: userFid,
    user_pfp_url: "",
    user_username: userFid ? player : "",
    cast_hash: "",
    flash: { flash_id: String(flashId), player, city: "PA", timestamp: "1700000000", img: "", image_url: null },
  });
}

function renderFeed(props: React.ComponentProps<typeof Feed>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: DEFAULT_STALE_TIME_MS } } });
  return render(
    <QueryClientProvider client={client}>
      <Feed {...props} />
    </QueryClientProvider>
  );
}

describe("Feed search filter", () => {
  beforeEach(() => {
    push.mockReset();
    getFlashes.mockReset();
    getGlobalFlashes.mockReset();
  });
  afterEach(cleanup);

  it("queries flashes by player name and ignores the unfiltered initial data", async () => {
    getGlobalFlashes.mockResolvedValue({
      items: [parseFlash({ flash_id: "7", player: "INVADER_X", city: "PA", text: "", img: "", timestamp: "1700000000", image_url: null })],
      hasNext: false,
    });
    renderFeed({ initialFlashes: [flashBy("someone_else", 9)], search: "INVADER_X" });

    expect(await screen.findByText(/INVADER_X/, { selector: "span, div, a, p" })).not.toBeNull();
    expect(getGlobalFlashes).toHaveBeenCalledWith(1, expect.any(Number), null, "INVADER_X");
    expect(screen.queryByText(/someone_else/)).toBeNull();
  });

  it("falls back to the Farcaster username when no player matches", async () => {
    getGlobalFlashes.mockResolvedValue({ items: [], hasNext: false });
    getFlashes.mockResolvedValue([flashBy("farcaster_name", 5)]);
    renderFeed({ initialFlashes: [], search: "farcaster_name" });

    await waitFor(() => expect(getFlashes).toHaveBeenCalledWith(1, expect.any(Number), undefined, "farcaster_name"));
  });

  it("shows the active filter with a control that clears it", async () => {
    getGlobalFlashes.mockResolvedValue({ items: [], hasNext: false });
    getFlashes.mockResolvedValue([]);
    const onClearSearch = vi.fn();
    renderFeed({ initialFlashes: [], search: "INVADER_X", onClearSearch });

    fireEvent.click(await screen.findByRole("button", { name: /clear/i }));
    expect(screen.getByText(/INVADER_X/)).not.toBeNull();
    expect(onClearSearch).toHaveBeenCalled();
  });

  it("links a player without a Farcaster account to the filtered feed", async () => {
    getFlashes.mockResolvedValue([flashBy("NOFID", 0)]);
    renderFeed({ initialFlashes: [flashBy("NOFID", 0)] });

    const link = await screen.findByRole("link", { name: "View profile of NOFID" });
    expect(link.getAttribute("href")).toBe("/?search=NOFID");
  });

  it("fetches the feed itself when the server handed over an empty list", async () => {
    getFlashes.mockResolvedValue([flashBy("RECOVERED", 3)]);
    renderFeed({ initialFlashes: [] });

    expect(screen.queryByText(/NO FLASHES FOUND/)).toBeNull();
    expect(await screen.findByText(/RECOVERED/)).not.toBeNull();
    expect(getFlashes).toHaveBeenCalledTimes(1);
  });

  it("does not refetch when the server handed over flashes", async () => {
    renderFeed({ initialFlashes: [flashBy("SERVED", 3)] });

    expect(await screen.findByText(/SERVED/)).not.toBeNull();
    expect(getFlashes).not.toHaveBeenCalled();
  });
});

describe("Feed server flashes age", () => {
  const now = new Date("2026-01-01T12:00:00Z");
  const minutesAgo = (minutes: number) => now.getTime() - minutes * 60_000;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(now);
    getFlashes.mockReset();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("fetches page 1 on mount when the server flashes are older than the stale time", async () => {
    getFlashes.mockResolvedValue([flashBy("CURRENT", 4)]);
    renderFeed({ initialFlashes: [flashBy("CACHED", 3)], initialFlashesFetchedAt: minutesAgo(6) });

    expect(await screen.findByText(/CURRENT/)).not.toBeNull();
    expect(getFlashes).toHaveBeenCalledTimes(1);
    expect(getFlashes).toHaveBeenCalledWith(1, expect.any(Number), undefined, undefined);
  });

  it("sends no feed request on mount when the server flashes are within the stale time", async () => {
    renderFeed({ initialFlashes: [flashBy("RECENT", 3)], initialFlashesFetchedAt: minutesAgo(1) });

    expect(await screen.findByText(/RECENT/)).not.toBeNull();
    expect(getFlashes).not.toHaveBeenCalled();
  });
});

describe("Feed refresh of a full stale page", () => {
  const sixMinutesAgo = () => Date.now() - DEFAULT_STALE_TIME_MS - 60_000;
  const fullPage = (player: string, firstId: number) =>
    Array.from({ length: FETCH.LIMIT }, (_, index) => flashBy(player, 3, firstId + index));
  const later = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 20));

  beforeEach(() => {
    getFlashes.mockReset();
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        private isConnected = true;
        constructor(private onIntersect: (entries: { isIntersecting: boolean }[]) => void) {}
        observe() {
          queueMicrotask(() => this.isConnected && this.onIntersect([{ isIntersecting: true }]));
        }
        disconnect() {
          this.isConnected = false;
        }
      }
    );
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("refreshes page 1 before infinite scroll asks for page 2", async () => {
    getFlashes.mockImplementation((page) => later(page === 1 ? fullPage("CURRENT", 100) : []));
    renderFeed({ initialFlashes: fullPage("CACHED", 1), initialFlashesFetchedAt: sixMinutesAgo() });

    await waitFor(() => expect(getFlashes.mock.calls.map(([page]) => page)).toEqual([1, 2]));
    expect(await screen.findAllByRole("link", { name: "View profile of CURRENT" })).toHaveLength(FETCH.LIMIT);
    expect(screen.queryByRole("link", { name: "View profile of CACHED" })).toBeNull();
  });

  it("retries page 1 when the refresh on mount failed", async () => {
    getFlashes.mockRejectedValue(new Error("down"));
    renderFeed({ initialFlashes: fullPage("CACHED", 1), initialFlashesFetchedAt: sixMinutesAgo() });
    const retry = await screen.findByRole("button", { name: "RETRY" });

    getFlashes.mockReset().mockResolvedValue([flashBy("CURRENT", 3, 100)]);
    fireEvent.click(retry);

    expect(await screen.findByRole("link", { name: "View profile of CURRENT" })).not.toBeNull();
    expect(getFlashes.mock.calls[0][0]).toBe(1);
  });
});

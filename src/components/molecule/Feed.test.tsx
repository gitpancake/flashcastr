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
import { globalFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
import { parseFlash, parseFlashFeedItem, type Flash } from "~/lib/flash";

const getFlashes = vi.mocked(flashesApi.getFlashes);
const getGlobalFlashes = vi.mocked(globalFlashesApi.getGlobalFlashes);

function flashBy(player: string, userFid: number): Flash {
  return parseFlashFeedItem({
    user_fid: userFid,
    user_pfp_url: "",
    user_username: userFid ? player : "",
    cast_hash: "",
    flash: { flash_id: "1", player, city: "PA", timestamp: "1700000000", img: "", image_url: null },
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

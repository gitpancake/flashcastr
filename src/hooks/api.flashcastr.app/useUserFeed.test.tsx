// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";

const flashesApi = vi.hoisted(() => ({ getFlashes: vi.fn() }));
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({ flashesApi }));
vi.mock("~/lib/api.flashcastr.app/globalFlashes", () => ({ globalFlashesApi: {} }));

import { FIRST_FEED_PAGE } from "~/lib/feedPage";
import { useUserFeed } from "./useUserFeed";

describe("useUserFeed", () => {
  it("requests a profile's first page once when the profile and its feed both read it", async () => {
    flashesApi.getFlashes.mockResolvedValue([]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60_000 } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const profile = renderHook(() => useUserFeed(7), { wrapper });
    const feed = renderHook(() => useUserFeed(7), { wrapper });
    await waitFor(() => expect(profile.result.current.isSuccess).toBe(true));
    await waitFor(() => expect(feed.result.current.isSuccess).toBe(true));

    expect(flashesApi.getFlashes).toHaveBeenCalledTimes(1);
  });

  it("refetches seeded data that is older than the stale time", async () => {
    flashesApi.getFlashes.mockReset().mockResolvedValue([]);
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60_000 } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const seeded = { pages: [{ items: [], viaFarcasterUsername: false }], pageParams: [FIRST_FEED_PAGE] };

    renderHook(() => useUserFeed(7, undefined, seeded, true, Date.now() - 120_000), { wrapper });

    await waitFor(() => expect(flashesApi.getFlashes).toHaveBeenCalledTimes(1));
  });
});

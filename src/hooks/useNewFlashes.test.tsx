// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useNewFlashes } from "./useNewFlashes";

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function setVisibility(state: "visible" | "hidden") {
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => state });
  document.dispatchEvent(new Event("visibilitychange"));
}

afterEach(() => setVisibility("visible"));

describe("useNewFlashes", () => {
  it("counts the polled flashes the list does not hold yet, across two polls", async () => {
    const fetchLatestIds = vi
      .fn<() => Promise<number[]>>()
      .mockResolvedValueOnce([4, 3, 2])
      .mockResolvedValue([5, 4, 3]);

    const { result } = renderHook(
      () => useNewFlashes({ queryKey: ["poll-a"], fetchLatestIds, loadedIds: [3, 2, 1], intervalMs: 300 }),
      { wrapper }
    );

    await waitFor(() => expect(result.current.newCount).toBe(1));
    await waitFor(() => expect(result.current.newCount).toBe(2));
  });

  it("reports zero when the list already holds everything polled", async () => {
    const fetchLatestIds = vi.fn<() => Promise<number[]>>().mockResolvedValue([3, 2]);

    const { result } = renderHook(
      () => useNewFlashes({ queryKey: ["poll-b"], fetchLatestIds, loadedIds: [3, 2, 1], intervalMs: 20 }),
      { wrapper }
    );

    await waitFor(() => expect(fetchLatestIds).toHaveBeenCalled());
    expect(result.current.newCount).toBe(0);
  });

  it("stops polling while the document is hidden", async () => {
    const fetchLatestIds = vi.fn<() => Promise<number[]>>().mockResolvedValue([3]);

    renderHook(
      () => useNewFlashes({ queryKey: ["poll-c"], fetchLatestIds, loadedIds: [3], intervalMs: 20 }),
      { wrapper }
    );
    await waitFor(() => expect(fetchLatestIds).toHaveBeenCalled());

    setVisibility("hidden");
    const callsWhenHidden = fetchLatestIds.mock.calls.length;
    await new Promise((resolve) => setTimeout(resolve, 120));

    expect(fetchLatestIds.mock.calls.length).toBe(callsWhenHidden);
  });
});

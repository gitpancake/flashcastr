// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";

const globalFlashesApi = vi.hoisted(() => ({ getGlobalFlashes: vi.fn() }));
vi.mock("~/lib/api.flashcastr.app/globalFlashes", () => ({ globalFlashesApi }));

import { useGlobalFlashes } from "./useGlobalFlashes";

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe("useGlobalFlashes", () => {
  it("keeps the previous city's results while the new city loads", async () => {
    globalFlashesApi.getGlobalFlashes.mockImplementation(async (_page: number, _limit: number, city: string | null) =>
      city === "Paris" ? { items: [{ flash_id: 1 }], hasNext: false } : new Promise(() => {})
    );
    const { result, rerender } = renderHook(({ city }) => useGlobalFlashes(city), {
      wrapper,
      initialProps: { city: "Paris" as string | null },
    });
    await waitFor(() => expect(result.current.data?.pages[0].items).toHaveLength(1));

    rerender({ city: "Tokyo" });

    expect(result.current.isPlaceholderData).toBe(true);
    expect(result.current.data?.pages[0].items).toHaveLength(1);
  });
});

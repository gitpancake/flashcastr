// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const { infiniteQuery, gridProps } = vi.hoisted(() => ({
  infiniteQuery: vi.fn(),
  gridProps: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("~/hooks/useUrlParam", async () => {
  const { useState } = await import("react");
  return { useUrlParam: <T,>(_key: string, defaultValue: T) => useState<T>(defaultValue) };
});
vi.mock("@tanstack/react-query", () => ({ useInfiniteQuery: infiniteQuery }));
vi.mock("~/hooks/useNewFlashes", () => ({ useNewFlashes: () => ({ newCount: 0 }) }));
vi.mock("~/components/molecule/FlashGrid", () => ({
  FlashGrid: (props: object) => {
    gridProps(props);
    return <div>GRID</div>;
  },
}));
vi.mock("~/hooks/api.flashcastr.app/useGetTrendingCities", () => ({
  useGetTrendingCities: () => ({ data: [], isError: false, refetch: vi.fn() }),
}));
vi.mock("~/hooks/api.flashcastr.app/useGetGlobalCities", () => ({
  useGetGlobalCities: () => ({ data: undefined, isLoading: false, isError: false, refetch: vi.fn() }),
}));

import { GlobalFlashes } from "./GlobalFlashes";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("GlobalFlashes when the city filter changes", () => {
  it("keeps the previous results while the new ones load", () => {
    infiniteQuery.mockReturnValue({ data: { pages: [] }, isLoading: false, isError: false, refetch: vi.fn() });
    render(<GlobalFlashes />);

    const { placeholderData } = infiniteQuery.mock.calls[0][0];
    const previous = { pages: [{ items: ["old"] }] };
    expect(placeholderData(previous)).toBe(previous);
  });

  it("marks the grid stale while showing previous results", () => {
    infiniteQuery.mockReturnValue({
      data: { pages: [] },
      isLoading: false,
      isPlaceholderData: true,
      isError: false,
      refetch: vi.fn(),
    });
    render(<GlobalFlashes />);

    expect(gridProps.mock.calls[0][0].isStale).toBe(true);
  });
});

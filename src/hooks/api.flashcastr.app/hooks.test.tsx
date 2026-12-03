// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const flashesApi = vi.hoisted(() => ({
  getFlashes: vi.fn(),
  getFlashStats: vi.fn(),
  getLeaderboard: vi.fn(),
}));
const globalFlashesApi = vi.hoisted(() => ({
  getGlobalCities: vi.fn(),
  getTrendingCities: vi.fn(),
}));
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({ flashesApi }));
vi.mock("~/lib/api.flashcastr.app/globalFlashes", () => ({ globalFlashesApi }));

import { useGetFidFlashes } from "./useGetFidFlashes";
import { useGetFlashStats } from "./useGetFlashStats";
import { useGetLeaderboard } from "./useGetLeaderboard";
import { useGetGlobalCities } from "./useGetGlobalCities";
import { useGetTrendingCities } from "./useGetTrendingCities";

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("hooks surface failures", () => {
  it("useGetFidFlashes reports isError and no data when the request fails", async () => {
    flashesApi.getFlashes.mockRejectedValue(new Error("network"));
    const { result } = renderHook(() => useGetFidFlashes(1), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
  });

  it("useGetFidFlashes returns an empty array as success when there are none", async () => {
    flashesApi.getFlashes.mockResolvedValue([]);
    const { result } = renderHook(() => useGetFidFlashes(1), { wrapper });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([]);
  });

  it("useGetFlashStats reports isError instead of zeros", async () => {
    flashesApi.getFlashStats.mockRejectedValue(new Error("network"));
    const { result } = renderHook(() => useGetFlashStats(1), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.data).toBeUndefined();
  });

  it("useGetLeaderboard reports isError", async () => {
    flashesApi.getLeaderboard.mockRejectedValue(new Error("network"));
    const { result } = renderHook(() => useGetLeaderboard(100), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("useGetLeaderboard does not fetch while disabled", async () => {
    renderHook(() => useGetLeaderboard(100, false), { wrapper });
    await settle();
    expect(flashesApi.getLeaderboard).not.toHaveBeenCalled();
  });

  it("useGetGlobalCities fetches only when enabled and reports isError", async () => {
    globalFlashesApi.getGlobalCities.mockRejectedValue(new Error("network"));
    const disabled = renderHook(() => useGetGlobalCities(false), { wrapper });
    await settle();
    expect(globalFlashesApi.getGlobalCities).not.toHaveBeenCalled();
    disabled.unmount();

    const { result } = renderHook(() => useGetGlobalCities(true), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });

  it("useGetTrendingCities reports isError", async () => {
    globalFlashesApi.getTrendingCities.mockRejectedValue(new Error("network"));
    const { result } = renderHook(() => useGetTrendingCities(), { wrapper });
    await waitFor(() => expect(result.current.isError).toBe(true));
  });
});

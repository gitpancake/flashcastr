// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";

const flashesApi = vi.hoisted(() => ({ getProgress: vi.fn() }));
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({ flashesApi }));

import { useGetProgress } from "./useGetProgress";

describe("useGetProgress when the range changes", () => {
  it("keeps the previous range's data, flagged as placeholder, until the new range arrives", async () => {
    flashesApi.getProgress.mockImplementation(async (_fid: number, days: number) => {
      if (days === 7) return [{ date: "7d", count: 1 }];
      await new Promise((resolve) => setTimeout(resolve, 50));
      return [{ date: "14d", count: 2 }];
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result, rerender } = renderHook(({ days }) => useGetProgress(1, days), {
      wrapper,
      initialProps: { days: 7 },
    });
    await waitFor(() => expect(result.current.data).toEqual([{ date: "7d", count: 1 }]));

    rerender({ days: 14 });
    expect(result.current.data).toEqual([{ date: "7d", count: 1 }]);
    expect(result.current.isPlaceholderData).toBe(true);

    await waitFor(() => expect(result.current.data).toEqual([{ date: "14d", count: 2 }]));
    expect(result.current.isPlaceholderData).toBe(false);
  });

  it("drops the previous data when the user changes, so one user never sees another's progress", async () => {
    flashesApi.getProgress.mockImplementation(async (fid: number) => {
      if (fid === 1) return [{ date: "u1", count: 1 }];
      await new Promise((resolve) => setTimeout(resolve, 50));
      return [{ date: "u2", count: 2 }];
    });
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    const { result, rerender } = renderHook(({ fid }) => useGetProgress(fid, 7), {
      wrapper,
      initialProps: { fid: 1 },
    });
    await waitFor(() => expect(result.current.data).toEqual([{ date: "u1", count: 1 }]));

    rerender({ fid: 2 });
    expect(result.current.data).toBeUndefined();
  });
});

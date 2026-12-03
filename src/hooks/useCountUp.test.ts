// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCountUp } from "./useCountUp";

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("useCountUp", () => {
  it("counts from 0 to the target in whole steps", () => {
    stubReducedMotion(false);
    const { result } = renderHook(() => useCountUp(100, { steps: 5, stepMs: 50 }));
    expect(result.current).toBe(0);

    const seen: number[] = [];
    for (let step = 0; step < 5; step++) {
      act(() => {
        vi.advanceTimersByTime(50);
      });
      seen.push(result.current);
    }
    expect(seen).toEqual([20, 40, 60, 80, 100]);
  });

  it("rounds each step to a whole number and lands exactly on the target", () => {
    stubReducedMotion(false);
    const { result } = renderHook(() => useCountUp(7, { steps: 3, stepMs: 10 }));
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(result.current).toBe(7);
  });

  it("shows the target immediately under reduced motion", () => {
    stubReducedMotion(true);
    const { result } = renderHook(() => useCountUp(42, { steps: 5, stepMs: 50 }));
    expect(result.current).toBe(42);
  });

  it("does not replay when the target changes after the first count", () => {
    stubReducedMotion(false);
    const { result, rerender } = renderHook(({ target }) => useCountUp(target, { steps: 2, stepMs: 10 }), {
      initialProps: { target: 10 },
    });
    act(() => {
      vi.advanceTimersByTime(20);
    });
    expect(result.current).toBe(10);
    rerender({ target: 30 });
    expect(result.current).toBe(30);
  });
});

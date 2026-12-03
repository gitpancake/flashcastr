// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSetupSkipped } from "./useSetupSkipped";

describe("useSetupSkipped", () => {
  beforeEach(() => localStorage.clear());

  it("starts not skipped", () => {
    const { result } = renderHook(() => useSetupSkipped());
    expect(result.current.isSkipped).toBe(false);
  });

  it("persists a skip across remounts", () => {
    const first = renderHook(() => useSetupSkipped());
    act(() => first.result.current.skip());
    first.unmount();

    const second = renderHook(() => useSetupSkipped());
    expect(second.result.current.isSkipped).toBe(true);
  });

  it("clears the skip when setup is opened again", () => {
    const { result } = renderHook(() => useSetupSkipped());
    act(() => result.current.skip());
    act(() => result.current.clearSkip());

    expect(result.current.isSkipped).toBe(false);
    expect(renderHook(() => useSetupSkipped()).result.current.isSkipped).toBe(false);
  });

  describe("when storage throws", () => {
    afterEach(() => vi.restoreAllMocks());

    it("still skips in memory and does not crash", () => {
      vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
        throw new Error("blocked");
      });
      vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
        throw new Error("blocked");
      });
      const { result } = renderHook(() => useSetupSkipped());
      expect(result.current.isSkipped).toBe(false);

      act(() => result.current.skip());

      expect(result.current.isSkipped).toBe(true);
    });
  });
});

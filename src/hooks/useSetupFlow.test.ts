// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useSetupFlow } from "./useSetupFlow";

describe("useSetupFlow", () => {
  beforeEach(() => localStorage.clear());

  it("remembers a skip and closes setup", () => {
    const { result } = renderHook(() => useSetupFlow(vi.fn()));
    act(() => result.current.open());
    act(() => result.current.skip());

    expect(result.current.isOpen).toBe(false);
    expect(result.current.isSkipped).toBe(true);
    expect(renderHook(() => useSetupFlow(vi.fn())).result.current.isSkipped).toBe(true);
  });

  it("forgets the skip when setup is opened again", () => {
    const { result } = renderHook(() => useSetupFlow(vi.fn()));
    act(() => result.current.skip());
    act(() => result.current.open());

    expect(result.current.isSkipped).toBe(false);
    expect(result.current.isOpen).toBe(true);
  });

  it("forgets the skip and notifies on complete", () => {
    const onLinked = vi.fn();
    const { result } = renderHook(() => useSetupFlow(onLinked));
    act(() => result.current.skip());
    act(() => result.current.complete());

    expect(onLinked).toHaveBeenCalledTimes(1);
    expect(result.current.isSkipped).toBe(false);
    expect(result.current.isOpen).toBe(false);
  });
});

// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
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
});

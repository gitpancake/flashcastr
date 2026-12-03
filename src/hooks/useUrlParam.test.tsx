// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
let currentSearchParams = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  usePathname: () => "/global",
  useSearchParams: () => currentSearchParams,
}));

import { useUrlParam } from "./useUrlParam";

afterEach(() => {
  cleanup();
  replace.mockClear();
  currentSearchParams = new URLSearchParams();
  window.history.replaceState(null, "", "/");
});

function setUrlQuery(query: string) {
  currentSearchParams = new URLSearchParams(query);
  window.history.replaceState(null, "", `/global?${query}`);
}

describe("useUrlParam", () => {
  it("returns the default when the param is absent", () => {
    const { result } = renderHook(() => useUrlParam<string>("sort", "flashes"));
    expect(result.current[0]).toBe("flashes");
  });

  it("reads the value from the URL", () => {
    setUrlQuery("sort=cities");
    const { result } = renderHook(() => useUrlParam<string>("sort", "flashes"));
    expect(result.current[0]).toBe("cities");
  });

  it("writes a non-default value to the URL without scrolling", () => {
    const { result } = renderHook(() => useUrlParam<string>("sort", "flashes"));
    act(() => result.current[1]("cities"));
    expect(replace).toHaveBeenCalledWith("/global?sort=cities", { scroll: false });
  });

  it("removes the param when set back to the default", () => {
    setUrlQuery("sort=cities&city=Paris");
    const { result } = renderHook(() => useUrlParam<string>("sort", "flashes"));
    act(() => result.current[1]("flashes"));
    expect(replace).toHaveBeenCalledWith("/global?city=Paris", { scroll: false });
  });

  it("keeps other params and drops the query string when none remain", () => {
    setUrlQuery("city=Paris");
    const { result } = renderHook(() => useUrlParam<string | null>("city", null));
    act(() => result.current[1](null));
    expect(replace).toHaveBeenCalledWith("/global", { scroll: false });
  });
});

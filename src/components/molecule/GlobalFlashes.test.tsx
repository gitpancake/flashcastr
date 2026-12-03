// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("~/hooks/useUrlParam", async () => {
  const { useState } = await import("react");
  return { useUrlParam: <T,>(_key: string, defaultValue: T) => useState<T>(defaultValue) };
});
vi.mock("@tanstack/react-query", () => ({
  useInfiniteQuery: () => ({ data: { pages: [] }, isLoading: false, isError: false, refetch: vi.fn() }),
}));
vi.mock("~/components/molecule/FlashGrid", () => ({ FlashGrid: () => <div>GRID</div> }));
vi.mock("~/hooks/api.flashcastr.app/useGetTrendingCities", () => ({ useGetTrendingCities: vi.fn() }));
vi.mock("~/hooks/api.flashcastr.app/useGetGlobalCities", () => ({ useGetGlobalCities: vi.fn() }));

import { GlobalFlashes } from "./GlobalFlashes";
import { useGetTrendingCities } from "~/hooks/api.flashcastr.app/useGetTrendingCities";
import { useGetGlobalCities } from "~/hooks/api.flashcastr.app/useGetGlobalCities";

const mockedTrending = vi.mocked(useGetTrendingCities);
const mockedCities = vi.mocked(useGetGlobalCities);

function mockCityQueries(cities: object, trending: object = {}) {
  mockedTrending.mockReturnValue({ data: [], isError: false, refetch: vi.fn(), ...trending } as unknown as ReturnType<typeof useGetTrendingCities>);
  mockedCities.mockReturnValue({ data: undefined, isLoading: false, isError: false, refetch: vi.fn(), ...cities } as unknown as ReturnType<typeof useGetGlobalCities>);
}

describe("GlobalFlashes city filters", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("requests all cities only after ALL CITIES is opened", () => {
    mockCityQueries({});
    render(<GlobalFlashes />);
    expect(mockedCities).toHaveBeenLastCalledWith(false);

    fireEvent.click(screen.getByText("ALL CITIES"));
    expect(mockedCities).toHaveBeenLastCalledWith(true);
  });

  it("shows an error with retry when the city list fails", () => {
    const refetch = vi.fn();
    mockCityQueries({ isError: true, refetch });
    render(<GlobalFlashes />);
    fireEvent.click(screen.getByText("ALL CITIES"));

    expect(screen.getByText("COULD NOT LOAD CITIES")).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "RETRY" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("shows a loading state while the city list loads", () => {
    mockCityQueries({ isLoading: true });
    render(<GlobalFlashes />);
    fireEvent.click(screen.getByText("ALL CITIES"));

    expect(screen.getByText("LOADING CITIES")).not.toBeNull();
  });

  it("shows an empty state when the backend has no cities", () => {
    mockCityQueries({ data: [] });
    render(<GlobalFlashes />);
    fireEvent.click(screen.getByText("ALL CITIES"));

    expect(screen.getByText("NO CITIES YET")).not.toBeNull();
  });

  it("shows an error with retry when trending cities fail", () => {
    const refetch = vi.fn();
    mockCityQueries({}, { data: undefined, isError: true, refetch });
    render(<GlobalFlashes />);

    expect(screen.getByText("COULD NOT LOAD TRENDING")).not.toBeNull();
  });
});

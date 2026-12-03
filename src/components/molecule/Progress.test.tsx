// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("~/hooks/useUrlParam", async () => {
  const { useState } = await import("react");
  return { useUrlParam: <T,>(_key: string, defaultValue: T) => useState<T>(defaultValue) };
});
vi.mock("~/components/ui/SlidingMarker", () => ({ SlidingMarker: () => null }));
vi.mock("~/hooks/api.flashcastr.app/useGetProgress", () => ({ useGetProgress: vi.fn() }));

import { Progress } from "./Progress";
import { useGetProgress } from "~/hooks/api.flashcastr.app/useGetProgress";

const mockedProgress = vi.mocked(useGetProgress);
const userProgress = { fid: 1, username: "alice", totalFlashes: 3, citiesVisited: [] };

function mockProgress(result: object) {
  mockedProgress.mockReturnValue({
    data: [{ date: "2026-12-01", count: 2 }],
    isLoading: false,
    isPlaceholderData: false,
    error: null,
    refetch: vi.fn(),
    isFetching: false,
    ...result,
  } as unknown as ReturnType<typeof useGetProgress>);
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Progress when the range changes", () => {
  it("keeps the previous days visible, dimmed and busy, while the new range loads", () => {
    mockProgress({ isPlaceholderData: true });
    render(<Progress userProgress={userProgress} />);

    expect(screen.getByText("STATISTICS", { exact: false })).not.toBeNull();
    const content = screen.getByTestId("progress-content");
    expect(content.className).toContain("opacity-50");
    expect(content.getAttribute("aria-busy")).toBe("true");
  });

  it("is not dimmed once the data is current", () => {
    mockProgress({});
    render(<Progress userProgress={userProgress} />);

    expect(screen.getByTestId("progress-content").className).not.toContain("opacity-50");
  });

  it("labels the statistics by the days it actually shows", () => {
    mockProgress({ data: Array.from({ length: 7 }, (_, day) => ({ date: `2026-12-0${day + 1}`, count: 1 })) });
    render(<Progress userProgress={userProgress} />);

    expect(screen.getByText("(7 DAYS)", { exact: false })).not.toBeNull();
  });
});

describe("Progress heatmap", () => {
  it("fetches a year of days for the heatmap alongside the selected range", () => {
    mockProgress({});
    render(<Progress userProgress={userProgress} />);

    const requestedDays = mockedProgress.mock.calls.map(([, days]) => days);
    expect(requestedDays).toContain(365);
    expect(requestedDays).toContain(30);
  });

  it("shows the heatmap above the day list", () => {
    mockProgress({});
    render(<Progress userProgress={userProgress} />);

    const heatmap = screen.getByRole("region", { name: "Activity heatmap" });
    const content = screen.getByTestId("progress-content");
    expect(heatmap.compareDocumentPosition(content) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe("Progress headline stats", () => {
  it("count up from zero on first view", () => {
    mockProgress({ data: [{ date: "2026-12-01", count: 40 }] });
    render(<Progress userProgress={userProgress} />);

    expect(screen.getByTestId("stat-total-flashes").textContent).toBe("0");
  });

  it("show the final value at once under reduced motion", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
    mockProgress({ data: [{ date: "2026-12-01", count: 40 }] });
    render(<Progress userProgress={userProgress} />);

    expect(screen.getByTestId("stat-total-flashes").textContent).toBe("40");
    vi.unstubAllGlobals();
  });
});

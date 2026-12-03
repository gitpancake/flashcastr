// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeatmapCalendar } from "./HeatmapCalendar";

afterEach(cleanup);

const data = [
  { date: "2026-12-01", count: 4 },
  { date: "2026-12-03", count: 1 },
];

describe("HeatmapCalendar", () => {
  it("renders one cell per day in the window", () => {
    render(<HeatmapCalendar data={data} today="2026-12-03" days={365} />);
    expect(screen.getAllByRole("button")).toHaveLength(365);
  });

  it("summarises the window until a cell is tapped", () => {
    render(<HeatmapCalendar data={data} today="2026-12-03" days={365} />);
    expect(screen.getByTestId("heatmap-footer").textContent).toBe("5 FLASHES IN THE LAST 365 DAYS");
  });

  it("shows the date and count of a tapped cell, and clears on a second tap", () => {
    render(<HeatmapCalendar data={data} today="2026-12-03" days={365} />);
    const cell = screen.getByRole("button", { name: "Dec 1, 2026: 4 flashes" });
    fireEvent.click(cell);
    expect(screen.getByTestId("heatmap-footer").textContent).toBe("4 FLASHES ON DEC 1, 2026");
    fireEvent.click(cell);
    expect(screen.getByTestId("heatmap-footer").textContent).toContain("IN THE LAST 365 DAYS");
  });

  it("uses singular for one flash", () => {
    render(<HeatmapCalendar data={data} today="2026-12-03" days={365} />);
    fireEvent.click(screen.getByRole("button", { name: "Dec 3, 2026: 1 flash" }));
    expect(screen.getByTestId("heatmap-footer").textContent).toBe("1 FLASH ON DEC 3, 2026");
  });

  it("colours cells by level", () => {
    render(<HeatmapCalendar data={data} today="2026-12-03" days={365} />);
    expect(screen.getByRole("button", { name: "Dec 1, 2026: 4 flashes" }).className).toContain("bg-heat-2");
    expect(screen.getByRole("button", { name: "Dec 2, 2026: 0 flashes" }).className).toContain("bg-heat-0");
  });

  it("starts scrolled to the most recent week", () => {
    const widthSpy = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(900);
    render(<HeatmapCalendar data={data} today="2026-12-03" days={365} />);
    expect(screen.getByTestId("heatmap-scroller").scrollLeft).toBe(900);
    widthSpy.mockRestore();
  });
});

import { describe, expect, it } from "vitest";
import { buildHeatmapWeeks, heatLevel, toDayKey } from "./heatmap";

describe("heatLevel", () => {
  it.each([
    [0, 0],
    [1, 1],
    [2, 1],
    [3, 2],
    [5, 2],
    [6, 3],
    [10, 3],
    [11, 4],
    [40, 4],
  ])("maps %i flashes to level %i", (count, level) => {
    expect(heatLevel(count)).toBe(level);
  });
});

describe("toDayKey", () => {
  it("formats a local date as YYYY-MM-DD", () => {
    expect(toDayKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("buildHeatmapWeeks", () => {
  const today = "2026-12-03";

  it("ends the last column on today and spans the requested days", () => {
    const weeks = buildHeatmapWeeks([], today, 365);
    const inRange = weeks.flat().filter((cell) => cell.inRange);
    expect(inRange).toHaveLength(365);
    expect(inRange[inRange.length - 1].key).toBe(today);
    expect(inRange[0].key).toBe("2025-12-04");
  });

  it("starts weeks on Monday, so Thursday 2026-12-03 sits in row 3", () => {
    const weeks = buildHeatmapWeeks([], today, 365);
    const lastWeek = weeks[weeks.length - 1];
    expect(lastWeek[3].key).toBe(today);
    expect(lastWeek[0].key).toBe("2026-11-30");
    expect(lastWeek[4].inRange).toBe(false);
  });

  it("places counts on their day keys regardless of the machine time zone", () => {
    const weeks = buildHeatmapWeeks(
      [
        { date: "2026-12-01", count: 4 },
        { date: "2026-12-03", count: 12 },
      ],
      today,
      365,
    );
    const byKey = new Map(weeks.flat().map((cell) => [cell.key, cell]));
    expect(byKey.get("2026-12-01")).toMatchObject({ count: 4, level: 2 });
    expect(byKey.get("2026-12-03")).toMatchObject({ count: 12, level: 4 });
    expect(byKey.get("2026-12-02")).toMatchObject({ count: 0, level: 0 });
  });

  it("ignores data outside the window", () => {
    const weeks = buildHeatmapWeeks([{ date: "2020-01-01", count: 9 }], today, 365);
    expect(weeks.flat().reduce((sum, cell) => sum + cell.count, 0)).toBe(0);
  });

  it("handles a window crossing a year and DST boundary", () => {
    const weeks = buildHeatmapWeeks([], "2026-03-30", 30);
    const keys = weeks.flat().filter((cell) => cell.inRange).map((cell) => cell.key);
    expect(new Set(keys).size).toBe(30);
    expect(keys[0]).toBe("2026-03-01");
  });
});

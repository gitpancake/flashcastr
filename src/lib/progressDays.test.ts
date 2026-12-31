import { afterEach, describe, expect, it } from "vitest";
import {
  calculateProgressStats,
  isSameLocalDay,
  parseDayKey,
} from "~/lib/progressDays";

const originalTz = process.env.TZ;

afterEach(() => {
  process.env.TZ = originalTz;
});

describe.each(["America/Los_Angeles", "Asia/Tokyo", "UTC"])(
  "parseDayKey in %s",
  (timeZone) => {
    it("keeps the calendar day of a date-only key", () => {
      process.env.TZ = timeZone;
      const parsed = parseDayKey("2026-12-03");
      expect(parsed.getFullYear()).toBe(2026);
      expect(parsed.getMonth()).toBe(11);
      expect(parsed.getDate()).toBe(3);
    });

    it("marks the key of the local today as today", () => {
      process.env.TZ = timeZone;
      const now = new Date(2026, 11, 3, 23, 30);
      expect(isSameLocalDay(parseDayKey("2026-12-03"), now)).toBe(true);
      expect(isSameLocalDay(parseDayKey("2026-12-02"), now)).toBe(false);
    });
  }
);

const day = (date: string, count: number) => ({ date, count });

describe("calculateProgressStats", () => {
  it("aggregates mixed-order days without changing the array or its entries", () => {
    const data = Object.freeze([
      Object.freeze(day("2026-12-02", 3)),
      Object.freeze(day("2026-12-01", 0)),
      Object.freeze(day("2026-12-03", 2)),
    ]);

    expect(calculateProgressStats(data)).toEqual({
      totalFlashes: 5,
      activeDays: 2,
      averagePerDay: "1.7",
      currentStreak: 2,
      longestStreak: 2,
    });
  });

  it.each([
    { counts: [2, 1, 0], current: 2, longest: 2 },
    { counts: [0, 1, 4], current: 2, longest: 2 },
    { counts: [0, 0, 4], current: 0, longest: 1 },
    { counts: [1, 0, 1, 1, 1], current: 1, longest: 3 },
    { counts: [1, 1, 1], current: 3, longest: 3 },
    { counts: [0], current: 0, longest: 0 },
  ])("calculates streaks for newest-first counts $counts", ({ counts, current, longest }) => {
    const data = counts.map((count, i) => day(`2026-12-0${counts.length - i}`, count));
    expect(calculateProgressStats(data)).toMatchObject({
      currentStreak: current,
      longestStreak: longest,
    });
  });

  it("returns zero statistics for no days", () => {
    expect(calculateProgressStats([])).toEqual({
      totalFlashes: 0,
      activeDays: 0,
      averagePerDay: "0.0",
      currentStreak: 0,
      longestStreak: 0,
    });
  });
});

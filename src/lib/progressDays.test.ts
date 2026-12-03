import { afterEach, describe, expect, it } from "vitest";
import {
  calculateCurrentStreak,
  calculateLongestStreak,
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

describe("calculateCurrentStreak", () => {
  it("counts consecutive active days from the newest", () => {
    const data = [day("2026-12-03", 2), day("2026-12-02", 1), day("2026-12-01", 0)];
    expect(calculateCurrentStreak(data)).toBe(2);
  });

  it("keeps the streak alive when today is still empty", () => {
    const data = [day("2026-12-03", 0), day("2026-12-02", 1), day("2026-12-01", 4)];
    expect(calculateCurrentStreak(data)).toBe(2);
  });

  it("is zero when the newest two days are empty", () => {
    const data = [day("2026-12-03", 0), day("2026-12-02", 0), day("2026-12-01", 4)];
    expect(calculateCurrentStreak(data)).toBe(0);
  });

  it("does not depend on input order", () => {
    const data = [day("2026-12-01", 1), day("2026-12-03", 1), day("2026-12-02", 1)];
    expect(calculateCurrentStreak(data)).toBe(3);
  });

  it("is zero for no data", () => {
    expect(calculateCurrentStreak([])).toBe(0);
  });
});

describe("calculateLongestStreak", () => {
  it("finds the longest run regardless of input order", () => {
    const data = [
      day("2026-12-05", 1),
      day("2026-12-04", 0),
      day("2026-12-03", 1),
      day("2026-12-02", 1),
      day("2026-12-01", 1),
    ];
    expect(calculateLongestStreak(data)).toBe(3);
  });

  it("is zero for no data", () => {
    expect(calculateLongestStreak([])).toBe(0);
  });
});

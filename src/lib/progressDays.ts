import type { DailyProgress } from "~/lib/api.flashcastr.app/flashes";

export function parseDayKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function isSameLocalDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function calculateProgressStats(data: readonly DailyProgress[]) {
  const days = [...data].sort((a, b) => a.date.localeCompare(b.date));
  let totalFlashes = 0;
  let activeDays = 0;
  let currentStreak = 0;
  let longestStreak = 0;

  for (const [index, { count }] of days.entries()) {
    totalFlashes += count;
    if (count > 0) {
      activeDays++;
      currentStreak++;
      longestStreak = Math.max(longestStreak, currentStreak);
    } else if (index < days.length - 1) {
      // An empty newest day still gives yesterday's streak a chance to continue.
      currentStreak = 0;
    }
  }

  const averagePerDay = days.length ? (totalFlashes / days.length).toFixed(1) : "0.0";
  return { totalFlashes, activeDays, averagePerDay, currentStreak, longestStreak };
}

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

function newestFirst(data: DailyProgress[]): DailyProgress[] {
  return [...data].sort((a, b) => b.date.localeCompare(a.date));
}

export function calculateCurrentStreak(data: DailyProgress[]): number {
  const days = newestFirst(data);
  const hasEmptyNewestDay = days.length > 0 && days[0].count === 0;
  const streakDays = hasEmptyNewestDay ? days.slice(1) : days;
  const firstEmptyIndex = streakDays.findIndex((day) => day.count === 0);
  return firstEmptyIndex === -1 ? streakDays.length : firstEmptyIndex;
}

export function calculateLongestStreak(data: DailyProgress[]): number {
  let longest = 0;
  let current = 0;
  for (const day of newestFirst(data)) {
    current = day.count > 0 ? current + 1 : 0;
    longest = Math.max(longest, current);
  }
  return longest;
}

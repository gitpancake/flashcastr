import type { DailyProgress } from "~/lib/api.flashcastr.app/flashes";

export interface HeatmapCell {
  key: string;
  count: number;
  level: number;
  inRange: boolean;
}

const DAY_MS = 86_400_000;

function keyToUtcMs(key: string): number {
  const [year, month, day] = key.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}

function utcMsToKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function toDayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function heatLevel(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 10) return 3;
  return 4;
}

export function buildHeatmapWeeks(data: DailyProgress[], today: string, days: number): HeatmapCell[][] {
  const counts = new Map(data.map((day) => [day.date, day.count]));
  const endMs = keyToUtcMs(today);
  const startMs = endMs - (days - 1) * DAY_MS;
  const mondayOffset = (new Date(startMs).getUTCDay() + 6) % 7;
  const firstColumnMs = startMs - mondayOffset * DAY_MS;
  const weekCount = Math.ceil((endMs - firstColumnMs) / DAY_MS / 7 + 1 / 7);

  return Array.from({ length: weekCount }, (_, week) =>
    Array.from({ length: 7 }, (_, row) => {
      const ms = firstColumnMs + (week * 7 + row) * DAY_MS;
      const key = utcMsToKey(ms);
      const inRange = ms >= startMs && ms <= endMs;
      const count = inRange ? (counts.get(key) ?? 0) : 0;
      return { key, count, level: heatLevel(count), inRange };
    }),
  );
}

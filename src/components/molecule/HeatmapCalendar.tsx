"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { DailyProgress } from "~/lib/api.flashcastr.app/flashes";
import { buildHeatmapWeeks, type HeatmapCell } from "~/lib/heatmap";
import { parseDayKey } from "~/lib/progressDays";

interface HeatmapCalendarProps {
  data: DailyProgress[];
  today: string;
  days: number;
}

const LEVEL_CLASSES = ["bg-heat-0", "bg-heat-1", "bg-heat-2", "bg-heat-3", "bg-heat-4"];
const CELL_PX = 12;
const GAP_PX = 3;

function formatDayLabel(key: string): string {
  return parseDayKey(key).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function pluralizeFlashes(count: number): string {
  return `${count} ${count === 1 ? "flash" : "flashes"}`;
}

export function HeatmapCalendar({ data, today, days }: HeatmapCalendarProps) {
  const weeks = useMemo(() => buildHeatmapWeeks(data, today, days), [data, today, days]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollLeft = scroller.scrollWidth;
  }, [weeks]);

  const cells = weeks.flat();
  const selectedCell = cells.find((cell) => cell.key === selectedKey);
  const total = cells.reduce((sum, cell) => sum + cell.count, 0);
  const footerText = selectedCell
    ? `${pluralizeFlashes(selectedCell.count)} ON ${formatDayLabel(selectedCell.key)}`.toUpperCase()
    : `${pluralizeFlashes(total)} IN THE LAST ${days} DAYS`.toUpperCase();

  const toggleCell = (cell: HeatmapCell) => setSelectedKey((current) => (current === cell.key ? null : cell.key));

  return (
    <section aria-label="Activity heatmap" className="mb-4 border-2 border-foreground bg-surface p-4">
      <div data-testid="heatmap-scroller" ref={scrollerRef} className="overflow-x-auto">
        <div className="flex" style={{ gap: GAP_PX, minWidth: weeks.length * (CELL_PX + GAP_PX) }}>
          {weeks.map((week) => (
            <div key={week[0].key} className="flex flex-1 flex-col" style={{ gap: GAP_PX }}>
              {week.map((cell) =>
                cell.inRange ? (
                  <button
                    key={cell.key}
                    type="button"
                    aria-label={`${formatDayLabel(cell.key)}: ${pluralizeFlashes(cell.count)}`}
                    aria-pressed={selectedKey === cell.key}
                    onClick={() => toggleCell(cell)}
                    className={`aspect-square w-full ${LEVEL_CLASSES[cell.level]} ${
                      selectedKey === cell.key ? "outline outline-2 outline-foreground" : ""
                    }`}
                  />
                ) : (
                  <span key={cell.key} aria-hidden className="aspect-square w-full" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <p data-testid="heatmap-footer" aria-live="polite" className="mt-3 text-2xs text-muted">
        {footerText}
      </p>
    </section>
  );
}

"use client";

import React, { useMemo } from "react";
import { SlidingMarker } from "~/components/ui/SlidingMarker";
import { useUrlParam } from "~/hooks/useUrlParam";
import { useGetProgress } from "~/hooks/api.flashcastr.app/useGetProgress";
import { useCountUp } from "~/hooks/useCountUp";
import { HeatmapCalendar } from "~/components/molecule/HeatmapCalendar";
import { toDayKey } from "~/lib/heatmap";
import { DailyProgress } from "~/lib/api.flashcastr.app/flashes";
import {
  calculateCurrentStreak,
  calculateLongestStreak,
  isSameLocalDay,
  parseDayKey,
} from "~/lib/progressDays";

interface ProgressProps {
  userProgress?: {
    fid: number;
    username: string;
    totalFlashes: number;
    citiesVisited: string[];
  };
}

type TimeRange = 7 | 14 | 30;
const TIME_RANGES: TimeRange[] = [7, 14, 30];
const HEATMAP_DAYS = 365;

export function Progress({ userProgress }: ProgressProps) {
  const [rangeParam, setTimeRange] = useUrlParam<number>('range', 30);
  const timeRange: TimeRange = TIME_RANGES.includes(rangeParam as TimeRange) ? (rangeParam as TimeRange) : 30;

  const { data: progressData, isLoading, isPlaceholderData, error, refetch, isFetching } = useGetProgress(
    userProgress?.fid,
    timeRange,
    'DESC'
  );

  const { data: yearData } = useGetProgress(userProgress?.fid, HEATMAP_DAYS, 'DESC');

  // Debug logging
  React.useEffect(() => {
    if (error) {
      console.error('Progress error:', error);
    }
  }, [error]);

  if (!userProgress?.fid) {
    return <NoUserState />;
  }

  return (
    <div className="flex flex-col w-full min-h-dvh bg-background text-foreground p-4">
      {yearData && yearData.length > 0 && (
        <HeatmapCalendar data={yearData} today={toDayKey(new Date())} days={HEATMAP_DAYS} />
      )}

      {/* Time Range Selector */}
      <div className="flex justify-center items-center gap-2 mb-4">
        <div className="flex gap-2 bg-surface border border-foreground p-1">
          {TIME_RANGES.map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={timeRange === days}
              onClick={() => setTimeRange(days as TimeRange)}
              className={`relative min-h-[44px] px-4 py-2 text-xs font-bold transition-colors duration-base ${
                timeRange === days ? 'text-background' : 'text-foreground hover:bg-surface-raised'
              }`}
            >
              {timeRange === days && <SlidingMarker layoutId="range-marker" />}
              <span className="relative font-pixel">{days}D</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div
        data-testid="progress-content"
        aria-busy={isPlaceholderData || undefined}
        className={`flex-1 transition-opacity duration-base${isPlaceholderData ? " opacity-50" : ""}`}
      >
        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState isRetrying={isFetching} onRetry={() => refetch()} />
        ) : progressData && progressData.length > 0 ? (
          <>
            <ListView data={progressData} />
            <SummaryStats data={progressData} />
          </>
        ) : (
          <EmptyState />
        )}
      </div>
    </div>
  );
}

function ListView({ data }: { data: DailyProgress[] }) {
  return (
    <div className="mb-4">
      {data.map((day) => (
        <ListItem key={day.date} day={day} />
      ))}
    </div>
  );
}

function ListItem({ day }: { day: DailyProgress }) {
  const date = parseDayKey(day.date);
  const isToday = isSameLocalDay(date, new Date());

  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
  const formattedDate = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div
      className={`flex justify-between items-center px-2 py-3 hover:bg-surface transition-colors ${
        day.count === 0 ? 'opacity-40' : ''
      }`}
    >
      <div className="flex flex-col">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm">{dayName}</span>
          {isToday && (
            <span className="px-2 py-0.5 bg-foreground text-background text-xs">TODAY</span>
          )}
        </div>
        <span className="text-xs text-muted">{formattedDate}</span>
      </div>

      <div className="text-2xl font-bold text-foreground">
        {day.count}
      </div>
    </div>
  );
}

function SummaryStats({ data }: { data: DailyProgress[] }) {
  const stats = useMemo(() => {
    const totalFlashes = data.reduce((sum, day) => sum + day.count, 0);
    const activeDays = data.filter(day => day.count > 0).length;
    const currentStreak = calculateCurrentStreak(data);
    const longestStreak = calculateLongestStreak(data);
    const averagePerDay = data.length > 0 ? (totalFlashes / data.length).toFixed(1) : '0.0';

    return { totalFlashes, activeDays, currentStreak, longestStreak, averagePerDay };
  }, [data]);

  return (
    <div className="border-2 border-foreground bg-surface p-4">
      <div className="text-center mb-4 text-sm font-bold">
        {">>> STATISTICS <<<"} ({data.length} DAYS)
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <CountUpStat testId="stat-total-flashes" label="TOTAL FLASHES" target={stats.totalFlashes} />
        <CountUpStat
          label="ACTIVE DAYS"
          target={stats.activeDays}
          format={(count) => `${count}/${data.length}`}
        />
        <StatItem label="DAILY AVG" value={stats.averagePerDay} />
        <CountUpStat label="CURRENT STREAK" target={stats.currentStreak} format={(count) => `${count}d`} />
        <CountUpStat label="LONGEST STREAK" target={stats.longestStreak} format={(count) => `${count}d`} />
      </div>
    </div>
  );
}

function CountUpStat({
  label,
  target,
  format = String,
  testId,
}: {
  label: string;
  target: number;
  format?: (count: number) => string;
  testId?: string;
}) {
  const count = useCountUp(target);
  return <StatItem label={label} value={format(count)} testId={testId} />;
}

function StatItem({ label, value, testId }: { label: string; value: string | number; testId?: string }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div data-testid={testId} className="text-2xl font-bold text-foreground mb-1">{value}</div>
      <div className="text-xs text-muted">{label}</div>
    </div>
  );
}

// State components
function LoadingState() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="border-2 border-foreground p-8 text-center">
        <pre className="text-foreground text-xs animate-pulse">
{`
╔═══════════════════════════╗
║                           ║
║   LOADING PROGRESS...     ║
║                           ║
╚═══════════════════════════╝
`}
        </pre>
      </div>
    </div>
  );
}

function ErrorState({ onRetry, isRetrying }: { onRetry: () => void; isRetrying: boolean }) {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="border-2 border-danger p-8 text-center bg-surface max-w-2xl">
        <pre className="text-danger text-xs mb-4">
{`
╔═══════════════════════════╗
║                           ║
║   ERROR LOADING DATA      ║
║                           ║
╚═══════════════════════════╝
`}
        </pre>
        <p className="text-sm text-danger mb-2">Could not load your progress.</p>
        <button
          onClick={onRetry}
          disabled={isRetrying}
          className="min-h-[44px] mt-4 px-4 py-2 border border-danger text-danger hover:bg-danger hover:text-background transition-colors disabled:opacity-40"
        >
          {isRetrying ? "[RETRYING...]" : "[RETRY]"}
        </button>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="border-2 border-foreground p-8 text-center">
        <pre className="text-foreground text-xs mb-4">
{`
╔═══════════════════════════╗
║                           ║
║   NO DATA AVAILABLE       ║
║                           ║
╚═══════════════════════════╝
`}
        </pre>
        <p className="text-sm text-muted">No progress data found for this period.</p>
      </div>
    </div>
  );
}

function NoUserState() {
  return (
    <div className="flex items-center justify-center min-h-[60dvh] p-8">
      <div className="border-2 border-foreground p-8 text-center bg-surface">
        <pre className="text-foreground text-xs mb-4">
{`
╔═══════════════════════════╗
║                           ║
║   AUTHENTICATION REQUIRED ║
║                           ║
╚═══════════════════════════╝
`}
        </pre>
        <p className="text-sm text-muted">
          Please sign in with Farcaster to view your progress.
        </p>
      </div>
    </div>
  );
}

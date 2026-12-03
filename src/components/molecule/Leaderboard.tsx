"use client";

import { useMemo } from "react";
import { SlidingMarker } from "~/components/ui/SlidingMarker";
import { useUrlParam } from "~/hooks/useUrlParam";
import Link from "next/link";
import { AvatarImage } from "~/components/atom/AvatarImage";
import { formatFlashCount } from "~/lib/badges";
import { ErrorPanel } from "~/components/atom/ErrorPanel";

interface LeaderboardUser {
  fid: number;
  username: string;
  pfp_url: string | null;
  flashCount: number;
  citiesCount: number;
  rank?: number;
}

interface LeaderboardProps {
  users: LeaderboardUser[];
  currentFid?: number;
  onSelectPlayer?: (username: string) => void;
  isLoading?: boolean;
  isError?: boolean;
  onRetry: () => void;
}

const VISIBLE_ROWS = 50;

type SortMode = 'flashes' | 'cities';

interface SortModeConfig {
  label: string;
  headerLabel: string;
  comparator: (a: LeaderboardUser, b: LeaderboardUser) => number;
  statFor: (user: LeaderboardUser) => number;
}

const SORT_MODES: Record<SortMode, SortModeConfig> = {
  flashes: {
    label: 'FLASHES',
    headerLabel: 'FLASHES',
    comparator: (a, b) => b.flashCount - a.flashCount,
    statFor: (user) => user.flashCount,
  },
  cities: {
    label: 'CITIES',
    headerLabel: 'CITIES',
    comparator: (a, b) => b.citiesCount - a.citiesCount,
    statFor: (user) => user.citiesCount,
  },
};

export function Leaderboard({ users, currentFid, onSelectPlayer, isLoading, isError, onRetry }: LeaderboardProps) {
  const [sortParam, setSortBy] = useUrlParam<string>('sort', 'flashes');
  const sortBy: SortMode = sortParam in SORT_MODES ? (sortParam as SortMode) : 'flashes';

  const sortedUsers = useMemo(() => {
    const sorted = [...users].sort(SORT_MODES[sortBy].comparator);

    return sorted.map((user, index) => ({
      ...user,
      rank: index + 1
    }));
  }, [users, sortBy]);

  const currentUserIndex = currentFid === undefined ? -1 : sortedUsers.findIndex(u => u.fid === currentFid);
  const currentUser = sortedUsers[currentUserIndex];
  const currentUserRank = currentUser?.rank;
  const visibleUsers = sortedUsers.slice(0, VISIBLE_ROWS);
  const isCurrentUserHidden = currentUserIndex >= VISIBLE_ROWS;

  if (isLoading) {
    return <div className="w-full text-center py-12 text-muted ">LOADING LEADERBOARD</div>;
  }

  if (isError) {
    return <ErrorPanel message="Could not load the leaderboard" onRetry={() => onRetry()} />;
  }

  if (users.length === 0) {
    return <div className="w-full text-center py-12 text-muted ">NO PLAYERS YET</div>;
  }

  return (
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-6 ">
      {currentUserRank && (
        <div className="bg-surface border-2 border-foreground p-4 mb-6 text-center">
          <div className="text-foreground text-sm">YOUR RANK</div>
          <div className="text-white text-xl font-pixel">#{currentUserRank}</div>
        </div>
      )}
      <div className="flex justify-center mb-6">
        <div className="bg-surface border-2 border-border p-1 flex">
          {Object.entries(SORT_MODES).map(([mode, config]) => (
            <button
              key={mode}
              type="button"
              aria-pressed={sortBy === mode}
              onClick={() => setSortBy(mode as SortMode)}
              className={`relative min-h-[44px] px-4 py-2 text-sm transition-colors duration-base ${
                sortBy === mode ? 'text-background' : 'text-foreground hover:bg-surface-raised'
              }`}
            >
              {sortBy === mode && <SlidingMarker layoutId="sort-marker" />}
              <span className="relative">{config.label}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="space-y-2">
        <div className="grid grid-cols-3 gap-1 sm:gap-2 p-2 sm:p-3 bg-surface border border-foreground text-foreground text-xs font-bold">
          <div className="col-span-1 text-center">RANK</div>
          <div className="col-span-1">PLAYER</div>
          <div className="col-span-1 text-center">{SORT_MODES[sortBy].headerLabel}</div>
        </div>
        {visibleUsers.map((user) => (
          <LeaderboardRow
            key={user.fid}
            user={user}
            isCurrentUser={user.fid === currentFid}
            primaryStat={SORT_MODES[sortBy].statFor(user)}
            onSelectPlayer={onSelectPlayer}
          />
        ))}
        {isCurrentUserHidden && currentUser && (
          <div data-testid="pinned-row" className="pt-2 border-t border-dashed border-foreground">
            <LeaderboardRow
              user={currentUser}
              isCurrentUser
              primaryStat={SORT_MODES[sortBy].statFor(currentUser)}
              onSelectPlayer={onSelectPlayer}
            />
          </div>
        )}
      </div>
      <div className="mt-8 text-center text-xs text-muted ">
        <div>TOTAL INVADERS: {users.length}</div>
        <div>TOTAL FLASHES: {users.reduce((sum, u) => sum + u.flashCount, 0).toLocaleString()}</div>
      </div>
    </div>
  );
}

interface LeaderboardRowProps {
  user: LeaderboardUser;
  isCurrentUser: boolean;
  primaryStat: number;
  onSelectPlayer?: (username: string) => void;
}

function LeaderboardRow({ user, isCurrentUser, primaryStat, onSelectPlayer }: LeaderboardRowProps) {
  return (
    <Link
      href={`/?search=${encodeURIComponent(user.username)}`}
      onClick={(event) => {
        const isModifiedClick = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0;
        if (!onSelectPlayer || isModifiedClick) return;
        event.preventDefault();
        onSelectPlayer(user.username);
      }}
      className={`
        grid grid-cols-3 gap-1 sm:gap-2 p-2 sm:p-3 border transition-all duration-base text-xs sm:text-sm min-h-[44px] items-center
        ${isCurrentUser
          ? 'bg-surface border-foreground text-foreground hover:bg-surface-raised'
          : 'bg-surface border-border text-muted hover:border-border-strong hover:bg-surface-raised'
        }
      `}
    >
      <div className="col-span-1 text-center font-bold">{user.rank}</div>
      <div className="col-span-1 flex items-center gap-1 sm:gap-2">
        <div className="w-4 h-4 sm:w-6 sm:h-6 rounded-full flex-shrink-0 overflow-hidden relative">
          <AvatarImage src={user.pfp_url} alt={user.username} fill className="object-cover" />
        </div>
        <div className="truncate text-2xs sm:text-sm">{user.username}</div>
      </div>
      <div className="col-span-1 text-center font-bold">{formatFlashCount(primaryStat)}</div>
    </Link>
  );
}

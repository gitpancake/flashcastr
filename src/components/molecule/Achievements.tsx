"use client";

import { Badge } from "./Badge";
import { 
  getNextBadge,
  getNextCityBadge,
  ALL_BADGES,
  FLASH_COUNT_BADGES,
  CITY_COUNT_BADGES,
  formatFlashCount,
  type UserProgress
} from "~/lib/badges";

interface AchievementsProps {
  userProgress: UserProgress;
  flashesPerCity?: Record<string, number>;
}

export function Achievements({ userProgress }: AchievementsProps) {
  const nextFlashBadge = getNextBadge(userProgress.totalFlashes || 0);
  const nextCityBadge = getNextCityBadge(userProgress.citiesVisited?.length || 0);

  return (
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-6 ">
      {/* Stats Grid - Mobile Optimized */}
      <div className="grid grid-cols-3 gap-2 sm:gap-8 text-xs sm:text-sm text-muted mb-4 sm:mb-6">
        <div className="text-center">
          <span className="text-accent font-pixel text-sm sm:text-lg block">
            {formatFlashCount(userProgress.totalFlashes)}
          </span>
          <div className="text-2xs sm:text-sm">TOTAL FLASHES</div>
        </div>
        <div className="text-center">
          <span className="text-accent font-pixel text-sm sm:text-lg block">
            {userProgress.citiesVisited?.length || 0}
          </span>
          <div className="text-2xs sm:text-sm">CITIES VISITED</div>
        </div>
        <div className="text-center">
          <span className="text-foreground font-pixel text-sm sm:text-lg block">
            {ALL_BADGES.filter(badge => 
              (FLASH_COUNT_BADGES.includes(badge) && (userProgress.totalFlashes || 0) >= badge.threshold) ||
              (CITY_COUNT_BADGES.includes(badge) && (userProgress.citiesVisited?.length || 0) >= badge.threshold)
            ).length}
          </span>
          <div className="text-2xs sm:text-sm">BADGES</div>
        </div>
      </div>

      {/* Progress Toward Next Goals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Next Flash Badge */}
        {nextFlashBadge && (
          <div className="bg-surface border border-foreground p-3 rounded">
            <div className="text-xs text-muted mb-2 text-center">NEXT FLASH GOAL</div>
            <Badge 
              badge={nextFlashBadge} 
              earned={false} 
              currentCount={userProgress.totalFlashes || 0}
              className="w-full text-xs" 
            />
          </div>
        )}
        
        {/* Next City Badge */}
        {nextCityBadge && (
          <div className="bg-surface border border-foreground p-3 rounded">
            <div className="text-xs text-muted mb-2 text-center">NEXT CITY GOAL</div>
            <Badge 
              badge={nextCityBadge} 
              earned={false} 
              currentCount={userProgress.citiesVisited?.length || 0}
              className="w-full text-xs" 
            />
          </div>
        )}
      </div>

      {/* All Badges Grid */}
      <div className="space-y-6">
        {/* Flash Badges */}
        <div>
          <h3 className="text-sm font-bold text-foreground mb-3 text-center border-b border-foreground pb-2">
            FLASH BADGES
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
            {FLASH_COUNT_BADGES.map((badge) => {
              const earned = (userProgress.totalFlashes || 0) >= badge.threshold;
              return (
                <Badge
                  key={badge.id}
                  badge={badge}
                  earned={earned}
                  currentCount={userProgress.totalFlashes || 0}
                  username={userProgress.username}
                  allowSharing={earned}
                  className="text-xs"
                />
              );
            })}
          </div>
        </div>

        {/* City Badges */}
        <div>
          <h3 className="text-sm font-bold text-foreground mb-3 text-center border-b border-foreground pb-2">
            CITY BADGES
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4">
            {CITY_COUNT_BADGES.map((badge) => {
              const earned = (userProgress.citiesVisited?.length || 0) >= badge.threshold;
              return (
                <Badge
                  key={badge.id}
                  badge={badge}
                  earned={earned}
                  currentCount={userProgress.citiesVisited?.length || 0}
                  username={userProgress.username}
                  allowSharing={earned}
                  className="text-xs"
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
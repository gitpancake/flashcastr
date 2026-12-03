"use client";

import { useState } from "react";
import { Badge as BadgeType, Achievement, calculateProgress } from "~/lib/badges";
import { ShareAchievement } from "./ShareAchievement";

interface BadgeProps {
  badge?: BadgeType;
  achievement?: Achievement;
  earned?: boolean;
  currentCount?: number;
  className?: string;
  username?: string;
  allowSharing?: boolean;
}

const TIER_STYLES: Record<BadgeType["tier"], string> = {
  bronze: "border-warning text-warning",
  silver: "border-border-strong text-muted",
  gold: "border-warning bg-warning text-background",
  platinum: "border-accent text-accent",
  diamond: "border-accent bg-accent text-background",
};

export function Badge({
  badge,
  achievement,
  earned = true,
  currentCount,
  className = "",
  username = "invader",
  allowSharing = false
}: BadgeProps) {
  const item = badge || achievement;
  const [showShareModal, setShowShareModal] = useState(false);

  if (!item) return null;

  const progress = badge && currentCount !== undefined
    ? calculateProgress(currentCount, badge.threshold)
    : 100;

  const isLocked = !earned && badge;
  const canShare = earned && allowSharing;

  const cardClassName = `
    relative block w-full overflow-hidden p-2 sm:p-4 border transition-colors duration-base
    focus-visible:outline focus-visible:outline-2 focus-visible:outline-foreground
    ${canShare ? 'cursor-pointer' : ''}
    ${earned
      ? 'bg-surface border-foreground hover:bg-surface-raised'
      : 'bg-surface/50 border-border hover:border-border-strong'
    }
    ${isLocked ? 'opacity-60' : ''}
  `;

  const cardContent = (
    <>
      <span className="block text-xl sm:text-3xl mb-1 sm:mb-2 text-center font-bold">
        {isLocked ? 'X' : item.icon}
      </span>

      <span className="block text-xs sm:text-sm font-bold text-white mb-1 text-center">
        {item.name}
      </span>

      <span className="block text-2xs sm:text-xs text-muted text-center">
        {item.description}
      </span>

      {badge && !earned && currentCount !== undefined && (
        <span className="block mt-3">
          <span className="block w-full bg-border h-1.5">
            <span
              className="block bg-accent h-1.5 transition-all duration-base"
              style={{ width: `${progress}%` }}
            />
          </span>
          <span className="block text-xs text-muted text-center mt-1">
            {currentCount}/{badge.threshold}
          </span>
        </span>
      )}

      {badge && earned && (
        <span className="absolute top-1 right-1">
          <span className={`block text-2xs px-1.5 py-0.5 border font-bold ${TIER_STYLES[badge.tier]}`}>
            {badge.tier.toUpperCase()}
          </span>
        </span>
      )}

      {canShare && (
        <span className="absolute top-1 left-1">
          <span className="block text-xs bg-background/80 text-white px-1.5 py-0.5 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-base">
            SHARE
          </span>
        </span>
      )}

    </>
  );

  return (
    <>
      <div className={`relative group ${className}`}>
        {canShare ? (
          <button
            type="button"
            className={cardClassName}
            aria-label={`Share ${item.name} achievement`}
            onClick={() => setShowShareModal(true)}
          >
            {cardContent}
          </button>
        ) : (
          <div className={cardClassName}>{cardContent}</div>
        )}

        <div
          role="tooltip"
          className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-base pointer-events-none z-50"
        >
          <div className="bg-surface text-white text-xs py-2 px-3 max-w-48 text-center border border-border">
            <div className="font-semibold">{item.name}</div>
            <div className="text-muted">{item.description}</div>
            {badge && !earned && currentCount !== undefined && (
              <div className="text-accent mt-1">
                Progress: {currentCount}/{badge.threshold}
              </div>
            )}
          </div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-gray-900 mx-auto" />
        </div>
      </div>

      {showShareModal && (
        <ShareAchievement
          badge={badge}
          achievement={achievement}
          username={username}
          onClose={() => setShowShareModal(false)}
        />
      )}
    </>
  );
}

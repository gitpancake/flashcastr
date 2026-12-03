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
  bronze: "bg-amber-600 text-amber-100",
  silver: "bg-gray-500 text-gray-100",
  gold: "bg-yellow-500 text-yellow-100",
  platinum: "bg-purple-500 text-purple-100",
  diamond: "bg-blue-500 text-blue-100",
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
    relative block w-full overflow-hidden rounded-lg p-2 sm:p-4 border transition-all duration-300
    focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-400
    ${canShare ? 'cursor-pointer' : ''}
    ${earned
      ? `bg-gradient-to-br ${item.gradient} border-white/20 shadow-lg hover:shadow-xl hover:scale-105`
      : 'bg-gray-800/50 border-gray-700 hover:border-gray-600'
    }
    ${isLocked ? 'filter grayscale opacity-60' : ''}
  `;

  const cardContent = (
    <>
      <span className="block text-xl sm:text-3xl mb-1 sm:mb-2 text-center font-bold">
        {isLocked ? 'X' : item.icon}
      </span>

      <span className="block text-xs sm:text-sm font-bold text-white mb-1 text-center">
        {item.name}
      </span>

      <span className="block text-[11px] sm:text-xs text-gray-200 text-center">
        {item.description}
      </span>

      {badge && !earned && currentCount !== undefined && (
        <span className="block mt-3">
          <span className="block w-full bg-gray-700 rounded-full h-1.5">
            <span
              className="block bg-purple-500 h-1.5 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </span>
          <span className="block text-xs text-gray-300 text-center mt-1">
            {currentCount}/{badge.threshold}
          </span>
        </span>
      )}

      {badge && earned && (
        <span className="absolute top-1 right-1">
          <span className={`block text-xs px-1.5 py-0.5 rounded-full font-bold ${TIER_STYLES[badge.tier]}`}>
            {badge.tier.toUpperCase()}
          </span>
        </span>
      )}

      {canShare && (
        <span className="absolute top-1 left-1">
          <span className="block text-xs bg-black/80 text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100 transition-opacity duration-200">
            SHARE
          </span>
        </span>
      )}

      {earned && (
        <span className={`absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 bg-gradient-to-br ${item.gradient} rounded-xl blur-xl -z-10`} />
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
          className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none z-50"
        >
          <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3 max-w-48 text-center border border-gray-700">
            <div className="font-semibold">{item.name}</div>
            <div className="text-gray-300">{item.description}</div>
            {badge && !earned && currentCount !== undefined && (
              <div className="text-purple-300 mt-1">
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

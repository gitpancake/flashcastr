"use client";

import { useState } from "react";
import { AvatarImage } from "~/components/atom/AvatarImage";
import { Settings } from "lucide-react";
import { useGetFidFlashes } from "~/hooks/api.flashcastr.app/useGetFidFlashes";
import { useGetFlashStats } from "~/hooks/api.flashcastr.app/useGetFlashStats";
import { User } from "~/lib/api.flashcastr.app/users";
import { UserProgress } from "~/lib/badges";
import { ErrorPanel } from "../atom/ErrorPanel";
import { ProfileSkeleton } from "../atom/ProfileSkeleton";
import Feed from "../molecule/Feed";
import { Achievements } from "../molecule/Achievements";
import { DeleteProfile } from "../molecule/DeleteProfile";
import { SessionGate } from "../molecule/SessionGate";
import { RefreshSigner } from "../molecule/RefreshSigner";
import { SignerStatus } from "../molecule/SignerStatus";
import { ToggleAutoCast } from "../molecule/ToggleAutoCast";
import type { Viewer } from "~/hooks/useViewer";

interface PersonalProfileProps {
  user?: User;
  viewer?: Pick<Viewer, "fid" | "username" | "avatarUrl">;
}

export default function PersonalProfile({ user, viewer }: PersonalProfileProps) {
  const [activeView, setActiveView] = useState<'feed' | 'achievements'>('feed');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const fidToUse = user?.fid || viewer?.fid;

  const { data: stats, isLoading: statsLoading, isError: statsError, refetch: refetchStats } = useGetFlashStats(fidToUse);
  const { data: flashes, isLoading: flashesLoading, isError: flashesError, refetch: refetchFlashes } = useGetFidFlashes(fidToUse);

  if (statsLoading || flashesLoading) {
    return <ProfileSkeleton hasViewSwitcher />;
  }

  if (statsError || flashesError) {
    return (
      <div className="flex flex-col justify-center items-center w-full min-h-dvh bg-background">
        <ErrorPanel
          message="Could not load this profile"
          onRetry={() => {
            if (statsError) refetchStats();
            if (flashesError) refetchFlashes();
          }}
        />
      </div>
    );
  }

  if (!fidToUse) {
    return (
      <div className="flex flex-col justify-center items-center w-full h-full bg-background text-white p-4">
        <p>User Farcaster ID not found.</p>
      </div>
    );
  }

  const displayName = viewer?.username || user?.username || "User";
  const pfpUrl = viewer?.avatarUrl ?? "/splash.png";

  // Get user progress for achievements
  const userProgress: UserProgress = {
    fid: fidToUse || 0,
    username: viewer?.username || displayName,
    totalFlashes: stats?.flashCount || 0,
    citiesVisited: Array.isArray(stats?.cities) ? stats.cities : [],
    badges: [],
    achievements: [],
  };

  return (
    <div className="flex flex-col w-full min-h-dvh bg-background ">
      {/* Profile Info Card */}
      <div className="w-full max-w-4xl mx-auto p-2 sm:p-6">
        <div className="bg-surface border border-foreground p-3 sm:p-4 mb-4">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            {/* Avatar */}
            <div className="relative">
              <AvatarImage 
                src={pfpUrl} 
                width={64} 
                height={64} 
                alt="Profile" 
                className="rounded-full border-2 border-border" 
              />
            </div>

            {/* User Info */}
            <div className="flex-1 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                <h1 className="text-foreground text-lg sm:text-xl font-bold">@{displayName}</h1>
                {user && (
                  <button 
                    type="button"
                    aria-label="Settings"
                    aria-expanded={isSettingsOpen}
                    onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                    className="flex items-center justify-center min-w-[44px] min-h-[44px] text-accent hover:text-white transition-colors"
                  >
                    <Settings size={18} aria-hidden="true" />
                  </button>
                )}
              </div>
              
              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
                <div className="text-center">
                  <span className="text-white font-pixel text-sm sm:text-lg block">
                    {stats?.flashCount || 0}
                  </span>
                  <div className="text-muted">FLASHES</div>
                </div>
                <div className="text-center">
                  <span className="text-accent font-pixel text-sm sm:text-lg block">
                    {stats?.cities?.length || 0}
                  </span>
                  <div className="text-muted">CITIES</div>
                </div>
              </div>
            </div>
          </div>

          {/* Settings Panel */}
          {isSettingsOpen && user && (
            <div className="mt-4 pt-4 border-t border-border space-y-3">
              <div className="text-xs text-muted mb-2">SETTINGS</div>
              <SessionGate expectedFid={user.fid}>
                <ToggleAutoCast auto_cast={user.auto_cast} />
                <SignerStatus fid={user.fid} />
                <RefreshSigner user={user} />
                <DeleteProfile />
              </SessionGate>
            </div>
          )}
        </div>

        {/* View Switcher */}
        <div className="bg-surface border border-foreground p-2 mb-4">
          <div className="flex justify-center">
            <div role="tablist" aria-label="Profile view" className="flex bg-background border border-border">
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'feed'}
                onClick={() => setActiveView('feed')}
                className={`min-h-[44px] 
                  px-4 py-2 text-xs sm:text-sm border-r border-border transition-all duration-base
                  ${activeView === 'feed' 
                    ? 'bg-foreground text-background' 
                    : 'text-foreground hover:bg-surface-raised'
                  }
                `}
              >
                <div className="flex flex-col items-center gap-1">
                  <div className="text-base">{'>'}</div>
                  <div className="font-bold">FEED</div>
                </div>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeView === 'achievements'}
                onClick={() => setActiveView('achievements')}
                className={`min-h-[44px] 
                  px-4 py-2 text-xs sm:text-sm transition-all duration-base
                  ${activeView === 'achievements' 
                    ? 'bg-foreground text-background' 
                    : 'text-foreground hover:bg-surface-raised'
                  }
                `}
              >
                <div className="flex flex-col items-center gap-1">
                  <div className="text-base">+</div>
                  <div className="font-bold">ACHIEVE</div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex-1">
        {activeView === 'feed' && (
          <>
            {/* User Feed */}
            {flashes && Array.isArray(flashes) && flashes.length > 0 && fidToUse ? (
              <Feed initialFlashes={flashes} fid={fidToUse} showHeader={false} />
            ) : (
              <div className="w-full max-w-4xl mx-auto p-2 sm:p-6">
                <div className="text-center py-12">
                  <div className="text-muted text-lg">NO FLASHES FOUND</div>
                  <div className="text-muted text-sm mt-2">
                    {!user ? "Link your Flash Invaders account to see your flashes and enable auto-casting." : "No flashes available for this user."}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {activeView === 'achievements' && (
          <Achievements userProgress={userProgress} />
        )}
      </div>
    </div>
  );
}

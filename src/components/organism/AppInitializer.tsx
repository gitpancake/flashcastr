"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Feed from "~/components/molecule/Feed";
import { RetroNav, TAB_DEFINITIONS, type NavTab } from "~/components/molecule/RetroNav";
import { GlobalFlashes } from "~/components/molecule/GlobalFlashes";
import { Leaderboard } from "~/components/molecule/Leaderboard";
import { Achievements } from "~/components/molecule/Achievements";
import { Progress } from "~/components/molecule/Progress";
import { KeyboardHelp } from "~/components/molecule/KeyboardHelp";
import SearchBar from "~/components/molecule/SearchBar";
import { useFrame } from "~/components/providers/FrameProvider";
import { useKeyboardShortcuts } from "~/hooks/useKeyboardShortcuts";
import { useGetUser } from "~/hooks/api.flashcastrs.app/useGetUser";
import { useGetLeaderboard } from "~/hooks/api.flashcastrs.app/useGetLeaderboard";
import { useGetFlashStats } from "~/hooks/api.flashcastrs.app/useGetFlashStats";
import { FlashResponse } from "~/lib/api.flashcastr.app/flashes";
import { User } from "~/lib/api.flashcastr.app/users";
import { UserProgress } from "~/lib/badges";
import Setup from "./Setup";

const SETUP_SKIPPED_STORAGE_KEY = "flashcastr_setup_skipped";

interface AppInitializerProps {
  initialFlashes: FlashResponse[];
}

export default function AppInitializer({ initialFlashes }: AppInitializerProps) {
  const { context } = useFrame();
  const router = useRouter();
  const activeSearch = useSearchParams().get("search")?.trim() || undefined;
  const farcasterFid = context?.user?.fid;
  const hasUserContext = !!(context?.user?.fid && context?.user?.username);

  const { data: appUserArray, refetch: refetchAppUser, isLoading: isLoadingUser } = useGetUser(farcasterFid);
  const appUser = appUserArray && appUserArray.length > 0 ? appUserArray[0] : undefined;
  
  const { data: leaderboardUsers = [] } = useGetLeaderboard();
  const { data: flashStats } = useGetFlashStats(farcasterFid);

  const [activeTab, setActiveTab] = useState<NavTab>('feed');
  const [showSetupFlow, setShowSetupFlow] = useState<boolean>(false);
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");

  // Get real user stats for the current user with safe defaults
  const userProgress: UserProgress = useMemo(() => ({
    fid: farcasterFid || 0,
    username: context?.user?.username || 'anonymous',
    totalFlashes: flashStats?.flashCount || 0,
    citiesVisited: Array.isArray(flashStats?.cities) ? flashStats.cities : [],
    badges: [],
    achievements: [],
  }), [farcasterFid, context?.user?.username, flashStats?.flashCount, flashStats?.cities]);

  const handleSearchSubmit = useCallback((username: string) => {
    setShowSearch(false);
    setSearchTerm("");
    setActiveTab('feed');
    router.push(`/?search=${encodeURIComponent(username)}`);
  }, [router]);

  const TAB_CONFIG = useMemo(() => {
    const tabRenderers: Record<NavTab, () => React.JSX.Element> = {
      feed: () => (
        <Feed initialFlashes={initialFlashes} search={activeSearch} onClearSearch={() => router.push("/")} />
      ),
      global: () => <GlobalFlashes />,
      leaderboard: () => (
        <Leaderboard users={leaderboardUsers} currentUsername={appUser?.username} onSelectPlayer={handleSearchSubmit} />
      ),
      progress: () => <Progress userProgress={userProgress} />,
      achievements: () => <Achievements userProgress={userProgress} />,
    };

    return TAB_DEFINITIONS.reduce((config, tab) => {
      config[tab.id] = { render: tabRenderers[tab.id], requiresUser: tab.requiresUser };
      return config;
    }, {} as Record<NavTab, { render: () => React.JSX.Element; requiresUser: boolean }>);
  }, [initialFlashes, leaderboardUsers, appUser?.username, userProgress, activeSearch, router, handleSearchSubmit]);

  const resolveTab = useCallback(
    (tab: NavTab): NavTab => (TAB_CONFIG[tab].requiresUser && !hasUserContext ? 'feed' : tab),
    [hasUserContext, TAB_CONFIG]
  );

  const handleTabChange = useCallback((tab: NavTab) => {
    setActiveTab(resolveTab(tab));
  }, [resolveTab]);

  // If user is on a gated tab but loses context, redirect to feed
  useEffect(() => {
    setActiveTab((prev) => resolveTab(prev));
  }, [hasUserContext, resolveTab]);

  useEffect(() => {
    if (activeSearch) setActiveTab('feed');
  }, [activeSearch]);

  const tabKeys = Object.fromEntries(
    TAB_DEFINITIONS.map((tab) => [tab.key.toLowerCase(), () => handleTabChange(tab.id)])
  );

  useKeyboardShortcuts({
    keys: showSetupFlow ? undefined : tabKeys,
    onSearch: showSetupFlow ? undefined : () => setShowSearch(true),
    onHelp: showSetupFlow ? undefined : () => setShowHelp(true),
    onEscape: () => {
      if (showHelp) setShowHelp(false);
      else if (showSearch) setShowSearch(false);
    },
  });

  const handleSetupComplete = useCallback((_user: User) => {
    refetchAppUser();
    setShowSetupFlow(false);
    if (typeof window !== "undefined") {
      localStorage.removeItem(SETUP_SKIPPED_STORAGE_KEY);
    }
  }, [refetchAppUser]);

  const handleSkipSetup = useCallback(() => {
    setShowSetupFlow(false);
    if (typeof window !== "undefined") {
      localStorage.setItem(SETUP_SKIPPED_STORAGE_KEY, "true");
    }
  }, []);


  if (showSetupFlow) {
    return <Setup onSetupComplete={handleSetupComplete} onSkip={handleSkipSetup} />;
  }

  const renderTabContent = () => TAB_CONFIG[activeTab].render();

  return (
    <div className="flex flex-col w-full min-h-screen bg-black">
      <RetroNav activeTab={activeTab} onTabChange={handleTabChange} hasUserContext={hasUserContext} currentUserFid={farcasterFid} />
      
      {/* Only show the banner if:
          1. We have a farcasterFid (user is authenticated)
          2. User data has finished loading (not in loading state)
          3. No appUser found (account not linked)
      */}
      {farcasterFid && !isLoadingUser && !appUser && (
        <div className="bg-gray-900 border-b border-green-400 p-3 text-center text-green-400 text-sm font-mono">
          <p>
            {">>> CONNECT FLASH INVADERS ACCOUNT <<<"}{" "}
            <Link
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setShowSetupFlow(true);
                if (typeof window !== "undefined") localStorage.removeItem(SETUP_SKIPPED_STORAGE_KEY);
              }}
              className="font-bold underline hover:text-white animate-pulse"
            >
              [LINK ACCOUNT]
            </Link>{" "}
            FOR AUTO-CAST & FULL STATS
          </p>
        </div>
      )}
      
      <div className="flex justify-end px-2 pt-2 sm:px-6">
        <button
          type="button"
          onClick={() => setShowSearch(true)}
          className="px-3 py-2 text-xs font-mono border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors duration-200"
        >
          [🔍] SEARCH
        </button>
      </div>

      <div className="flex-1">
        {renderTabContent()}
      </div>

      {/* Search Modal */}
      {showSearch && (
        <div className="fixed inset-0 bg-black bg-opacity-90 flex items-start justify-center z-50 p-4 pt-20">
          <div className="w-full max-w-md">
            <SearchBar
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onSubmit={handleSearchSubmit}
              onBlur={() => setShowSearch(false)}
              autoFocus={true}
            />
            <div className="mt-2 text-center text-xs text-gray-500 font-mono">
              TYPE TO SEARCH • ENTER TO GO<span className="[@media(hover:none)]:hidden"> • ESC TO CLOSE</span>
            </div>
          </div>
        </div>
      )}
      {showHelp && <KeyboardHelp hasUserContext={hasUserContext} onClose={() => setShowHelp(false)} />}
    </div>
  );
}

"use client";

import { AvatarImage } from "~/components/atom/AvatarImage";
import { useUserFeed } from "~/hooks/api.flashcastr.app/useUserFeed";
import { useGetFlashStats } from "~/hooks/api.flashcastr.app/useGetFlashStats";
import { useGetNeynarUser } from "~/hooks/useGetNeynarUser";
import { User } from "~/lib/api.flashcastr.app/users";
import { ErrorPanel } from "../atom/ErrorPanel";
import { FlashGridSkeleton } from "../atom/FlashGridSkeleton";
import Feed from "../molecule/Feed";

export default function UserProfile({ user }: { user?: User }) {
  const { data: neynarUser, isLoading: neynarUserLoading } = useGetNeynarUser({ fid: user?.fid });
  const { data: stats, isLoading: statsLoading, isError: statsError, refetch: refetchStats } = useGetFlashStats(user?.fid);
  const { data: feed, isPending: flashesLoading, isError: flashesError, refetch: refetchFlashes } = useUserFeed(user?.fid, undefined, undefined, !!user?.fid);
  const flashes = feed?.pages[0]?.items;

  if (!neynarUserLoading && !neynarUser) {
    return (
      <div className="flex flex-col justify-center w-full h-full bg-background">
        <p className="text-white font-pixel text-center text-3xl tracking-widest">User not found</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-dvh bg-background">
      {/* Profile Header - Consistent with ProfileSettings */}
      <div className="w-full max-w-4xl mx-auto p-2 sm:p-6 ">
        {/* Profile Info Card */}
        <div className="bg-surface border border-foreground p-3 sm:p-4 mb-4">
          {neynarUserLoading ? (
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 animate-pulse">
              <div className="w-16 h-16 rounded-full bg-surface-raised border-2 border-border" />
              <div className="flex-1 flex flex-col items-center sm:items-start gap-3">
                <div className="h-4 w-32 bg-surface-raised" />
                <div className="h-8 w-40 bg-surface-raised" />
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
              {/* Avatar */}
              <div className="relative">
                <AvatarImage
                  src={neynarUser!.pfp_url ?? `/splash.png`}
                  width={64}
                  height={64}
                  alt="Profile"
                  className="rounded-full border-2 border-border"
                />
              </div>

              {/* User Info */}
              <div className="flex-1 text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start gap-2 mb-2">
                  <h1 className="text-foreground text-lg sm:text-xl font-bold">@{neynarUser!.username}</h1>
                </div>

                {/* Stats Grid */}
                {statsLoading && (
                  <div className="grid grid-cols-2 gap-4 animate-pulse">
                    <div className="h-8 bg-surface-raised" />
                    <div className="h-8 bg-surface-raised" />
                  </div>
                )}
                {statsError && (
                  <div className="flex items-center justify-center sm:justify-start gap-2 text-xs text-danger">
                    <span>COULD NOT LOAD STATS</span>
                    <button type="button" onClick={() => refetchStats()} className="min-h-[44px] min-w-[44px] underline hover:text-white">RETRY</button>
                  </div>
                )}
                {stats && (
                  <div className="grid grid-cols-2 gap-4 text-xs sm:text-sm">
                    <div className="text-center">
                      <span className="text-white font-pixel text-sm sm:text-lg block">
                        {stats.flashCount || 0}
                      </span>
                      <div className="text-muted">FLASHES</div>
                    </div>
                    <div className="text-center">
                      <span className="text-accent font-pixel text-sm sm:text-lg block">
                        {stats.cities?.length || 0}
                      </span>
                      <div className="text-muted">CITIES</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* User Feed */}
      {flashesLoading && (
        <div className="w-full max-w-6xl mx-auto p-2 sm:p-6">
          <FlashGridSkeleton />
        </div>
      )}
      {flashesError && <ErrorPanel message="Could not load flashes" onRetry={() => refetchFlashes()} />}
      {!flashesLoading && !flashesError && flashes && Array.isArray(flashes) && flashes.length > 0 && (
        <Feed fid={user?.fid} showHeader={false} />
      )}

      {/* No flashes message */}
      {!flashesLoading && !flashesError && (!flashes || !Array.isArray(flashes) || flashes.length === 0) && (
        <div className="w-full max-w-4xl mx-auto p-2 sm:p-6 ">
          <div className="text-center py-12">
            <div className="text-muted text-lg">NO FLASHES FOUND</div>
            <div className="text-muted text-sm mt-2">No flashes available for this user.</div>
          </div>
        </div>
      )}
    </div>
  );
}

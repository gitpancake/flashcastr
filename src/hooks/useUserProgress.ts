import { useMemo } from "react";
import { useFrame } from "~/components/providers/FrameProvider";
import { useGetFlashStats } from "~/hooks/api.flashcastr.app/useGetFlashStats";
import type { UserProgress } from "~/lib/badges";

export function useUserProgress() {
  const { context } = useFrame();
  const farcasterFid = context?.user?.fid;
  const username = context?.user?.username;
  const stats = useGetFlashStats(farcasterFid);
  const flashCount = stats.data?.flashCount;
  const cities = stats.data?.cities;

  const userProgress: UserProgress = useMemo(
    () => ({
      fid: farcasterFid || 0,
      username: username || "anonymous",
      totalFlashes: flashCount || 0,
      citiesVisited: Array.isArray(cities) ? cities : [],
      badges: [],
      achievements: [],
    }),
    [farcasterFid, username, flashCount, cities]
  );

  return { userProgress, isLoading: stats.isLoading, isError: stats.isError, refetch: stats.refetch };
}

import { useMemo } from "react";
import { useViewer } from "~/hooks/useViewer";
import { useGetFlashStats } from "~/hooks/api.flashcastr.app/useGetFlashStats";
import type { UserProgress } from "~/lib/badges";

export function useUserProgress() {
  const viewer = useViewer();
  const farcasterFid = viewer.fid;
  const username = viewer.username;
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

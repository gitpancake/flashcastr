import { useQuery } from "@tanstack/react-query";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
import type { LeaderboardEntry } from "~/lib/flash";
import { queryKeys } from "~/lib/queryKeys";

export const useGetLeaderboard = (limit: number = 100, enabled: boolean = true) => {
  return useQuery<LeaderboardEntry[]>({
    queryKey: queryKeys.leaderboard(limit),
    queryFn: () => flashesApi.getLeaderboard(limit),
    enabled,
    staleTime: 1000 * 60 * 60, // 1 hour (matches server cache)
    gcTime: 1000 * 60 * 60 * 2, // 2 hours
  });
};
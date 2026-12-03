import { useQuery } from "@tanstack/react-query";
import { flashesApi, LeaderboardEntry as ApiLeaderboardEntry } from "~/lib/api.flashcastr.app/flashes";
import { queryKeys } from "~/lib/queryKeys";

interface LeaderboardEntry {
  fid: number;
  username: string;
  pfp_url: string | null;
  flashCount: number;
  citiesCount: number;
}

export const useGetLeaderboard = (limit: number = 100, enabled: boolean = true) => {
  return useQuery<LeaderboardEntry[]>({
    queryKey: queryKeys.leaderboard(limit),
    queryFn: async () => {
      const entries = await flashesApi.getLeaderboard(limit);

      // Map API response to our internal format
      return entries.map((entry: ApiLeaderboardEntry) => ({
        fid: entry.fid,
        username: entry.username,
        pfp_url: entry.pfp_url,
        flashCount: entry.flash_count,
        citiesCount: entry.city_count,
      }));
    },
    enabled,
    staleTime: 1000 * 60 * 60, // 1 hour (matches server cache)
    gcTime: 1000 * 60 * 60 * 2, // 2 hours
  });
};
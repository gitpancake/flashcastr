import { useQuery } from "@tanstack/react-query";
import { leaderboardOptions } from "~/lib/queries/flashes";

export const useGetLeaderboard = (limit: number = 100, enabled: boolean = true) =>
  useQuery({ ...leaderboardOptions(limit), enabled });

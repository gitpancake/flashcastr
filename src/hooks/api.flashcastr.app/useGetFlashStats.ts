import { useQuery } from "@tanstack/react-query";
import { flashStatsOptions } from "~/lib/queries/flashes";

export function useGetFlashStats(fid?: number) {
  return useQuery(flashStatsOptions(fid));
}

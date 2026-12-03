import { useQuery } from "@tanstack/react-query";
import { globalFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import { queryKeys } from "~/lib/queryKeys";

export function useGetTrendingCities() {
  return useQuery({
    queryKey: queryKeys.trendingCities(),
    queryFn: () => globalFlashesApi.getTrendingCities(true),
    staleTime: 1000 * 60 * 5,
  });
}

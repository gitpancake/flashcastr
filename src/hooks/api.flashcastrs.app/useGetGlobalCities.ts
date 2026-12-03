import { useQuery } from "@tanstack/react-query";
import { globalFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import { queryKeys } from "~/lib/queryKeys";

export function useGetGlobalCities(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.globalCities(),
    queryFn: async () => [...(await globalFlashesApi.getGlobalCities())].sort(),
    enabled,
    staleTime: 1000 * 60 * 60,
  });
}

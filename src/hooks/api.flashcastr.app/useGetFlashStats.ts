import { useQuery } from "@tanstack/react-query";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
import { queryKeys } from "~/lib/queryKeys";

export function useGetFlashStats(fid?: number) {
  return useQuery({
    queryKey: queryKeys.flashStats(fid),
    queryFn: async () => {
      const stats = await flashesApi.getFlashStats(fid);
      return {
        flashCount: stats?.flashCount ?? 0,
        cities: stats?.cities ?? [],
      };
    },
    enabled: !!fid,
  });
}

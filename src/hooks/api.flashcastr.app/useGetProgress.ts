import { useQuery } from "@tanstack/react-query";
import { flashesApi, DailyProgress } from "~/lib/api.flashcastr.app/flashes";
import { queryKeys } from "~/lib/queryKeys";

export const useGetProgress = (fid: number | undefined, days: number = 7, order: 'ASC' | 'DESC' = 'ASC') => {
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return useQuery<DailyProgress[]>({
    queryKey: queryKeys.progress(fid, days, order, timezone),
    queryFn: async () => {
      if (!fid) return [];

      return await flashesApi.getProgress(fid, days, order, timezone);
    },
    placeholderData: (previous, previousQuery) => (previousQuery?.queryKey[1] === fid ? previous : undefined),
    enabled: !!fid, // Only run query if fid is provided
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  });
};

import { useQuery, type QueryKey } from "@tanstack/react-query";
import { useMemo } from "react";
import { queryKeys } from "~/lib/queryKeys";

export const NEW_FLASH_POLL_MS = 30_000;

interface UseNewFlashesOptions {
  queryKey: QueryKey;
  fetchLatestIds: () => Promise<number[]>;
  loadedIds: number[];
  enabled?: boolean;
  intervalMs?: number;
}

export function useNewFlashes({
  queryKey,
  fetchLatestIds,
  loadedIds,
  enabled = true,
  intervalMs = NEW_FLASH_POLL_MS,
}: UseNewFlashesOptions) {
  const { data: latestIds } = useQuery({
    queryKey: queryKeys.newFlashes(queryKey),
    queryFn: fetchLatestIds,
    enabled,
    refetchInterval: intervalMs,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: "always",
    initialData: [],
    initialDataUpdatedAt: Date.now,
    staleTime: intervalMs,
    gcTime: 0,
  });

  const newCount = useMemo(() => {
    if (!latestIds || loadedIds.length === 0) return 0;
    const loaded = new Set(loadedIds);
    return latestIds.filter((id) => !loaded.has(id)).length;
  }, [latestIds, loadedIds]);

  return { newCount };
}

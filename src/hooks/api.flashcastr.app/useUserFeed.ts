import { useInfiniteQuery } from "@tanstack/react-query";
import type { InfiniteData } from "@tanstack/react-query";
import type { FeedPage, FeedPageParam } from "~/lib/feedPage";
import { userFeedOptions } from "~/lib/queries/flashes";

export function useUserFeed(
  fid?: number,
  search?: string,
  initialData?: InfiniteData<FeedPage, FeedPageParam>,
  enabled: boolean = true,
  initialDataUpdatedAt?: number
) {
  return useInfiniteQuery({ ...userFeedOptions(fid, search), initialData, initialDataUpdatedAt, enabled });
}

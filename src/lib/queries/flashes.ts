import { infiniteQueryOptions, queryOptions } from "@tanstack/react-query";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
import { globalFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import { FETCH } from "~/lib/constants";
import { FIRST_FEED_PAGE, fetchFeedPage, nextFeedPageParam } from "~/lib/feedPage";
import { queryKeys } from "~/lib/queryKeys";

const ONE_HOUR_MS = 1000 * 60 * 60;
export const MIN_SEARCH_PREFIX_LENGTH = 2;
export const SUGGESTION_LIMIT = 5;

export const userFeedOptions = (fid?: number, search?: string) =>
  infiniteQueryOptions({
    queryKey: queryKeys.userFlashesFeed(fid, search),
    queryFn: ({ pageParam }) => fetchFeedPage(pageParam, fid, search),
    getNextPageParam: (lastPage, allPages) => nextFeedPageParam(lastPage, allPages.length),
    initialPageParam: FIRST_FEED_PAGE,
  });

export const globalFlashesOptions = (city?: string | null) =>
  infiniteQueryOptions({
    queryKey: queryKeys.globalFlashes(city ?? undefined),
    queryFn: ({ pageParam }) => globalFlashesApi.getGlobalFlashes(pageParam, FETCH.LIMIT, city ?? null),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => (lastPage.hasNext ? allPages.length + 1 : undefined),
  });

export const flashStatsOptions = (fid?: number) =>
  queryOptions({
    queryKey: queryKeys.flashStats(fid),
    queryFn: async () => {
      const stats = await flashesApi.getFlashStats(fid);
      return { flashCount: stats?.flashCount ?? 0, cities: stats?.cities ?? [] };
    },
    enabled: !!fid,
  });

export const leaderboardOptions = (limit: number = 100) =>
  queryOptions({
    queryKey: queryKeys.leaderboard(limit),
    queryFn: () => flashesApi.getLeaderboard(limit),
    staleTime: ONE_HOUR_MS,
    gcTime: ONE_HOUR_MS * 2,
  });

export const progressOptions = (
  fid: number | undefined,
  days: number,
  order: "ASC" | "DESC",
  timezone: string
) =>
  queryOptions({
    queryKey: queryKeys.progress(fid, days, order, timezone),
    queryFn: async () => (fid ? flashesApi.getProgress(fid, days, order, timezone) : []),
    enabled: !!fid,
    gcTime: 1000 * 60 * 10,
  });

export const globalCitiesOptions = () =>
  queryOptions({
    queryKey: queryKeys.globalCities(),
    queryFn: async () => [...(await globalFlashesApi.getGlobalCities())].sort(),
    staleTime: ONE_HOUR_MS,
  });

export const trendingCitiesOptions = () =>
  queryOptions({
    queryKey: queryKeys.trendingCities(),
    queryFn: () => globalFlashesApi.getTrendingCities(true),
  });

export const searchPlayersOptions = (prefix: string) =>
  queryOptions({
    queryKey: queryKeys.searchPlayers(prefix),
    queryFn: () => flashesApi.searchPlayers(prefix, SUGGESTION_LIMIT),
    enabled: prefix.length >= MIN_SEARCH_PREFIX_LENGTH,
  });

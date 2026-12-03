import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
import { globalFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import type { Flash } from "~/lib/flash";
import { FETCH } from "~/lib/constants";

export interface FeedPage {
  items: Flash[];
  viaFarcasterUsername: boolean;
}

export interface FeedPageParam {
  page: number;
  viaFarcasterUsername: boolean;
}

export const FIRST_FEED_PAGE: FeedPageParam = { page: 1, viaFarcasterUsername: false };

export function nextFeedPageParam(lastPage: FeedPage | undefined, pageCount: number): FeedPageParam | undefined {
  if (!lastPage || lastPage.items.length !== FETCH.LIMIT) return undefined;
  return { page: pageCount + 1, viaFarcasterUsername: lastPage.viaFarcasterUsername };
}

export async function fetchFeedPage(
  { page, viaFarcasterUsername }: FeedPageParam,
  fid?: number,
  search?: string
): Promise<FeedPage> {
  if (!search || viaFarcasterUsername) {
    const items = await flashesApi.getFlashes(page, FETCH.LIMIT, fid, search);
    return { items, viaFarcasterUsername: !!search };
  }

  const byPlayer = await globalFlashesApi.getGlobalFlashes(page, FETCH.LIMIT, null, search);
  if (byPlayer.items.length > 0 || page > 1) {
    return { items: byPlayer.items, viaFarcasterUsername: false };
  }

  const items = await flashesApi.getFlashes(1, FETCH.LIMIT, fid, search);
  return { items, viaFarcasterUsername: true };
}

export async function fetchLatestFeedIds(fid?: number, search?: string): Promise<number[]> {
  const page = await fetchFeedPage(FIRST_FEED_PAGE, fid, search);
  return page.items.map((flash) => flash.flash_id);
}

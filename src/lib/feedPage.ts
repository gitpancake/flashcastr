import { flashesApi, type FlashResponse } from "~/lib/api.flashcastr.app/flashes";
import { globalFlashesApi, type GlobalFlash } from "~/lib/api.flashcastr.app/globalFlashes";
import { FETCH } from "~/lib/constants";

export interface FeedPage {
  items: FlashResponse[];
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

function toFlashResponse(flash: GlobalFlash): FlashResponse {
  return {
    user_fid: 0,
    user_pfp_url: "",
    user_username: "",
    cast_hash: "",
    flash: {
      flash_id: flash.flash_id,
      player: flash.player,
      city: flash.city,
      timestamp: flash.timestamp ?? 0,
      img: flash.img,
      ipfs_cid: flash.ipfs_cid,
      image_url: flash.image_url,
    },
  };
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
    return { items: byPlayer.items.map(toFlashResponse), viaFarcasterUsername: false };
  }

  const items = await flashesApi.getFlashes(1, FETCH.LIMIT, fid, search);
  return { items, viaFarcasterUsername: true };
}

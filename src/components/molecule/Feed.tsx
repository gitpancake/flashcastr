"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { FlashCardData, FlashGrid } from "~/components/molecule/FlashGrid";
import { FlashResponse } from "~/lib/api.flashcastr.app/flashes";
import { FIRST_FEED_PAGE, fetchFeedPage, nextFeedPageParam } from "~/lib/feedPage";
import { queryKeys } from "~/lib/queryKeys";

type Props = {
  initialFlashes: FlashResponse[];
  fid?: number;
  showHeader?: boolean;
  search?: string;
  onClearSearch?: () => void;
};

export default function Feed({ initialFlashes, fid, showHeader = false, search, onClearSearch }: Props) {

  const isSearching = !!search;
  const hasServerFlashes = initialFlashes.length > 0;

  const { data, hasNextPage, isFetchingNextPage, fetchNextPage, isError, isPending, refetch } = useInfiniteQuery({
    queryKey: queryKeys.userFlashesFeed(fid, search),
    queryFn: ({ pageParam }) => fetchFeedPage(pageParam, fid, search),
    getNextPageParam: (lastPage, allPages) => nextFeedPageParam(lastPage, allPages.length),
    initialPageParam: FIRST_FEED_PAGE,
    initialData: isSearching || !hasServerFlashes
      ? undefined
      : {
          pages: [{ items: initialFlashes, viaFarcasterUsername: false }],
          pageParams: [FIRST_FEED_PAGE],
        },
    staleTime: 300_000,
    refetchOnWindowFocus: false,
  });

  const flashes = useMemo(
    () =>
      (data?.pages?.flatMap((feedPage) => feedPage.items) || []).filter((item) => {
        const timestamp = Number(item.flash?.timestamp);
        return Number.isFinite(timestamp) && timestamp > 0;
      }),
    [data]
  );

  const items: FlashCardData[] = useMemo(
    () =>
      flashes.map(({ user_fid, user_pfp_url, user_username, flash }: FlashResponse) => ({
        id: flash.flash_id.toString(),
        flashId: flash.flash_id,
        city: flash.city,
        player: user_username || flash.player,
        avatarUrl: user_pfp_url || null,
        imageSrc: flash.image_url ?? "",
        timestampSeconds: Number(flash.timestamp),
        text: undefined,
        imageHref: `/flash/${flash.flash_id}`,
        playerHref: user_fid ? `/profile/${user_fid}` : `/?search=${encodeURIComponent(flash.player)}`,
      })),
    [flashes]
  );

  return (
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-6 ">
      {/* ASCII Header - Mobile Responsive - Only show if showHeader is true */}
      {showHeader && (
        <div className="text-center mb-4 sm:mb-8">
          <pre aria-hidden="true" className="text-foreground text-2xs sm:text-xs leading-none hidden sm:block">
            {`
██╗   ██╗ ██████╗ ██╗   ██╗██████╗     
╚██╗ ██╔╝██╔═══██╗██║   ██║██╔══██╗    
 ╚████╔╝ ██║   ██║██║   ██║██████╔╝    
  ╚██╔╝  ██║   ██║██║   ██║██╔══██╗    
   ██║   ╚██████╔╝╚██████╔╝██║  ██║    
   ╚═╝    ╚═════╝  ╚═════╝ ╚═╝  ╚═╝    
███████╗███████╗███████╗██████╗ 
██╔════╝██╔════╝██╔════╝██╔══██╗
█████╗  █████╗  █████╗  ██║  ██║
██╔══╝  ██╔══╝  ██╔══╝  ██║  ██║
██║     ███████╗███████╗██████╗╝
╚═╝     ╚══════╝╚══════╝╚═════╝ 
`}
          </pre>
          <div className="text-foreground text-lg sm:hidden font-bold">YOUR FEED</div>
          <div className="text-muted text-2xs sm:text-sm mt-2">PERSONAL FLASH FEED * CONNECTED TO FARCASTER</div>
        </div>
      )}

      {isSearching && (
        <div className="mb-4 flex items-center justify-between gap-2 bg-surface border border-foreground p-2 text-xs text-foreground">
          <span>FILTER: @ {search}</span>
          <button
            type="button"
            onClick={onClearSearch}
            className="min-h-[44px] px-2 py-1 border border-foreground hover:bg-foreground hover:text-background"
          >
            [X] CLEAR
          </button>
        </div>
      )}

      <FlashGrid
        items={items}
        isLoading={isPending}
        isError={isError}
        onRetry={() => refetch()}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
        footerNote="DATA SOURCE: FLASHCASTR API"
      />
    </div>
  );
}

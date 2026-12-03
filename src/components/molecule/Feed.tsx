"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { FlashCardData, FlashGrid } from "~/components/molecule/FlashGrid";
import { FlashResponse } from "~/lib/api.flashcastr.app/flashes";
import { FIRST_FEED_PAGE, fetchFeedPage, nextFeedPageParam } from "~/lib/feedPage";
import { getImageUrl } from "~/lib/help/getImageUrl";
import { queryKeys } from "~/lib/queryKeys";

type Props = {
  initialFlashes: FlashResponse[];
  fid?: number;
  showHeader?: boolean;
  search?: string;
  onClearSearch?: () => void;
};

export default function Feed({ initialFlashes, fid, showHeader = false, search, onClearSearch }: Props) {
  const router = useRouter();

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
        imageSrc: getImageUrl(flash),
        timestampSeconds: Number(flash.timestamp),
        text: undefined,
        onImageClick: () => router.push(`/flash/${flash.flash_id}`),
        onPlayerClick: () => router.push(
          user_fid ? `/profile/${user_fid}` : `/?search=${encodeURIComponent(flash.player)}`
        ),
      })),
    [flashes, router]
  );

  return (
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-6 font-mono">
      {/* ASCII Header - Mobile Responsive - Only show if showHeader is true */}
      {showHeader && (
        <div className="text-center mb-4 sm:mb-8">
          <pre className="text-green-400 text-[6px] sm:text-xs leading-none hidden sm:block">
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
          <div className="text-green-400 text-lg sm:hidden font-mono font-bold">YOUR FEED</div>
          <div className="text-gray-400 text-[10px] sm:text-sm mt-2">PERSONAL FLASH FEED * CONNECTED TO FARCASTER</div>
        </div>
      )}

      {isSearching && (
        <div className="mb-4 flex items-center justify-between gap-2 bg-gray-900 border border-green-400 p-2 text-xs text-green-400">
          <span>FILTER: @ {search}</span>
          <button
            type="button"
            onClick={onClearSearch}
            className="px-2 py-1 border border-green-400 hover:bg-green-400 hover:text-black"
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

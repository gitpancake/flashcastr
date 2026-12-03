"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FlashGrid } from "~/components/molecule/FlashGrid";
import { toFlashCard, type Flash } from "~/lib/flash";
import { FIRST_FEED_PAGE, fetchFeedPage, fetchLatestFeedIds, nextFeedPageParam } from "~/lib/feedPage";
import { NewFlashesPill } from "~/components/atom/NewFlashesPill";
import { useNewFlashes } from "~/hooks/useNewFlashes";
import { queryKeys } from "~/lib/queryKeys";

type Props = {
  initialFlashes: Flash[];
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

  const items = useMemo(
    () =>
      (data?.pages ?? []).flatMap((feedPage) => feedPage.items).flatMap((flash) => toFlashCard(flash) ?? []),
    [data]
  );

  const loadedIds = useMemo(() => items.map((item) => item.flashId), [items]);
  const { newCount } = useNewFlashes({
    queryKey: queryKeys.userFlashesFeed(fid, search),
    fetchLatestIds: () => fetchLatestFeedIds(fid, search),
    loadedIds,
    enabled: !isPending && !isError,
  });
  const [isLoadingNew, setIsLoadingNew] = useState(false);
  const loadNew = async () => {
    setIsLoadingNew(true);
    await refetch();
    setIsLoadingNew(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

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

      <NewFlashesPill count={newCount} isLoading={isLoadingNew} onClick={loadNew} />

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

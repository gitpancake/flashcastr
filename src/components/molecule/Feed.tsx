"use client";

import { useMemo, useState } from "react";
import { FlashGrid } from "~/components/molecule/FlashGrid";
import { toFlashCard, type Flash } from "~/lib/flash";
import { FIRST_FEED_PAGE, fetchLatestFeedIds } from "~/lib/feedPage";
import { useUserFeed } from "~/hooks/api.flashcastr.app/useUserFeed";
import { NewFlashesPill } from "~/components/atom/NewFlashesPill";
import { useNewFlashes } from "~/hooks/useNewFlashes";
import { queryKeys } from "~/lib/queryKeys";

type Props = {
  initialFlashes?: Flash[];
  initialFlashesFetchedAt?: number;
  fid?: number;
  showHeader?: boolean;
  search?: string;
  onClearSearch?: () => void;
};

export default function Feed({ initialFlashes = [], initialFlashesFetchedAt, fid, showHeader = false, search, onClearSearch }: Props) {

  const isSearching = !!search;
  const hasServerFlashes = initialFlashes.length > 0;

  const { data, hasNextPage, isFetchingNextPage, fetchNextPage, isError, isPending, isRefetching, isFetchNextPageError, refetch } = useUserFeed(
    fid,
    search,
    isSearching || !hasServerFlashes
      ? undefined
      : {
          pages: [{ items: initialFlashes, viaFarcasterUsername: false }],
          pageParams: [FIRST_FEED_PAGE],
        },
    true,
    initialFlashesFetchedAt
  );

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
    <div className="w-full max-w-6xl mx-auto p-2 sm:p-6 ">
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
        onRetry={isFetchNextPageError ? fetchNextPage : refetch}
        hasNextPage={hasNextPage && !isRefetching}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
        footerNote="DATA SOURCE: FLASHCASTR API"
      />
    </div>
  );
}

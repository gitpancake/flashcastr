"use client";

import { useMemo, useState } from "react";
import { useUrlParam } from "~/hooks/useUrlParam";
import { useInfiniteQuery } from "@tanstack/react-query";
import { FlashGrid } from "~/components/molecule/FlashGrid";
import { globalFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import { toFlashCard, type Flash } from "~/lib/flash";
import { FETCH } from "~/lib/constants";
import { NewFlashesPill } from "~/components/atom/NewFlashesPill";
import { useNewFlashes } from "~/hooks/useNewFlashes";
import { queryKeys } from "~/lib/queryKeys";
import { useGetGlobalCities } from "~/hooks/api.flashcastr.app/useGetGlobalCities";
import { useGetTrendingCities } from "~/hooks/api.flashcastr.app/useGetTrendingCities";

interface GlobalFlashesProps {
  initialFlashes?: Flash[];
}

export function GlobalFlashes({ initialFlashes = [] }: GlobalFlashesProps) {
  const [selectedCity, setSelectedCity] = useUrlParam<string | null>('city', null);
  const [showAllCities, setShowAllCities] = useState(false);

  const { data: trendingCities = [], isError: isTrendingError, refetch: refetchTrending } = useGetTrendingCities();
  const {
    data: allCities,
    isLoading: isLoadingCities,
    isError: isCitiesError,
    refetch: refetchCities,
  } = useGetGlobalCities(showAllCities);

  const {
    data,
    isLoading,
    isPlaceholderData,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: queryKeys.globalFlashes(selectedCity ?? undefined),
    queryFn: async ({ pageParam = 1 }) => {
      return await globalFlashesApi.getGlobalFlashes(pageParam as number, FETCH.LIMIT, selectedCity);
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      if (!lastPage.hasNext) return undefined;
      return allPages.length + 1;
    },
    placeholderData: (previous) => previous,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const items = (data?.pages?.flatMap((page) => page.items) || initialFlashes).flatMap((flash) => toFlashCard(flash) ?? []);

  const loadedIds = useMemo(() => items.map((item) => item.flashId), [items]);
  const { newCount } = useNewFlashes({
    queryKey: queryKeys.globalFlashes(selectedCity ?? undefined),
    fetchLatestIds: async () =>
      (await globalFlashesApi.getGlobalFlashes(1, FETCH.LIMIT, selectedCity)).items.map((flash) => flash.flash_id),
    loadedIds,
    enabled: !isLoading && !isError,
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

      {/* Combined Filters - Compact */}
      <div className="mb-4 bg-surface border border-foreground p-2">
        <div className="text-foreground text-xs font-bold mb-2">FILTER</div>
        
        {isTrendingError && (
          <div className="mb-2 flex items-center gap-2 text-2xs text-danger">
            <span>COULD NOT LOAD TRENDING</span>
            <button type="button" onClick={() => refetchTrending()} className="min-h-[44px] min-w-[44px] underline hover:text-white">RETRY</button>
          </div>
        )}

        {/* Trending Cities - One line */}
        {trendingCities.length > 0 && (
          <div className="mb-2">
            <div className="text-muted text-2xs mb-1">TRENDING:</div>
            <div className="flex flex-wrap gap-1">
              {trendingCities.slice(0, 6).map((cityData) => (
                <button
                  key={cityData.city}
                  type="button"
                  aria-pressed={selectedCity === cityData.city}
                  onClick={() => setSelectedCity(selectedCity === cityData.city ? null : cityData.city)}
                  className={`min-h-[44px] 
                    px-2 py-1 text-2xs border transition-all duration-base
                    ${selectedCity === cityData.city 
                      ? 'bg-foreground text-background border-foreground' 
                      : 'bg-transparent text-foreground border-foreground hover:bg-foreground hover:text-background'
                    }
                  `}
                >
                  {cityData.city.toUpperCase()} ({cityData.count})
                </button>
              ))}
            </div>
          </div>
        )}
        
        {/* Controls Row */}
        <div className="flex gap-1 items-center flex-wrap">
          <button
            type="button"
            aria-pressed={selectedCity === null}
            onClick={() => setSelectedCity(null)}
            className={`min-h-[44px] min-w-[44px] 
              px-2 py-1 text-2xs border transition-all duration-base
              ${selectedCity === null 
                ? 'bg-foreground text-background border-foreground' 
                : 'bg-transparent text-foreground border-border hover:border-foreground'
              }
            `}
          >
            ALL
          </button>
          
          <button
            type="button"
            aria-expanded={showAllCities}
            onClick={() => setShowAllCities(!showAllCities)}
            className={`min-h-[44px] 
              px-2 py-1 text-2xs border transition-all duration-base
              ${showAllCities
                ? 'bg-accent text-background border-accent'
                : 'bg-transparent text-accent border-accent hover:bg-accent hover:text-background'
              }
            `}
          >
            {showAllCities ? 'HIDE CITIES' : 'ALL CITIES'}
          </button>
          
          {selectedCity && (
            <div className="text-foreground text-2xs py-1 px-2 border border-foreground">
              {">"} {selectedCity.toUpperCase()}
            </div>
          )}
        </div>
        
        {/* All Cities Grid - Expandable */}
        {showAllCities && isLoadingCities && (
          <div className="mt-2 pt-2 border-t border-border text-muted text-2xs">LOADING CITIES</div>
        )}
        {showAllCities && isCitiesError && (
          <div className="mt-2 pt-2 border-t border-border flex items-center gap-2 text-2xs text-danger">
            <span>COULD NOT LOAD CITIES</span>
            <button type="button" onClick={() => refetchCities()} className="min-h-[44px] min-w-[44px] underline hover:text-white">RETRY</button>
          </div>
        )}
        {showAllCities && allCities?.length === 0 && (
          <div className="mt-2 pt-2 border-t border-border text-muted text-2xs">NO CITIES YET</div>
        )}
        {showAllCities && allCities && allCities.length > 0 && (
          <div className="mt-2 pt-2 border-t border-border">
            <div className="text-muted text-2xs mb-1">ALL CITIES:</div>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-1">
              {allCities.map((city) => (
                <button
                  key={city}
                  type="button"
                  aria-pressed={selectedCity === city}
                  onClick={() => {
                    setSelectedCity(selectedCity === city ? null : city);
                    setShowAllCities(false);
                  }}
                  className={`min-h-[44px] 
                    px-2 py-1 text-2xs border transition-all duration-base text-left
                    ${selectedCity === city 
                      ? 'bg-foreground text-background border-foreground' 
                      : 'bg-transparent text-foreground border-border hover:border-foreground hover:bg-foreground hover:text-background'
                    }
                  `}
                >
                  {city.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <NewFlashesPill count={newCount} isLoading={isLoadingNew} onClick={loadNew} />

      <FlashGrid
        items={items}
        isLoading={isLoading}
        isStale={isPlaceholderData}
        isError={isError}
        onRetry={() => refetch()}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
        emptyMessage={selectedCity ? `No flashes in ${selectedCity}` : "No global flashes available"}
        footer={
          <div className="mt-8 text-center text-xs text-muted">
            <div>SHOWING {new Set(items.map((item) => item.id)).size} FLASHES</div>
            {selectedCity && <div>FILTERED BY: {selectedCity.toUpperCase()}</div>}
            <div className="mt-2">DATA SOURCE: FLASHCASTR.APP</div>
          </div>
        }
      />
    </div>
  );
}
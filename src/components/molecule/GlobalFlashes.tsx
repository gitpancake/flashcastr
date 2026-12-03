"use client";

import { useState } from "react";
import { useUrlParam } from "~/hooks/useUrlParam";
import { useInfiniteQuery } from "@tanstack/react-query";
import { FlashGrid, type FlashCardData } from "~/components/molecule/FlashGrid";
import { globalFlashesApi, type GlobalFlash } from "~/lib/api.flashcastr.app/globalFlashes";
import { FETCH } from "~/lib/constants";
import { queryKeys } from "~/lib/queryKeys";
import { useGetGlobalCities } from "~/hooks/api.flashcastr.app/useGetGlobalCities";
import { useGetTrendingCities } from "~/hooks/api.flashcastr.app/useGetTrendingCities";

interface GlobalFlashesProps {
  initialFlashes?: GlobalFlash[];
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
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const flashes = (data?.pages?.flatMap(page => page.items) || initialFlashes).filter(flash => flash.timestamp !== null);

  const items: FlashCardData[] = flashes.map((flash: GlobalFlash) => ({
    id: String(flash.flash_id),
    flashId: flash.flash_id,
    city: flash.city,
    player: flash.player,
    avatarUrl: null,
    imageSrc: flash.image_url ?? "",
    timestampSeconds: flash.timestamp as number,
    text: flash.text || undefined,
    imageHref: `/flash/${flash.flash_id}`,
    playerHref: `/?search=${encodeURIComponent(flash.player)}`,
  }));

  return (
    <div className="w-full max-w-6xl mx-auto p-2 sm:p-6 font-mono">

      {/* Combined Filters - Compact */}
      <div className="mb-4 bg-gray-900 border border-green-400 p-2">
        <div className="text-green-400 text-xs font-bold mb-2">FILTER</div>
        
        {isTrendingError && (
          <div className="mb-2 flex items-center gap-2 text-[11px] text-red-400">
            <span>COULD NOT LOAD TRENDING</span>
            <button type="button" onClick={() => refetchTrending()} className="min-h-[44px] min-w-[44px] underline hover:text-white">RETRY</button>
          </div>
        )}

        {/* Trending Cities - One line */}
        {trendingCities.length > 0 && (
          <div className="mb-2">
            <div className="text-gray-400 text-[11px] mb-1">TRENDING:</div>
            <div className="flex flex-wrap gap-1">
              {trendingCities.slice(0, 6).map((cityData) => (
                <button
                  key={cityData.city}
                  type="button"
                  aria-pressed={selectedCity === cityData.city}
                  onClick={() => setSelectedCity(selectedCity === cityData.city ? null : cityData.city)}
                  className={`min-h-[44px] 
                    px-2 py-1 text-[11px] border transition-all duration-200
                    ${selectedCity === cityData.city 
                      ? 'bg-green-400 text-black border-green-400' 
                      : 'bg-transparent text-green-400 border-green-400 hover:bg-green-400 hover:text-black'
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
              px-2 py-1 text-[11px] border transition-all duration-200
              ${selectedCity === null 
                ? 'bg-green-400 text-black border-green-400' 
                : 'bg-transparent text-green-400 border-gray-600 hover:border-green-400'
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
              px-2 py-1 text-[11px] border transition-all duration-200
              ${showAllCities
                ? 'bg-cyan-400 text-black border-cyan-400'
                : 'bg-transparent text-cyan-400 border-cyan-400 hover:bg-cyan-400 hover:text-black'
              }
            `}
          >
            {showAllCities ? 'HIDE CITIES' : 'ALL CITIES'}
          </button>
          
          {selectedCity && (
            <div className="text-green-400 text-[11px] py-1 px-2 border border-green-400">
              {">"} {selectedCity.toUpperCase()}
            </div>
          )}
        </div>
        
        {/* All Cities Grid - Expandable */}
        {showAllCities && isLoadingCities && (
          <div className="mt-2 pt-2 border-t border-gray-600 text-gray-400 text-[11px]">LOADING CITIES</div>
        )}
        {showAllCities && isCitiesError && (
          <div className="mt-2 pt-2 border-t border-gray-600 flex items-center gap-2 text-[11px] text-red-400">
            <span>COULD NOT LOAD CITIES</span>
            <button type="button" onClick={() => refetchCities()} className="min-h-[44px] min-w-[44px] underline hover:text-white">RETRY</button>
          </div>
        )}
        {showAllCities && allCities?.length === 0 && (
          <div className="mt-2 pt-2 border-t border-gray-600 text-gray-400 text-[11px]">NO CITIES YET</div>
        )}
        {showAllCities && allCities && allCities.length > 0 && (
          <div className="mt-2 pt-2 border-t border-gray-600">
            <div className="text-gray-400 text-[11px] mb-1">ALL CITIES:</div>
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
                    px-2 py-1 text-[11px] border transition-all duration-200 text-left
                    ${selectedCity === city 
                      ? 'bg-green-400 text-black border-green-400' 
                      : 'bg-transparent text-green-400 border-gray-600 hover:border-green-400 hover:bg-green-400 hover:text-black'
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

      <FlashGrid
        items={items}
        isLoading={isLoading}
        isError={isError}
        onRetry={() => refetch()}
        hasNextPage={hasNextPage}
        isFetchingNextPage={isFetchingNextPage}
        fetchNextPage={fetchNextPage}
        emptyMessage={selectedCity ? `No flashes in ${selectedCity}` : "No global flashes available"}
        footer={
          <div className="mt-8 text-center text-xs text-gray-400">
            <div>SHOWING {new Set(items.map((item) => item.id)).size} FLASHES</div>
            {selectedCity && <div>FILTERED BY: {selectedCity.toUpperCase()}</div>}
            <div className="mt-2">DATA SOURCE: FLASHCASTR.APP</div>
          </div>
        }
      />
    </div>
  );
}
"use client";

import { fromUnixTime } from "date-fns";
import { AvatarImage } from "~/components/atom/AvatarImage";
import Link from "next/link";
import { m } from "motion/react";
import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { AlienLoader } from "~/components/atom/AlienLoader";
import { FadeInImage } from "~/components/atom/FadeInImage";
import { FLASH_GRID_CLASSES, FlashGridSkeleton } from "~/components/atom/FlashGridSkeleton";
import { FETCH } from "~/lib/constants";
import type { FlashCardData } from "~/lib/flash";
import { flashImageLayoutId } from "~/lib/flashImage";
import { SPRING } from "~/lib/motion";
import formatTimeAgo from "~/lib/help/formatTimeAgo";

export interface FlashGridProps {
  items: FlashCardData[];
  isLoading?: boolean;
  isStale?: boolean;
  loadingSkeletonTiles?: number;
  isError?: boolean;
  onRetry?: () => void;
  hasNextPage?: boolean;
  isFetchingNextPage?: boolean;
  fetchNextPage?: () => void;
  sentinelOffset?: number;
  emptyTitle?: string;
  emptyMessage?: string;
  footer?: React.ReactNode;
  footerNote?: string;
  renderCard?: (
    item: FlashCardData,
    index: number,
    sentinelRef: (node: HTMLDivElement | null) => void
  ) => React.ReactNode;
}

function hasDistinctCaption({ text, city, player }: FlashCardData): boolean {
  if (!text) return false;
  return text.trim().toLowerCase() !== `${city}, ${player}`.toLowerCase();
}

function FlashCardContent({ item }: { item: FlashCardData }) {
  return (
    <>
      <div className="text-foreground text-2xs sm:text-xs font-bold">#{item.flashId.toLocaleString()}</div>
      <div className="text-muted text-2xs sm:text-xs flex items-center gap-1">
        {item.avatarUrl ? (
          <AvatarImage
            src={item.avatarUrl}
            alt={`${item.player} avatar`}
            width={12}
            height={12}
            className="rounded-full w-3 h-3"
          />
        ) : null}
        @ {item.player}
      </div>
      <div className="text-white text-xs sm:text-sm">{">"} {item.city}</div>
      {hasDistinctCaption(item) ? (
        <div className="text-muted text-2xs sm:text-xs line-clamp-2">{item.text}</div>
      ) : null}
      <div className="text-muted text-2xs sm:text-xs">
        {formatTimeAgo(fromUnixTime(item.timestampSeconds))}
      </div>
    </>
  );
}

function DefaultFlashCard({
  item,
  sentinelRef,
}: {
  item: FlashCardData;
  sentinelRef: (node: HTMLDivElement | null) => void;
}) {
  return (
    <div
      ref={sentinelRef}
      className="bg-surface border border-border hover:border-foreground transition-all duration-base group"
    >
      <Link
        href={item.imageHref}
        prefetch={false}
        className="block w-full aspect-square overflow-hidden relative active:opacity-75 transition-opacity"
        aria-label={"View flash #" + item.flashId}
      >
        <m.div layoutId={flashImageLayoutId(item.flashId)} transition={SPRING} className="absolute inset-0">
          <FadeInImage
            src={item.imageSrc}
            alt={"Flash " + item.flashId}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-base"
          />
        </m.div>
      </Link>
      {item.playerHref ? (
        <Link
          href={item.playerHref}
          prefetch={false}
          className="block w-full text-left p-2 sm:p-3 space-y-1 active:opacity-75 transition-opacity"
          aria-label={"View profile of " + item.player}
        >
          <FlashCardContent item={item} />
        </Link>
      ) : (
        <div className="p-2 sm:p-3 space-y-1">
          <FlashCardContent item={item} />
        </div>
      )}
    </div>
  );
}

function uniqueById(items: FlashCardData[]): FlashCardData[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

export function FlashGrid({
  items: rawItems,
  isLoading,
  isStale,
  loadingSkeletonTiles,
  isError,
  onRetry,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
  sentinelOffset,
  emptyTitle,
  emptyMessage,
  footer,
  footerNote,
  renderCard,
}: FlashGridProps) {
  const items = useMemo(() => uniqueById(rawItems), [rawItems]);
  const observer = useRef<IntersectionObserver | null>(null);

  const lastItemRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoading || isFetchingNextPage || isError || !hasNextPage) return;
      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting) {
          fetchNextPage?.();
        }
      });

      if (node) observer.current.observe(node);
    },
    [isLoading, isFetchingNextPage, isError, hasNextPage, fetchNextPage]
  );

  useEffect(() => {
    return () => observer.current?.disconnect();
  }, []);

  const isEmpty = !isLoading && !isError && items.length === 0;
  const sentinelIndex = Math.max(0, items.length - (sentinelOffset ?? FETCH.THRESHOLD));
  const retry = items.length > 0 && fetchNextPage ? fetchNextPage : onRetry;

  const noop = useCallback(() => {}, []);

  return (
    <div>
      {isLoading ? (
        <FlashGridSkeleton tiles={loadingSkeletonTiles ?? 12} />
      ) : (
        <div
          className={`${FLASH_GRID_CLASSES} transition-opacity duration-base${isStale ? " opacity-50" : ""}`}
          aria-busy={isStale || undefined}
        >
          {items.map((item, index) => {
            const isSentinel = hasNextPage !== undefined && index === sentinelIndex;
            const sentinelRef = isSentinel ? lastItemRef : noop;

            if (renderCard) {
              return <React.Fragment key={item.id}>{renderCard(item, index, sentinelRef)}</React.Fragment>;
            }

            return <DefaultFlashCard key={item.id} item={item} sentinelRef={sentinelRef} />;
          })}
        </div>
      )}

      {isFetchingNextPage && <AlienLoader />}

      {isError && (
        <div className="text-center py-12">
          <div className="text-danger text-lg">SIGNAL LOST</div>
          <div className="text-muted text-sm mt-2">Could not reach the flash database</div>
          <button
            onClick={() => retry?.()}
            className="min-h-[44px] mt-4 px-4 py-2 border border-foreground text-foreground text-xs hover:bg-foreground hover:text-background transition-colors"
          >
            RETRY
          </button>
        </div>
      )}

      {isEmpty && (
        <div className="text-center py-12">
          <div className="text-muted text-lg">{emptyTitle ?? "NO FLASHES FOUND"}</div>
          <div className="text-muted text-sm mt-2">{emptyMessage ?? "No flashes available"}</div>
        </div>
      )}

      {!isLoading &&
        (footer ?? (
          <div className="mt-8 text-center text-xs text-muted">
            <div>SHOWING {items.length} FLASHES</div>
            {footerNote && <div className="mt-2">{footerNote}</div>}
          </div>
        ))}
    </div>
  );
}

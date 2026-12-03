"use client";

import Link from "next/link";
import { m } from "motion/react";
import { useState } from "react";
import { AvatarImage } from "~/components/atom/AvatarImage";
import { FadeInImage } from "~/components/atom/FadeInImage";
import { useFrameHost } from "~/hooks/useFrameHost";
import { confidentName, FLASH_CONFIDENCE_THRESHOLD, type Flash } from "~/lib/flash";
import { flashImageLayoutId } from "~/lib/flashImage";
import { SPRING } from "~/lib/motion";

interface FlashDetailProps {
  flash: Flash;
  timeAgo: string;
}

export function FlashDetail({ flash, timeAgo }: FlashDetailProps) {
  const frameHost = useFrameHost();
  const [isUncropped, setIsUncropped] = useState(false);

  const verifiedName = confidentName(flash);
  const hasHighConfidenceId = flash.identification !== null && flash.identification.confidence >= FLASH_CONFIDENCE_THRESHOLD;
  const displayName = verifiedName ?? `#${flash.flash_id.toLocaleString()}`;
  const user = flash.farcaster_user;

  const openCast = async (hash: string, username: string | null) => {
    try {
      await frameHost.viewCast(hash, username);
    } catch {
      await frameHost.openUrl(`https://warpcast.com/~/conversations/${hash}`);
    }
  };

  return (
    <div className="bg-background border-2 border-foreground overflow-hidden">
      <m.div
        layoutId={flashImageLayoutId(flash.flash_id)}
        transition={SPRING}
        className="aspect-square overflow-hidden relative bg-surface"
      >
        <FadeInImage
          src={flash.image_url ?? ""}
          alt={`Flash ${flash.flash_id}`}
          fill
          className={isUncropped ? "object-contain" : "object-cover"}
        />
      </m.div>
      <div className="p-4 space-y-3 bg-surface">
        <div className="text-foreground text-lg font-bold">{displayName}</div>
        {flash.identification && (
          <div className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded ${
            hasHighConfidenceId
              ? 'bg-surface border border-foreground text-foreground'
              : 'bg-surface border border-warning text-warning'
          }`}>
            {hasHighConfidenceId ? '[ID VERIFIED]' : '[ID PENDING]'}
            <span className="opacity-70">{(flash.identification.confidence * 100).toFixed(0)}%</span>
          </div>
        )}
        {flash.image_url && (
          <button
            type="button"
            onClick={() => setIsUncropped((current) => !current)}
            className="flex items-center min-h-[44px] text-accent hover:opacity-80 text-xs underline"
          >
            {isUncropped ? "[ VIEW CROPPED ]" : "[ VIEW UNCROPPED ]"}
          </button>
        )}
        <Link
          href={
            user?.fid
              ? `/profile/${user.fid}`
              : `/?search=${encodeURIComponent(flash.player ?? "")}`
          }
          className="flex items-center gap-2 min-h-[44px] hover:bg-surface-raised p-2 -mx-2 rounded transition-colors duration-base"
        >
          {user?.pfp_url && (
            <AvatarImage
              src={user.pfp_url}
              alt={user.username || flash.player || ""}
              width={20}
              height={20}
              className="rounded-full"
            />
          )}
          <div className="text-white text-sm">@ {user?.username || flash.player}</div>
        </Link>

        <div className="text-muted text-sm">
          {">"} {flash.city}
        </div>

        <div className="text-muted text-sm">{timeAgo}</div>
        {user?.cast_hash && (
          <button
            type="button"
            onClick={() => void openCast(user.cast_hash!, user.username)}
            className="flex items-center min-h-[44px] text-accent hover:opacity-80 text-xs underline"
          >
            View on Farcaster &rarr;
          </button>
        )}
      </div>
    </div>
  );
}

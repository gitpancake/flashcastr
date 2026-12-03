"use client";

import { useRouter } from "next/navigation";
import { AvatarImage } from "~/components/atom/AvatarImage";
import Link from "next/link";
import { FadeInImage } from "~/components/atom/FadeInImage";

interface FlashIdentificationInfo {
  id: number;
  matched_flash_id: string;
  matched_flash_name: string | null;
  similarity: number;
  confidence: number;
}

interface FlashData {
  flash_id: number;
  city: string;
  player: string;
  img: string;
  ipfs_cid?: string | null;
  image_url?: string | null;
  text: string;
  timestamp: number;
  farcaster_username?: string;
  farcaster_pfp?: string;
  farcaster_fid?: number;
  cast_hash?: string;
  identification?: FlashIdentificationInfo;
}

interface FlashPageClientProps {
  flash: FlashData;
  timeAgo: string;
}

export default function FlashPageClient({ flash, timeAgo }: FlashPageClientProps) {
  const router = useRouter();
  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  const hasHighConfidenceId = flash.identification?.confidence && flash.identification.confidence >= 0.8;
  const displayName = hasHighConfidenceId && flash.identification?.matched_flash_name
    ? flash.identification.matched_flash_name
    : `#${flash.flash_id.toLocaleString()}`;

  return (
    <div className="w-full max-w-2xl mx-auto p-4 bg-background min-h-dvh">
      {/* Action Bar */}
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={handleBack}
          className="px-3 min-h-[44px] border-2 border-foreground text-foreground hover:bg-foreground hover:text-background transition-all duration-base font-bold text-xs"
        >
          [←] BACK
        </button>

      </div>

      {/* Flash Card - Blown Up Version */}
      <div className="bg-background border-2 border-foreground overflow-hidden relative">
        {/* Flash Image */}
        <div className="aspect-square overflow-hidden relative">
          <FadeInImage
            src={flash.image_url ?? ""}
            alt={`Flash ${flash.flash_id}`}
            fill
            className="object-cover"
          />
        </div>

        {/* Flash Info - Match Feed UI */}
        <div className="p-4 space-y-3 bg-surface">
          {/* Flash Name/ID */}
          <div className="text-foreground text-lg font-bold">
            {displayName}
          </div>

          {/* Identification badge if available */}
          {flash.identification && (
            <div className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded ${
              hasHighConfidenceId
                ? 'bg-surface border border-foreground text-foreground'
                : 'bg-surface border border-warning text-warning'
            }`}>
              {hasHighConfidenceId ? '[ID VERIFIED]' : '[ID PENDING]'}
              <span className="opacity-70">
                {(flash.identification.confidence * 100).toFixed(0)}%
              </span>
            </div>
          )}

          {/* Clickable User Info - Match Feed Design */}
          <Link
            href={
              flash.farcaster_fid
                ? `/profile/${flash.farcaster_fid}`
                : `/?search=${encodeURIComponent(flash.player)}`
            }
            className="flex items-center gap-2 min-h-[44px] hover:bg-surface-raised p-2 -mx-2 rounded transition-colors duration-base"
          >
            {flash.farcaster_pfp && (
              <AvatarImage
                src={flash.farcaster_pfp}
                alt={flash.farcaster_username || flash.player}
                width={20}
                height={20}
                className="rounded-full"
              />
            )}
            <div className="text-white text-sm">
              @ {flash.farcaster_username || flash.player}
            </div>
          </Link>

          <div className="text-muted text-sm">
            {">"} {flash.city}
          </div>

          <div className="text-muted text-sm">{timeAgo}</div>

          {/* View on Farcaster link if cast_hash exists */}
          {flash.cast_hash && (
            <a
              href={`https://warpcast.com/~/conversations/${flash.cast_hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] text-accent hover:opacity-80 text-xs underline"
            >
              View on Farcaster &rarr;
            </a>
          )}
        </div>

        {/* Glow effect */}
        <div className="absolute inset-0 border-2 border-foreground/20 animate-pulse pointer-events-none" />
      </div>

    </div>
  );
}

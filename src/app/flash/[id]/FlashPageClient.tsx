"use client";

import { activateOnKey } from "~/lib/help/activateOnKey";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { getImageUrl } from "~/lib/help/getImageUrl";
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
  const openPlayerProfile = () => {
    router.push(
      flash.farcaster_fid
        ? `/profile/${flash.farcaster_fid}`
        : `/?search=${encodeURIComponent(flash.player)}`
    );
  };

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
    <div className="w-full max-w-2xl mx-auto p-4 font-mono bg-black min-h-dvh">
      {/* Action Bar */}
      <div className="mb-4 flex items-center gap-2">
        <button
          onClick={handleBack}
          className="p-2 border-2 border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-all duration-200 font-bold text-xs"
        >
          [←] BACK
        </button>

      </div>

      {/* Flash Card - Blown Up Version */}
      <div className="bg-black border-2 border-green-400 overflow-hidden relative">
        {/* Flash Image */}
        <div className="aspect-square overflow-hidden relative">
          <FadeInImage
            src={getImageUrl(flash)}
            alt={`Flash ${flash.flash_id}`}
            fill
            className="object-cover"
          />
        </div>

        {/* Flash Info - Match Feed UI */}
        <div className="p-4 space-y-3 bg-gray-900">
          {/* Flash Name/ID */}
          <div className="text-green-400 text-lg font-bold">
            {displayName}
          </div>

          {/* Identification badge if available */}
          {flash.identification && (
            <div className={`inline-flex items-center gap-1 px-2 py-1 text-xs rounded ${
              hasHighConfidenceId
                ? 'bg-green-900 border border-green-400 text-green-400'
                : 'bg-yellow-900 border border-yellow-400 text-yellow-400'
            }`}>
              {hasHighConfidenceId ? '[ID VERIFIED]' : '[ID PENDING]'}
              <span className="opacity-70">
                {(flash.identification.confidence * 100).toFixed(0)}%
              </span>
            </div>
          )}

          {/* Clickable User Info - Match Feed Design */}
          <div
            className="flex items-center gap-2 cursor-pointer hover:bg-gray-800 p-2 -mx-2 rounded transition-colors duration-200"
            role="button"
            tabIndex={0}
            onClick={openPlayerProfile}
            onKeyDown={activateOnKey(openPlayerProfile)}
          >
            {flash.farcaster_pfp && (
              <Image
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
          </div>

          <div className="text-gray-400 text-sm">
            {">"} {flash.city}
          </div>

          <div className="text-gray-500 text-sm">{timeAgo}</div>

          {/* View on Farcaster link if cast_hash exists */}
          {flash.cast_hash && (
            <a
              href={`https://warpcast.com/~/conversations/${flash.cast_hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-purple-400 hover:text-purple-300 text-xs underline"
            >
              View on Farcaster &rarr;
            </a>
          )}
        </div>

        {/* Glow effect */}
        <div className="absolute inset-0 border-2 border-green-400/20 animate-pulse pointer-events-none" />
      </div>

    </div>
  );
}

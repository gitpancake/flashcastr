"use client";

import { useRouter } from "next/navigation";
import { AvatarImage } from "~/components/atom/AvatarImage";
import Link from "next/link";
import { FadeInImage } from "~/components/atom/FadeInImage";
import { confidentName, FLASH_CONFIDENCE_THRESHOLD, type Flash } from "~/lib/flash";

interface FlashPageClientProps {
  flash: Flash;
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

  const verifiedName = confidentName(flash);
  const hasHighConfidenceId = flash.identification !== null && flash.identification.confidence >= FLASH_CONFIDENCE_THRESHOLD;
  const displayName = verifiedName ?? `#${flash.flash_id.toLocaleString()}`;
  const user = flash.farcaster_user;

  return (
    <div className="w-full max-w-2xl mx-auto p-4 font-mono bg-black min-h-dvh">
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={handleBack}
          className="px-3 min-h-[44px] border-2 border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-all duration-200 font-bold text-xs"
        >
          [←] BACK
        </button>

      </div>
      <div className="bg-black border-2 border-green-400 overflow-hidden relative">
        <div className="aspect-square overflow-hidden relative">
          <FadeInImage
            src={flash.image_url ?? ""}
            alt={`Flash ${flash.flash_id}`}
            fill
            className="object-cover"
          />
        </div>
        <div className="p-4 space-y-3 bg-gray-900">
          <div className="text-green-400 text-lg font-bold">
            {displayName}
          </div>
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
          <Link
            href={
              user?.fid
                ? `/profile/${user?.fid}`
                : `/?search=${encodeURIComponent(flash.player ?? "")}`
            }
            className="flex items-center gap-2 min-h-[44px] hover:bg-gray-800 p-2 -mx-2 rounded transition-colors duration-200"
          >
            {user?.pfp_url && (
              <AvatarImage
                src={user?.pfp_url}
                alt={user?.username || flash.player || ""}
                width={20}
                height={20}
                className="rounded-full"
              />
            )}
            <div className="text-white text-sm">
              @ {user?.username || flash.player}
            </div>
          </Link>

          <div className="text-gray-400 text-sm">
            {">"} {flash.city}
          </div>

          <div className="text-gray-400 text-sm">{timeAgo}</div>
          {user?.cast_hash && (
            <a
              href={`https://warpcast.com/~/conversations/${user?.cast_hash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] text-purple-400 hover:text-purple-300 text-xs underline"
            >
              View on Farcaster &rarr;
            </a>
          )}
        </div>
        <div className="absolute inset-0 border-2 border-green-400/20 animate-pulse pointer-events-none" />
      </div>

    </div>
  );
}

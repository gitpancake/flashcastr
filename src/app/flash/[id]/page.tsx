import { cache } from "react";
import { notFound } from "next/navigation";
import { fromUnixTime } from "date-fns";
import type { Metadata } from "next";
import { unifiedFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import { confidentName } from "~/lib/flash";
import formatTimeAgo from "~/lib/help/formatTimeAgo";
import { parsePositiveId } from "~/lib/help/parsePositiveId";
import FlashPageClient from "./FlashPageClient";

const loadFlash = cache((flashId: number) => unifiedFlashesApi.getUnifiedFlash(flashId));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const flashId = parsePositiveId(id);
  if (flashId === null) return notFound();

  let flash: Awaited<ReturnType<typeof loadFlash>>;
  try {
    flash = await loadFlash(flashId);
  } catch (error) {
    console.error('Error generating metadata for flash:', error);
    return {
      title: "Flash | Flashcastr",
      description: "Space Invaders flash photo"
    };
  }
  if (!flash) return notFound();
  const playerName = flash.farcaster_user?.username || flash.player || "unknown player";
  const flashName = confidentName(flash);

  const imageUrl = flash.image_url ?? "";
  const title = flashName
    ? `${flashName} by ${playerName} | Flashcastr`
    : `Flash #${flash.flash_id} by ${playerName} | Flashcastr`;
  const location = flash.city ? ` from ${flash.city}` : "";
  const description = flash.text
    ? `${flash.text} - Flash${location} by ${playerName}`
    : `Space Invaders flash${location} by ${playerName}`;

  const baseUrl = process.env.NEXT_PUBLIC_URL || 'https://flashcastr.app';
  const url = `${baseUrl}/flash/${id}`;
  const appName = process.env.NEXT_PUBLIC_FRAME_NAME || "Flashcastr";
  const splashImageUrl = `${baseUrl}/splash.png`;
  const iconUrl = `${baseUrl}/icon.png`;
  const framePreviewMetadata = {
    version: "next",
    imageUrl: imageUrl,
    button: {
      title: flashName ? `View ${flashName}` : `View Flash #${flash.flash_id}`,
      action: {
        type: "launch_frame",
        name: appName,
        url: url,
        splashImageUrl,
        iconUrl,
        splashBackgroundColor: "#000",
      },
    },
  };

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      ...(imageUrl
        ? {
            images: [
              {
                url: imageUrl,
                width: 512,
                height: 512,
                alt: flashName ? `${flashName} by ${playerName}` : `Flash #${flash.flash_id} by ${playerName}`,
              }
            ],
          }
        : {}),
      url,
      siteName: "Flashcastr",
      type: "article",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
      creator: "@flashcastr",
      site: "@flashcastr",
    },
    alternates: {
      canonical: url,
    },
    ...(imageUrl
      ? {
          other: {
            "fc:frame": JSON.stringify(framePreviewMetadata),
          },
        }
      : {}),
  };
}

export default async function FlashPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const flashId = parsePositiveId(id);
  if (flashId === null) return notFound();

  const flash = await loadFlash(flashId);
  if (!flash) return notFound();

  const timestamp = flash.timestamp ? fromUnixTime(flash.timestamp) : null;
  const timeAgo = timestamp ? formatTimeAgo(timestamp) : "UNKNOWN";

  return (
    <FlashPageClient
      flash={flash}
      timeAgo={timeAgo}
    />
  );
}

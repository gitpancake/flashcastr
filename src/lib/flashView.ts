import { cache } from "react";
import { notFound } from "next/navigation";
import { fromUnixTime } from "date-fns";
import { unifiedFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import formatTimeAgo from "~/lib/help/formatTimeAgo";
import { parsePositiveId } from "~/lib/help/parsePositiveId";

export const loadFlash = cache((flashId: number) => unifiedFlashesApi.getUnifiedFlash(flashId));

export async function loadFlashView(params: Promise<{ id: string }>) {
  const { id } = await params;
  const flashId = parsePositiveId(id);
  if (flashId === null) return notFound();

  const flash = await loadFlash(flashId);
  if (!flash) return notFound();

  const timeAgo = flash.timestamp ? formatTimeAgo(fromUnixTime(flash.timestamp)) : "UNKNOWN";
  return { flash, timeAgo };
}

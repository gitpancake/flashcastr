import FlashOverlay from "~/components/organism/FlashOverlay";
import { loadFlashView } from "~/lib/flashView";

export default async function InterceptedFlashPage({ params }: { params: Promise<{ id: string }> }) {
  const { flash, timeAgo } = await loadFlashView(params);
  return <FlashOverlay flash={flash} timeAgo={timeAgo} />;
}

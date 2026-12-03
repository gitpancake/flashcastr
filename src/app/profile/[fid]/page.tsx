import { notFound } from "next/navigation";
import { parsePositiveId } from "~/lib/help/parsePositiveId";
import ProfilePageClient from "./ProfilePageClient";

export default async function ProfilePage({ params }: { params: Promise<{ fid: string }> }) {
  const { fid } = await params;
  const parsedFid = parsePositiveId(fid);
  if (parsedFid === null) return notFound();

  return <ProfilePageClient fid={parsedFid} />;
}

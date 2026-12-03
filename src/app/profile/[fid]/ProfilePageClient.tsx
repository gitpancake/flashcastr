"use client";

import { ErrorPanel } from "~/components/atom/ErrorPanel";
import { ProfileSkeleton } from "~/components/atom/ProfileSkeleton";
import UserProfile from "~/components/organism/UserProfile";
import { useGetUser } from "~/hooks/api.flashcastr.app/useGetUser";

export default function ProfilePageClient({ fid }: { fid: number }) {
  const { data, isLoading: userLoading, isError: userError, refetch } = useGetUser(fid);

  if (userLoading) {
    return <ProfileSkeleton />;
  }

  if (userError) {
    return (
      <div className="flex flex-col justify-center items-center w-full min-h-dvh bg-background">
        <ErrorPanel message="Could not load this profile" onRetry={() => refetch()} />
      </div>
    );
  }

  return <UserProfile user={data?.[0]} />;
}

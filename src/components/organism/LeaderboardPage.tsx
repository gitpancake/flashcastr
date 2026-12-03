"use client";

import { Leaderboard } from "~/components/molecule/Leaderboard";
import { useFrame } from "~/components/providers/FrameProvider";
import { useGetLeaderboard } from "~/hooks/api.flashcastr.app/useGetLeaderboard";
import { useGetUser } from "~/hooks/api.flashcastr.app/useGetUser";

export default function LeaderboardPage() {
  const { context } = useFrame();
  const { data: appUserArray } = useGetUser(context?.user?.fid);
  const { data: users = [], isLoading, isError, refetch } = useGetLeaderboard(100);

  return (
    <Leaderboard
      users={users}
      currentUsername={appUserArray?.[0]?.username}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => refetch()}
    />
  );
}

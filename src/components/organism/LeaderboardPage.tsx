"use client";

import { Leaderboard } from "~/components/molecule/Leaderboard";
import { useGetLeaderboard } from "~/hooks/api.flashcastr.app/useGetLeaderboard";
import { useViewer } from "~/hooks/useViewer";

export default function LeaderboardPage() {
  const viewer = useViewer();
  const { data: users = [], isLoading, isError, refetch } = useGetLeaderboard(100);

  return (
    <Leaderboard
      users={users}
      currentUsername={viewer.username}
      isLoading={isLoading}
      isError={isError}
      onRetry={() => refetch()}
    />
  );
}

"use client";

import { Achievements } from "~/components/molecule/Achievements";
import { ErrorPanel } from "~/components/atom/ErrorPanel";
import { Loading } from "~/components/atom/Loading";
import { RequireUser } from "~/components/organism/RequireUser";
import { useUserProgress } from "~/hooks/useUserProgress";

export default function AchievementsPage() {
  const { userProgress, isLoading, isError, refetch } = useUserProgress();

  return (
    <RequireUser>
      {isLoading && <Loading />}
      {isError && <ErrorPanel message="Could not load your stats" onRetry={() => refetch()} />}
      {!isLoading && !isError && <Achievements userProgress={userProgress} />}
    </RequireUser>
  );
}

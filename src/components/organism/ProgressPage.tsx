"use client";

import { Progress } from "~/components/molecule/Progress";
import { RequireUser } from "~/components/organism/RequireUser";
import { useUserProgress } from "~/hooks/useUserProgress";

export default function ProgressPage() {
  const { userProgress } = useUserProgress();
  return (
    <RequireUser>
      <Progress userProgress={userProgress} />
    </RequireUser>
  );
}

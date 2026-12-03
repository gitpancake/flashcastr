"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Loading } from "~/components/atom/Loading";
import { useViewer } from "~/hooks/useViewer";

export function RequireUser({ children }: { children: ReactNode }) {
  const viewer = useViewer();
  const router = useRouter();
  const hasUserContext = !!(viewer.fid && viewer.username);
  const isResolved = viewer.status !== "loading";

  useEffect(() => {
    if (isResolved && !hasUserContext) router.replace("/");
  }, [isResolved, hasUserContext, router]);

  if (!isResolved) return <Loading />;
  if (!hasUserContext) return null;
  return <>{children}</>;
}

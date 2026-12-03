"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Loading } from "~/components/atom/Loading";
import { useFrame } from "~/components/providers/FrameProvider";

export function RequireUser({ children }: { children: ReactNode }) {
  const { context, status } = useFrame();
  const router = useRouter();
  const hasUserContext = !!(context?.user?.fid && context?.user?.username);
  const isResolved = status !== "loading";

  useEffect(() => {
    if (isResolved && !hasUserContext) router.replace("/");
  }, [isResolved, hasUserContext, router]);

  if (!isResolved) return <Loading />;
  if (!hasUserContext) return null;
  return <>{children}</>;
}

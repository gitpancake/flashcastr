"use client";

import { useSession } from "next-auth/react";
import { useFrame } from "~/components/providers/FrameProvider";
import { useGetUser } from "~/hooks/api.flashcastr.app/useGetUser";
import { FEATURES } from "~/lib/constants";

export type ViewerStatus = "loading" | "anonymous" | "ready";

export interface Viewer {
  status: ViewerStatus;
  fid: number | undefined;
  username: string | undefined;
  avatarUrl: string | undefined;
  isAdmin: boolean;
  isLinked: boolean;
  isAuthenticated: boolean;
}

export function useViewer(): Viewer {
  const { status: frameStatus, context } = useFrame();
  const { data: session, status: sessionStatus } = useSession();

  const sessionFid = session?.user?.fid;
  const frameUser = context?.user;
  const fid = sessionFid ?? frameUser?.fid;
  const frameUserIsViewer = frameUser?.fid === fid;

  const { data: linkedUsers } = useGetUser(fid);
  const linkedUser = linkedUsers?.[0];

  const isLoading = frameStatus === "loading" || sessionStatus === "loading";
  const status: ViewerStatus = isLoading ? "loading" : fid === undefined ? "anonymous" : "ready";

  return {
    status,
    fid,
    username: (frameUserIsViewer ? frameUser?.username : undefined) ?? linkedUser?.username,
    avatarUrl: frameUserIsViewer ? frameUser?.pfpUrl : undefined,
    isAdmin: fid !== undefined && fid === FEATURES.ADMIN_FID,
    isLinked: !!linkedUser,
    isAuthenticated: sessionFid !== undefined,
  };
}

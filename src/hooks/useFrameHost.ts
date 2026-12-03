"use client";

import { useFrame } from "~/components/providers/FrameProvider";
import { browserFrameHost, miniAppFrameHost, type FrameHost } from "~/lib/frameHost";

export function useFrameHost(): FrameHost {
  const { status } = useFrame();
  return status === "ready" ? miniAppFrameHost : browserFrameHost;
}

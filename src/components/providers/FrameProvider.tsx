"use client";

import type { Context } from "@farcaster/miniapp-sdk";
import { loadMiniAppSdk, miniAppFrameHost } from "~/lib/frameHost";
import React, { useContext, useEffect, useState } from "react";

export type FrameStatus = "loading" | "ready" | "absent";

interface FrameContextType {
  status: FrameStatus;
  context: Context.MiniAppContext | undefined;
}

function canHostMiniApp(): boolean {
  const isEmbeddedFrame = window !== window.parent;
  const isReactNativeWebView = "ReactNativeWebView" in window;
  return isEmbeddedFrame || isReactNativeWebView;
}

const FrameContext = React.createContext<FrameContextType | undefined>(undefined);

function useFrameBootstrap(): FrameContextType {
  const [status, setStatus] = useState<FrameStatus>("loading");
  const [context, setContext] = useState<Context.MiniAppContext>();

  useEffect(() => {
    let isCancelled = false;
    let removeSdkListeners = () => {};

    const load = async () => {
      if (!canHostMiniApp()) {
        setStatus("absent");
        return;
      }

      const { default: sdk } = await loadMiniAppSdk();
      if (isCancelled) return;
      removeSdkListeners = () => sdk.removeAllListeners();

      const resolvedContext = await sdk.context;
      if (isCancelled) return;
      setContext(resolvedContext);
      setStatus("ready");

      miniAppFrameHost.ready();
    };

    load().catch((error) => {
      console.error("Frame SDK load error:", error);
      if (!isCancelled) setStatus("absent");
    });

    return () => {
      isCancelled = true;
      removeSdkListeners();
    };
  }, []);

  return { status, context };
}

export function FrameProvider({ children }: { children: React.ReactNode }) {
  const frame = useFrameBootstrap();

  return <FrameContext.Provider value={frame}>{children}</FrameContext.Provider>;
}

export function useFrame() {
  const context = useContext(FrameContext);

  if (context === undefined) {
    throw new Error("useFrame must be used within a FrameProvider");
  }

  return context;
}

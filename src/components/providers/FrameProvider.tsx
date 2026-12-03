"use client";

import sdk, { type Context, type FrameNotificationDetails } from "@farcaster/frame-sdk";
import React, { useCallback, useContext, useEffect, useState } from "react";

export type FrameStatus = "loading" | "ready" | "absent";

interface FrameContextType {
  status: FrameStatus;
  context: Context.FrameContext | undefined;
  added: boolean;
  notificationDetails: FrameNotificationDetails | null;
  lastEvent: string;
  addFrame: () => Promise<void>;
  addFrameResult: string;
}

function canHostMiniApp(): boolean {
  const isEmbeddedFrame = window !== window.parent;
  const isReactNativeWebView = "ReactNativeWebView" in window;
  return isEmbeddedFrame || isReactNativeWebView;
}

const FrameContext = React.createContext<FrameContextType | undefined>(undefined);

function useFrameBootstrap(): FrameContextType {
  const [status, setStatus] = useState<FrameStatus>("loading");
  const [context, setContext] = useState<Context.FrameContext>();
  const [added, setAdded] = useState(false);
  const [notificationDetails, setNotificationDetails] = useState<FrameNotificationDetails | null>(null);
  const [lastEvent, setLastEvent] = useState("");
  const [addFrameResult, setAddFrameResult] = useState("");

  const addFrame = useCallback(async () => {
    try {
      setNotificationDetails(null);

      const result = await sdk.actions.addFrame();

      if (result.notificationDetails) {
        setNotificationDetails(result.notificationDetails);
      }
      setAddFrameResult(
        result.notificationDetails ? `Added, got notificaton token ${result.notificationDetails.token} and url ${result.notificationDetails.url}` : "Added, got no notification details"
      );
    } catch (error) {
      console.error("Add frame error:", error);
      if (error instanceof Error) {
        setAddFrameResult(`Error: ${error.message}`);
      } else {
        setAddFrameResult(`Error: ${error}`);
      }
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      if (!canHostMiniApp()) {
        setStatus("absent");
        return;
      }

      const resolvedContext = await sdk.context;
      if (isCancelled) return;
      setContext(resolvedContext);
      setStatus("ready");

      sdk.on("frameAdded", ({ notificationDetails }) => {
        setAdded(true);
        setNotificationDetails(notificationDetails ?? null);
        setLastEvent("Frame added");
      });

      sdk.on("frameAddRejected", ({ reason }) => {
        setAdded(false);
        setLastEvent(`Frame add rejected: ${reason}`);
      });

      sdk.on("frameRemoved", () => {
        setAdded(false);
        setLastEvent("Frame removed");
      });

      sdk.on("notificationsEnabled", ({ notificationDetails }) => {
        setNotificationDetails(notificationDetails ?? null);
        setLastEvent("Notifications enabled");
      });

      sdk.on("notificationsDisabled", () => {
        setNotificationDetails(null);
        setLastEvent("Notifications disabled");
      });

      sdk.on("primaryButtonClicked", () => {
        setLastEvent("Primary button clicked");
      });

      sdk.actions.ready({});
    };

    load().catch((error) => {
      console.error("Frame SDK load error:", error);
      if (!isCancelled) setStatus("absent");
    });

    return () => {
      isCancelled = true;
      sdk.removeAllListeners();
    };
  }, []);

  return { status, context, added, notificationDetails, lastEvent, addFrame, addFrameResult };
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

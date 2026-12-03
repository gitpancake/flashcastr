"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { Suspense, useCallback, useRef, useState } from "react";
import { Loading } from "~/components/atom/Loading";
import { RetroNav } from "~/components/molecule/RetroNav";
import { CommandPalette } from "./CommandPalette";
import { useViewer } from "~/hooks/useViewer";
import { useKeyboardShortcuts } from "~/hooks/useKeyboardShortcuts";
import { useSetupFlow } from "~/hooks/useSetupFlow";
import { useGetUser } from "~/hooks/api.flashcastr.app/useGetUser";
import { TAB_DEFINITIONS } from "~/lib/tabs";
import Setup from "./Setup";

export default function TabsShell({ children }: { children: React.ReactNode }) {
  const viewer = useViewer();
  const router = useRouter();
  const farcasterFid = viewer.fid;
  const hasUserContext = !!(viewer.fid && viewer.username);

  const { data: appUserArray, refetch: refetchAppUser, isLoading: isLoadingUser, isError: isUserError } = useGetUser(farcasterFid);
  const appUser = appUserArray && appUserArray.length > 0 ? appUserArray[0] : undefined;

  const refetchUser = useCallback(() => {
    refetchAppUser();
  }, [refetchAppUser]);
  const setupFlow = useSetupFlow(refetchUser);
  const [isPaletteOpen, setIsPaletteOpen] = useState<boolean>(false);
  const paletteTriggerRef = useRef<HTMLElement | null>(null);
  const openPalette = useCallback((trigger?: HTMLElement) => {
    paletteTriggerRef.current = trigger ?? (document.activeElement as HTMLElement | null);
    setIsPaletteOpen(true);
  }, []);

  const tabKeys = Object.fromEntries(
    TAB_DEFINITIONS.map((tab) => [
      tab.key.toLowerCase(),
      () => router.push(tab.requiresUser && !hasUserContext ? "/" : tab.href),
    ])
  );

  useKeyboardShortcuts({
    keys: setupFlow.isOpen ? undefined : tabKeys,
    onSearch: setupFlow.isOpen ? undefined : () => openPalette(),
    onHelp: setupFlow.isOpen ? undefined : () => openPalette(),
  });

  if (setupFlow.isOpen) {
    return <Setup onSetupComplete={setupFlow.complete} onSkip={setupFlow.skip} />;
  }

  return (
    <div className="flex flex-col w-full min-h-dvh bg-background pb-[calc(58px+env(safe-area-inset-bottom))] md:pb-0">
      <RetroNav hasUserContext={hasUserContext} currentUserFid={farcasterFid} onSearch={openPalette} />

      {farcasterFid && isUserError && (
        <div className="bg-surface border-b border-danger p-3 text-center text-danger text-sm ">
          <p>
            COULD NOT CHECK YOUR ACCOUNT{" "}
            <button type="button" onClick={() => refetchAppUser()} className="min-h-[44px] min-w-[44px] font-bold underline hover:text-white">
              RETRY
            </button>
          </p>
        </div>
      )}

      {farcasterFid && !isLoadingUser && !isUserError && !appUser && !setupFlow.isSkipped && (
        <div className="bg-surface border-b border-foreground p-3 text-center text-foreground text-sm ">
          <p>
            {">>> CONNECT FLASH INVADERS ACCOUNT <<<"}{" "}
            <Link
              href="#"
              onClick={(e) => {
                e.preventDefault();
                setupFlow.open();
              }}
              className="font-bold underline hover:text-white animate-pulse"
            >
              [LINK ACCOUNT]
            </Link>{" "}
            FOR AUTO-CAST & FULL STATS
          </p>
        </div>
      )}

      <div className="flex-1">
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </div>

      <CommandPalette
        open={isPaletteOpen}
        onOpenChange={setIsPaletteOpen}
        returnFocusRef={paletteTriggerRef}
        hasUserContext={hasUserContext}
        hasAppUser={!!appUser}
        onLinkAccount={setupFlow.open}
      />
    </div>
  );
}

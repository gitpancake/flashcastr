"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { Suspense, useCallback, useState } from "react";
import { Loading } from "~/components/atom/Loading";
import { RetroNav } from "~/components/molecule/RetroNav";
import { KeyboardHelp } from "~/components/molecule/KeyboardHelp";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import SearchBar from "~/components/molecule/SearchBar";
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
  const [showSearch, setShowSearch] = useState<boolean>(false);
  const [showHelp, setShowHelp] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");

  const handleSearchSubmit = useCallback((username: string) => {
    setShowSearch(false);
    setSearchTerm("");
    router.push(`/?search=${encodeURIComponent(username)}`);
  }, [router]);

  const tabKeys = Object.fromEntries(
    TAB_DEFINITIONS.map((tab) => [
      tab.key.toLowerCase(),
      () => router.push(tab.requiresUser && !hasUserContext ? "/" : tab.href),
    ])
  );

  useKeyboardShortcuts({
    keys: setupFlow.isOpen ? undefined : tabKeys,
    onSearch: setupFlow.isOpen ? undefined : () => setShowSearch(true),
    onHelp: setupFlow.isOpen ? undefined : () => setShowHelp(true),
  });

  if (setupFlow.isOpen) {
    return <Setup onSetupComplete={setupFlow.complete} onSkip={setupFlow.skip} />;
  }

  return (
    <div className="flex flex-col w-full min-h-dvh bg-background pb-[calc(58px+env(safe-area-inset-bottom))] md:pb-0">
      <RetroNav hasUserContext={hasUserContext} currentUserFid={farcasterFid} onSearch={() => setShowSearch(true)} />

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

      <div className="hidden md:flex justify-end px-6 pt-2">
        <button
          type="button"
          onClick={() => setShowSearch(true)}
          className="min-h-[44px] px-3 py-2 text-xs border border-foreground text-foreground hover:bg-foreground hover:text-background transition-colors duration-base"
        >
          [🔍] SEARCH
        </button>
      </div>

      <div className="flex-1">
        <Suspense fallback={<Loading />}>{children}</Suspense>
      </div>

      <Dialog open={showSearch} onOpenChange={setShowSearch}>
        <DialogContent placement="top" aria-describedby={undefined} className="bg-transparent border-0 p-0 overflow-visible">
          <DialogTitle className="sr-only">Search players</DialogTitle>
          <SearchBar
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onSubmit={handleSearchSubmit}
            autoFocus={true}
          />
          <div className="mt-2 text-center text-xs text-muted">
            TYPE TO SEARCH • ENTER TO GO<span className="[@media(hover:none)]:hidden"> • ESC TO CLOSE</span>
          </div>
        </DialogContent>
      </Dialog>
      {showHelp && <KeyboardHelp hasUserContext={hasUserContext} onClose={() => setShowHelp(false)} />}
    </div>
  );
}

"use client";

import { useState } from "react";
import { useKeyboardShortcuts } from "~/hooks/useKeyboardShortcuts";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { isAnonymousUsername, useSignerFlow } from "~/hooks/useSignerFlow";
import { SignerApproval } from "~/components/molecule/SignerApproval";
import { queryKeys } from "~/lib/queryKeys";
import { User } from "~/lib/api.flashcastr.app/users";

export const RefreshSigner = ({ user }: { user: User }) => {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [username, setUsername] = useState(user.username);

  const { state, start, fail, reset: resetFlow } = useSignerFlow({
    startFailureMessage: "Failed to start refresh.",
    onComplete: () => {
      toast.success("Signer refreshed.");
      queryClient.invalidateQueries({ queryKey: queryKeys.user() });
      close();
    },
  });

  const reset = () => {
    resetFlow();
    setUsername(user.username);
  };

  const close = () => {
    setOpen(false);
    reset();
  };

  useKeyboardShortcuts({
    onEscape: () => {
      if (state.phase === "pending") reset();
      else if (open) close();
    },
  });

  const handleStart = async () => {
    const trimmed = username.trim();
    if (!trimmed) {
      toast.error("Username required.");
      return;
    }
    if (isAnonymousUsername(trimmed)) {
      fail("Username 'Anonymous' not allowed.");
      return;
    }
    await start(trimmed);
  };

  if (!open) {
    return (
      <div className="flex flex-col w-full gap-0 px-4">
        <p className="text-accent text-base">Refresh Neynar Signer</p>
        <div className="flex gap-2 items-center">
          <p className="text-white text-sm basis-10/12">
            Generate new signer if auto-casting stops working or you revoked the old one.
          </p>
          <button
            onClick={() => setOpen(true)}
            className="min-h-[44px] min-w-[44px] grow text-accent hover:text-white text-xs border border-accent px-2 py-1"
          >
            REFRESH
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full gap-2 px-4 py-3 border border-accent bg-background">
      <div className="flex justify-between items-center">
        <p className="text-accent text-base font-bold">REFRESH NEYNAR SIGNER</p>
        <button onClick={close} className="min-h-[44px] min-w-[44px] text-muted hover:text-white text-xs">
          [X]
        </button>
      </div>

      {(state.phase === "idle" || (state.phase === "failed" && state.reason === "error")) && (
        <>
          <div>
            <div className="text-foreground text-xs font-bold mb-1">USERNAME</div>
            <input
              type="text"
              className="w-full bg-surface border border-border text-white px-3 py-2 text-base focus:border-foreground outline-hidden"
              value={username}
              onChange={(e) => setUsername(e.target.value.trim())}
              placeholder="your.username"
            />
            <div className="text-muted text-2xs mt-1">
              Flash Invaders username. Edit if you want to relink under different name.
            </div>
          </div>
          {state.phase === "failed" && state.reason === "error" && state.message && (
            <div className="text-danger text-xs">ERROR: {state.message}</div>
          )}
          <button
            onClick={handleStart}
            disabled={!username.trim()}
            className={`min-h-[44px] w-full p-2 border-2 transition-all duration-base font-bold text-xs ${
              !username.trim()
                ? "border-border text-border cursor-not-allowed"
                : "border-accent text-accent hover:bg-accent hover:text-background"
            }`}
          >
            GENERATE NEW SIGNER
          </button>
        </>
      )}

      {state.phase === "initiating" && (
        <div className="text-center py-6">
          <div data-live className="text-accent text-xs animate-pulse mb-1">CONNECTING...</div>
          <div className="text-muted text-2xs">{`>> Preparing "${username.trim()}" <<`}</div>
        </div>
      )}

      {state.phase === "pending" && (
        <SignerApproval variant="refresh" title="APPROVE NEW SIGNER" approvalUrl={state.approvalUrl} onCancel={reset} />
      )}

      {state.phase === "failed" && state.reason !== "error" && (
        <div className="text-center py-3">
          <div className="text-danger text-xs font-bold mb-1">
            {state.reason === "timeout" ? "TIMEOUT" : "REVOKED"}
          </div>
          <div className="text-muted text-2xs mb-3">{state.message}</div>
          <button
            onClick={reset}
            className="min-h-[44px] w-full p-2 border-2 border-danger text-danger hover:bg-danger hover:text-background font-bold text-xs"
          >
            TRY AGAIN
          </button>
        </div>
      )}
    </div>
  );
};

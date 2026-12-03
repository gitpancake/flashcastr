"use client";

import { useState } from "react";
import { KeyHint } from "~/components/atom/KeyHint";
import { SignerApproval } from "~/components/molecule/SignerApproval";
import { useKeyboardShortcuts } from "~/hooks/useKeyboardShortcuts";
import toast from "react-hot-toast";
import { useSession } from "next-auth/react";
import { useFarcasterSignIn } from "~/hooks/useFarcasterSignIn";
import { isAnonymousUsername, useSignerFlow } from "~/hooks/useSignerFlow";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
import { User } from "~/lib/api.flashcastr.app/users";

type UsernameSearchStatus = "idle" | "loading" | "found" | "not_found" | "error";

interface SetupProps {
  onSetupComplete: (user: User) => void;
  onSkip: () => void;
}

export default function Setup({ onSetupComplete, onSkip }: SetupProps) {
  const { data: session } = useSession();
  const { signIn: handleSignIn, isSigningIn: signingIn, errorMessage: signInError } = useFarcasterSignIn();

  const [searchStatus, setSearchStatus] = useState<UsernameSearchStatus>("idle");
  const [username, setUsername] = useState("");
  const [searchedUsername, setSearchedUsername] = useState("");
  const [searchError, setSearchError] = useState<string | null>(null);

  const { state: signer, start, reset: resetSigner } = useSignerFlow({
    onComplete: onSetupComplete,
    missingApprovalUrlMessage: "Unexpected response from signup initiation. No approval URL provided.",
    startFailureMessage: "Failed to start signup process.",
    onSignerCreated: (response) => {
      if (response.status === "approved" && response.fid && searchedUsername) {
        toast.success("Sign up approved and finalized immediately!");
      }
    },
    onMissingApprovalUrl: () => toast.error("Could not initiate signup properly. No approval URL."),
  });

  const handleUsernameSearch = async () => {
    if (!username.trim()) {
      toast.error("Please enter a username.");
      return;
    }

    if (isAnonymousUsername(username)) {
      setSearchError("The username 'Anonymous' is not allowed. Please choose a different username.");
      setSearchStatus("error");
      setSearchedUsername(username.trim());
      return;
    }

    setSearchStatus("loading");
    setSearchedUsername(username);
    setSearchError(null);

    try {
      const players = await flashesApi.getAllPlayers(username.trim());
      setSearchStatus(players.length > 0 ? "found" : "not_found");
    } catch (error) {
      console.error("Failed to search for player:", error);
      toast.error("Error searching for username. Please try again.");
      setSearchStatus("error");
      setSearchError("Error searching for username.");
    }
  };

  const resetStateAndStartOver = () => {
    resetSigner();
    setSearchStatus("idle");
    setUsername("");
    setSearchedUsername("");
    setSearchError(null);
  };

  const handleProceedToInitiateSignup = async () => {
    const usernameForSignup = searchedUsername || username;
    if (!usernameForSignup) {
      toast.error("Username is missing.");
      return;
    }
    setSearchedUsername(usernameForSignup);
    await start(usernameForSignup);
  };

  const isLoading = searchStatus === "loading" || signer.phase === "initiating";

  useKeyboardShortcuts({
    onEscape: () => {
      if (isLoading || signingIn) return;
      if (signer.phase === "pending") resetStateAndStartOver();
      else onSkip();
    },
  });

  return (
    <div className="w-full max-w-2xl mx-auto p-2 sm:p-6 font-mono bg-black min-h-dvh flex items-center justify-center">
      <div className="w-full max-w-md bg-black border-2 border-green-400 p-4 relative">
        {/* ASCII Header */}
        <div className="text-center mb-4">
          <pre aria-hidden="true" className="text-green-400 text-[8px] sm:text-[11px] leading-none mb-2">
{`
██╗     ██╗███╗   ██╗██╗  ██╗
██║     ██║████╗  ██║██║ ██╔╝
██║     ██║██╔██╗ ██║█████╔╝ 
██║     ██║██║╚██╗██║██╔═██╗ 
███████╗██║██║ ╚████║██║  ██╗
╚══════╝╚═╝╚═╝  ╚═══╝╚═╝  ╚═╝

 ██████╗  ██████╗ ██████╗ ██████╗ ██╗   ██╗███╗   ██╗████████╗
██╔══██╗██╔════╝██╔════╝██╔═══██╗██║   ██║████╗  ██║╚══██╔══╝
███████║██║     ██║     ██║   ██║██║   ██║██╔██╗ ██║   ██║   
██╔══██║██║     ██║     ██║   ██║██║   ██║██║╚██╗██║   ██║   
██║  ██║╚██████╗╚██████╗╚██████╔╝╚██████╔╝██║ ╚████║   ██║   
╚═╝  ╚═╝ ╚═════╝ ╚═════╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═══╝   ╚═╝   
`}
          </pre>
          <div className="text-gray-400 text-xs">CONNECT FLASH INVADERS ACCOUNT</div>
        </div>

        {/* Show Farcaster Sign-in first if not authenticated */}
        {!session ? (
          <div className="text-center">
            <div className="bg-gray-900 border border-gray-600 p-3 mb-4 text-xs">
              <div className="text-green-400 font-bold mb-2">STEP 1: FARCASTER AUTH</div>
              <div className="text-gray-300 leading-relaxed">
                <p>Sign in with Farcaster to connect your Flash Invaders account.</p>
              </div>
            </div>
            
            <div className="space-y-2 mb-4">
              <button
                onClick={handleSignIn}
                disabled={signingIn}
                className={`min-h-[44px] w-full p-2 border-2 transition-all duration-200 font-bold text-xs ${
                  signingIn 
                    ? "border-gray-600 text-gray-600 cursor-not-allowed" 
                    : "border-green-400 text-green-400 hover:bg-green-400 hover:text-black"
                }`}
              >
                {signingIn ? "SIGNING IN..." : "SIGN IN WITH FARCASTER"}
              </button>
              
              <button
                onClick={onSkip}
                className="min-h-[44px] w-full p-2 border border-gray-600 text-gray-400 hover:border-gray-500 hover:text-white transition-all duration-200 text-xs"
              >
                <KeyHint keyName="ESC" />SKIP FOR NOW
              </button>
            </div>
            
            {(signInError ?? searchError) && (
              <div className="text-red-400 text-xs mb-2">{signInError ?? searchError}</div>
            )}
          </div>
        ) : (
          <>
            {/* Flash Invaders Account Setup - Only shown after Farcaster auth */}
            <div className="bg-gray-900 border border-gray-600 p-3 mb-4 text-xs">
              <div className="text-green-400 font-bold mb-2">STEP 2: FLASH INVADERS</div>
              <div className="text-gray-300 leading-relaxed">
                <p>Connect your Flash Invaders account for auto-casting.</p>
              </div>
            </div>

        {signer.phase === "idle" && (
          <>
            {/* Username Input */}
            <div className="mb-4">
              <div className="text-green-400 text-xs font-bold mb-2">USERNAME</div>
              <input
                type="text"
                className="w-full bg-gray-900 border border-gray-600 text-white px-3 py-2 text-base font-mono focus:border-green-400 outline-none placeholder-gray-400"
                placeholder="your.username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value.trim());
                  if (searchStatus === "found" || searchStatus === "not_found" || searchStatus === "error") {
                    setSearchStatus("idle");
                  }
                }}
                disabled={searchStatus === "loading"}
              />
              <div className="text-gray-400 text-[11px] mt-1">Must be public in Flash Invaders app</div>
            </div>

            {searchStatus === "idle" && (
              <button
                onClick={handleUsernameSearch}
                className={`min-h-[44px] w-full p-2 border-2 transition-all duration-200 font-bold text-xs mb-2 ${
                  !username.trim() || isLoading 
                    ? "border-gray-600 text-gray-600 cursor-not-allowed" 
                    : "border-green-400 text-green-400 hover:bg-green-400 hover:text-black"
                }`}
                disabled={!username.trim() || isLoading}
              >
                SEARCH USERNAME
              </button>
            )}
            {searchStatus === "loading" && (
              <div className="text-center py-4">
                <div data-live className="text-green-400 text-xs animate-pulse">SEARCHING...</div>
                <div className="text-gray-400 text-[11px] mt-1">{`>> "${searchedUsername}" <<`}</div>
              </div>
            )}
            
            {searchStatus === "error" && searchError && (
              <div className="text-center mb-4">
                <div className="text-red-400 text-xs mb-2">ERROR: {searchError}</div>
                <button 
                  onClick={resetStateAndStartOver} 
                  className="min-h-[44px] w-full p-2 border-2 border-red-400 text-red-400 hover:bg-red-400 hover:text-black transition-all duration-200 font-bold text-xs"
                >
                  RETRY
                </button>
              </div>
            )}

            {searchStatus === "found" && (
              <div className="text-center mb-4">
                <div className="text-green-400 text-xs mb-3">[*] FOUND: &quot;{searchedUsername}&quot;</div>
                <div className="space-y-2">
                  <button 
                    onClick={handleProceedToInitiateSignup} 
                    className="min-h-[44px] w-full p-2 border-2 border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-all duration-200 font-bold text-xs"
                  >
                    PROCEED
                  </button>
                  <button 
                    onClick={resetStateAndStartOver} 
                    className="min-h-[44px] w-full p-2 border-2 border-gray-600 text-gray-400 hover:bg-gray-600 hover:text-white transition-all duration-200 font-bold text-xs"
                  >
                    CHANGE
                  </button>
                </div>
              </div>
            )}

            {searchStatus === "not_found" && (
              <div className="text-center mb-4">
                <div className="text-yellow-400 text-xs mb-2">? NOT FOUND: &quot;{searchedUsername}&quot;</div>
                <div className="text-gray-400 text-[11px] mb-3">Check spelling or make profile public</div>
                <div className="space-y-2">
                  <button 
                    onClick={handleProceedToInitiateSignup} 
                    className="min-h-[44px] w-full p-2 border-2 border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black transition-all duration-200 font-bold text-xs"
                  >
                    PROCEED ANYWAY
                  </button>
                  <button 
                    onClick={resetStateAndStartOver} 
                    className="min-h-[44px] w-full p-2 border-2 border-gray-600 text-gray-400 hover:bg-gray-600 hover:text-white transition-all duration-200 font-bold text-xs"
                  >
                    CHANGE
                  </button>
                </div>
              </div>
            )}

            {searchStatus !== "loading" &&
              !isLoading && (
                <button
                  onClick={onSkip}
                  className="min-h-[44px] w-full p-2 border border-gray-600 text-gray-400 hover:border-gray-500 hover:text-white transition-all duration-200 text-xs"
                >
                  <KeyHint keyName="ESC" />SKIP FOR NOW
                </button>
              )}
          </>
        )}

        {signer.phase === "initiating" && (
          <div className="text-center py-8">
            <div data-live className="text-green-400 text-xs animate-pulse mb-2">CONNECTING...</div>
            <div className="text-gray-400 text-[11px]">{`>> Preparing "${searchedUsername}" <<`}</div>
          </div>
        )}

        {signer.phase === "pending" && (
          <SignerApproval variant="setup" title="APPROVE CONNECTION" approvalUrl={signer.approvalUrl} onCancel={resetStateAndStartOver} />
        )}

        {signer.phase === "failed" && signer.message && (
          <div className="text-center">
            <div className="text-red-400 text-xs font-bold mb-2">
              {signer.reason === "timeout" ? "TIMEOUT" : signer.reason === "revoked" ? "REVOKED" : "ERROR"}
            </div>
            <div className="text-gray-400 text-[11px] mb-4">{signer.message}</div>
            <button 
              onClick={resetStateAndStartOver} 
              className="min-h-[44px] w-full p-2 border-2 border-red-400 text-red-400 hover:bg-red-400 hover:text-black transition-all duration-200 font-bold text-xs"
            >
              TRY AGAIN
            </button>
          </div>
        )}
          </>
        )}

        {/* Glow effect */}
        <div className="absolute inset-0 border-2 border-green-400/20 animate-pulse pointer-events-none" />
      </div>
    </div>
  );
}

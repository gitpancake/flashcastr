"use client";

import { useFarcasterSignIn } from "~/hooks/useFarcasterSignIn";

interface SignInPromptProps {
  className?: string;
}

export function SignInPrompt({ className = "" }: SignInPromptProps) {
  const { signIn, isSigningIn, errorMessage } = useFarcasterSignIn();

  return (
    <div className={className}>
      <button
        type="button"
        onClick={signIn}
        disabled={isSigningIn}
        className="min-h-[44px] bg-green-400 text-black px-6 py-3 font-bold hover:bg-green-300 transition-colors disabled:opacity-50"
      >
        {isSigningIn ? "SIGNING IN..." : "SIGN IN WITH FARCASTER"}
      </button>
      {errorMessage && <div className="text-red-400 text-xs mt-3">{errorMessage}</div>}
    </div>
  );
}

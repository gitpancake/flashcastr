"use client";

import sdk, { SignIn as SignInCore } from "@farcaster/frame-sdk";
import { getCsrfToken, signIn } from "next-auth/react";
import { useCallback, useState } from "react";

const SIGN_IN_FAILED_MESSAGE = "Failed to sign in with Farcaster";

export function useFarcasterSignIn() {
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const startSignIn = useCallback(async () => {
    setIsSigningIn(true);
    setErrorMessage(null);
    try {
      const nonce = await getCsrfToken();
      if (!nonce) throw new Error("Unable to generate nonce");

      const frameResult = await sdk.actions.signIn({ nonce });
      const authResult = await signIn("credentials", {
        message: frameResult.message,
        signature: frameResult.signature,
        redirect: false,
      });
      if (!authResult || authResult.error) setErrorMessage(SIGN_IN_FAILED_MESSAGE);
    } catch (e) {
      if (e instanceof SignInCore.RejectedByUser) return;
      setErrorMessage(SIGN_IN_FAILED_MESSAGE);
    } finally {
      setIsSigningIn(false);
    }
  }, []);

  return { signIn: startSignIn, isSigningIn, errorMessage };
}

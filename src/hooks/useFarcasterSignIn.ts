"use client";

import { getCsrfToken, signIn } from "next-auth/react";
import { useCallback, useState } from "react";
import { useFrameHost } from "~/hooks/useFrameHost";
import { SignInRejectedError } from "~/lib/frameHost";

const SIGN_IN_FAILED_MESSAGE = "Failed to sign in with Farcaster";

export function useFarcasterSignIn() {
  const frameHost = useFrameHost();
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const startSignIn = useCallback(async () => {
    setIsSigningIn(true);
    setErrorMessage(null);
    try {
      const nonce = await getCsrfToken();
      if (!nonce) throw new Error("Unable to generate nonce");

      const frameResult = await frameHost.signIn(nonce);
      const authResult = await signIn("credentials", {
        message: frameResult.message,
        signature: frameResult.signature,
        redirect: false,
      });
      if (!authResult || authResult.error) setErrorMessage(SIGN_IN_FAILED_MESSAGE);
    } catch (e) {
      if (e instanceof SignInRejectedError) return;
      setErrorMessage(SIGN_IN_FAILED_MESSAGE);
    } finally {
      setIsSigningIn(false);
    }
  }, [frameHost]);

  return { signIn: startSignIn, isSigningIn, errorMessage };
}

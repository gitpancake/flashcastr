"use client";

import { signOut, useSession } from "next-auth/react";
import { useEffect, type ReactNode } from "react";
import { Loading } from "~/components/atom/Loading";
import { useFarcasterSignIn } from "~/hooks/useFarcasterSignIn";

interface SessionGateProps {
  expectedFid: number;
  children: ReactNode;
  fullScreen?: boolean;
}

export function SessionGate({ expectedFid, children, fullScreen = false }: SessionGateProps) {
  const { data: session, status } = useSession();
  const { signIn, isSigningIn, errorMessage } = useFarcasterSignIn();

  const sessionFid = session?.user?.fid;
  const isMismatched = status === "authenticated" && sessionFid !== expectedFid;

  useEffect(() => {
    if (isMismatched) void signOut({ redirect: false });
  }, [isMismatched]);

  if (status === "loading") return <Loading />;
  if (status === "authenticated" && !isMismatched) return <>{children}</>;

  return (
    <div className={`flex flex-col justify-center items-center w-full bg-background text-white p-4 ${fullScreen ? "min-h-dvh" : ""}`}>
      <div className="text-center max-w-md">
        <h1 className="text-foreground text-xl mb-4">SIGN IN REQUIRED</h1>
        <p className="text-muted mb-4">Sign in with Farcaster to change settings for this account.</p>
        <button
          onClick={signIn}
          disabled={isSigningIn}
          className="min-h-[44px] bg-foreground text-background px-6 py-3 font-bold hover:bg-foreground transition-colors disabled:opacity-50"
        >
          {isSigningIn ? "SIGNING IN..." : "SIGN IN WITH FARCASTER"}
        </button>
        {errorMessage && <div className="text-danger text-xs mt-3">{errorMessage}</div>}
      </div>
    </div>
  );
}

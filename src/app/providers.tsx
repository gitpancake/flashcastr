"use client";

import { SessionProvider } from "next-auth/react";
import { FrameProvider } from "~/components/providers/FrameProvider";
import WagmiProvider from "~/components/providers/WagmiProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <WagmiProvider>
        <FrameProvider>{children}</FrameProvider>
      </WagmiProvider>
    </SessionProvider>
  );
}

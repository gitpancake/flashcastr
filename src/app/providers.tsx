"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { useState } from "react";
import { MotionProvider } from "~/components/providers/MotionProvider";
import { FrameProvider } from "~/components/providers/FrameProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  return (
    <SessionProvider>
      <QueryClientProvider client={queryClient}>
        <FrameProvider>
          <MotionProvider>{children}</MotionProvider>
        </FrameProvider>
      </QueryClientProvider>
    </SessionProvider>
  );
}

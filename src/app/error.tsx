"use client";

import { captureException } from "@sentry/nextjs";
import { useEffect } from "react";

export default function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    captureException(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] p-4">
      <div className="text-center">
        <h2 className="text-danger font-pixel text-lg mb-2">{">>> SYSTEM ERROR <<<"}</h2>
        <p className="text-muted text-sm mb-4">Something went wrong. Try again.</p>
        <button
          onClick={reset}
          className="min-h-[44px] px-4 py-2 bg-transparent border border-danger text-danger font-pixel text-xs hover:bg-danger hover:text-background transition-colors"
        >
          RETRY
        </button>
      </div>
    </div>
  );
}

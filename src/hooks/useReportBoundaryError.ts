import { captureException } from "@sentry/nextjs";
import { useEffect } from "react";

export function useReportBoundaryError(error: Error & { digest?: string }) {
  useEffect(() => {
    const wasReportedByServer = error.digest !== undefined;
    if (wasReportedByServer) return;
    captureException(error);
  }, [error]);
}

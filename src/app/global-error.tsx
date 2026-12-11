"use client";

import NextError from "next/error";
import { useReportBoundaryError } from "~/hooks/useReportBoundaryError";

export default function GlobalError({ error }: { error: Error & { digest?: string } }) {
  useReportBoundaryError(error);

  return (
    <html lang="en">
      <body>
        <NextError statusCode={0} />
      </body>
    </html>
  );
}

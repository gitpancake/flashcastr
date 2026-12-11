import { captureException } from "@sentry/nextjs";
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "~/auth";

class InvalidJsonBodyError extends Error {}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new InvalidJsonBodyError("Invalid JSON body");
  }
}

export function invalidJsonResponse(): NextResponse {
  return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
}

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function crossOriginResponse(): NextResponse {
  return NextResponse.json({ error: "Cross-origin request rejected" }, { status: 403 });
}

export async function getSessionFid(): Promise<number | null> {
  const session = await getSession();
  const fid = session?.user?.fid;
  return typeof fid === "number" && Number.isFinite(fid) ? fid : null;
}

function reportRouteError(request: NextRequest, message: string, error: unknown): void {
  console.error(message, error);
  captureException(error, { tags: { route: request.nextUrl.pathname } });
}

export function withApiGuard(
  handler: (request: NextRequest, ctx: { fid: number }) => Promise<NextResponse>,
  options?: { unauthorized?: () => NextResponse }
) {
  return async (request: NextRequest): Promise<NextResponse> => {
    if (!isSameOrigin(request)) {
      return crossOriginResponse();
    }

    let fid: number | null;
    try {
      fid = await getSessionFid();
    } catch (error) {
      reportRouteError(request, "Error resolving session:", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }

    if (fid === null) {
      return options?.unauthorized
        ? options.unauthorized()
        : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
      return await handler(request, { fid });
    } catch (error) {
      if (error instanceof InvalidJsonBodyError) return invalidJsonResponse();
      reportRouteError(request, "Error handling request:", error);
      return NextResponse.json({ error: "Internal server error" }, { status: 500 });
    }
  };
}

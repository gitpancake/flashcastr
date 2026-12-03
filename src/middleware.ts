import { NextRequest, NextResponse } from "next/server";
import { parsePositiveId } from "~/lib/help/parsePositiveId";

const ID_ROUTE = /^\/(flash|profile)\/([^/]+)\/?$/;

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

export function middleware(request: NextRequest) {
  const match = ID_ROUTE.exec(request.nextUrl.pathname);
  if (!match || parsePositiveId(safeDecode(match[2])) !== null) return NextResponse.next();

  return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
}

export const config = {
  matcher: ["/flash/:id*", "/profile/:id*"],
};

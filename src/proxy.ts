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

export function proxy(request: NextRequest) {
  const match = ID_ROUTE.exec(request.nextUrl.pathname);
  if (!match) return NextResponse.next();

  if (parsePositiveId(safeDecode(match[2])) === null) {
    return NextResponse.rewrite(new URL("/_not-found", request.url), { status: 404 });
  }

  if (request.method === "HEAD") {
    return new NextResponse(null, {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/flash/:id*", "/profile/:id*"],
};

import { NextResponse } from "next/server";
import neynarClient from "~/lib/neynar/client";
import { createRateLimiter, createTtlCache, getClientIp } from "~/lib/rateLimit";

const CACHE_TTL_SECONDS = 300;
const consumeIpQuota = createRateLimiter({ limit: 30, windowMs: 60_000 });
const userCache = createTtlCache<unknown>({ ttlMs: CACHE_TTL_SECONDS * 1000, maxEntries: 1000 });
const cacheHeaders = { "Cache-Control": `public, s-maxage=${CACHE_TTL_SECONDS}, stale-while-revalidate=60` };

export async function GET(request: Request) {
  const url = new URL(request.url);
  const fid = url.searchParams.get("fid");

  const fidNumber = Number(fid);
  if (!fid || !Number.isInteger(fidNumber) || fidNumber <= 0) {
    return NextResponse.json({ error: "Valid fid is required" }, { status: 400 });
  }

  const cachedUser = userCache.get(String(fidNumber));
  if (cachedUser) {
    return NextResponse.json(cachedUser, { status: 200, headers: cacheHeaders });
  }

  const quota = consumeIpQuota(getClientIp(request));
  if (!quota.allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      { status: 429, headers: { "Retry-After": String(quota.retryAfterSeconds) } }
    );
  }

  try {
    const user = await neynarClient.fetchBulkUsers({
      fids: [fidNumber],
    });

    if (!user?.users?.length) {
      return NextResponse.json({ error: "Neynar user not found" }, { status: 404 });
    }

    userCache.set(String(fidNumber), user.users[0]);
    return NextResponse.json(user.users[0], { status: 200, headers: cacheHeaders });
  } catch (error) {
    console.error("Error fetching Neynar user:", error);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 502 });
  }
}

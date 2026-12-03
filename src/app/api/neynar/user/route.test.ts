import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fetchBulkUsers = vi.hoisted(() => vi.fn());
vi.mock("~/lib/neynar/client", () => ({ default: { fetchBulkUsers } }));

import { GET } from "./route";

let ipCounter = 0;
let ip: string;

function call(fid: string, requestIp = ip) {
  return GET(
    new Request(`https://app.test/api/neynar/user?fid=${fid}`, {
      headers: { "x-forwarded-for": `${requestIp}, 10.0.0.1` },
    })
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  fetchBulkUsers.mockReset();
  fetchBulkUsers.mockImplementation(async ({ fids }: { fids: number[] }) => ({
    users: [{ fid: fids[0] }],
  }));
  ip = `1.1.1.${++ipCounter}`;
});

afterEach(() => {
  vi.useRealTimers();
});

describe("GET /api/neynar/user", () => {
  it("rejects an invalid fid with 400", async () => {
    expect((await call("abc")).status).toBe(400);
  });

  it("caches per fid so repeat lookups hit neynar once", async () => {
    await call("500");
    const second = await call("500");
    expect(await second.json()).toEqual({ fid: 500 });
    expect(fetchBulkUsers).toHaveBeenCalledTimes(1);
  });

  it("refetches after the cache expires", async () => {
    await call("501");
    vi.advanceTimersByTime(10 * 60 * 1000);
    await call("501");
    expect(fetchBulkUsers).toHaveBeenCalledTimes(2);
  });

  it("returns 429 with Retry-After once an ip exceeds the limit, and other ips are unaffected", async () => {
    for (let fid = 1000; fid < 1030; fid++) {
      expect((await call(String(fid))).status).toBe(200);
    }
    const limited = await call("2000");
    expect(limited.status).toBe(429);
    expect(Number(limited.headers.get("retry-after"))).toBeGreaterThan(0);
    expect((await call("2000", "9.9.9.9")).status).toBe(200);
  });

  it("serves cached fids without spending the ip quota", async () => {
    await call("700");
    for (let i = 0; i < 40; i++) expect((await call("700")).status).toBe(200);
  });

  it("allows the ip again after the window passes", async () => {
    for (let fid = 3000; fid < 3031; fid++) await call(String(fid));
    vi.advanceTimersByTime(61 * 1000);
    expect((await call("4000")).status).toBe(200);
  });

  it("does not cache upstream failures", async () => {
    fetchBulkUsers.mockRejectedValueOnce(new Error("neynar down"));
    expect((await call("600")).status).toBe(502);
    expect((await call("600")).status).toBe(200);
  });
});

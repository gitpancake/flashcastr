import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSession } from "~/auth";
import { addExperimentalUserRedis, getExperimentalUsersRedis } from "~/lib/redis";
import { DELETE, GET, POST } from "./route";

vi.mock("~/lib/constants", () => ({ FEATURES: { ADMIN_FID: 1 } }));
vi.mock("~/auth", () => ({ getSession: vi.fn() }));
vi.mock("~/lib/redis", () => ({
  getExperimentalUsersRedis: vi.fn(),
  addExperimentalUserRedis: vi.fn(),
  removeExperimentalUserRedis: vi.fn(),
}));

const asAdmin = () => vi.mocked(getSession).mockResolvedValue({ user: { fid: 1 } } as never);

function jsonRequest(method: string, body: string) {
  return new NextRequest("https://app.test/api/admin/experimental-users", {
    method,
    body,
    headers: { host: "app.test" },
  });
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("admin experimental-users route", () => {
  it("rejects non-admin sessions with 403", async () => {
    vi.mocked(getSession).mockResolvedValue({ user: { fid: 2 } } as never);
    const response = await GET(new NextRequest("https://app.test/x", { headers: { host: "app.test" } }));
    expect(response.status).toBe(403);
  });

  it("lists users for the admin", async () => {
    asAdmin();
    vi.mocked(getExperimentalUsersRedis).mockResolvedValue([5, 6]);
    const response = await GET(new NextRequest("https://app.test/x", { headers: { host: "app.test" } }));
    expect(await response.json()).toEqual({ success: true, users: [5, 6] });
  });

  it("returns 500 on list when redis is unreachable", async () => {
    asAdmin();
    vi.mocked(getExperimentalUsersRedis).mockRejectedValue(new Error("ECONNREFUSED"));
    const response = await GET(new NextRequest("https://app.test/x", { headers: { host: "app.test" } }));
    expect(response.status).toBe(500);
  });

  it("returns 500 on add when redis is unreachable", async () => {
    asAdmin();
    vi.mocked(addExperimentalUserRedis).mockRejectedValue(new Error("ECONNREFUSED"));
    const response = await POST(jsonRequest("POST", JSON.stringify({ userFid: 9 })));
    expect(response.status).toBe(500);
  });

  it("returns 400 on a malformed body", async () => {
    asAdmin();
    expect((await POST(jsonRequest("POST", "{nope"))).status).toBe(400);
    expect((await DELETE(jsonRequest("DELETE", "{nope"))).status).toBe(400);
  });

  it("rejects adding the admin themselves", async () => {
    asAdmin();
    const response = await POST(jsonRequest("POST", JSON.stringify({ userFid: 1 })));
    expect(response.status).toBe(400);
  });
});

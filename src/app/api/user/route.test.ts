import { NextRequest } from "next/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSession } from "~/auth";
import { PUT } from "./route";

vi.mock("~/auth", () => ({ getSession: vi.fn() }));
vi.mock("~/lib/api.flashcastr.app/users", () => ({
  usersApi: { setAutoCast: vi.fn(), deleteUser: vi.fn() },
}));

beforeEach(() => {
  vi.mocked(getSession).mockResolvedValue({ user: { fid: 3 } } as never);
});

describe("PUT /api/user", () => {
  it("returns 400 on a malformed JSON body", async () => {
    const response = await PUT(
      new NextRequest("https://app.test/api/user", { method: "PUT", body: "{nope", headers: { host: "app.test" } })
    );
    expect(response.status).toBe(400);
  });

  it("returns 400 when the body is JSON null", async () => {
    const response = await PUT(
      new NextRequest("https://app.test/api/user", { method: "PUT", body: "null", headers: { host: "app.test" } })
    );
    expect(response.status).toBe(400);
  });
});

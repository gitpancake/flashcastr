import { NextRequest } from "next/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@farcaster/miniapp-node", () => ({
  parseWebhookEvent: vi.fn(),
  verifyAppKeyWithNeynar: vi.fn(),
}));
vi.mock("~/lib/kv", () => ({
  deleteUserNotificationDetails: vi.fn(),
  setUserNotificationDetails: vi.fn(),
}));
vi.mock("~/lib/notifs", () => ({ sendFrameNotification: vi.fn() }));

import { POST } from "./route";

describe("POST /api/webhook", () => {
  it("returns 400 on a malformed JSON body", async () => {
    vi.stubEnv("NEYNAR_API_KEY", "");
    vi.stubEnv("NEYNAR_CLIENT_ID", "");
    const response = await POST(
      new NextRequest("https://app.test/api/webhook", { method: "POST", body: "{nope" })
    );
    expect(response.status).toBe(400);
  });
});

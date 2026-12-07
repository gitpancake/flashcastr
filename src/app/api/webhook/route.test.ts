import { describe, expect, it } from "vitest";
import { POST } from "./route";

describe("POST /api/webhook", () => {
  it("replies 200 with success", async () => {
    const response = await POST();

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });
  });
});

import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { middleware } from "./middleware";

function run(path: string) {
  return middleware(new NextRequest(`https://flashcastr.test${path}`));
}

describe("middleware", () => {
  it.each(["/flash/abc", "/flash/1e3", "/flash/0x10", "/profile/abc", "/profile/-1"])(
    "answers %s with a 404",
    (path) => {
      const response = run(path);
      expect(response.status).toBe(404);
    }
  );

  it.each(["/flash/42", "/flash/999999999999", "/profile/7", "/", "/leaderboard"])(
    "lets %s through",
    (path) => {
      const response = run(path);
      expect(response.status).toBe(200);
      expect(response.headers.get("x-middleware-next")).toBe("1");
    }
  );
});

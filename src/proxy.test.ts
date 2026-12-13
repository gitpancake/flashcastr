import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "./proxy";

function run(path: string, method = "GET") {
  return proxy(new NextRequest(`https://flashcastr.test${path}`, { method }));
}

describe("proxy", () => {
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

  it.each(["/flash/42", "/profile/7", "/flash/42/"])("answers HEAD %s with an empty html 200", async (path) => {
    const response = run(path, "HEAD");
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("text/html; charset=utf-8");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.get("x-middleware-next")).toBeNull();
    expect(await response.text()).toBe("");
  });

  it.each(["/flash/abc", "/profile/-1"])("answers HEAD %s with a 404", (path) => {
    const response = run(path, "HEAD");
    expect(response.status).toBe(404);
    expect(response.headers.get("x-middleware-rewrite")).toContain("/_not-found");
  });

  it("lets HEAD on other routes through", () => {
    expect(run("/leaderboard", "HEAD").headers.get("x-middleware-next")).toBe("1");
  });
});

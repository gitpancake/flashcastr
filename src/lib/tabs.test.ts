import { describe, expect, it } from "vitest";
import { TAB_DEFINITIONS, tabFromPathname } from "./tabs";

describe("tabs", () => {
  it("gives every tab its own URL", () => {
    expect(TAB_DEFINITIONS.map((tab) => tab.href)).toEqual(["/", "/global", "/leaderboard", "/progress", "/achievements"]);
  });

  it("resolves the active tab from the pathname", () => {
    expect(tabFromPathname("/global")).toBe("global");
    expect(tabFromPathname("/")).toBe("feed");
    expect(tabFromPathname("/flash/1")).toBeUndefined();
  });
});

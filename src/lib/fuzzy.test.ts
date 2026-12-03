import { describe, expect, it } from "vitest";
import { rankByQuery, scoreMatch } from "./fuzzy";

describe("scoreMatch", () => {
  it("returns 0 when characters are not a subsequence", () => {
    expect(scoreMatch("xyz", "paris")).toBe(0);
  });

  it("matches case-insensitively", () => {
    expect(scoreMatch("PAR", "paris")).toBeGreaterThan(0);
  });

  it("scores an empty query above zero so everything lists", () => {
    expect(scoreMatch("", "paris")).toBeGreaterThan(0);
  });

  it("ranks exact above prefix above substring above scattered", () => {
    const exact = scoreMatch("paris", "paris");
    const prefix = scoreMatch("par", "paris");
    const substring = scoreMatch("ari", "paris");
    const scattered = scoreMatch("pis", "paris");
    expect(exact).toBeGreaterThan(prefix);
    expect(prefix).toBeGreaterThan(substring);
    expect(substring).toBeGreaterThan(scattered);
    expect(scattered).toBeGreaterThan(0);
  });

  it("scores a word-start match above a mid-word match", () => {
    expect(scoreMatch("yo", "new york")).toBeGreaterThan(scoreMatch("yo", "bayou"));
  });
});

describe("rankByQuery", () => {
  const items = [{ label: "LEADERBOARD" }, { label: "GLOBAL" }, { label: "FEED" }];

  it("drops non-matches and sorts best first", () => {
    expect(rankByQuery(items, "l", (item) => item.label).map((item) => item.label)).toEqual(["LEADERBOARD", "GLOBAL"]);
  });

  it("keeps original order on ties", () => {
    expect(rankByQuery(items, "", (item) => item.label)).toEqual(items);
  });
});

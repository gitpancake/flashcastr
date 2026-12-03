import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";

describe("sitemap", () => {
  it("lists the home page", () => {
    const entries = sitemap();

    expect(entries.map((entry) => entry.url)).toContain("https://flashcastr.app");
  });
});

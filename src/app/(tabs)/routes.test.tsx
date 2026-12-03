import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { TAB_DEFINITIONS } from "~/lib/tabs";

describe("tab routes", () => {
  it.each(TAB_DEFINITIONS)("has a page for $label at $href", (tab) => {
    const dir = path.join(__dirname, tab.href === "/" ? "" : tab.href);
    expect(readdirSync(dir)).toContain("page.tsx");
  });
});

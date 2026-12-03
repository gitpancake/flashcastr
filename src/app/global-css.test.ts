import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const srcRoot = path.resolve(__dirname, "..");
const globalsCss = readFileSync(path.join(__dirname, "globals.css"), "utf8");

function listSourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return listSourceFiles(full);
    const isSource = /\.(tsx|ts|css)$/.test(entry) && !/\.test\./.test(entry);
    return isSource ? [full] : [];
  });
}

const sourceFiles = listSourceFiles(srcRoot);

describe("viewport", () => {
  it("is dark, covers the notch, and sets a theme colour", async () => {
    const { viewport } = await import("./layout");
    expect(viewport).toMatchObject({
      colorScheme: "dark",
      themeColor: "#000000",
      viewportFit: "cover",
    });
  });
});

describe("globals.css", () => {
  it("declares dark colour scheme", () => {
    expect(globalsCss).toMatch(/color-scheme:\s*dark/);
  });

  it("gives buttons and links instant press feedback", () => {
    expect(globalsCss).toMatch(/button:not\(:disabled\):active/);
    expect(globalsCss).toMatch(/\[role="button"\]:active/);
    expect(globalsCss).toMatch(/translate\(0,?\s*1px\)/);
  });

  it("shows a 2px green focus ring on keyboard focus", () => {
    expect(globalsCss).toMatch(/:focus-visible\s*{[^}]*outline:\s*2px solid hsl\(var\(--foreground\)\)/);
  });

  it("collapses motion under prefers-reduced-motion except live indicators", () => {
    const block = globalsCss.match(/@media \(prefers-reduced-motion: reduce\)\s*{[\s\S]*?\n}\n/);
    expect(block).not.toBeNull();
    expect(block![0]).toMatch(/animation-duration:\s*0\.01ms/);
    expect(block![0]).toMatch(/\[data-live\]/);
  });

  it("does not hide scrollbars on every element", () => {
    expect(globalsCss).not.toMatch(/\*::-webkit-scrollbar\s*{\s*display:\s*none/);
    expect(globalsCss).not.toMatch(/\*\s*{[^}]*scrollbar-width:\s*none/);
  });

  it("keeps text inputs at 16px on touch screens", () => {
    expect(globalsCss).toMatch(/input,\s*textarea,\s*select\s*{[^}]*font-size:\s*16px/);
  });
});

describe("source", () => {
  it.each(sourceFiles.map((file) => [path.relative(srcRoot, file), file]))(
    "%s uses no vh viewport units",
    (_name, file) => {
      const content = readFileSync(file, "utf8");
      expect(content).not.toMatch(/min-h-screen|\bh-screen\b|\bw-screen\b|\d+vh\b|\[\d+vh\]/);
    },
  );

  it("every clickable non-button element is a keyboard-focusable button role", () => {
    const offenders = sourceFiles.filter((file) => {
      const content = readFileSync(file, "utf8");
      const clickableDivs = content.match(/<div\b[^>]*?\bonClick=[\s\S]*?>/g) ?? [];
      return clickableDivs.some((tag) => !/role="button"/.test(tag) && !/fixed inset-0/.test(tag));
    });
    expect(offenders.map((file) => path.relative(srcRoot, file))).toEqual([]);
  });

  it("Progress has no nested scroller", () => {
    const progress = readFileSync(path.join(srcRoot, "components/molecule/Progress.tsx"), "utf8");
    expect(progress).not.toMatch(/overflow-y-auto/);
  });
});

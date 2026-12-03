import { readFileSync } from "node:fs";
import path from "node:path";
import { compile } from "@tailwindcss/node";
import { describe, expect, it } from "vitest";

const globalsCssPath = path.join(__dirname, "globals.css");

async function buildUtilities(candidates: string[]) {
  const compiler = await compile(readFileSync(globalsCssPath, "utf8"), {
    base: __dirname,
    onDependency: () => {},
  });
  return compiler.build(candidates);
}

describe("design tokens under Tailwind 4", () => {
  it("resolves the colour tokens, including opacity modifiers", async () => {
    const css = await buildUtilities(["bg-surface", "text-foreground", "border-border-strong", "bg-background/90", "text-danger", "bg-heat-3"]);
    expect(css).toContain("hsl(var(--surface))");
    expect(css).toContain("hsl(var(--foreground))");
    expect(css).toContain("hsl(var(--border-strong))");
    expect(css).toContain("hsl(var(--background))");
    expect(css).toContain("hsl(var(--danger))");
    expect(css).toContain("hsl(var(--heat-3))");
  });

  it("resolves font-pixel to the Space Invaders face", async () => {
    const css = await buildUtilities(["font-pixel", "font-mono"]);
    expect(css).toMatch(/\.font-pixel\s*{[^}]*"Space Invaders"/);
    expect(css).toMatch(/\.font-mono\s*{[^}]*ui-monospace/);
  });

  it("resolves text-2xs to 11px with a 16px line height", async () => {
    const css = await buildUtilities(["text-2xs"]);
    expect(css).toMatch(/\.text-2xs\s*{[^}]*font-size:\s*11px/);
    expect(css).toMatch(/\.text-2xs\s*{[^}]*16px/);
  });

  it("resolves duration-fast and duration-base to 150ms and 250ms", async () => {
    const css = await buildUtilities(["duration-fast", "duration-base"]);
    expect(css).toMatch(/\.duration-fast\s*{[^}]*150ms/);
    expect(css).toMatch(/\.duration-base\s*{[^}]*250ms/);
  });

  it("keeps the themed radius scale on --radius", async () => {
    const css = await buildUtilities(["rounded-lg", "rounded-md", "rounded-sm"]);
    expect(css).toContain("var(--radius)");
    expect(css).toContain("calc(var(--radius) - 2px)");
    expect(css).toContain("calc(var(--radius) - 4px)");
  });

  it("emits scrollbar-hide and the fade-in animation", async () => {
    const css = await buildUtilities(["scrollbar-hide", "animate-fade-in"]);
    expect(css).toMatch(/\.scrollbar-hide\s*{[^}]*scrollbar-width:\s*none/);
    expect(css).toMatch(/@keyframes fade-in/);
  });

  it("emits the tw-animate-css enter and exit utilities the dialog uses", async () => {
    const css = await buildUtilities(["animate-in", "animate-out", "fade-in-0", "fade-out-0"]);
    expect(css).toContain(".animate-in");
    expect(css).toContain(".animate-out");
  });
});

import { readFileSync } from "node:fs";
import path from "node:path";
import { minimatch } from "minimatch";
import { describe, expect, it } from "vitest";

const vercelConfig = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, "vercel.json"), "utf8"),
);

const deploymentRules: Record<string, boolean> =
  vercelConfig.git?.deploymentEnabled ?? {};

function deploysBranch(branch: string): boolean {
  const matchingRules = Object.entries(deploymentRules).filter(([pattern]) =>
    minimatch(branch, pattern),
  );
  if (matchingRules.length === 0) return true;
  return matchingRules.some(([, isEnabled]) => isEnabled);
}

describe("vercel.json git.deploymentEnabled", () => {
  it("deploys main", () => {
    expect(deploysBranch("main")).toBe(true);
  });

  it.each(["feature/x", "fix/x", "refactor/x", "chore/x", "dev"])(
    "does not deploy %s",
    (branch) => {
      expect(deploysBranch(branch)).toBe(false);
    },
  );

  it("keeps the build settings", () => {
    expect(vercelConfig.buildCommand).toBe("next build");
    expect(vercelConfig.framework).toBe("nextjs");
  });
});

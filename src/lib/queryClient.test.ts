// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { DEFAULT_RETRY_COUNT, DEFAULT_STALE_TIME_MS, getQueryClient, makeQueryClient } from "./queryClient";

describe("query client", () => {
  it("sets default staleTime and retry", () => {
    const defaults = makeQueryClient().getDefaultOptions().queries;

    expect(defaults?.staleTime).toBe(DEFAULT_STALE_TIME_MS);
    expect(defaults?.retry).toBe(DEFAULT_RETRY_COUNT);
  });

  it("returns the same client on every browser call", () => {
    expect(getQueryClient()).toBe(getQueryClient());
  });
});

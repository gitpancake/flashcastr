import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getFarcasterMetadata } from "./metadata";

const TEST_MNEMONIC = "test test test test test test test test test test test junk";

function decodeBase64Url(encoded: string) {
  return JSON.parse(Buffer.from(encoded, "base64url").toString("utf-8"));
}

describe("getFarcasterMetadata", () => {
  beforeEach(() => {
    vi.stubEnv("FRAME_METADATA", "");
    vi.stubEnv("NEXT_PUBLIC_URL", "https://flashcastr.test");
    vi.stubEnv("SEED_PHRASE", TEST_MNEMONIC);
    vi.stubEnv("FID", "123");
  });

  afterEach(() => vi.unstubAllEnvs());

  it("encodes header, payload and signature as base64url", async () => {
    const { accountAssociation } = await getFarcasterMetadata();
    const base64urlAlphabet = /^[A-Za-z0-9_-]+$/;

    expect(accountAssociation?.header).toMatch(base64urlAlphabet);
    expect(accountAssociation?.payload).toMatch(base64urlAlphabet);
    expect(accountAssociation?.signature).toMatch(base64urlAlphabet);
    expect(decodeBase64Url(accountAssociation!.header)).toMatchObject({ fid: 123, type: "custody" });
    expect(decodeBase64Url(accountAssociation!.payload)).toEqual({ domain: "flashcastr.test" });
  });
});

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { viemConnector, createAppClient, verifySignInMessage } = vi.hoisted(() => ({
  viemConnector: vi.fn(),
  createAppClient: vi.fn(),
  verifySignInMessage: vi.fn(),
}));
vi.mock("@farcaster/auth-client", () => ({ createAppClient, viemConnector }));
vi.mock("next-auth", () => ({ getServerSession: vi.fn() }));
vi.mock("next-auth/providers/credentials", () => ({ default: (options: unknown) => options }));

import { authOptions, createEthereumConnector } from "./auth";

type Authorize = (
  credentials: { message: string; signature: string },
  req: { body: { csrfToken?: string } },
) => Promise<{ id: string } | null>;

const { authorize } = authOptions.providers[0] as unknown as { authorize: Authorize };
const credentials = { message: "signed message", signature: "0xsignature" };

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "error").mockImplementation(() => {});
  createAppClient.mockReturnValue({ verifySignInMessage });
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.resetAllMocks();
});

describe("createEthereumConnector", () => {
  it("passes OPTIMISM_RPC_URL to the viem connector", () => {
    vi.stubEnv("OPTIMISM_RPC_URL", "https://rpc.example/key");
    createEthereumConnector();
    expect(viemConnector).toHaveBeenCalledWith({ rpcUrl: "https://rpc.example/key" });
  });
});

describe("authorize", () => {
  beforeEach(() => {
    vi.stubEnv("NEXTAUTH_URL", "https://app.flashcastr.test:8443/base");
    verifySignInMessage.mockResolvedValue({ success: true, fid: 732 });
  });

  it("rejects a request with no CSRF token without verifying it", async () => {
    await expect(authorize(credentials, { body: {} })).resolves.toBeNull();
    expect(verifySignInMessage).not.toHaveBeenCalled();
  });

  it("verifies against the NEXTAUTH_URL hostname with the CSRF token as nonce", async () => {
    await authorize(credentials, { body: { csrfToken: "csrf-123" } });
    expect(verifySignInMessage).toHaveBeenCalledWith({
      message: "signed message",
      signature: "0xsignature",
      domain: "app.flashcastr.test",
      nonce: "csrf-123",
    });
  });

  it("returns null when verification fails", async () => {
    verifySignInMessage.mockResolvedValue({ success: false, fid: 732 });
    await expect(authorize(credentials, { body: { csrfToken: "csrf-123" } })).resolves.toBeNull();
  });

  it.each([732, 9001])("returns verified fid %i as the user id, ignoring client-supplied fields", async (fid) => {
    verifySignInMessage.mockResolvedValue({ success: true, fid });
    const spoofed = { ...credentials, name: "1", pfp: "1" };
    await expect(authorize(spoofed, { body: { csrfToken: "csrf-123" } })).resolves.toEqual({ id: String(fid) });
  });

  it("throws in production when NEXTAUTH_URL is unset", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXTAUTH_URL", undefined);
    await expect(authorize(credentials, { body: { csrfToken: "csrf-123" } })).rejects.toThrow(
      "NEXTAUTH_URL must be set in production",
    );
    expect(verifySignInMessage).not.toHaveBeenCalled();
  });
});

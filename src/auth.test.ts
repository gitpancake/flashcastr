import { afterEach, describe, expect, it, vi } from "vitest";

const viemConnector = vi.hoisted(() => vi.fn());
vi.mock("@farcaster/auth-client", () => ({ createAppClient: vi.fn(), viemConnector }));
vi.mock("next-auth", () => ({ getServerSession: vi.fn() }));
vi.mock("next-auth/providers/credentials", () => ({ default: vi.fn() }));

import { createEthereumConnector } from "./auth";

afterEach(() => {
  vi.unstubAllEnvs();
  viemConnector.mockReset();
});

describe("createEthereumConnector", () => {
  it("passes OPTIMISM_RPC_URL to the viem connector", () => {
    vi.stubEnv("OPTIMISM_RPC_URL", "https://rpc.example/key");
    createEthereumConnector();
    expect(viemConnector).toHaveBeenCalledWith({ rpcUrl: "https://rpc.example/key" });
  });
});

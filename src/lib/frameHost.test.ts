// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";

const sdkActions = vi.hoisted(() => ({
  openUrl: vi.fn(),
  composeCast: vi.fn(),
  signIn: vi.fn(),
  viewCast: vi.fn(),
}));
const sdkHaptics = vi.hoisted(() => ({
  impactOccurred: vi.fn(),
  notificationOccurred: vi.fn(),
  selectionChanged: vi.fn(),
}));
const sdkCapabilities = vi.hoisted(() => ({ getCapabilities: vi.fn() }));
vi.mock("@farcaster/miniapp-sdk", () => {
  class RejectedByUser extends Error {}
  return {
    default: { actions: sdkActions, haptics: sdkHaptics, getCapabilities: sdkCapabilities.getCapabilities },
    SignIn: { RejectedByUser },
  };
});

const authClient = vi.hoisted(() => ({
  createChannel: vi.fn(),
  watchStatus: vi.fn(),
}));
const authModule = vi.hoisted(() => ({ isLoaded: false, createAppClient: vi.fn() }));
const relayModule = vi.hoisted(() => ({ isLoaded: false, isUnavailable: false }));
vi.mock("./relaySignIn", async (importOriginal) => {
  relayModule.isLoaded = true;
  const actual = await importOriginal<typeof import("./relaySignIn")>();
  return {
    get signInThroughRelay() {
      if (relayModule.isUnavailable) throw new Error("chunk failed to load");
      return actual.signInThroughRelay;
    },
  };
});
vi.mock("@farcaster/auth-client", () => {
  authModule.isLoaded = true;
  authModule.createAppClient.mockImplementation(() => authClient);
  return { createAppClient: authModule.createAppClient, viemConnector: () => ({}) };
});

import { SignIn } from "@farcaster/miniapp-sdk";
import { SignInRejectedError, browserFrameHost, miniAppFrameHost } from "./frameHost";

const wasLoadedOnImport = { auth: authModule.isLoaded, relay: relayModule.isLoaded };

describe("frameHost module", () => {
  it("does not load the auth client until someone signs in", () => {
    expect(wasLoadedOnImport.auth).toBe(false);
  });

  it("does not load the relay sign-in code until someone signs in", () => {
    expect(wasLoadedOnImport.relay).toBe(false);
  });
});

describe("miniAppFrameHost", () => {
  beforeEach(() => vi.clearAllMocks());

  it("opens urls through the sdk", async () => {
    await miniAppFrameHost.openUrl("https://a.test");
    expect(sdkActions.openUrl).toHaveBeenCalledWith("https://a.test");
  });

  it("composes casts through the sdk", async () => {
    await miniAppFrameHost.composeCast({ text: "hi", embeds: ["https://a.test"] });
    expect(sdkActions.composeCast).toHaveBeenCalledWith({ text: "hi", embeds: ["https://a.test"] });
  });

  it("signs in with the nonce and returns message and signature", async () => {
    sdkActions.signIn.mockResolvedValue({ message: "m", signature: "s" });
    await expect(miniAppFrameHost.signIn("n")).resolves.toEqual({ message: "m", signature: "s" });
    expect(sdkActions.signIn).toHaveBeenCalledWith({ nonce: "n" });
  });

  it("maps a sdk rejection to SignInRejectedError", async () => {
    sdkActions.signIn.mockRejectedValue(new SignIn.RejectedByUser());
    await expect(miniAppFrameHost.signIn("n")).rejects.toBeInstanceOf(SignInRejectedError);
  });
});

describe("miniAppFrameHost.viewCast", () => {
  beforeEach(() => vi.clearAllMocks());

  it("opens the cast in the host viewer", async () => {
    await miniAppFrameHost.viewCast("0xabc", "alice");
    expect(sdkActions.viewCast).toHaveBeenCalledWith({ hash: "0xabc", authorUsername: "alice" });
  });
});

describe("miniAppFrameHost.haptic", () => {
  beforeEach(() => vi.clearAllMocks());

  it("fires a selection haptic when the host supports it", async () => {
    sdkCapabilities.getCapabilities.mockResolvedValue(["haptics.selectionChanged"]);
    await miniAppFrameHost.haptic("selection");
    expect(sdkHaptics.selectionChanged).toHaveBeenCalled();
  });

  it("fires a success notification haptic when supported", async () => {
    sdkCapabilities.getCapabilities.mockResolvedValue(["haptics.notificationOccurred"]);
    await miniAppFrameHost.haptic("success");
    expect(sdkHaptics.notificationOccurred).toHaveBeenCalledWith("success");
  });

  it("does nothing when the host lacks the capability", async () => {
    sdkCapabilities.getCapabilities.mockResolvedValue([]);
    await miniAppFrameHost.haptic("selection");
    expect(sdkHaptics.selectionChanged).not.toHaveBeenCalled();
  });

  it("swallows haptic failures", async () => {
    sdkCapabilities.getCapabilities.mockRejectedValue(new Error("nope"));
    await expect(miniAppFrameHost.haptic("selection")).resolves.toBeUndefined();
  });
});

describe("browserFrameHost", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    relayModule.isUnavailable = false;
    vi.spyOn(window, "open").mockReturnValue(null);
  });

  it("opens urls in a new tab", async () => {
    await browserFrameHost.openUrl("https://a.test");
    expect(window.open).toHaveBeenCalledWith("https://a.test", "_blank", "noopener,noreferrer");
  });

  it("opens the cast on warpcast in a new tab", async () => {
    await browserFrameHost.viewCast("0xabc", "alice");
    expect(window.open).toHaveBeenCalledWith("https://warpcast.com/~/conversations/0xabc", "_blank", "noopener,noreferrer");
  });

  it("ignores haptics", async () => {
    await expect(browserFrameHost.haptic("selection")).resolves.toBeUndefined();
  });

  it("composes a cast through the warpcast compose url", async () => {
    await browserFrameHost.composeCast({ text: "hi there", embeds: ["https://a.test"] });
    const url = vi.mocked(window.open).mock.calls[0][0] as string;
    expect(url).toContain("https://warpcast.com/~/compose?");
    expect(url).toContain("text=hi+there");
    expect(url).toContain("embeds%5B%5D=https%3A%2F%2Fa.test");
  });

  it("signs in through a relay channel and returns the completed message and signature", async () => {
    authClient.createChannel.mockResolvedValue({ data: { channelToken: "t", url: "https://connect.test" }, isError: false });
    authClient.watchStatus.mockResolvedValue({ data: { state: "completed", message: "m", signature: "s" }, isError: false });
    await expect(browserFrameHost.signIn("n")).resolves.toEqual({ message: "m", signature: "s" });
    expect(authClient.createChannel).toHaveBeenCalledWith(expect.objectContaining({ nonce: "n", domain: window.location.hostname }));
    expect(window.open).toHaveBeenCalledWith("https://connect.test", "_blank", "noopener,noreferrer");
  });

  it("opens the approval tab synchronously so browsers keep it as a user-initiated popup", async () => {
    const tab = { location: { href: "" }, close: vi.fn() } as unknown as Window;
    vi.mocked(window.open).mockReturnValue(tab);
    authClient.createChannel.mockResolvedValue({ data: { channelToken: "t", url: "https://connect.test" }, isError: false });
    authClient.watchStatus.mockResolvedValue({ data: { state: "completed", message: "m", signature: "s" }, isError: false });
    const pending = browserFrameHost.signIn("n");
    expect(window.open).toHaveBeenCalledTimes(1);
    await pending;
    expect(tab.location.href).toBe("https://connect.test");
  });

  it("opens the approval tab before the auth client is created", async () => {
    authClient.createChannel.mockResolvedValue({ data: { channelToken: "t", url: "https://connect.test" }, isError: false });
    authClient.watchStatus.mockResolvedValue({ data: { state: "completed", message: "m", signature: "s" }, isError: false });
    const pending = browserFrameHost.signIn("n");
    expect(window.open).toHaveBeenCalledWith("about:blank", "_blank");
    expect(authModule.createAppClient).not.toHaveBeenCalled();
    await pending;
    expect(authModule.createAppClient).toHaveBeenCalled();
  });

  it("closes the approval tab when the sign-in code cannot be loaded", async () => {
    const tab = { location: { href: "" }, close: vi.fn() } as unknown as Window;
    vi.mocked(window.open).mockReturnValue(tab);
    relayModule.isUnavailable = true;
    await expect(browserFrameHost.signIn("n")).rejects.toThrow("chunk failed to load");
    expect(tab.close).toHaveBeenCalled();
  });

  it("closes the approval tab when sign-in fails", async () => {
    const tab = { location: { href: "" }, close: vi.fn() } as unknown as Window;
    vi.mocked(window.open).mockReturnValue(tab);
    authClient.createChannel.mockResolvedValue({ isError: true });
    await expect(browserFrameHost.signIn("n")).rejects.toThrow();
    expect(tab.close).toHaveBeenCalled();
  });

  it("fails sign-in when the channel cannot be created", async () => {
    authClient.createChannel.mockResolvedValue({ isError: true, error: new Error("down") });
    await expect(browserFrameHost.signIn("n")).rejects.toThrow();
  });

  it("fails sign-in when the channel never completes", async () => {
    authClient.createChannel.mockResolvedValue({ data: { channelToken: "t", url: "u" }, isError: false });
    authClient.watchStatus.mockResolvedValue({ data: { state: "pending" }, isError: false });
    await expect(browserFrameHost.signIn("n")).rejects.toThrow();
  });
});

describe("composeCast result", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(window, "open").mockReturnValue(null);
  });

  it("reports true when the host composed a cast", async () => {
    sdkActions.composeCast.mockResolvedValue({ cast: { hash: "0x1" } });
    await expect(miniAppFrameHost.composeCast({ text: "hi" })).resolves.toBe(true);
  });

  it("reports false when the user cancelled the composer", async () => {
    sdkActions.composeCast.mockResolvedValue({ cast: null });
    await expect(miniAppFrameHost.composeCast({ text: "hi" })).resolves.toBe(false);
  });

  it("reports true after opening the browser composer", async () => {
    await expect(browserFrameHost.composeCast({ text: "hi" })).resolves.toBe(true);
  });
});

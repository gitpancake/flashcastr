// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const sdkModule = vi.hoisted(() => ({ isLoaded: false, ready: vi.fn() }));

vi.mock("@farcaster/miniapp-sdk", () => {
  sdkModule.isLoaded = true;
  return {
    default: {
      context: Promise.resolve({ user: { fid: 1 } }),
      removeAllListeners: vi.fn(),
      actions: { ready: sdkModule.ready },
    },
  };
});

import { useFrameHost } from "~/hooks/useFrameHost";
import { FrameProvider, useFrame } from "./FrameProvider";

const wasLoadedOnImport = sdkModule.isLoaded;
const originalParent = Object.getOwnPropertyDescriptor(window, "parent");

function BrowserActions() {
  const { status } = useFrame();
  const frameHost = useFrameHost();
  if (status === "absent") {
    frameHost.ready();
    void frameHost.haptic("selection");
  }
  return <div data-testid="status">{status}</div>;
}

function renderApp() {
  render(
    <FrameProvider>
      <BrowserActions />
    </FrameProvider>
  );
}

describe("mini app sdk loading", () => {
  afterEach(() => {
    cleanup();
    if (originalParent) Object.defineProperty(window, "parent", originalParent);
  });

  it("does not load the sdk in a plain browser", async () => {
    renderApp();

    await waitFor(() => expect(screen.getByTestId("status").textContent).toBe("absent"));
    await vi.dynamicImportSettled();
    expect(wasLoadedOnImport).toBe(false);
    expect(sdkModule.isLoaded).toBe(false);
  });

  it("loads the sdk and dismisses the splash screen inside a host", async () => {
    Object.defineProperty(window, "parent", { value: {}, configurable: true });

    renderApp();

    await waitFor(() => expect(sdkModule.ready).toHaveBeenCalledTimes(1));
    expect(sdkModule.isLoaded).toBe(true);
  });
});

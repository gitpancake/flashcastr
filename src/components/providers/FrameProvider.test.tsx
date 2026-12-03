// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { onMock, readyMock, removeAllListenersMock, sdkMock } = vi.hoisted(() => ({
  sdkMock: { context: Promise.resolve({ user: { fid: 1 } }) as Promise<unknown> },
  onMock: vi.fn(),
  readyMock: vi.fn(),
  removeAllListenersMock: vi.fn(),
}));

vi.mock("@farcaster/miniapp-sdk", () => ({
  default: {
    get context() {
      return sdkMock.context;
    },
    on: onMock,
    removeAllListeners: removeAllListenersMock,
    actions: {
      ready: readyMock,
    },
  },
}));

import { renderToString } from "react-dom/server";
import { FrameProvider, useFrame } from "./FrameProvider";

function Consumer({ testId }: { testId: string }) {
  const { context, status } = useFrame();
  return (
    <div data-testid={testId} data-status={status}>
      {context?.user?.fid ?? "no-context"}
    </div>
  );
}

const originalParent = Object.getOwnPropertyDescriptor(window, "parent");

function insideIframe() {
  Object.defineProperty(window, "parent", { value: {}, configurable: true });
}

function outsideIframe() {
  Object.defineProperty(window, "parent", { value: window, configurable: true });
}

describe("useFrame", () => {
  beforeEach(() => {
    onMock.mockClear();
    readyMock.mockClear();
    removeAllListenersMock.mockClear();
    sdkMock.context = Promise.resolve({ user: { fid: 1 } });
    insideIframe();
  });

  afterEach(() => {
    cleanup();
    if (originalParent) Object.defineProperty(window, "parent", originalParent);
  });

  it("throws when called outside a FrameProvider", () => {
    const renderOutsideProvider = () => render(<Consumer testId="outside" />);

    expect(renderOutsideProvider).toThrow(/FrameProvider/);
  });

  it("returns the bootstrap context value when called inside a FrameProvider", async () => {
    render(
      <FrameProvider>
        <Consumer testId="inside" />
      </FrameProvider>
    );

    await waitFor(() => expect(screen.getByTestId("inside").textContent).toBe("1"));
  });

  it("renders its children on the first render, before the sdk resolves", () => {
    const html = renderToString(
      <FrameProvider>
        <Consumer testId="first-paint" />
      </FrameProvider>
    );

    expect(html).toContain('data-testid="first-paint"');
    expect(html).toContain('data-status="loading"');
  });

  it("reports ready once the sdk context resolves", async () => {
    render(
      <FrameProvider>
        <Consumer testId="ready" />
      </FrameProvider>
    );

    await waitFor(() => expect(screen.getByTestId("ready").getAttribute("data-status")).toBe("ready"));
  });

  it("stays loading, then ready, when the host takes a long time to answer", async () => {
    sdkMock.context = new Promise((resolve) => setTimeout(() => resolve({ user: { fid: 7 } }), 300));

    render(
      <FrameProvider>
        <Consumer testId="slow" />
      </FrameProvider>
    );

    expect(screen.getByTestId("slow").getAttribute("data-status")).toBe("loading");
    await waitFor(() => expect(screen.getByTestId("slow").getAttribute("data-status")).toBe("ready"), { timeout: 2000 });
    expect(screen.getByTestId("slow").textContent).toBe("7");
  });

  it("reports absent when not running inside a mini app", async () => {
    outsideIframe();

    render(
      <FrameProvider>
        <Consumer testId="absent" />
      </FrameProvider>
    );

    await waitFor(() => expect(screen.getByTestId("absent").getAttribute("data-status")).toBe("absent"));
    expect(screen.getByTestId("absent").textContent).toBe("no-context");
  });

  it("bootstraps the sdk exactly once total, even with multiple consumers", async () => {
    render(
      <FrameProvider>
        <Consumer testId="first" />
        <Consumer testId="second" />
      </FrameProvider>
    );

    await waitFor(() => expect(readyMock).toHaveBeenCalled());

    expect(readyMock).toHaveBeenCalledTimes(1);
    expect(onMock).not.toHaveBeenCalled();
  });
});

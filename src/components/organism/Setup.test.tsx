// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ value: { user: { name: "a" } } as unknown }));
vi.mock("next-auth/react", () => ({ useSession: () => ({ data: session.value }) }));
vi.mock("~/hooks/useFrameHost", () => ({ useFrameHost: () => ({ openUrl: vi.fn() }) }));
vi.mock("qrcode.react", () => ({ QRCodeSVG: () => <svg data-testid="qr" /> }));
vi.mock("react-hot-toast", () => ({ default: { error: vi.fn(), success: vi.fn() } }));
vi.mock("~/hooks/useFarcasterSignIn", () => ({
  useFarcasterSignIn: () => ({ signIn: vi.fn(), isSigningIn: false, errorMessage: null }),
}));

const getAllPlayers = vi.hoisted(() => vi.fn());
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({ flashesApi: { getAllPlayers } }));

const flow = vi.hoisted(() => ({
  state: { phase: "idle" } as Record<string, unknown>,
  start: vi.fn(),
  reset: vi.fn(),
  onComplete: undefined as undefined | ((user: unknown) => void),
}));
vi.mock("~/hooks/useSignerFlow", async () => {
  const actual = await vi.importActual<typeof import("~/hooks/useSignerFlow")>("~/hooks/useSignerFlow");
  return {
    ...actual,
    useSignerFlow: (options: { onComplete: (user: unknown) => void }) => {
      flow.onComplete = options.onComplete;
      return { state: flow.state, start: flow.start, reset: flow.reset, fail: vi.fn() };
    },
  };
});

import toast from "react-hot-toast";
import Setup from "./Setup";

const renderSetup = (overrides: Partial<React.ComponentProps<typeof Setup>> = {}) =>
  render(<Setup onSetupComplete={vi.fn()} onSkip={vi.fn()} {...overrides} />);

const typeUsername = (value: string) =>
  fireEvent.change(screen.getByPlaceholderText("your.username"), { target: { value } });

describe("Setup", () => {
  beforeEach(() => {
    session.value = { user: { name: "a" } };
    flow.state = { phase: "idle" };
    getAllPlayers.mockResolvedValue([{ username: "alice" }]);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.useRealTimers();
  });

  it("shows step 1 of 4 before Farcaster sign-in", () => {
    session.value = null;
    renderSetup();
    expect(screen.getByText("STEP 1 OF 4: SIGN IN")).toBeTruthy();
  });

  it("shows step 2 of 4 on the username stage", () => {
    renderSetup();
    expect(screen.getByText("STEP 2 OF 4: USERNAME")).toBeTruthy();
  });

  it("shows step 3 of 4 while approving", () => {
    flow.state = { phase: "pending", username: "alice", signerUuid: "u", approvalUrl: "https://a.test" };
    renderSetup();
    expect(screen.getByText("STEP 3 OF 4: APPROVE")).toBeTruthy();
  });

  it("submits the username with Enter", async () => {
    renderSetup();
    typeUsername("alice");
    fireEvent.submit(screen.getByPlaceholderText("your.username").closest("form") as HTMLFormElement);

    await waitFor(() => expect(getAllPlayers).toHaveBeenCalledWith("alice"));
    expect(await screen.findByText(/FOUND/)).toBeTruthy();
  });

  it("stops iOS zoom and autocorrect on the username input", () => {
    renderSetup();
    const input = screen.getByPlaceholderText("your.username");

    expect(input.className).toContain("text-base");
    expect(input.getAttribute("autocapitalize")).toBe("none");
    expect(input.getAttribute("autocorrect")).toBe("off");
  });

  it("keeps the username after a search error and retry", async () => {
    getAllPlayers.mockRejectedValueOnce(new Error("down"));
    renderSetup();
    typeUsername("alice");
    fireEvent.submit(screen.getByPlaceholderText("your.username").closest("form") as HTMLFormElement);

    fireEvent.click(await screen.findByRole("button", { name: "RETRY" }));

    expect((screen.getByPlaceholderText("your.username") as HTMLInputElement).value).toBe("alice");
  });

  it("offers no way to link a username that was not found", async () => {
    getAllPlayers.mockResolvedValueOnce([]);
    renderSetup();
    typeUsername("alcie");
    fireEvent.submit(screen.getByPlaceholderText("your.username").closest("form") as HTMLFormElement);

    expect(await screen.findByText(/NOT FOUND/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: /PROCEED/ })).toBeNull();
    expect(screen.getByRole("button", { name: "CHANGE" })).toBeTruthy();
    expect(flow.start).not.toHaveBeenCalled();
  });

  it("keeps the username after changing a not-found result", async () => {
    getAllPlayers.mockResolvedValueOnce([]);
    renderSetup();
    typeUsername("alcie");
    fireEvent.submit(screen.getByPlaceholderText("your.username").closest("form") as HTMLFormElement);

    fireEvent.click(await screen.findByRole("button", { name: "CHANGE" }));

    expect((screen.getByPlaceholderText("your.username") as HTMLInputElement).value).toBe("alcie");
  });

  it("shows a search error inline only, with no toast", async () => {
    getAllPlayers.mockRejectedValueOnce(new Error("down"));
    renderSetup();
    typeUsername("alice");
    fireEvent.submit(screen.getByPlaceholderText("your.username").closest("form") as HTMLFormElement);

    await screen.findByText(/ERROR: Error searching for username/);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("keeps the username after a failed signer", () => {
    const onSetupComplete = vi.fn();
    const onSkip = vi.fn();
    const ui = () => <Setup onSetupComplete={onSetupComplete} onSkip={onSkip} />;
    const { rerender } = render(ui());
    typeUsername("alice");

    flow.state = { phase: "failed", reason: "timeout", message: "too slow" };
    rerender(ui());
    fireEvent.click(screen.getByRole("button", { name: "TRY AGAIN" }));
    flow.state = { phase: "idle" };
    rerender(ui());

    expect((screen.getByPlaceholderText("your.username") as HTMLInputElement).value).toBe("alice");
  });

  it("shows a waiting state, not a blank card, when there is no approval url", () => {
    flow.state = { phase: "pending", username: "alice", signerUuid: "u", approvalUrl: null };
    renderSetup();

    expect(screen.getByText(">> WAITING FOR APPROVAL <<")).toBeTruthy();
  });

  it("shows a success state, then hands over to the app", () => {
    vi.useFakeTimers();
    const onSetupComplete = vi.fn();
    renderSetup({ onSetupComplete });

    act(() => flow.onComplete?.({ fid: 1 }));

    expect(screen.getByText("STEP 4 OF 4: DONE")).toBeTruthy();
    expect(screen.getByText(/ACCOUNT LINKED/)).toBeTruthy();
    expect(onSetupComplete).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(onSetupComplete).toHaveBeenCalledWith({ fid: 1 });
  });

  it("lets the user continue from the success state immediately", () => {
    const onSetupComplete = vi.fn();
    renderSetup({ onSetupComplete });

    act(() => flow.onComplete?.({ fid: 1 }));
    fireEvent.click(screen.getByRole("button", { name: /CONTINUE/ }));

    expect(onSetupComplete).toHaveBeenCalledTimes(1);
  });

  it("calls onSetupComplete once when Continue is clicked and the timer then fires", () => {
    vi.useFakeTimers();
    const onSetupComplete = vi.fn();
    renderSetup({ onSetupComplete });

    act(() => flow.onComplete?.({ fid: 1 }));
    fireEvent.click(screen.getByRole("button", { name: /CONTINUE/ }));
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(onSetupComplete).toHaveBeenCalledTimes(1);
  });

  it("keeps the success state if the session drops while it shows", () => {
    const onSetupComplete = vi.fn();
    const ui = () => <Setup onSetupComplete={onSetupComplete} onSkip={vi.fn()} />;
    const { rerender } = render(ui());
    act(() => flow.onComplete?.({ fid: 1 }));

    session.value = null;
    rerender(ui());

    expect(screen.getByText(/ACCOUNT LINKED/)).toBeTruthy();
  });

  it("ignores Escape on the success state", () => {
    const onSkip = vi.fn();
    renderSetup({ onSkip });
    act(() => flow.onComplete?.({ fid: 1 }));

    fireEvent.keyDown(window, { key: "Escape" });

    expect(onSkip).not.toHaveBeenCalled();
  });

  it("resets the flow on Escape while approving", () => {
    flow.state = { phase: "pending", username: "alice", signerUuid: "u", approvalUrl: "https://a.test" };
    renderSetup();

    fireEvent.keyDown(window, { key: "Escape" });

    expect(flow.reset).toHaveBeenCalled();
  });
});

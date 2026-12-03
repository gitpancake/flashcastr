// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const useSessionMock = vi.fn();
const signOutMock = vi.fn(async (..._args: unknown[]) => undefined);
vi.mock("next-auth/react", () => ({
  useSession: () => useSessionMock(),
  signOut: (...a: unknown[]) => signOutMock(...a),
}));
const signInMock = vi.fn();
const signInState = { errorMessage: null as string | null, isSigningIn: false };
vi.mock("~/hooks/useFarcasterSignIn", () => ({
  useFarcasterSignIn: () => ({ signIn: signInMock, ...signInState }),
}));
vi.mock("~/components/atom/Loading", () => ({ Loading: () => <div>loading</div> }));

import { SessionGate } from "./SessionGate";

const renderGate = () =>
  render(
    <SessionGate expectedFid={7}>
      <div>controls</div>
    </SessionGate>,
  );

describe("SessionGate", () => {
  beforeEach(() => {
    signOutMock.mockClear();
    signInState.errorMessage = null;
  });
  afterEach(cleanup);

  it("waits while the session loads", () => {
    useSessionMock.mockReturnValue({ status: "loading", data: null });
    renderGate();
    expect(screen.getByText("loading")).toBeTruthy();
    expect(screen.queryByText("controls")).toBeNull();
  });

  it("asks for sign-in instead of showing controls when there is no session", () => {
    useSessionMock.mockReturnValue({ status: "unauthenticated", data: null });
    renderGate();
    expect(screen.getByText("SIGN IN WITH FARCASTER")).toBeTruthy();
    expect(screen.queryByText("controls")).toBeNull();
    expect(signOutMock).not.toHaveBeenCalled();
  });

  it("signs out and asks for sign-in when the session belongs to another fid", async () => {
    useSessionMock.mockReturnValue({ status: "authenticated", data: { user: { fid: 8 } } });
    renderGate();
    expect(screen.queryByText("controls")).toBeNull();
    expect(screen.getByText("SIGN IN WITH FARCASTER")).toBeTruthy();
    await waitFor(() => expect(signOutMock).toHaveBeenCalledWith({ redirect: false }));
  });

  it("shows the controls when the session fid matches", () => {
    useSessionMock.mockReturnValue({ status: "authenticated", data: { user: { fid: 7 } } });
    renderGate();
    expect(screen.getByText("controls")).toBeTruthy();
    expect(signOutMock).not.toHaveBeenCalled();
  });

  it("shows the sign-in error", () => {
    useSessionMock.mockReturnValue({ status: "unauthenticated", data: null });
    signInState.errorMessage = "Failed to sign in with Farcaster";
    renderGate();
    expect(screen.getByText("Failed to sign in with Farcaster")).toBeTruthy();
  });
});

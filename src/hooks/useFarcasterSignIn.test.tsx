// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const sdkSignIn = vi.fn();
vi.mock("@farcaster/frame-sdk", () => {
  class RejectedByUser extends Error {}
  return { default: { actions: { signIn: (...a: unknown[]) => sdkSignIn(...a) } }, SignIn: { RejectedByUser } };
});
const nextAuthSignIn = vi.fn();
vi.mock("next-auth/react", () => ({
  getCsrfToken: vi.fn(async () => "nonce"),
  signIn: (...a: unknown[]) => nextAuthSignIn(...a),
}));

import { SignIn } from "@farcaster/frame-sdk";
import { useFarcasterSignIn } from "./useFarcasterSignIn";

describe("useFarcasterSignIn", () => {
  beforeEach(() => {
    sdkSignIn.mockReset();
    nextAuthSignIn.mockReset();
    sdkSignIn.mockResolvedValue({ message: "m", signature: "s" });
  });

  it("has no error after a successful sign-in", async () => {
    nextAuthSignIn.mockResolvedValue({ ok: true, error: null });
    const { result } = renderHook(() => useFarcasterSignIn());
    await act(() => result.current.signIn());
    expect(result.current.errorMessage).toBeNull();
    expect(result.current.isSigningIn).toBe(false);
  });

  it("reports an error when next-auth returns one instead of throwing", async () => {
    nextAuthSignIn.mockResolvedValue({ ok: false, error: "CredentialsSignin" });
    const { result } = renderHook(() => useFarcasterSignIn());
    await act(() => result.current.signIn());
    expect(result.current.errorMessage).toBe("Failed to sign in with Farcaster");
  });

  it("reports an error when the frame sdk throws", async () => {
    sdkSignIn.mockRejectedValue(new Error("boom"));
    const { result } = renderHook(() => useFarcasterSignIn());
    await act(() => result.current.signIn());
    expect(result.current.errorMessage).toBe("Failed to sign in with Farcaster");
  });

  it("stays silent when the user rejects the prompt", async () => {
    sdkSignIn.mockRejectedValue(new SignIn.RejectedByUser());
    const { result } = renderHook(() => useFarcasterSignIn());
    await act(() => result.current.signIn());
    expect(result.current.errorMessage).toBeNull();
  });
});

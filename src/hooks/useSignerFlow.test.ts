import { describe, expect, it } from "vitest";
import { isAnonymousUsername, signerFlowReducer, type SignerFlowState } from "./useSignerFlow";

const idle: SignerFlowState = { phase: "idle" };
const initiating: SignerFlowState = { phase: "initiating", username: "alice" };
const pending: SignerFlowState = {
  phase: "pending",
  username: "alice",
  signerUuid: "uuid-1",
  approvalUrl: "https://approve.test/1",
};
const failed: SignerFlowState = { phase: "failed", reason: "error", message: "boom" };

describe("signerFlowReducer", () => {
  it("moves from idle to initiating on start, carrying the username", () => {
    expect(signerFlowReducer(idle, { type: "start", username: "alice" })).toEqual(initiating);
  });

  it("restarts from a failed state", () => {
    expect(signerFlowReducer(failed, { type: "start", username: "bob" })).toEqual({
      phase: "initiating",
      username: "bob",
    });
  });

  it("moves from initiating to pending with signer data on created", () => {
    expect(
      signerFlowReducer(initiating, {
        type: "created",
        signerUuid: "uuid-1",
        approvalUrl: "https://approve.test/1",
      }),
    ).toEqual(pending);
  });

  it("moves to pending without an approval url so the ui can wait", () => {
    expect(signerFlowReducer(initiating, { type: "created", signerUuid: "uuid-1", approvalUrl: null })).toEqual({
      phase: "pending",
      username: "alice",
      signerUuid: "uuid-1",
      approvalUrl: null,
    });
  });

  it("ignores created when not initiating", () => {
    expect(
      signerFlowReducer(idle, { type: "created", signerUuid: "x", approvalUrl: "y" }),
    ).toBe(idle);
    expect(
      signerFlowReducer(pending, { type: "created", signerUuid: "x", approvalUrl: "y" }),
    ).toBe(pending);
  });

  it("fails with reason and message from any phase", () => {
    for (const from of [idle, initiating, pending]) {
      expect(
        signerFlowReducer(from, { type: "failed", reason: "timeout", message: "too slow" }),
      ).toEqual({ phase: "failed", reason: "timeout", message: "too slow" });
    }
    expect(
      signerFlowReducer(pending, { type: "failed", reason: "revoked", message: "no" }),
    ).toEqual({ phase: "failed", reason: "revoked", message: "no" });
  });

  it("returns to idle on reset from every phase", () => {
    for (const from of [idle, initiating, pending, failed]) {
      expect(signerFlowReducer(from, { type: "reset" })).toEqual(idle);
    }
  });
});

describe("isAnonymousUsername", () => {
  it("matches Anonymous case-insensitively after trimming", () => {
    expect(isAnonymousUsername("  AnonYmous ")).toBe(true);
  });

  it("accepts other names", () => {
    expect(isAnonymousUsername("alice")).toBe(false);
  });
});

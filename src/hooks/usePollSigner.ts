import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { PollSignupStatusResponse, User, usersApi } from "~/lib/api.flashcastr.app/users";
import { LOCAL_STORAGE_KEYS } from "~/lib/constants";

const POLLING_INTERVAL = 2000;
const POLLING_TIMEOUT = 300000;
const MAX_CONSECUTIVE_FAILURES = 3;

export type PollFailureReason = "timeout" | "revoked" | "error";

export interface PollFailure {
  reason: PollFailureReason;
  message: string;
  fid?: number | null;
}

interface UsePollSignerProps {
  signerUuid: string | null | undefined;
  username: string | null | undefined;
  onSuccess: (user: User) => void;
  onError: (failure: PollFailure) => void;
  onSettled?: () => void;
  enabled?: boolean;
}

type Outcome = { kind: "success"; user: User } | { kind: "failure"; failure: PollFailure } | { kind: "continue" };

const FAILURE_STATUSES: Record<string, { reason: PollFailureReason; fallback: string }> = {
  REVOKED: { reason: "revoked", fallback: "Signer request was revoked." },
  ERROR_NEYNAR_LOOKUP: { reason: "error", fallback: "An error occurred during Neynar lookup." },
  ERROR_FINALIZATION: { reason: "error", fallback: "An error occurred during signup finalization." },
};

const classifyResponse = (response: PollSignupStatusResponse): Outcome => {
  if (response.status === "APPROVED_FINALIZED") {
    if (response.user) return { kind: "success", user: response.user };
    return {
      kind: "failure",
      failure: {
        reason: "error",
        message: response.message || "Signup approved but user data is missing.",
        fid: response.fid,
      },
    };
  }

  const known = FAILURE_STATUSES[response.status];
  if (known) {
    return {
      kind: "failure",
      failure: { reason: known.reason, message: response.message || known.fallback, fid: response.fid },
    };
  }

  if (response.status === "PENDING_APPROVAL") return { kind: "continue" };

  console.warn(`Unknown polling status: ${response.status}, message: ${response.message}`);
  if (response.status?.toUpperCase().includes("ERROR")) {
    return {
      kind: "failure",
      failure: {
        reason: "error",
        message: response.message || `An unknown error occurred: ${response.status}`,
        fid: response.fid,
      },
    };
  }
  return { kind: "continue" };
};

const storeFid = (user: User) => {
  if (!user.fid) return;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEYS.FARCASTER_FID, user.fid.toString());
  } catch (error) {
    console.error("Failed to store fid:", error);
  }
};

export const usePollSigner = ({
  signerUuid,
  username,
  onSuccess,
  onError,
  onSettled,
  enabled = true,
}: UsePollSignerProps) => {
  const callbacksRef = useRef({ onSuccess, onError, onSettled });
  callbacksRef.current = { onSuccess, onError, onSettled };

  useEffect(() => {
    if (!enabled || !signerUuid || !username) return;

    let isActive = true;
    let isRequestInFlight = false;
    let consecutiveFailures = 0;
    let intervalId: ReturnType<typeof setInterval> | null = null;
    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const stop = () => {
      isActive = false;
      if (intervalId) clearInterval(intervalId);
      if (timeoutId) clearTimeout(timeoutId);
    };

    const settleWithFailure = (failure: PollFailure, toastMessage: string = failure.message) => {
      stop();
      callbacksRef.current.onError(failure);
      toast.error(toastMessage);
      callbacksRef.current.onSettled?.();
    };

    const settleWithSuccess = (user: User) => {
      stop();
      storeFid(user);
      callbacksRef.current.onSuccess(user);
      callbacksRef.current.onSettled?.();
    };

    const handlePollError = (error: unknown) => {
      console.error("Error during polling signup status:", error);
      consecutiveFailures += 1;
      if (consecutiveFailures <= MAX_CONSECUTIVE_FAILURES) return;
      settleWithFailure({
        reason: "error",
        message: error instanceof Error ? error.message : "Failed to poll signup status.",
      });
    };

    const poll = async () => {
      if (isRequestInFlight) return;
      isRequestInFlight = true;
      try {
        const response = await usersApi.pollSignupStatus(signerUuid, username);
        if (!isActive) return;
        consecutiveFailures = 0;
        const outcome = classifyResponse(response);
        if (outcome.kind === "success") settleWithSuccess(outcome.user);
        if (outcome.kind === "failure") settleWithFailure(outcome.failure);
      } catch (error: unknown) {
        if (isActive) handlePollError(error);
      } finally {
        isRequestInFlight = false;
      }
    };

    poll();
    intervalId = setInterval(poll, POLLING_INTERVAL);
    timeoutId = setTimeout(() => {
      settleWithFailure(
        { reason: "timeout", message: "Signup process timed out after 5 minutes." },
        "Signup process timed out. Please try again."
      );
    }, POLLING_TIMEOUT);

    return stop;
  }, [signerUuid, username, enabled]);
};

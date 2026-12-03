// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LOCAL_STORAGE_KEYS } from "~/lib/constants";

vi.mock("~/lib/api.flashcastr.app/users", () => ({
  usersApi: { pollSignupStatus: vi.fn() },
}));

vi.mock("react-hot-toast", () => ({
  default: { error: vi.fn() },
}));

import { usersApi, type PollSignupStatusResponse } from "~/lib/api.flashcastr.app/users";
import toast from "react-hot-toast";
import { usePollSigner } from "./usePollSigner";

const pollSignupStatus = vi.mocked(usersApi.pollSignupStatus);
const toastError = vi.mocked(toast.error);

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

function mountPoller(overrides: Partial<Parameters<typeof usePollSigner>[0]> = {}) {
  const onSuccess = vi.fn();
  const onError = vi.fn();
  const onSettled = vi.fn();
  const { unmount } = renderHook(() =>
    usePollSigner({
      signerUuid: "signer-uuid",
      username: "bob",
      onSuccess,
      onError,
      onSettled,
      enabled: true,
      ...overrides,
    })
  );
  return { onSuccess, onError, onSettled, unmount };
}

describe("usePollSigner", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    pollSignupStatus.mockReset();
    toastError.mockReset();
    localStorage.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("APPROVED_FINALIZED with a user calls onSuccess, stores fid, and settles without a toast", async () => {
    const user = { fid: 42, username: "bob", auto_cast: false };
    pollSignupStatus.mockResolvedValueOnce({
      status: "APPROVED_FINALIZED",
      user,
    } satisfies PollSignupStatusResponse);

    const { onSuccess, onError, onSettled, unmount } = mountPoller();
    await flushMicrotasks();

    expect(onSuccess).toHaveBeenCalledWith(user);
    expect(onError).not.toHaveBeenCalled();
    expect(toastError).not.toHaveBeenCalled();
    expect(onSettled).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.FARCASTER_FID)).toBe("42");

    unmount();
  });

  it("APPROVED_FINALIZED with missing user data reports the error and toasts", async () => {
    pollSignupStatus.mockResolvedValueOnce({
      status: "APPROVED_FINALIZED",
      fid: 7,
      user: null,
      message: "Custom missing-user message",
    } satisfies PollSignupStatusResponse);

    const { onSuccess, onError, onSettled, unmount } = mountPoller();
    await flushMicrotasks();

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "error", message: "Custom missing-user message", fid: 7 }));
    expect(toastError).toHaveBeenCalledWith("Custom missing-user message");
    expect(onSettled).toHaveBeenCalledTimes(1);

    unmount();
  });

  it("APPROVED_FINALIZED with missing user data and no message falls back to the default message", async () => {
    pollSignupStatus.mockResolvedValueOnce({
      status: "APPROVED_FINALIZED",
      fid: 7,
      user: null,
    } satisfies PollSignupStatusResponse);

    const { onError, onSettled, unmount } = mountPoller();
    await flushMicrotasks();

    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "error", message: "Signup approved but user data is missing.", fid: 7 }));
    expect(toastError).toHaveBeenCalledWith("Signup approved but user data is missing.");
    expect(onSettled).toHaveBeenCalledTimes(1);

    unmount();
  });

  it("REVOKED reports the error, toasts, and settles", async () => {
    pollSignupStatus.mockResolvedValueOnce({
      status: "REVOKED",
      fid: 9,
      message: "Signer was revoked by user",
    } satisfies PollSignupStatusResponse);

    const { onError, onSuccess, onSettled, unmount } = mountPoller();
    await flushMicrotasks();

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "revoked", message: "Signer was revoked by user", fid: 9 }));
    expect(toastError).toHaveBeenCalledWith("Signer was revoked by user");
    expect(onSettled).toHaveBeenCalledTimes(1);

    unmount();
  });

  it("ERROR_NEYNAR_LOOKUP falls back to the default message when none is provided", async () => {
    pollSignupStatus.mockResolvedValueOnce({
      status: "ERROR_NEYNAR_LOOKUP",
      fid: 3,
    } satisfies PollSignupStatusResponse);

    const { onError, onSettled, unmount } = mountPoller();
    await flushMicrotasks();

    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "error", message: "An error occurred during Neynar lookup.", fid: 3 }));
    expect(toastError).toHaveBeenCalledWith("An error occurred during Neynar lookup.");
    expect(onSettled).toHaveBeenCalledTimes(1);

    unmount();
  });

  it("ERROR_FINALIZATION falls back to the default message when none is provided", async () => {
    pollSignupStatus.mockResolvedValueOnce({
      status: "ERROR_FINALIZATION",
      fid: 4,
    } satisfies PollSignupStatusResponse);

    const { onError, onSettled, unmount } = mountPoller();
    await flushMicrotasks();

    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "error", message: "An error occurred during signup finalization.", fid: 4 }));
    expect(toastError).toHaveBeenCalledWith("An error occurred during signup finalization.");
    expect(onSettled).toHaveBeenCalledTimes(1);

    unmount();
  });

  it("an unknown status containing ERROR reports the error and settles", async () => {
    pollSignupStatus.mockResolvedValueOnce({
      status: "ERROR_SOMETHING_WEIRD",
      fid: 5,
    } satisfies PollSignupStatusResponse);

    const { onError, onSettled, unmount } = mountPoller();
    await flushMicrotasks();

    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "error", message: "An unknown error occurred: ERROR_SOMETHING_WEIRD", fid: 5 }));
    expect(toastError).toHaveBeenCalledWith("An unknown error occurred: ERROR_SOMETHING_WEIRD");
    expect(onSettled).toHaveBeenCalledTimes(1);

    unmount();
  });

  it("an unknown non-error status keeps polling without calling onError, onSuccess, or toasting", async () => {
    pollSignupStatus.mockResolvedValueOnce({
      status: "SOMETHING_ELSE",
    } satisfies PollSignupStatusResponse);

    const { onError, onSuccess, onSettled, unmount } = mountPoller();
    await flushMicrotasks();

    expect(onError).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
    expect(toastError).not.toHaveBeenCalled();
    expect(onSettled).not.toHaveBeenCalled();

    unmount();
  });

  it("PENDING_APPROVAL keeps polling on the interval without settling", async () => {
    pollSignupStatus.mockResolvedValue({
      status: "PENDING_APPROVAL",
    } satisfies PollSignupStatusResponse);

    const { onError, onSuccess, onSettled, unmount } = mountPoller();
    await flushMicrotasks();

    expect(pollSignupStatus).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });

    expect(pollSignupStatus).toHaveBeenCalledTimes(2);
    expect(onError).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
    expect(toastError).not.toHaveBeenCalled();
    expect(onSettled).not.toHaveBeenCalled();

    unmount();
  });

  it("tolerates three consecutive failed polls then keeps going to success", async () => {
    const user = { fid: 1, username: "bob", auto_cast: false };
    pollSignupStatus
      .mockRejectedValueOnce(new Error("offline"))
      .mockRejectedValueOnce(new Error("offline"))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce({ status: "APPROVED_FINALIZED", user } satisfies PollSignupStatusResponse);

    const { onSuccess, onError, unmount } = mountPoller();
    await flushMicrotasks();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(6000);
    });

    expect(onError).not.toHaveBeenCalled();
    expect(onSuccess).toHaveBeenCalledWith(user);
    unmount();
  });

  it("a fourth consecutive failure reports an error reason and settles", async () => {
    pollSignupStatus.mockRejectedValue(new Error("network exploded"));

    const { onError, onSettled, unmount } = mountPoller();
    await flushMicrotasks();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(6000);
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith({ reason: "error", message: "network exploded" });
    expect(toastError).toHaveBeenCalledWith("network exploded");
    expect(onSettled).toHaveBeenCalledTimes(1);
    unmount();
  });

  it("a successful poll resets the failure count", async () => {
    pollSignupStatus
      .mockRejectedValueOnce(new Error("x"))
      .mockRejectedValueOnce(new Error("x"))
      .mockRejectedValueOnce(new Error("x"))
      .mockResolvedValueOnce({ status: "PENDING_APPROVAL" })
      .mockRejectedValueOnce(new Error("x"))
      .mockRejectedValueOnce(new Error("x"))
      .mockRejectedValueOnce(new Error("x"))
      .mockResolvedValue({ status: "PENDING_APPROVAL" });

    const { onError, unmount } = mountPoller();
    await flushMicrotasks();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(14000);
    });

    expect(onError).not.toHaveBeenCalled();
    unmount();
  });

  it("reports a timeout reason after five minutes", async () => {
    pollSignupStatus.mockResolvedValue({ status: "PENDING_APPROVAL" });

    const { onError, onSettled, unmount } = mountPoller();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300000);
    });

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "timeout" }));
    expect(onSettled).toHaveBeenCalledTimes(1);
    unmount();
  });

  it("re-rendering with new callbacks does not restart the poll or the timer", async () => {
    pollSignupStatus.mockResolvedValue({ status: "PENDING_APPROVAL" });
    const onError = vi.fn();
    const { rerender } = renderHook(
      ({ tick }: { tick: number }) =>
        usePollSigner({
          signerUuid: "signer-uuid",
          username: "bob",
          onSuccess: () => void tick,
          onError: (failure) => onError(failure, tick),
          enabled: true,
        }),
      { initialProps: { tick: 0 } }
    );
    await flushMicrotasks();
    expect(pollSignupStatus).toHaveBeenCalledTimes(1);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(200000);
    });
    const callsBefore = pollSignupStatus.mock.calls.length;
    rerender({ tick: 1 });
    await flushMicrotasks();
    expect(pollSignupStatus).toHaveBeenCalledTimes(callsBefore);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(100000);
    });
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "timeout" }), 1);
  });

  it("a reply arriving after unmount changes nothing", async () => {
    let resolvePoll: (value: PollSignupStatusResponse) => void = () => {};
    pollSignupStatus.mockReturnValueOnce(new Promise((resolve) => (resolvePoll = resolve)));

    const { onSuccess, onError, onSettled, unmount } = mountPoller();
    unmount();
    resolvePoll({ status: "APPROVED_FINALIZED", user: { fid: 5, username: "bob", auto_cast: false } });
    await flushMicrotasks();

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    expect(onSettled).not.toHaveBeenCalled();
    expect(localStorage.getItem(LOCAL_STORAGE_KEYS.FARCASTER_FID)).toBeNull();
  });

  it("a late error after unmount does not report", async () => {
    let rejectPoll: (reason: Error) => void = () => {};
    pollSignupStatus.mockReturnValueOnce(new Promise((_, reject) => (rejectPoll = reject)));

    const { onError, unmount } = mountPoller();
    unmount();
    rejectPoll(new Error("late"));
    await flushMicrotasks();

    expect(onError).not.toHaveBeenCalled();
    expect(toastError).not.toHaveBeenCalled();
  });

  it("a reply arriving after the timeout fired does not report success", async () => {
    let resolvePoll: (value: PollSignupStatusResponse) => void = () => {};
    pollSignupStatus.mockReturnValueOnce(new Promise((resolve) => (resolvePoll = resolve)));

    const { onSuccess, onError, unmount } = mountPoller();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300000);
    });
    resolvePoll({ status: "APPROVED_FINALIZED", user: { fid: 2, username: "bob", auto_cast: false } });
    await flushMicrotasks();

    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ reason: "timeout" }));
    expect(onSuccess).not.toHaveBeenCalled();
    expect(toastError).toHaveBeenCalledWith("Signup process timed out. Please try again.");
    unmount();
  });

  it("a reply arriving after enabled goes false changes nothing", async () => {
    let resolvePoll: (value: PollSignupStatusResponse) => void = () => {};
    pollSignupStatus.mockReturnValueOnce(new Promise((resolve) => (resolvePoll = resolve)));
    const onSuccess = vi.fn();
    const onError = vi.fn();
    const { rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) =>
        usePollSigner({ signerUuid: "signer-uuid", username: "bob", onSuccess, onError, enabled }),
      { initialProps: { enabled: true } }
    );
    rerender({ enabled: false });
    resolvePoll({ status: "APPROVED_FINALIZED", user: { fid: 2, username: "bob", auto_cast: false } });
    await flushMicrotasks();

    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
  });

  it("still reports success when localStorage throws", async () => {
    const user = { fid: 3, username: "bob", auto_cast: false };
    pollSignupStatus.mockResolvedValueOnce({ status: "APPROVED_FINALIZED", user });
    const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });

    const { onSuccess, unmount } = mountPoller();
    await flushMicrotasks();

    expect(onSuccess).toHaveBeenCalledWith(user);
    setItem.mockRestore();
    unmount();
  });
});

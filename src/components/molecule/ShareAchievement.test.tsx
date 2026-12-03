// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const frameHost = vi.hoisted(() => ({ composeCast: vi.fn(), haptic: vi.fn().mockResolvedValue(undefined) }));
vi.mock("~/hooks/useFrameHost", () => ({ useFrameHost: () => frameHost }));
const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: toast }));

import { ShareAchievement } from "./ShareAchievement";

const achievement = { id: "a", name: "First Flash", description: "Flashed once", icon: "*" } as never;

function renderShare(onClose = vi.fn()) {
  render(<ShareAchievement achievement={achievement} username="alice" onClose={onClose} />);
  return onClose;
}

describe("ShareAchievement", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("confirms, buzzes and closes when the cast was composed", async () => {
    frameHost.composeCast.mockResolvedValue(true);
    const onClose = renderShare();

    fireEvent.click(screen.getByRole("button", { name: /CAST ACHIEVEMENT/ }));

    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(toast.success).toHaveBeenCalled();
    expect(frameHost.haptic).toHaveBeenCalledWith("success");
  });

  it("stays open without confirming when the user cancels the composer", async () => {
    frameHost.composeCast.mockResolvedValue(false);
    const onClose = renderShare();

    fireEvent.click(screen.getByRole("button", { name: /CAST ACHIEVEMENT/ }));

    await waitFor(() => expect(frameHost.composeCast).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole("button", { name: /CAST ACHIEVEMENT/ })).toBeTruthy());
    expect(onClose).not.toHaveBeenCalled();
    expect(toast.success).not.toHaveBeenCalled();
  });

  it("shows an error and stays open when composing fails", async () => {
    frameHost.composeCast.mockRejectedValue(new Error("boom"));
    const onClose = renderShare();

    fireEvent.click(screen.getByRole("button", { name: /CAST ACHIEVEMENT/ }));

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
    expect(frameHost.haptic).toHaveBeenCalledWith("error");
    expect(onClose).not.toHaveBeenCalled();
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));
const deleteAppUser = vi.fn();
vi.mock("~/hooks/api.flashcastr.app/useDeleteAppUser", () => ({
  useDeleteAppUser: () => ({ mutateAsync: deleteAppUser }),
}));
vi.mock("react-hot-toast", () => ({
  default: { loading: vi.fn(() => "toast"), success: vi.fn(), error: vi.fn() },
}));

import { DeleteProfile } from "./DeleteProfile";

describe("DeleteProfile", () => {
  beforeEach(() => {
    push.mockReset();
    deleteAppUser.mockReset();
    deleteAppUser.mockResolvedValue(undefined);
  });
  afterEach(() => {
    cleanup();
  });

  it("asks for confirmation before deleting anything", () => {
    render(<DeleteProfile />);

    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));

    expect(screen.getByRole("alertdialog")).not.toBeNull();
    expect(deleteAppUser).not.toHaveBeenCalled();
  });

  it("cancel closes the dialog and deletes nothing", () => {
    render(<DeleteProfile />);
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(deleteAppUser).not.toHaveBeenCalled();
  });

  it("Escape closes the dialog and deletes nothing", () => {
    render(<DeleteProfile />);
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));

    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });

    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(deleteAppUser).not.toHaveBeenCalled();
  });

  it("an outside click does not dismiss the confirmation", () => {
    render(<DeleteProfile />);
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));

    fireEvent.pointerDown(document.body);

    expect(screen.getByRole("alertdialog")).not.toBeNull();
    expect(deleteAppUser).not.toHaveBeenCalled();
  });

  it("deletes the account, clears local data and goes home on confirm", async () => {
    const clear = vi.spyOn(Storage.prototype, "clear");
    render(<DeleteProfile />);
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));

    fireEvent.click(screen.getByRole("button", { name: "Delete forever" }));

    await waitFor(() => expect(push).toHaveBeenCalledWith("/"));
    expect(deleteAppUser).toHaveBeenCalledTimes(1);
    expect(clear).toHaveBeenCalled();
  });

  it("keeps local data when the delete request fails", async () => {
    deleteAppUser.mockRejectedValue(new Error("boom"));
    const clear = vi.spyOn(Storage.prototype, "clear");
    clear.mockClear();
    render(<DeleteProfile />);
    fireEvent.click(screen.getByRole("button", { name: "Delete account" }));

    fireEvent.click(screen.getByRole("button", { name: "Delete forever" }));

    await waitFor(() => expect(deleteAppUser).toHaveBeenCalled());
    expect(clear).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });
});

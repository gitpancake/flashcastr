// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mutateAsync = vi.fn();
const toast = vi.hoisted(() => ({ loading: vi.fn(), success: vi.fn(), error: vi.fn() }));

vi.mock("~/hooks/api.flashcastr.app/useUpdateAppUser", () => ({
  useUpdateAppUser: () => ({ mutateAsync }),
}));
vi.mock("react-hot-toast", () => ({ default: toast }));

import { ToggleAutoCast } from "./ToggleAutoCast";

const checkbox = () => screen.getByRole("checkbox", { name: /auto cast/i }) as HTMLInputElement;

describe("ToggleAutoCast", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("names the checkbox for screen readers", () => {
    render(<ToggleAutoCast auto_cast />);

    expect(checkbox().checked).toBe(true);
  });

  it("flips at once, before the server replies", () => {
    mutateAsync.mockReturnValue(new Promise(() => {}));
    render(<ToggleAutoCast auto_cast={false} />);

    fireEvent.click(checkbox());

    expect(checkbox().checked).toBe(true);
    expect(mutateAsync).toHaveBeenCalledWith({ auto_cast: true });
  });

  it("rolls back and shows an error message when the server rejects", async () => {
    mutateAsync.mockRejectedValue(new Error("boom"));
    render(<ToggleAutoCast auto_cast={false} />);

    await act(async () => {
      fireEvent.click(checkbox());
    });

    expect(checkbox().checked).toBe(false);
    expect(toast.error).toHaveBeenCalledWith("Failed to update auto cast", expect.anything());
  });

  it("keeps the new value when the server accepts", async () => {
    mutateAsync.mockResolvedValue({});
    render(<ToggleAutoCast auto_cast />);

    await act(async () => {
      fireEvent.click(checkbox());
    });

    expect(checkbox().checked).toBe(false);
    expect(toast.success).toHaveBeenCalled();
  });
});

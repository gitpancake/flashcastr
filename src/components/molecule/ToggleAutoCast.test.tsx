// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("~/hooks/api.flashcastr.app/useUpdateAppUser", () => ({
  useUpdateAppUser: () => ({ mutateAsync: vi.fn() }),
}));
vi.mock("react-hot-toast", () => ({
  default: { loading: vi.fn(), success: vi.fn(), error: vi.fn() },
}));

import { ToggleAutoCast } from "./ToggleAutoCast";

describe("ToggleAutoCast", () => {
  afterEach(() => {
    cleanup();
  });

  it("names the checkbox for screen readers", () => {
    render(<ToggleAutoCast auto_cast />);

    const checkbox = screen.getByRole("checkbox", { name: /auto cast/i }) as HTMLInputElement;

    expect(checkbox.checked).toBe(true);
  });
});

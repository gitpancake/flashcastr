// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KeyboardHelp } from "./KeyboardHelp";

afterEach(cleanup);

describe("KeyboardHelp", () => {
  it("lists only shortcuts that exist", () => {
    render(<KeyboardHelp hasUserContext onClose={vi.fn()} />);
    const text = screen.getByRole("dialog").textContent ?? "";
    for (const label of ["FEED", "GLOBAL", "BOARD", "PROGRESS", "ACHIEVE", "SEARCH", "HELP", "CLOSE"]) {
      expect(text).toContain(label);
    }
    expect(text).not.toMatch(/SHARE|FAVORITE|REFRESH|HOME/i);
  });

  it("hides user-only tabs without a user", () => {
    render(<KeyboardHelp hasUserContext={false} onClose={vi.fn()} />);
    const text = screen.getByRole("dialog").textContent ?? "";
    expect(text).not.toContain("PROGRESS");
    expect(text).not.toContain("ACHIEVE");
  });

  it("closes on click", () => {
    const onClose = vi.fn();
    render(<KeyboardHelp hasUserContext onClose={onClose} />);
    fireEvent.click(screen.getByRole("dialog"));
    expect(onClose).toHaveBeenCalledOnce();
  });
});

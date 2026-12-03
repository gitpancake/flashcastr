// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "./dialog";

afterEach(cleanup);

function renderDialog(onOpenChange = vi.fn()) {
  render(
    <>
      <button type="button">outside</button>
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>TITLE</DialogTitle>
          <DialogDescription>DESCRIPTION</DialogDescription>
          <button type="button">first</button>
          <button type="button">last</button>
        </DialogContent>
      </Dialog>
    </>
  );
  return onOpenChange;
}

describe("Dialog", () => {
  it("is exposed as a dialog named by its title", () => {
    renderDialog();
    expect(screen.getByRole("dialog", { name: "TITLE" })).toBeTruthy();
  });

  it("moves focus inside on open", () => {
    renderDialog();
    expect(screen.getByRole("dialog").contains(document.activeElement)).toBe(true);
  });

  it("closes on Escape", () => {
    const onOpenChange = renderDialog();
    fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("lets a caller override the scroll box so popovers are not clipped", () => {
    render(
      <Dialog open>
        <DialogContent className="overflow-visible">
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>
    );
    const classes = screen.getByRole("dialog").className;
    expect(classes).toContain("overflow-visible");
    expect(classes).not.toContain("overflow-y-auto");
  });

  it("keeps focus inside when tabbing past the last control", () => {
    renderDialog();
    const dialog = screen.getByRole("dialog");
    const last = screen.getByRole("button", { name: "last" });
    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it("fades backdrop and content together when asked", () => {
    render(
      <Dialog open>
        <DialogContent hasFadeTransition>
          <DialogTitle>TITLE</DialogTitle>
          <DialogDescription>DESCRIPTION</DialogDescription>
        </DialogContent>
      </Dialog>
    );
    expect(screen.getByRole("dialog").className).toContain("fade-in-0");
    expect(document.querySelector("[data-state=open].fixed.inset-0")?.className).toContain("fade-in-0");
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const openUrl = vi.fn();
vi.mock("@farcaster/frame-sdk", () => ({ default: { actions: { openUrl: (url: string) => openUrl(url) } } }));
vi.mock("qrcode.react", () => ({
  QRCodeSVG: ({ value, size }: { value: string; size: number }) => (
    <svg data-testid="qr" data-value={value} data-size={size} />
  ),
}));

import { SignerApproval } from "./SignerApproval";

describe("SignerApproval", () => {
  afterEach(() => {
    cleanup();
    openUrl.mockReset();
  });

  it("renders the title, a QR for the approval url and the waiting hint", () => {
    render(<SignerApproval variant="setup" title="APPROVE CONNECTION" approvalUrl="https://approve.test/1" onCancel={vi.fn()} />);

    expect(screen.getByText("APPROVE CONNECTION")).toBeTruthy();
    expect(screen.getByTestId("qr").getAttribute("data-value")).toBe("https://approve.test/1");
    expect(screen.getByText(">> WAITING FOR APPROVAL <<")).toBeTruthy();
  });

  it("uses a larger QR for setup than for refresh", () => {
    const { rerender } = render(<SignerApproval variant="setup" title="T" approvalUrl="u" onCancel={vi.fn()} />);
    expect(screen.getByTestId("qr").getAttribute("data-size")).toBe("180");

    rerender(<SignerApproval variant="refresh" title="T" approvalUrl="u" onCancel={vi.fn()} />);
    expect(screen.getByTestId("qr").getAttribute("data-size")).toBe("160");
  });

  it("opens the approval url on mobile", () => {
    render(<SignerApproval variant="setup" title="T" approvalUrl="https://approve.test/1" onCancel={vi.fn()} />);

    fireEvent.click(screen.getByRole("button", { name: "APPROVE ON MOBILE" }));

    expect(openUrl).toHaveBeenCalledWith("https://approve.test/1");
  });

  it("calls onCancel from the cancel button", () => {
    const onCancel = vi.fn();
    render(<SignerApproval variant="refresh" title="T" approvalUrl="u" onCancel={onCancel} />);

    fireEvent.click(screen.getByRole("button", { name: /CANCEL/ }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

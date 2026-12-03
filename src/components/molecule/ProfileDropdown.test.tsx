// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
const signIn = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("next/image", () => ({ default: () => <span data-testid="avatar" /> }));
vi.mock("~/hooks/useViewer", () => ({ useViewer: vi.fn() }));
vi.mock("~/hooks/useFarcasterSignIn", () => ({
  useFarcasterSignIn: () => ({ signIn, isSigningIn: false, errorMessage: null }),
}));

import { useViewer } from "~/hooks/useViewer";
import { ProfileDropdown } from "./ProfileDropdown";

function setViewer(viewer: object) {
  vi.mocked(useViewer).mockReturnValue(viewer as ReturnType<typeof useViewer>);
}

function openMenu() {
  fireEvent.keyDown(screen.getByRole("button", { name: "Account menu" }), { key: "Enter" });
}

describe("ProfileDropdown", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("renders nothing while the viewer is loading", () => {
    setViewer({ status: "loading" });
    const { container } = render(<ProfileDropdown />);
    expect(container.innerHTML).toBe("");
  });

  it("styles sign-in as plain text that changes colour on hover and focus", () => {
    setViewer({ status: "anonymous" });
    render(<ProfileDropdown />);
    const { className } = screen.getByRole("button", { name: "SIGN IN" });
    expect(className).not.toMatch(/\bborder\b/);
    expect(className).not.toMatch(/\bhover:bg-/);
    expect(className).toMatch(/\bhover:text-accent\b/);
    expect(className).toMatch(/\bfocus-visible:text-accent\b/);
    expect(className).toMatch(/\btransition-colors\b/);
    expect(className).toMatch(/\bmin-h-\[44px\]/);
  });

  it("offers sign-in to an anonymous viewer", () => {
    setViewer({ status: "anonymous" });
    render(<ProfileDropdown />);
    fireEvent.click(screen.getByRole("button", { name: "SIGN IN" }));
    expect(signIn).toHaveBeenCalled();
  });

  it("navigates with the router, not a page reload", () => {
    setViewer({ status: "ready", fid: 1, isAdmin: false });
    render(<ProfileDropdown />);
    openMenu();
    fireEvent.click(screen.getByText(/PROFILE/));
    expect(push).toHaveBeenCalledWith("/profile");
  });

  it("closes on Escape", () => {
    setViewer({ status: "ready", fid: 1, isAdmin: false });
    render(<ProfileDropdown />);
    openMenu();
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("shows the admin entry only to the admin", () => {
    setViewer({ status: "ready", fid: 1, isAdmin: false });
    const { unmount } = render(<ProfileDropdown />);
    openMenu();
    expect(screen.queryByText(/ADMIN/)).toBeNull();
    unmount();

    setViewer({ status: "ready", fid: 99, isAdmin: true });
    render(<ProfileDropdown />);
    openMenu();
    expect(screen.getByText(/ADMIN/)).toBeTruthy();
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("~/hooks/api.flashcastr.app/useGetUser", () => ({ useGetUser: vi.fn() }));
vi.mock("~/components/atom/Loading", () => ({ Loading: () => <div>loading</div> }));
vi.mock("~/components/organism/UserProfile", () => ({
  default: ({ user }: { user?: unknown }) => <div>{user ? "profile" : "user-not-found"}</div>,
}));

import ProfilePageClient from "./ProfilePageClient";
import { useGetUser } from "~/hooks/api.flashcastr.app/useGetUser";

function mockUser(result: object) {
  vi.mocked(useGetUser).mockReturnValue({ data: undefined, isLoading: false, isError: false, refetch: vi.fn(), ...result } as unknown as ReturnType<typeof useGetUser>);
}

describe("ProfilePageClient", () => {
  afterEach(cleanup);

  it("shows an error with retry, not a missing user, when the lookup fails", () => {
    const refetch = vi.fn();
    mockUser({ isError: true, refetch });
    render(<ProfilePageClient fid={1} />);

    expect(screen.queryByText("user-not-found")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "RETRY" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("renders the profile when the lookup succeeds", () => {
    mockUser({ data: [{ fid: 1 }] });
    render(<ProfilePageClient fid={1} />);

    expect(screen.getByText("profile")).not.toBeNull();
  });

  it("shows the profile skeleton, not the logo, while the user loads", () => {
    mockUser({ isLoading: true });
    const { container } = render(<ProfilePageClient fid={1} />);

    expect(screen.queryByText("loading")).toBeNull();
    expect(container.querySelector("[data-profile-skeleton]")).not.toBeNull();
  });
});

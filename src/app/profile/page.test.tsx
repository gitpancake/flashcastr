// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("~/hooks/useViewer", () => ({ useViewer: vi.fn() }));
vi.mock("~/components/molecule/SignInPrompt", () => ({ SignInPrompt: () => <button>sign-in-prompt</button> }));
vi.mock("~/hooks/api.flashcastr.app/useGetUser", () => ({
  useGetUser: vi.fn(),
}));
vi.mock("~/components/organism/PersonalProfile", () => ({ default: () => <div>personal-profile</div> }));
vi.mock("~/components/organism/Setup", () => ({ default: () => <div>setup</div> }));
vi.mock("~/components/atom/Loading", () => ({ Loading: () => <div>loading</div> }));

import { useViewer } from "~/hooks/useViewer";
import { useGetUser } from "~/hooks/api.flashcastr.app/useGetUser";
import ProfilePage from "./page";

const mockedUseViewer = vi.mocked(useViewer);
const mockedUseGetUser = vi.mocked(useGetUser);

function mockUser(result: object) {
  mockedUseGetUser.mockReturnValue({ data: undefined, isLoading: false, isError: false, refetch: vi.fn(), ...result } as unknown as ReturnType<typeof useGetUser>);
}

describe("ProfilePage", () => {
  beforeEach(() => mockUser({}));
  afterEach(cleanup);

  it("shows the profile skeleton, not the sign-in prompt or the logo, while the frame context is loading", () => {
    mockedUseViewer.mockReturnValue({ status: "loading", fid: undefined } as ReturnType<typeof useViewer>);
    const { container } = render(<ProfilePage />);
    expect(container.querySelector("[data-profile-skeleton]")).not.toBeNull();
    expect(screen.queryByText("loading")).toBeNull();
    expect(screen.queryByText("PROFILE ACCESS")).toBeNull();
  });

  it("shows a sign-in button when the viewer is anonymous", () => {
    mockedUseViewer.mockReturnValue({ status: "anonymous", fid: undefined } as ReturnType<typeof useViewer>);
    render(<ProfilePage />);
    expect(screen.getByText("PROFILE ACCESS")).toBeTruthy();
    expect(screen.getByRole("button", { name: "sign-in-prompt" })).toBeTruthy();
  });

  it("shows an error with retry, not the link prompt, when the user lookup fails", () => {
    const refetch = vi.fn();
    mockUser({ isError: true, refetch });
    mockedUseViewer.mockReturnValue({ status: "ready", fid: 1, username: "a" } as ReturnType<typeof useViewer>);
    render(<ProfilePage />);

    expect(screen.queryByText("LINK FLASH INVADERS")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "RETRY" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("shows the link prompt when the lookup succeeds with no linked user", () => {
    mockUser({ data: [] });
    mockedUseViewer.mockReturnValue({ status: "ready", fid: 1, username: "a" } as ReturnType<typeof useViewer>);
    render(<ProfilePage />);

    expect(screen.getByText("LINK FLASH INVADERS")).toBeTruthy();
  });
});

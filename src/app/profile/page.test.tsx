// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("~/components/providers/FrameProvider", () => ({ useFrame: vi.fn() }));
vi.mock("~/hooks/api.flashcastrs.app/useGetUser", () => ({
  useGetUser: vi.fn(),
}));
vi.mock("~/components/organism/PersonalProfile", () => ({ default: () => <div>personal-profile</div> }));
vi.mock("~/components/organism/Setup", () => ({ default: () => <div>setup</div> }));
vi.mock("~/components/atom/Loading", () => ({ Loading: () => <div>loading</div> }));

import { useFrame } from "~/components/providers/FrameProvider";
import { useGetUser } from "~/hooks/api.flashcastrs.app/useGetUser";
import ProfilePage from "./page";

const mockedUseFrame = vi.mocked(useFrame);
const mockedUseGetUser = vi.mocked(useGetUser);

function mockUser(result: object) {
  mockedUseGetUser.mockReturnValue({ data: undefined, isLoading: false, isError: false, refetch: vi.fn(), ...result } as unknown as ReturnType<typeof useGetUser>);
}

describe("ProfilePage", () => {
  beforeEach(() => mockUser({}));
  afterEach(cleanup);

  it("shows the loader, not the sign-in prompt, while the frame context is loading", () => {
    mockedUseFrame.mockReturnValue({ status: "loading", context: undefined } as ReturnType<typeof useFrame>);
    render(<ProfilePage />);
    expect(screen.getByText("loading")).toBeTruthy();
    expect(screen.queryByText("PROFILE ACCESS")).toBeNull();
  });

  it("shows the sign-in prompt when there is no frame context", () => {
    mockedUseFrame.mockReturnValue({ status: "absent", context: undefined } as ReturnType<typeof useFrame>);
    render(<ProfilePage />);
    expect(screen.getByText("PROFILE ACCESS")).toBeTruthy();
  });

  it("shows an error with retry, not the link prompt, when the user lookup fails", () => {
    const refetch = vi.fn();
    mockUser({ isError: true, refetch });
    mockedUseFrame.mockReturnValue({ status: "ready", context: { user: { fid: 1, username: "a" } } } as ReturnType<typeof useFrame>);
    render(<ProfilePage />);

    expect(screen.queryByText("LINK FLASH INVADERS")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "RETRY" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("shows the link prompt when the lookup succeeds with no linked user", () => {
    mockUser({ data: [] });
    mockedUseFrame.mockReturnValue({ status: "ready", context: { user: { fid: 1, username: "a" } } } as ReturnType<typeof useFrame>);
    render(<ProfilePage />);

    expect(screen.getByText("LINK FLASH INVADERS")).toBeTruthy();
  });
});

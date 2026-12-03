// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("~/components/providers/FrameProvider", () => ({ useFrame: vi.fn() }));
vi.mock("~/hooks/api.flashcastrs.app/useGetUser", () => ({
  useGetUser: () => ({ data: undefined, isLoading: false, refetch: vi.fn() }),
}));
vi.mock("~/components/organism/PersonalProfile", () => ({ default: () => <div>personal-profile</div> }));
vi.mock("~/components/organism/Setup", () => ({ default: () => <div>setup</div> }));
vi.mock("~/components/atom/Loading", () => ({ Loading: () => <div>loading</div> }));

import { useFrame } from "~/components/providers/FrameProvider";
import ProfilePage from "./page";

const mockedUseFrame = vi.mocked(useFrame);

describe("ProfilePage", () => {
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
});

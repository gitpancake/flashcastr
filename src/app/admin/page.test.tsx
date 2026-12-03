// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("~/components/providers/FrameProvider", () => ({ useFrame: vi.fn() }));
vi.mock("~/components/molecule/AdminPanel", () => ({ AdminPanel: () => <div>admin-panel</div> }));
vi.mock("~/components/atom/Loading", () => ({ Loading: () => <div>loading</div> }));

import { useFrame } from "~/components/providers/FrameProvider";
import AdminPage from "./page";

const mockedUseFrame = vi.mocked(useFrame);

describe("AdminPage", () => {
  afterEach(cleanup);

  it("shows the loader while the frame context is loading", () => {
    mockedUseFrame.mockReturnValue({ status: "loading", context: undefined } as ReturnType<typeof useFrame>);
    render(<AdminPage />);
    expect(screen.getByText("loading")).toBeTruthy();
  });

  it("shows access denied to a signed-in user who is not the admin", () => {
    mockedUseFrame.mockReturnValue({ status: "ready", context: { user: { fid: 1 } } } as ReturnType<typeof useFrame>);
    render(<AdminPage />);
    expect(screen.getByText("ACCESS DENIED")).toBeTruthy();
  });

  it("shows access denied when there is no frame context", () => {
    mockedUseFrame.mockReturnValue({ status: "absent", context: undefined } as ReturnType<typeof useFrame>);
    render(<AdminPage />);
    expect(screen.getByText("ACCESS DENIED")).toBeTruthy();
  });
});

// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("~/hooks/useViewer", () => ({ useViewer: vi.fn() }));
vi.mock("~/components/molecule/SessionGate", () => ({ SessionGate: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock("~/components/molecule/AdminPanel", () => ({ AdminPanel: () => <div>admin-panel</div> }));
vi.mock("~/components/atom/Loading", () => ({ Loading: () => <div>loading</div> }));

import React from "react";
import { useViewer } from "~/hooks/useViewer";
import AdminPage from "./page";

const mockedUseViewer = vi.mocked(useViewer);

describe("AdminPage", () => {
  afterEach(cleanup);

  it("shows the loader while the frame context is loading", () => {
    mockedUseViewer.mockReturnValue({ status: "loading", isAdmin: false } as ReturnType<typeof useViewer>);
    render(<AdminPage />);
    expect(screen.getByText("loading")).toBeTruthy();
  });

  it("shows access denied to a signed-in user who is not the admin", () => {
    mockedUseViewer.mockReturnValue({ status: "ready", fid: 1, isAdmin: false } as ReturnType<typeof useViewer>);
    render(<AdminPage />);
    expect(screen.getByText("ACCESS DENIED")).toBeTruthy();
  });

  it("shows access denied when the viewer is anonymous", () => {
    mockedUseViewer.mockReturnValue({ status: "anonymous", isAdmin: false } as ReturnType<typeof useViewer>);
    render(<AdminPage />);
    expect(screen.getByText("ACCESS DENIED")).toBeTruthy();
  });

  it("shows the panel to the admin", () => {
    mockedUseViewer.mockReturnValue({ status: "ready", fid: 99, isAdmin: true } as ReturnType<typeof useViewer>);
    render(<AdminPage />);
    expect(screen.getByText("admin-panel")).toBeTruthy();
  });
});

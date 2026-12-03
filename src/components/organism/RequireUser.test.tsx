// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("~/hooks/useViewer", () => ({ useViewer: vi.fn() }));

import { useViewer } from "~/hooks/useViewer";
import { RequireUser } from "./RequireUser";

const mockedUseViewer = vi.mocked(useViewer);

afterEach(() => {
  cleanup();
  replace.mockClear();
});

describe("RequireUser", () => {
  it("renders children for a user with a Farcaster context", () => {
    mockedUseViewer.mockReturnValue({ status: "ready", fid: 1, username: "a" } as ReturnType<typeof useViewer>);
    render(<RequireUser>SECRET</RequireUser>);
    expect(screen.getByText("SECRET")).not.toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });

  it("redirects home when there is no user", () => {
    mockedUseViewer.mockReturnValue({ status: "anonymous", fid: undefined, username: undefined } as ReturnType<typeof useViewer>);
    render(<RequireUser>SECRET</RequireUser>);
    expect(screen.queryByText("SECRET")).toBeNull();
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("waits while the context is still loading", () => {
    mockedUseViewer.mockReturnValue({ status: "loading", fid: undefined, username: undefined } as ReturnType<typeof useViewer>);
    render(<RequireUser>SECRET</RequireUser>);
    expect(screen.queryByText("SECRET")).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });
});

// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("~/components/providers/FrameProvider", () => ({ useFrame: vi.fn() }));

import { useFrame } from "~/components/providers/FrameProvider";
import { RequireUser } from "./RequireUser";

const mockedUseFrame = vi.mocked(useFrame);

afterEach(() => {
  cleanup();
  replace.mockClear();
});

describe("RequireUser", () => {
  it("renders children for a user with a Farcaster context", () => {
    mockedUseFrame.mockReturnValue({ status: "ready", context: { user: { fid: 1, username: "a" } } } as ReturnType<typeof useFrame>);
    render(<RequireUser>SECRET</RequireUser>);
    expect(screen.getByText("SECRET")).not.toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });

  it("redirects home when there is no user", () => {
    mockedUseFrame.mockReturnValue({ status: "absent", context: undefined } as ReturnType<typeof useFrame>);
    render(<RequireUser>SECRET</RequireUser>);
    expect(screen.queryByText("SECRET")).toBeNull();
    expect(replace).toHaveBeenCalledWith("/");
  });

  it("waits while the context is still loading", () => {
    mockedUseFrame.mockReturnValue({ status: "loading", context: undefined } as ReturnType<typeof useFrame>);
    render(<RequireUser>SECRET</RequireUser>);
    expect(screen.queryByText("SECRET")).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });
});

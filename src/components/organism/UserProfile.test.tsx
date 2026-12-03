// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: () => null }));
vi.mock("~/hooks/api.flashcastr.app/useGetFlashStats", () => ({ useGetFlashStats: vi.fn() }));
vi.mock("~/hooks/api.flashcastr.app/useUserFeed", () => ({ useUserFeed: vi.fn() }));
vi.mock("~/hooks/useGetNeynarUser", () => ({ useGetNeynarUser: vi.fn() }));
vi.mock("../atom/FlashGridSkeleton", () => ({ FlashGridSkeleton: () => <div>skeleton</div> }));
vi.mock("../molecule/Feed", () => ({ default: () => <div>FEED_CONTENT</div> }));

import UserProfile from "./UserProfile";
import { useGetFlashStats } from "~/hooks/api.flashcastr.app/useGetFlashStats";
import { useUserFeed } from "~/hooks/api.flashcastr.app/useUserFeed";
import { useGetNeynarUser } from "~/hooks/useGetNeynarUser";

type Query = { data?: unknown; isLoading?: boolean; isPending?: boolean; isError?: boolean; refetch?: () => void };
function mockQueries(stats: Query, flashes: Query) {
  vi.mocked(useGetNeynarUser).mockReturnValue({ data: { username: "alice", pfp_url: null }, isLoading: false } as unknown as ReturnType<typeof useGetNeynarUser>);
  vi.mocked(useGetFlashStats).mockReturnValue({ isLoading: false, isError: false, refetch: vi.fn(), ...stats } as unknown as ReturnType<typeof useGetFlashStats>);
  vi.mocked(useUserFeed).mockReturnValue({ isPending: false, isError: false, refetch: vi.fn(), ...flashes } as unknown as ReturnType<typeof useUserFeed>);
}

const user = { fid: 1, username: "alice" } as never;

describe("UserProfile request states", () => {
  beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows errors with retry, not zeros or NO FLASHES FOUND, when requests fail", () => {
    const refetchStats = vi.fn();
    const refetchFlashes = vi.fn();
    mockQueries({ isError: true, refetch: refetchStats }, { isError: true, refetch: refetchFlashes });
    render(<UserProfile user={user} />);

    expect(screen.queryByText("NO FLASHES FOUND")).toBeNull();
    expect(screen.queryByText("FLASHES")).toBeNull();
    const retries = screen.getAllByRole("button", { name: "RETRY" });
    retries.forEach((button) => fireEvent.click(button));
    expect(refetchStats).toHaveBeenCalled();
    expect(refetchFlashes).toHaveBeenCalled();
  });

  it("shows NO FLASHES FOUND only when the request succeeded with none", () => {
    mockQueries({ data: { flashCount: 0, cities: [] } }, { data: { pages: [{ items: [] }] } });
    render(<UserProfile user={user} />);

    expect(screen.getByText("NO FLASHES FOUND")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "RETRY" })).toBeNull();
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("~/components/providers/FrameProvider", () => ({
  useFrame: vi.fn(),
}));
vi.mock("~/hooks/api.flashcastrs.app/useGetUser", () => ({
  useGetUser: vi.fn(),
}));
vi.mock("~/hooks/api.flashcastrs.app/useGetLeaderboard", () => ({
  useGetLeaderboard: vi.fn(),
}));
vi.mock("~/hooks/api.flashcastrs.app/useGetFlashStats", () => ({
  useGetFlashStats: vi.fn(),
}));
vi.mock("~/hooks/useKeyboardShortcuts", () => ({
  useKeyboardShortcuts: vi.fn(),
}));
const push = vi.fn();
let currentSearchParams = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => currentSearchParams,
}));
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({
  flashesApi: { getAllPlayers: vi.fn().mockResolvedValue([]) },
}));
vi.mock("~/components/molecule/Feed", () => ({
  default: ({ search, onClearSearch }: { search?: string; onClearSearch?: () => void }) => (
    <div>
      FEED_CONTENT
      <span data-testid="feed-search">{search ?? ""}</span>
      <button onClick={onClearSearch}>CLEAR_STUB</button>
    </div>
  ),
}));
vi.mock("~/components/molecule/GlobalFlashes", () => ({
  GlobalFlashes: () => <div>GLOBAL_CONTENT</div>,
}));
vi.mock("~/components/molecule/Leaderboard", () => ({
  Leaderboard: ({ onSelectPlayer }: { onSelectPlayer?: (username: string) => void }) => (
    <div>
      LEADERBOARD_CONTENT
      <button onClick={() => onSelectPlayer?.("bob")}>PICK_BOB</button>
    </div>
  ),
}));
vi.mock("~/components/molecule/Progress", () => ({
  Progress: () => <div>PROGRESS_CONTENT</div>,
}));
vi.mock("~/components/molecule/Achievements", () => ({
  Achievements: () => <div>ACHIEVEMENTS_CONTENT</div>,
}));

import AppInitializer from "./AppInitializer";
import { useFrame } from "~/components/providers/FrameProvider";
import { useGetUser } from "~/hooks/api.flashcastrs.app/useGetUser";
import { useGetLeaderboard } from "~/hooks/api.flashcastrs.app/useGetLeaderboard";
import { useGetFlashStats } from "~/hooks/api.flashcastrs.app/useGetFlashStats";

const mockedUseFrame = vi.mocked(useFrame);
const mockedUseGetUser = vi.mocked(useGetUser);
const mockedUseGetLeaderboard = vi.mocked(useGetLeaderboard);
const mockedUseGetFlashStats = vi.mocked(useGetFlashStats);

function mockUnauthenticated() {
  mockedUseFrame.mockReturnValue({ context: undefined } as ReturnType<typeof useFrame>);
}

function mockAuthenticated() {
  mockedUseFrame.mockReturnValue({
    context: { user: { fid: 123, username: "alice" } },
  } as ReturnType<typeof useFrame>);
}

describe("AppInitializer tab dispatch", () => {
  beforeEach(() => {
    mockedUseGetUser.mockReturnValue({ data: [], refetch: vi.fn(), isLoading: false } as unknown as ReturnType<typeof useGetUser>);
    mockedUseGetLeaderboard.mockReturnValue({ data: [] } as unknown as ReturnType<typeof useGetLeaderboard>);
    mockedUseGetFlashStats.mockReturnValue({ data: { flashCount: 0, cities: [] } } as unknown as ReturnType<typeof useGetFlashStats>);
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    currentSearchParams = new URLSearchParams();
  });

  it("hides gated tabs and renders public tab content when unauthenticated", () => {
    mockUnauthenticated();
    render(<AppInitializer initialFlashes={[]} />);

    expect(screen.queryByText("PROGRESS")).toBeNull();
    expect(screen.queryByText("ACHIEVE")).toBeNull();
    expect(screen.getByText("FEED_CONTENT")).not.toBeNull();

    fireEvent.click(screen.getByText("GLOBAL"));
    expect(screen.getByText("GLOBAL_CONTENT")).not.toBeNull();

    fireEvent.click(screen.getByText("BOARD"));
    expect(screen.getByText("LEADERBOARD_CONTENT")).not.toBeNull();
  });

  it("shows and renders all 5 tabs when authenticated", () => {
    mockAuthenticated();
    render(<AppInitializer initialFlashes={[]} />);

    fireEvent.click(screen.getByText("PROGRESS"));
    expect(screen.getByText("PROGRESS_CONTENT")).not.toBeNull();

    fireEvent.click(screen.getByText("ACHIEVE"));
    expect(screen.getByText("ACHIEVEMENTS_CONTENT")).not.toBeNull();

    fireEvent.click(screen.getByText("GLOBAL"));
    expect(screen.getByText("GLOBAL_CONTENT")).not.toBeNull();

    fireEvent.click(screen.getByText("BOARD"));
    expect(screen.getByText("LEADERBOARD_CONTENT")).not.toBeNull();

    fireEvent.click(screen.getByText("FEED"));
    expect(screen.getByText("FEED_CONTENT")).not.toBeNull();
  });

  it("falls back to feed content when context is lost while on a gated tab", () => {
    mockAuthenticated();
    const { rerender } = render(<AppInitializer initialFlashes={[]} />);

    fireEvent.click(screen.getByText("PROGRESS"));
    expect(screen.getByText("PROGRESS_CONTENT")).not.toBeNull();

    mockUnauthenticated();
    rerender(<AppInitializer initialFlashes={[]} />);

    expect(screen.getByText("FEED_CONTENT")).not.toBeNull();
  });

  it("passes the search param to the feed", () => {
    mockUnauthenticated();
    currentSearchParams = new URLSearchParams("search=INVADER_X");
    render(<AppInitializer initialFlashes={[]} />);

    expect(screen.getByTestId("feed-search").textContent).toBe("INVADER_X");
  });

  it("switches from the leaderboard to the feed when the search param appears", () => {
    mockUnauthenticated();
    const { rerender } = render(<AppInitializer initialFlashes={[]} />);
    fireEvent.click(screen.getByText("BOARD"));
    expect(screen.getByText("LEADERBOARD_CONTENT")).not.toBeNull();

    currentSearchParams = new URLSearchParams("search=bob");
    rerender(<AppInitializer initialFlashes={[]} />);

    expect(screen.getByTestId("feed-search").textContent).toBe("bob");
  });

  it("shows the feed when the already-filtered player is tapped on the leaderboard", () => {
    mockUnauthenticated();
    currentSearchParams = new URLSearchParams("search=bob");
    render(<AppInitializer initialFlashes={[]} />);
    fireEvent.click(screen.getByText("BOARD"));
    expect(screen.getByText("PICK_BOB")).not.toBeNull();

    fireEvent.click(screen.getByText("PICK_BOB"));

    expect(screen.getByTestId("feed-search").textContent).toBe("bob");
    expect(push).toHaveBeenCalledWith("/?search=bob");
  });

  it("clears the filter by navigating home", () => {
    mockUnauthenticated();
    currentSearchParams = new URLSearchParams("search=bob");
    render(<AppInitializer initialFlashes={[]} />);

    fireEvent.click(screen.getByText("CLEAR_STUB"));
    expect(push).toHaveBeenCalledWith("/");
  });

  it("opens search from a visible button and navigates on Enter", () => {
    mockUnauthenticated();
    render(<AppInitializer initialFlashes={[]} />);

    fireEvent.click(screen.getByRole("button", { name: /search/i }));
    const input = screen.getByPlaceholderText(/SEARCH USERNAME/);
    fireEvent.change(input, { target: { value: "bob" } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(push).toHaveBeenCalledWith("/?search=bob");
    expect(screen.queryByPlaceholderText(/SEARCH USERNAME/)).toBeNull();
  });

  it("shows an error with retry, not the link banner, when the user lookup fails", () => {
    mockAuthenticated();
    const refetch = vi.fn();
    mockedUseGetUser.mockReturnValue({ data: undefined, isError: true, isLoading: false, refetch } as unknown as ReturnType<typeof useGetUser>);
    render(<AppInitializer initialFlashes={[]} />);

    expect(screen.queryByText(/CONNECT FLASH INVADERS ACCOUNT/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "RETRY" }));
    expect(refetch).toHaveBeenCalled();
  });

  it("shows the link banner when the lookup succeeds with no linked user", () => {
    mockAuthenticated();
    render(<AppInitializer initialFlashes={[]} />);

    expect(screen.getByText(/CONNECT FLASH INVADERS ACCOUNT/)).not.toBeNull();
  });

  it("fetches the leaderboard only once the board tab is shown", () => {
    mockUnauthenticated();
    render(<AppInitializer initialFlashes={[]} />);
    expect(mockedUseGetLeaderboard).toHaveBeenLastCalledWith(100, false);

    fireEvent.click(screen.getByText("BOARD"));
    expect(mockedUseGetLeaderboard).toHaveBeenLastCalledWith(100, true);
  });

  it("shows an error with retry on the achievements tab when stats fail", () => {
    mockAuthenticated();
    const refetch = vi.fn();
    mockedUseGetFlashStats.mockReturnValue({ data: undefined, isError: true, isLoading: false, refetch } as unknown as ReturnType<typeof useGetFlashStats>);
    render(<AppInitializer initialFlashes={[]} />);

    fireEvent.click(screen.getByText("ACHIEVE"));
    expect(screen.queryByText("ACHIEVEMENTS_CONTENT")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "RETRY" }));
    expect(refetch).toHaveBeenCalled();
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("~/hooks/useUrlParam", async () => {
  const { useState } = await import("react");
  return { useUrlParam: <T,>(_key: string, defaultValue: T) => useState<T>(defaultValue) };
});
import { Leaderboard } from "./Leaderboard";

const users = [
  { fid: 1, username: "alice", pfp_url: null, flashCount: 10, citiesCount: 3 },
  { fid: 2, username: "bob", pfp_url: null, flashCount: 30, citiesCount: 1 },
  { fid: 3, username: "carol", pfp_url: null, flashCount: 20, citiesCount: 5 },
];

function getUsernameOrder() {
  return screen.getAllByText(/^(alice|bob|carol)$/).map((el) => el.textContent);
}

describe("Leaderboard", () => {
  afterEach(() => {
    cleanup();
  });

  it("defaults to sorting by flashes with FLASHES header", () => {
    render(<Leaderboard onRetry={vi.fn()} users={users} />);

    expect(screen.getAllByText("FLASHES")).toHaveLength(2);
    expect(getUsernameOrder()).toEqual(["bob", "carol", "alice"]);
  });

  it("re-sorts by cities and updates the header when CITIES is clicked", async () => {
    render(<Leaderboard onRetry={vi.fn()} users={users} />);

    fireEvent.click(screen.getByRole("button", { name: "CITIES" }));

    expect(screen.getAllByText("CITIES")).toHaveLength(2);
    expect(getUsernameOrder()).toEqual(["carol", "alice", "bob"]);
  });

  it("marks FLASHES active by default and CITIES active after clicking it", () => {
    render(<Leaderboard onRetry={vi.fn()} users={users} />);

    const flashesButton = screen.getByRole("button", { name: "FLASHES" });
    const citiesButton = screen.getByRole("button", { name: "CITIES" });

    expect(flashesButton.className).toContain("bg-green-400");
    expect(flashesButton.className).toContain("text-black");
    expect(citiesButton.className).not.toContain("bg-green-400");
    expect(citiesButton.className).toContain("text-green-400");

    fireEvent.click(citiesButton);

    expect(citiesButton.className).toContain("bg-green-400");
    expect(citiesButton.className).toContain("text-black");
    expect(flashesButton.className).not.toContain("bg-green-400");
    expect(flashesButton.className).toContain("text-green-400");
  });

  it("hands the tapped player to onSelectPlayer", () => {
    const onSelectPlayer = vi.fn();
    render(<Leaderboard onRetry={vi.fn()} users={users} onSelectPlayer={onSelectPlayer} />);

    fireEvent.click(screen.getByText("bob"));

    expect(onSelectPlayer).toHaveBeenCalledWith("bob");
  });

  it("links each player to their filtered feed", () => {
    render(<Leaderboard onRetry={vi.fn()} users={users} />);

    expect(screen.getByRole("link", { name: /bob/ }).getAttribute("href")).toBe("/?search=bob");
  });

  it("lets a modified click fall through to the browser so the link opens in a new tab", () => {
    const onSelectPlayer = vi.fn();
    render(<Leaderboard onRetry={vi.fn()} users={users} onSelectPlayer={onSelectPlayer} />);

    fireEvent.click(screen.getByRole("link", { name: /bob/ }), { metaKey: true });

    expect(onSelectPlayer).not.toHaveBeenCalled();
  });

  it("shows loading, not zero totals, while the leaderboard loads", () => {
    render(<Leaderboard users={[]} isLoading onRetry={vi.fn()} />);

    expect(screen.queryByText(/TOTAL INVADERS/)).toBeNull();
    expect(screen.getByText("LOADING LEADERBOARD")).not.toBeNull();
  });

  it("shows an error with retry, not zero totals, when the request failed", () => {
    const onRetry = vi.fn();
    render(<Leaderboard users={[]} isError onRetry={onRetry} />);

    expect(screen.queryByText(/TOTAL INVADERS/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "RETRY" }));
    expect(onRetry).toHaveBeenCalled();
  });

  it("shows an empty state, distinct from error, when there are no players", () => {
    render(<Leaderboard users={[]} onRetry={vi.fn()} />);

    expect(screen.getByText("NO PLAYERS YET")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "RETRY" })).toBeNull();
  });
  it("highlights the current user by fid even when the usernames differ", () => {
    render(<Leaderboard users={users} currentFid={2} onRetry={vi.fn()} />);

    expect(screen.getByText("YOUR RANK")).not.toBeNull();
    expect(screen.getByText("#1")).not.toBeNull();
  });

  it("does not highlight anyone when the fid matches no row", () => {
    render(<Leaderboard users={users} currentFid={999} onRetry={vi.fn()} />);

    expect(screen.queryByText("YOUR RANK")).toBeNull();
  });

  it("pins the current user's row when their rank is outside the visible rows", () => {
    const many = Array.from({ length: 60 }, (_, i) => ({
      fid: i + 1,
      username: `player${i + 1}`,
      pfp_url: null,
      flashCount: 1000 - i,
      citiesCount: 1,
    }));
    render(<Leaderboard users={many} currentFid={55} onRetry={vi.fn()} />);

    expect(screen.getByText("YOUR RANK")).not.toBeNull();
    expect(screen.getByTestId("pinned-row").textContent).toContain("player55");
    expect(screen.getByTestId("pinned-row").textContent).toContain("55");
  });

  it("does not pin a row when the current user is already visible", () => {
    render(<Leaderboard users={users} currentFid={1} onRetry={vi.fn()} />);

    expect(screen.queryByTestId("pinned-row")).toBeNull();
  });

  it("falls back to the placeholder when a leaderboard avatar fails to load", () => {
    const withAvatar = [{ fid: 1, username: "alice", pfp_url: "https://img.test/dead.png", flashCount: 1, citiesCount: 1 }];
    render(<Leaderboard users={withAvatar} onRetry={vi.fn()} />);

    fireEvent.error(screen.getByAltText("alice"));
    expect(screen.getByAltText("alice").getAttribute("src")).toContain("icon.png");
  });
});

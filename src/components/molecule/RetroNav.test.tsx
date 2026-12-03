// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

let currentPathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => currentPathname }));

import { RetroNav } from "./RetroNav";

afterEach(() => {
  cleanup();
  currentPathname = "/";
});

describe("RetroNav", () => {
  it("renders tabs as links to their routes", () => {
    render(<RetroNav hasUserContext />);
    expect(screen.getByText("GLOBAL").closest("a")?.getAttribute("href")).toBe("/global");
    expect(screen.getByText("BOARD").closest("a")?.getAttribute("href")).toBe("/leaderboard");
    expect(screen.getByText("ACHIEVE").closest("a")?.getAttribute("href")).toBe("/achievements");
  });

  it("marks the tab matching the pathname as current", () => {
    currentPathname = "/global";
    render(<RetroNav hasUserContext />);
    expect(screen.getByText("GLOBAL").closest("a")?.getAttribute("aria-current")).toBe("page");
    expect(screen.getByText("FEED").closest("a")?.getAttribute("aria-current")).toBeNull();
  });

  it("hides tabs that need a linked user when there is none", () => {
    render(<RetroNav hasUserContext={false} />);
    expect(screen.queryByText("PROGRESS")).toBeNull();
    expect(screen.queryByText("ACHIEVE")).toBeNull();
  });
});

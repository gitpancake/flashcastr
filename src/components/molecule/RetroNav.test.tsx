// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TAB_DEFINITIONS } from "~/lib/tabs";

let currentPathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => currentPathname }));

const frameHost = vi.hoisted(() => ({ haptic: vi.fn().mockResolvedValue(undefined) }));
vi.mock("~/hooks/useFrameHost", () => ({ useFrameHost: () => frameHost }));

import { RetroNav } from "./RetroNav";

afterEach(() => {
  cleanup();
  currentPathname = "/";
});

const topNav = () => screen.getByRole("navigation", { name: "Sections", hidden: true });
const bottomNav = () => screen.getByRole("navigation", { name: "Tab bar", hidden: true });
const linksIn = (nav: HTMLElement) => within(nav).getAllByRole("link", { hidden: true });

describe("RetroNav haptics", () => {
  it("fires a selection haptic when a tab is tapped in the bottom bar", () => {
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    fireEvent.click(linksIn(bottomNav())[1]);
    expect(frameHost.haptic).toHaveBeenCalledWith("selection");
  });

  it("fires a selection haptic when a tab is clicked in the top strip", () => {
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    fireEvent.click(linksIn(topNav())[1]);
    expect(frameHost.haptic).toHaveBeenCalledWith("selection");
  });
});

describe("RetroNav haptics on the current tab", () => {
  it("stays quiet when the tapped tab is already active", () => {
    frameHost.haptic.mockClear();
    currentPathname = "/global";
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    fireEvent.click(linksIn(topNav()).find((l) => l.getAttribute("aria-current") === "page")!);
    expect(frameHost.haptic).not.toHaveBeenCalled();
  });
});

describe("RetroNav top strip", () => {
  it("renders tabs as links to their routes", () => {
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    expect(linksIn(topNav()).map((l) => l.getAttribute("href"))).toEqual(TAB_DEFINITIONS.map((tab) => tab.href));
  });

  it("puts the search button in the top strip and calls onSearch", () => {
    const onSearch = vi.fn();
    render(<RetroNav hasUserContext onSearch={onSearch} />);
    fireEvent.click(within(topNav()).getByRole("button", { name: "Search", hidden: true }));
    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it("is hidden below md", () => {
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    expect(topNav().className).toMatch(/\bhidden\b/);
    expect(topNav().className).toMatch(/\bmd:flex\b/);
  });

  it("marks the tab matching the pathname as current", () => {
    currentPathname = "/global";
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    const current = linksIn(topNav()).filter((l) => l.getAttribute("aria-current") === "page");
    expect(current.map((l) => l.getAttribute("href"))).toEqual(["/global"]);
  });

  it("puts the sliding marker only inside the current tab", () => {
    currentPathname = "/global";
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    const withMarker = linksIn(topNav()).filter((l) => l.querySelector("[data-marker]"));
    expect(withMarker.map((l) => l.getAttribute("href"))).toEqual(["/global"]);
  });

  it("hides tabs that need a linked user when there is none", () => {
    render(<RetroNav hasUserContext={false} onSearch={vi.fn()} />);
    const hrefs = linksIn(topNav()).map((l) => l.getAttribute("href"));
    expect(hrefs).not.toContain("/progress");
    expect(hrefs).not.toContain("/achievements");
  });
});

describe("RetroNav title", () => {
  it("shows the ASCII title only from md up, hidden from assistive tech", () => {
    const { container } = render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    const title = container.querySelector("pre");
    expect(title).not.toBeNull();
    expect(title?.getAttribute("aria-hidden")).toBe("true");
    const block = title?.parentElement as HTMLElement;
    expect(block.className).toMatch(/\bhidden\b/);
    expect(block.className).toMatch(/\bmd:block\b/);
    expect(block.textContent).toContain("SPACE INVADER FLASH BROADCASTING SYSTEM v2.0");
  });
});

describe("RetroNav bottom bar", () => {
  it("lists the same tabs as the nav table, by accessible name", () => {
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    const links = linksIn(bottomNav());
    expect(links.map((l) => l.getAttribute("aria-label"))).toEqual(TAB_DEFINITIONS.map((tab) => tab.label));
    expect(links.map((l) => l.getAttribute("href"))).toEqual(TAB_DEFINITIONS.map((tab) => tab.href));
  });

  it("omits user-only tabs without a user", () => {
    render(<RetroNav hasUserContext={false} onSearch={vi.fn()} />);
    expect(linksIn(bottomNav()).map((l) => l.getAttribute("aria-label"))).toEqual(["FEED", "GLOBAL", "BOARD"]);
  });

  it("marks the active tab with aria-current", () => {
    currentPathname = "/leaderboard";
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    const current = linksIn(bottomNav()).filter((l) => l.getAttribute("aria-current") === "page");
    expect(current.map((l) => l.getAttribute("aria-label"))).toEqual(["BOARD"]);
  });

  it("is fixed to the bottom, hidden from md, and pads for the safe area", () => {
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    const cls = bottomNav().className;
    expect(cls).toMatch(/\bfixed\b/);
    expect(cls).toMatch(/\bbottom-0\b/);
    expect(cls).toMatch(/\bmd:hidden\b/);
    expect(cls).toContain("env(safe-area-inset-bottom)");
  });

  it("has a search button that calls onSearch", () => {
    const onSearch = vi.fn();
    render(<RetroNav hasUserContext onSearch={onSearch} />);
    fireEvent.click(within(bottomNav()).getByRole("button", { name: "Search", hidden: true }));
    expect(onSearch).toHaveBeenCalledOnce();
  });

  it("never scrolls horizontally", () => {
    render(<RetroNav hasUserContext onSearch={vi.fn()} />);
    expect(bottomNav().outerHTML).not.toMatch(/overflow-x/);
  });
});

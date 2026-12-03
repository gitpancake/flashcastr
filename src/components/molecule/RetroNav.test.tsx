// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RetroNav } from "./RetroNav";

describe("RetroNav", () => {
  afterEach(() => {
    cleanup();
  });

  it("exposes the sections as a tablist with the active one selected", () => {
    render(<RetroNav activeTab="global" onTabChange={vi.fn()} />);

    expect(screen.getByRole("tablist")).not.toBeNull();
    const tabs = screen.getAllByRole("tab");
    expect(tabs.filter((tab) => tab.getAttribute("aria-selected") === "true")).toHaveLength(1);
    expect(screen.getByRole("tab", { selected: true }).textContent).toContain("GLOBAL");
  });

  it("changes tab on click", () => {
    const onTabChange = vi.fn();
    render(<RetroNav activeTab="feed" onTabChange={onTabChange} />);

    fireEvent.click(screen.getByRole("tab", { name: /BOARD/ }));

    expect(onTabChange).toHaveBeenCalledWith("leaderboard");
  });
});

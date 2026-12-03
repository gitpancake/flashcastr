// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("./ShareAchievement", () => ({
  ShareAchievement: ({ onClose }: { onClose: () => void }) => (
    <div role="dialog">
      <button onClick={onClose}>CLOSE</button>
    </div>
  ),
}));

import { Badge } from "./Badge";
import type { Badge as BadgeType } from "~/lib/badges";

const badge: BadgeType = {
  id: "newbie",
  name: "Cadet",
  description: "First flash!",
  icon: ".",
  threshold: 1,
  tier: "bronze",
  gradient: "from-amber-500 to-amber-700",
};

describe("Badge", () => {
  afterEach(() => {
    cleanup();
  });

  it("is a button that opens the share dialog when earned and sharing is allowed", () => {
    render(<Badge badge={badge} earned allowSharing />);

    fireEvent.click(screen.getByRole("button", { name: /Share Cadet/ }));

    expect(screen.getByRole("dialog")).not.toBeNull();
  });

  it("is not interactive when sharing is not allowed", () => {
    render(<Badge badge={badge} earned />);

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("is not interactive while locked", () => {
    render(<Badge badge={badge} earned={false} allowSharing currentCount={0} />);

    expect(screen.queryByRole("button")).toBeNull();
  });

  it("keeps the tooltip inside the hover and focus group", () => {
    render(<Badge badge={badge} earned allowSharing />);

    const tooltip = screen.getByRole("tooltip");

    expect(tooltip.closest(".group")).not.toBeNull();
  });
});

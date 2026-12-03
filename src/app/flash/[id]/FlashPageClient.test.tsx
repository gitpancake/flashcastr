// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
const back = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, back }),
}));
vi.mock("~/hooks/useFrameHost", () => ({ useFrameHost: () => ({ haptic: vi.fn(), viewCast: vi.fn() }) }));
vi.mock("next/image", () => ({ default: () => null }));
vi.mock("~/components/atom/FadeInImage", () => ({ FadeInImage: () => null }));

import { parseFlash } from "~/lib/flash";
import FlashPageClient from "./FlashPageClient";

const flash = parseFlash({
  flash_id: "7",
  city: "Paris",
  player: "alice",
  timestamp: "1700000000",
  farcaster_user: { fid: 42, username: "alice", pfp_url: null, cast_hash: null },
});

describe("FlashPageClient", () => {
  afterEach(() => {
    cleanup();
  });

  it("links the player row to the player's profile", () => {
    render(<FlashPageClient flash={flash} timeAgo="1 HR AGO" />);

    expect(screen.getByRole("link", { name: /alice/ }).getAttribute("href")).toBe("/profile/42");
  });

  it("falls back to a filtered feed link when the player has no Farcaster account", () => {
    const noFid = { ...flash, farcaster_user: null };
    render(<FlashPageClient flash={noFid} timeAgo="1 HR AGO" />);

    expect(screen.getByRole("link", { name: /alice/ }).getAttribute("href")).toBe("/?search=alice");
  });

  it("goes back from the back button", () => {
    render(<FlashPageClient flash={flash} timeAgo="1 HR AGO" />);

    fireEvent.click(screen.getByRole("button", { name: /BACK/ }));

    expect(push.mock.calls.length + back.mock.calls.length).toBe(1);
  });
});

// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const frameHost = vi.hoisted(() => ({ viewCast: vi.fn().mockResolvedValue(undefined), openUrl: vi.fn().mockResolvedValue(undefined) }));
vi.mock("~/hooks/useFrameHost", () => ({ useFrameHost: () => frameHost }));
vi.mock("~/components/atom/FadeInImage", () => ({
  FadeInImage: ({ className, alt }: { className?: string; alt: string }) => <img className={className} alt={alt} />,
}));
vi.mock("~/components/atom/AvatarImage", () => ({ AvatarImage: () => null }));

import { parseFlash } from "~/lib/flash";
import { FlashDetail } from "./FlashDetail";

const flash = parseFlash({
  flash_id: "7",
  city: "Paris",
  player: "alice",
  timestamp: "1700000000",
  image_url: "https://img.test/7.png",
  farcaster_user: { fid: 42, username: "alice", pfp_url: null, cast_hash: "0xabc" },
});

describe("FlashDetail", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("crops the image to fill the square by default", () => {
    render(<FlashDetail flash={flash} timeAgo="1 HR AGO" />);
    expect(screen.getByRole("img", { name: "Flash 7" }).className).toContain("object-cover");
  });

  it("shows the whole image uncropped and toggles back", () => {
    render(<FlashDetail flash={flash} timeAgo="1 HR AGO" />);

    fireEvent.click(screen.getByRole("button", { name: /VIEW UNCROPPED/ }));
    expect(screen.getByRole("img", { name: "Flash 7" }).className).toContain("object-contain");

    fireEvent.click(screen.getByRole("button", { name: /VIEW CROPPED/ }));
    expect(screen.getByRole("img", { name: "Flash 7" }).className).toContain("object-cover");
  });

  it("opens the cast through the host viewer", () => {
    render(<FlashDetail flash={flash} timeAgo="1 HR AGO" />);
    fireEvent.click(screen.getByRole("button", { name: /View on Farcaster/ }));
    expect(frameHost.viewCast).toHaveBeenCalledWith("0xabc", "alice");
  });

  it("falls back to opening the cast url when the host viewer fails", async () => {
    frameHost.viewCast.mockRejectedValueOnce(new Error("unsupported"));
    render(<FlashDetail flash={flash} timeAgo="1 HR AGO" />);
    fireEvent.click(screen.getByRole("button", { name: /View on Farcaster/ }));
    await waitFor(() => expect(frameHost.openUrl).toHaveBeenCalledWith("https://warpcast.com/~/conversations/0xabc"));
  });

  it("hides the cast link when the flash was never cast", () => {
    render(<FlashDetail flash={{ ...flash, farcaster_user: null }} timeAgo="1 HR AGO" />);
    expect(screen.queryByRole("button", { name: /View on Farcaster/ })).toBeNull();
  });
});

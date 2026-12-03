// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { AvatarImage } from "./AvatarImage";

describe("AvatarImage", () => {
  afterEach(cleanup);

  it("renders the remote avatar", () => {
    render(<AvatarImage src="https://img.test/a.png" alt="alice" width={20} height={20} />);
    expect(screen.getByAltText("alice").getAttribute("src")).toContain("img.test");
  });

  it("falls back to the placeholder when the avatar fails to load", () => {
    render(<AvatarImage src="https://img.test/dead.png" alt="alice" width={20} height={20} />);
    fireEvent.error(screen.getByAltText("alice"));
    expect(screen.getByAltText("alice").getAttribute("src")).toContain("icon.png");
  });

  it("uses the placeholder when no src is given", () => {
    render(<AvatarImage src={null} alt="alice" width={20} height={20} />);
    expect(screen.getByAltText("alice").getAttribute("src")).toContain("icon.png");
  });

  it("resets the fallback when src changes", () => {
    const { rerender } = render(<AvatarImage src="https://img.test/dead.png" alt="alice" width={20} height={20} />);
    fireEvent.error(screen.getByAltText("alice"));
    rerender(<AvatarImage src="https://img.test/live.png" alt="alice" width={20} height={20} />);
    expect(screen.getByAltText("alice").getAttribute("src")).toContain("live.png");
  });
});

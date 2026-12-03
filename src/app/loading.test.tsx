// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it } from "vitest";

import FlashLoading from "./flash/[id]/loading";
import ProfileLoading from "./profile/[fid]/loading";

afterEach(cleanup);

describe("route loading states", () => {
  it("flash route shows a busy placeholder", () => {
    const { container } = render(<FlashLoading />);
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
  });

  it("profile route shows a busy placeholder with a tile skeleton", () => {
    const { container } = render(<ProfileLoading />);
    expect(container.querySelector("[aria-busy='true']")).not.toBeNull();
    expect(container.querySelectorAll("[data-skeleton-tile]").length).toBeGreaterThan(0);
  });
});

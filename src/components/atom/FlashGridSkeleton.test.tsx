// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: () => null }));

import { FlashGrid } from "~/components/molecule/FlashGrid";
import { FlashGridSkeleton } from "./FlashGridSkeleton";

afterEach(cleanup);

const item = {
  id: "1",
  flashId: 101,
  city: "Paris",
  player: "alice",
  imageSrc: "/img.png",
  timestampSeconds: 1,
  imageHref: "/flash/101",
};

describe("FlashGridSkeleton", () => {
  it("is the grid itself, with the same classes as a loaded grid and no container of its own", () => {
    const loaded = render(<FlashGrid items={[item]} />).container.querySelector(".grid");
    cleanup();
    const skeleton = render(<FlashGridSkeleton tiles={4} />).container.firstElementChild;

    const columns = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-4";
    expect(loaded?.className).toContain(columns);
    expect(skeleton?.className).toContain(columns);
    expect(skeleton?.className).not.toMatch(/\b(p-|mx-auto|max-w)/);
  });

  it("renders as many rows per tile as a loaded card", () => {
    const { container } = render(<FlashGridSkeleton tiles={1} />);
    expect(container.querySelectorAll("[data-skeleton-row]").length).toBe(4);
  });

  it("renders the requested number of tiles", () => {
    const { container } = render(<FlashGridSkeleton tiles={6} />);
    expect(container.querySelectorAll("[data-skeleton-tile]").length).toBe(6);
  });
});

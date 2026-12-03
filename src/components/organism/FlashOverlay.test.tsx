// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const back = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ back }) }));
vi.mock("~/components/molecule/FlashDetail", () => ({ FlashDetail: () => <div>detail</div> }));

import { parseFlash } from "~/lib/flash";
import FlashOverlay from "./FlashOverlay";

const flash = parseFlash({ flash_id: "7", city: "Paris", player: "alice", timestamp: "1700000000" });

describe("FlashOverlay", () => {
  afterEach(() => {
    cleanup();
    back.mockClear();
  });

  it("goes back when the close button is pressed", () => {
    render(<FlashOverlay flash={flash} timeAgo="1 HR AGO" />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(back).toHaveBeenCalledTimes(1);
  });

  it("goes back on Escape", () => {
    render(<FlashOverlay flash={flash} timeAgo="1 HR AGO" />);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(back).toHaveBeenCalledTimes(1);
  });
});

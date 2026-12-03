// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: (props: { alt: string }) => <img alt={props.alt} /> }));
vi.mock("../molecule/ProfileDropdown", () => ({ ProfileDropdown: () => null }));

import { Header } from "./Header";

afterEach(cleanup);

describe("Header", () => {
  it("links home with the accessible name Flashcastr", () => {
    render(<Header />);
    const link = screen.getByRole("link", { name: "Flashcastr" });
    expect(link.getAttribute("href")).toBe("/");
  });

  it("renders no visible FLASHCASTR text", () => {
    const { container } = render(<Header />);
    expect(container.textContent?.toUpperCase()).not.toContain("FLASHCASTR");
  });
});

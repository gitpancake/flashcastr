// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({
  flashesApi: { searchPlayers: vi.fn() },
}));
vi.mock("~/hooks/api.flashcastr.app/useGetGlobalCities", () => ({
  useGetGlobalCities: () => ({ data: ["Paris", "Tokyo", "New York"] }),
}));

import { CommandPalette } from "./CommandPalette";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";

const searchPlayers = vi.mocked(flashesApi.searchPlayers);
const onOpenChange = vi.fn();
const onLinkAccount = vi.fn();

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

function renderPalette(props: Partial<React.ComponentProps<typeof CommandPalette>> = {}) {
  return renderWithClient(
    <CommandPalette
      open
      onOpenChange={onOpenChange}
      hasUserContext
      hasAppUser={false}
      onLinkAccount={onLinkAccount}
      {...props}
    />
  );
}

async function type(query: string) {
  fireEvent.change(screen.getByRole("combobox"), { target: { value: query } });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(350);
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(50);
  });
}

function optionLabels() {
  return screen.getAllByRole("option").map((option) => option.textContent);
}

beforeEach(() => {
  vi.useFakeTimers();
  searchPlayers.mockResolvedValue([]);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("CommandPalette", () => {
  it("lists tabs, cities and actions before anything is typed", () => {
    renderPalette();
    const labels = optionLabels().join("|");
    expect(labels).toContain("GLOBAL");
    expect(labels).toContain("PARIS");
    expect(labels).toContain("LINK ACCOUNT");
  });

  it("hides user-only tabs and actions without a user", () => {
    renderPalette({ hasUserContext: false });
    const labels = optionLabels().join("|");
    expect(labels).not.toContain("PROGRESS");
    expect(labels).not.toContain("LINK ACCOUNT");
  });

  it("filters with fuzzy matching as the user types", async () => {
    renderPalette();
    await type("tok");
    expect(optionLabels().join("|")).toContain("TOKYO");
    expect(optionLabels().join("|")).not.toContain("PARIS");
  });

  it("Enter on a city opens the global feed filtered to it", async () => {
    renderPalette();
    await type("tokyo");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/global?city=Tokyo");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("fetches players as the user types and Enter on one searches the feed", async () => {
    searchPlayers.mockResolvedValue(["SOUUNAL"]);
    renderPalette();
    await type("souu");
    expect(searchPlayers).toHaveBeenCalledWith("souu", 5);
    const combobox = screen.getByRole("combobox");
    const playerIndex = optionLabels().findIndex((label) => label?.includes("SOUUNAL"));
    for (let i = 0; i < playerIndex; i++) fireEvent.keyDown(combobox, { key: "ArrowDown" });
    fireEvent.keyDown(combobox, { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/?search=SOUUNAL");
  });

  it("does not fetch players for a single character", async () => {
    renderPalette();
    await type("s");
    expect(searchPlayers).not.toHaveBeenCalled();
  });

  it("offers a literal feed search for text that matches no player", async () => {
    renderPalette({ hasUserContext: false });
    await type("zzzq");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(push).toHaveBeenCalledWith("/?search=zzzq");
  });

  it("arrow keys move the active option, wrapping at both ends, and Enter runs it", () => {
    renderPalette();
    const combobox = screen.getByRole("combobox");
    const options = screen.getAllByRole("option");
    expect(options[0].getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(combobox, { key: "ArrowUp" });
    expect(screen.getAllByRole("option").at(-1)?.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(combobox, { key: "ArrowDown" });
    expect(screen.getAllByRole("option")[0].getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(combobox, { key: "ArrowDown" });
    fireEvent.keyDown(combobox, { key: "Enter" });
    expect(push).toHaveBeenCalledOnce();
  });

  it("runs the link-account action", async () => {
    renderPalette();
    await type("link");
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(onLinkAccount).toHaveBeenCalledOnce();
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("traps focus in a labelled dialog", () => {
    renderPalette();
    expect(screen.getByRole("dialog").getAttribute("aria-labelledby")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("combobox"));
  });

  it("points aria-activedescendant at exactly one option id, even for multi-word cities", async () => {
    renderPalette();
    await type("new york");
    const combobox = screen.getByRole("combobox");
    const activeId = combobox.getAttribute("aria-activedescendant")!;
    expect(activeId).not.toMatch(/\s/);
    const active = document.getElementById(activeId);
    expect(active?.getAttribute("role")).toBe("option");
    expect(active?.getAttribute("aria-selected")).toBe("true");
  });
});

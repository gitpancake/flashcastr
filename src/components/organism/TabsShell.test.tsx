// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => "/global",
}));
vi.mock("~/hooks/useViewer", () => ({
  useViewer: () => ({ status: "anonymous", fid: undefined, username: undefined }),
}));
vi.mock("~/hooks/api.flashcastr.app/useGetUser", () => ({
  useGetUser: () => ({ data: [], refetch: vi.fn(), isLoading: false, isError: false }),
}));
vi.mock("~/hooks/useFrameHost", () => ({ useFrameHost: () => ({ haptic: vi.fn(), viewCast: vi.fn() }) }));
vi.mock("~/hooks/useKeyboardShortcuts", () => ({ useKeyboardShortcuts: vi.fn() }));
vi.mock("~/hooks/api.flashcastr.app/useGetGlobalCities", () => ({ useGetGlobalCities: () => ({ data: [] }) }));
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({ flashesApi: { searchPlayers: vi.fn().mockResolvedValue([]) } }));

import { useKeyboardShortcuts } from "~/hooks/useKeyboardShortcuts";

import TabsShell from "./TabsShell";

afterEach(cleanup);

function renderWithClient(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

function SuspendingChild(): never {
  throw new Promise(() => undefined);
}

describe("TabsShell", () => {
  it("keeps the nav visible while a tab suspends on search params", () => {
    renderWithClient(
      <TabsShell>
        <SuspendingChild />
      </TabsShell>
    );
    expect(screen.getAllByRole("link", { name: "GLOBAL", hidden: true }).length).toBeGreaterThan(0);
  });

  it("renders the active tab's content", () => {
    renderWithClient(<TabsShell>TAB_BODY</TabsShell>);
    expect(screen.getByText("TAB_BODY")).not.toBeNull();
  });

  it("opens the command palette from the search shortcut and from the nav search button", () => {
    renderWithClient(<TabsShell>BODY</TabsShell>);
    expect(screen.queryByRole("dialog")).toBeNull();

    const { onSearch } = vi.mocked(useKeyboardShortcuts).mock.calls.at(-1)![0]!;
    act(() => onSearch?.());
    expect(screen.getByRole("dialog")).not.toBeNull();

    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(screen.getAllByRole("button", { name: "Search", hidden: true })[0]);
    expect(screen.getByRole("dialog")).not.toBeNull();
  });

  it("returns focus to the search button that opened the palette", async () => {
    renderWithClient(<TabsShell>BODY</TabsShell>);
    const button = screen.getAllByRole("button", { name: "Search", hidden: true })[0];

    fireEvent.click(button);
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Escape" });

    await waitFor(() => expect(document.activeElement).toBe(button));
  });
});

// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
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

import TabsShell from "./TabsShell";

afterEach(cleanup);

function SuspendingChild(): never {
  throw new Promise(() => undefined);
}

describe("TabsShell", () => {
  it("keeps the nav visible while a tab suspends on search params", () => {
    render(
      <TabsShell>
        <SuspendingChild />
      </TabsShell>
    );
    expect(screen.getAllByRole("link", { name: "GLOBAL", hidden: true }).length).toBeGreaterThan(0);
  });

  it("renders the active tab's content", () => {
    render(<TabsShell>TAB_BODY</TabsShell>);
    expect(screen.getByText("TAB_BODY")).not.toBeNull();
  });
});

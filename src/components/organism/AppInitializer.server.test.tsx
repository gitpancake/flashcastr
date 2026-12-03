import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("~/hooks/useViewer", () => ({
  useViewer: () => ({ status: "anonymous", fid: undefined, username: undefined }),
}));
vi.mock("~/hooks/api.flashcastr.app/useGetUser", () => ({
  useGetUser: () => ({ data: [], refetch: vi.fn(), isLoading: false }),
}));
vi.mock("~/hooks/api.flashcastr.app/useGetLeaderboard", () => ({
  useGetLeaderboard: () => ({ data: [] }),
}));
vi.mock("~/hooks/api.flashcastr.app/useGetFlashStats", () => ({
  useGetFlashStats: () => ({ data: undefined }),
}));
vi.mock("~/hooks/useKeyboardShortcuts", () => ({
  useKeyboardShortcuts: vi.fn(),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => {
    throw new Error("BAILOUT_TO_CLIENT_SIDE_RENDERING");
  },
}));
vi.mock("~/components/molecule/Feed", () => ({
  default: ({ initialFlashes }: { initialFlashes: { flash: { flash_id: number } }[] }) => (
    <div>
      {initialFlashes.map((item) => (
        <span key={item.flash.flash_id}>{`TILE_${item.flash.flash_id}`}</span>
      ))}
    </div>
  ),
}));

import AppInitializer from "./AppInitializer";

describe("AppInitializer server render", () => {
  it("renders feed tiles from initialFlashes when search params are unavailable", () => {
    const initialFlashes = [{ flash: { flash_id: 11 } }, { flash: { flash_id: 22 } }] as never;

    const html = renderToString(<AppInitializer initialFlashes={initialFlashes} />);

    expect(html).toContain("TILE_11");
    expect(html).toContain("TILE_22");
  });
});

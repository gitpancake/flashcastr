// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: () => null }));
vi.mock("~/hooks/api.flashcastr.app/useGetFlashStats", () => ({ useGetFlashStats: vi.fn() }));
vi.mock("~/hooks/api.flashcastr.app/useUserFeed", () => ({ useUserFeed: vi.fn() }));
vi.mock("../atom/Loading", () => ({ Loading: () => <div>loading</div> }));
vi.mock("../molecule/Feed", () => ({ default: () => <div>FEED_CONTENT</div> }));
vi.mock("../molecule/Achievements", () => ({ Achievements: () => <div>ACHIEVEMENTS_CONTENT</div> }));
vi.mock("../molecule/DeleteProfile", () => ({ DeleteProfile: () => null }));
vi.mock("../molecule/SessionGate", () => ({ SessionGate: () => null }));
vi.mock("../molecule/RefreshSigner", () => ({ RefreshSigner: () => null }));
vi.mock("../molecule/SignerStatus", () => ({ SignerStatus: () => null }));
vi.mock("../molecule/ToggleAutoCast", () => ({ ToggleAutoCast: () => null }));

import PersonalProfile from "./PersonalProfile";
import { useGetFlashStats } from "~/hooks/api.flashcastr.app/useGetFlashStats";
import { useUserFeed } from "~/hooks/api.flashcastr.app/useUserFeed";

const mockedStats = vi.mocked(useGetFlashStats);
const mockedFlashes = vi.mocked(useUserFeed);

type Query = { data?: unknown; isLoading?: boolean; isPending?: boolean; isError?: boolean; refetch?: () => void };
function mockQueries(stats: Query, flashes: Query) {
  mockedStats.mockReturnValue({ isLoading: false, isError: false, refetch: vi.fn(), ...stats } as unknown as ReturnType<typeof useGetFlashStats>);
  mockedFlashes.mockReturnValue({ isPending: false, isError: false, refetch: vi.fn(), ...flashes } as unknown as ReturnType<typeof useUserFeed>);
}

const user = { fid: 1, username: "alice" } as never;

describe("PersonalProfile request states", () => {
  beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows an error with retry for both queries, never NO FLASHES FOUND, when requests fail", () => {
    const refetchStats = vi.fn();
    const refetchFlashes = vi.fn();
    mockQueries({ isError: true, refetch: refetchStats }, { isError: true, refetch: refetchFlashes });
    render(<PersonalProfile user={user} />);

    expect(screen.queryByText("NO FLASHES FOUND")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "RETRY" }));
    expect(refetchStats).toHaveBeenCalled();
    expect(refetchFlashes).toHaveBeenCalled();
  });

  it("shows NO FLASHES FOUND only when the request succeeded with no flashes", () => {
    mockQueries({ data: { flashCount: 0, cities: [] } }, { data: { pages: [{ items: [] }] } });
    render(<PersonalProfile user={user} />);

    expect(screen.getByText("NO FLASHES FOUND")).not.toBeNull();
    expect(screen.queryByRole("button", { name: "RETRY" })).toBeNull();
  });

  it("shows skeletons, not a full-screen logo, while loading", () => {
    mockQueries({ isLoading: true }, { isPending: true });
    const { container } = render(<PersonalProfile user={user} />);

    expect(screen.queryByText("loading")).toBeNull();
    expect(container.querySelectorAll("[data-skeleton-tile]").length).toBeGreaterThan(0);
    expect(container.querySelector("[data-profile-skeleton]")).not.toBeNull();
  });

  it("labels the settings control and the view switcher", () => {
    mockQueries({ data: { flashCount: 0, cities: [] } }, { data: { pages: [{ items: [] }] } });
    render(<PersonalProfile user={user} />);

    const settings = screen.getByRole("button", { name: "Settings" });
    expect(settings.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("tab", { name: /FEED/, selected: true })).not.toBeNull();
    expect(screen.getByRole("tab", { name: /ACHIEVE/, selected: false })).not.toBeNull();
  });
});

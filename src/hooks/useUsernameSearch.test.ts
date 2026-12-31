// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useUsernameSearch } from "./useUsernameSearch";

const getAllPlayers = vi.hoisted(() => vi.fn());
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({ flashesApi: { getAllPlayers } }));

describe("useUsernameSearch", () => {
  afterEach(() => {
    cleanup();
    getAllPlayers.mockReset();
    vi.restoreAllMocks();
  });

  it("ignores whitespace and rejects Anonymous regardless of case without a lookup", async () => {
    const { result } = renderHook(useUsernameSearch);
    act(() => result.current.editUsername("   "));
    expect(result.current.canSearch).toBe(false);
    await act(() => result.current.search());
    expect(result.current.searchStatus).toBe("idle");

    act(() => result.current.editUsername("  AnOnYmOuS "));
    await act(() => result.current.search());
    expect(result.current.searchStatus).toBe("error");
    expect(result.current.searchError).toContain("'Anonymous' is not allowed");
    expect(getAllPlayers).not.toHaveBeenCalled();
  });

  it("submits the trimmed name once and keeps it visible while loading", async () => {
    let resolve!: (players: string[]) => void;
    getAllPlayers.mockReturnValueOnce(new Promise<string[]>((done) => { resolve = done; }));
    const { result } = renderHook(useUsernameSearch);
    act(() => result.current.editUsername(" alice "));
    act(() => { void result.current.search(); });
    expect(result.current).toMatchObject({
      username: "alice", searchedUsername: "alice", searchStatus: "loading", canSearch: false,
    });
    await act(() => result.current.search());
    expect(getAllPlayers).toHaveBeenCalledExactlyOnceWith("alice");
    await act(async () => resolve(["alice"]));
    expect(result.current.searchStatus).toBe("found");

    act(() => result.current.editUsername("bob"));
    expect(result.current).toMatchObject({ username: "bob", searchStatus: "idle", canSearch: true });
  });

  it("keeps the draft on retry and allows editing a missing name", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getAllPlayers.mockRejectedValueOnce(new Error("down")).mockResolvedValueOnce([]);
    const { result } = renderHook(useUsernameSearch);
    act(() => result.current.editUsername("alcie"));
    await act(() => result.current.search());
    expect(result.current.searchError).toBe("Error searching for username.");

    act(() => result.current.resetSearch());
    expect(result.current).toMatchObject({ username: "alcie", searchError: null, canSearch: true });
    await act(() => result.current.search());
    expect(result.current.searchStatus).toBe("not_found");
    expect(getAllPlayers).toHaveBeenCalledTimes(2);
    act(() => result.current.editUsername("alice"));
    expect(result.current.searchStatus).toBe("idle");
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { FlashesApi } from "./flashes";

describe("FlashesApi.getProgress", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FLASHCASTR_API_URL = "https://api.flashcastr.test";
  });

  it("logs and rethrows when the GraphQL query errors", async () => {
    const flashesApi = new FlashesApi();
    const post = vi.fn().mockResolvedValue({
      data: { errors: [{ message: "fid required" }] },
    });
    Object.assign(flashesApi, { api: { post } });
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(flashesApi.getProgress(123)).rejects.toThrow("fid required");

    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});

describe("FlashesApi.getFlashes", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FLASHCASTR_API_URL = "https://api.flashcastr.test";
  });

  const feedItem = {
    user_fid: 7,
    user_pfp_url: "https://pfp",
    user_username: "bob",
    cast_hash: "0xabc",
    flash: { flash_id: "5", city: "Rome", player: "bobby", timestamp: "1700000001", img: "i.png", ipfs_cid: null, image_url: null },
  };

  function apiReturning(flashes: unknown) {
    const flashesApi = new FlashesApi();
    Object.assign(flashesApi, { api: { post: vi.fn().mockResolvedValue({ data: { data: { flashes } } }) } });
    return flashesApi;
  }

  it("parses string ids and timestamps into a Flash", async () => {
    const [flash] = await apiReturning([feedItem]).getFlashes(1, 20);

    expect(flash.flash_id).toBe(5);
    expect(flash.timestamp).toBe(1700000001);
    expect(flash.farcaster_user?.fid).toBe(7);
  });

  it("throws a parse error naming the field when a field has the wrong type", async () => {
    const api = apiReturning([{ ...feedItem, flash: { ...feedItem.flash, city: 9 } }]);

    await expect(api.getFlashes(1, 20)).rejects.toThrow(/flash\.city/);
  });
});

describe("FlashesApi.getLeaderboard", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FLASHCASTR_API_URL = "https://api.flashcastr.test";
  });

  it("parses entries into camel-cased counts", async () => {
    const flashesApi = new FlashesApi();
    const row = { fid: 1, username: "a", pfp_url: null, flash_count: 4, city_count: 2 };
    Object.assign(flashesApi, { api: { post: vi.fn().mockResolvedValue({ data: { data: { getLeaderboard: [row] } } }) } });

    expect(await flashesApi.getLeaderboard(10)).toEqual([{ fid: 1, username: "a", pfp_url: null, flashCount: 4, citiesCount: 2 }]);
  });

  it("throws a parse error naming the field when a count has the wrong type", async () => {
    const flashesApi = new FlashesApi();
    const row = { fid: 1, username: "a", pfp_url: null, flash_count: "4", city_count: 2 };
    Object.assign(flashesApi, { api: { post: vi.fn().mockResolvedValue({ data: { data: { getLeaderboard: [row] } } }) } });

    await expect(flashesApi.getLeaderboard(10)).rejects.toThrow(/flash_count/);
  });
});

describe("FlashesApi players lookups", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FLASHCASTR_API_URL = "https://api.flashcastr.test";
  });

  function apiReplying(data: unknown) {
    const flashesApi = new FlashesApi();
    const post = vi.fn().mockResolvedValue({ data: { data } });
    Object.assign(flashesApi, { api: { post } });
    return { flashesApi, post };
  }

  it("searchPlayers sends searchFlashesPlayers with prefix and limit", async () => {
    const { flashesApi, post } = apiReplying({ searchFlashesPlayers: ["SOUUNAL"] });

    await expect(flashesApi.searchPlayers("sou", 5)).resolves.toEqual(["SOUUNAL"]);

    const body = post.mock.calls[0][1];
    expect(body.query).toContain("searchFlashesPlayers");
    expect(body.variables).toEqual({ prefix: "sou", limit: 5 });
  });

  it("getAllPlayers still sends allFlashesPlayers", async () => {
    const { flashesApi, post } = apiReplying({ allFlashesPlayers: ["alice"] });

    await flashesApi.getAllPlayers("alice");

    const body = post.mock.calls[0][1];
    expect(body.query).toContain("allFlashesPlayers");
    expect(body.variables).toEqual({ username: "alice" });
  });
});

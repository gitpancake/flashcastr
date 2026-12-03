import { beforeEach, describe, expect, it, vi } from "vitest";
import { GlobalFlashesApi, UnifiedFlashesApi } from "./globalFlashes";

function withMockedPost(instance: object, post: ReturnType<typeof vi.fn>) {
  Object.assign(instance, { api: { post } });
}

describe("GlobalFlashesApi.getGlobalFlashes", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FLASHCASTR_API_URL = "https://api.flashcastr.test";
  });

  it("maps flash_id to a number and timestamp via parseTimestamp", async () => {
    const api = new GlobalFlashesApi();
    const post = vi.fn().mockResolvedValue({
      data: {
        data: {
          globalFlashes: [
            { flash_id: "42", city: "Paris", player: "alice", img: "img.png", ipfs_cid: "cid", text: "hi", timestamp: "1700000000", flash_count: "3", image_url: "https://api.flashcastr.app/i/42" },
          ],
        },
      },
    });
    withMockedPost(api, post);

    const result = await api.getGlobalFlashes(1, 40, null);

    expect(result.items).toEqual([
      { flash_id: 42, city: "Paris", player: "alice", img: "img.png", ipfs_cid: "cid", text: "hi", timestamp: 1700000000, image_url: "https://api.flashcastr.app/i/42" },
    ]);
    expect(result.items[0].image_url).toBe("https://api.flashcastr.app/i/42");
  });

  it("maps a null image_url in the API response to null on the item", async () => {
    const api = new GlobalFlashesApi();
    const post = vi.fn().mockResolvedValue({
      data: {
        data: {
          globalFlashes: [
            { flash_id: "42", city: "Paris", player: "alice", img: "img.png", ipfs_cid: "cid", text: "hi", timestamp: "1700000000", flash_count: "3", image_url: null },
          ],
        },
      },
    });
    withMockedPost(api, post);

    const result = await api.getGlobalFlashes(1, 40, null);

    expect(result.items[0].image_url).toBe(null);
  });

  it("rethrows when the GraphQL query errors, so react-query sees isError", async () => {
    const api = new GlobalFlashesApi();
    const post = vi.fn().mockResolvedValue({
      data: { errors: [{ message: "backend unreachable" }] },
    });
    withMockedPost(api, post);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(api.getGlobalFlashes(1, 40, null)).rejects.toThrow("backend unreachable");

    consoleError.mockRestore();
  });
});

describe("GlobalFlashesApi.getGlobalCities", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FLASHCASTR_API_URL = "https://api.flashcastr.test";
  });

  it("throws on GraphQL errors instead of returning an empty array", async () => {
    const api = new GlobalFlashesApi();
    withMockedPost(api, vi.fn().mockResolvedValue({ data: { errors: [{ message: "backend unreachable" }] } }));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(api.getGlobalCities()).rejects.toThrow("backend unreachable");
    consoleError.mockRestore();
  });

  it("returns an empty array when the backend really has no cities", async () => {
    const api = new GlobalFlashesApi();
    withMockedPost(api, vi.fn().mockResolvedValue({ data: { data: { getAllCities: [] } } }));

    expect(await api.getGlobalCities()).toEqual([]);
  });
});

describe("GlobalFlashesApi other methods", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FLASHCASTR_API_URL = "https://api.flashcastr.test";
  });

  it("getTrendingCities throws on a transport error", async () => {
    const api = new GlobalFlashesApi();
    withMockedPost(api, vi.fn().mockRejectedValue(new Error("connect ECONNREFUSED")));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(api.getTrendingCities()).rejects.toThrow("ECONNREFUSED");
    consoleError.mockRestore();
  });

  it("getGlobalFlash throws on a transport error instead of reporting a missing flash", async () => {
    const api = new GlobalFlashesApi();
    withMockedPost(api, vi.fn().mockRejectedValue(new Error("connect ECONNREFUSED")));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(api.getGlobalFlash(1)).rejects.toThrow("ECONNREFUSED");
    consoleError.mockRestore();
  });
});

describe("UnifiedFlashesApi.getUnifiedFlash", () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_FLASHCASTR_API_URL = "https://api.flashcastr.test";
  });

  it("passes image_url through from the API response", async () => {
    const api = new UnifiedFlashesApi();
    const post = vi.fn().mockResolvedValue({
      data: {
        data: {
          unifiedFlash: {
            flash_id: "42",
            city: "Paris",
            player: "alice",
            img: "img.png",
            ipfs_cid: "cid",
            text: "hi",
            timestamp: "1700000000",
            flash_count: "3",
            image_url: "https://api.flashcastr.app/i/42",
            farcaster_user: null,
            identification: null,
          },
        },
      },
    });
    withMockedPost(api, post);

    const result = await api.getUnifiedFlash(42);

    expect(result?.image_url).toBe("https://api.flashcastr.app/i/42");
  });

  it("returns null when the API has no such flash", async () => {
    const api = new UnifiedFlashesApi();
    withMockedPost(api, vi.fn().mockResolvedValue({ data: { data: { unifiedFlash: null } } }));

    expect(await api.getUnifiedFlash(42)).toBeNull();
  });

  it("throws on a transport error instead of reporting a missing flash", async () => {
    const api = new UnifiedFlashesApi();
    withMockedPost(api, vi.fn().mockRejectedValue(new Error("connect ECONNREFUSED")));

    await expect(api.getUnifiedFlash(42)).rejects.toThrow("ECONNREFUSED");
  });

  it("throws on GraphQL errors", async () => {
    const api = new UnifiedFlashesApi();
    withMockedPost(api, vi.fn().mockResolvedValue({ data: { errors: [{ message: "boom" }] } }));

    await expect(api.getUnifiedFlash(42)).rejects.toThrow("boom");
  });

  it("getUnifiedFlashes throws on a transport error instead of returning an empty page", async () => {
    const api = new UnifiedFlashesApi();
    withMockedPost(api, vi.fn().mockRejectedValue(new Error("connect ECONNREFUSED")));
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(api.getUnifiedFlashes(1, 40)).rejects.toThrow("ECONNREFUSED");
    consoleError.mockRestore();
  });
});

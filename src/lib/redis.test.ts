import { beforeEach, describe, expect, it, vi } from "vitest";

const mockClient = vi.hoisted(() => ({
  isOpen: true,
  get: vi.fn(),
  set: vi.fn(),
  sMembers: vi.fn(),
  sAdd: vi.fn(),
  sRem: vi.fn(),
  sIsMember: vi.fn(),
  on: vi.fn(),
  connect: vi.fn(),
  disconnect: vi.fn(),
}));

vi.mock("redis", () => ({
  createClient: () => mockClient,
}));

process.env.REDIS_URL = "redis://localhost:6379";

import {
  getRedisClient,
  addExperimentalUserRedis,
  getExperimentalUsersRedis,
  removeExperimentalUserRedis,
} from "./redis";

beforeEach(() => {
  vi.clearAllMocks();
  mockClient.connect.mockResolvedValue(undefined);
  mockClient.isOpen = true;
});

describe("getRedisClient", () => {
  it("retries connecting on the next call after a failed connect", async () => {
    mockClient.connect.mockRejectedValueOnce(new Error("refused"));
    await expect(getRedisClient()).rejects.toThrow("refused");
    await expect(getRedisClient()).resolves.toBe(mockClient);
    expect(mockClient.connect).toHaveBeenCalledTimes(2);
  });

  it("reuses the connected client", async () => {
    await getRedisClient();
    mockClient.connect.mockClear();
    await getRedisClient();
    expect(mockClient.connect).not.toHaveBeenCalled();
  });

  it("reconnects when the cached client has closed", async () => {
    await getRedisClient();
    mockClient.connect.mockClear();
    mockClient.isOpen = false;
    await getRedisClient();
    expect(mockClient.connect).toHaveBeenCalledTimes(1);
  });
});

describe("experimental users (Set-backed)", () => {
  describe("getExperimentalUsersRedis", () => {
    it("reads sMembers of experimental_users and maps to numbers", async () => {
      mockClient.sMembers.mockResolvedValue(["1", "2", "3"]);
      const result = await getExperimentalUsersRedis();
      expect(mockClient.sMembers).toHaveBeenCalledWith("experimental_users");
      expect(result).toEqual([1, 2, 3]);
    });

    it("filters out non-numeric members", async () => {
      mockClient.sMembers.mockResolvedValue(["1", "not-a-number", "3"]);
      const result = await getExperimentalUsersRedis();
      expect(result).toEqual([1, 3]);
    });

    it("propagates errors", async () => {
      mockClient.sMembers.mockRejectedValue(new Error("boom"));
      await expect(getExperimentalUsersRedis()).rejects.toThrow("boom");
    });
  });

  describe("addExperimentalUserRedis", () => {
    it("returns true when sAdd reports 1 (added)", async () => {
      mockClient.sAdd.mockResolvedValue(1);
      const result = await addExperimentalUserRedis(42);
      expect(mockClient.sAdd).toHaveBeenCalledWith("experimental_users", "42");
      expect(result).toBe(true);
    });

    it("returns false when sAdd reports 0 (already exists)", async () => {
      mockClient.sAdd.mockResolvedValue(0);
      expect(await addExperimentalUserRedis(42)).toBe(false);
    });

    it("propagates errors", async () => {
      mockClient.sAdd.mockRejectedValue(new Error("boom"));
      await expect(addExperimentalUserRedis(42)).rejects.toThrow("boom");
    });
  });

  describe("removeExperimentalUserRedis", () => {
    it("returns true when sRem reports 1 (removed)", async () => {
      mockClient.sRem.mockResolvedValue(1);
      const result = await removeExperimentalUserRedis(42);
      expect(mockClient.sRem).toHaveBeenCalledWith("experimental_users", "42");
      expect(result).toBe(true);
    });

    it("returns false when sRem reports 0 (didn't exist)", async () => {
      mockClient.sRem.mockResolvedValue(0);
      expect(await removeExperimentalUserRedis(42)).toBe(false);
    });

    it("propagates errors", async () => {
      mockClient.sRem.mockRejectedValue(new Error("boom"));
      await expect(removeExperimentalUserRedis(42)).rejects.toThrow("boom");
    });
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";

const mockClient = vi.hoisted(() => ({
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
  addExperimentalUserRedis,
  getExperimentalUsersRedis,
  isExperimentalUserRedis,
  removeExperimentalUserRedis,
} from "./redis";

beforeEach(() => {
  vi.clearAllMocks();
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

    it("returns an empty array on error", async () => {
      mockClient.sMembers.mockRejectedValue(new Error("boom"));
      const result = await getExperimentalUsersRedis();
      expect(result).toEqual([]);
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

    it("returns false on error", async () => {
      mockClient.sAdd.mockRejectedValue(new Error("boom"));
      expect(await addExperimentalUserRedis(42)).toBe(false);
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

    it("returns false on error", async () => {
      mockClient.sRem.mockRejectedValue(new Error("boom"));
      expect(await removeExperimentalUserRedis(42)).toBe(false);
    });
  });

  describe("isExperimentalUserRedis", () => {
    it("returns true when sIsMember reports 1", async () => {
      mockClient.sIsMember.mockResolvedValue(1);
      const result = await isExperimentalUserRedis(42);
      expect(mockClient.sIsMember).toHaveBeenCalledWith("experimental_users", "42");
      expect(result).toBe(true);
    });

    it("returns false when sIsMember reports 0", async () => {
      mockClient.sIsMember.mockResolvedValue(0);
      expect(await isExperimentalUserRedis(42)).toBe(false);
    });

    it("returns false on error", async () => {
      mockClient.sIsMember.mockRejectedValue(new Error("boom"));
      expect(await isExperimentalUserRedis(42)).toBe(false);
    });
  });
});

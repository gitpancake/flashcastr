import { queryOptions } from "@tanstack/react-query";
import { queryKeys } from "~/lib/queryKeys";

export interface AdminSearchUser {
  fid: number;
  username: string;
  displayName: string;
  pfpUrl: string;
  followerCount: number;
  followingCount: number;
}

const MIN_QUERY_LENGTH = 2;

async function readAdminJson<T extends { success: boolean }>(response: Response, failure: string): Promise<T> {
  const data = await response.json();
  if (!data.success) throw new Error(data.message || data.error || failure);
  return data;
}

export const experimentalUsersOptions = () =>
  queryOptions({
    queryKey: queryKeys.adminExperimentalUsers(),
    queryFn: async () => {
      const response = await fetch("/api/admin/experimental-users");
      const data = await readAdminJson<{ success: boolean; users: number[] }>(response, "Failed to load experimental users");
      return data.users;
    },
  });

export const adminSearchUsersOptions = (query: string) => {
  const trimmed = query.trim();
  return queryOptions({
    queryKey: queryKeys.adminSearchUsers(trimmed),
    queryFn: async () => {
      const response = await fetch(`/api/admin/search-users?q=${encodeURIComponent(trimmed)}`);
      const data = await readAdminJson<{ success: boolean; users: AdminSearchUser[] }>(response, "Search failed");
      return data.users;
    },
    enabled: trimmed.length >= MIN_QUERY_LENGTH,
    staleTime: 0,
  });
};

export async function sendExperimentalUserChange(method: "POST" | "DELETE", userFid: number) {
  const response = await fetch("/api/admin/experimental-users", {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userFid }),
  });
  return readAdminJson<{ success: boolean }>(response, method === "POST" ? "Failed to add user" : "Failed to remove user");
}

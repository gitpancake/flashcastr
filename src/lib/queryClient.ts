import { QueryClient, isServer } from "@tanstack/react-query";

export const DEFAULT_STALE_TIME_MS = 1000 * 60 * 5;
export const DEFAULT_RETRY_COUNT = 1;

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: DEFAULT_STALE_TIME_MS,
        retry: DEFAULT_RETRY_COUNT,
        refetchOnWindowFocus: false,
      },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient() {
  if (isServer) return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}

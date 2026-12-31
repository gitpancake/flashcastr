// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { globalFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";
import { parseFlash } from "~/lib/flash";
import { queryKeys } from "~/lib/queryKeys";
import { GlobalFlashes } from "./GlobalFlashes";

vi.mock("~/hooks/useUrlParam", () => ({ useUrlParam: () => ["PA", vi.fn()] }));
vi.mock("~/hooks/api.flashcastr.app/useGetTrendingCities", () => ({ useGetTrendingCities: () => ({}) }));
vi.mock("~/hooks/api.flashcastr.app/useGetGlobalCities", () => ({ useGetGlobalCities: () => ({}) }));
vi.mock("~/lib/api.flashcastr.app/globalFlashes", () => ({
  globalFlashesApi: { getGlobalFlashes: vi.fn() },
}));

const getFlashes = vi.mocked(globalFlashesApi.getGlobalFlashes);
const page = (id: number, hasNext = false) => ({
  items: [parseFlash({ flash_id: id, city: "PA", timestamp: "1700000000", player: "TEST" })],
  hasNext,
});

function renderCachedFeed() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  const queryKey = queryKeys.globalFlashes("PA");
  client.setQueryData(queryKey, { pages: [page(1, true)], pageParams: [1] });
  const observers = new Set<() => void>();
  vi.stubGlobal("IntersectionObserver", class {
    constructor(private callback: (entries: { isIntersecting: boolean }[]) => void) {}
    intersect = () => this.callback([{ isIntersecting: true }]);
    observe() { observers.add(this.intersect); }
    disconnect() { observers.delete(this.intersect); }
  });
  render(<QueryClientProvider client={client}><GlobalFlashes /></QueryClientProvider>);
  return { client, queryKey, observers };
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  getFlashes.mockReset();
});

it("retries a failed city refresh from page one with cached cards visible", async () => {
  const { client, queryKey } = renderCachedFeed();
  getFlashes.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(page(3));
  await act(() => client.invalidateQueries({ queryKey }));
  const retry = await screen.findByRole("button", { name: "RETRY" });
  expect(screen.getByLabelText("View flash #1")).toBeTruthy();
  fireEvent.click(retry);
  await screen.findByLabelText("View flash #3");
  expect(getFlashes.mock.calls.map(([number, , city]) => [number, city])).toEqual([[1, "PA"], [1, "PA"]]);
  expect(screen.queryByLabelText("View flash #1")).toBeNull();
});

it("retries only the failed next page and keeps the previous cards", async () => {
  const { observers } = renderCachedFeed();
  getFlashes.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(page(2));
  act(() => { for (const intersect of [...observers]) intersect(); });
  fireEvent.click(await screen.findByRole("button", { name: "RETRY" }));
  await screen.findByLabelText("View flash #2");
  expect(screen.getByLabelText("View flash #1")).toBeTruthy();
  expect(getFlashes.mock.calls.map(([number]) => number)).toEqual([2, 2]);
});

it("disconnects infinite scroll during a refresh", async () => {
  const { client, queryKey, observers } = renderCachedFeed();
  expect(observers.size).toBe(1);
  let finish!: (value: ReturnType<typeof page>) => void;
  getFlashes.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  const refresh = client.invalidateQueries({ queryKey });
  await waitFor(() => expect(observers.size).toBe(0));
  finish(page(3));
  await refresh;
  await screen.findByLabelText("View flash #3");
  expect(getFlashes).toHaveBeenCalledTimes(1);
});

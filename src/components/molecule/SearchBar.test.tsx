// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React, { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));
vi.mock("~/lib/api.flashcastr.app/flashes", () => ({
  flashesApi: { searchPlayers: vi.fn() },
}));

import SearchBar from "./SearchBar";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";

const searchPlayers = vi.mocked(flashesApi.searchPlayers);

function Harness({ onSubmit }: { onSubmit?: (username: string) => void }) {
  const [value, setValue] = useState("");
  const [client] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: false } } }));
  return (
    <QueryClientProvider client={client}>
      <SearchBar value={value} onChange={(e) => setValue(e.target.value)} onSubmit={onSubmit} />
    </QueryClientProvider>
  );
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

async function typeQuery(input: HTMLElement, query: string) {
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value: query } });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(350);
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(50);
  });
}

describe("SearchBar", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    push.mockReset();
    searchPlayers.mockReset();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("ignores a slow reply for an older query", async () => {
    const slowOld = deferred<string[]>();
    searchPlayers.mockImplementation((query) =>
      query === "al" ? slowOld.promise : Promise.resolve(["alice_new"])
    );
    render(<Harness />);
    const input = screen.getByPlaceholderText(/SEARCH USERNAME/);

    await typeQuery(input, "al");
    await typeQuery(input, "alice");
    await act(async () => {
      slowOld.resolve(["stale_result"]);
    });

    expect(screen.queryByText(/stale_result/)).toBeNull();
    expect(screen.getByText(/alice_new/)).not.toBeNull();
  });

  it("hands the typed name to onSubmit on Enter instead of navigating", () => {
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    const input = screen.getByPlaceholderText(/SEARCH USERNAME/);

    fireEvent.change(input, { target: { value: " bob " } });
    fireEvent.keyDown(input, { key: "Enter" });

    expect(onSubmit).toHaveBeenCalledWith("bob");
    expect(push).not.toHaveBeenCalled();
  });

  it("keeps suggestions open as buttons when keyboard focus moves onto one", async () => {
    searchPlayers.mockResolvedValue(["alice"]);
    render(<Harness />);
    const input = screen.getByPlaceholderText(/SEARCH USERNAME/);
    await typeQuery(input, "al");

    const suggestion = screen.getByRole("button", { name: /alice/ });
    fireEvent.blur(input, { relatedTarget: suggestion });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(300);
    });

    expect(screen.getByRole("button", { name: /alice/ })).not.toBeNull();
  });

  it("asks for prefix matches with a limit", async () => {
    searchPlayers.mockResolvedValue(["SOUUNAL"]);
    render(<Harness />);
    await typeQuery(screen.getByPlaceholderText(/SEARCH USERNAME/), "sou");

    expect(searchPlayers).toHaveBeenCalledWith("sou", 5);
  });

  it("submits the suggestion when its button is activated", async () => {
    searchPlayers.mockResolvedValue(["alice"]);
    const onSubmit = vi.fn();
    render(<Harness onSubmit={onSubmit} />);
    await typeQuery(screen.getByPlaceholderText(/SEARCH USERNAME/), "al");

    fireEvent.click(screen.getByRole("button", { name: /alice/ }));

    expect(onSubmit).toHaveBeenCalledWith("alice");
  });
});

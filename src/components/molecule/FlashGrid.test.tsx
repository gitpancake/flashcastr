// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FlashGrid } from "./FlashGrid";
import type { FlashCardData } from "~/lib/flash";

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }

  observe = vi.fn();
  disconnect = vi.fn();
  unobserve = vi.fn();
}

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function buildItem(overrides: Partial<FlashCardData> = {}): FlashCardData {
  return {
    id: "1",
    flashId: 101,
    city: "Paris",
    player: "alice",
    imageSrc: "/img.png",
    timestampSeconds: Math.floor(Date.now() / 1000) - 30,
    imageHref: "/flash/101",
    ...overrides,
  };
}

describe("FlashGrid", () => {
  it("renders a default card per item with the image as a link to the flash page", () => {
    const items = [buildItem({ flashId: 202, city: "Berlin", player: "bob", imageHref: "/flash/202" })];

    render(<FlashGrid items={items} />);

    expect(screen.getByText("#202")).not.toBeNull();
    expect(screen.getByText("> Berlin")).not.toBeNull();
    expect(screen.getByText("@ bob")).not.toBeNull();
    expect(screen.getByRole("link", { name: "View flash #202" }).getAttribute("href")).toBe("/flash/202");
  });

  it("hides a caption that only repeats the city and player", () => {
    render(<FlashGrid items={[buildItem({ city: "Lyon", player: "POLARIS44", text: "Lyon, polaris44" })]} />);

    expect(screen.queryByText("Lyon, polaris44")).toBeNull();
  });

  it("shows a caption that says something else", () => {
    render(<FlashGrid items={[buildItem({ city: "Lyon", player: "polaris44", text: "Found it at dawn" })]} />);

    expect(screen.getByText("Found it at dawn")).not.toBeNull();
  });

  it("links the player row to the player's page", () => {
    const items = [buildItem({ player: "carol", playerHref: "/profile/9" })];

    render(<FlashGrid items={items} />);

    expect(screen.getByRole("link", { name: "View profile of carol" }).getAttribute("href")).toBe("/profile/9");
  });

  it("renders no player link when the item has no playerHref", () => {
    render(<FlashGrid items={[buildItem({ player: "dave" })]} />);

    expect(screen.queryByRole("link", { name: "View profile of dave" })).toBeNull();
  });

  it("shows SIGNAL LOST and calls onRetry when isError", () => {
    const onRetry = vi.fn();
    render(<FlashGrid items={[]} isError onRetry={onRetry} />);

    expect(screen.getByText("SIGNAL LOST")).not.toBeNull();
    fireEvent.click(screen.getByText("RETRY"));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows the empty state when items is empty", () => {
    render(<FlashGrid items={[]} />);

    expect(screen.getByText("NO FLASHES FOUND")).not.toBeNull();
    expect(screen.getByText("No flashes available")).not.toBeNull();
  });

  it("shows footer count and footerNote", () => {
    const items = [buildItem(), buildItem({ id: "2", flashId: 303 })];

    render(<FlashGrid items={items} footerNote="DATA SOURCE: FLASHCASTR API" />);

    expect(screen.getByText("SHOWING 2 FLASHES")).not.toBeNull();
    expect(screen.getByText("DATA SOURCE: FLASHCASTR API")).not.toBeNull();
  });

  it("uses renderCard override when provided", () => {
    const items = [buildItem({ flashId: 404 })];
    const renderCard = vi.fn((item) => (
      <div key={item.id} data-testid="custom-card">
        custom {item.flashId}
      </div>
    ));

    render(<FlashGrid items={items} renderCard={renderCard} />);

    expect(screen.getByTestId("custom-card").textContent).toBe("custom 404");
    expect(screen.queryByText("#404")).toBeNull();
    expect(renderCard).toHaveBeenCalledTimes(1);
  });

  it("does not create an IntersectionObserver when hasNextPage is undefined", () => {
    const items = Array.from({ length: 20 }, (_, index) =>
      buildItem({ id: String(index), flashId: index })
    );

    render(<FlashGrid items={items} />);

    expect(MockIntersectionObserver.instances).toHaveLength(0);
  });

  it("observes the sentinel item and calls fetchNextPage on intersection", () => {
    const fetchNextPage = vi.fn();
    const items = Array.from({ length: 20 }, (_, index) =>
      buildItem({ id: String(index), flashId: index })
    );

    render(
      <FlashGrid items={items} hasNextPage sentinelOffset={15} fetchNextPage={fetchNextPage} />
    );

    expect(MockIntersectionObserver.instances).toHaveLength(1);
    const [observerInstance] = MockIntersectionObserver.instances;
    expect(observerInstance.observe).toHaveBeenCalledTimes(1);

    observerInstance.callback([{ isIntersecting: true } as IntersectionObserverEntry], observerInstance as unknown as IntersectionObserver);
    expect(fetchNextPage).toHaveBeenCalledTimes(1);
  });

  it("renders a flash once when two pages share its id", () => {
    const items = [
      buildItem({ id: "1", flashId: 101 }),
      buildItem({ id: "2", flashId: 102 }),
      buildItem({ id: "2", flashId: 102 }),
      buildItem({ id: "3", flashId: 103 }),
    ];
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});

    render(<FlashGrid items={items} />);

    expect(screen.getAllByText("#102")).toHaveLength(1);
    expect(screen.getByText("SHOWING 3 FLASHES")).not.toBeNull();
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it("observes the last item when fewer items than the threshold remain", () => {
    const items = Array.from({ length: 5 }, (_, index) =>
      buildItem({ id: String(index), flashId: index })
    );

    render(<FlashGrid items={items} hasNextPage fetchNextPage={vi.fn()} />);

    expect(MockIntersectionObserver.instances).toHaveLength(1);
    expect(MockIntersectionObserver.instances[0].observe).toHaveBeenCalledTimes(1);
  });

  it("does not observe the sentinel after a failed page fetch", () => {
    const items = Array.from({ length: 20 }, (_, index) =>
      buildItem({ id: String(index), flashId: index })
    );

    render(<FlashGrid items={items} hasNextPage isError fetchNextPage={vi.fn()} onRetry={vi.fn()} />);

    expect(MockIntersectionObserver.instances).toHaveLength(0);
  });

  it("retries the next page, not the whole feed, when a page fetch fails with items shown", () => {
    const fetchNextPage = vi.fn();
    const onRetry = vi.fn();

    render(<FlashGrid items={[buildItem()]} hasNextPage isError fetchNextPage={fetchNextPage} onRetry={onRetry} />);
    fireEvent.click(screen.getByText("RETRY"));

    expect(fetchNextPage).toHaveBeenCalledTimes(1);
    expect(onRetry).not.toHaveBeenCalled();
  });

  it("dims the grid and marks it busy while it shows stale items", () => {
    const { container, rerender } = render(<FlashGrid items={[buildItem()]} isStale />);
    const grid = container.querySelector(".grid");
    expect(grid?.className).toContain("opacity-50");
    expect(grid?.getAttribute("aria-busy")).toBe("true");

    rerender(<FlashGrid items={[buildItem()]} />);
    expect(container.querySelector(".grid")?.className).not.toContain("opacity-50");
  });
});

import { describe, expect, it, vi } from "vitest";

vi.mock("~/components/organism/FeedPage", () => ({ default: () => null }));

describe("home generateMetadata", () => {
  it("does not replace the layout's og:image and og:url", async () => {
    const { generateMetadata } = await import("./page");

    const metadata = await generateMetadata();

    expect(metadata.openGraph).toBeUndefined();
  });
});

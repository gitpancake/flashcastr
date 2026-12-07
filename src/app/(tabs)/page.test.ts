import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("~/components/organism/FeedPage", () => ({ default: () => null }));

describe("home generateMetadata", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("does not replace the layout's og:image and og:url", async () => {
    const { generateMetadata } = await import("./page");

    const metadata = await generateMetadata();

    expect(metadata.openGraph).toBeUndefined();
  });

  it("points the frame at the canonical host when NEXT_PUBLIC_URL is unset", async () => {
    vi.stubEnv("NEXT_PUBLIC_URL", undefined);
    vi.resetModules();
    const { generateMetadata } = await import("./page");

    const metadata = await generateMetadata();
    const frame = JSON.parse(metadata.other?.["fc:frame"] as string);

    expect(frame.imageUrl).toBe("https://flashcastr.app/frame-embed.png");
    expect(frame.button.action).toMatchObject({
      url: "https://flashcastr.app",
      splashImageUrl: "https://flashcastr.app/splash.png",
      iconUrl: "https://flashcastr.app/icon.png",
    });
  });
});

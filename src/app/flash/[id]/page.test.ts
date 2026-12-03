import { beforeEach, describe, expect, it, vi } from "vitest";
import { notFound } from "next/navigation";
import { unifiedFlashesApi } from "~/lib/api.flashcastr.app/globalFlashes";

vi.mock("~/lib/api.flashcastr.app/globalFlashes", () => ({
  unifiedFlashesApi: {
    getUnifiedFlash: vi.fn(),
  },
}));

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  cache: <T>(fn: T) => fn,
}));

vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

beforeEach(() => {
  vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockReset();
});

const baseFlash = {
  flash_id: 42,
  city: "Paris",
  player: "alice",
  img: "img.png",
  ipfs_cid: "cid",
  text: "hi",
  timestamp: 1700000000,
  flash_count: "3",
  farcaster_user: null,
  identification: null,
};

describe("generateMetadata", () => {
  it("includes openGraph/twitter images and fc:frame when image_url is present", async () => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockResolvedValue({
      ...baseFlash,
      image_url: "https://api.flashcastr.app/i/42",
    });
    const { generateMetadata } = await import("./page");

    const metadata = await generateMetadata({ params: Promise.resolve({ id: "42" }) });

    expect(metadata.openGraph?.images).toBeDefined();
    expect(metadata.twitter?.images).toBeDefined();
    expect(metadata.other?.["fc:frame"]).toContain("https://api.flashcastr.app/i/42");
  });

  it("omits openGraph.images, twitter.images, and other when image_url is null", async () => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockResolvedValue({
      ...baseFlash,
      image_url: null,
    });
    const { generateMetadata } = await import("./page");

    const metadata = await generateMetadata({ params: Promise.resolve({ id: "42" }) });

    expect(metadata.openGraph).not.toHaveProperty("images");
    expect(metadata.twitter).not.toHaveProperty("images");
    expect(metadata).not.toHaveProperty("other");
  });
});

describe("generateMetadata with a missing city", () => {
  it.each([null, ""])("never writes null into the description when city is %j", async (city) => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockResolvedValue({
      ...baseFlash,
      city,
      text: "",
      image_url: "https://api.flashcastr.app/i/42",
    } as never);
    const { generateMetadata } = await import("./page");

    const metadata = await generateMetadata({ params: Promise.resolve({ id: "42" }) });

    expect(metadata.description).not.toMatch(/null/);
    expect(metadata.openGraph?.description).not.toMatch(/null/);
  });

  it("never writes null into the title or description when the player is null", async () => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockResolvedValue({
      ...baseFlash,
      player: null,
      image_url: "https://api.flashcastr.app/i/42",
    } as never);
    const { generateMetadata } = await import("./page");

    const metadata = await generateMetadata({ params: Promise.resolve({ id: "42" }) });

    expect(metadata.title).not.toMatch(/null/);
    expect(metadata.description).not.toMatch(/null/);
  });

  it("declares the 512x512 size of the flash image", async () => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockResolvedValue({
      ...baseFlash,
      image_url: "https://api.flashcastr.app/i/42",
    });
    const { generateMetadata } = await import("./page");

    const metadata = await generateMetadata({ params: Promise.resolve({ id: "42" }) });

    expect(metadata.openGraph?.images).toMatchObject([{ width: 512, height: 512 }]);
  });
});

describe("missing and failing flashes", () => {
  it.each(["abc", "1e3", "0x10"])("generateMetadata 404s on id %s without calling the API", async (id) => {
    const { generateMetadata } = await import("./page");

    await expect(generateMetadata({ params: Promise.resolve({ id }) })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(unifiedFlashesApi.getUnifiedFlash).not.toHaveBeenCalled();
  });

  it.each(["abc", "1e3", "0x10"])("page 404s on id %s without calling the API", async (id) => {
    const { default: FlashPage } = await import("./page");

    await expect(FlashPage({ params: Promise.resolve({ id }) })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(unifiedFlashesApi.getUnifiedFlash).not.toHaveBeenCalled();
  });

  it("page 404s when the flash does not exist", async () => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockResolvedValue(null);
    const { default: FlashPage } = await import("./page");

    await expect(FlashPage({ params: Promise.resolve({ id: "999999999999" }) })).rejects.toThrow("NEXT_NOT_FOUND");
    expect(notFound).toHaveBeenCalled();
  });

  it("page rethrows an API failure instead of reporting not found", async () => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockRejectedValue(new Error("ECONNREFUSED"));
    vi.mocked(notFound).mockClear();
    const { default: FlashPage } = await import("./page");

    await expect(FlashPage({ params: Promise.resolve({ id: "42" }) })).rejects.toThrow("ECONNREFUSED");
    expect(notFound).not.toHaveBeenCalled();
  });

  it("generateMetadata on an API failure is not titled Flash Not Found", async () => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockRejectedValue(new Error("ECONNREFUSED"));
    const { generateMetadata } = await import("./page");

    const metadata = await generateMetadata({ params: Promise.resolve({ id: "42" }) });

    expect(metadata.title).not.toMatch(/Not Found/);
  });

  it("generateMetadata 404s when the flash does not exist", async () => {
    vi.mocked(unifiedFlashesApi.getUnifiedFlash).mockResolvedValue(null);
    const { generateMetadata } = await import("./page");

    await expect(generateMetadata({ params: Promise.resolve({ id: "999999999999" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });
});

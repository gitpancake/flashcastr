import { describe, expect, it } from "vitest";

describe("layout metadata", () => {
  it("declares the real frame-embed.png dimensions", async () => {
    const { metadata } = await import("./layout");
    const images = metadata.openGraph?.images as { width: number; height: number }[];

    expect(images[0]).toMatchObject({ width: 1320, height: 881 });
  });
});

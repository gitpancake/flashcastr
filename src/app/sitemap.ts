import type { MetadataRoute } from "next";

const baseUrl = process.env.NEXT_PUBLIC_URL || "https://flashcastr.app";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: baseUrl, changeFrequency: "hourly", priority: 1 }];
}

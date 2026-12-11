import { withSentryConfig } from "@sentry/nextjs/config";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        hostname: "**",
        protocol: "https",
      },
    ],
  },
};

export default withSentryConfig(nextConfig, {
  org: "henry-7d",
  project: "flashcastr",
  authToken: process.env.SENTRY_AUTH_TOKEN,
  silent: !process.env.CI,
});

import * as Sentry from "@sentry/nextjs";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getSession } from "~/auth";
import { withApiGuard } from "./apiGuard";
import { sentryInitOptions } from "./sentryOptions";

vi.mock("~/auth", () => ({
  getSession: vi.fn(),
}));

type SentryTransport = NonNullable<NonNullable<Parameters<typeof Sentry.init>[0]>["transport"]>;
type Envelope = Parameters<ReturnType<SentryTransport>["send"]>[0];

const TEST_DSN = "https://publickey@o1.ingest.sentry.io/1";

function initWithRecordingTransport() {
  const sentEnvelopes: Envelope[] = [];
  Sentry.init({
    ...sentryInitOptions(),
    defaultIntegrations: false,
    transport: () => ({
      send: async (envelope: Envelope) => {
        sentEnvelopes.push(envelope);
        return {};
      },
      flush: async () => true,
    }),
  });
  return sentEnvelopes;
}

async function throwThroughApiGuard() {
  vi.mocked(getSession).mockResolvedValue({ user: { fid: 42 } } as never);
  vi.spyOn(console, "error").mockImplementation(() => {});
  const guarded = withApiGuard(vi.fn().mockRejectedValue(new Error("backend down")));
  const response = await guarded(new NextRequest("https://app.test/api/user", { headers: { host: "app.test" } }));
  await Sentry.flush(1000);
  return response;
}

afterEach(async () => {
  await Sentry.close();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("sentryInitOptions", () => {
  it("sends nothing and throws nothing when the DSN is unset", async () => {
    vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", "");
    const sentEnvelopes = initWithRecordingTransport();

    const response = await throwThroughApiGuard();

    expect(response.status).toBe(500);
    expect(sentEnvelopes).toEqual([]);
  });

  it("sends the route error when the DSN is set", async () => {
    vi.stubEnv("NEXT_PUBLIC_SENTRY_DSN", TEST_DSN);
    const sentEnvelopes = initWithRecordingTransport();

    await throwThroughApiGuard();

    expect(JSON.stringify(sentEnvelopes)).toContain('"route":"/api/user"');
  });

  it("collects no user info and no HTTP bodies", () => {
    expect(sentryInitOptions().dataCollection).toEqual({ userInfo: false, httpBodies: [] });
  });

  it("samples every trace outside production and a tenth in production", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(sentryInitOptions().tracesSampleRate).toBe(1);

    vi.stubEnv("NODE_ENV", "production");
    expect(sentryInitOptions().tracesSampleRate).toBe(0.1);
  });
});

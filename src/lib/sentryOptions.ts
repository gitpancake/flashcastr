const PRODUCTION_TRACES_SAMPLE_RATE = 0.1;

export function sentryInitOptions() {
  const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN || undefined;
  return {
    dsn,
    enabled: dsn !== undefined,
    tracesSampleRate: process.env.NODE_ENV === "production" ? PRODUCTION_TRACES_SAMPLE_RATE : 1,
  };
}

const MAX_TRACKED_ENTRIES = 5000;

export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const windows = new Map<string, { resetAt: number; count: number }>();

  return function consume(key: string): { allowed: boolean; retryAfterSeconds: number } {
    const now = Date.now();
    if (windows.size >= MAX_TRACKED_ENTRIES) {
      for (const [trackedKey, window] of windows) {
        if (window.resetAt <= now) windows.delete(trackedKey);
      }
    }

    const current = windows.get(key);
    const window = current && current.resetAt > now ? current : { resetAt: now + windowMs, count: 0 };
    window.count += 1;
    windows.set(key, window);

    return {
      allowed: window.count <= limit,
      retryAfterSeconds: Math.max(1, Math.ceil((window.resetAt - now) / 1000)),
    };
  };
}

export function createTtlCache<T>({ ttlMs, maxEntries }: { ttlMs: number; maxEntries: number }) {
  const entries = new Map<string, { expiresAt: number; value: T }>();

  return {
    get(key: string): T | undefined {
      const entry = entries.get(key);
      if (!entry) return undefined;
      if (entry.expiresAt <= Date.now()) {
        entries.delete(key);
        return undefined;
      }
      return entry.value;
    },
    set(key: string, value: T) {
      if (entries.size >= maxEntries) {
        const oldestKey = entries.keys().next().value;
        if (oldestKey !== undefined) entries.delete(oldestKey);
      }
      entries.set(key, { expiresAt: Date.now() + ttlMs, value });
    },
  };
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const firstHop = forwardedFor?.split(",")[0]?.trim();
  return firstHop || request.headers.get("x-real-ip") || "unknown";
}

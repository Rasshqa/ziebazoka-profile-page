const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const attemptStore = new Map<string, RateLimitEntry>();

export function checkLoginRateLimit(
  key: string,
  now = Date.now(),
): { allowed: boolean; retryAfterSeconds: number } {
  const entry = attemptStore.get(key);
  if (!entry) {
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (now >= entry.resetAt) {
    attemptStore.delete(key);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (entry.count >= MAX_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordLoginFailure(key: string, now = Date.now()): void {
  const existing = attemptStore.get(key);
  if (!existing || now >= existing.resetAt) {
    attemptStore.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return;
  }

  attemptStore.set(key, {
    count: existing.count + 1,
    resetAt: existing.resetAt,
  });
}

export function clearLoginFailures(key: string): void {
  attemptStore.delete(key);
}

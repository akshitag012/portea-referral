// Simple fixed window rate limiter (SPEC section 5):
// 5 submissions per IP per 10 minutes, 3 per phone per day.
//
// ENGINEERING TODO: this is in memory, so limits reset on deploy and are not shared
// across instances. Swap the store for Redis (or the platform's KV) before scaling out.

type Bucket = { count: number; resetAt: number };
const store = new Map<string, Bucket>();

export function hit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const b = store.get(key);
  if (!b || b.resetAt <= now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (b.count >= limit) return false;
  b.count += 1;
  return true;
}

export const LIMITS = {
  ip: { limit: 5, windowMs: 10 * 60 * 1000 },
  phone: { limit: 3, windowMs: 24 * 60 * 60 * 1000 },
};

// Test hook
export function __resetRateLimits() {
  store.clear();
}

/**
 * Best-effort in-memory rate limiter (per server instance).
 * On serverless platforms each instance has its own memory, so treat this as a first line of defence;
 * add a shared store (e.g. Upstash Redis) if you need strict global limits.
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, max = 5, windowMs = 15 * 60 * 1000, now = Date.now()): { ok: boolean; retryAfter: number } {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k);
  return { ok: true, retryAfter: 0 };
}

export function resetRateLimit(): void {
  hits.clear();
}

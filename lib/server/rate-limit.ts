import { createHash } from 'node:crypto';
import { HttpError } from './http';

export class MemoryRateLimiter {
  private buckets = new Map<string, { count: number; resetAt: number }>();
  constructor(private maxBuckets = 10_000) {}
  check(key: string, limit = 8, now = Date.now()) {
    for (const [id, value] of this.buckets) if (value.resetAt <= now) this.buckets.delete(id);
    const bucket = this.buckets.get(key);
    if (!bucket && this.buckets.size >= this.maxBuckets) throw new HttpError(429, 'rate_limited', 'Too many requests. Try again in a minute.');
    const next = bucket ?? { count: 0, resetAt: now + 60_000 };
    if (next.count >= limit) throw new HttpError(429, 'rate_limited', 'Too many requests. Try again in a minute.');
    next.count++;
    this.buckets.set(key, next);
  }
}
export const limiter = new MemoryRateLimiter();
export function clientBucket(request: Request) {
  // Set only when the deployment edge overwrites this header and rejects direct origin access.
  const header = process.env.TRUSTED_CLIENT_IP_HEADER;
  const address = header ? request.headers.get(header)?.split(',')[0]?.trim().slice(0, 100) : undefined;
  return createHash('sha256').update(address || 'shared-untrusted-origin').digest('hex');
}

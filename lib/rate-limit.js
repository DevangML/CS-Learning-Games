import { kv } from '@vercel/kv';

// Simple KV-based rate limiter: limit requests per windowSec per key
export async function rateLimit(request, bucket, limit = 60, windowSec = 60) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const key = `rl:${bucket}:${ip}`;
    const count = await kv.incr(key);
    if (count === 1) {
      // set expiry only when key is first created
      await kv.expire(key, windowSec);
    }
    return count <= limit;
  } catch {
    // On KV failure, fail-open
    return true;
  }
}

import { NextResponse } from "next/server";
import { logSecurityEvent } from "@/lib/security-log";

interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();
const MAX_BUCKETS = 10_000;

export function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "127.0.0.1";
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const now = Date.now();
  const cutoff = now - windowMs;

  if (buckets.size > MAX_BUCKETS) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.length === 0 || v.timestamps[v.timestamps.length - 1] < cutoff) {
        buckets.delete(k);
      }
    }
  }

  const entry = buckets.get(key) || { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => ts > cutoff);

  if (entry.timestamps.length >= limit) {
    const oldest = entry.timestamps[0] || now;
    const retryAfterSec = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    buckets.set(key, entry);
    return { allowed: false, remaining: 0, retryAfterSec };
  }

  entry.timestamps.push(now);
  buckets.set(key, entry);
  return {
    allowed: true,
    remaining: Math.max(0, limit - entry.timestamps.length),
    retryAfterSec: 0,
  };
}

export function enforceRateLimit(
  req: Request,
  options: {
    scope: string;
    identifier?: string;
    limit: number;
    windowMs: number;
    userId?: string;
  }
): NextResponse | null {
  const ip = getClientIp(req);
  const key = `${options.scope}:${options.identifier || ip}`;
  const result = checkRateLimit(key, options.limit, options.windowMs);

  if (!result.allowed) {
    logSecurityEvent({
      type: "rate_limited",
      ip,
      userId: options.userId,
      path: new URL(req.url).pathname,
      detail: `Rate limit exceeded for scope=${options.scope}`,
    });
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: {
          "Retry-After": String(result.retryAfterSec),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }
  return null;
}

export function resetRateLimitsForTest(): void {
  buckets.clear();
}

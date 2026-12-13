import { eq, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { rateLimits } from "@/db/schema";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

/**
 * Fixed-window rate limiter berbasis Neon PostgreSQL (serverless-safe di Vercel).
 */
export async function checkRateLimit(params: {
  key: string;
  limit: number;
  windowSeconds: number;
}): Promise<RateLimitResult> {
  const db = getDb();
  const now = new Date();

  const existing = await db
    .select()
    .from(rateLimits)
    .where(eq(rateLimits.key, params.key))
    .limit(1);

  if (existing.length === 0) {
    await db
      .insert(rateLimits)
      .values({
        key: params.key,
        count: 1,
        windowStart: now,
      })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: { count: 1, windowStart: now },
      });

    return {
      allowed: true,
      remaining: Math.max(0, params.limit - 1),
      retryAfterSeconds: 0,
    };
  }

  const record = existing[0];
  const elapsedSeconds = (now.getTime() - record.windowStart.getTime()) / 1000;

  if (elapsedSeconds >= params.windowSeconds) {
    await db
      .update(rateLimits)
      .set({ count: 1, windowStart: now })
      .where(eq(rateLimits.key, params.key));

    return {
      allowed: true,
      remaining: Math.max(0, params.limit - 1),
      retryAfterSeconds: 0,
    };
  }

  if (record.count >= params.limit) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil(params.windowSeconds - elapsedSeconds)),
    };
  }

  const updated = await db
    .update(rateLimits)
    .set({ count: sql`${rateLimits.count} + 1` })
    .where(eq(rateLimits.key, params.key))
    .returning({ count: rateLimits.count });

  const newCount = updated[0]?.count ?? record.count + 1;
  return {
    allowed: newCount <= params.limit,
    remaining: Math.max(0, params.limit - newCount),
    retryAfterSeconds:
      newCount <= params.limit
        ? 0
        : Math.max(1, Math.ceil(params.windowSeconds - elapsedSeconds)),
  };
}

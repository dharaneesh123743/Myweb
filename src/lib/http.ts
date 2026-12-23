import { NextResponse } from "next/server";
import { NotSeededError } from "./portfolio";

export function json<T>(data: T, status = 200, headers?: HeadersInit) {
  return NextResponse.json(data, { status, headers });
}

export function apiError(status: number, message: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: { status, message, ...extra } }, { status });
}

/** Maps unexpected errors to a JSON 500 (or 503 when the DB is not seeded). */
export function handleError(err: unknown) {
  if (err instanceof NotSeededError) return apiError(503, err.message);
  console.error("[api]", err);
  return apiError(500, "Internal server error");
}

/** Very small in-memory rate limiter (per process). Good enough for a portfolio. */
const buckets = new Map<string, { count: number; reset: number }>();
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || b.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  b.count += 1;
  return { ok: b.count <= limit, retryAfter: Math.ceil((b.reset - now) / 1000) };
}

export function clientIp(req: Request) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

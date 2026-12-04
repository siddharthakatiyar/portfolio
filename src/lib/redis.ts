import { Redis } from "@upstash/redis";

let client: Redis | null | undefined;

/**
 * Lazy Upstash client. Returns null when the env vars are missing so local
 * dev, previews and builds never crash on a missing database.
 */
export function getRedis(): Redis | null {
  if (client !== undefined) return client;
  const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
  client = url && token ? new Redis({ url, token }) : null;
  return client;
}

/** True only for real production traffic, so previews and dev never touch live counters. */
export function countsTraffic(): boolean {
  return process.env.VERCEL_ENV === "production";
}

const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|lighthouse|curl|wget|python-requests|node-fetch/i;

export function isBot(request: Request): boolean {
  return BOT.test(request.headers.get("user-agent") ?? "");
}

/** Fixed-window limiter keyed by a short hash of the caller's IP. Fails open. */
export async function rateLimit(request: Request, key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return true;
  const ip = (request.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const data = new TextEncoder().encode(`${key}:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  const hash = Array.from(new Uint8Array(digest).slice(0, 8))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const bucket = `rl:${key}:${hash}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;
  try {
    const count = await redis.incr(bucket);
    if (count === 1) await redis.expire(bucket, windowSeconds);
    return count <= limit;
  } catch {
    return true;
  }
}

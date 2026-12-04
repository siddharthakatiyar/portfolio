import { NextResponse } from "next/server";
import { getRenderablePosts } from "@/lib/blog";
import { getRedis } from "@/lib/redis";

export const dynamic = "force-dynamic";

/** Batch read: /api/views?slugs=a,b,c -> { views: { a: 12, b: 3 } }. One Redis MGET for a whole page of cards. */
export async function GET(request: Request) {
  const requested = (new URL(request.url).searchParams.get("slugs") ?? "")
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean)
    .slice(0, 30);
  const known = new Set(getRenderablePosts().map((post) => post.slug));
  const slugs = [...new Set(requested)].filter((slug) => known.has(slug));
  if (slugs.length === 0) return NextResponse.json({ views: {} });

  const redis = getRedis();
  if (!redis) return NextResponse.json({ views: Object.fromEntries(slugs.map((slug) => [slug, 0])) });

  try {
    const counts = await redis.mget<(number | null)[]>(...slugs.map((slug) => `views:${slug}`));
    return NextResponse.json(
      { views: Object.fromEntries(slugs.map((slug, index) => [slug, counts[index] ?? 0])) },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error) {
    console.error("views: batch GET failed", error);
    return NextResponse.json({ error: "Failed to fetch views" }, { status: 500 });
  }
}

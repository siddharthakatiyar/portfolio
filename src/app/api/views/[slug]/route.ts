import { NextResponse } from "next/server";
import { getRenderablePosts } from "@/lib/blog";
import { countsTraffic, getRedis, isBot, rateLimit } from "@/lib/redis";

export const dynamic = "force-dynamic";

/** Only slugs that exist can have a counter, so the key space cannot be inflated. */
function isKnownSlug(slug: string): boolean {
  return getRenderablePosts().some((post) => post.slug === slug);
}

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isKnownSlug(slug)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const redis = getRedis();
  if (!redis) return NextResponse.json({ views: 0, counted: false });

  try {
    // Previews, dev, bots and bursts are read-only: they get the number without changing it.
    const allowed = countsTraffic() && !isBot(request) && (await rateLimit(request, `view:${slug}`, 5, 600));
    const views = allowed ? await redis.incr(`views:${slug}`) : ((await redis.get<number>(`views:${slug}`)) ?? 0);
    return NextResponse.json({ views, counted: allowed }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("views: POST failed", error);
    return NextResponse.json({ error: "Failed to track view" }, { status: 500 });
  }
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isKnownSlug(slug)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const redis = getRedis();
  if (!redis) return NextResponse.json({ views: 0 });

  try {
    const views = (await redis.get<number>(`views:${slug}`)) ?? 0;
    return NextResponse.json(
      { views },
      { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } }
    );
  } catch (error) {
    console.error("views: GET failed", error);
    return NextResponse.json({ error: "Failed to fetch views" }, { status: 500 });
  }
}

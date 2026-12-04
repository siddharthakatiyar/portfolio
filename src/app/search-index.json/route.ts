import { buildSearchIndex } from "@/lib/search-index";

export const dynamic = "force-static";

export function GET() {
  return Response.json(buildSearchIndex(), {
    headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400", "X-Robots-Tag": "noindex" },
  });
}

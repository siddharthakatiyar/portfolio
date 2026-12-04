import { getListedPosts } from "@/lib/blog";
import { buildRss } from "@/lib/feed";
import { absoluteUrl, siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export async function GET() {
  const items = getListedPosts().map((post) => ({
    title: post.meta.title,
    url: absoluteUrl(`/blog/${post.slug}`),
    date: post.meta.pubDate,
    updated: post.meta.updatedAt,
    description: post.meta.description,
    categories: post.meta.tags,
  }));
  return buildRss({
    title: siteConfig.ogTitle,
    description: siteConfig.ogDescription,
    path: "/",
    selfPath: "/rss.xml",
    items,
  });
}

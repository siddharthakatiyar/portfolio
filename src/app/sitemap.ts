import type { MetadataRoute } from "next";
import { getListedPosts, postLastModified } from "@/lib/blog";
import { absoluteUrl, siteConfig } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getListedPosts();
  const latest = posts.reduce<Date | null>((max, post) => {
    const date = postLastModified(post);
    if (!max || date > max) return date;
    return max;
  }, null);
  const staticLastModified = latest ?? new Date("2026-01-01T00:00:00.000Z");

  const routes: MetadataRoute.Sitemap = [
    { url: `${siteConfig.url}/`, lastModified: staticLastModified },
    { url: absoluteUrl("/blog"), lastModified: staticLastModified },
    { url: absoluteUrl("/about"), lastModified: staticLastModified },
  ];

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: postLastModified(post),
  }));

  return [...routes, ...postRoutes];
}

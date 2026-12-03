import { getListedPosts } from "@/lib/blog";
import { absoluteUrl, siteConfig } from "@/lib/site";

export const dynamic = "force-static";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = getListedPosts();

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
  <channel>
    <title>${escapeXml(siteConfig.ogTitle)}</title>
    <link>${escapeXml(absoluteUrl("/"))}</link>
    <description>${escapeXml(siteConfig.ogDescription)}</description>
    <language>en-us</language>
    ${posts
      .map((post) => {
        const link = absoluteUrl(`/blog/${post.slug}`);
        const pubDate = new Date(post.meta.pubDate);
        const published = Number.isNaN(pubDate.getTime()) ? "" : pubDate.toUTCString();
        return `
    <item>
      <title>${escapeXml(post.meta.title)}</title>
      <link>${escapeXml(link)}</link>
      <guid>${escapeXml(link)}</guid>
      <pubDate>${escapeXml(published)}</pubDate>
      <description>${escapeXml(post.meta.description)}</description>
    </item>`;
      })
      .join("")}
  </channel>
</rss>`;

  return new Response(rssFeed, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}

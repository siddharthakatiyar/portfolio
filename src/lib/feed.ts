import { absoluteUrl, siteConfig } from "@/lib/site";

export interface FeedItem {
  title: string;
  url: string;
  date: string;
  updated?: string;
  description: string;
  categories?: string[];
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rfc822(value: string | undefined): string | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toUTCString();
}

/** RSS 2.0 with an Atom self link, per-item categories and a stable lastBuildDate (newest item, not the build clock). */
export function buildRss(input: { title: string; description: string; path: string; selfPath: string; items: FeedItem[] }): Response {
  const newest = input.items
    .map((item) => rfc822(item.updated ?? item.date))
    .filter((value): value is string => value !== null)
    .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())[0];

  const items = input.items
    .map((item) => {
      const published = rfc822(item.date);
      return `
    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(item.url)}</link>
      <guid isPermaLink="true">${escapeXml(item.url)}</guid>${published ? `
      <pubDate>${escapeXml(published)}</pubDate>` : ""}
      <dc:creator>${escapeXml(siteConfig.author.name)}</dc:creator>
      <description>${escapeXml(item.description)}</description>${(item.categories ?? [])
        .map((category) => `
      <category>${escapeXml(category)}</category>`)
        .join("")}
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(input.title)}</title>
    <link>${escapeXml(absoluteUrl(input.path))}</link>
    <description>${escapeXml(input.description)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(absoluteUrl(input.selfPath))}" rel="self" type="application/rss+xml" />${newest ? `
    <lastBuildDate>${escapeXml(newest)}</lastBuildDate>` : ""}${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}

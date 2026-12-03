/**
 * Canonical origin for every public URL.
 * Do not read NEXT_PUBLIC_APP_URL: production sets that variable to the apex
 * host, which 307-redirects to www.
 */
export const siteConfig = {
  url: "https://www.siddhartha.work",
  name: "Siddhartha Katiyar",
  title: "Siddhartha Katiyar | Developer Blog & Engineering Portfolio",
  description:
    "Technical deep-dives on backend infrastructure, database engineering, and security tooling. Sharing lessons from building high-performance systems at Jsmon.",
  ogTitle: "Siddhartha Katiyar | Developer Blog",
  ogDescription:
    "Technical deep-dives on backend infrastructure, database engineering, and security tooling.",
  twitterTitle: "Siddhartha Katiyar | Developer Blog & Portfolio",
  author: {
    name: "Siddhartha Katiyar",
  },
  twitter: "@siddharthakat25",
  locale: "en_US",
  social: {
    github: "https://github.com/siddharthakatiyar",
    x: "https://x.com/siddharthakat25",
    linkedin: "https://www.linkedin.com/in/siddharthakatiyar/",
  },
} as const;

const CANONICAL_HOSTS = new Set(["www.siddhartha.work", "siddhartha.work"]);

/** Absolute URL on the canonical host. `path` may be `/`, a path, or an absolute URL we already normalised. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return normalized === "/" ? siteConfig.url : `${siteConfig.url}${normalized}`;
}

/**
 * Keep a frontmatter canonical URL only when it is already on this site.
 * Apex links are rewritten to www. Anything else falls back to `fallback`.
 */
export function canonicalUrl(raw: string | undefined, fallback: string): string {
  const trimmed = raw?.trim();
  if (!trimmed) return fallback;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return fallback;
  }
  if (url.protocol !== "https:" || !CANONICAL_HOSTS.has(url.hostname.toLowerCase())) {
    return fallback;
  }
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  // Query strings and hashes are dropped: a canonical URL must be the clean page URL.
  return absoluteUrl(pathname);
}

import type { Metadata } from "next";
import { profile } from "@/content";

/**
 * Canonical origin for every public URL.
 * Do not read NEXT_PUBLIC_APP_URL: production sets that variable to the apex
 * host, which 307-redirects to www.
 */
export const siteConfig = {
  url: "https://www.siddhartha.work",
  name: profile.name,
  title: `${profile.name} | Backend & Infrastructure Engineer`,
  description: profile.description,
  ogTitle: `${profile.name} | Backend & Infrastructure Engineer`,
  ogDescription: profile.description,
  twitterTitle: `${profile.name} | Backend & Infrastructure Engineer`,
  author: {
    name: profile.name,
  },
  twitter: profile.twitterHandle,
  locale: "en_US",
  social: profile.social,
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

/** Metadata for a standard page: one canonical, matching Open Graph and Twitter data. */
export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}): Metadata {
  const url = absoluteUrl(input.path);
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url, types: { "application/rss+xml": "/rss.xml" } },
    ...(input.noindex ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      title: `${input.title} | ${siteConfig.name}`,
      description: input.description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${input.title} | ${siteConfig.name}`,
      description: input.description,
      creator: siteConfig.twitter,
    },
  };
}

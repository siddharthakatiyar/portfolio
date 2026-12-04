import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { absoluteUrl, canonicalUrl } from "@/lib/site";
import { projects, topics, topicsForTags, type Topic, type TopicSlug } from "@/content";
import { postFrontmatterSchema } from "@/lib/post-schema";

const contentDir = path.join(process.cwd(), "content/posts");

export type PostStatus = "published" | "archived" | "draft";

export interface PostMeta {
  title: string;
  description: string;
  pubDate: string;
  updatedAt?: string;
  tags: string[];
  status?: PostStatus;
  jsonLd?: unknown;
  readingTime: number;
  coverImage?: string;
  canonicalUrl?: string;
  topics?: TopicSlug[];
  series?: { name: string; order: number };
  featured?: boolean;
  coverCredit?: string;
}

export interface Post {
  slug: string;
  meta: PostMeta;
  content: string;
}

export function getPostSlugs() {
  if (!fs.existsSync(contentDir)) return [];
  return fs.readdirSync(contentDir).filter((file) =>
    !file.startsWith(".") && (file.endsWith(".mdx") || file.endsWith(".md"))
  );
}

function normalizeStatus(status: unknown): PostStatus {
  if (status === "archived" || status === "draft" || status === "published") return status;
  return "published";
}

export function getPostBySlug(slug: string): Post {
  const realSlug = slug.replace(/\.mdx?$/, "");

  let fullPath = path.join(contentDir, `${realSlug}.mdx`);
  if (!fs.existsSync(fullPath)) {
    fullPath = path.join(contentDir, `${realSlug}.md`);
  }

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  const parsed = postFrontmatterSchema.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; ");
    throw new Error(`Invalid frontmatter in content/posts/${realSlug}: ${issues}`);
  }

  const wordCount = content.split(/\s+/g).length;
  const readingTime = Math.ceil(wordCount / 238);

  return {
    slug: realSlug,
    meta: {
      ...data,
      title: data.title ?? "",
      description: data.description ?? "",
      pubDate: data.publishedAt || data.pubDate || data.date || "",
      updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : undefined,
      canonicalUrl: typeof data.canonicalUrl === "string" ? data.canonicalUrl : undefined,
      tags: data.tags || [],
      status: normalizeStatus(data.status),
      topics: parsed.data.topics,
      series: parsed.data.series,
      featured: parsed.data.featured,
      coverCredit: parsed.data.coverCredit,
      readingTime,
    } as PostMeta,
    content,
  };
}

export function publishedTime(post: Post): number {
  const time = new Date(post.meta.pubDate).getTime();
  return Number.isNaN(time) ? 0 : time;
}

export function toIsoString(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return undefined;
  return new Date(time).toISOString();
}

/** updatedAt when present, otherwise the published date. Never the build clock. */
export function postLastModified(post: Post): Date {
  const iso = toIsoString(post.meta.updatedAt) ?? toIsoString(post.meta.pubDate);
  return iso ? new Date(iso) : new Date(0);
}

function byPublishedDesc(a: Post, b: Post): number {
  return publishedTime(b) - publishedTime(a);
}

/** Every post on disk, including drafts and archived posts. */
/** Every post on disk, including drafts and archived ones. Do not call from public pages; use getListedPosts()/getRenderablePosts(). */
function getEveryPost(): Post[] {
  return getPostSlugs()
    .map((slug) => getPostBySlug(slug))
    .sort(byPublishedDesc);
}

/** Published posts: listed, indexed, and included in feeds. */
export function isIndexable(post: Post): boolean {
  return (post.meta.status ?? "published") === "published";
}

export function allowsDraftPreview(): boolean {
  return process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";
}

/**
 * Reachable at /blog/<slug> in this environment.
 * Drafts only on local dev and Vercel preview builds.
 */
export function isReachable(post: Post): boolean {
  const status = post.meta.status ?? "published";
  if (status === "published" || status === "archived") return true;
  if (status === "draft") return allowsDraftPreview();
  return false;
}

export function getListedPosts(): Post[] {
  return getEveryPost().filter(isIndexable);
}

export function getRenderablePosts(): Post[] {
  return getEveryPost().filter(isReachable);
}

export function canonicalPostUrl(post: Post): string {
  return canonicalUrl(post.meta.canonicalUrl, absoluteUrl(`/blog/${post.slug}`));
}

export function getRelatedPosts(currentSlug: string, tags: string[], limit = 2): Post[] {
  const allPosts = getListedPosts().filter((post) => post.slug !== currentSlug);

  const scoredPosts = allPosts.map((post) => {
    let score = 0;
    post.meta.tags?.forEach((tag) => {
      if (tags.includes(tag)) score += 1;
    });
    return { post, score };
  });

  scoredPosts.sort((a, b) => {
    if (a.score !== b.score) return b.score - a.score;
    return publishedTime(b.post) - publishedTime(a.post);
  });

  return scoredPosts.slice(0, limit).map((sp) => sp.post);
}

/** Listed posts in a topic: an explicit `topics` entry or any of the topic's tags. */
export function getPostsForTopic(topic: Topic): Post[] {
  const wanted = new Set(topic.tags);
  return getListedPosts().filter(
    (post) =>
      (post.meta.topics ?? []).includes(topic.slug) ||
      (post.meta.tags ?? []).some((tag) => wanted.has(tag.toLowerCase()))
  );
}

/** A topic page has something to show when it has a listed post or a project. */
export function topicHasContent(topic: Topic): boolean {
  return getPostsForTopic(topic).length > 0 || projects.some((p) => p.topics.includes(topic.slug));
}

/** Topics worth indexing and linking. Empty topics are left out of the sitemap and marked noindex. */
export function getIndexableTopics(): Topic[] {
  return topics.filter(topicHasContent);
}

export function getTopicsForPost(post: Post): Topic[] {
  const inferred = topicsForTags(post.meta.tags ?? []);
  const explicit = topics.filter((topic) => (post.meta.topics ?? []).includes(topic.slug));
  return [...new Map([...explicit, ...inferred].map((topic) => [topic.slug, topic])).values()];
}

/** Listed posts in the same series as `post`, in reading order. Empty when it has no series. */
export function getSeriesPosts(post: Post): Post[] {
  const series = post.meta.series;
  if (!series) return [];
  return getListedPosts()
    .filter((other) => other.meta.series?.name === series.name)
    .sort((a, b) => (a.meta.series?.order ?? 0) - (b.meta.series?.order ?? 0));
}

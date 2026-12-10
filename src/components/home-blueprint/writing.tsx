import Link from "next/link";
import type { Topic } from "@/content";
import type { Post } from "@/lib/blog";
import { Service, SheetLink } from "./primitives";

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
}

/**
 * Sheet 03: writing as an append-only log. Offsets count from the first post,
 * newest at the head. Topics are the routing keys posts are filed under.
 */
export function WritingLog({ posts, total, topics }: { posts: Post[]; total: number; topics: Topic[] }) {
  return (
    <Service
      id="writing"
      index="03"
      address="log/writing"
      title="Writing log"
      lede="Notes on databases, distributed systems and the infrastructure behind AI coding agents. Newest entry at the head."
      aside={
        <div className="flex gap-5">
          <SheetLink href="/blog">All posts</SheetLink>
          <SheetLink href="/rss.xml" external>
            RSS
          </SheetLink>
        </div>
      }
    >
      <ol className="bp-box">
        {posts.map((post, i) => {
          const offset = String(total - 1 - i).padStart(3, "0");
          return (
            <li key={post.slug} className="border-b border-(--bp-line-soft) last:border-b-0">
              <article className="group relative grid gap-x-6 gap-y-2 p-5 md:grid-cols-[5.5rem_minmax(0,1fr)_9rem] md:p-6 transition-colors hover:bg-(--bp-wash)">
                <p className="bp-mono flex items-center gap-2 text-xs text-(--bp-ink-3) md:flex-col md:items-start md:gap-1">
                  <span>
                    <span className="sr-only">Entry </span>#{offset}
                  </span>
                  {i === 0 ? (
                    <span className="border border-(--bp-redline) px-1 text-[0.625rem] uppercase tracking-wider text-(--bp-redline)">
                      head
                    </span>
                  ) : null}
                </p>
                <div className="min-w-0">
                  <h3 className="bp-display text-xl md:text-2xl font-semibold leading-snug">
                    <Link
                      href={`/blog/${post.slug}`}
                      className="after:absolute after:inset-0 group-hover:text-(--bp-redline) transition-colors"
                    >
                      {post.meta.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-(--bp-ink-2) line-clamp-2">{post.meta.description}</p>
                  <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1" aria-label="Tags">
                    {post.meta.tags.slice(0, 4).map((tag) => (
                      <li key={tag} className="bp-mono text-xs text-(--bp-ink-3)">
                        #{tag}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="bp-mono text-xs text-(--bp-ink-3) md:text-right">
                  <time dateTime={post.meta.pubDate}>{formatDate(post.meta.pubDate)}</time>
                  <span className="md:block"> · {post.meta.readingTime} min read</span>
                </p>
              </article>
            </li>
          );
        })}
      </ol>

      <nav aria-labelledby="routing-heading" className="mt-8">
        <h3 id="routing-heading" className="bp-label mb-3">
          Routing keys · topics
        </h3>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {topics.map((topic) => (
            <li key={topic.slug}>
              <Link
                href={`/topics/${topic.slug}`}
                className="block h-full border border-dashed border-(--bp-line) p-4 transition-colors hover:border-solid hover:border-(--bp-redline)"
              >
                <span className="bp-mono block text-xs text-(--bp-ink-3)">topic.{topic.slug}</span>
                <span className="bp-display mt-1 block text-lg font-semibold leading-tight">{topic.name}</span>
                <span className="mt-1 block text-sm leading-snug text-(--bp-ink-2)">{topic.short}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Service>
  );
}

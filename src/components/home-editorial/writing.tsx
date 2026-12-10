import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Post } from "@/lib/blog";
import s from "./editorial.module.css";
import { formatDate, headingId, isoDate, Section, TextLink } from "./primitives";

function sectionHeadings(content: string): string[] {
  return [...content.matchAll(/^## (.+)$/gm)]
    .map((match) => match[1].trim())
    .filter((heading) => heading.toLowerCase() !== "tl;dr");
}

function Dateline({ post }: { post: Post }) {
  return (
    <p className={cn(s.mono, "text-[0.8125rem] text-(--ed-ink-2)")}>
      <time dateTime={isoDate(post.meta.pubDate)}>{formatDate(post.meta.pubDate)}</time>
      <span aria-hidden="true"> / </span>
      {post.meta.readingTime} min read
    </p>
  );
}

/** Writing gets the lead: the newest essay set like a feature, with its contents in the margin. */
export function Writing({ posts }: { posts: Post[] }) {
  const [lead, ...rest] = posts;
  if (!lead) return null;
  const contents = sectionHeadings(lead.content);
  const href = `/blog/${lead.slug}`;

  return (
    <Section
      id="writing"
      title="Writing"
      note="Long-form essays on databases, distributed systems and AI-agent infrastructure."
      more={{ href: "/blog", label: "All essays" }}
    >
      <article aria-labelledby="lead-essay" className="grid grid-cols-1 gap-x-8 gap-y-8 lg:grid-cols-9">
        <div className="lg:col-span-6">
          <Dateline post={lead} />
          <h3
            id="lead-essay"
            className={cn(
              s.serif,
              "mt-3 text-[clamp(2rem,1.3rem+2.6vw,3.25rem)] leading-[1.04] font-medium tracking-[-0.025em] text-balance"
            )}
          >
            <Link href={href} className={s.titleLink}>
              {lead.meta.title}
            </Link>
          </h3>
          <p className={cn(s.serif, "mt-5 max-w-[46ch] text-[1.25rem] leading-normal text-(--ed-ink-2) italic")}>
            {lead.meta.description}
          </p>
          <p className="mt-6 text-base">
            <TextLink href={href} className="font-medium">
              Read the essay
            </TextLink>
          </p>
        </div>

        {contents.length > 0 && (
          <nav aria-label={`Contents of “${lead.meta.title}”`} className="lg:col-span-3">
            <p className="border-b border-(--ed-rule) pb-2 text-[0.8125rem] font-medium text-(--ed-ink-2)">
              In this essay
            </p>
            <ol className="text-[0.9375rem] leading-snug">
              {contents.map((heading, index) => (
                <li key={heading} className="grid grid-cols-[1.75rem_1fr] border-b border-(--ed-rule) py-2.5">
                  <span className={cn(s.mono, "text-[0.8125rem] leading-[1.6] text-(--ed-ink-2)")} aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Link href={`${href}#${headingId(heading)}`} className={s.titleLink}>
                    {heading}
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
      </article>

      {rest.length > 0 && (
        <ul className="mt-14 grid grid-cols-1 border-t border-(--ed-rule) sm:grid-cols-2 md:mt-20">
          {rest.map((post, index) => (
            <li
              key={post.slug}
              className={cn(
                "pt-6 pb-2",
                index > 0 && "mt-6 border-t border-(--ed-rule) sm:mt-0 sm:border-t-0 sm:border-l sm:pl-8",
                index === 0 && "sm:pr-8"
              )}
            >
              <article aria-labelledby={`essay-${post.slug}`}>
                <Dateline post={post} />
                <h3
                  id={`essay-${post.slug}`}
                  className={cn(s.serif, "mt-3 text-[1.625rem] leading-[1.12] font-medium tracking-[-0.015em] text-balance")}
                >
                  <Link href={`/blog/${post.slug}`} className={s.titleLink}>
                    {post.meta.title}
                  </Link>
                </h3>
                <p className="mt-3 max-w-[52ch] text-base leading-relaxed text-(--ed-ink-2)">{post.meta.description}</p>
              </article>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

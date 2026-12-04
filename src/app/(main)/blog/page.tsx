import { Metadata } from "next";
import { getListedPosts, getIndexableTopics } from "@/lib/blog";
import { BlogCard } from "@/components/blog-card";
import Link from "next/link";
import { absoluteUrl, siteConfig } from "@/lib/site";

const writingDescription = "Writing about software engineering, security, and learning.";

export const metadata: Metadata = {
  title: "Writing",
  description: writingDescription,
  alternates: {
    canonical: absoluteUrl("/blog"),
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
  openGraph: {
    title: `Writing | ${siteConfig.name}`,
    description: writingDescription,
    url: absoluteUrl("/blog"),
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `Writing | ${siteConfig.name}`,
    description: writingDescription,
    creator: siteConfig.twitter,
  },
};

export default function BlogPage() {
  const posts = getListedPosts();
  const topics = getIndexableTopics();

  return (
    <div className="container mx-auto max-w-screen-2xl px-4 md:px-8 py-16 md:py-24">
      <div className="max-w-3xl mb-12">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">
          Writing
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed">
          Technical deep-dives and thoughts on building systems.
        </p>
      </div>

      <div className="flex flex-col gap-10">
        {topics.length > 0 && (
          <nav
            aria-label="Browse by topic"
            className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-4 border-b border-border/50"
          >
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground shrink-0 mr-1">
              Topics:
            </span>
            {topics.map((topic) => (
              <Link
                key={topic.slug}
                href={`/topics/${topic.slug}`}
                className="text-xs font-medium rounded-md border border-border/60 bg-secondary px-2.5 py-1 text-secondary-foreground hover:bg-primary hover:text-primary-foreground transition-colors"
              >
                {topic.name}
              </Link>
            ))}
          </nav>
        )}

        <section aria-label="All posts">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {posts.map((post) => (
              <BlogCard
                key={post.slug}
                title={post.meta.title}
                description={post.meta.description}
                pubDate={post.meta.pubDate}
                slug={post.slug}
                tags={post.meta.tags}
                readingTime={post.meta.readingTime}
                coverImage={post.meta.coverImage}
                headingLevel={2}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

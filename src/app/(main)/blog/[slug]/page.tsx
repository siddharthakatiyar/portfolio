import { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MDXRemote, type MDXRemoteProps } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import {
  canonicalPostUrl,
  getPostBySlug,
  getRelatedPosts,
  getSeriesPosts,
  getTopicsForPost,
  getRenderablePosts,
  isIndexable,
  isReachable,
  toIsoString,
  type Post,
} from "@/lib/blog";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { blogPostingNode, breadcrumbNode } from "@/lib/jsonld";
import { profile } from "@/content";
import { TableOfContents } from "@/components/table-of-contents";
import { BlogCard } from "@/components/blog-card";
import { ReadingProgress } from "@/components/reading-progress";
import { Comments } from "@/components/comments";
import { Newsletter } from "@/components/newsletter";
import { SeriesNav } from "@/components/series-nav";
import { Badge } from "@/components/ui/badge";
import { MDXCodeBlock } from "@/components/mdx-code-block";
import { ViewCounter } from "@/components/view-counter";
import Link from "next/link";
import { Icons } from "@/components/icons";
import { mdxComponents } from "../../../../../mdx-components";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export async function generateStaticParams() {
  return getRenderablePosts().map((post) => ({ slug: post.slug }));
}

function loadPost(slug: string): Post | null {
  try {
    return getPostBySlug(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = loadPost(slug);
  if (!post || !isReachable(post)) {
    return {
      title: "Post Not Found",
      robots: { index: false, follow: false },
    };
  }

  const canonical = canonicalPostUrl(post);
  const publishedTime = toIsoString(post.meta.pubDate);
  const modifiedTime = toIsoString(post.meta.updatedAt);

  return {
    title: post.meta.title,
    description: post.meta.description,
    alternates: {
      canonical,
      types: {
        "application/rss+xml": "/rss.xml",
      },
    },
    robots: isIndexable(post)
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title: post.meta.title,
      description: post.meta.description,
      url: canonical,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "article",
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
      authors: [siteConfig.author.name],
    },
    twitter: {
      card: "summary_large_image",
      title: post.meta.title,
      description: post.meta.description,
      creator: siteConfig.twitter,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = loadPost(slug);
  if (!post || !isReachable(post)) notFound();

  const formattedDate = new Date(post.meta.pubDate).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const options: MDXRemoteProps["options"] = {
    mdxOptions: {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        rehypeSlug,
        [rehypePrettyCode, { theme: "dracula", keepBackground: true }],
      ],
    },
  };

  const relatedPosts = getRelatedPosts(post.slug, post.meta.tags, 2);
  const seriesPosts = getSeriesPosts(post);

  const canonical = canonicalPostUrl(post);
  const postTopics = getTopicsForPost(post);
  const articleJsonLd = [
    blogPostingNode({
      url: canonical,
      title: post.meta.title,
      description: post.meta.description,
      datePublished: toIsoString(post.meta.pubDate),
      dateModified: toIsoString(post.meta.updatedAt) ?? toIsoString(post.meta.pubDate),
      image: post.meta.coverImage ? absoluteUrl(post.meta.coverImage) : undefined,
      keywords: post.meta.tags,
    }),
    breadcrumbNode([
      { name: "Home", path: "/" },
      { name: "Writing", path: "/blog" },
      { name: post.meta.title, path: `/blog/${post.slug}` },
    ]),
  ];

  return (
    <>
      <JsonLd data={articleJsonLd} />
      <ReadingProgress />
      <article className="container mx-auto px-4 py-10 md:py-16">
        <div className="glass-panel rounded-3xl p-6 md:p-10 max-w-[1200px] mx-auto">
          <div className="max-w-[850px] mx-auto mb-12">
          <Link 
            href="/blog" 
            className="text-xs text-muted-foreground hover:text-primary mb-6 inline-flex items-center gap-2 group transition-colors"
          >
            <Icons.chevronLeft className="h-3 w-3" />
            Back to posts
          </Link>
          
          {post.meta.coverImage && (
            <div className="w-full relative aspect-[2/1] rounded-2xl overflow-hidden mb-10 border border-border/50 shadow-md">
              <Image
                src={post.meta.coverImage}
                alt={post.meta.title}
                fill
                sizes="(min-width: 1024px) 850px, 100vw"
                className="object-cover"
                priority
              />
            </div>
          )}
          {post.meta.coverImage && post.meta.coverCredit && (
            <p className="-mt-7 mb-8 text-[11px] text-muted-foreground">{post.meta.coverCredit}</p>
          )}

          <header className="mt-4">
            <div className="flex items-center flex-wrap gap-x-3 gap-y-2 text-[11px] uppercase tracking-wider font-semibold text-muted-foreground mb-4">
              <time dateTime={post.meta.pubDate}>{formattedDate}</time>
              <span>•</span>
              <span>{post.meta.readingTime} min read</span>
              <span>•</span>
              <ViewCounter slug={slug} trackView={true} />
            </div>
            
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-6 text-balance leading-tight">
              {post.meta.title}
            </h1>
            
            <p className="text-base md:text-lg text-muted-foreground mb-8 leading-relaxed">
              {post.meta.description}
            </p>
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 pt-6 border-t border-border/50">
              <div className="flex items-center space-x-3">
                <Image
                  src="/profile.jpeg"
                  alt="Siddhartha Katiyar"
                  width={32}
                  height={32}
                  className="rounded-full border border-border object-cover"
                />
                <div>
                  <p className="font-semibold text-xs text-foreground/90">Siddhartha Katiyar</p>
                  <p className="text-[11px] text-muted-foreground">{profile.title}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-1.5">
                {post.meta.tags.slice(0, 5).map((tag) => (
                  <Badge key={tag} variant="secondary" className="font-medium text-[11px] uppercase tracking-widest px-1.5 py-0">
                    {tag}
                  </Badge>
                ))}
                {post.meta.tags.length > 5 && (
                  <span className="text-[11px] text-muted-foreground self-center uppercase tracking-widest">
                    +{post.meta.tags.length - 5}
                  </span>
                )}
              </div>
            </div>
          </header>
        </div>

        <div className="max-w-screen-xl mx-auto relative flex flex-col lg:flex-row lg:items-start lg:justify-center gap-12">
          <div className="w-full lg:w-auto max-w-[850px]">
            
            <MDXCodeBlock />

            <div className="lg:hidden">
              <TableOfContents collapsible />
            </div>

            {seriesPosts.length > 1 && <SeriesNav current={post.slug} name={post.meta.series!.name} posts={seriesPosts} />}

            <div className="prose prose-neutral dark:prose-invert max-w-none prose-base md:prose-lg">
              <MDXRemote
                source={post.content}
                options={options}
                components={mdxComponents}
              />
            </div>
            
            <aside aria-labelledby="post-subscribe-heading" className="mt-16 rounded-xl border border-border/50 bg-muted/20 p-6">
              <h3 id="post-subscribe-heading" className="text-lg font-bold mb-1">
                Enjoyed this? Get the next one by email.
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                New posts on backend systems, infrastructure and AI agent tooling. No spam.
              </p>
              <Newsletter source={`post:${post.slug}`} />
            </aside>

            <div className="mt-10 pt-10 border-t border-border/50">
              <div className="flex flex-col md:flex-row items-center gap-6 bg-muted/20 p-6 rounded-xl border border-border/50">
                <Image
                  src="/profile.jpeg"
                  alt="Siddhartha Katiyar"
                  width={64}
                  height={64}
                  className="rounded-full border border-border shadow-sm"
                />
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-lg font-bold mb-1">Written by Siddhartha Katiyar</h3>
                  <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                    {profile.tagline}
                  </p>
                  {postTopics.length > 0 && (
                    <p className="text-xs text-muted-foreground mb-3">
                      Topics:{" "}
                      {postTopics.map((topic, index) => (
                        <span key={topic.slug}>
                          {index > 0 && ", "}
                          <Link href={`/topics/${topic.slug}`} className="font-medium text-primary hover:underline">
                            {topic.name}
                          </Link>
                        </span>
                      ))}
                    </p>
                  )}
                  <div className="flex justify-center md:justify-start gap-4">
                    <Link href={profile.social.x} className="text-xs font-medium hover:text-primary transition-colors">Follow on X</Link>
                    <Link href="/about" className="text-xs font-medium hover:text-primary transition-colors">More about me</Link>
                  </div>
                </div>
              </div>
            </div>

            {relatedPosts.length > 0 && (
              <div className="mt-16 pt-10 border-t border-border/50">
                <h3 className="text-2xl font-bold mb-8">More from the blog</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {relatedPosts.map((rp) => (
                    <BlogCard
                      key={rp.slug}
                      title={rp.meta.title}
                      description={rp.meta.description}
                      pubDate={rp.meta.pubDate}
                      slug={rp.slug}
                      tags={rp.meta.tags}
                      readingTime={rp.meta.readingTime}
                      coverImage={rp.meta.coverImage}
                      headingLevel={4}
                    />
                  ))}
                </div>
              </div>
            )}
            
            <div className="mt-12">
              <Comments />
            </div>
          </div>

          <aside className="hidden lg:block lg:absolute lg:left-[calc(50%+425px+2rem)] w-[240px] shrink-0">
            <div className="sticky top-24 space-y-8">
              <TableOfContents />
            </div>
          </aside>
        </div>
        </div>
      </article>
    </>
  );
}

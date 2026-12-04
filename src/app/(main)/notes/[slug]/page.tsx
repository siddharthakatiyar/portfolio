import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { MdxBody } from "@/components/mdx-body";
import { blogPostingNode, breadcrumbNode } from "@/lib/jsonld";
import { getNote, getNotes } from "@/lib/notes";
import { absoluteUrl, siteConfig } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getNotes().map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return { title: "Note Not Found", robots: { index: false, follow: false } };
  const url = absoluteUrl(`/notes/${note.slug}`);
  return {
    title: note.title,
    description: note.description,
    alternates: { canonical: url, types: { "application/rss+xml": "/notes/rss.xml" } },
    openGraph: {
      title: note.title,
      description: note.description,
      url,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: "article",
      publishedTime: note.date,
      authors: [siteConfig.author.name],
    },
    twitter: { card: "summary_large_image", title: note.title, description: note.description, creator: siteConfig.twitter },
  };
}

export default async function NotePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();
  const url = absoluteUrl(`/notes/${note.slug}`);

  return (
    <article className="container mx-auto max-w-3xl px-4 md:px-8 py-16 md:py-24">
      <JsonLd
        data={[
          blogPostingNode({
            url,
            title: note.title,
            description: note.description,
            datePublished: note.date,
            dateModified: note.date,
            keywords: note.tags,
          }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Notes", path: "/notes" },
            { name: note.title, path: `/notes/${note.slug}` },
          ]),
        ]}
      />
      <Link href="/notes" className="text-xs text-muted-foreground hover:text-primary">
        ← All notes
      </Link>
      <header className="mt-6 mb-8">
        <time className="font-mono text-xs text-muted-foreground" dateTime={note.date}>
          {note.date.slice(0, 10)}
        </time>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight mt-2">{note.title}</h1>
      </header>
      <MdxBody source={note.content} />
    </article>
  );
}

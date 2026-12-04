import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbNode, collectionPageNode } from "@/lib/jsonld";
import { getNotes } from "@/lib/notes";
import { pageMetadata } from "@/lib/site";

const description = "Short notes and things I learned: smaller than a post, written as I go.";

export const metadata = {
  ...pageMetadata({ title: "Notes", description, path: "/notes" }),
};
metadata.alternates = { ...metadata.alternates, types: { "application/rss+xml": "/notes/rss.xml" } };

export default function NotesPage() {
  const notes = getNotes();
  // The section stays dark until there is a first note.
  if (notes.length === 0) notFound();

  return (
    <div className="container mx-auto max-w-3xl px-4 md:px-8 py-16 md:py-24">
      <JsonLd
        data={[
          collectionPageNode({ path: "/notes", name: "Notes", description }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Notes", path: "/notes" },
          ]),
        ]}
      />
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Notes</h1>
      <p className="text-base text-muted-foreground leading-relaxed mb-10">
        {description}{" "}
        <a href="/notes/rss.xml" className="text-primary hover:underline">
          RSS
        </a>
      </p>
      <ul className="divide-y divide-border/50">
        {notes.map((note) => (
          <li key={note.slug} className="py-5">
            <time className="font-mono text-xs text-muted-foreground" dateTime={note.date}>
              {note.date.slice(0, 10)}
            </time>
            <h2 className="text-lg font-semibold mt-1">
              <Link href={`/notes/${note.slug}`} className="hover:text-primary transition-colors">
                {note.title}
              </Link>
            </h2>
            <p className="text-sm text-muted-foreground mt-1">{note.description}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

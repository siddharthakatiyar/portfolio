import { buildRss } from "@/lib/feed";
import { getNotes } from "@/lib/notes";
import { absoluteUrl, siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export async function GET() {
  const items = getNotes().map((note) => ({
    title: note.title,
    url: absoluteUrl(`/notes/${note.slug}`),
    date: note.date,
    description: note.description,
    categories: note.tags,
  }));
  return buildRss({
    title: `Notes | ${siteConfig.name}`,
    description: "Short notes and things I learned.",
    path: "/notes",
    selfPath: "/notes/rss.xml",
    items,
  });
}

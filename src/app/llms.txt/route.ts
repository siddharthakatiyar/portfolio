import { getListedPosts } from "@/lib/blog";
import { getNotes } from "@/lib/notes";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { experience, now, profile, projects, topics } from "@/content";

export const dynamic = "force-static";

/** Plain-text map of the site for LLM crawlers (llmstxt.org). Generated from the same content as the pages. */
export async function GET() {
  const current = experience[0];
  const lines: string[] = [
    `# ${siteConfig.name}`,
    "",
    `> ${profile.description}`,
    "",
    `${profile.name} is a ${profile.title} at ${current.company}. This site collects writing, projects and notes on backend systems, infrastructure and AI agent tooling.`,
    "",
    "## Projects",
    ...projects.map((p) => `- [${p.name}](${absoluteUrl(`/projects/${p.slug}`)}): ${p.summary}`),
    "",
    "## Writing",
    ...getListedPosts().map((post) => `- [${post.meta.title}](${absoluteUrl(`/blog/${post.slug}`)}): ${post.meta.description}`),
    "",
    "## Topics",
    ...topics.map((t) => `- [${t.name}](${absoluteUrl(`/topics/${t.slug}`)}): ${t.short}`),
  ];

  const notes = getNotes();
  if (notes.length > 0) {
    lines.push("", "## Notes", ...notes.map((n) => `- [${n.title}](${absoluteUrl(`/notes/${n.slug}`)}): ${n.description}`));
  }

  lines.push(
    "",
    "## About",
    `- [About](${absoluteUrl("/about")}): background, experience and contact`,
    ...(now.items.length > 0 ? [`- [Now](${absoluteUrl("/now")}): what I'm working on currently`] : []),
    `- [RSS feed](${absoluteUrl("/rss.xml")})`,
    `- [Source code](${profile.siteRepo})`,
    ""
  );

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" },
  });
}

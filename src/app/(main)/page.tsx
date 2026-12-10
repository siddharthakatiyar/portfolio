import { JsonLd } from "@/components/json-ld";
import styles from "@/components/home-blend-deck/deck.module.css";
import { deckDisplay } from "@/components/home-blend-deck/fonts";
import { DeckRail } from "@/components/home-blend-deck/deck-rail";
import {
  ContactChapter,
  HelloChapter,
  OpenSourceChapter,
  WorkChapter,
  WritingChapter,
} from "@/components/home-blend-deck/sections";
import { getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { experience, profile, projects } from "@/content";

/**
 * The homepage is a deck of five snapped, full-screen chapters. Work and Writing are sequences:
 * on wide screens they pin and move sideways one card per snapped screen.
 */
export default async function Home() {
  const posts = getListedPosts()
    .slice(0, 4)
    .map((post) => ({
      slug: post.slug,
      title: post.meta.title,
      description: post.meta.description,
      pubDate: post.meta.pubDate,
      readingTime: post.meta.readingTime,
    }));
  const projectsWithStats = await Promise.all(
    projects.map(async (project) => ({ project, stats: await getProjectStats(project) }))
  );

  return (
    <div data-scroll-snap data-deck className={`${styles.root} ${deckDisplay.variable}`}>
      <JsonLd data={siteGraph()} />
      <HelloChapter profile={profile} />
      <WorkChapter experience={experience} profile={profile} />
      <OpenSourceChapter projects={projectsWithStats} />
      <WritingChapter posts={posts} />
      <ContactChapter profile={profile} />
      <DeckRail />
    </div>
  );
}

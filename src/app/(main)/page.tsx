import { JsonLd } from "@/components/json-ld";
import { statementDisplay, statementMono } from "@/components/home-blend-statement/fonts";
import "@/components/home-blend-statement/statement.css";
import { StatementHero } from "@/components/home-blend-statement/statement-hero";
import { ChapterTrack } from "@/components/home-blend-statement/chapter-track";
import {
  CHAPTERS,
  ContactChapter,
  OpenSourceChapter,
  WorkChapter,
  WritingChapter,
} from "@/components/home-blend-statement/chapters";
import { getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { experience, now, profile, projects } from "@/content";

export default async function Home() {
  const posts = getListedPosts()
    .slice(0, 3)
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
  const nowItems = [...now.items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  const panels = [
    <WorkChapter key="work" experience={experience} profile={profile} />,
    <OpenSourceChapter key="open-source" projectsWithStats={projectsWithStats} />,
    <WritingChapter key="writing" posts={posts} nowItems={nowItems} />,
    <ContactChapter key="contact" profile={profile} />,
  ];

  return (
    <div data-scroll-snap className={`st-home ${statementDisplay.variable} ${statementMono.variable}`}>
      <JsonLd data={siteGraph()} />

      {/* Screen 1: the statement, with ContextOS at work beside it */}
      <StatementHero profile={profile} experience={experience} />

      {/* Screens 2–5: four chapters, pinned and moving sideways on wide screens */}
      <ChapterTrack labels={CHAPTERS}>
        {CHAPTERS.map((chapter, i) => (
          <section
            key={chapter.id}
            id={chapter.id}
            data-chapter-index={i}
            aria-labelledby={`${chapter.id}-heading`}
            className="st-chapter"
          >
            <div className="st-wrap st-chapter-grid">{panels[i]}</div>
          </section>
        ))}
      </ChapterTrack>
    </div>
  );
}

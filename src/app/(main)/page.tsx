import { JsonLd } from "@/components/json-ld";
import { graphDisplay, graphMono } from "@/components/home-blend-graph/fonts";
import "@/components/home-blend-graph/graph.css";
import { GraphHero } from "@/components/home-blend-graph/graph-hero";
import { ChapterTraversal } from "@/components/home-blend-graph/chapter-traversal";
import { getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { experience, now, profile, projects } from "@/content";

export default async function Home() {
  const latestPosts = getListedPosts()
    .slice(0, 3)
    .map((post) => ({
      slug: post.slug,
      title: post.meta.title,
      description: post.meta.description,
      pubDate: post.meta.pubDate,
      readingTime: post.meta.readingTime,
      tags: post.meta.tags,
    }));

  const projectsWithStats = await Promise.all(
    projects.map(async (project) => ({
      project,
      stats: await getProjectStats(project),
    }))
  );

  const nowItems = [...now.items]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  return (
    <div
      data-scroll-snap
      className={`lg-home ${graphDisplay.variable} ${graphMono.variable}`}
    >
      <JsonLd data={siteGraph()} />

      {/* Screen 1: Monumental expressive type + quiet ContextOS retrieval graph */}
      <GraphHero
        name={profile.name}
        title={profile.title}
        employerName={profile.employer.name}
        employerUrl={profile.employer.url}
        location={profile.location}
        subheading={profile.heroSubheading}
      />

      {/* Screens 2–5: Snapped sideways chapters linked by the living graph traversal */}
      <ChapterTraversal
        experience={experience}
        projectsWithStats={projectsWithStats}
        posts={latestPosts}
        nowItems={nowItems}
        profile={profile}
      />
    </div>
  );
}

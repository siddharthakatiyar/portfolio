import { JsonLd } from "@/components/json-ld";
import { kineticDisplay, kineticMono } from "@/components/home-kinetic/fonts";
import "@/components/home-kinetic/kinetic.css";
import { KineticHero } from "@/components/home-kinetic/kinetic-hero";
import { TopicsSpecimen } from "@/components/home-kinetic/topics-specimen";
import { ChapterSequence } from "@/components/home-kinetic/chapter-sequence";
import { getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { experience, now, profile, projects, topics } from "@/content";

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
    <div className={`kinetic-home ${kineticDisplay.variable} ${kineticMono.variable}`}>
      <JsonLd data={siteGraph()} />

      {/* Act I: Type-as-hero with scroll-linked variable weight/width re-setting */}
      <KineticHero
        name={profile.name}
        title={profile.title}
        employerName={profile.employer.name}
        employerUrl={profile.employer.url}
        location={profile.location}
        subheading={profile.heroSubheading}
      />

      {/* Act II: Focus areas typographic specimen */}
      <TopicsSpecimen bioLead={profile.bio[0]} topics={topics} />

      {/* Act III: Sticky horizontal 4-chapter sequence (static vertical on mobile / reduced motion) */}
      <ChapterSequence
        experience={experience}
        projectsWithStats={projectsWithStats}
        posts={latestPosts}
        nowItems={nowItems}
        profile={profile}
      />
    </div>
  );
}

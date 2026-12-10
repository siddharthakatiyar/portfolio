import { JsonLd } from "@/components/json-ld";
import { buildCommands } from "@/components/home-terminal/commands";
import { Session } from "@/components/home-terminal/session";
import { getIndexableTopics, getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { experience, now, projects } from "@/content";

export default async function Home() {
  const posts = getListedPosts().map((post) => ({
    slug: post.slug,
    title: post.meta.title,
    description: post.meta.description,
    date: post.meta.pubDate.slice(0, 10),
    readingTime: post.meta.readingTime,
  }));
  // Featured projects first; everything else stays in content order.
  const ordered = [...projects].sort((a, b) => Number(b.featured) - Number(a.featured));
  const withStats = await Promise.all(
    ordered.map(async (project) => ({ project, stats: await getProjectStats(project) }))
  );
  const topics = getIndexableTopics();
  const nowItems = [...now.items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <>
      <JsonLd data={siteGraph()} />
      <Session
        posts={posts.slice(0, 5)}
        projects={withStats}
        experience={experience}
        topics={topics}
        now={nowItems}
        commands={buildCommands({ posts, projects, topics })}
      />
    </>
  );
}

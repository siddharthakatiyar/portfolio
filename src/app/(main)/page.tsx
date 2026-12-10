import { JsonLd } from "@/components/json-ld";
import { edMono, edSerif } from "@/components/home-editorial/fonts";
import s from "@/components/home-editorial/editorial.module.css";
import { TitlePage } from "@/components/home-editorial/title-page";
import { Writing } from "@/components/home-editorial/writing";
import { Feature } from "@/components/home-editorial/feature";
import { Colophon, NowNotes, Record, Subjects } from "@/components/home-editorial/back-matter";
import { getIndexableTopics, getListedPosts, getPostsForTopic } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { getFeaturedProjects, getTopic, now, projects } from "@/content";
import { cn } from "@/lib/utils";

export default async function Home() {
  const posts = getListedPosts();
  const latestPosts = posts.slice(0, 3);
  const feature = getFeaturedProjects()[0];
  const stats = feature ? await getProjectStats(feature) : null;

  // Essays that share a topic with the featured project, newest first.
  const relatedSlugs = new Set(
    (feature?.topics ?? [])
      .map((slug) => getTopic(slug))
      .flatMap((topic) => (topic ? getPostsForTopic(topic) : []))
      .map((post) => post.slug)
  );
  const related = posts.filter((post) => relatedSlugs.has(post.slug));
  const others = projects.filter((project) => project.slug !== feature?.slug);

  return (
    <div className={cn(s.root, edSerif.variable, edMono.variable)}>
      <JsonLd data={siteGraph()} />
      <TitlePage latestPostHref={latestPosts[0] ? `/blog/${latestPosts[0].slug}` : undefined} />
      <div className="space-y-24 md:space-y-36">
        <Writing posts={latestPosts} />
        {feature && stats && <Feature project={feature} stats={stats} related={related} others={others} />}
        <Record />
        <Subjects topics={getIndexableTopics()} />
        <NowNotes now={now} />
        <Colophon />
      </div>
    </div>
  );
}

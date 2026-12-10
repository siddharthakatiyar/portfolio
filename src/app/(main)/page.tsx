import { JsonLd } from "@/components/json-ld";
import { Workbench } from "@/components/home-brutalist/workbench";
import { getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { getFeaturedProjects } from "@/content";

export default async function Home() {
  const latestPosts = getListedPosts().slice(0, 3);
  const featured = getFeaturedProjects()[0];
  if (!featured) {
    throw new Error("Homepage expects a featured project.");
  }
  const stats = await getProjectStats(featured);

  return (
    <>
      <JsonLd data={siteGraph()} />
      <Workbench
        posts={latestPosts.map((post) => ({
          slug: post.slug,
          title: post.meta.title,
          description: post.meta.description,
          pubDate: post.meta.pubDate,
          readingTime: post.meta.readingTime,
        }))}
        project={featured}
        stats={stats}
      />
    </>
  );
}

import { JsonLd } from "@/components/json-ld";
import { ResumeHome } from "@/components/home-resume/resume-home";
import { getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { getFeaturedProjects } from "@/content";

export default async function Home() {
  const posts = getListedPosts().slice(0, 3);
  const [project] = getFeaturedProjects();
  const stats = project ? await getProjectStats(project) : null;

  return (
    <>
      <JsonLd data={siteGraph()} />
      <ResumeHome posts={posts} project={project} stats={stats} />
    </>
  );
}

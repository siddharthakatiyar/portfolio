import { JsonLd } from "@/components/json-ld";
import { SwissHome } from "@/components/home-swiss";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { getFeaturedProjects, projects } from "@/content";

export default async function Home() {
  const featured = getFeaturedProjects()[0] ?? projects[0];
  const stats = await getProjectStats(featured);

  return (
    <>
      <JsonLd data={siteGraph()} />
      <SwissHome stats={stats} />
    </>
  );
}

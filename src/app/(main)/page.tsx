import { JsonLd } from "@/components/json-ld";
import { homeMono, homeSans } from "@/components/home-premium/fonts";
import { PremiumHero } from "@/components/home-premium/hero";
import { PremiumWork } from "@/components/home-premium/work";
import { PremiumWriting } from "@/components/home-premium/writing";
import { PremiumBackground } from "@/components/home-premium/background";
import { PremiumContact } from "@/components/home-premium/contact";
import styles from "@/components/home-premium/home.module.css";
import { getIndexableTopics, getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { experience, getFeaturedProjects, profile, projects } from "@/content";

export default async function Home() {
  const latestPosts = getListedPosts().slice(0, 3);
  const featured = getFeaturedProjects();
  const featuredWithStats = await Promise.all(
    featured.map(async (project) => ({ project, stats: await getProjectStats(project) }))
  );
  const others = projects.filter((project) => !project.featured);
  const current = experience[0];

  return (
    <div className={`${styles.root} ${homeSans.variable} ${homeMono.variable}`}>
      <JsonLd data={siteGraph()} />
      <PremiumHero />
      <PremiumWork featured={featuredWithStats} others={others} role={current} />
      <PremiumWriting posts={latestPosts} topics={getIndexableTopics()} intro={profile.tagline} />
      <PremiumBackground roles={experience} profile={profile} />
      <PremiumContact profile={profile} />
    </div>
  );
}

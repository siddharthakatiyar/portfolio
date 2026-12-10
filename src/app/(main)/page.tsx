import { JsonLd } from "@/components/json-ld";
import { BlueprintHero } from "@/components/home-blueprint/hero";
import { ExperiencePipeline } from "@/components/home-blueprint/experience";
import { IoPorts } from "@/components/home-blueprint/io";
import { OverviewDiagram, OverviewList, type OverviewNode } from "@/components/home-blueprint/overview";
import { bpDisplay, bpMono } from "@/components/home-blueprint/primitives";
import { ProjectStore } from "@/components/home-blueprint/projects";
import { BillOfMaterials, Readouts } from "@/components/home-blueprint/readouts";
import { WritingLog } from "@/components/home-blueprint/writing";
import "@/components/home-blueprint/blueprint.css";
import { getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { experience, getFeaturedProjects, now, profile, projects, topics } from "@/content";

export default async function Home() {
  const posts = getListedPosts();
  const latestPosts = posts.slice(0, 3);
  const primary = getFeaturedProjects()[0] ?? projects[0];
  const others = projects.filter((p) => p.slug !== primary.slug);
  const stats = primary.githubRepo ? await getProjectStats(primary) : null;
  const nowItems = [...now.items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  const current = experience[0];
  const firstJob = experience[experience.length - 1];
  const ratings = profile.honors.filter((h) => /rating/i.test(h.description));

  const nodes: Record<OverviewNode["key"], OverviewNode> = {
    experience: {
      key: "experience",
      address: "svc/experience",
      title: "Experience",
      meta: `${experience.length} stages · since ${firstJob.period.split("–")[0].trim().split(" ").pop()}`,
      detail: `live: ${current.company}, ${current.period.split("–")[0].trim()} →`,
    },
    projects: {
      key: "projects",
      address: "store/projects",
      title: "Projects",
      meta: `${projects.length} repos · ${primary.name}`,
      detail: primary.tagline.toLowerCase(),
    },
    writing: {
      key: "writing",
      address: "log/writing",
      title: "Writing",
      meta: `${posts.length} entries · ${topics.length} topics`,
      detail: latestPosts[0] ? `head: ${truncate(latestPosts[0].meta.title, 40)}` : "no entries yet",
    },
    readouts: {
      key: "readouts",
      address: "metrics/honors",
      title: "Readouts",
      meta: `${profile.honors.length} gauges`,
      detail: ratings.map((h) => h.title.split(" ")[0]).join(" · "),
    },
    stack: {
      key: "stack",
      address: "deps/stack",
      title: "Stack",
      meta: profile.skills.languages.slice(0, 3).join(" · "),
      detail: profile.skills.infrastructure.slice(0, 3).join(" · "),
    },
    io: {
      key: "io",
      address: "io/contact",
      title: "I/O",
      meta: "newsletter · email · rss",
      detail: "subscribe, or open a port",
    },
  };

  return (
    <div data-blueprint className={`bp ${bpDisplay.variable} ${bpMono.variable}`}>
      <JsonLd data={siteGraph()} />

      <div className="container mx-auto max-w-screen-xl px-4 md:px-8 pb-24">
        <BlueprintHero />

        {/* Sheet 00 continued: the general-arrangement drawing, which doubles as the page index. */}
        <nav aria-label="Sections on this page" className="mt-14 md:mt-20">
          <div className="mb-4 flex items-center justify-between gap-4">
            <p className="bp-label">Fig. 0 · system overview</p>
            <p className="bp-label hidden lg:block">Hover or tab through a service to inspect it</p>
          </div>
          <div className="hidden lg:block">
            <OverviewDiagram core={{ name: profile.name, role: profile.title, employer: current.company }} nodes={nodes} />
          </div>
          <div className="lg:hidden">
            <OverviewList nodes={nodes} />
          </div>
        </nav>

        <div className="bp-spine mt-20 space-y-24 md:space-y-32">
          <ExperiencePipeline />
          <ProjectStore primary={primary} stats={stats} others={others} />
          <WritingLog posts={latestPosts} total={posts.length} topics={topics} />

          {nowItems.length > 0 ? (
            <section aria-labelledby="now-heading" className="relative pl-9 md:pl-12">
              <span className="bp-port" aria-hidden="true" />
              <h2 id="now-heading" className="bp-display text-2xl font-semibold">
                Now
              </h2>
              <ul className="mt-4 space-y-2">
                {nowItems.map((item) => (
                  <li key={`${item.date}-${item.text}`} className="flex gap-4 text-(--bp-ink-2)">
                    <time className="bp-mono shrink-0 pt-0.5 text-sm" dateTime={item.date}>
                      {item.date}
                    </time>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <Readouts />
          <BillOfMaterials />
          <IoPorts />
        </div>
      </div>
    </div>
  );
}

function truncate(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

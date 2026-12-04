import { JsonLd } from "@/components/json-ld";
import { ProjectCard } from "@/components/project-card";
import { getOssContributions, getProjectStats } from "@/lib/integrations";
import { breadcrumbNode, collectionPageNode } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";
import { profile, projects } from "@/content";

const description =
  "Open-source projects by Siddhartha Katiyar: ContextOS, a knowledge graph for coding agents, and ThrottleX, an experimental distributed rate limiter.";

export const metadata = pageMetadata({ title: "Projects", description, path: "/projects" });

export default async function ProjectsPage() {
  const withStats = await Promise.all(
    projects.map(async (project) => ({ project, stats: await getProjectStats(project) }))
  );

  const username = new URL(profile.social.github).pathname.replace(/^\/|\/$/g, "");
  const contributions = await getOssContributions(username);

  return (
    <div className="container mx-auto max-w-screen-2xl px-4 md:px-8 py-16 md:py-24">
      <JsonLd
        data={[
          collectionPageNode({ path: "/projects", name: "Projects", description }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects" },
          ]),
        ]}
      />
      <div className="max-w-3xl mb-12">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Projects</h1>
        <p className="text-base text-muted-foreground leading-relaxed">
          Tools I build in the open. Each one has a short case study: the problem, the approach and
          the design decisions, plus its current status.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-6 max-w-5xl">
        {withStats.map(({ project, stats }) => (
          <ProjectCard key={project.slug} project={project} stats={stats} highlight={project.featured} headingLevel={2} />
        ))}
      </div>

      {contributions.length > 0 && (
        <section aria-labelledby="contributions-heading" className="max-w-5xl mt-16">
          <h2 id="contributions-heading" className="text-2xl font-bold tracking-tight mb-2">
            Open-source contributions
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Merged pull requests to other people&apos;s projects, pulled live from GitHub.
          </p>
          <ul className="divide-y divide-border/50">
            {contributions.map((c) => (
              <li key={c.url} className="py-3 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                <time className="font-mono text-xs text-muted-foreground shrink-0" dateTime={c.mergedAt}>
                  {c.mergedAt.slice(0, 10)}
                </time>
                <a href={c.url} target="_blank" rel="noreferrer" className="hover:text-primary transition-colors">
                  <span className="font-medium">{c.title}</span>
                  <span className="text-muted-foreground"> · {c.repo}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

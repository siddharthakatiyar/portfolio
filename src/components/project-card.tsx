import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/content";
import type { ProjectStats } from "@/lib/integrations";
import { ProjectStatsRow } from "@/components/project-stats";

const statusLabel: Record<Project["status"], string> = {
  active: "Active",
  experimental: "Experimental",
  archived: "Archived",
};

export function ProjectLinks({ project }: { project: Project }) {
  const links = [
    { label: "GitHub", href: project.links.repo },
    project.links.docs ? { label: "Docs", href: project.links.docs } : null,
    project.links.npm ? { label: "npm", href: project.links.npm } : null,
  ].filter((link): link is { label: string; href: string } => link !== null);

  return (
    <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-medium text-primary hover:underline"
        >
          {link.label}
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}

export function ProjectCard({
  project,
  stats,
  highlight = false,
  headingLevel = 3,
}: {
  project: Project;
  stats: ProjectStats;
  highlight?: boolean;
  /** 2 under a page <h1> (/projects), 3 under a section <h2> (homepage). */
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div className="relative group">
      {highlight && (
        <div className="absolute -inset-0.5 bg-linear-to-r from-primary to-primary-foreground opacity-20 blur group-hover:opacity-40 transition duration-1000 group-hover:duration-200 rounded-2xl" />
      )}
      <div
        className={`relative p-6 md:p-8 rounded-2xl backdrop-blur-sm transition-all border ${
          highlight
            ? "border-primary/20 bg-card/80 hover:bg-card hover:border-primary/50"
            : "border-border/50 bg-card/50 hover:bg-card hover:border-border"
        }`}
      >
        <div className="flex items-start justify-between gap-4 mb-3">
          <Heading className="text-2xl font-bold flex flex-wrap items-center gap-3">
            <Link
              href={`/projects/${project.slug}`}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:underline"
            >
              {project.name}
            </Link>
            <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary border border-primary/20">
              {statusLabel[project.status]}
            </span>
          </Heading>
          <ArrowUpRight
            className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors shrink-0 mt-1"
            aria-hidden="true"
          />
        </div>
        <p className="text-foreground/90 font-medium mb-2">{project.tagline}</p>
        <p className="text-muted-foreground max-w-3xl leading-relaxed mb-5">{project.summary}</p>
        <div className="mb-5">
          <ProjectStatsRow stats={stats} />
        </div>
        <ul className="flex gap-2 flex-wrap mb-6" aria-label="Technologies">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="text-xs font-medium bg-primary/10 border border-primary/20 text-primary px-2.5 py-1 rounded-md"
            >
              {tech}
            </li>
          ))}
        </ul>
        <div className="relative z-10">
          <ProjectLinks project={project} />
        </div>
      </div>
    </div>
  );
}

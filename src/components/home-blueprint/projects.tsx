import Link from "next/link";
import type { Project } from "@/content";
import type { ProjectStats } from "@/lib/integrations";
import { Balloon, Service, SheetLink } from "./primitives";

/** ContextOS dataflow, as described in its case study: repository in, ranked context out over MCP. */
const contextosFlow = [
  { label: "Repository", note: "files on disk" },
  { label: "AST symbols", note: "functions, classes, docs" },
  { label: "SQLite FTS5 + graph", note: "local index", store: true },
  { label: "Hybrid rank + expand", note: "RRF, graph expansion" },
  { label: "MCP (stdio)", note: "any MCP client" },
  { label: "Coding agent", note: "top-K bodies + stubs" },
];

function Readout({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-l border-(--bp-line) pl-3">
      <dt className="bp-label">{label}</dt>
      <dd className="bp-mono mt-0.5 text-lg font-medium">{value}</dd>
    </div>
  );
}

function ProjectLinks({ project }: { project: Project }) {
  const links = [
    { href: `/projects/${project.slug}`, label: "Case study", internal: true },
    project.links.repo ? { href: project.links.repo, label: "Source" } : null,
    project.links.docs ? { href: project.links.docs, label: "Docs" } : null,
    project.links.npm ? { href: project.links.npm, label: "npm" } : null,
  ].filter((l): l is NonNullable<typeof l> => l !== null);

  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1">
      {links.map((link) => (
        <li key={link.label}>
          {"internal" in link ? (
            <Link href={link.href} className="bp-label bp-link text-(--bp-ink)! hover:text-(--bp-redline)! inline-flex py-2">
              {link.label} <span aria-hidden="true">&nbsp;→</span>
            </Link>
          ) : (
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="bp-label bp-link text-(--bp-ink)! hover:text-(--bp-redline)! inline-flex py-2"
            >
              {link.label} <span aria-hidden="true">&nbsp;↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * Sheet 02: the project store. The active project is drawn solid with its
 * dataflow; paused work is drawn in hidden (dashed) line, per drafting convention.
 */
export function ProjectStore({
  primary,
  stats,
  others,
}: {
  primary: Project;
  stats: ProjectStats | null;
  others: Project[];
}) {
  const live = [
    stats?.npm?.version ? { label: "npm", value: `v${stats.npm.version}` } : null,
    stats?.repo ? { label: "Stars", value: stats.repo.stars.toLocaleString("en-US") } : null,
    { label: "License", value: primary.license ?? "—" },
    { label: "Language", value: primary.language },
  ].filter((r): r is NonNullable<typeof r> => r !== null);

  return (
    <Service
      id="projects"
      index="02"
      address="store/projects"
      title="Project store"
      lede="What I build in the open. Solid lines are active; dashed lines are paused."
      aside={<SheetLink href="/projects">All projects</SheetLink>}
    >
      <article aria-labelledby={`project-${primary.slug}`} className="bp-box bp-crop grid gap-8 p-5 md:p-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div>
          <p className="bp-label flex items-center gap-2">
            <span className="inline-block size-2 rounded-full bg-(--bp-redline)" aria-hidden="true" />
            {primary.status} · {primary.tagline}
          </p>
          <h3 id={`project-${primary.slug}`} className="bp-display mt-3 text-4xl md:text-5xl font-semibold tracking-[-0.015em]">
            {primary.name}
          </h3>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-(--bp-ink-2)">{primary.summary}</p>

          <ol className="mt-8 space-y-4" aria-label={`${primary.name} highlights`}>
            {primary.highlights.map((line, i) => (
              <li key={line} className="flex gap-3 leading-relaxed">
                <Balloon n={i + 1} />
                <span>{line}</span>
              </li>
            ))}
          </ol>

          <dl className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {live.map((r) => (
              <Readout key={r.label} {...r} />
            ))}
          </dl>

          <div className="mt-6 border-t border-(--bp-line-soft) pt-2">
            <ProjectLinks project={primary} />
          </div>
        </div>

        {/* Dataflow callout: a vertical pipe of labelled stages. */}
        <figure className="lg:border-l lg:border-(--bp-line-soft) lg:pl-8">
          <figcaption className="bp-label mb-4">Fig. 2.1 · request path</figcaption>
          <ol className="relative">
            {contextosFlow.map((step, i) => (
              <li key={step.label} className="relative pb-5 pl-8 last:pb-0">
                {i < contextosFlow.length - 1 ? (
                  <span className="absolute left-[11px] top-6 bottom-0 border-l border-(--bp-line)" aria-hidden="true" />
                ) : null}
                <span
                  className={`absolute left-0 top-0.5 grid size-6 place-items-center border bp-mono text-[0.625rem] ${
                    step.store
                      ? "rounded-full border-(--bp-redline) text-(--bp-redline)"
                      : "border-(--bp-ink) bg-(--bp-paper-raised)"
                  }`}
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                <span className="bp-mono block text-sm font-medium">{step.label}</span>
                <span className="bp-mono block text-xs text-(--bp-ink-3)">{step.note}</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex flex-wrap gap-1.5" aria-label="Stack">
            {primary.stack.map((s) => (
              <span key={s} className="bp-mono border border-(--bp-line-soft) px-1.5 py-0.5 text-[0.6875rem] text-(--bp-ink-2)">
                {s}
              </span>
            ))}
          </div>
        </figure>
      </article>

      {others.length > 0 ? (
        <ul className="mt-6 grid gap-6 md:grid-cols-2">
          {others.map((project) => (
            <li key={project.slug}>
              <article aria-labelledby={`project-${project.slug}`} className="bp-box bp-box--hidden p-5">
                <p className="bp-label">
                  {project.status}
                  {project.statusNote ? ` · ${project.statusNote}` : ""}
                </p>
                <h3 id={`project-${project.slug}`} className="bp-display mt-2 text-2xl font-semibold">
                  {project.name}
                </h3>
                <p className="mt-1 text-sm text-(--bp-ink-2)">{project.tagline}</p>
                <p className="mt-3 text-sm leading-relaxed text-(--bp-ink-2)">{project.summary}</p>
                <div className="mt-3">
                  <ProjectLinks project={project} />
                </div>
              </article>
            </li>
          ))}
        </ul>
      ) : null}
    </Service>
  );
}

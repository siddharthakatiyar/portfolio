import Link from "next/link";
import { cn } from "@/lib/utils";
import type { Project } from "@/content/schema";
import type { ProjectStats } from "@/lib/integrations";
import type { Post } from "@/lib/blog";
import s from "./editorial.module.css";
import { Section, TextLink } from "./primitives";

/** How a ContextOS query is answered, in the order it happens (from the project write-up). */
const QUERY_PATH = [
  { step: "Index", text: "Parse the repository into AST symbols, docs and the relationships between them." },
  { step: "Store", text: "Keep chunks local, in SQLite with FTS5 and optional embeddings." },
  { step: "Rank", text: "Keyword search with symbol and filename boosts, fused by reciprocal rank fusion." },
  { step: "Expand", text: "Follow the relationship graph to pull in dependencies." },
  { step: "Compile", text: "Top-K full bodies and cheap path:line stubs, under a token budget." },
  { step: "Serve", text: "Over MCP on stdio, to any MCP-capable agent." },
];

function Particulars({ project, stats }: { project: Project; stats: ProjectStats }) {
  const rows: Array<[string, string]> = [
    ["Status", project.status === "active" ? "Active" : project.status],
    ["License", project.license ?? "—"],
    ["Language", project.language],
  ];
  if (stats.npm?.version) rows.push(["Latest", `v${stats.npm.version}`]);
  if (stats.repo) rows.push(["Stars", stats.repo.stars.toLocaleString("en-GB")]);

  return (
    <dl className="text-[0.9375rem]">
      {rows.map(([term, value]) => (
        <div key={term} className="grid grid-cols-[6.5rem_1fr] border-b border-(--ed-rule) py-2">
          <dt className="text-(--ed-ink-2)">{term}</dt>
          <dd className={s.mono}>{value}</dd>
        </div>
      ))}
      <div className="grid grid-cols-[6.5rem_1fr] border-b border-(--ed-rule) py-2">
        <dt className="text-(--ed-ink-2)">Stack</dt>
        <dd>{project.stack.join(", ")}</dd>
      </div>
    </dl>
  );
}

/** ContextOS, given a feature spread: name, standfirst, a figure of its query path, particulars. */
export function Feature({
  project,
  stats,
  related,
  others,
}: {
  project: Project;
  stats: ProjectStats;
  related: Post[];
  others: Project[];
}) {
  return (
    <Section
      id="open-source"
      title="Open source"
      note="Tools I build in the open, and what building them teaches."
      more={{ href: "/projects", label: "All projects" }}
    >
      <article aria-labelledby="feature-title">
        <div className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-9">
          <div className="lg:col-span-6">
            <h3
              id="feature-title"
              className={cn(s.serif, "text-[clamp(3rem,1.8rem+4.4vw,5.5rem)] leading-[0.95] font-medium tracking-[-0.03em]")}
            >
              <Link href={`/projects/${project.slug}`} className={s.titleLink}>
                {project.name}
              </Link>
            </h3>
            <p className={cn(s.serif, "mt-4 text-[1.5rem] leading-snug italic md:text-[1.75rem]")}>{project.tagline}</p>
          </div>
          <p className="max-w-[60ch] self-end text-[1.0625rem] leading-relaxed text-(--ed-ink-2) lg:col-span-3">
            {project.summary}
          </p>
        </div>

        {/* Figure: the query path */}
        <figure className="mt-12 md:mt-16">
          <ol className="relative grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6">
            <span
              aria-hidden="true"
              className={cn("absolute top-[0.3125rem] right-0 left-0 hidden h-px bg-(--ed-accent) lg:block", s.drawOnView)}
            />
            {QUERY_PATH.map(({ step, text }, index) => (
              <li
                key={step}
                className="relative border-t border-(--ed-rule) py-4 sm:pr-6 lg:border-t-0 lg:pt-0 lg:pr-5"
              >
                <span
                  aria-hidden="true"
                  className="relative hidden size-[0.6875rem] rounded-full border border-(--ed-accent) bg-(--background) lg:block"
                />
                <p className="flex items-baseline gap-2 lg:mt-4">
                  <span className={cn(s.mono, "text-[0.8125rem] text-(--ed-accent)")}>{index + 1}</span>
                  <span className={cn(s.serif, "text-[1.25rem] font-medium")}>{step}</span>
                </p>
                <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-(--ed-ink-2)">{text}</p>
              </li>
            ))}
          </ol>
          <figcaption className="mt-4 border-t border-(--ed-rule) pt-3 text-[0.875rem] text-(--ed-ink-2) lg:mt-6">
            <span className="font-medium text-(--ed-ink)">Fig. 1</span> How ContextOS answers an agent&rsquo;s question.
            Local-first: nothing leaves the machine.
          </figcaption>
        </figure>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 md:mt-16 lg:grid-cols-9">
          <div className="lg:col-span-5">
            <h4 className={cn(s.serif, "text-[1.25rem] font-medium")}>What it does differently</h4>
            <ul className="mt-3 border-t border-(--ed-rule)">
              {project.highlights.map((highlight) => (
                <li key={highlight} className="border-b border-(--ed-rule) py-3 text-base leading-relaxed">
                  {highlight}
                </li>
              ))}
            </ul>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base">
              <TextLink href={`/projects/${project.slug}`} className="font-medium">
                Read the case study
              </TextLink>
              {project.links.repo && (
                <TextLink href={project.links.repo} external>
                  Source
                </TextLink>
              )}
              {project.links.docs && (
                <TextLink href={project.links.docs} external>
                  Docs
                </TextLink>
              )}
              {project.links.npm && (
                <TextLink href={project.links.npm} external>
                  npm
                </TextLink>
              )}
            </p>
          </div>

          <div className="lg:col-span-4">
            <h4 className={cn(s.serif, "text-[1.25rem] font-medium")}>Particulars</h4>
            <div className="mt-3 border-t border-(--ed-rule)">
              <Particulars project={project} stats={stats} />
            </div>

            {related.length > 0 && (
              <>
                <h4 className={cn(s.serif, "mt-8 text-[1.25rem] font-medium")}>See also</h4>
                <ul className="mt-3 space-y-2 text-[0.9375rem] leading-snug">
                  {related.map((post) => (
                    <li key={post.slug}>
                      <TextLink href={`/blog/${post.slug}`}>{post.meta.title}</TextLink>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {others.length > 0 && (
          <ul className="mt-12 border-t border-(--ed-rule) pt-4 text-[0.9375rem] leading-relaxed text-(--ed-ink-2) md:mt-16">
            {others.map((other) => (
              <li key={other.slug}>
                <span className="text-(--ed-ink)">Also on the bench: </span>
                <TextLink href={`/projects/${other.slug}`}>{other.name}</TextLink> &mdash; {other.tagline}.{" "}
                {other.statusNote}
              </li>
            ))}
          </ul>
        )}
      </article>
    </Section>
  );
}

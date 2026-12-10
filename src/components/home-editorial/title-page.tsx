import { cn } from "@/lib/utils";
import { experience, profile, projects } from "@/content";
import s from "./editorial.module.css";
import { shell, TextLink } from "./primitives";

/**
 * The title page: the thesis set large, the author's byline, a standfirst whose
 * claims are footnoted into the margin.
 */
export function TitlePage({ latestPostHref }: { latestPostHref?: string }) {
  const jsmon = experience[0];
  const contextos = projects.find((project) => project.slug === "contextos");

  return (
    <section aria-labelledby="title-heading" className="pt-10 pb-16 md:pt-20 md:pb-28">
      <div className={shell}>
        <h1
          id="title-heading"
          className={cn(
            s.serif,
            "max-w-[21ch] text-[clamp(2.6rem,1.1rem+5.4vw,6rem)] leading-[0.98] font-medium tracking-[-0.03em] text-balance"
          )}
        >
          {profile.heroHeading}
        </h1>

        <div aria-hidden="true" className={cn("mt-10 h-px bg-(--ed-rule-strong) md:mt-14", s.drawRule)} />

        <div className="grid grid-cols-1 gap-x-8 gap-y-10 pt-6 md:grid-cols-12 md:pt-8">
          {/* Byline */}
          <div className="md:col-span-3">
            <p className={cn(s.serif, "text-[1.375rem] leading-tight font-medium")}>{profile.name}</p>
            <p className="mt-1 text-[0.9375rem] leading-relaxed text-(--ed-ink-2)">
              {profile.title}, {profile.employer.name}
              <br />
              {profile.location}
            </p>
            <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1 text-[0.9375rem]">
              <li>
                <TextLink href={profile.social.github} external>
                  GitHub
                </TextLink>
              </li>
              <li>
                <TextLink href={profile.social.linkedin} external>
                  LinkedIn
                </TextLink>
              </li>
              <li>
                <TextLink href={profile.social.x} external>
                  X
                </TextLink>
              </li>
              <li>
                <TextLink href={profile.resumePath}>Résumé (PDF)</TextLink>
              </li>
            </ul>
          </div>

          {/* Standfirst */}
          <div className="md:col-span-6 lg:col-span-5">
            <p className={cn(s.serif, "text-[1.375rem] leading-[1.45] md:text-[1.5rem]")}>
              I build reliable backends at {profile.employer.name}
              <a href="#note-jsmon" id="ref-jsmon" className={s.noteRef} aria-label="Note 1">
                1
              </a>{" "}
              and open-source tools like ContextOS
              <a href="#note-contextos" id="ref-contextos" className={s.noteRef} aria-label="Note 2">
                2
              </a>
              , a knowledge graph for coding agents. I write about databases, distributed systems and the plumbing
              behind AI coding agents.
            </p>
            <p className="mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-3 text-base">
              {latestPostHref && (
                <TextLink href={latestPostHref} className="font-medium">
                  Read the latest essay
                </TextLink>
              )}
              <TextLink href="/about">About me</TextLink>
            </p>
          </div>

          {/* Marginal notes */}
          <ol
            aria-label="Notes"
            className="space-y-5 border-t border-(--ed-rule) pt-5 text-[0.875rem] leading-relaxed text-(--ed-ink-2) md:col-span-3 md:border-t-0 md:pt-1 lg:col-span-3 lg:col-start-10"
          >
            <li id="note-jsmon" className={cn(s.note, "grid grid-cols-[1.25rem_1fr]")}>
              <span className={cn(s.mono, "text-(--ed-accent)")} aria-hidden="true">
                1
              </span>
              <span>
                <span className="text-(--ed-ink)">{profile.employer.name}, since {jsmon.period.split(" – ")[0]}.</span>{" "}
                Queue-driven distributed services, a PostgreSQL data layer and high-throughput ingestion pipelines. Led
                the MongoDB-to-PostgreSQL migration across 20+ services.
              </span>
            </li>
            {contextos && (
              <li id="note-contextos" className={cn(s.note, "grid grid-cols-[1.25rem_1fr]")}>
                <span className={cn(s.mono, "text-(--ed-accent)")} aria-hidden="true">
                  2
                </span>
                <span>
                  <span className="text-(--ed-ink)">ContextOS, {contextos.license}-licensed.</span> {contextos.summary}
                </span>
              </li>
            )}
          </ol>
        </div>
      </div>
    </section>
  );
}

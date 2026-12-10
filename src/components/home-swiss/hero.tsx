import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";
import { profile } from "@/content";
import type { ProjectStats } from "@/lib/integrations";
import { cn } from "@/lib/utils";
import { current, proof, ratings, revision, startLabel, tenure } from "./data";
import { ExternalLink, frame, grid } from "./primitives";

interface Instrument {
  label: string;
  figure: string;
  unit: string;
  note: string;
  href?: string;
  accent?: boolean;
}

function instruments(stats: ProjectStats): Instrument[] {
  const items: Instrument[] = proof().map((item, i) => ({ ...item, accent: i === 0 }));

  const cf = ratings().find((r) => r.platform === "Codeforces");
  if (cf?.rating) {
    items.push({
      label: cf.platform,
      figure: String(cf.rating),
      unit: cf.ratingLabel.toLowerCase(),
      note: [cf.title, cf.note].filter(Boolean).join(" · "),
      href: "#record",
    });
  }

  const stars = stats.repo?.stars;
  const version = stats.npm?.version;
  items.push({
    label: "ContextOS",
    figure: stars != null ? stars.toLocaleString("en-US") : version ? `v${version}` : "—",
    unit: stars != null ? "GitHub stars" : version ? "on npm" : "",
    note: stars != null || version ? "Live from GitHub and npm, hourly" : "Live stats unavailable right now",
    href: "#projects",
  });

  return items;
}

export function SwissHero({ stats }: { stats: ProjectStats }) {
  const rev = revision();
  const since = startLabel(current.period);
  const held = tenure(current.period);
  const cells = instruments(stats);
  const school = profile.education[0];

  const spec: { term: string; detail: React.ReactNode }[] = [
    { term: "Role", detail: profile.title },
    {
      term: "Employer",
      detail: current.url ? <ExternalLink href={current.url}>{current.company}</ExternalLink> : current.company,
    },
    {
      term: "Tenure",
      detail: (
        <>
          Since {since}
          {held && <span className="text-(--sw-muted)"> · {held}</span>}
        </>
      ),
    },
    { term: "Focus", detail: profile.interests.slice(0, 3).join(", ") },
    { term: "Stack", detail: current.skills.slice(0, 5).join(", ") },
    { term: "Building", detail: <Link href="/projects/contextos" className="underline decoration-(--sw-rule) underline-offset-4 hover:decoration-(--sw-accent)">ContextOS</Link> },
    ...(school ? [{ term: "Education", detail: `${school.degree}, ${school.period.replace(/\s/g, "")}` }] : []),
    { term: "Based in", detail: profile.location },
  ];

  return (
    <section aria-labelledby="sheet-title" className="pb-14 md:pb-20">
      {/* Masthead: what this sheet is and when it last changed. */}
      <div className="border-b border-(--sw-rule)">
        <div className={cn(frame, "flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-2.5")}>
          <p className="sw-label">
            <span className="text-foreground">{profile.name}</span>
            <span aria-hidden="true"> · </span>
            Data sheet
          </p>
          <p className="sw-label flex items-center gap-2">
            <span aria-hidden="true" className="sw-dot inline-block size-1.5 rounded-full bg-(--sw-accent)" />
            <span>
              Active at {current.company}
              {rev && (
                <>
                  <span aria-hidden="true"> · </span>
                  Rev. <time dateTime={rev}>{rev}</time>
                </>
              )}
            </span>
          </p>
        </div>
      </div>

      <div className={cn(frame, grid, "gap-y-10 pt-10 pb-10 md:pt-14 md:pb-12")}>
        <div className="col-span-4 md:col-span-7 lg:col-span-8">
          <p className="text-sm font-medium md:text-base">
            {profile.title} <span className="text-(--sw-muted)">at</span> {current.company}
            <span className="text-(--sw-muted)"> — backend &amp; infrastructure</span>
          </p>
          <h1
            id="sheet-title"
            className="mt-5 max-w-[16ch] text-[2.5rem] leading-[0.98] font-semibold tracking-[-0.035em] text-balance sm:text-6xl lg:text-7xl xl:text-[5.25rem]"
          >
            {profile.heroHeading}
          </h1>
          <p className="mt-6 max-w-[58ch] text-base leading-relaxed text-(--sw-muted) md:text-lg">
            {profile.heroSubheading}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/blog"
              className="group inline-flex min-h-11 items-center gap-2 bg-(--sw-accent) px-5 text-sm font-medium text-(--sw-on-accent) transition-opacity hover:opacity-90"
            >
              Read the writing
              <ArrowRight aria-hidden="true" className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
            </Link>
            <Link
              href="/projects"
              className="inline-flex min-h-11 items-center border border-(--sw-rule-strong) px-5 text-sm font-medium transition-colors hover:bg-(--sw-tint)"
            >
              Projects
            </Link>
            <a
              href={profile.resumePath}
              className="inline-flex min-h-11 items-center gap-2 px-3 text-sm font-medium underline decoration-(--sw-rule) underline-offset-4 transition-colors hover:decoration-(--sw-accent)"
            >
              <FileText aria-hidden="true" className="size-4 text-(--sw-muted)" />
              Résumé (PDF)
            </a>
          </div>
        </div>

        <div className="col-span-4 md:col-span-5 lg:col-span-4">
          <h2 className="sw-label border-b border-(--sw-rule-strong) pb-2">Specification</h2>
          <dl className="text-sm">
            {spec.map(({ term, detail }) => (
              <div key={term} className="grid grid-cols-[6.5rem_1fr] gap-3 border-b border-(--sw-rule) py-2.5">
                <dt className="sw-label pt-0.5">{term}</dt>
                <dd className="min-w-0">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      {/* Instruments: the proof, as numbers. */}
      <div className={frame}>
        <h2 className="sr-only">Key figures</h2>
        <ul className="grid grid-cols-2 gap-px border-y border-t-(--sw-rule-strong) border-b-(--sw-rule) bg-(--sw-rule) md:grid-cols-3 xl:grid-cols-6">
          {cells.map((cell, i) => {
            const body = (
              <>
                <span className="sw-label block">{cell.label}</span>
                <span
                  className={cn(
                    "sw-figure mt-3 flex flex-wrap items-baseline gap-x-1.5 gap-y-1 text-[2rem] leading-none font-semibold tracking-tight md:text-4xl",
                    cell.accent && "text-(--sw-accent)"
                  )}
                  style={{ "--sw-i": i } as React.CSSProperties}
                >
                  {cell.figure}
                  {cell.unit && <span className="sw-mono text-xs font-normal tracking-normal whitespace-nowrap text-(--sw-muted)">{cell.unit}</span>}
                </span>
                <span className="mt-2 block text-xs leading-snug text-(--sw-muted)">{cell.note}</span>
              </>
            );
            return (
              <li key={cell.label} className="bg-background">
                {cell.href ? (
                  <a href={cell.href} className="block h-full p-4 transition-colors hover:bg-(--sw-tint) md:p-5">
                    {body}
                  </a>
                ) : (
                  <div className="h-full p-4 md:p-5">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

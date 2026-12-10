import { experience } from "@/content";
import { Balloon, Dimension, Service, SheetLink } from "./primitives";

function slug(company: string) {
  return `stage-${company.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`;
}

function startOf(period: string) {
  return period.split("–")[0]?.trim() ?? period;
}

/**
 * Sheet 01: experience as a pipeline. Jsmon is the live stage; each earlier
 * stage feeds the one before it. Stage boxes link to their detail notes below.
 */
export function ExperiencePipeline() {
  const [current, ...earlier] = experience;
  const first = experience[experience.length - 1];

  return (
    <Service
      id="experience"
      index="01"
      address="svc/experience"
      title="Experience pipeline"
      lede="Four stages, newest first: production backends at Jsmon, then internships at Cisco, Fidelity International and Siemens. Select a stage to jump to its notes."
      live
    >
      {/* The pipeline: an ordered list, drawn as stages joined by flow arrows. */}
      <ol className="grid lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
        {experience.map((job, i) => {
          const isCurrent = i === 0;
          return (
            <li key={job.company} className="flex flex-col lg:flex-row">
              {i > 0 ? (
                <span className="bp-flow h-8 lg:h-auto lg:w-10 lg:flex-none" aria-hidden="true">
                  <span className="bp-mono text-lg lg:hidden">↑</span>
                  <span className="bp-mono hidden text-lg lg:inline">←</span>
                </span>
              ) : null}
              <a
                href={`#${slug(job.company)}`}
                className={`bp-box block flex-1 p-4 transition-colors hover:border-(--bp-redline) ${isCurrent ? "bp-box--current pl-5" : ""}`}
              >
                <span className="bp-label flex items-center justify-between gap-2">
                  <span>stage {String(experience.length - i).padStart(2, "0")}</span>
                  {isCurrent ? <span className="text-(--bp-redline)">● live</span> : null}
                </span>
                <span className={`bp-display mt-2 block font-semibold leading-tight ${isCurrent ? "text-3xl" : "text-2xl"}`}>
                  {job.company}
                </span>
                <span className="mt-1 block text-sm text-(--bp-ink-2)">{job.role}</span>
                <span className="bp-mono mt-3 block text-[0.8125rem] text-(--bp-ink-3)">{job.period}</span>
                <span className="mt-3 flex flex-wrap gap-1.5" aria-label="Stack">
                  {job.skills.slice(0, isCurrent ? 6 : 3).map((skill) => (
                    <span key={skill} className="bp-mono border border-(--bp-line-soft) px-1.5 py-0.5 text-[0.6875rem] text-(--bp-ink-2)">
                      {skill}
                    </span>
                  ))}
                </span>
              </a>
            </li>
          );
        })}
      </ol>

      <Dimension className="mt-6" label={`${startOf(first.period)} → present · NTS`} />

      {/* Detail A: the live stage, every note numbered like a drawing callout. */}
      <div id={slug(current.company)} className="bp-box bp-crop mt-12 scroll-mt-24 p-5 md:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-(--bp-line-soft) pb-4 mb-6">
          <h3 className="bp-display text-2xl font-semibold">
            Detail A · {current.company}
            <span className="sr-only">, {current.role}, {current.period}</span>
          </h3>
          <p className="bp-label">{current.role} · {current.period}</p>
        </div>
        <ol className="grid gap-x-10 gap-y-5 md:grid-cols-2">
          {current.highlights.map((line, i) => (
            <li key={line} className="flex gap-3 leading-relaxed">
              <Balloon n={i + 1} />
              <span className="text-[0.9375rem]">{line}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Detail B: earlier stages. */}
      <div className="mt-6 grid gap-6 md:grid-cols-3">
        {earlier.map((job) => (
          <div key={job.company} id={slug(job.company)} className="bp-box scroll-mt-24 p-5">
            <h3 className="bp-display text-xl font-semibold">
              {job.company}
              <span className="sr-only">, {job.role}, {job.period}</span>
            </h3>
            <p className="bp-label mt-1" aria-hidden="true">
              {job.period}
            </p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-(--bp-ink-2)">
              {job.highlights.map((line) => (
                <li key={line} className="flex gap-2.5">
                  <span aria-hidden="true" className="bp-mono text-(--bp-ink-3)">—</span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-end">
        <SheetLink href="/about">Full background</SheetLink>
      </div>
    </Service>
  );
}

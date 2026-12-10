import Link from "next/link";
import { cn } from "@/lib/utils";
import { experience, profile } from "@/content";
import type { Now, Topic } from "@/content/schema";
import { Newsletter } from "@/components/newsletter";
import s from "./editorial.module.css";
import { formatDate, isoDate, Section, shell, TextLink } from "./primitives";

/** Work history and the competitive-programming record, set as an index rather than cards. */
export function Record() {
  const education = profile.education[0];
  const honors = profile.honors.filter((honor) => honor.link);

  return (
    <Section
      id="record"
      title="Record"
      note="Where the work has happened so far."
      more={{ href: "/about", label: "Full background" }}
    >
      <ol className="border-t border-(--ed-rule)">
        {experience.map((job) => (
          <li
            key={job.company}
            className="grid grid-cols-1 gap-x-8 gap-y-1 border-b border-(--ed-rule) py-4 md:grid-cols-9 md:py-5"
          >
            <p className={cn(s.mono, "text-[0.8125rem] leading-[1.9] text-(--ed-ink-2) md:col-span-2")}>
              {job.period}
            </p>
            <div className="md:col-span-3">
              <h3 className={cn(s.serif, "text-[1.375rem] leading-tight font-medium")}>{job.company}</h3>
              <p className="text-[0.9375rem] text-(--ed-ink-2)">{job.role}</p>
            </div>
            <p className="mt-1 text-[0.9375rem] leading-relaxed md:col-span-4 md:mt-0 md:pt-1">
              {job.terminalBullets.join("; ")}.
            </p>
          </li>
        ))}
        {education && (
          <li className="grid grid-cols-1 gap-x-8 gap-y-1 border-b border-(--ed-rule) py-4 md:grid-cols-9 md:py-5">
            <p className={cn(s.mono, "text-[0.8125rem] leading-[1.9] text-(--ed-ink-2) md:col-span-2")}>
              {education.period}
            </p>
            <div className="md:col-span-3">
              <h3 className={cn(s.serif, "text-[1.375rem] leading-tight font-medium")}>JIIT</h3>
              <p className="text-[0.9375rem] text-(--ed-ink-2)">{education.degree}</p>
            </div>
            <p className="mt-1 text-[0.9375rem] leading-relaxed md:col-span-4 md:mt-0 md:pt-1">{education.school}.</p>
          </li>
        )}
      </ol>

      {honors.length > 0 && (
        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-4 md:mt-16 md:grid-cols-9">
          <h3 className={cn(s.serif, "text-[1.25rem] leading-snug font-medium md:col-span-2")}>
            Competitive programming
          </h3>
          <ul className="grid grid-cols-1 gap-x-8 sm:grid-cols-3 md:col-span-7">
            {honors.map((honor) => (
              <li key={honor.title} className="border-t border-(--ed-rule) py-3">
                <a
                  href={honor.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(s.titleLink, s.serif, "text-[1.125rem] font-medium")}
                >
                  {honor.title}
                </a>
                <p className="mt-1 text-[0.875rem] leading-relaxed text-(--ed-ink-2) tabular-nums">
                  {honor.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}

/** The topics, as a back-of-book index. */
export function Subjects({ topics }: { topics: Topic[] }) {
  if (topics.length === 0) return null;
  return (
    <Section id="subjects" title="Subjects" note="What the writing and the projects keep returning to." more={{ href: "/topics", label: "All topics" }}>
      <ul className="grid grid-cols-1 border-t border-(--ed-rule) sm:grid-cols-2">
        {topics.map((topic, index) => (
          <li
            key={topic.slug}
            className={cn(
              "border-b border-(--ed-rule) py-5",
              index % 2 === 0 ? "sm:pr-8" : "sm:border-l sm:pl-8"
            )}
          >
            <h3 className={cn(s.serif, "text-[1.5rem] leading-tight font-medium")}>
              <Link href={`/topics/${topic.slug}`} className={s.titleLink}>
                {topic.name}
              </Link>
            </h3>
            <p className="mt-1.5 max-w-[48ch] text-base leading-relaxed text-(--ed-ink-2)">{topic.short}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** Dated "now" items. Renders nothing until there is something current to say. */
export function NowNotes({ now }: { now: Now }) {
  const items = [...now.items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
  if (items.length === 0) return null;
  return (
    <Section id="now" title="Now" more={{ href: "/now", label: "More" }}>
      <ul className="border-t border-(--ed-rule)">
        {items.map((item) => (
          <li
            key={`${item.date}-${item.text}`}
            className="grid grid-cols-1 gap-x-8 border-b border-(--ed-rule) py-3 md:grid-cols-9"
          >
            <time className={cn(s.mono, "text-[0.8125rem] leading-[1.9] text-(--ed-ink-2) md:col-span-2")} dateTime={isoDate(item.date)}>
              {formatDate(item.date)}
            </time>
            <p className="text-base leading-relaxed md:col-span-7">{item.text}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/** The close: subscribe, or write. */
export function Colophon() {
  return (
    <section id="newsletter" aria-labelledby="newsletter-heading" className="scroll-mt-20 pt-4 pb-24 md:pb-32">
      <div className={shell}>
        <div aria-hidden="true" className={cn("h-px bg-(--ed-rule-strong)", s.drawOnView)} />
        <div className="grid grid-cols-1 gap-x-8 gap-y-8 pt-10 md:grid-cols-12 md:pt-14">
          <h2
            id="newsletter-heading"
            className={cn(
              s.serif,
              "text-[clamp(2.25rem,1.4rem+3.2vw,4.25rem)] leading-[1] font-medium tracking-[-0.025em] text-balance md:col-span-7"
            )}
          >
            New essays, by email.
          </h2>
          <div className="md:col-span-5 md:pt-2">
            <p className="max-w-[44ch] text-[1.0625rem] leading-relaxed text-(--ed-ink-2)">
              Notes on backend systems, infrastructure and the tooling behind AI coding agents. No spam, ever.
            </p>
            <div className={cn(s.subscribe, "mt-6")}>
              <Newsletter source="home" />
            </div>
            <p className="mt-6 text-[0.9375rem] text-(--ed-ink-2)">
              Or follow by <TextLink href="/rss.xml">RSS</TextLink>, or say hi by{" "}
              <TextLink href={`mailto:${profile.email}`}>email</TextLink> or on{" "}
              <TextLink href={profile.social.x} external>
                X
              </TextLink>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

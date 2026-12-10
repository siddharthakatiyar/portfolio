import Link from "next/link";
import { experience, now, profile, projects } from "@/content";
import type { ProjectStats } from "@/lib/integrations";
import { Newsletter } from "@/components/newsletter";
import { cn } from "@/lib/utils";
import { isoDate, otherHonors, ratings, topicCoverage, writing } from "./data";
import { ExternalLink, MoreLink, Section, Value } from "./primitives";

/* 01 — Experience as a service log. */
export function ExperienceBand() {
  return (
    <Section
      id="experience"
      index="01"
      kicker="Service log"
      title="Experience"
      aside={`${experience.length} engineering roles since ${experience.at(-1)?.period.match(/\d{4}/)?.[0] ?? ""}.`}
    >
      <ol>
        {experience.map((role, i) => {
          const live = i === 0 && /present/i.test(role.period);
          return (
            <li
              key={`${role.company}-${role.period}`}
              className="grid grid-cols-1 gap-x-6 gap-y-2 border-b border-(--sw-rule) py-5 first:pt-0 md:grid-cols-9"
            >
              <p className="sw-mono text-xs text-(--sw-muted) md:col-span-2 md:pt-1">{role.period}</p>
              <div className="md:col-span-3">
                <h3 className="flex flex-wrap items-center gap-2 text-lg font-semibold tracking-tight">
                  {role.url ? <ExternalLink href={role.url}>{role.company}</ExternalLink> : role.company}
                  {live && (
                    <span className="sw-label border border-(--sw-accent) px-1.5 text-(--sw-accent)">Current</span>
                  )}
                </h3>
                <p className="text-sm text-(--sw-muted)">{role.role}</p>
              </div>
              <ul className="space-y-1 text-sm md:col-span-4 md:pt-1">
                {role.terminalBullets.map((bullet) => (
                  <li key={bullet} className="flex gap-2">
                    <span aria-hidden="true" className="text-(--sw-accent)">
                      —
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
      <div className="mt-4">
        <MoreLink href="/about">Full history and skills</MoreLink>
      </div>
    </Section>
  );
}

/* 02 — Projects, with live telemetry for the featured one. */
export function ProjectsBand({ stats }: { stats: ProjectStats }) {
  const featured = projects.find((project) => project.featured) ?? projects[0];
  const others = projects.filter((project) => project.slug !== featured.slug);
  const { repo, npm } = stats;
  const live = Boolean(repo || npm);

  const telemetry: { term: string; value: string | null }[] = [
    { term: "Stars", value: repo ? repo.stars.toLocaleString("en-US") : null },
    { term: "Forks", value: repo ? repo.forks.toLocaleString("en-US") : null },
    { term: "npm", value: npm?.version ? `v${npm.version}` : null },
    {
      term: "Downloads / wk",
      value: npm?.weeklyDownloads != null ? npm.weeklyDownloads.toLocaleString("en-US") : null,
    },
    { term: "Last push", value: isoDate(repo?.pushedAt) },
    { term: "License", value: repo?.license && repo.license !== "NOASSERTION" ? repo.license : (featured.license ?? null) },
  ];

  return (
    <Section id="projects" index="02" kicker="Open source" title="Projects">
      <article aria-labelledby="featured-project">
        <div className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-9">
          <div className="md:col-span-5">
            <p className="sw-label">
              {featured.status === "active" ? "Active" : featured.status} · {featured.language}
              {featured.license && ` · ${featured.license}`}
            </p>
            <h3 id="featured-project" className="mt-2 text-3xl font-semibold tracking-tight md:text-4xl">
              <Link href={`/projects/${featured.slug}`} className="hover:text-(--sw-accent)">
                {featured.name}
              </Link>
            </h3>
            <p className="mt-1 text-base font-medium">{featured.tagline}</p>
            <p className="mt-4 max-w-[60ch] leading-relaxed text-(--sw-muted)">{featured.summary}</p>
            <ul className="mt-5 space-y-2 text-sm">
              {featured.highlights.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="text-(--sw-accent)">
                    —
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium" aria-label={`${featured.name} links`}>
              <li>
                <MoreLink href={`/projects/${featured.slug}`}>Case study</MoreLink>
              </li>
              <li className="inline-flex min-h-11 items-center">
                <ExternalLink href={featured.links.repo}>Source</ExternalLink>
              </li>
              {featured.links.docs && (
                <li className="inline-flex min-h-11 items-center">
                  <ExternalLink href={featured.links.docs}>Docs</ExternalLink>
                </li>
              )}
              {featured.links.npm && (
                <li className="inline-flex min-h-11 items-center">
                  <ExternalLink href={featured.links.npm}>npm</ExternalLink>
                </li>
              )}
            </ul>
          </div>

          <div className="md:col-span-4">
            <div className="flex items-center justify-between border-b border-(--sw-rule-strong) pb-2">
              <h4 className="sw-label">Telemetry</h4>
              <p className="sw-label flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-block size-1.5 rounded-full",
                    live ? "sw-dot bg-(--sw-accent)" : "border border-(--sw-muted)"
                  )}
                />
                {live ? "Live · hourly" : "Offline"}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-px bg-(--sw-rule)">
              {telemetry.map(({ term, value }, i) => (
                <div key={term} className="bg-background py-3 pr-3 even:pl-3">
                  <dt className="sw-label">{term}</dt>
                  <dd
                    className="sw-figure mt-1 text-2xl font-semibold tracking-tight"
                    style={{ "--sw-i": i } as React.CSSProperties}
                  >
                    <Value>{value}</Value>
                  </dd>
                </div>
              ))}
            </dl>
            {!live && (
              <p className="mt-3 text-xs text-(--sw-muted)">
                GitHub and npm did not answer on the last refresh. Numbers return on the next one.
              </p>
            )}
            <p className="sw-label mt-4">Stack</p>
            <p className="mt-1 text-sm">{featured.stack.join(" · ")}</p>
          </div>
        </div>
      </article>

      {others.length > 0 && (
        <div className="mt-10">
          <h3 className="sw-label border-b border-(--sw-rule-strong) pb-2">Also in the repository</h3>
          <ul>
            {others.map((project) => (
              <li key={project.slug} className="border-b border-(--sw-rule)">
                <Link
                  href={`/projects/${project.slug}`}
                  className="group grid grid-cols-1 gap-x-6 gap-y-1 py-4 transition-colors hover:bg-(--sw-tint) md:grid-cols-9"
                >
                  <span className="font-semibold md:col-span-2">{project.name}</span>
                  <span className="text-sm md:col-span-5">
                    {project.tagline}
                    {project.statusNote && <span className="block text-(--sw-muted)">{project.statusNote}</span>}
                  </span>
                  <span className="sw-label md:col-span-2 md:text-right">
                    {project.status} · {project.language}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}

/* 03 — Writing index and topic coverage. */
export function WritingBand() {
  const { posts, count, latest } = writing();
  const coverage = topicCoverage();
  const nowItems = [...now.items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <Section
      id="writing"
      index="03"
      kicker="Index"
      title="Writing"
      aside={
        <dl className="grid grid-cols-2 gap-px bg-(--sw-rule) md:max-w-56">
          <div className="bg-background py-2 pr-2">
            <dt className="sw-label">Posts</dt>
            <dd className="sw-figure mt-1 text-2xl font-semibold text-foreground">{count}</dd>
          </div>
          <div className="bg-background py-2 pl-2">
            <dt className="sw-label">Latest</dt>
            <dd className="sw-mono mt-2 text-sm text-foreground">
              <Value>{latest && <time dateTime={latest}>{latest}</time>}</Value>
            </dd>
          </div>
        </dl>
      }
    >
      <ol>
        {posts.slice(0, 5).map((post) => {
          const date = isoDate(post.meta.pubDate);
          return (
            <li key={post.slug} className="border-b border-(--sw-rule)">
              <Link
                href={`/blog/${post.slug}`}
                className="group grid grid-cols-1 gap-x-6 gap-y-1 py-5 transition-colors hover:bg-(--sw-tint) md:grid-cols-9"
              >
                <span className="sw-mono text-xs text-(--sw-muted) md:col-span-2 md:pt-1.5">
                  {date && <time dateTime={date}>{date}</time>}
                </span>
                <span className="md:col-span-6">
                  <span className="block text-lg leading-snug font-semibold tracking-tight text-balance underline decoration-transparent underline-offset-4 transition-colors group-hover:decoration-(--sw-accent)">
                    {post.meta.title}
                  </span>
                  {post.meta.description && (
                    <span className="mt-1 line-clamp-2 block text-sm text-(--sw-muted)">{post.meta.description}</span>
                  )}
                </span>
                <span className="sw-mono text-xs text-(--sw-muted) md:col-span-1 md:pt-1.5 md:text-right">
                  {post.meta.readingTime} min
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
      <div className="mt-4 flex flex-wrap gap-x-6">
        <MoreLink href="/blog">All posts</MoreLink>
        <MoreLink href="/rss.xml">RSS feed</MoreLink>
      </div>

      <div className="mt-12">
        <h3 className="sw-label border-b border-(--sw-rule-strong) pb-2">Coverage by topic</h3>
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Posts and projects per topic</caption>
          <thead>
            <tr className="border-b border-(--sw-rule)">
              <th scope="col" className="sw-label py-2 font-normal">
                Topic
              </th>
              <th scope="col" className="sw-label w-16 py-2 text-right font-normal">
                Posts
              </th>
              <th scope="col" className="sw-label w-20 py-2 text-right font-normal">
                Projects
              </th>
            </tr>
          </thead>
          <tbody>
            {coverage.map((topic) => (
              <tr key={topic.slug} className="border-b border-(--sw-rule)">
                <th scope="row" className="py-3 pr-4 font-normal">
                  <Link
                    href={`/topics/${topic.slug}`}
                    className="font-medium underline decoration-(--sw-rule) underline-offset-4 hover:decoration-(--sw-accent)"
                  >
                    {topic.name}
                  </Link>
                  <span className="mt-0.5 hidden text-(--sw-muted) sm:block">{topic.short}</span>
                </th>
                <td className="sw-mono py-3 text-right align-top">{topic.posts}</td>
                <td className="sw-mono py-3 text-right align-top">{topic.projects}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {nowItems.length > 0 && (
        <div className="mt-12">
          <h3 className="sw-label border-b border-(--sw-rule-strong) pb-2">Now</h3>
          <ul>
            {nowItems.map((item) => (
              <li key={`${item.date}-${item.text}`} className="grid grid-cols-[6.5rem_1fr] gap-4 border-b border-(--sw-rule) py-3 text-sm">
                <time className="sw-mono text-xs text-(--sw-muted)" dateTime={item.date}>
                  {item.date}
                </time>
                <span>{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  );
}

/* 04 — Competitive programming, education and honours. */
export function RecordBand() {
  const rated = ratings();
  const honors = otherHonors();
  return (
    <Section id="record" index="04" kicker="Record" title="Ratings & education">
      <ul className="grid grid-cols-1 gap-px border-b border-(--sw-rule) bg-(--sw-rule) sm:grid-cols-3">
        {rated.map((r, i) => (
          <li key={r.platform} className="bg-background">
            <a
              href={r.link}
              target="_blank"
              rel="noopener noreferrer"
              className="block h-full p-4 transition-colors hover:bg-(--sw-tint) md:p-5"
            >
              <span className="sw-label block">{r.platform}</span>
              <span
                className="sw-figure mt-3 flex items-baseline gap-1.5 text-4xl leading-none font-semibold tracking-tight"
                style={{ "--sw-i": i } as React.CSSProperties}
              >
                {r.rating ?? "—"}
                <span className="sw-mono text-xs font-normal tracking-normal text-(--sw-muted)">{r.ratingLabel.toLowerCase()}</span>
              </span>
              <span className="mt-3 block text-sm font-medium">{r.title}</span>
              {r.note && <span className="mt-0.5 block text-xs text-(--sw-muted)">{r.note}</span>}
              <span className="sr-only"> (profile opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
      <dl className="mt-8 text-sm">
        {profile.education.map((edu) => (
          <div key={edu.school} className="grid grid-cols-1 gap-x-6 gap-y-1 border-b border-(--sw-rule) py-3 md:grid-cols-9">
            <dt className="sw-mono text-xs text-(--sw-muted) md:col-span-2 md:pt-0.5">{edu.period}</dt>
            <dd className="md:col-span-7">
              <span className="font-medium">{edu.degree}</span>
              <span className="text-(--sw-muted)"> — {edu.school}</span>
            </dd>
          </div>
        ))}
        {honors.map((honor) => (
          <div key={honor.title} className="grid grid-cols-1 gap-x-6 gap-y-1 border-b border-(--sw-rule) py-3 md:grid-cols-9">
            <dt className="sw-mono text-xs text-(--sw-muted) md:col-span-2 md:pt-0.5">
              {honor.description.match(/\((\d{4})\)/)?.[1] ?? "Honour"}
            </dt>
            <dd className="md:col-span-7">
              <span className="font-medium">{honor.title}</span>
              <span className="text-(--sw-muted)"> — {honor.description.replace(/\s*\(\d{4}\)$/, "")}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

/* 05 — Channels and the newsletter. */
export function ChannelsBand() {
  const handle = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const channels = [
    { name: "GitHub", href: profile.social.github, detail: handle(profile.social.github) },
    { name: "X", href: profile.social.x, detail: profile.twitterHandle },
    { name: "LinkedIn", href: profile.social.linkedin, detail: handle(profile.social.linkedin) },
  ];

  return (
    <Section id="contact" index="05" kicker="Channels" title="Contact & updates">
      <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-9">
        <div className="md:col-span-4">
          <h3 className="sw-label border-b border-(--sw-rule-strong) pb-2">Elsewhere</h3>
          <ul className="text-sm">
            {channels.map((c) => (
              <li key={c.name} className="grid grid-cols-[6.5rem_1fr] items-center gap-3 border-b border-(--sw-rule) py-1">
                <span className="sw-label">{c.name}</span>
                <ExternalLink href={c.href} className="min-h-11 min-w-0 break-all">
                  {c.detail}
                </ExternalLink>
              </li>
            ))}
            <li className="grid grid-cols-[6.5rem_1fr] items-center gap-3 border-b border-(--sw-rule) py-1">
              <span className="sw-label">Email</span>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex min-h-11 items-center underline decoration-(--sw-rule) underline-offset-4 hover:decoration-(--sw-accent)"
              >
                Write to me
              </a>
            </li>
            <li className="grid grid-cols-[6.5rem_1fr] items-center gap-3 border-b border-(--sw-rule) py-1">
              <span className="sw-label">Feed</span>
              <a
                href="/rss.xml"
                className="inline-flex min-h-11 items-center underline decoration-(--sw-rule) underline-offset-4 hover:decoration-(--sw-accent)"
              >
                /rss.xml
              </a>
            </li>
          </ul>
        </div>
        <div id="newsletter" className="scroll-mt-24 md:col-span-5">
          <h3 className="sw-label border-b border-(--sw-rule-strong) pb-2">Newsletter</h3>
          <p className="mt-4 text-2xl font-semibold tracking-tight">New posts, by email.</p>
          <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-(--sw-muted)">
            Notes on backend systems, infrastructure and the tooling behind AI coding agents. No spam, ever.
          </p>
          <div className="mt-5">
            <Newsletter source="home" />
          </div>
        </div>
      </div>
    </Section>
  );
}

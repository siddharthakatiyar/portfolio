import Link from "next/link";
import { ArrowUpRight, Download, GitFork, Package, Star } from "lucide-react";
import { Newsletter } from "@/components/newsletter";
import type { Experience, Now, Profile, Project } from "@/content";
import type { ProjectStats } from "@/lib/integrations";

export interface SerializedPost {
  slug: string;
  title: string;
  description: string;
  pubDate: string;
  readingTime: number;
  tags: string[];
}

export interface ProjectWithStats {
  project: Project;
  stats: ProjectStats;
}

const WORK_METRICS = [
  {
    figure: "20+ services",
    detail:
      "Led the MongoDB-to-PostgreSQL migration of the scan pipeline from design through execution (largest table: 1B+ rows).",
  },
  {
    figure: "95% → 44% CPU",
    detail:
      "Load-tested against a 969 GB production database; index audit freed 98 GB and cut workspace paging from 55 s to 0.6 ms.",
  },
  {
    figure: "5.5M queued",
    detail:
      "Diagnosed a production queue stall with BLPOP starvation and built a reliable Redis-backed queue with dead-letter handling.",
  },
  {
    figure: "Hosted MCP",
    detail:
      "Shipped Code Security, a hosted multi-user MCP server (OAuth), and distributed ClickHouse ingestion on AWS EC2.",
  },
] as const;

function formatMonthYear(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function formatCompact(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

export function WorkChapter({
  experience,
  profile,
}: {
  experience: Experience[];
  profile: Profile;
}) {
  const current = experience[0];
  const prior = experience.slice(1);
  const edu = profile.education[0];
  const cpHonors = profile.honors.slice(0, 3);

  return (
    <div className="container mx-auto max-w-screen-2xl px-5 md:px-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left: Monumental chapter numeral & current role header */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-6">
          <div>
            <p className="k-font-mono text-xs uppercase tracking-[0.1em] text-[var(--k-accent-text)] mb-3">
              Chapter 01 / 04
            </p>
            <h2 id="chapter-work-heading" className="k-chapter-h2 mb-5">
              Work
            </h2>
            {current && (
              <div className="space-y-1.5 border-l-2 border-[var(--k-accent)] pl-4">
                <p className="text-base md:text-lg font-semibold leading-[1.3] text-[var(--k-ink)]">
                  {current.role}
                </p>
                <p className="text-sm text-[var(--k-ink-soft)]">
                  at{" "}
                  <Link
                    href={current.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[var(--k-ink)] underline underline-offset-4 decoration-[var(--k-rule-strong)] hover:decoration-[var(--k-accent)] transition-colors"
                  >
                    {current.company}
                  </Link>
                </p>
                <p className="k-font-mono text-xs text-[var(--k-muted)]">{current.period}</p>
              </div>
            )}
          </div>

          <div className="space-y-3 pt-4 border-t border-[var(--k-rule)] text-xs text-[var(--k-muted)]">
            {edu && (
              <p className="leading-[1.5]">
                <span className="font-medium text-[var(--k-ink)]">{edu.degree}</span> · {edu.school}{" "}
                <span className="k-font-mono">({edu.period})</span>
              </p>
            )}
            <p className="k-font-mono text-[11px] leading-[1.6] text-[var(--k-muted)]">
              {cpHonors.map((h) => h.title).join(" · ")}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Link
                href="/about"
                className="k-font-mono text-xs uppercase tracking-[0.06em] text-[var(--k-ink)] hover:text-[var(--k-accent-text)] underline underline-offset-4 decoration-[var(--k-rule-strong)] inline-flex items-center gap-1 transition-colors"
              >
                <span>Full experience</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <a
                href={profile.resumePath}
                target="_blank"
                rel="noopener noreferrer"
                className="k-font-mono text-xs uppercase tracking-[0.06em] text-[var(--k-muted)] hover:text-[var(--k-ink)] inline-flex items-center gap-1 transition-colors"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Résumé</span>
              </a>
            </div>
          </div>
        </div>

        {/* Right: Current impact ledger + prior internships */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {WORK_METRICS.map((item) => (
              <div
                key={item.figure}
                className="border border-[var(--k-rule)] bg-[var(--k-surface)] p-4 md:p-5 flex flex-col justify-between gap-2.5"
              >
                <p
                  className="k-font-display k-tabular text-2xl md:text-[1.75rem] leading-[1.08] tracking-[-0.02em] text-[var(--k-ink)]"
                  style={{ fontVariationSettings: '"wght" 760, "wdth" 102' }}
                >
                  {item.figure}
                </p>
                <p className="text-sm leading-[1.5] text-[var(--k-ink-soft)] text-pretty">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t border-[var(--k-rule)] pt-4">
            <p className="k-font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--k-muted)] mb-3">
              Previously
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {prior.map((job) => (
                <div key={job.company} className="space-y-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[var(--k-ink)]">{job.company}</h3>
                    <span className="k-font-mono text-[11px] text-[var(--k-muted)] shrink-0">
                      {job.terminalPeriod}
                    </span>
                  </div>
                  <p className="text-xs text-[var(--k-muted)]">{job.role}</p>
                  <p className="text-xs leading-[1.45] text-[var(--k-ink-soft)]">
                    {job.terminalBullets.join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function OpenSourceChapter({
  projectsWithStats,
}: {
  projectsWithStats: ProjectWithStats[];
}) {
  const featured = projectsWithStats.find((p) => p.project.featured) ?? projectsWithStats[0];
  const secondary = projectsWithStats.filter((p) => p.project.slug !== featured?.project.slug);

  return (
    <div className="container mx-auto max-w-screen-2xl px-5 md:px-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-4 space-y-5">
          <div>
            <p className="k-font-mono text-xs uppercase tracking-[0.1em] text-[var(--k-accent-text)] mb-3">
              Chapter 02 / 04
            </p>
            <h2 id="chapter-oss-heading" className="k-chapter-h2 mb-4">
              Open source
            </h2>
            <p className="text-sm md:text-base leading-[1.55] text-[var(--k-ink-soft)] max-w-[36ch] text-pretty">
              Developer tools built in the open—focused on code retrieval, context engines and distributed systems.
            </p>
          </div>

          <Link
            href="/projects"
            className="k-font-mono text-xs uppercase tracking-[0.06em] text-[var(--k-ink)] hover:text-[var(--k-accent-text)] underline underline-offset-4 decoration-[var(--k-rule-strong)] inline-flex items-center gap-1 transition-colors"
          >
            <span>All projects</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="lg:col-span-8 flex flex-col gap-5">
          {featured && (
            <article className="border border-[var(--k-rule-strong)] bg-[var(--k-surface)] p-5 md:p-7 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--k-rule)] pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                    <span className="k-font-mono text-[11px] uppercase tracking-[0.08em] px-2 py-0.5 bg-[var(--k-accent-soft)] text-[var(--k-accent-text)] font-medium">
                      Featured · {featured.project.status}
                    </span>
                    {featured.project.license && (
                      <span className="k-font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--k-muted)]">
                        {featured.project.license}
                      </span>
                    )}
                  </div>
                  <h3
                    className="k-font-display text-2xl md:text-4xl tracking-[-0.025em] leading-[1.06]"
                    style={{ fontVariationSettings: '"wght" 780, "wdth" 106' }}
                  >
                    <Link
                      href={`/projects/${featured.project.slug}`}
                      className="hover:text-[var(--k-accent-text)] transition-colors"
                    >
                      {featured.project.name}
                    </Link>
                  </h3>
                  <p className="text-sm md:text-base text-[var(--k-muted)] mt-1">
                    {featured.project.tagline}
                  </p>
                </div>

                {/* Live GitHub / npm stats when available */}
                {(featured.stats.repo || featured.stats.npm) && (
                  <div className="flex flex-wrap items-center gap-3 k-font-mono text-xs text-[var(--k-ink-soft)]">
                    {featured.stats.repo && (
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-[var(--k-accent)]" aria-hidden="true" />
                        {formatCompact(featured.stats.repo.stars)}
                      </span>
                    )}
                    {featured.stats.repo && featured.stats.repo.forks > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3.5 w-3.5 text-[var(--k-muted)]" aria-hidden="true" />
                        {formatCompact(featured.stats.repo.forks)}
                      </span>
                    )}
                    {featured.stats.npm?.version && (
                      <span className="inline-flex items-center gap-1">
                        <Package className="h-3.5 w-3.5 text-[var(--k-muted)]" aria-hidden="true" />
                        v{featured.stats.npm.version}
                      </span>
                    )}
                    {featured.stats.npm?.weeklyDownloads != null && (
                      <span className="text-[var(--k-muted)]">
                        {formatCompact(featured.stats.npm.weeklyDownloads)}/wk
                      </span>
                    )}
                  </div>
                )}
              </div>

              <p className="text-sm md:text-base leading-[1.55] text-[var(--k-ink-soft)] max-w-[60ch]">
                {featured.project.summary}
              </p>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 text-sm leading-[1.5] text-[var(--k-ink-soft)]">
                {featured.project.highlights.slice(0, 4).map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <span className="k-font-mono text-[var(--k-accent-text)] text-xs mt-0.5" aria-hidden="true">
                      —
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-[var(--k-rule)]">
                <div className="flex flex-wrap gap-x-3 gap-y-1 k-font-mono text-xs text-[var(--k-muted)]">
                  {featured.project.stack.map((tech) => (
                    <span key={tech}>{tech}</span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-4 k-font-mono text-xs uppercase tracking-[0.06em]">
                  <Link
                    href={`/projects/${featured.project.slug}`}
                    className="font-semibold text-[var(--k-accent-text)] hover:underline underline-offset-4 inline-flex items-center gap-1"
                  >
                    <span>Case study</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <Link
                    href={featured.project.links.repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--k-ink)] hover:text-[var(--k-accent-text)] transition-colors"
                  >
                    GitHub
                  </Link>
                  {featured.project.links.docs && (
                    <Link
                      href={featured.project.links.docs}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--k-ink)] hover:text-[var(--k-accent-text)] transition-colors"
                    >
                      Docs
                    </Link>
                  )}
                  {featured.project.links.npm && (
                    <Link
                      href={featured.project.links.npm}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[var(--k-ink)] hover:text-[var(--k-accent-text)] transition-colors"
                    >
                      npm
                    </Link>
                  )}
                </div>
              </div>
            </article>
          )}

          {secondary.map(({ project }) => (
            <div
              key={project.slug}
              className="border border-[var(--k-rule)] px-5 py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h3
                    className="k-font-display text-lg md:text-xl tracking-[-0.015em]"
                    style={{ fontVariationSettings: '"wght" 680, "wdth" 102' }}
                  >
                    <Link
                      href={`/projects/${project.slug}`}
                      className="hover:text-[var(--k-accent-text)] transition-colors"
                    >
                      {project.name}
                    </Link>
                  </h3>
                  <span className="k-font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--k-muted)]">
                    {project.status}
                  </span>
                </div>
                <p className="text-sm text-[var(--k-ink-soft)] leading-[1.45]">
                  {project.tagline} — <span className="text-[var(--k-muted)]">{project.stack.join(", ")}</span>
                </p>
              </div>
              <Link
                href={`/projects/${project.slug}`}
                className="k-font-mono text-xs uppercase tracking-[0.06em] text-[var(--k-ink)] hover:text-[var(--k-accent-text)] shrink-0 inline-flex items-center gap-1"
              >
                <span>Explore</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WritingChapter({
  posts,
  nowItems,
}: {
  posts: SerializedPost[];
  nowItems: Now["items"];
}) {
  return (
    <div className="container mx-auto max-w-screen-2xl px-5 md:px-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-4 space-y-5">
          <div>
            <p className="k-font-mono text-xs uppercase tracking-[0.1em] text-[var(--k-accent-text)] mb-3">
              Chapter 03 / 04
            </p>
            <h2 id="chapter-writing-heading" className="k-chapter-h2 mb-4">
              Writing
            </h2>
            <p className="text-sm md:text-base leading-[1.55] text-[var(--k-ink-soft)] max-w-[36ch] text-pretty">
              Technical notes on database migrations, distributed queues and retrieval engines for coding agents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Link
              href="/blog"
              className="k-font-mono text-xs uppercase tracking-[0.06em] text-[var(--k-ink)] hover:text-[var(--k-accent-text)] underline underline-offset-4 decoration-[var(--k-rule-strong)] inline-flex items-center gap-1 transition-colors"
            >
              <span>View all posts</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <a
              href="/rss.xml"
              className="k-font-mono text-xs uppercase tracking-[0.06em] text-[var(--k-muted)] hover:text-[var(--k-ink)] transition-colors"
            >
              RSS
            </a>
          </div>
        </div>

        <div className="lg:col-span-8">
          <div>
            {posts.map((post, idx) => {
              const num = String(idx + 1).padStart(2, "0");
              return (
                <Link key={post.slug} href={`/blog/${post.slug}`} className="k-post-row group">
                  <span className="k-font-mono text-xs text-[var(--k-accent-text)] pt-1.5">
                    {num}
                  </span>
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 k-font-mono text-xs text-[var(--k-muted)]">
                      <time dateTime={post.pubDate}>{formatMonthYear(post.pubDate)}</time>
                      <span aria-hidden="true">·</span>
                      <span>{post.readingTime} min read</span>
                    </div>
                    <h3 className="k-post-title text-balance">{post.title}</h3>
                    <p className="text-sm leading-[1.5] text-[var(--k-ink-soft)] line-clamp-2 max-w-[58ch]">
                      {post.description}
                    </p>
                  </div>
                  <ArrowUpRight
                    className="k-topic-arrow h-5 w-5 text-[var(--k-muted)] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </div>

          {nowItems.length > 0 && (
            <div className="mt-6 pt-5 border-t border-[var(--k-rule)]">
              <p className="k-font-mono text-xs uppercase tracking-[0.1em] text-[var(--k-accent-text)] mb-3">
                Now
              </p>
              <ul className="space-y-2 text-sm text-[var(--k-ink-soft)]">
                {nowItems.map((item) => (
                  <li key={`${item.date}-${item.text}`} className="flex gap-3">
                    <time className="k-font-mono text-xs text-[var(--k-muted)] shrink-0 pt-0.5" dateTime={item.date}>
                      {item.date}
                    </time>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ContactChapter({ profile }: { profile: Profile }) {
  const channels = [
    { label: "Email", meta: "Direct", href: `mailto:${profile.email}`, external: false },
    { label: "GitHub", meta: "siddharthakatiyar", href: profile.social.github, external: true },
    { label: "X", meta: profile.twitterHandle, href: profile.social.x, external: true },
    { label: "LinkedIn", meta: "Profile", href: profile.social.linkedin, external: true },
    { label: "Résumé", meta: "PDF", href: profile.resumePath, external: true },
  ];

  return (
    <div className="container mx-auto max-w-screen-2xl px-5 md:px-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left: Newsletter subscription & stack colophon */}
        <div id="newsletter" className="lg:col-span-6 space-y-6 scroll-mt-28">
          <div>
            <p className="k-font-mono text-xs uppercase tracking-[0.1em] text-[var(--k-accent-text)] mb-3">
              Chapter 04 / 04
            </p>
            <h2 id="chapter-contact-heading" className="k-chapter-h2 mb-4">
              Contact
            </h2>
            <h3
              className="k-font-display text-xl md:text-2xl tracking-[-0.015em] text-[var(--k-ink)] mb-2"
              style={{ fontVariationSettings: '"wght" 650, "wdth" 102' }}
            >
              New posts, by email.
            </h3>
            <p className="text-sm md:text-base leading-[1.55] text-[var(--k-ink-soft)] max-w-[44ch] text-pretty">
              Notes on backend systems, infrastructure and the tooling behind AI coding agents. No spam, ever.
            </p>
          </div>

          <div className="k-newsletter-wrap">
            <Newsletter source="home" />
          </div>

          <div className="pt-5 border-t border-[var(--k-rule)] space-y-1.5">
            <p className="k-font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--k-muted)]">
              Core stack
            </p>
            <p className="k-font-mono text-xs leading-[1.7] text-[var(--k-ink-soft)]">
              {[
                ...profile.skills.languages,
                ...profile.skills.infrastructure,
                ...profile.skills.cloud,
              ].join(" · ")}
            </p>
          </div>
        </div>

        {/* Right: Oversized kinetic direct links */}
        <div className="lg:col-span-6">
          <p className="k-font-mono text-xs uppercase tracking-[0.1em] text-[var(--k-muted)] mb-3">
            Or say hi directly
          </p>
          <div>
            {channels.map((channel) => {
              const isNativeAnchor =
                channel.href.startsWith("mailto:") || channel.href === profile.resumePath;
              const inner = (
                <>
                  <span className="k-channel-label">{channel.label}</span>
                  <span className="inline-flex items-center gap-2 k-font-mono text-xs text-[var(--k-muted)] group-hover:text-[var(--k-ink)] transition-colors">
                    <span>{channel.meta}</span>
                    <ArrowUpRight className="h-4 w-4 text-[var(--k-accent)]" aria-hidden="true" />
                  </span>
                </>
              );

              if (isNativeAnchor) {
                return (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target={channel.external ? "_blank" : undefined}
                    rel={channel.external ? "noopener noreferrer" : undefined}
                    className="k-channel-link group"
                  >
                    {inner}
                  </a>
                );
              }

              return (
                <Link
                  key={channel.label}
                  href={channel.href}
                  target={channel.external ? "_blank" : undefined}
                  rel={channel.external ? "noopener noreferrer" : undefined}
                  className="k-channel-link group"
                >
                  {inner}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

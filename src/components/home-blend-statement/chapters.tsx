import Link from "next/link";
import { ArrowRight, ArrowUpRight, GitFork, Package, Star } from "lucide-react";
import { Newsletter } from "@/components/newsletter";
import type { Experience, Now, Profile, Project } from "@/content";
import type { ProjectStats } from "@/lib/integrations";

export interface ChapterPost {
  slug: string;
  title: string;
  description: string;
  pubDate: string;
  readingTime: number;
}

export interface ProjectWithStats {
  project: Project;
  stats: ProjectStats;
}

export const CHAPTERS = [
  { id: "work", label: "Work" },
  { id: "open-source", label: "Open source" },
  { id: "writing", label: "Writing" },
  { id: "contact", label: "Contact" },
] as const;

/** Figures restated from the Jsmon entry in src/content/experience.ts. */
const LEDGER = [
  {
    figure: "20+",
    unit: "services",
    text: "moved from MongoDB to PostgreSQL. I led the scan pipeline's migration from design through execution; the largest table holds over a billion rows.",
  },
  {
    figure: "95→44%",
    unit: "database CPU",
    text: "after PostgreSQL tuning, load-tested against a restored 969 GB production database with up to 5,000 simulated users.",
  },
  {
    figure: "55 s→0.6 ms",
    unit: "workspace paging",
    text: "from an index audit: 60 indexes dropped, 13 added, 98 GB freed.",
  },
  {
    figure: "5.5M",
    unit: "stuck messages",
    text: "traced to BLPOP starvation in a production queue stall, then replaced with a reliable queue with dead-letter handling.",
  },
] as const;

function monthYear(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

function ChapterTitle({ id, children, lede }: { id: string; children: React.ReactNode; lede: React.ReactNode }) {
  return (
    <div className="st-chapter-head">
      <h2 id={`${id}-heading`} className="st-chapter-title">
        {children}
      </h2>
      <p className="st-chapter-lede">{lede}</p>
    </div>
  );
}

function TextLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  const props = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return (
    <Link href={href} className="st-link" {...props}>
      {children}
      <ArrowUpRight className="st-link-icon" aria-hidden="true" />
    </Link>
  );
}

export function WorkChapter({ experience, profile }: { experience: Experience[]; profile: Profile }) {
  const [current, ...prior] = experience;
  return (
    <>
      <ChapterTitle id="work" lede={<>{current.role} at {current.company}, since {current.period.split(" – ")[0]}. Before that, three internships.</>}>
        Work
      </ChapterTitle>
      <div className="st-chapter-body">
        <ul className="st-ledger">
          {LEDGER.map((row) => (
            <li key={row.unit}>
              <span className="st-ledger-figure">{row.figure}</span>
              <p>
                <strong>{row.unit}</strong> {row.text}
              </p>
            </li>
          ))}
        </ul>
        <div className="st-prior">
          {prior.map((job) => (
            <div key={job.company}>
              <p className="st-prior-company">
                {job.company} <span className="st-mono">{job.terminalPeriod}</span>
              </p>
              <p className="st-prior-detail">{job.terminalBullets.join(" · ")}</p>
            </div>
          ))}
        </div>
        <div className="st-row-links">
          <TextLink href="/about">Full experience</TextLink>
          <TextLink href={profile.resumePath} external>
            Résumé (PDF)
          </TextLink>
          <span className="st-aside">
            Competitive programmer: {profile.honors.slice(0, 3).map((h) => h.title).join(", ")}.
          </span>
        </div>
      </div>
    </>
  );
}

export function OpenSourceChapter({ projectsWithStats }: { projectsWithStats: ProjectWithStats[] }) {
  const lead = projectsWithStats.find((p) => p.project.featured) ?? projectsWithStats[0];
  const rest = projectsWithStats.filter((p) => p !== lead);
  if (!lead) return null;
  const { project, stats } = lead;

  return (
    <>
      <ChapterTitle id="open-source" lede="Tools built in the open, mostly for the context AI coding agents work from.">
        Open source
      </ChapterTitle>
      <div className="st-chapter-body">
        <article className="st-project">
          <div className="st-project-head">
            <h3 className="st-project-name">
              <Link href={`/projects/${project.slug}`}>{project.name}</Link>
            </h3>
            {(stats.repo || stats.npm) && (
              <p className="st-stats st-mono">
                {stats.repo && (
                  <span>
                    <Star aria-hidden="true" />
                    {compact(stats.repo.stars)}
                    <span className="sr-only"> stars</span>
                  </span>
                )}
                {stats.repo && stats.repo.forks > 0 && (
                  <span>
                    <GitFork aria-hidden="true" />
                    {compact(stats.repo.forks)}
                    <span className="sr-only"> forks</span>
                  </span>
                )}
                {stats.npm?.version && (
                  <span>
                    <Package aria-hidden="true" />v{stats.npm.version}
                  </span>
                )}
              </p>
            )}
          </div>
          <p className="st-project-summary">{project.summary}</p>
          <ul className="st-highlights">
            {project.highlights.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="st-stack st-mono">{project.stack.join(" · ")}</p>
          <div className="st-row-links">
            <TextLink href={`/projects/${project.slug}`}>How it works</TextLink>
            <TextLink href={project.links.repo} external>
              GitHub
            </TextLink>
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
          </div>
        </article>
        {rest.map(({ project: p }) => (
          <Link key={p.slug} href={`/projects/${p.slug}`} className="st-project-row">
            <span className="st-project-row-name">{p.name}</span>
            <span className="st-project-row-text">
              {p.tagline}
              {p.statusNote ? <span className="st-muted"> {p.statusNote}</span> : null}
            </span>
            <ArrowRight className="st-row-arrow" aria-hidden="true" />
          </Link>
        ))}
      </div>
    </>
  );
}

export function WritingChapter({ posts, nowItems }: { posts: ChapterPost[]; nowItems: Now["items"] }) {
  return (
    <>
      <ChapterTitle id="writing" lede="Long-form notes on database migrations, queues and retrieval for coding agents.">
        Writing
      </ChapterTitle>
      <div className="st-chapter-body">
        <ul className="st-posts">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`} className="st-post">
                <span className="st-post-meta st-mono">
                  <time dateTime={post.pubDate}>{monthYear(post.pubDate)}</time> · {post.readingTime} min
                </span>
                <span className="st-post-title">{post.title}</span>
                <span className="st-post-desc">{post.description}</span>
              </Link>
            </li>
          ))}
        </ul>
        {nowItems.length > 0 && (
          <div className="st-now">
            <h3>Now</h3>
            <ul>
              {nowItems.map((item) => (
                <li key={`${item.date}-${item.text}`}>
                  <time className="st-mono" dateTime={item.date}>
                    {item.date}
                  </time>
                  <span>{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="st-row-links">
          <TextLink href="/blog">All writing</TextLink>
          <TextLink href="/rss.xml">RSS</TextLink>
        </div>
      </div>
    </>
  );
}

export function ContactChapter({ profile }: { profile: Profile }) {
  const channels = [
    { label: "Email", href: `mailto:${profile.email}`, external: false },
    { label: "GitHub", href: profile.social.github, external: true },
    { label: "LinkedIn", href: profile.social.linkedin, external: true },
    { label: "X", href: profile.social.x, external: true },
  ];

  return (
    <>
      <ChapterTitle id="contact" lede="New posts by email, or write to me directly.">
        Contact
      </ChapterTitle>
      <div className="st-chapter-body">
        <div id="newsletter" className="st-newsletter">
          <h3 className="st-newsletter-title">New posts, by email.</h3>
          <p>Notes on backend systems, infrastructure and the tooling behind AI coding agents. No spam, ever.</p>
          <Newsletter source="home" />
        </div>
        <ul className="st-channels">
          {channels.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                className="st-channel"
                {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <span>{c.label}</span>
                <ArrowUpRight aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

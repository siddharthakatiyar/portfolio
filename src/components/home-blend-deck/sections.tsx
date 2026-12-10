import Link from "next/link";
import { Newsletter } from "@/components/newsletter";
import type { Experience, Profile, Project } from "@/content";
import type { ProjectStats } from "@/lib/integrations";
import styles from "./deck.module.css";
import { ChapterHeading } from "./chapter-heading";
import { CHAPTERS } from "./chapters";
import { PinnedChapter } from "./pinned-chapter";
import { RetrievalGraph } from "./retrieval-graph";

export interface DeckPost {
  slug: string;
  title: string;
  description: string;
  pubDate: string;
  readingTime: number;
}

function monthYear(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
}

function compact(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}

/* ---------- 01 Hello: type only ---------- */

export function HelloChapter({ profile }: { profile: Profile }) {
  return (
    <section id="hello" aria-labelledby="hello-heading" data-snap className={`${styles.chapter} ${styles.hero}`}>
      <p className={styles.heroLabel}>
        <span className={styles.num} aria-hidden="true">
          01
        </span>
        <span className={styles.heroLabelText}>Hello, I&apos;m {profile.name}.</span>
      </p>

      <h1 id="hello-heading" className={styles.statement}>
        {profile.heroHeading}
      </h1>

      <div className={styles.heroFoot}>
        <div>
          <p className={styles.heroSub}>{profile.heroSubheading}</p>
          <div className={styles.heroLinks}>
            <Link href="/about" className={styles.link}>
              About me
            </Link>
            <a href={profile.resumePath} className={styles.link}>
              Résumé (PDF)
            </a>
          </div>
        </div>
        <nav aria-label="Chapters on this page">
          <ol className={styles.contents}>
            {CHAPTERS.slice(1).map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`}>
                  <span className={styles.contentsNum} aria-hidden="true">
                    {c.num}
                  </span>
                  <span className={styles.contentsTitle}>{c.label}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </section>
  );
}

/* ---------- 02 Work: sideways through Jsmon, Cisco, Fidelity, Siemens ---------- */

export function WorkChapter({ experience, profile }: { experience: Experience[]; profile: Profile }) {
  const steps = experience.map((job) => job.company.split(" ")[0]);
  return (
    <PinnedChapter
      id="work"
      steps={steps}
      stripClassName={styles.workStrip}
      aside={
        <>
          <Link href="/about" className={styles.link}>
            Full history
          </Link>
          <a href={profile.resumePath} className={styles.link}>
            Résumé (PDF)
          </a>
        </>
      }
    >
      {experience.map((job, i) => {
        const current = i === 0;
        // The current role has six long bullets; four of them carry the story on one screen.
        const bullets = current ? [0, 2, 3, 4].map((k) => job.highlights[k]).filter(Boolean) : job.highlights;
        return (
          <article key={job.company} aria-labelledby={`work-${i}-title`} className="contents">
            <p className={styles.cardMeta}>
              <span className={styles.cardIndex} aria-hidden="true">
                {i + 1}/{experience.length}
              </span>
              <span>{job.period}</span>
            </p>
            <h3 id={`work-${i}-title`} className={styles.company}>
              <a href={job.url} target="_blank" rel="noopener noreferrer">
                {job.company}
              </a>
            </h3>
            <p className={styles.role}>{job.role}</p>
            <ul className={`${styles.bullets} ${current ? styles.bulletsWide : ""}`}>
              {bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
            <p className={styles.stack}>{job.skills.join(", ")}</p>
          </article>
        );
      })}
    </PinnedChapter>
  );
}

/* ---------- 03 Open source: ContextOS, drawn ---------- */

export function OpenSourceChapter({
  projects,
}: {
  projects: Array<{ project: Project; stats: ProjectStats }>;
}) {
  const lead = projects.find((p) => p.project.featured) ?? projects[0];
  const others = projects.filter((p) => p !== lead);
  if (!lead) return null;
  const { project, stats } = lead;

  return (
    <section id="open-source" aria-labelledby="open-source-heading" data-snap className={styles.chapter}>
      <ChapterHeading id="open-source" />

      <div className={styles.oss}>
        <div>
          <h3 className={styles.ossName}>
            <Link href={`/projects/${project.slug}`} className="hover:text-[var(--accent)]">
              {project.name}
            </Link>
          </h3>
          <p className={styles.ossTagline}>{project.tagline}</p>
          <p className={styles.ossSummary}>{project.summary}</p>
          {(stats.repo || stats.npm?.version) && (
            <p className={styles.ossStats}>
              {stats.repo && <span>{compact(stats.repo.stars)} stars on GitHub</span>}
              {stats.npm?.version && <span>npm v{stats.npm.version}</span>}
            </p>
          )}
          <div className={styles.ossLinks}>
            <Link href={`/projects/${project.slug}`} className={styles.link}>
              Case study
            </Link>
            <a href={project.links.repo} target="_blank" rel="noopener noreferrer" className={styles.link}>
              Source on GitHub
            </a>
            {project.links.docs && (
              <a href={project.links.docs} target="_blank" rel="noopener noreferrer" className={styles.link}>
                Docs
              </a>
            )}
          </div>
          {others.length > 0 && (
            <p className={styles.ossAlso}>
              Also in the open:{" "}
              {others.map(({ project: p }, i) => (
                <span key={p.slug}>
                  {i > 0 && ", "}
                  <Link href={`/projects/${p.slug}`} className={styles.link}>
                    {p.name}
                  </Link>
                  , {p.tagline.charAt(0).toLowerCase() + p.tagline.slice(1)}
                  {p.statusNote ? ` (${p.statusNote.replace(/\.$/, "").toLowerCase()})` : ""}
                </span>
              ))}
              .{" "}
              <Link href="/projects" className={styles.link}>
                All projects
              </Link>
            </p>
          )}
        </div>
        <RetrievalGraph />
      </div>
    </section>
  );
}

/* ---------- 04 Writing: sideways through the posts ---------- */

export function WritingChapter({ posts }: { posts: DeckPost[] }) {
  return (
    <PinnedChapter
      id="writing"
      steps={posts.map((p) => p.title.split(":")[0])}
      stripClassName={styles.writingStrip}
      aside={
        <>
          <Link href="/blog" className={styles.link}>
            All posts
          </Link>
          <a href="/rss.xml" className={styles.link}>
            RSS
          </a>
        </>
      }
    >
      {posts.map((post, i) => (
        <article key={post.slug} aria-labelledby={`post-${i}-title`} className="contents">
          <p className={styles.cardMeta}>
            <span className={styles.cardIndex} aria-hidden="true">
              {i + 1}/{posts.length}
            </span>
            <time dateTime={post.pubDate}>{monthYear(post.pubDate)}</time>
            <span>{post.readingTime} min read</span>
          </p>
          <h3 id={`post-${i}-title`} className={styles.postTitle}>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h3>
          <p className={styles.postDesc}>{post.description}</p>
        </article>
      ))}
    </PinnedChapter>
  );
}

/* ---------- 05 Contact ---------- */

export function ContactChapter({ profile }: { profile: Profile }) {
  const codeforces = profile.honors.find((h) => h.link.includes("codeforces"));
  const channels = [
    { label: "Email", meta: "Write to me directly", href: `mailto:${profile.email}`, external: false },
    { label: "GitHub", meta: "siddharthakatiyar", href: profile.social.github, external: true },
    { label: "LinkedIn", meta: "Profile", href: profile.social.linkedin, external: true },
    { label: "X", meta: profile.twitterHandle, href: profile.social.x, external: true },
    ...(codeforces
      ? [{ label: "Codeforces", meta: codeforces.title, href: codeforces.link, external: true }]
      : []),
  ];

  return (
    <section id="contact" aria-labelledby="contact-heading" data-snap className={styles.chapter}>
      <ChapterHeading id="contact" />
      <div className={styles.contact}>
        <div id="newsletter" className="scroll-mt-24">
          <p className={styles.contactLead}>New posts, by email.</p>
          <p className={styles.contactText}>
            Notes on backend systems, infrastructure and the tooling behind AI coding agents. No spam, ever.
          </p>
          <div className={styles.newsletter}>
            <Newsletter source="home" />
          </div>
        </div>
        <ul className={styles.channels} aria-label="Elsewhere">
          {channels.map((c) => (
            <li key={c.label}>
              <a
                href={c.href}
                target={c.external ? "_blank" : undefined}
                rel={c.external ? "noopener noreferrer" : undefined}
              >
                <span className={styles.channelLabel}>{c.label}</span>
                <span className={styles.channelMeta}>{c.meta}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

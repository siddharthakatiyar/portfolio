import Link from "next/link";
import { ProjectStatsRow } from "@/components/project-stats";
import type { ProjectStats } from "@/lib/integrations";
import type { Experience, Project } from "@/content";
import styles from "./home.module.css";

/**
 * Figures from the Jsmon entry in src/content/experience.ts (taken from the résumé).
 * Keep them in sync if that entry changes.
 */
const JSMON_FIGURES = [
  { value: "20+", unit: "", label: "services moved from MongoDB to PostgreSQL; largest table 1B+ rows" },
  { value: "95→44", unit: "%", label: "database CPU after PostgreSQL tuning under load" },
  { value: "98", unit: " GB", label: "freed by an index audit: 60 indexes dropped, 13 added" },
  { value: "55 s→0.6", unit: " ms", label: "workspace paging latency after the audit" },
];

function QueueDiagram() {
  const box = (x: number, w: number, label: string, accent = false, y = 30) => (
    <g key={label}>
      <rect
        className={accent ? styles.pipeBoxAccent : styles.pipeBox}
        x={x}
        y={y}
        width={w}
        height="40"
        rx="6"
      />
      <text x={x + w / 2} y={y + 24} textAnchor="middle">
        {label}
      </text>
    </g>
  );
  return (
    <svg
      className={styles.pipe}
      viewBox="0 0 480 140"
      role="img"
      aria-label="Distributed workers push writes onto Redis-backed queues; a central writer batches them into PostgreSQL, and failed messages go to a dead-letter queue."
    >
      <path className={styles.pipeLine} d="M88 50 H124 M226 50 H262 M364 50 H392" />
      <path className={styles.pipeDead} d="M175 70 V100" />
      {box(0, 88, "workers")}
      {box(124, 102, "redis queues")}
      {box(262, 102, "writer", true)}
      {box(392, 88, "postgres")}
      {box(124, 102, "dead-letter", false, 100)}
      <g style={{ "--run": "300px" } as React.CSSProperties}>
        <circle className={styles.pulse} cx="92" cy="50" r="3" />
        <circle className={styles.pulse} cx="92" cy="50" r="3" />
        <circle className={styles.pulse} cx="92" cy="50" r="3" />
      </g>
    </svg>
  );
}

export function PremiumWork({
  featured,
  others,
  role,
}: {
  featured: { project: Project; stats: ProjectStats }[];
  others: Project[];
  role: Experience;
}) {
  return (
    <section id="work" aria-labelledby="work-heading" className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.sectionHead}>
          <div>
            <span className={`${styles.index} ${styles.mono}`}>01 / Work</span>
            <h2 id="work-heading" className={styles.h2}>
              Selected work
            </h2>
          </div>
          <p className={`${styles.body} max-w-[40rem]`}>
            An open-source context engine for coding agents, and the backend work behind it at Jsmon:
            queues, PostgreSQL and the migrations between them.
          </p>
        </div>

        {featured.map(({ project, stats }) => (
          <article key={project.slug} className={styles.feature} aria-labelledby={`work-${project.slug}`}>
            <div className="flex flex-col gap-6">
              <p className={`${styles.meta} ${styles.mono}`}>
                <span>Open source</span>
                <span>{project.language}</span>
                {project.license ? <span>{project.license}</span> : null}
              </p>
              <h3 id={`work-${project.slug}`} className={styles.h3}>
                {project.name}
                <span className="block mt-2 text-[0.6em] leading-snug tracking-[-0.015em] text-[var(--muted)]">
                  {project.tagline}
                </span>
              </h3>
              <p className={styles.body}>{project.summary}</p>
              <div className={`${styles.statsRow} ${styles.mono}`}>
                <ProjectStatsRow stats={stats} />
              </div>
              <div className={styles.linkRow}>
                <Link href={`/projects/${project.slug}`} className={styles.link}>
                  Read the case study <span className={styles.arrow} aria-hidden="true">&rarr;</span>
                </Link>
                {project.links.repo ? (
                  <a href={project.links.repo} className={styles.link} target="_blank" rel="noopener noreferrer">
                    Source on GitHub
                  </a>
                ) : null}
                {project.links.docs ? (
                  <a href={project.links.docs} className={styles.link} target="_blank" rel="noopener noreferrer">
                    Docs
                  </a>
                ) : null}
                {project.links.npm ? (
                  <a href={project.links.npm} className={styles.link} target="_blank" rel="noopener noreferrer">
                    npm
                  </a>
                ) : null}
              </div>
            </div>
            <div>
              <ol className={styles.points}>
                {project.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ol>
              <ul className={`${styles.chips} ${styles.mono} mt-6`} aria-label="Stack">
                {project.stack.map((s) => (
                  <li key={s} className={styles.chip}>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}

        <article className={styles.story} aria-labelledby="work-jsmon">
          <div className="flex flex-col gap-6">
            <p className={`${styles.meta} ${styles.mono}`}>
              <span>{role.company}</span>
              <span>{role.period}</span>
            </p>
            <h3 id="work-jsmon" className={styles.h3}>
              Moving a scan pipeline from MongoDB to PostgreSQL
            </h3>
            <p className={styles.body}>
              I led the migration from design through execution, across 20+ services. Writes now go through
              a central PostgreSQL writer fed by Redis-backed queues, with batched SQL and controlled
              concurrency, so persistence is decoupled from the distributed workers.
            </p>
            <p className={styles.body}>
              Before it shipped, the backend was load-tested against a restored 969 GB production database
              with up to 5,000 simulated users.
            </p>
            <div className={styles.linkRow}>
              <Link href="/blog/mongodb-to-postgresql-migration" className={styles.link}>
                Read the migration write-up <span className={styles.arrow} aria-hidden="true">&rarr;</span>
              </Link>
              <Link href="/about" className={styles.link}>
                See the full role
              </Link>
            </div>
          </div>
          <div>
            <dl className={styles.figures}>
              {JSMON_FIGURES.map((f) => (
                <div key={f.label}>
                  <dt>{f.label}</dt>
                  <dd className={styles.mono}>
                    {f.value}
                    <span className={styles.unit}>{f.unit}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <QueueDiagram />
          </div>
        </article>

        {others.length > 0 ? (
          <div className={styles.also}>
            <p className={`${styles.body} max-w-[46rem]`}>
              <span className="text-[var(--ink)]">Also: </span>
              {others.map((p, i) => (
                <span key={p.slug}>
                  <Link href={`/projects/${p.slug}`} className={styles.link}>
                    {p.name}
                  </Link>
                  , {p.tagline.charAt(0).toLowerCase() + p.tagline.slice(1)}
                  {p.statusNote ? ` (${p.statusNote.replace(/\.$/, "").toLowerCase()})` : ""}
                  {i < others.length - 1 ? "; " : "."}
                </span>
              ))}
            </p>
            <Link href="/projects" className={`${styles.link} ${styles.mono} text-sm`}>
              All projects <span className={styles.arrow} aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        ) : null}
      </div>
    </section>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { Newsletter } from "@/components/newsletter";
import type { Experience, Project, Topic } from "@/content";
import { profile } from "@/content";
import type { ProjectStats } from "@/lib/integrations";
import type { Command } from "./commands";
import { martianMono } from "./font";
import { PromptDock } from "./prompt-dock";
import "./home-terminal.css";

export interface SessionPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  readingTime: number;
}

interface SessionProps {
  posts: SessionPost[];
  projects: { project: Project; stats: ProjectStats }[];
  experience: Experience[];
  topics: Topic[];
  now: { date: string; text: string }[];
  commands: Command[];
}

/**
 * A section is one command and its output. The command is decoration
 * (aria-hidden); the `# comment` after it is the real heading text, so the
 * page reads as plain headings to assistive tech and to non-technical readers.
 */
function Block({
  id,
  command,
  title,
  aside,
  children,
}: {
  id: string;
  command: string;
  title: string;
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="ht-block" tabIndex={-1}>
      <div className="ht-block-head">
        <h2 id={`${id}-h`} className="ht-cmdline">
          <span aria-hidden="true" className="ht-ps">
            ~ %
          </span>{" "}
          <span aria-hidden="true" className="ht-cmd">
            {command}
          </span>{" "}
          <span className="ht-comment">
            <span aria-hidden="true"># </span>
            {title}
          </span>
        </h2>
        {aside}
      </div>
      <div className="ht-out">{children}</div>
    </section>
  );
}

function MoreLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="ht-more">
      <span aria-hidden="true">cd </span>
      {children}
    </Link>
  );
}

function formatCount(n: number) {
  return n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k` : String(n);
}

export function Session({ posts, projects, experience, topics, now, commands }: SessionProps) {
  const current = experience[0];
  const school = profile.education[0];
  const ranked = profile.honors;

  return (
    <div className={`ht ${martianMono.variable}`}>
      <div className="ht-frame">
        {/* ── whoami ───────────────────────────────────────────── */}
        <header className="ht-hero" aria-labelledby="ht-title">
          <p className="ht-cmdline ht-hero-cmd" aria-hidden="true">
            <span className="ht-ps">~ %</span>{" "}
            <span className="ht-type" style={{ "--n": 6 } as React.CSSProperties}>
              whoami
            </span>
          </p>
          <p className="ht-whoami ht-reveal" style={{ "--d": 0 } as React.CSSProperties}>
            {profile.name}
          </p>
          <h1 id="ht-title" className="ht-title ht-reveal" style={{ "--d": 1 } as React.CSSProperties}>
            {profile.heroHeading}
          </h1>

          <dl className="ht-facts ht-reveal" style={{ "--d": 2 } as React.CSSProperties}>
            <div>
              <dt>role</dt>
              <dd>
                {profile.title} at{" "}
                <a href={profile.employer.url} target="_blank" rel="noopener noreferrer">
                  {profile.employer.name}
                </a>
                <span className="ht-dim"> since {current.period.split(" – ")[0]}</span>
              </dd>
            </div>
            <div>
              <dt>builds</dt>
              <dd>{profile.heroSubheading}</dd>
            </div>
            <div>
              <dt>focus</dt>
              <dd>{profile.interests.slice(0, 4).join(", ")}</dd>
            </div>
            <div>
              <dt>studied</dt>
              <dd>
                {school.degree}, {school.school}{" "}
                <span className="ht-dim">{school.period}</span>
              </dd>
            </div>
            <div>
              <dt>based</dt>
              <dd>{profile.location}</dd>
            </div>
          </dl>

          <nav aria-label="Profiles and résumé" className="ht-links ht-reveal" style={{ "--d": 3 } as React.CSSProperties}>
            <a href={profile.resumePath} className="ht-key ht-key-primary">
              résumé.pdf
            </a>
            <a href={profile.social.github} target="_blank" rel="noopener noreferrer" className="ht-key">
              github
            </a>
            <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer" className="ht-key">
              linkedin
            </a>
            <a href={profile.social.x} target="_blank" rel="noopener noreferrer" className="ht-key">
              x
            </a>
            <a href={`mailto:${profile.email}`} className="ht-key">
              email
            </a>
          </nav>
          <p className="ht-hint ht-reveal" style={{ "--d": 4 } as React.CSSProperties}>
            Scroll to read, or press <kbd>/</kbd> and type where you want to go.
          </p>
        </header>

        <div className="ht-grid">
          <div className="ht-main">
            {/* ── about ──────────────────────────────────────────── */}
            <Block id="about" command="cat about.txt" title="About" aside={<MoreLink href="/about">/about</MoreLink>}>
              {profile.bio.map((paragraph) => (
                <p key={paragraph} className="ht-prose">
                  {paragraph}
                </p>
              ))}
            </Block>

            {/* ── experience ─────────────────────────────────────── */}
            <Block id="experience" command="git log --graph" title="Experience">
              <ol className="ht-log">
                {experience.map((job, index) => {
                  const ref = job.company.split(" ")[0].toLowerCase();
                  return (
                    <li key={job.company} className="ht-commit">
                      <p className="ht-commit-head">
                        <span className="ht-when">{job.period}</span>{" "}
                        {index === 0 ? (
                          <span className="ht-ref">
                            (<span className="ht-head">HEAD</span> <span aria-hidden="true">-&gt;</span>
                            <span className="sr-only">current role,</span> {ref})
                          </span>
                        ) : (
                          <span className="ht-ref ht-ref-old">({ref})</span>
                        )}
                      </p>
                      <h3 className="ht-commit-title">
                        {job.role}{" "}
                        <span className="ht-at">
                          at{" "}
                          <a href={job.url} target="_blank" rel="noopener noreferrer">
                            {job.company}
                          </a>
                        </span>
                      </h3>
                      <ul className="ht-bullets">
                        {job.terminalBullets.map((bullet) => (
                          <li key={bullet}>{bullet}</li>
                        ))}
                      </ul>
                      {job.highlights.length > job.terminalBullets.length && (
                        <details className="ht-details">
                          <summary>
                            <span aria-hidden="true">git show </span>
                            {ref}
                            <span className="ht-dim"> (full notes)</span>
                          </summary>
                          <ul className="ht-bullets ht-bullets-full">
                            {job.highlights.map((highlight) => (
                              <li key={highlight}>{highlight}</li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </li>
                  );
                })}
                <li className="ht-commit ht-root">
                  <p className="ht-commit-head">
                    <span className="ht-when">{school.period}</span>{" "}
                    <span className="ht-ref ht-ref-old">(root)</span>
                  </p>
                  <h3 className="ht-commit-title">
                    {school.degree} <span className="ht-at">at {school.school}</span>
                  </h3>
                </li>
              </ol>
            </Block>

            {/* ── projects ───────────────────────────────────────── */}
            <Block
              id="projects"
              command="ls -l projects/"
              title="Open-source projects"
              aside={<MoreLink href="/projects">/projects</MoreLink>}
            >
              <ul className="ht-ls">
                {projects.map(({ project, stats }) => (
                  <li key={project.slug} className="ht-entry">
                    <p className="ht-entry-meta">
                      <span className={`ht-status ht-status-${project.status}`}>{project.status}</span>
                      <span>{project.language}</span>
                      {stats.repo && stats.repo.stars > 0 && <span>{formatCount(stats.repo.stars)} stars</span>}
                      {stats.npm?.version && <span>v{stats.npm.version}</span>}
                    </p>
                    <h3 className="ht-entry-title">
                      <Link href={`/projects/${project.slug}`}>
                        {project.name}
                        <span aria-hidden="true">/</span>
                      </Link>
                    </h3>
                    <p className="ht-entry-line">{project.tagline}</p>
                    <p className="ht-entry-desc">{project.summary}</p>
                    <p className="ht-entry-links">
                      <a href={project.links.repo} target="_blank" rel="noopener noreferrer">
                        source<span className="sr-only"> code for {project.name}</span>
                      </a>
                      {project.links.docs && (
                        <a href={project.links.docs} target="_blank" rel="noopener noreferrer">
                          docs<span className="sr-only"> for {project.name}</span>
                        </a>
                      )}
                      {project.links.npm && (
                        <a href={project.links.npm} target="_blank" rel="noopener noreferrer">
                          npm<span className="sr-only"> package for {project.name}</span>
                        </a>
                      )}
                    </p>
                  </li>
                ))}
              </ul>
            </Block>

            {/* ── writing ────────────────────────────────────────── */}
            <Block
              id="writing"
              command="ls -t writing/"
              title="Latest writing"
              aside={<MoreLink href="/blog">/blog</MoreLink>}
            >
              <ul className="ht-ls">
                {posts.map((post) => (
                  <li key={post.slug} className="ht-entry">
                    <p className="ht-entry-meta">
                      <time dateTime={post.date}>{post.date}</time>
                      <span>{post.readingTime} min read</span>
                    </p>
                    <h3 className="ht-entry-title">
                      <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                    </h3>
                    <p className="ht-entry-desc">{post.description}</p>
                  </li>
                ))}
              </ul>
            </Block>

            {now.length > 0 && (
              <Block id="now" command="cat now.md" title="Now" aside={<MoreLink href="/now">/now</MoreLink>}>
                <ul className="ht-now">
                  {now.map((item) => (
                    <li key={`${item.date}-${item.text}`}>
                      <time dateTime={item.date}>{item.date}</time>
                      <span>{item.text}</span>
                    </li>
                  ))}
                </ul>
              </Block>
            )}

            {/* ── topics ─────────────────────────────────────────── */}
            <Block id="topics" command="tree topics/" title="What I write about" aside={<MoreLink href="/topics">/topics</MoreLink>}>
              <ul className="ht-tree">
                {topics.map((topic) => (
                  <li key={topic.slug}>
                    <Link href={`/topics/${topic.slug}`}>{topic.name}</Link>
                    <span className="ht-dim">{topic.short}</span>
                  </li>
                ))}
              </ul>
            </Block>
          </div>

          {/* ── side pane ────────────────────────────────────────── */}
          <aside className="ht-pane" aria-label="Stack and rankings">
            <Block id="stack" command="cat stack.toml" title="Stack">
              <dl className="ht-toml">
                {(
                  [
                    ["languages", profile.skills.languages],
                    ["infrastructure", profile.skills.infrastructure],
                    ["cloud", profile.skills.cloud],
                  ] as const
                ).map(([key, items]) => (
                  <div key={key}>
                    <dt>
                      <span aria-hidden="true">[</span>
                      {key}
                      <span aria-hidden="true">]</span>
                    </dt>
                    <dd>{items.join("  ")}</dd>
                  </div>
                ))}
              </dl>
            </Block>

            <Block id="ranks" command="cat ranks.txt" title="Rankings and honours">
              <ul className="ht-ranks">
                {ranked.map((honor) => (
                  <li key={honor.title}>
                    {honor.link ? (
                      <a href={honor.link} target="_blank" rel="noopener noreferrer">
                        {honor.title}
                      </a>
                    ) : (
                      <span className="ht-rank-plain">{honor.title}</span>
                    )}
                    <span className="ht-dim">{honor.description}</span>
                  </li>
                ))}
              </ul>
            </Block>
          </aside>
        </div>

        {/* ── subscribe ──────────────────────────────────────────── */}
        <section id="newsletter" aria-labelledby="newsletter-h" className="ht-block ht-subscribe" tabIndex={-1}>
          <h2 id="newsletter-h" className="ht-cmdline">
            <span aria-hidden="true" className="ht-ps">
              ~ %
            </span>{" "}
            <span aria-hidden="true" className="ht-cmd">
              subscribe
            </span>{" "}
            <span className="ht-comment">
              <span aria-hidden="true"># </span>New posts, by email
            </span>
          </h2>
          <div className="ht-out ht-subscribe-body">
            <p className="ht-prose">
              Notes on backend systems, infrastructure and the tooling behind AI coding agents. No spam. Prefer a
              feed? Use <a href="/rss.xml">RSS</a>. Or just say hi by <a href={`mailto:${profile.email}`}>email</a>{" "}
              or on{" "}
              <a href={profile.social.x} target="_blank" rel="noopener noreferrer">
                X
              </a>
              .
            </p>
            <Newsletter source="home" className="ht-newsletter" />
          </div>
        </section>
      </div>

      <PromptDock commands={commands} />
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { Archivo, IBM_Plex_Mono } from "next/font/google";
import { experience, profile, type Project } from "@/content";
import type { ProjectStats } from "@/lib/integrations";
import "./workbench.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: "variable",
  variable: "--font-wb-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-wb-mono",
  display: "swap",
});

export interface HomePost {
  slug: string;
  title: string;
  description: string;
  pubDate: string;
  readingTime: number;
}

interface WorkbenchProps {
  posts: HomePost[];
  project: Project;
  stats: ProjectStats;
}

function formatPostDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

export function Workbench({ posts, project, stats }: WorkbenchProps) {
  const current = experience[0];
  const earlier = experience.slice(1);
  const stamps = [
    ...profile.skills.languages,
    ...profile.skills.infrastructure,
    ...profile.skills.cloud,
  ];

  const liveFacts = [
    stats.repo ? `${formatCount(stats.repo.stars)} GitHub stars` : null,
    stats.repo ? `${formatCount(stats.repo.forks)} forks` : null,
    stats.npm?.version ? `npm ${stats.npm.version}` : null,
    stats.npm?.weeklyDownloads != null
      ? `${formatCount(stats.npm.weeklyDownloads)} downloads last week`
      : null,
  ].filter((fact): fact is string => Boolean(fact));

  return (
    <div className={`workbench ${archivo.variable} ${plexMono.variable}`}>
      <div className="wb-frame">
        <p className="wb-mast">
          <span>Siddhartha Katiyar — home</span>
          <span>Backend &amp; infrastructure</span>
        </p>

        <div className="wb-bento">
          <section className="wb-tile wb-hero" aria-labelledby="home-heading">
            <p className="wb-kicker">
              {profile.title} · {profile.employer.name} · {profile.location}
            </p>
            <h1 id="home-heading" className="wb-name">
              {profile.name}
            </h1>
            <p className="wb-statement">{profile.heroHeading}</p>
            <p className="wb-lede">{profile.heroSubheading}</p>
            <div className="wb-actions">
              <a className="wb-btn" href="#now">
                Current role
              </a>
              <a className="wb-btn" href="#contextos">
                ContextOS
              </a>
              <a className="wb-btn" href="#writing">
                Latest writing
              </a>
            </div>
          </section>

          <section className="wb-tile wb-id" aria-labelledby="id-heading">
            <h2 id="id-heading" className="wb-sr">
              At a glance
            </h2>
            <div className="wb-id-layout">
              <Image
                src="/profile.jpeg"
                alt="Siddhartha Katiyar"
                width={640}
                height={640}
                priority
                className="wb-photo"
                sizes="(max-width: 959px) 128px, 360px"
              />
              <div>
                <p className="wb-label">Education</p>
                {profile.education.map((item) => (
                  <p className="wb-fact" key={item.school}>
                    <strong>{item.degree}</strong>
                    <br />
                    {item.school}
                    <br />
                    {item.period}
                  </p>
                ))}
                <p className="wb-fact">
                  <Link className="wb-text-link" href="/about">
                    Full about page
                  </Link>
                </p>
              </div>
            </div>
          </section>

          <section className="wb-tile wb-who" aria-labelledby="who-heading">
            <p className="wb-label">01 — Who</p>
            <h2 id="who-heading" className="wb-h2">
              The short version
            </h2>
            {profile.bio.map((paragraph) => (
              <p className="wb-body" key={paragraph}>
                {paragraph}
              </p>
            ))}
            <ul className="wb-stamps" aria-label="Tools and languages">
              {stamps.map((stamp) => (
                <li className="wb-stamp" key={stamp}>
                  {stamp}
                </li>
              ))}
            </ul>
          </section>

          <section className="wb-tile wb-role" id="now" aria-labelledby="role-heading">
            <p className="wb-label">02 — Now</p>
            <div className="wb-role-head">
              <h2 id="role-heading" className="wb-h2">
                <a className="wb-text-link" href={current.url} target="_blank" rel="noopener noreferrer">
                  {current.company}
                  <span aria-hidden="true"> ↗</span>
                  <span className="wb-sr"> (opens in a new tab)</span>
                </a>
              </h2>
              <p className="wb-period">{current.period}</p>
            </div>
            <p className="wb-body">{current.role}</p>
            <ul className="wb-list">
              {current.terminalBullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
            <div className="wb-earlier">
              <p className="wb-label">Earlier</p>
              {earlier.map((job) => (
                <p className="wb-earlier-row" key={job.company}>
                  <span>{job.terminalPeriod}</span>
                  <a href={job.url} target="_blank" rel="noopener noreferrer">
                    {job.company}
                    <span aria-hidden="true"> ↗</span>
                    <span className="wb-sr"> (opens in a new tab)</span>
                  </a>
                  <span>{job.role}</span>
                </p>
              ))}
            </div>
          </section>

          <section
            className="wb-tile wb-tile-accent wb-project"
            id="contextos"
            aria-labelledby="project-heading"
          >
            <p className="wb-label">03 — Featured</p>
            <div className="wb-project-top">
              <div>
                <h2 id="project-heading" className="wb-h2">
                  {project.name}
                </h2>
                <p className="wb-tagline">{project.tagline}</p>
              </div>
              <span className="wb-stamp">{project.status}</span>
            </div>
            <p className="wb-body">{project.summary}</p>
            <ul className="wb-list">
              {project.highlights.slice(0, 3).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {liveFacts.length > 0 && (
              <p className="wb-meta-row">
                {liveFacts.map((fact) => (
                  <span key={fact}>{fact}</span>
                ))}
              </p>
            )}
            <p className="wb-meta-row">
              {project.license ? <span>{project.license} license</span> : null}
              <span>{project.language}</span>
            </p>
            <div className="wb-actions">
              <Link className="wb-btn wb-btn-primary" href={`/projects/${project.slug}`}>
                Project page
              </Link>
              {project.links.repo && (
                <a className="wb-btn" href={project.links.repo} target="_blank" rel="noopener noreferrer">
                  Repository
                  <span className="wb-sr"> (opens in a new tab)</span>
                </a>
              )}
              {project.links.docs && (
                <a className="wb-btn" href={project.links.docs} target="_blank" rel="noopener noreferrer">
                  Docs
                  <span className="wb-sr"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </section>

          <section className="wb-tile wb-tile-lime wb-honors" aria-labelledby="honors-heading">
            <p className="wb-label">04 — Honours</p>
            <h2 id="honors-heading" className="wb-h2">
              Contest record
            </h2>
            {profile.honors.map((honor) => {
              const body = (
                <>
                  <span className="wb-honor-title">{honor.title}</span>
                  <span className="wb-honor-detail">{honor.description}</span>
                </>
              );
              if (!honor.link) {
                return (
                  <div className="wb-honor" key={honor.title}>
                    {body}
                  </div>
                );
              }
              return (
                <a
                  className="wb-honor"
                  key={honor.title}
                  href={honor.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {body}
                  <span className="wb-sr"> (opens in a new tab)</span>
                </a>
              );
            })}
          </section>

          <section className="wb-tile wb-writing" id="writing" aria-labelledby="writing-heading">
            <p className="wb-label">05 — Notebook</p>
            <div className="wb-role-head">
              <h2 id="writing-heading" className="wb-h2">
                Latest writing
              </h2>
              <Link className="wb-text-link" href="/blog">
                All posts
              </Link>
            </div>
            <div className="wb-posts">
              {posts.map((post, index) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className={index === 0 ? "wb-post wb-post-lead" : "wb-post"}
                >
                  <span className="wb-label">
                    {formatPostDate(post.pubDate)} · {post.readingTime} min
                  </span>
                  <span className="wb-post-title">{post.title}</span>
                  {index === 0 && <p>{post.description}</p>}
                </Link>
              ))}
            </div>
          </section>

          <section className="wb-tile wb-contact" id="contact" aria-labelledby="contact-heading">
            <p className="wb-label">06 — Contact</p>
            <h2 id="contact-heading" className="wb-h2">
              Say hello
            </h2>
            <p className="wb-body">
              Notes on databases, distributed systems and the plumbing behind AI coding agents live on
              this site. The résumé and the usual profiles are here too.
            </p>
            <div className="wb-contact-list">
              <a className="wb-btn wb-btn-primary" href={`mailto:${profile.email}`}>
                Email
              </a>
              <a className="wb-btn" href={profile.social.github} target="_blank" rel="noopener noreferrer">
                GitHub
                <span className="wb-sr"> (opens in a new tab)</span>
              </a>
              <a className="wb-btn" href={profile.social.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
                <span className="wb-sr"> (opens in a new tab)</span>
              </a>
              <a className="wb-btn" href={profile.social.x} target="_blank" rel="noopener noreferrer">
                X
                <span className="wb-sr"> (opens in a new tab)</span>
              </a>
              <a className="wb-btn" href={profile.resumePath}>
                Résumé
              </a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

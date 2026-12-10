import Link from "next/link";
import { Schibsted_Grotesk, Source_Serif_4 } from "next/font/google";
import { ArrowRight, ArrowUpRight, Download, Mail, MapPin } from "lucide-react";
import { Icons } from "@/components/icons";
import { experience, profile, type Project } from "@/content";
import type { Post } from "@/lib/blog";
import type { ProjectStats } from "@/lib/integrations";
import { siteConfig } from "@/lib/site";
import { emphasize } from "./emphasize";
import "./resume-home.css";

/* Homepage-only faces: a sober grotesk for the frame (names, headings, dates)
   and a reading serif for the bullets, which also prints well. */
const grotesk = Schibsted_Grotesk({
  subsets: ["latin"],
  variable: "--rs-font-frame",
  display: "swap",
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--rs-font-read",
  display: "swap",
});

const monthYear = new Intl.DateTimeFormat("en-GB", { month: "short", year: "numeric", timeZone: "UTC" });

function displayUrl(url: string) {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : monthYear.format(date);
}

interface ResumeHomeProps {
  posts: Post[];
  project?: Project;
  stats?: ProjectStats | null;
}

export function ResumeHome({ posts, project, stats }: ResumeHomeProps) {
  const [current] = experience;
  const statLine = [
    stats?.repo ? `${stats.repo.stars.toLocaleString("en-US")} GitHub stars` : null,
    stats?.npm?.version ? `npm v${stats.npm.version}` : null,
    stats?.npm?.weeklyDownloads != null
      ? `${stats.npm.weeklyDownloads.toLocaleString("en-US")} downloads last week`
      : null,
  ].filter(Boolean);

  return (
    <div className={`rsm ${grotesk.variable} ${serif.variable}`}>
      <header className="rsm-mast" aria-labelledby="rsm-name">
        <div className="rsm-mast-id">
          <h1 id="rsm-name" className="rsm-name">
            {profile.name}
          </h1>
          <p className="rsm-role">
            {profile.title} at{" "}
            <a href={profile.employer.url} target="_blank" rel="noopener noreferrer">
              {profile.employer.name}
            </a>
            <span className="rsm-role-sep" aria-hidden="true">
              {" "}
              /{" "}
            </span>
            <span className="rsm-role-area">Backend &amp; infrastructure</span>
          </p>
          <p className="rsm-lead">{profile.heroHeading}</p>
          <p className="rsm-summary">{profile.heroSubheading}</p>
          <div className="rsm-actions rsm-screen">
            <a className="rsm-btn" href={profile.resumePath}>
              <Download aria-hidden="true" />
              Download résumé <span className="rsm-btn-note">PDF</span>
            </a>
            <a className="rsm-btn rsm-btn-quiet" href={`mailto:${profile.email}`}>
              <Mail aria-hidden="true" />
              Email me
            </a>
          </div>
        </div>

        <address className="rsm-contact">
          <h2 className="rsm-sr">Contact</h2>
          <ul>
            <li>
              <Mail aria-hidden="true" />
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
            <li>
              <Icons.gitHub aria-hidden="true" />
              <a href={profile.social.github} target="_blank" rel="noopener noreferrer">
                {displayUrl(profile.social.github)}
              </a>
            </li>
            <li>
              <Icons.linkedin aria-hidden="true" />
              <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer">
                {displayUrl(profile.social.linkedin)}
              </a>
            </li>
            <li className="rsm-print">
              <ArrowUpRight aria-hidden="true" />
              <a href={siteConfig.url}>{displayUrl(siteConfig.url)}</a>
            </li>
            <li>
              <MapPin aria-hidden="true" />
              <span>{profile.location}</span>
            </li>
          </ul>
        </address>
      </header>

      <div className="rsm-body">
        <div className="rsm-main">
          <section className="rsm-section" aria-labelledby="rsm-experience">
            <h2 id="rsm-experience" className="rsm-h2">
              Experience
            </h2>
            <ol className="rsm-timeline">
              {experience.map((job) => (
                <li
                  key={`${job.company}-${job.period}`}
                  className="rsm-entry"
                  data-current={job === current && /present/i.test(job.period) ? "" : undefined}
                >
                  <p className="rsm-when">{job.period}</p>
                  <div className="rsm-what">
                    <h3 className="rsm-h3">{job.company}</h3>
                    <p className="rsm-title">{job.role}</p>
                    <ul className="rsm-bullets">
                      {job.highlights.map((item) => (
                        <li key={item}>{emphasize(item)}</li>
                      ))}
                    </ul>
                    {job.skills.length > 0 && (
                      <p className="rsm-stack">
                        <span className="rsm-sr">Stack: </span>
                        {job.skills.join(" · ")}
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {project && (
            <section className="rsm-section" aria-labelledby="rsm-oss">
              <div className="rsm-h2-row">
                <h2 id="rsm-oss" className="rsm-h2">
                  Open source
                </h2>
                <Link href="/projects" className="rsm-more rsm-screen">
                  All projects <ArrowRight aria-hidden="true" />
                </Link>
              </div>
              <article className="rsm-entry rsm-entry-flat" aria-labelledby="rsm-oss-name">
                <p className="rsm-when">
                  Author · {project.license ? `${project.license} licence` : "Open source"}
                </p>
                <div className="rsm-what">
                  <h3 id="rsm-oss-name" className="rsm-h3">
                    <Link href={`/projects/${project.slug}`}>{project.name}</Link>
                  </h3>
                  <p className="rsm-title">{project.tagline}</p>
                  <p className="rsm-para">{project.summary}</p>
                  <ul className="rsm-bullets">
                    {project.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <p className="rsm-stack">
                    <span className="rsm-sr">Stack: </span>
                    {project.stack.join(" · ")}
                  </p>
                  <ul className="rsm-links">
                    {project.links.repo && (
                      <li>
                        <a href={project.links.repo} target="_blank" rel="noopener noreferrer">
                          Source on GitHub <ArrowUpRight aria-hidden="true" />
                        </a>
                      </li>
                    )}
                    {project.links.docs && (
                      <li>
                        <a href={project.links.docs} target="_blank" rel="noopener noreferrer">
                          Documentation <ArrowUpRight aria-hidden="true" />
                        </a>
                      </li>
                    )}
                    {project.links.npm && (
                      <li className="rsm-screen">
                        <a href={project.links.npm} target="_blank" rel="noopener noreferrer">
                          npm package <ArrowUpRight aria-hidden="true" />
                        </a>
                      </li>
                    )}
                    <li className="rsm-screen">
                      <Link href={`/projects/${project.slug}`}>
                        Case study <ArrowRight aria-hidden="true" />
                      </Link>
                    </li>
                  </ul>
                  {statLine.length > 0 && <p className="rsm-stats rsm-screen">{statLine.join(" · ")}</p>}
                </div>
              </article>
            </section>
          )}

          {posts.length > 0 && (
            <section className="rsm-section" aria-labelledby="rsm-writing">
              <div className="rsm-h2-row">
                <h2 id="rsm-writing" className="rsm-h2">
                  Selected writing
                </h2>
                <Link href="/blog" className="rsm-more rsm-screen">
                  All writing <ArrowRight aria-hidden="true" />
                </Link>
              </div>
              <ol className="rsm-posts">
                {posts.map((post) => (
                  <li key={post.slug} className="rsm-entry rsm-entry-flat">
                    <p className="rsm-when">
                      <time dateTime={post.meta.pubDate}>{formatDate(post.meta.pubDate)}</time>
                    </p>
                    <div className="rsm-what">
                      <h3 className="rsm-h3 rsm-h3-post">
                        <Link href={`/blog/${post.slug}`}>{post.meta.title}</Link>
                      </h3>
                      {post.meta.description && <p className="rsm-para rsm-post-desc">{post.meta.description}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="rsm-side" aria-label="Skills, education and honors">
          <section className="rsm-section" aria-labelledby="rsm-skills">
            <h2 id="rsm-skills" className="rsm-h2">
              Skills
            </h2>
            <dl className="rsm-skills">
              <div>
                <dt>Languages</dt>
                <dd>{profile.skills.languages.join(", ")}</dd>
              </div>
              <div>
                <dt>Data &amp; infrastructure</dt>
                <dd>{profile.skills.infrastructure.join(", ")}</dd>
              </div>
              <div>
                <dt>Cloud</dt>
                <dd>{profile.skills.cloud.join(", ")}</dd>
              </div>
            </dl>
          </section>

          <section className="rsm-section" aria-labelledby="rsm-education">
            <h2 id="rsm-education" className="rsm-h2">
              Education
            </h2>
            <ul className="rsm-facts">
              {profile.education.map((item) => (
                <li key={item.school}>
                  <p className="rsm-fact-title">{item.degree}</p>
                  <p className="rsm-fact-body">{item.school}</p>
                  <p className="rsm-fact-meta">{item.period}</p>
                </li>
              ))}
            </ul>
          </section>

          <section className="rsm-section" aria-labelledby="rsm-honors">
            <h2 id="rsm-honors" className="rsm-h2">
              Honors
            </h2>
            <ul className="rsm-facts">
              {profile.honors.map((item) => (
                <li key={item.title}>
                  <p className="rsm-fact-title">
                    {item.link ? (
                      <a href={item.link} target="_blank" rel="noopener noreferrer">
                        {item.title}
                      </a>
                    ) : (
                      item.title
                    )}
                  </p>
                  <p className="rsm-fact-body">{item.description.replace(" — ", "; ")}</p>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      <section className="rsm-close rsm-screen" aria-labelledby="rsm-contact-heading">
        <h2 id="rsm-contact-heading" className="rsm-close-h">
          Get in touch
        </h2>
        <p className="rsm-close-p">
          Email is the quickest way to reach me. The résumé is also one file away, as a PDF.
        </p>
        <div className="rsm-actions">
          <a className="rsm-btn" href={`mailto:${profile.email}`}>
            <Mail aria-hidden="true" />
            {profile.email}
          </a>
          <a className="rsm-btn rsm-btn-quiet" href={profile.resumePath}>
            <Download aria-hidden="true" />
            Résumé <span className="rsm-btn-note">PDF</span>
          </a>
          <a className="rsm-btn rsm-btn-quiet" href={profile.social.linkedin} target="_blank" rel="noopener noreferrer">
            <Icons.linkedin aria-hidden="true" />
            LinkedIn
          </a>
          <a className="rsm-btn rsm-btn-quiet" href={profile.social.github} target="_blank" rel="noopener noreferrer">
            <Icons.gitHub aria-hidden="true" />
            GitHub
          </a>
        </div>
      </section>
    </div>
  );
}

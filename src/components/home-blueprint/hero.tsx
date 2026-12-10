import Link from "next/link";
import { experience, profile } from "@/content";

/** Sheet 00: the heading, and a drawing title block that says who drew it. */
export function BlueprintHero() {
  const current = experience[0];
  const school = profile.education[0];

  return (
    <section aria-labelledby="hero-heading" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end pt-10 md:pt-16">
      <div>
        <p className="bp-label mb-5 flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-(--bp-redline)" aria-hidden="true" />
          Sheet 00 · General arrangement
        </p>
        <h1
          id="hero-heading"
          className="bp-display text-[2.5rem] leading-[1.02] sm:text-6xl xl:text-[4.75rem] font-semibold tracking-[-0.02em] max-w-[16ch]"
        >
          {profile.heroHeading}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-(--bp-ink-2)">{profile.heroSubheading}</p>

        <ul className="mt-8 flex flex-wrap gap-3" aria-label="Start here">
          <li>
            <Link
              href="/blog"
              className="bp-mono inline-flex h-11 items-center gap-2 border border-(--bp-ink) bg-(--bp-ink) px-5 text-sm font-medium text-(--bp-paper) transition-[background-color,border-color,transform] duration-150 hover:border-(--bp-redline) hover:bg-(--bp-redline) active:scale-[0.97]"
            >
              Read the writing <span aria-hidden="true">→</span>
            </Link>
          </li>
          <li>
            <Link
              href="#projects"
              className="bp-mono inline-flex h-11 items-center gap-2 border border-(--bp-line) bg-(--bp-paper-raised) px-5 text-sm font-medium transition-[border-color,color,transform] duration-150 hover:border-(--bp-redline) hover:text-(--bp-redline) active:scale-[0.97]"
            >
              Inspect ContextOS <span aria-hidden="true">↓</span>
            </Link>
          </li>
          <li>
            <a
              href={profile.resumePath}
              className="bp-mono inline-flex h-11 items-center gap-2 px-3 text-sm font-medium underline decoration-(--bp-line) underline-offset-4 transition-colors hover:text-(--bp-redline)"
            >
              Résumé (PDF)
            </a>
          </li>
        </ul>
      </div>

      <div className="bp-titleblock bp-mono text-sm" role="group" aria-label="Title block">
        <div className="bp-titleblock__wide">
          <p className="bp-label">Drawn by</p>
          <p className="bp-display mt-0.5 text-2xl font-semibold leading-tight">{profile.name}</p>
        </div>
        <div className="bp-titleblock__wide">
          <p className="bp-label">Role</p>
          <p className="mt-0.5">{profile.title}</p>
        </div>
        <div>
          <p className="bp-label">At</p>
          <p className="mt-0.5">
            <a href={current.url} target="_blank" rel="noopener noreferrer" className="bp-link">
              {current.company}
            </a>
          </p>
        </div>
        <div>
          <p className="bp-label">Based</p>
          <p className="mt-0.5">{profile.location}</p>
        </div>
        {school ? (
          <div className="bp-titleblock__wide">
            <p className="bp-label">Education</p>
            <p className="mt-0.5">
              {school.degree} · {school.period}
            </p>
            <p className="mt-0.5 text-(--bp-ink-2)">{school.school}</p>
          </div>
        ) : null}
        <div>
          <p className="bp-label">Scale</p>
          <p className="mt-0.5">NTS</p>
        </div>
        <div>
          <p className="bp-label">Sheets</p>
          <p className="mt-0.5">00 – 06</p>
        </div>
      </div>
    </section>
  );
}

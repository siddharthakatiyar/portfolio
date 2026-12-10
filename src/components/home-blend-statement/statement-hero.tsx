import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import type { Experience, Profile } from "@/content";
import { RetrievalGraph } from "./retrieval-graph";

/**
 * Sets the statement word by word so each word can rise once on load. The closing clause
 * (from the last "AI" onwards) takes the accent: it is what the drawing beside it serves.
 * The h1's text content stays exactly profile.heroHeading.
 */
function Statement({ text }: { text: string }) {
  const words = text.split(" ");
  const accentFrom = words.lastIndexOf("AI");
  return (
    <>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className={`st-word${accentFrom >= 0 && i >= accentFrom ? " st-accent" : ""}`}>
            <span className="st-word-in" style={{ "--i": i } as React.CSSProperties}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

export function StatementHero({ profile, experience }: { profile: Profile; experience: Experience[] }) {
  const interned = experience
    .slice(1)
    .map((job) => job.company.replace(/ (Systems|International)$/, ""))
    .join(", ");

  return (
    <section aria-labelledby="home-title" className="st-hero">
      <div className="st-wrap st-hero-grid">
        <div className="st-hero-copy">
          <h1 id="home-title" className="st-h1">
            <Statement text={profile.heroHeading} />
          </h1>
          <p className="st-hero-sub st-enter">{profile.heroSubheading}</p>
          <div className="st-hero-actions st-enter">
            <Link href="/projects/contextos" className="st-btn st-btn-solid">
              See how ContextOS works
              <ArrowRight aria-hidden="true" />
            </Link>
            <Link href="/blog" className="st-btn st-btn-line">
              Read the writing
            </Link>
          </div>
        </div>
        <figure className="st-hero-visual st-enter-settle">
          <RetrievalGraph />
          <figcaption className="st-caption">
            ContextOS, my open-source context engine, answering one question.
          </figcaption>
        </figure>
      </div>
      <div className="st-wrap st-hero-foot">
        <p>
          <strong>{profile.name}</strong>, {profile.title.toLowerCase()} at {profile.employer.name}. Led a
          MongoDB → PostgreSQL migration across 20+ services; interned at {interned}.
        </p>
        <p className="st-scroll-cue st-mono" aria-hidden="true">
          <ArrowDown /> Work, open source, writing, contact
        </p>
      </div>
    </section>
  );
}

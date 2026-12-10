import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";
import { ContextOSGraph } from "./contextos-graph";

interface GraphHeroProps {
  name: string;
  title: string;
  employerName: string;
  employerUrl: string;
  location: string;
  subheading: string;
}

/**
 * Screen 1 (full-screen snap-start):
 * Sets profile.heroHeading in monumental variable-font Anybody display type
 * with a clean one-time masked line-rise entrance (no scroll-linked morphing),
 * paired with the ContextOS retrieval graph running as a quiet architectural
 * side/background layer that connects straight down into the chapter traversal.
 */
export function GraphHero({
  name,
  title,
  employerName,
  employerUrl,
  location,
  subheading,
}: GraphHeroProps) {
  return (
    <section
      aria-labelledby="home-hero-heading"
      className="lg-hero snap-start snap-always"
    >
      <div className="container mx-auto max-w-screen-2xl px-5 md:px-10 flex-1 flex flex-col justify-between gap-6 lg:gap-8">
        {/* Top identity & coordinates strip */}
        <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--lg-rule)] pb-3.5 text-xs uppercase tracking-[0.08em] text-[var(--lg-muted)] lg-font-mono">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-semibold text-[var(--lg-ink)]">{name}</span>
            <span aria-hidden="true">/</span>
            <span>
              {title} at{" "}
              <Link
                href={employerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--lg-ink)] underline decoration-[var(--lg-rule-strong)] underline-offset-4 hover:decoration-[var(--lg-accent)] transition-colors"
              >
                {employerName}
              </Link>
            </span>
            <span className="hidden sm:inline" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline">{location}</span>
          </div>

          <div className="hidden md:flex items-center gap-2 text-[11px] tracking-[0.09em]">
            <span className="lg-node-pip" aria-hidden="true" />
            <span>node 00 / 04</span>
            <span aria-hidden="true">·</span>
            <span className="text-[var(--lg-ink-soft)]">query → traversal</span>
          </div>
        </header>

        {/* Center composition: Monumental expressive type + quiet ContextOS graph layer */}
        <div className="lg-hero-stage">
          {/* Quiet architectural ContextOS layer (background/side on lg+, inline compact below on mobile) */}
          <div className="lg-hero-graph-layer">
            <ContextOSGraph />
          </div>

          {/* Foreground typographic statement with scrim protection */}
          <div className="lg-hero-copy">
            <h1 id="home-hero-heading" className="lg-hero-h1">
              <span className="lg-hero-line">
                <span className="lg-hero-line-rise lg-hero-l1">Backend systems,</span>
              </span>{" "}
              <span className="lg-hero-line">
                <span className="lg-hero-line-rise lg-hero-l2">and the infrastructure</span>
              </span>{" "}
              <span className="lg-hero-line">
                <span className="lg-hero-line-rise lg-hero-l3">
                  AI agents run on<span className="text-[var(--lg-accent)]">.</span>
                </span>
              </span>
            </h1>

            <p className="lg-hero-sub lg-fade-rise text-pretty">
              {subheading}
            </p>

            <div className="lg-hero-actions lg-fade-rise">
              <Link href="/projects/contextos" className="lg-cta-primary group">
                <span>Explore ContextOS</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
              <Link href="/blog" className="lg-cta-ghost">
                Read the writing
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom proof line + live stem descending into Chapter 01 */}
        <div className="relative flex flex-wrap items-center justify-between gap-4 border-t border-[var(--lg-rule)] pt-3.5 text-xs text-[var(--lg-muted)] lg-font-mono">
          <p className="leading-relaxed">
            MongoDB → PostgreSQL across 20+ services · Formerly Cisco, Fidelity &amp; Siemens
          </p>

          <a
            href="#chapter-work"
            className="inline-flex items-center gap-2 uppercase tracking-[0.08em] text-[var(--lg-ink)] hover:text-[var(--lg-accent-text)] transition-colors"
          >
            <span>01 Work</span>
            <ArrowDown className="h-3.5 w-3.5 text-[var(--lg-accent)]" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}

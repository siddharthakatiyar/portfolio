"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowDown, ArrowRight } from "lucide-react";

interface KineticHeroProps {
  name: string;
  title: string;
  employerName: string;
  employerUrl: string;
  location: string;
  subheading: string;
}

const PHASES = [
  { id: "01", label: "Systems" },
  { id: "02", label: "Infrastructure" },
  { id: "03", label: "AI Agents" },
] as const;

export function KineticHero({
  name,
  title,
  employerName,
  employerUrl,
  location,
  subheading,
}: KineticHeroProps) {
  const trackRef = useRef<HTMLElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const axisReadoutRef = useRef<HTMLSpanElement>(null);
  const phaseDotsRef = useRef<Array<HTMLSpanElement | null>>([]);

  useEffect(() => {
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedQuery.matches) return;

    let rafId = 0;

    const update = () => {
      rafId = 0;

      // Global page progress hairline
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pageP = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.setProperty("--k-page-p", pageP.toFixed(4));
      }

      // Hero sticky scroll progress (0 -> 1)
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const headerOffset = 56; // 3.5rem sticky header
      const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - headerOffset));
      const raw = (headerOffset - rect.top) / scrollable;
      const p = Math.min(1, Math.max(0, raw));
      // Smooth bell peaking at p = 0.5 for middle line expansion
      const mid = Math.max(0, 1 - Math.abs(p * 2 - 1));

      track.style.setProperty("--hero-p", p.toFixed(4));
      track.style.setProperty("--hero-mid", mid.toFixed(4));

      // Zero-rerender typographic axis telemetry update
      const activeIndex = p < 0.33 ? 0 : p < 0.68 ? 1 : 2;
      phaseDotsRef.current.forEach((dot, idx) => {
        if (dot) dot.dataset.active = idx === activeIndex ? "true" : "false";
      });

      if (axisReadoutRef.current) {
        const wght = Math.round(840 - p * 440);
        const wdth = Math.round(114 - p * 34);
        const pct = String(Math.round(p * 100)).padStart(2, "0");
        axisReadoutRef.current.textContent = `WGHT ${wght} · WDTH ${wdth} · ${pct}%`;
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });

    const onReduceChange = () => {
      if (reducedQuery.matches) {
        window.cancelAnimationFrame(rafId);
        trackRef.current?.style.setProperty("--hero-p", "0");
        trackRef.current?.style.setProperty("--hero-mid", "0");
      } else {
        schedule();
      }
    };
    reducedQuery.addEventListener("change", onReduceChange);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reducedQuery.removeEventListener("change", onReduceChange);
    };
  }, []);

  return (
    <>
      <div className="k-global-progress" aria-hidden="true">
        <div ref={progressBarRef} className="k-global-progress-bar" />
      </div>

      <section ref={trackRef} className="k-hero-track" aria-label="Introduction">
        <div className="k-hero-stage container mx-auto max-w-screen-2xl px-5 md:px-10">
          {/* Top identity & kinetic axis bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--k-rule)] pb-4 text-xs tracking-[0.08em] uppercase text-[var(--k-muted)] k-font-mono">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-semibold text-[var(--k-ink)]">{name}</span>
              <span aria-hidden="true">/</span>
              <span>
                {title} at{" "}
                <Link
                  href={employerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--k-ink)] underline decoration-[var(--k-rule-strong)] underline-offset-4 hover:decoration-[var(--k-accent)] transition-colors"
                >
                  {employerName}
                </Link>
              </span>
              <span className="hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline">{location}</span>
            </div>

            <div className="k-motion-only hidden lg:flex items-center gap-5" aria-hidden="true">
              <div className="flex items-center gap-3">
                {PHASES.map((phase, idx) => (
                  <span key={phase.id} className="inline-flex items-center gap-1.5">
                    <span
                      ref={(el) => {
                        phaseDotsRef.current[idx] = el;
                      }}
                      className="k-phase-dot"
                      data-active={idx === 0 ? "true" : "false"}
                    />
                    <span>{phase.label}</span>
                  </span>
                ))}
              </div>
              <span ref={axisReadoutRef} className="text-[var(--k-accent-text)] min-w-[14.5rem] text-right">
                WGHT 840 · WDTH 114 · 00%
              </span>
            </div>
          </div>

          {/* Centerpiece: Type-as-Hero Monumental Display H1 */}
          <div className="my-auto py-8 lg:py-6">
            <h1 className="k-hero-h1">
              <span className="k-hero-line">
                <span className="k-hero-line-rise">
                  <span className="k-hero-line-kinetic">Backend systems,</span>
                </span>
              </span>{" "}
              <span className="k-hero-line">
                <span className="k-hero-line-rise">
                  <span className="k-hero-line-kinetic">and the infrastructure</span>
                </span>
              </span>{" "}
              <span className="k-hero-line">
                <span className="k-hero-line-rise">
                  <span className="k-hero-line-kinetic">
                    <span className="k-hero-accent-phrase">AI agents</span> run on.
                  </span>
                </span>
              </span>
            </h1>
          </div>

          {/* Bottom editorial lead, CTAs, and scroll cue */}
          <div className="k-fade-rise grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end border-t border-[var(--k-rule)] pt-5">
            <p className="lg:col-span-5 text-base md:text-lg leading-[1.55] text-[var(--k-ink-soft)] max-w-[46ch] text-pretty">
              {subheading}
            </p>

            <div className="lg:col-span-5 flex flex-wrap items-center gap-3">
              <Link href="/blog" className="k-cta-primary">
                <span>Read the writing</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/projects" className="k-cta-ghost">
                <span>See the projects</span>
              </Link>
              <Link
                href="#newsletter"
                className="px-2 py-2 text-sm font-medium text-[var(--k-muted)] hover:text-[var(--k-accent-text)] underline underline-offset-4 decoration-[var(--k-rule-strong)] transition-colors"
              >
                Subscribe
              </Link>
            </div>

            <div className="k-motion-only hidden lg:flex lg:col-span-2 items-center justify-end gap-2 text-xs uppercase tracking-[0.08em] text-[var(--k-muted)] k-font-mono">
              <span>Scroll to re-set</span>
              <ArrowDown className="h-3.5 w-3.5 text-[var(--k-accent)]" aria-hidden="true" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

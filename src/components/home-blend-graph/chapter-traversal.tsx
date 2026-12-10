"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Experience, Now, Profile } from "@/content";
import {
  ContactChapter,
  OpenSourceChapter,
  WorkChapter,
  WritingChapter,
  type ProjectWithStats,
  type SerializedPost,
} from "./chapters-content";

interface ChapterTraversalProps {
  experience: Experience[];
  projectsWithStats: ProjectWithStats[];
  posts: SerializedPost[];
  nowItems: Now["items"];
  profile: Profile;
}

const CHAPTERS = [
  { id: "chapter-work", num: "01", label: "Work", verb: "search" },
  { id: "chapter-open-source", num: "02", label: "Open source", verb: "expand" },
  { id: "chapter-writing", num: "03", label: "Writing", verb: "rank" },
  { id: "chapter-contact", num: "04", label: "Contact", verb: "compile" },
] as const;

const PIN_MEDIA = "(min-width: 1024px) and (min-height: 640px)";
const REDUCED_MEDIA = "(prefers-reduced-motion: reduce)";
const HEADER_HEIGHT = 56;

export function ChapterTraversal({
  experience,
  projectsWithStats,
  posts,
  nowItems,
  profile,
}: ChapterTraversalProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const snapStopRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);

  const isHorizontalPinned = useCallback(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia(PIN_MEDIA).matches &&
      !window.matchMedia(REDUCED_MEDIA).matches
    );
  }, []);

  const jumpToChapter = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, index));
      const reduced = window.matchMedia(REDUCED_MEDIA).matches;
      const behavior: ScrollBehavior = reduced ? "auto" : "smooth";

      if (isHorizontalPinned()) {
        const stop = snapStopRefs.current[clamped];
        if (stop) {
          const top = Math.round(stop.getBoundingClientRect().top + window.scrollY - HEADER_HEIGHT);
          window.scrollTo({ top, behavior });
          return;
        }
        const track = trackRef.current;
        if (track) {
          const trackTop = track.getBoundingClientRect().top + window.scrollY;
          const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - HEADER_HEIGHT));
          const targetY = trackTop - HEADER_HEIGHT + (clamped / (CHAPTERS.length - 1)) * scrollable;
          window.scrollTo({ top: targetY, behavior });
        }
      } else {
        const targetEl = document.getElementById(CHAPTERS[clamped].id);
        targetEl?.scrollIntoView({ behavior });
      }
    },
    [isHorizontalPinned]
  );

  // Scroll-linked horizontal strip translation + live graph edge traversal
  useEffect(() => {
    const pinQuery = window.matchMedia(PIN_MEDIA);
    const reducedQuery = window.matchMedia(REDUCED_MEDIA);
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;

      if (!pinQuery.matches || reducedQuery.matches) {
        track.style.setProperty("--ch-p", "0");
        let closest = 0;
        let bestDist = Infinity;
        CHAPTERS.forEach((chapter, idx) => {
          const el = document.getElementById(chapter.id);
          if (!el) return;
          const dist = Math.abs(el.getBoundingClientRect().top - 140);
          if (dist < bestDist) {
            bestDist = dist;
            closest = idx;
          }
        });
        if (closest !== activeRef.current) {
          activeRef.current = closest;
          setActiveIndex(closest);
        }
        return;
      }

      const rect = track.getBoundingClientRect();
      const viewportH = window.innerHeight - HEADER_HEIGHT;
      const scrollable = Math.max(1, track.offsetHeight - viewportH);
      const raw = (HEADER_HEIGHT - rect.top) / scrollable;
      const p = Math.min(1, Math.max(0, raw));

      track.style.setProperty("--ch-p", p.toFixed(5));

      const chapterPos = p * (CHAPTERS.length - 1);
      const nearest = Math.round(chapterPos);
      if (nearest !== activeRef.current) {
        activeRef.current = nearest;
        setActiveIndex(nearest);
      }
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    pinQuery.addEventListener("change", schedule);
    reducedQuery.addEventListener("change", schedule);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      pinQuery.removeEventListener("change", schedule);
      reducedQuery.removeEventListener("change", schedule);
    };
  }, []);

  // Support deep links (#newsletter, #chapter-*) in horizontal sticky mode
  useEffect(() => {
    const resolveHashIndex = (hash: string): number => {
      if (hash === "newsletter" || hash === "chapter-contact") return 3;
      return CHAPTERS.findIndex((c) => c.id === hash);
    };

    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash || !isHorizontalPinned()) return;
      const idx = resolveHashIndex(hash);
      if (idx >= 0) jumpToChapter(idx);
    };

    const onAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest?.(
        'a[href^="#"]'
      ) as HTMLAnchorElement | null;
      if (!target || !isHorizontalPinned()) return;
      const hash = target.getAttribute("href")?.replace(/^#/, "");
      if (!hash) return;
      const idx = resolveHashIndex(hash);
      if (idx >= 0) {
        event.preventDefault();
        window.history.replaceState(null, "", `#${hash}`);
        jumpToChapter(idx);
      }
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);
    document.addEventListener("click", onAnchorClick);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      document.removeEventListener("click", onAnchorClick);
    };
  }, [isHorizontalPinned, jumpToChapter]);

  // Keep Tab keyboard navigation synchronized with horizontal chapter slides
  const handlePanelFocus = useCallback(
    (index: number) => {
      if (isHorizontalPinned() && activeRef.current !== index) {
        jumpToChapter(index);
      }
    },
    [isHorizontalPinned, jumpToChapter]
  );

  // Optional left/right roving on chapter rail buttons
  const handleRailKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>, idx: number) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        jumpToChapter(Math.min(CHAPTERS.length - 1, idx + 1));
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        jumpToChapter(Math.max(0, idx - 1));
      }
    },
    [jumpToChapter]
  );

  return (
    <div ref={trackRef} className="lg-chapters-track">
      {/* Desktop-only vertical snap stops: 1 stop per chapter, matching 4 × (100svh - 3.5rem) */}
      <div className="lg-snap-layer" aria-hidden="true">
        {CHAPTERS.map((chapter, idx) => (
          <div
            key={`stop-${chapter.id}`}
            ref={(el) => {
              snapStopRefs.current[idx] = el;
            }}
            className="lg-snap-stop"
            data-snap-chapter={chapter.id}
          />
        ))}
      </div>

      {/* Sticky viewport on desktop (static vertical flow on mobile & reduced motion) */}
      <div className="lg-chapters-viewport">
        {/* Persistent Graph Traversal Rail */}
        <nav aria-label="Homepage chapters" className="lg-graph-rail">
          <div className="container mx-auto max-w-screen-2xl px-5 md:px-10 flex items-center justify-between gap-6">
            <div className="lg-rail-nodes">
              {/* Connecting base + active SVG edge running directly behind the 4 nodes */}
              <div className="lg-rail-edge-track" aria-hidden="true">
                <div className="lg-rail-edge-fill" />
              </div>

              {CHAPTERS.map((chapter, idx) => {
                const isActive = activeIndex === idx;
                const isVisited = idx < activeIndex;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => jumpToChapter(idx)}
                    onKeyDown={(e) => handleRailKeyDown(e, idx)}
                    aria-current={isActive ? "step" : undefined}
                    data-state={isActive ? "active" : isVisited ? "visited" : "upcoming"}
                    className="lg-rail-node lg-font-mono"
                  >
                    <span className="lg-rail-pip" aria-hidden="true">
                      <span className="lg-rail-pip-ring" />
                      <span className="lg-rail-pip-core" />
                    </span>
                    <span className="lg-rail-num">{chapter.num}</span>
                    <span className="lg-rail-label">{chapter.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="lg-motion-only hidden lg:flex items-center gap-2 lg-font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--lg-muted)] shrink-0">
              <span className="text-[var(--lg-accent-text)]">
                hop {String(activeIndex + 1).padStart(2, "0")}/04
              </span>
              <span aria-hidden="true">·</span>
              <span>{CHAPTERS[activeIndex].verb}</span>
            </div>
          </div>
        </nav>

        {/* Horizontal 4-Chapter Stage with Continuous Panoramic Graph Spine */}
        <div className="lg-chapters-stage">
          <div className="lg-chapters-strip">
            {/* Continuous Living Graph corridor spanning the bottom of all 4 chapters */}
            <div className="lg-panoramic-corridor" aria-hidden="true">
              <svg
                className="lg-panoramic-spine"
                viewBox="0 0 4000 84"
                preserveAspectRatio="none"
              >
                {/* Faint satellite dependency branches beneath each chapter node */}
                <g className="lg-spine-satellites">
                  <path d="M200 34 L285 62 M200 34 L148 66 M285 62 L365 48" vectorEffect="non-scaling-stroke" />
                  <path d="M1200 34 L1292 60 M1200 34 L1144 64 M1292 60 L1378 46" vectorEffect="non-scaling-stroke" />
                  <path d="M2200 34 L2288 62 M2200 34 L2142 66 M2288 62 L2372 48" vectorEffect="non-scaling-stroke" />
                  <path d="M3200 34 L3295 60 M3200 34 L3145 64 M3295 60 L3382 46" vectorEffect="non-scaling-stroke" />
                </g>

                {/* Base connecting spline across all 4 chapters */}
                <path
                  className="lg-spine-base"
                  vectorEffect="non-scaling-stroke"
                  d="M0 34 L200 34 C560 34 840 24 1200 34 C1560 44 1840 24 2200 34 C2560 44 2840 26 3200 34 L4000 34"
                />

                {/* Active vermilion traversal stroke clipped dead-center into each hub */}
                <path
                  className="lg-spine-active"
                  vectorEffect="non-scaling-stroke"
                  d="M0 34 L200 34 C560 34 840 24 1200 34 C1560 44 1840 24 2200 34 C2560 44 2840 26 3200 34 L4000 34"
                />
              </svg>

              {/* Crisp circular node hubs (HTML circles so they never stretch across aspect ratios) */}
              {CHAPTERS.map((chapter, idx) => (
                <div
                  key={`hub-${chapter.id}`}
                  className="lg-spine-hub-marker lg-font-mono"
                  style={{ left: `${5 + idx * 25}%` }}
                  data-lit={activeIndex >= idx ? "true" : "false"}
                  data-current={activeIndex === idx ? "true" : "false"}
                >
                  <span className="lg-spine-hub-ring" />
                  <span className="lg-spine-hub-core" />
                  <span className="lg-spine-hub-tag">
                    {chapter.num} · {chapter.verb}
                  </span>
                </div>
              ))}
            </div>

            <section
              id="chapter-work"
              data-chapter-index={0}
              aria-labelledby="chapter-work-heading"
              onFocus={() => handlePanelFocus(0)}
              className="lg-chapter-panel scroll-mt-24"
            >
              <WorkChapter experience={experience} profile={profile} />
            </section>

            <section
              id="chapter-open-source"
              data-chapter-index={1}
              aria-labelledby="chapter-oss-heading"
              onFocus={() => handlePanelFocus(1)}
              className="lg-chapter-panel scroll-mt-24"
            >
              <OpenSourceChapter projectsWithStats={projectsWithStats} />
            </section>

            <section
              id="chapter-writing"
              data-chapter-index={2}
              aria-labelledby="chapter-writing-heading"
              onFocus={() => handlePanelFocus(2)}
              className="lg-chapter-panel scroll-mt-24"
            >
              <WritingChapter posts={posts} nowItems={nowItems} />
            </section>

            <section
              id="chapter-contact"
              data-chapter-index={3}
              aria-labelledby="chapter-contact-heading"
              onFocus={() => handlePanelFocus(3)}
              className="lg-chapter-panel scroll-mt-24"
            >
              <ContactChapter profile={profile} />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

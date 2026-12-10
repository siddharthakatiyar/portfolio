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

interface ChapterSequenceProps {
  experience: Experience[];
  projectsWithStats: ProjectWithStats[];
  posts: SerializedPost[];
  nowItems: Now["items"];
  profile: Profile;
}

const CHAPTERS = [
  { id: "chapter-work", num: "01", label: "Work" },
  { id: "chapter-open-source", num: "02", label: "Open source" },
  { id: "chapter-writing", num: "03", label: "Writing" },
  { id: "chapter-contact", num: "04", label: "Contact" },
] as const;

const DESKTOP_MEDIA = "(min-width: 1024px)";
const REDUCED_MEDIA = "(prefers-reduced-motion: reduce)";

export function ChapterSequence({
  experience,
  projectsWithStats,
  posts,
  nowItems,
  profile,
}: ChapterSequenceProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeRef = useRef(0);

  const isHorizontalActive = useCallback(() => {
    if (typeof window === "undefined") return false;
    return (
      window.matchMedia(DESKTOP_MEDIA).matches &&
      !window.matchMedia(REDUCED_MEDIA).matches
    );
  }, []);

  const jumpToChapter = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, index));
      if (isHorizontalActive() && trackRef.current) {
        const track = trackRef.current;
        const headerOffset = 56;
        const trackTop = track.getBoundingClientRect().top + window.scrollY;
        const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - headerOffset));
        const targetY = trackTop - headerOffset + (clamped / (CHAPTERS.length - 1)) * scrollable;
        window.scrollTo({ top: targetY, behavior: "smooth" });
      } else {
        const targetEl = document.getElementById(CHAPTERS[clamped].id);
        targetEl?.scrollIntoView({ behavior: window.matchMedia(REDUCED_MEDIA).matches ? "auto" : "smooth" });
      }
    },
    [isHorizontalActive]
  );

  // Scroll-linked horizontal track progress + per-chapter variable-font proximity
  useEffect(() => {
    const reducedQuery = window.matchMedia(REDUCED_MEDIA);
    const desktopQuery = window.matchMedia(DESKTOP_MEDIA);
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const track = trackRef.current;
      if (!track) return;

      if (!desktopQuery.matches || reducedQuery.matches) {
        // Vertical stack mode: track which chapter heading is closest to top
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

      const headerOffset = 56;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - (window.innerHeight - headerOffset));
      const raw = (headerOffset - rect.top) / scrollable;
      const p = Math.min(1, Math.max(0, raw));

      track.style.setProperty("--ch-p", p.toFixed(5));

      const chapterPos = p * (CHAPTERS.length - 1);
      for (let i = 0; i < CHAPTERS.length; i++) {
        const proximity = Math.max(0, 1 - Math.abs(chapterPos - i));
        track.style.setProperty(`--ch-a${i}`, proximity.toFixed(4));
      }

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
    reducedQuery.addEventListener("change", schedule);
    desktopQuery.addEventListener("change", schedule);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reducedQuery.removeEventListener("change", schedule);
      desktopQuery.removeEventListener("change", schedule);
    };
  }, []);

  // Support deep links (#newsletter, #chapter-*) in horizontal sticky mode
  useEffect(() => {
    const syncHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (!hash) return;
      if (hash === "newsletter" || hash === "chapter-contact") {
        if (isHorizontalActive()) jumpToChapter(3);
      } else {
        const idx = CHAPTERS.findIndex((c) => c.id === hash);
        if (idx >= 0 && isHorizontalActive()) jumpToChapter(idx);
      }
    };

    const onAnchorClick = (event: MouseEvent) => {
      const target = (event.target as HTMLElement | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!target || !isHorizontalActive()) return;
      const hash = target.getAttribute("href")?.replace(/^#/, "");
      if (!hash) return;
      if (hash === "newsletter" || hash === "chapter-contact") {
        event.preventDefault();
        window.history.replaceState(null, "", `#${hash}`);
        jumpToChapter(3);
      } else {
        const idx = CHAPTERS.findIndex((c) => c.id === hash);
        if (idx >= 0) {
          event.preventDefault();
          window.history.replaceState(null, "", `#${hash}`);
          jumpToChapter(idx);
        }
      }
    };

    syncHash();
    window.addEventListener("hashchange", syncHash);
    document.addEventListener("click", onAnchorClick);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      document.removeEventListener("click", onAnchorClick);
    };
  }, [isHorizontalActive, jumpToChapter]);

  // Keep keyboard Tab navigation synchronized with horizontal chapter slides
  const handlePanelFocus = useCallback(
    (index: number) => {
      if (isHorizontalActive() && activeRef.current !== index) {
        jumpToChapter(index);
      }
    },
    [isHorizontalActive, jumpToChapter]
  );

  return (
    <div ref={trackRef} className="k-chapters-track">
      <div className="k-chapters-viewport">
        {/* Persistent Chapter Rail */}
        <nav aria-label="Homepage chapters" className="k-chapter-rail">
          <div className="container mx-auto max-w-screen-2xl px-5 md:px-10 flex items-center justify-between gap-4 overflow-x-auto">
            <div className="flex items-center gap-6 md:gap-10">
              {CHAPTERS.map((chapter, idx) => (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => jumpToChapter(idx)}
                  aria-current={activeIndex === idx ? "true" : undefined}
                  className="k-chapter-tab k-font-mono"
                >
                  <span className="k-chapter-tab-num">{chapter.num}</span>
                  <span>{chapter.label}</span>
                </button>
              ))}
            </div>
            <span className="k-motion-only hidden lg:inline k-font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--k-muted)] shrink-0">
              Scroll or select chapter
            </span>
          </div>
          <div className="k-chapter-rail-progress" aria-hidden="true" />
        </nav>

        {/* 4-Chapter Sequence Stage */}
        <div className="k-chapters-stage">
          <div className="k-chapters-strip">
            <section
              id="chapter-work"
              data-chapter-index={0}
              aria-labelledby="chapter-work-heading"
              onFocus={() => handlePanelFocus(0)}
              className="k-chapter-panel scroll-mt-28"
            >
              <WorkChapter experience={experience} profile={profile} />
            </section>

            <section
              id="chapter-open-source"
              data-chapter-index={1}
              aria-labelledby="chapter-oss-heading"
              onFocus={() => handlePanelFocus(1)}
              className="k-chapter-panel scroll-mt-28"
            >
              <OpenSourceChapter projectsWithStats={projectsWithStats} />
            </section>

            <section
              id="chapter-writing"
              data-chapter-index={2}
              aria-labelledby="chapter-writing-heading"
              onFocus={() => handlePanelFocus(2)}
              className="k-chapter-panel scroll-mt-28"
            >
              <WritingChapter posts={posts} nowItems={nowItems} />
            </section>

            <section
              id="chapter-contact"
              data-chapter-index={3}
              aria-labelledby="chapter-contact-heading"
              onFocus={() => handlePanelFocus(3)}
              className="k-chapter-panel scroll-mt-28"
            >
              <ContactChapter profile={profile} />
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

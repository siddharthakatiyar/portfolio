"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * The sideways chapters. On wide, tall screens with motion allowed (the CSS query below),
 * the track is N screens tall and its stage is pinned under the header; one empty snap
 * marker per screen means every vertical snap moves the strip exactly one chapter sideways.
 * The strip is moved by a CSS scroll timeline where supported, else by `--p` written here.
 * Everywhere else the chapters are ordinary vertical snapped screens and this does nothing.
 */
const PINNED = "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

export function ChapterTrack({
  labels,
  children,
}: {
  labels: ReadonlyArray<{ id: string; label: string }>;
  children: React.ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const count = labels.length;

  const goTo = useCallback(
    (index: number, instant = false) => {
      const track = trackRef.current;
      if (!track) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const behavior: ScrollBehavior = instant || reduced ? "auto" : "smooth";
      const target = window.matchMedia(PINNED).matches
        ? track.querySelectorAll<HTMLElement>(".st-marker")[index]
        : document.getElementById(labels[index].id);
      target?.scrollIntoView({ behavior, block: "start" });
    },
    [labels]
  );

  // Progress and the active chapter, from the track's position under the header.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const pinned = window.matchMedia(PINNED);
    let frame = 0;

    const update = () => {
      frame = 0;
      if (!pinned.matches) {
        track.style.removeProperty("--p");
        return;
      }
      const stage = track.querySelector<HTMLElement>(".st-pin");
      if (!stage) return;
      const top = parseFloat(getComputedStyle(stage).top) || 0;
      const span = Math.max(1, track.offsetHeight - stage.offsetHeight);
      const p = Math.min(1, Math.max(0, (top - track.getBoundingClientRect().top) / span));
      track.style.setProperty("--p", p.toFixed(4));
      const nearest = Math.round(p * (count - 1));
      if (nearest !== activeRef.current) {
        activeRef.current = nearest;
        setActive(nearest);
      }
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    pinned.addEventListener("change", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      pinned.removeEventListener("change", schedule);
    };
  }, [count]);

  // Tabbing into a chapter that is off to the side brings it into view.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onFocus = (event: FocusEvent) => {
      if (!window.matchMedia(PINNED).matches) return;
      const panel = (event.target as HTMLElement).closest<HTMLElement>("[data-chapter-index]");
      if (!panel) return;
      const index = Number(panel.dataset.chapterIndex);
      if (index !== activeRef.current) goTo(index, true);
    };
    track.addEventListener("focusin", onFocus);
    return () => track.removeEventListener("focusin", onFocus);
  }, [goTo]);

  // Deep links (#contact, #newsletter, #writing…) land on the right chapter when pinned.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const sync = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id || !window.matchMedia(PINNED).matches) return;
      const el = document.getElementById(id);
      const panel = el?.closest<HTMLElement>("[data-chapter-index]");
      if (panel && track.contains(panel)) goTo(Number(panel.dataset.chapterIndex), true);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [goTo]);

  return (
    <div ref={trackRef} className="st-track" style={{ "--n": count } as React.CSSProperties}>
      {labels.map((chapter, i) => (
        <div
          key={chapter.id}
          className="st-marker"
          aria-hidden="true"
          style={{ "--i": i } as React.CSSProperties}
        />
      ))}
      <div className="st-pin">
        <div className="st-strip">{children}</div>
        <nav className="st-rail" aria-label="Chapters">
          <div className="st-rail-progress" aria-hidden="true" />
          <ol>
            {labels.map((chapter, i) => (
              <li key={chapter.id}>
                <button
                  type="button"
                  className="st-rail-tab"
                  aria-current={active === i ? "step" : undefined}
                  onClick={() => goTo(i)}
                >
                  {chapter.label}
                </button>
              </li>
            ))}
          </ol>
          <p className="st-rail-count st-mono" aria-hidden="true">
            {active + 1} / {count}
          </p>
        </nav>
      </div>
    </div>
  );
}

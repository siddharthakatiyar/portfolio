"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Drives the hero's one loop: a query searching, ranking, expanding and compiling context.
 * The markup is server-rendered on its finished frame (step 4), so without script, before
 * hydration and under reduced motion the drawing is whole and still. The loop is pausable,
 * rests while the tab is hidden and while the hero is scrolled out of view.
 */
const SEQUENCE: Array<{ step: number; ms: number }> = [
  { step: -1, ms: 600 },
  { step: 0, ms: 900 },
  { step: 1, ms: 1300 },
  { step: 2, ms: 1300 },
  { step: 3, ms: 1400 },
  { step: 4, ms: 2800 },
];

export function RetrievalStage({ children, legend }: { children: React.ReactNode; legend: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(SEQUENCE.length - 1);
  const [canAnimate, setCanAnimate] = useState(false);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const [onScreen, setOnScreen] = useState(true);

  // Start after the statement has landed, and only when motion is allowed.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let start = 0;
    const sync = () => {
      window.clearTimeout(start);
      if (reduced.matches) {
        setCanAnimate(false);
        setIndex(SEQUENCE.length - 1);
      } else {
        start = window.setTimeout(() => setCanAnimate(true), 1400);
      }
    };
    sync();
    reduced.addEventListener("change", sync);
    return () => {
      window.clearTimeout(start);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!canAnimate) return;
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    const el = ref.current;
    const io = el
      ? new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.15 })
      : null;
    if (el && io) io.observe(el);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      io?.disconnect();
    };
  }, [canAnimate]);

  const running = canAnimate && !paused && visible && onScreen;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % SEQUENCE.length), SEQUENCE[index].ms);
    return () => window.clearTimeout(timer);
  }, [index, running]);

  return (
    <div ref={ref} className="st-stage" data-step={SEQUENCE[index].step}>
      <div className="st-stage-bar st-mono">
        <span aria-hidden="true">contextos · retrieve</span>
        {canAnimate ? (
          <button type="button" className="st-pause st-mono" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" fill="currentColor">
              {paused ? <path d="M2 1l7 4-7 4z" /> : <path d="M2 1h2v8H2zM6 1h2v8H6z" />}
            </svg>
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> the retrieval animation</span>
          </button>
        ) : (
          <span className="st-stage-spacer" aria-hidden="true" />
        )}
      </div>
      {children}
      {legend}
    </div>
  );
}

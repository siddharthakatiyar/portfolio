"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./deck.module.css";

/**
 * Drives the ContextOS drawing: a query searching, ranking, expanding and compiling context.
 * The markup is server-rendered on its finished frame (step 4), so without script, before
 * hydration and under reduced motion the drawing is whole and still. The loop runs only while
 * the drawing is on screen and the tab is visible, and the reader can pause it.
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
  const [onScreen, setOnScreen] = useState(false);
  const [visibleTab, setVisibleTab] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setCanAnimate(!reduced.matches);
      if (reduced.matches) setIndex(SEQUENCE.length - 1);
    };
    sync();
    reduced.addEventListener("change", sync);
    return () => reduced.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold: 0.35,
    });
    observer.observe(el);
    const onVisibility = () => setVisibleTab(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const running = canAnimate && onScreen && visibleTab && !paused;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setIndex((i) => (i + 1) % SEQUENCE.length), SEQUENCE[index].ms);
    return () => window.clearTimeout(timer);
  }, [index, running]);

  return (
    <div ref={ref} className={`${styles.frame} ${styles.stage}`} data-step={SEQUENCE[index].step}>
      <div className={styles.frameBar}>
        <span>How ContextOS answers a query</span>
        {canAnimate ? (
          <button
            type="button"
            className={styles.pause}
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" fill="currentColor">
              {paused ? <path d="M2 1l7 4-7 4z" /> : <path d="M2 1h2v8H2zM6 1h2v8H6z" />}
            </svg>
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> the retrieval animation</span>
          </button>
        ) : null}
      </div>
      {children}
      {legend}
    </div>
  );
}

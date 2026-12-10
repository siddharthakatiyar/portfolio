"use client";

import { useEffect, useState } from "react";
import styles from "./home.module.css";

/**
 * Drives the hero's one loop: a query searching, ranking, expanding and compiling context.
 * The markup is server-rendered on its finished frame (step 4), so without script, before
 * hydration and under reduced motion the visual is whole. The loop is pausable.
 */
const SEQUENCE: Array<{ step: number; ms: number }> = [
  { step: -1, ms: 600 },
  { step: 0, ms: 900 },
  { step: 1, ms: 1300 },
  { step: 2, ms: 1300 },
  { step: 3, ms: 1400 },
  { step: 4, ms: 2600 },
];

export function RetrievalStage({ children, legend }: { children: React.ReactNode; legend: React.ReactNode }) {
  const [index, setIndex] = useState(SEQUENCE.length - 1);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [canAnimate, setCanAnimate] = useState(false);

  // Start once the hero has entered, and only when motion is allowed.
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    const start = window.setTimeout(() => {
      setCanAnimate(true);
      setRunning(true);
    }, 1600);
    const onChange = () => {
      if (reduced.matches) {
        setCanAnimate(false);
        setRunning(false);
        setIndex(SEQUENCE.length - 1);
      }
    };
    reduced.addEventListener("change", onChange);
    return () => {
      window.clearTimeout(start);
      reduced.removeEventListener("change", onChange);
    };
  }, []);

  // A hidden tab rests.
  useEffect(() => {
    if (!canAnimate) return;
    const onVisibility = () => setRunning(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [canAnimate]);

  useEffect(() => {
    if (!running || paused) return;
    const timer = window.setTimeout(
      () => setIndex((i) => (i + 1) % SEQUENCE.length),
      SEQUENCE[index].ms
    );
    return () => window.clearTimeout(timer);
  }, [index, running, paused]);

  const step = SEQUENCE[index].step;

  return (
    <div className={`${styles.frame} ${styles.stage}`} data-step={step}>
      <div className={`${styles.frameBar} ${styles.mono}`}>
        <span className={styles.frameDots} aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
        <span aria-hidden="true">contextos · retrieve</span>
        {canAnimate ? (
          <button
            type="button"
            className={`${styles.pause} ${styles.mono}`}
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" fill="currentColor">
              {paused ? <path d="M2 1l7 4-7 4z" /> : <path d="M2 1h2v8H2zM6 1h2v8H6z" />}
            </svg>
            {paused ? "Play" : "Pause"}
            <span className="sr-only"> the retrieval animation</span>
          </button>
        ) : (
          <span aria-hidden="true" style={{ width: "3.5rem" }} />
        )}
      </div>
      {children}
      {legend}
    </div>
  );
}

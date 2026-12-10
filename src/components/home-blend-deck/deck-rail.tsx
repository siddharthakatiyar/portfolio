"use client";

import { useEffect, useState, type CSSProperties } from "react";
import styles from "./deck.module.css";
import { CHAPTERS } from "./chapters";
import { useDeckStepper } from "./use-deck-stepper";

/** Same condition as the pinned layout in deck.module.css. */
const PIN_QUERY = "(min-width: 1024px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)";

/**
 * The chapter rail (01–05, plain links, so Tab and Enter work) and the one scroll listener the
 * deck needs. On each animation frame it
 *  - sets --p on every pinned chapter (0 … N-1: how many screens of it have been scrolled),
 *    which moves the strip sideways in CSS, and marks the current step;
 *  - works out the current chapter for the rail, and how far through it the reader is.
 * Keyboard focus landing on a card that is off to the side scrolls the page to that card's step.
 */
export function DeckRail() {
  const [active, setActive] = useState(0);
  const [hidden, setHidden] = useState(false);
  const [sub, setSub] = useState(1);
  useDeckStepper(PIN_QUERY);

  useEffect(() => {
    const query = window.matchMedia(PIN_QUERY);
    let raf = 0;

    const update = () => {
      raf = 0;
      const pinned = query.matches;
      const vh = window.innerHeight;

      const progress = new Map<string, number>();
      document.querySelectorAll<HTMLElement>("[data-pin]").forEach((pin) => {
        const n = Number(pin.dataset.steps) || 1;
        let p = 0;
        if (pinned) {
          const stage = pin.querySelector<HTMLElement>("[data-pin-stage]");
          const screen = stage?.offsetHeight || vh;
          const stickTop = stage ? parseFloat(getComputedStyle(stage).top) || 0 : 0;
          p = Math.min(n - 1, Math.max(0, (stickTop - pin.getBoundingClientRect().top) / screen));
          pin.style.setProperty("--p", p.toFixed(4));
        } else {
          pin.style.removeProperty("--p");
        }
        progress.set(pin.id, n > 1 ? p / (n - 1) : 1);
        const step = String(Math.round(p));
        if (pin.dataset.step !== step) {
          pin.dataset.step = step;
          pin.querySelectorAll<HTMLAnchorElement>("[data-step-link]").forEach((a) => {
            if (a.dataset.stepLink === step) a.setAttribute("aria-current", "step");
            else a.removeAttribute("aria-current");
          });
        }
      });

      let current = 0;
      CHAPTERS.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top <= vh * 0.45) current = i;
      });
      const last = document.getElementById(CHAPTERS[CHAPTERS.length - 1].id);
      setActive(current);
      setHidden(!!last && last.getBoundingClientRect().bottom < vh * 0.5);
      setSub(progress.get(CHAPTERS[current].id) ?? 1);
    };

    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    // A focused card that sits off to the side: bring its step into place.
    const onFocusIn = (event: FocusEvent) => {
      if (!query.matches) return;
      const card = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-step-card]");
      const pin = card?.closest<HTMLElement>("[data-pin]");
      if (!card || !pin) return;
      const i = Number(card.dataset.stepCard);
      if (String(i) === pin.dataset.step) return;
      document.getElementById(`${pin.id}-${i + 1}`)?.scrollIntoView({ block: "start" });
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    query.addEventListener("change", schedule);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      query.removeEventListener("change", schedule);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, []);

  return (
    <nav aria-label="Chapters" className={styles.rail} data-hidden={hidden}>
      <ol>
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} aria-current={i === active ? "true" : undefined}>
              <span className={styles.railBar} style={{ "--sub": i === active ? sub : 1 } as CSSProperties} aria-hidden="true" />
              <span className={styles.railNum}>{c.num}</span>
              <span className={styles.railLabel}>{c.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

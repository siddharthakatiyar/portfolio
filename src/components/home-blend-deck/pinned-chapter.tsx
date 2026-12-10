import type { CSSProperties, ReactNode } from "react";
import styles from "./deck.module.css";
import { ChapterHeading } from "./chapter-heading";

interface PinnedChapterProps {
  id: string;
  /** One short name per step, used by the step index (and as each card's accessible group). */
  steps: string[];
  /** Links shown beside the heading. */
  aside?: ReactNode;
  stripClassName: string;
  children: ReactNode[];
}

/**
 * A chapter that is a sequence. On wide screens with motion allowed it is N screens tall with
 * one snap marker per screen: the stage sticks under the header and every vertical snap moves
 * the strip one card sideways (DeckController sets --p from scroll). Everywhere else the cards
 * are a plain stack of snapped screens.
 */
export function PinnedChapter({ id, steps, aside, stripClassName, children }: PinnedChapterProps) {
  const n = steps.length;
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className={styles.pin}
      data-pin
      data-steps={n}
      data-step="0"
      style={{ "--n": n } as CSSProperties}
    >
      {steps.map((name, i) => (
        <div
          key={name}
          id={`${id}-${i + 1}`}
          className={styles.pinMark}
          data-snap
          style={{ "--i": i } as CSSProperties}
          aria-hidden="true"
        />
      ))}
      <div className={styles.pinStage} data-pin-stage>
        <div className={styles.headRow}>
          <ChapterHeading id={id} />
          {aside ? <div className={styles.headAside}>{aside}</div> : null}
        </div>
        <ol className={styles.steps} aria-label={`Steps in this chapter`}>
          {steps.map((name, i) => (
            <li key={name}>
              <a href={`#${id}-${i + 1}`} data-step-link={i} aria-current={i === 0 ? "step" : undefined}>
                {name}
              </a>
            </li>
          ))}
        </ol>
        <div className={styles.pinWindow}>
          <ol className={`${styles.strip} ${stripClassName}`}>
            {children.map((child, i) => (
              <li
                key={steps[i]}
                className={styles.card}
                data-step-card={i}
                style={{ "--i": i } as CSSProperties}
              >
                {child}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

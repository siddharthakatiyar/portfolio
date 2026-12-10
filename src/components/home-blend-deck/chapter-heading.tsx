import styles from "./deck.module.css";
import { chapter } from "./chapters";

/** The chapter opener: numeral (decorative, the rail announces position) and title as the h2. */
export function ChapterHeading({ id }: { id: string }) {
  const c = chapter(id);
  return (
    <h2 id={`${id}-heading`} className={styles.head}>
      <span className={styles.num} aria-hidden="true">
        {c.num}
      </span>
      <span className={styles.title}>{c.label}</span>
    </h2>
  );
}

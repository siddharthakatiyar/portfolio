import Link from "next/link";
import { profile } from "@/content";
import styles from "./home.module.css";
import { RetrievalGraph } from "./retrieval-graph";

/** Splits a heading into masked words for the one-time entrance. Screen readers get the plain text. */
function RisingWords({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, i) => (
        <span key={`${word}-${i}`}>
          <span className={styles.word}>
            <span className={styles.wordInner} style={{ "--i": i } as React.CSSProperties}>
              {word}
            </span>
          </span>
          {i < words.length - 1 ? " " : null}
        </span>
      ))}
    </>
  );
}

export function PremiumHero() {
  return (
    <section aria-labelledby="home-title" className={styles.hero}>
      <div className={styles.wrap}>
        <div className={styles.heroGrid}>
          <div>
            <p className={`${styles.eyebrow} ${styles.mono} ${styles.status} ${styles.enterUp}`}>
              <span className={styles.statusDot} aria-hidden="true" />
              {profile.name} · {profile.title} at {profile.employer.name}
            </p>
            <h1 id="home-title" className={`${styles.h1} mt-6`}>
              <RisingWords text={profile.heroHeading} />
            </h1>
            <p
              className={`${styles.lead} ${styles.enterUp} mt-7 max-w-[36rem]`}
              style={{ "--d": 1 } as React.CSSProperties}
            >
              {profile.heroSubheading}
            </p>
            <div
              className={`${styles.enterUp} mt-10 flex flex-col gap-3 sm:flex-row`}
              style={{ "--d": 2 } as React.CSSProperties}
            >
              <Link href="/projects/contextos" className={`${styles.btn} ${styles.btnPrimary}`}>
                See how ContextOS works
                <span className={styles.arrow} aria-hidden="true">
                  &rarr;
                </span>
              </Link>
              <Link href="/blog" className={`${styles.btn} ${styles.btnGhost}`}>
                Read the writing
              </Link>
            </div>
            <p
              className={`${styles.eyebrow} ${styles.mono} ${styles.enterUp} mt-12 max-w-[34rem]`}
              style={{ "--d": 3 } as React.CSSProperties}
            >
              Led a MongoDB → PostgreSQL migration across 20+ services. Previously at Cisco, Fidelity
              International and Siemens.
            </p>
          </div>

          <div className={styles.enterSettle}>
            <RetrievalGraph />
          </div>
        </div>
      </div>
    </section>
  );
}

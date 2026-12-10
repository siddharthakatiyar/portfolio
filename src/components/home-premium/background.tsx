import Link from "next/link";
import type { Experience, Profile } from "@/content";
import styles from "./home.module.css";

export function PremiumBackground({ roles, profile }: { roles: Experience[]; profile: Profile }) {
  const honors = profile.honors.filter((h) => h.link);
  return (
    <section id="background" aria-labelledby="background-heading" className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.sectionHead}>
          <div>
            <span className={`${styles.index} ${styles.mono}`}>03 / Background</span>
            <h2 id="background-heading" className={styles.h2}>
              Experience and contests
            </h2>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <p className={`${styles.body} max-w-[34rem]`}>{profile.bio[0]}</p>
            <Link href="/about" className={`${styles.link} ${styles.mono} text-sm shrink-0`}>
              About me <span className={styles.arrow} aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

        <div className={styles.record}>
          <div>
            <h3 className={`${styles.listTitle} ${styles.mono}`}>Experience</h3>
            <ul className={styles.roles}>
              {roles.map((r) => (
                <li key={r.company}>
                  <span className={styles.roleName}>{r.company}</span>
                  <span className={`${styles.rolePeriod} ${styles.mono}`}>{r.period}</span>
                  <span className={styles.roleSub}>
                    {r.role}
                    {r.terminalBullets?.[0] ? ` · ${r.terminalBullets[0]}` : ""}
                  </span>
                </li>
              ))}
              {profile.education.map((e) => (
                <li key={e.school}>
                  <span className={styles.roleName}>{e.school}</span>
                  <span className={`${styles.rolePeriod} ${styles.mono}`}>{e.period}</span>
                  <span className={styles.roleSub}>{e.degree}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={`${styles.listTitle} ${styles.mono}`}>Competitive programming</h3>
            <ul className={styles.honors}>
              {honors.map((h) => (
                <li key={h.title}>
                  <a href={h.link} target="_blank" rel="noopener noreferrer" className={`${styles.roleName} ${styles.link}`}>
                    {h.title}
                  </a>
                  <span className={styles.roleSub}>{h.description}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

import type { Profile } from "@/content";
import styles from "./home.module.css";

const handle = (url: string) => new URL(url).pathname.split("/").filter(Boolean).pop() ?? url;

export function PremiumContact({ profile }: { profile: Profile }) {
  const channels = [
    { kind: "Email", label: "Send an email", href: `mailto:${profile.email}`, external: false },
    { kind: "GitHub", label: handle(profile.social.github), href: profile.social.github, external: true },
    { kind: "LinkedIn", label: handle(profile.social.linkedin), href: profile.social.linkedin, external: true },
    { kind: "X", label: profile.twitterHandle, href: profile.social.x, external: true },
    { kind: "Résumé", label: "Download the PDF", href: profile.resumePath, external: false },
  ];

  return (
    <section id="contact" aria-labelledby="contact-heading" className={styles.contact}>
      <div className={styles.wrap}>
        <span className={`${styles.index} ${styles.mono}`}>04 / Contact</span>
        <div className={styles.contactGrid}>
          <div>
            <h2 id="contact-heading" className={styles.contactTitle}>
              Talk to me about backends, databases <em>or ContextOS.</em>
            </h2>
            <p className={`${styles.lead} mt-8 max-w-[34rem]`}>
              Email reaches me directly. I&apos;m also on GitHub, LinkedIn and X.
            </p>
          </div>
          <ul className={styles.channels}>
            {channels.map((c) => (
              <li key={c.kind}>
                <a
                  href={c.href}
                  className={styles.channel}
                  {...(c.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  <span className={styles.channelLabel}>
                    <span className={`${styles.channelKind} ${styles.mono}`}>{c.kind}</span>
                    <span>{c.label}</span>
                  </span>
                  <span className={styles.arrow} aria-hidden="true">
                    {c.external ? "↗" : "→"}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

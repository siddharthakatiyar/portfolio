import Link from "next/link";
import type { Post } from "@/lib/blog";
import type { Topic } from "@/content";
import styles from "./home.module.css";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function PremiumWriting({ posts, topics, intro }: { posts: Post[]; topics: Topic[]; intro: string }) {
  return (
    <section id="writing" aria-labelledby="writing-heading" className={styles.section}>
      <div className={styles.wrap}>
        <div className={styles.sectionHead}>
          <div>
            <span className={`${styles.index} ${styles.mono}`}>02 / Writing</span>
            <h2 id="writing-heading" className={styles.h2}>
              Latest writing
            </h2>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <p className={`${styles.body} max-w-[34rem]`}>{intro}</p>
            <Link href="/blog" className={`${styles.link} ${styles.mono} text-sm shrink-0`}>
              All posts <span className={styles.arrow} aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>

        <ul className={styles.posts}>
          {posts.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`} className={styles.post}>
                <time className={`${styles.postDate} ${styles.mono}`} dateTime={post.meta.pubDate}>
                  {formatDate(post.meta.pubDate)}
                </time>
                <h3 className={styles.postTitle}>
                  <span className={styles.postTitleText}>{post.meta.title}</span>
                </h3>
                <p className={styles.postDesc}>
                  {post.meta.description}
                  <span className={`${styles.postRead} ${styles.mono}`}>
                    {post.meta.readingTime} min read{" "}
                    <span className={styles.arrow} aria-hidden="true">
                      &rarr;
                    </span>
                  </span>
                </p>
              </Link>
            </li>
          ))}
        </ul>

        {topics.length > 0 ? (
          <nav aria-label="Topics" className={styles.topics}>
            <span className={styles.mono + " text-xs text-[var(--faint)] self-center"}>Topics</span>
            {topics.map((t) => (
              <Link key={t.slug} href={`/topics/${t.slug}`} className={styles.link}>
                {t.name}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
    </section>
  );
}

import { experience, profile, projects, topics } from "@/content";
import { getListedPosts, getPostsForTopic, postLastModified, type Post } from "@/lib/blog";

/**
 * Derived figures for the homepage data sheet. Everything here is computed from
 * src/content and content/posts so the page never states a number by hand.
 */

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Nov 2025 – Present" -> { year: 2025, month: 10 }. */
function parseStart(period: string): { year: number; month: number } | null {
  const match = period.match(/([A-Z][a-z]{2})\s+(\d{4})/);
  if (!match) return null;
  const month = MONTHS.indexOf(match[1]);
  return month === -1 ? null : { year: Number(match[2]), month };
}

/** Whole months between a start month and `at`, e.g. "1y 1m" or "7m". */
export function tenure(period: string, at: Date = new Date()): string | null {
  const start = parseStart(period);
  if (!start) return null;
  const months = (at.getUTCFullYear() - start.year) * 12 + (at.getUTCMonth() - start.month);
  if (months < 1) return "<1m";
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return years > 0 ? `${years}y ${rest}m` : `${rest}m`;
}

export function startLabel(period: string): string {
  return period.split(/\s+[–—-]\s+/)[0] ?? period;
}

/** "YYYY-MM-DD" in UTC; tabular and unambiguous. */
export function isoDate(value: string | Date | null | undefined): string | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

export interface Rating {
  platform: string;
  title: string;
  rating: number | null;
  ratingLabel: string;
  note: string | null;
  link: string;
}

/** Splits the honors copy ("Max Rating: 1735 — Best Global Rank: 381 / 38,000+") into a figure and a note. */
export function ratings(): Rating[] {
  return profile.honors
    .filter((honor) => /rating/i.test(honor.description))
    .map((honor) => {
      const match = honor.description.match(/^(Max|Peak)?\s*Rating:\s*(\d+)\s*(.*)$/i);
      const rest = match?.[3]?.replace(/^[—–-]\s*/, "").replace(/^\((.*)\)$/, "$1").trim() || null;
      const [platform, ...title] = honor.title.split(" ");
      return {
        platform,
        title: title.join(" "),
        rating: match ? Number(match[2]) : null,
        ratingLabel: match?.[1] ? `${match[1]} rating` : "Rating",
        note: rest,
        link: honor.link,
      };
    });
}

export function otherHonors() {
  return profile.honors.filter((honor) => !/rating/i.test(honor.description));
}

export interface TopicCoverage {
  slug: string;
  name: string;
  short: string;
  posts: number;
  projects: number;
}

export function topicCoverage(): TopicCoverage[] {
  return topics.map((topic) => ({
    slug: topic.slug,
    name: topic.name,
    short: topic.short,
    posts: getPostsForTopic(topic).length,
    projects: projects.filter((project) => project.topics.includes(topic.slug)).length,
  }));
}

export function writing(): { posts: Post[]; count: number; latest: string | null } {
  const posts = getListedPosts();
  return { posts, count: posts.length, latest: isoDate(posts[0]?.meta.pubDate) };
}

/** Latest content change across posts and projects. Content dates only, never the build clock. */
export function revision(): string | null {
  const dates = [
    ...getListedPosts().map((post) => postLastModified(post).getTime()),
    ...projects.map((project) => new Date(project.updatedAt).getTime()),
  ].filter((time) => Number.isFinite(time) && time > 0);
  return dates.length ? isoDate(new Date(Math.max(...dates))) : null;
}

export const current = experience[0];

export interface Proof {
  label: string;
  figure: string;
  unit: string;
  note: string;
}

/**
 * Headline figures from the current role. Each one names the résumé wording it
 * comes from; if that wording leaves experience.ts, the figure is dropped
 * instead of going stale.
 */
const PROOF: (Proof & { source: string })[] = [
  {
    label: "Migration",
    figure: "20+",
    unit: "services",
    note: "MongoDB → PostgreSQL, led from design through execution",
    source: "across 20+ services",
  },
  {
    label: "Largest table",
    figure: "1B+",
    unit: "rows",
    note: "moved in the scan-pipeline migration",
    source: "largest table: 1B+ rows",
  },
  {
    label: "Database CPU",
    figure: "95→44",
    unit: "%",
    note: "under load test, after PostgreSQL tuning",
    source: "database CPU from 95% to 44%",
  },
  {
    label: "Index audit",
    figure: "98",
    unit: "GB freed",
    note: "60 indexes dropped, 13 added",
    source: "freed 98 GB",
  },
];

export function proof(): Proof[] {
  const text = current.highlights.join(" ");
  return PROOF.filter((item) => text.includes(item.source)).map(({ label, figure, unit, note }) => ({
    label,
    figure,
    unit,
    note,
  }));
}

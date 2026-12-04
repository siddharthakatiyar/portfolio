import { z } from "zod";

const url = z.string().url();
const isoDate = z.string().regex(/^\d{4}-\d{2}(-\d{2})?$/, "expected YYYY-MM or YYYY-MM-DD");

export const topicSlugSchema = z.enum([
  "backend",
  "infrastructure",
  "open-source",
  "ai-agent-infrastructure",
]);
export type TopicSlug = z.infer<typeof topicSlugSchema>;

export const profileSchema = z.object({
  name: z.string().min(1),
  /** Short job label used in the footer, author boxes and terminal. */
  title: z.string().min(1),
  employer: z.object({ name: z.string(), url }),
  location: z.string(),
  email: z.string().email(),
  /** One line under the hero heading. */
  heroHeading: z.string().min(1),
  heroSubheading: z.string().min(1),
  /** Short positioning line (footer, author box, metadata). */
  tagline: z.string().min(1),
  /** Meta description for the site and the homepage. */
  description: z.string().min(1).max(200),
  bio: z.array(z.string().min(1)).min(1),
  interests: z.array(z.string().min(1)),
  social: z.object({ github: url, x: url, linkedin: url }),
  twitterHandle: z.string().startsWith("@"),
  skills: z.object({
    languages: z.array(z.string()),
    infrastructure: z.array(z.string()),
    cloud: z.array(z.string()),
  }),
  education: z.array(
    z.object({ degree: z.string(), school: z.string(), period: z.string() })
  ),
  honors: z.array(
    z.object({ title: z.string(), description: z.string(), link: z.union([url, z.literal("")]) })
  ),
  /** Where the résumé actually lives today. /resume.pdf redirects here until a PDF is added to content/. */
  resumeUrl: z.string().min(1),
  /** The public résumé link used across the site; counted server-side. */
  resumePath: z.string().startsWith("/"),
  /** This website's own source repository. */
  siteRepo: url,
});
export type Profile = z.infer<typeof profileSchema>;

export const experienceSchema = z.array(
  z.object({
    company: z.string(),
    role: z.string(),
    period: z.string(),
    url,
    highlights: z.array(z.string().min(1)).min(1),
    skills: z.array(z.string()),
    /** Plain one-line version for the terminal. */
    terminalBullets: z.array(z.string()),
    terminalPeriod: z.string(),
  })
);
export type Experience = z.infer<typeof experienceSchema>[number];

const projectSection = z.object({
  title: z.string().min(1),
  body: z.array(z.string().min(1)).min(1),
});

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  tagline: z.string().min(1),
  status: z.enum(["active", "experimental", "archived"]),
  statusNote: z.string().optional(),
  /** One or two sentences for cards, metadata and JSON-LD. */
  summary: z.string().min(1).max(320),
  /** Meta description for the project page. */
  description: z.string().min(1).max(200),
  /** Keyword chips on cards. */
  stack: z.array(z.string()).min(1),
  language: z.string(),
  topics: z.array(topicSlugSchema).min(1),
  links: z.object({
    repo: url,
    docs: url.optional(),
    npm: url.optional(),
  }),
  /** `owner/name` for the GitHub API. */
  githubRepo: z.string().regex(/^[\w.-]+\/[\w.-]+$/),
  npmPackage: z.string().optional(),
  license: z.string().optional(),
  featured: z.boolean(),
  /** ISO date of the last content review, used for sitemap lastModified. */
  updatedAt: isoDate,
  highlights: z.array(z.string().min(1)).min(1),
  sections: z.array(projectSection).min(1),
  /** Terminal `open <id>` text. */
  terminalDetail: z.string().min(1),
});
export type Project = z.infer<typeof projectSchema>;

export const topicSchema = z.object({
  slug: topicSlugSchema,
  name: z.string().min(1),
  short: z.string().min(1),
  description: z.string().min(1).max(200),
  intro: z.array(z.string().min(1)).min(1),
  /** Post tags that belong to this topic. */
  tags: z.array(z.string().min(1)).min(1),
  /** Sub-areas shown as chips on the topic page. */
  subTopics: z.array(z.string()),
});
export type Topic = z.infer<typeof topicSchema>;

export const nowItemSchema = z.object({
  date: isoDate,
  text: z.string().min(1),
  href: z.string().optional(),
});
export const nowSchema = z.object({
  updatedAt: isoDate.optional(),
  items: z.array(nowItemSchema),
});
export type Now = z.infer<typeof nowSchema>;

export const usesSchema = z.object({
  updatedAt: isoDate.optional(),
  groups: z.array(
    z.object({
      title: z.string().min(1),
      items: z.array(z.object({ name: z.string().min(1), note: z.string().optional(), href: z.string().optional() })).min(1),
    })
  ),
});
export type Uses = z.infer<typeof usesSchema>;

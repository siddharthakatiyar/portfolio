import { z } from "zod";
import { topicSlugSchema } from "@/content/schema";

const dateLike = z
  .union([z.string(), z.date()])
  .refine((value) => !Number.isNaN(new Date(value).getTime()), "must be a valid date");

/**
 * Frontmatter contract for posts. Unknown keys are allowed (older posts carry
 * author/slug/jsonLd) but every key listed here is checked at build time, so a
 * typo in `topics` or `series` fails the build instead of silently doing nothing.
 */
export const postFrontmatterSchema = z
  .object({
    title: z.string().min(1),
    description: z.string().min(1),
    publishedAt: dateLike.optional(),
    pubDate: dateLike.optional(),
    date: dateLike.optional(),
    updatedAt: dateLike.optional(),
    status: z.enum(["published", "archived", "draft"]).optional(),
    tags: z.array(z.string().min(1)).optional(),
    /** Explicit topic hubs, in addition to those inferred from tags. */
    topics: z.array(topicSlugSchema).optional(),
    /** Posts that share a series name are linked in order. */
    series: z.object({ name: z.string().min(1), order: z.number().int().positive() }).optional(),
    featured: z.boolean().optional(),
    coverImage: z.string().optional(),
    /** Attribution line for the cover image, rendered under it. */
    coverCredit: z.string().min(1).optional(),
    canonicalUrl: z.string().url().optional(),
  })
  .passthrough()
  .refine((value) => value.publishedAt || value.pubDate || value.date, {
    message: "needs publishedAt",
    path: ["publishedAt"],
  });

export type PostFrontmatter = z.infer<typeof postFrontmatterSchema>;

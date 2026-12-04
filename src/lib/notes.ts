import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { z } from "zod";

const notesDir = path.join(process.cwd(), "content/notes");

const noteSchema = z
  .object({
    title: z.string().min(1),
    date: z.union([z.string(), z.date()]).refine((v) => !Number.isNaN(new Date(v).getTime()), "must be a valid date"),
    description: z.string().min(1).max(200),
    tags: z.array(z.string().min(1)).optional(),
    status: z.enum(["published", "draft"]).optional(),
  })
  .passthrough();

export interface Note {
  slug: string;
  title: string;
  /** ISO string. */
  date: string;
  description: string;
  tags: string[];
  content: string;
}

function load(file: string): Note {
  const slug = file.replace(/\.mdx?$/, "");
  const { data, content } = matter(fs.readFileSync(path.join(notesDir, file), "utf8"));
  const parsed = noteSchema.safeParse(data);
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => `${i.path.join(".") || "(root)"}: ${i.message}`).join("; ");
    throw new Error(`Invalid frontmatter in content/notes/${slug}: ${issues}`);
  }
  return {
    slug,
    title: parsed.data.title,
    date: new Date(parsed.data.date).toISOString(),
    description: parsed.data.description,
    tags: parsed.data.tags ?? [],
    content,
  };
}

/** Published notes, newest first. Drafts (`status: draft`) only appear in dev and Vercel previews. */
export function getNotes(): Note[] {
  if (!fs.existsSync(notesDir)) return [];
  const showDrafts = process.env.NODE_ENV === "development" || process.env.VERCEL_ENV === "preview";
  return fs
    .readdirSync(notesDir)
    .filter((file) => !file.startsWith(".") && /\.mdx?$/.test(file))
    .filter((file) => {
      if (showDrafts) return true;
      const { data } = matter(fs.readFileSync(path.join(notesDir, file), "utf8"));
      return data.status !== "draft";
    })
    .map(load)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getNote(slug: string): Note | null {
  return getNotes().find((note) => note.slug === slug) ?? null;
}

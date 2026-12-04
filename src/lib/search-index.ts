import { getListedPosts } from "@/lib/blog";
import { getNotes } from "@/lib/notes";
import { projects, topics } from "@/content";

export interface SearchItem {
  type: "Post" | "Project" | "Topic" | "Note";
  title: string;
  description: string;
  /** Site-relative path. */
  url: string;
  tags: string[];
  /** Plain-text body used for matching and snippets. */
  text: string;
}

const MAX_TEXT = 8000;

function plain(markdown: string): string {
  return markdown
    .replace(/^import .*$/gm, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/[`*_>#|~]/g, "")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_TEXT);
}

export function buildSearchIndex(): SearchItem[] {
  const items: SearchItem[] = [];
  for (const post of getListedPosts()) {
    items.push({
      type: "Post",
      title: post.meta.title,
      description: post.meta.description,
      url: `/blog/${post.slug}`,
      tags: post.meta.tags,
      text: plain(post.content),
    });
  }
  for (const note of getNotes()) {
    items.push({ type: "Note", title: note.title, description: note.description, url: `/notes/${note.slug}`, tags: note.tags, text: plain(note.content) });
  }
  for (const project of projects) {
    items.push({
      type: "Project",
      title: project.name,
      description: project.summary,
      url: `/projects/${project.slug}`,
      tags: [project.language, ...project.topics],
      text: plain(project.sections.map((section) => `${section.title}. ${section.body.join(" ")}`).join(" ")),
    });
  }
  for (const topic of topics) {
    items.push({ type: "Topic", title: topic.name, description: topic.short, url: `/topics/${topic.slug}`, tags: topic.subTopics, text: plain(topic.intro.join(" ")) });
  }
  return items;
}

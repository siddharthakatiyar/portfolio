import { profile } from "@/content";
import type { Project, Topic } from "@/content";

/**
 * Everything the homepage prompt can run. Built on the server from src/content
 * and the post list, then handed to the client dock as plain data.
 */
export type CommandAction =
  | { kind: "route"; href: string }
  | { kind: "anchor"; id: string }
  | { kind: "external"; href: string }
  | { kind: "search" }
  | { kind: "theme" }
  | { kind: "shell" }
  | { kind: "help" }
  | { kind: "clear" };

export interface Command {
  /** What you type. */
  name: string;
  aliases?: string[];
  /** One plain-language line shown next to the name. */
  hint: string;
  /** Accepts text after the name, e.g. `search postgres` or `theme dark`. */
  arg?: string;
  action: CommandAction;
}

interface Input {
  posts: { slug: string; title: string }[];
  projects: Pick<Project, "slug" | "name" | "tagline">[];
  topics: Pick<Topic, "slug" | "name">[];
}

export function buildCommands({ posts, projects, topics }: Input): Command[] {
  return [
    { name: "blog", aliases: ["writing", "posts"], hint: "Read all posts", action: { kind: "route", href: "/blog" } },
    { name: "projects", aliases: ["work"], hint: "Open-source projects", action: { kind: "route", href: "/projects" } },
    { name: "about", aliases: ["bio"], hint: "The longer introduction", action: { kind: "route", href: "/about" } },
    { name: "topics", hint: "Browse by subject", action: { kind: "route", href: "/topics" } },
    { name: "notes", hint: "Short notes", action: { kind: "route", href: "/notes" } },
    { name: "uses", hint: "Tools and setup", action: { kind: "route", href: "/uses" } },
    { name: "search", aliases: ["grep", "find"], arg: "query", hint: "Search posts, notes and projects", action: { kind: "search" } },
    { name: "experience", aliases: ["git log", "career"], hint: "Jump to experience on this page", action: { kind: "anchor", id: "experience" } },
    { name: "writing --latest", aliases: ["latest"], hint: "Jump to latest posts on this page", action: { kind: "anchor", id: "writing" } },
    { name: "subscribe", aliases: ["newsletter"], hint: "Get new posts by email", action: { kind: "anchor", id: "newsletter" } },
    ...projects.map<Command>((project) => ({
      name: `open ${project.slug}`,
      hint: `${project.name}: ${project.tagline}`,
      action: { kind: "route", href: `/projects/${project.slug}` },
    })),
    ...posts.map<Command>((post) => ({
      name: `read ${post.slug}`,
      hint: post.title,
      action: { kind: "route", href: `/blog/${post.slug}` },
    })),
    ...topics.map<Command>((topic) => ({
      name: `topic ${topic.slug}`,
      hint: topic.name,
      action: { kind: "route", href: `/topics/${topic.slug}` },
    })),
    { name: "resume", aliases: ["cv", "resume.pdf"], hint: "Open the résumé (PDF)", action: { kind: "external", href: profile.resumePath } },
    { name: "github", hint: "GitHub profile", action: { kind: "external", href: profile.social.github } },
    { name: "linkedin", hint: "LinkedIn profile", action: { kind: "external", href: profile.social.linkedin } },
    { name: "x", aliases: ["twitter"], hint: "X profile", action: { kind: "external", href: profile.social.x } },
    { name: "email", aliases: ["mail", "contact"], hint: "Write an email", action: { kind: "external", href: `mailto:${profile.email}` } },
    { name: "rss", aliases: ["feed"], hint: "RSS feed for new posts", action: { kind: "external", href: "/rss.xml" } },
    { name: "source", aliases: ["repo"], hint: "Source code of this site", action: { kind: "external", href: profile.siteRepo } },
    { name: "theme", arg: "light | dark | system", hint: "Switch colour theme", action: { kind: "theme" } },
    { name: "shell", aliases: ["terminal", "bash", "sh"], hint: "Open the full interactive shell", action: { kind: "shell" } },
    { name: "help", aliases: ["?", "ls"], hint: "List every command", action: { kind: "help" } },
    { name: "clear", hint: "Clear the prompt output", action: { kind: "clear" } },
  ];
}

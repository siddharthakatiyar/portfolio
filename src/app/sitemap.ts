import type { MetadataRoute } from "next";
import { getListedPosts, getIndexableTopics, postLastModified } from "@/lib/blog";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { getNotes } from "@/lib/notes";
import { now, projects, uses } from "@/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const posts = getListedPosts();
  const latest = posts.reduce<Date | null>((max, post) => {
    const date = postLastModified(post);
    if (!max || date > max) return date;
    return max;
  }, null);
  const staticLastModified = latest ?? new Date("2026-01-01T00:00:00.000Z");
  const latestProject = projects
    .map((project) => new Date(project.updatedAt))
    .reduce<Date>((max, date) => (date > max ? date : max), new Date(0));
  const hubLastModified = latestProject > staticLastModified ? latestProject : staticLastModified;

  const routes: MetadataRoute.Sitemap = [
    { url: `${siteConfig.url}/`, lastModified: hubLastModified },
    { url: absoluteUrl("/blog"), lastModified: staticLastModified },
    { url: absoluteUrl("/projects"), lastModified: latestProject },
    { url: absoluteUrl("/topics"), lastModified: hubLastModified },
    { url: absoluteUrl("/about"), lastModified: hubLastModified },
  ];

  const notes = getNotes();
  const latestNote = notes[0] ? new Date(notes[0].date) : null;
  // Optional sections are listed only once they have content.
  if (now.items.length > 0) {
    const newest = [...now.items].sort((a, b) => b.date.localeCompare(a.date))[0].date;
    routes.push({ url: absoluteUrl("/now"), lastModified: new Date(newest) });
  }
  if (uses.groups.length > 0) {
    routes.push({ url: absoluteUrl("/uses"), lastModified: uses.updatedAt ? new Date(uses.updatedAt) : hubLastModified });
  }
  if (latestNote) routes.push({ url: absoluteUrl("/notes"), lastModified: latestNote });
  const noteRoutes: MetadataRoute.Sitemap = notes.map((note) => ({
    url: absoluteUrl(`/notes/${note.slug}`),
    lastModified: new Date(note.date),
  }));

  const projectRoutes: MetadataRoute.Sitemap = projects.map((project) => ({
    url: absoluteUrl(`/projects/${project.slug}`),
    lastModified: new Date(project.updatedAt),
  }));

  // Only topics with at least one post or project are indexable.
  const topicRoutes: MetadataRoute.Sitemap = getIndexableTopics().map((topic) => ({
    url: absoluteUrl(`/topics/${topic.slug}`),
    lastModified: staticLastModified,
  }));

  const postRoutes: MetadataRoute.Sitemap = posts.map((post) => ({
    url: absoluteUrl(`/blog/${post.slug}`),
    lastModified: postLastModified(post),
  }));

  return [...routes, ...projectRoutes, ...topicRoutes, ...postRoutes, ...noteRoutes];
}

import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { ProjectLinks } from "@/components/project-card";
import { ProjectStatsRow } from "@/components/project-stats";
import { getPostsForTopic } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { breadcrumbNode, softwareSourceCodeNode } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";
import { BlogCard } from "@/components/blog-card";
import { getProject, getTopic, projects } from "@/content";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: "Project Not Found", robots: { index: false, follow: false } };
  return pageMetadata({
    title: `${project.name}: ${project.tagline}`,
    description: project.description,
    path: `/projects/${project.slug}`,
  });
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const path = `/projects/${project.slug}`;
  const stats = await getProjectStats(project);
  const topics = project.topics.map((topicSlug) => getTopic(topicSlug)).filter((t) => t !== undefined);
  // Writing about this project: posts that share a tag with one of its topics and mention the project.
  const related = topics
    .flatMap((topic) => getPostsForTopic(topic))
    .filter((post, index, all) => all.findIndex((other) => other.slug === post.slug) === index)
    .filter((post) => (post.meta.tags ?? []).some((tag) => tag.toLowerCase() === project.slug))
    .slice(0, 2);

  return (
    <article className="container mx-auto max-w-4xl px-4 md:px-8 py-16 md:py-24">
      <JsonLd
        data={[
          softwareSourceCodeNode(project, path),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Projects", path: "/projects" },
            { name: project.name, path },
          ]),
        ]}
      />
      <Link
        href="/projects"
        className="text-xs text-muted-foreground hover:text-primary mb-8 inline-flex items-center gap-2 transition-colors"
      >
        <ChevronLeft className="h-3 w-3" aria-hidden="true" />
        All projects
      </Link>

      <header className="glass-panel rounded-3xl p-6 md:p-10 mb-10">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{project.name}</h1>
          <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary border border-primary/20 capitalize">
            {project.status}
          </span>
        </div>
        <p className="text-lg text-foreground/90 font-medium mb-3">{project.tagline}</p>
        <p className="text-muted-foreground leading-relaxed mb-6">{project.summary}</p>
        {project.statusNote && (
          <p className="text-sm text-muted-foreground border-l-2 border-primary/40 pl-4 mb-6">
            {project.statusNote}
          </p>
        )}
        <div className="mb-6">
          <ProjectStatsRow stats={stats} />
        </div>
        <ProjectLinks project={project} />
      </header>

      <section aria-labelledby="highlights" className="mb-12">
        <h2 id="highlights" className="text-xl font-bold tracking-tight mb-4">
          Highlights
        </h2>
        <ul className="space-y-2">
          {project.highlights.map((point) => (
            <li key={point} className="flex gap-3 text-muted-foreground leading-relaxed">
              <span className="text-muted-foreground/50 mt-0.5" aria-hidden="true">▹</span>
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="space-y-12">
        {project.sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-xl font-bold tracking-tight mb-4">{section.title}</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>

      <section aria-labelledby="stack" className="mt-12">
        <h2 id="stack" className="text-xl font-bold tracking-tight mb-4">
          Built with
        </h2>
        <ul className="flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <li
              key={tech}
              className="text-xs font-medium bg-muted/50 border border-border/50 text-muted-foreground px-2.5 py-1 rounded-md"
            >
              {tech}
            </li>
          ))}
        </ul>
      </section>

      {topics.length > 0 && (
        <section aria-labelledby="topics" className="mt-12">
          <h2 id="topics" className="text-xl font-bold tracking-tight mb-4">
            Topics
          </h2>
          <ul className="flex flex-wrap gap-3">
            {topics.map((topic) => (
              <li key={topic.slug}>
                <Link href={`/topics/${topic.slug}`} className="text-primary font-medium hover:underline">
                  {topic.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="writing" className="mt-16 pt-10 border-t border-border/50">
          <h2 id="writing" className="text-2xl font-bold mb-8">
            Writing about {project.name}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {related.map((post) => (
              <BlogCard
                key={post.slug}
                title={post.meta.title}
                description={post.meta.description}
                pubDate={post.meta.pubDate}
                slug={post.slug}
                tags={post.meta.tags}
                readingTime={post.meta.readingTime}
                coverImage={post.meta.coverImage}
              />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

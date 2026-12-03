import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { BlogCard } from "@/components/blog-card";
import { JsonLd } from "@/components/json-ld";
import { ProjectCard } from "@/components/project-card";
import { getPostsForTopic, topicHasContent } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { breadcrumbNode, collectionPageNode } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";
import { getTopic, projects, topics } from "@/content";

interface Props {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return topics.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return { title: "Topic Not Found", robots: { index: false, follow: false } };
  // A topic with no posts and no projects would be a thin page: keep it out of search.
  return pageMetadata({
    title: topic.name,
    description: topic.description,
    path: `/topics/${topic.slug}`,
    noindex: !topicHasContent(topic),
  });
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  const topic = getTopic(slug);
  if (!topic) notFound();

  const path = `/topics/${topic.slug}`;
  const posts = getPostsForTopic(topic);
  const topicProjects = projects.filter((project) => project.topics.includes(topic.slug));
  const projectsWithStats = await Promise.all(
    topicProjects.map(async (project) => ({ project, stats: await getProjectStats(project) }))
  );

  return (
    <div className="container mx-auto max-w-screen-2xl px-4 md:px-8 py-16 md:py-24">
      <JsonLd
        data={[
          collectionPageNode({ path, name: topic.name, description: topic.description }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Topics", path: "/topics" },
            { name: topic.name, path },
          ]),
        ]}
      />
      <Link
        href="/topics"
        className="text-xs text-muted-foreground hover:text-primary mb-8 inline-flex items-center gap-2 transition-colors"
      >
        <ChevronLeft className="h-3 w-3" aria-hidden="true" />
        All topics
      </Link>

      <div className="max-w-3xl mb-12">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">{topic.name}</h1>
        <div className="space-y-3 text-muted-foreground leading-relaxed">
          {topic.intro.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        {topic.subTopics.length > 0 && (
          <ul className="flex flex-wrap gap-2 mt-5" aria-label="Sub-topics">
            {topic.subTopics.map((sub) => (
              <li
                key={sub}
                className="text-xs font-medium bg-muted/50 border border-border/50 text-muted-foreground px-2.5 py-1 rounded-md"
              >
                {sub}
              </li>
            ))}
          </ul>
        )}
      </div>

      {projectsWithStats.length > 0 && (
        <section aria-labelledby="projects" className="mb-16">
          <h2 id="projects" className="text-2xl font-bold tracking-tight mb-6">
            Projects
          </h2>
          <div className="grid grid-cols-1 gap-6 max-w-5xl">
            {projectsWithStats.map(({ project, stats }) => (
              <ProjectCard key={project.slug} project={project} stats={stats} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="writing">
        <h2 id="writing" className="text-2xl font-bold tracking-tight mb-6">
          Writing
        </h2>
        {posts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {posts.map((post) => (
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
        ) : (
          <p className="text-muted-foreground">
            Nothing published on this topic yet.{" "}
            <Link href="#subscribe" className="text-primary hover:underline">
              Subscribe
            </Link>{" "}
            to get new posts by email.
          </p>
        )}
      </section>
    </div>
  );
}

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { getPostsForTopic } from "@/lib/blog";
import { breadcrumbNode, collectionPageNode } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";
import { projects, topics } from "@/content";

const description =
  "The four areas this site covers: backend engineering, infrastructure and reliability, open-source software and AI agent infrastructure.";

export const metadata = pageMetadata({ title: "Topics", description, path: "/topics" });

export default function TopicsPage() {
  return (
    <div className="container mx-auto max-w-screen-2xl px-4 md:px-8 py-16 md:py-24">
      <JsonLd
        data={[
          collectionPageNode({ path: "/topics", name: "Topics", description }),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "Topics", path: "/topics" },
          ]),
        ]}
      />
      <div className="max-w-3xl mb-12">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Topics</h1>
        <p className="text-base text-muted-foreground leading-relaxed">
          What this site is about. Each topic collects the posts and projects that belong to it.
        </p>
      </div>
      <ul className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl">
        {topics.map((topic) => {
          const postCount = getPostsForTopic(topic).length;
          const projectCount = projects.filter((p) => p.topics.includes(topic.slug)).length;
          return (
            <li key={topic.slug} className="relative">
              <div className="h-full glass-panel rounded-2xl p-6 md:p-8 hover:border-primary/40 transition-all group">
                <h2 className="text-xl font-semibold mb-2 flex items-center justify-between gap-3">
                  <Link
                    href={`/topics/${topic.slug}`}
                    className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:underline"
                  >
                    {topic.name}
                  </Link>
                  <ArrowRight
                    className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{topic.short}</p>
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground/70">
                  {postCount} {postCount === 1 ? "post" : "posts"} · {projectCount}{" "}
                  {projectCount === 1 ? "project" : "projects"}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

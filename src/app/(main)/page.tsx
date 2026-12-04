import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BlogCard } from "@/components/blog-card";
import { ScrollFade } from "@/components/scroll-fade";
import { ScrollIndicator } from "@/components/scroll-indicator";
import { CinematicHero } from "@/components/cinematic-hero";
import { FocusAreas } from "@/components/focus-areas";
import { JsonLd } from "@/components/json-ld";
import { Newsletter } from "@/components/newsletter";
import { ProjectCard } from "@/components/project-card";
import { getListedPosts } from "@/lib/blog";
import { getProjectStats } from "@/lib/integrations";
import { siteGraph } from "@/lib/jsonld";
import { getFeaturedProjects, now, profile } from "@/content";

export default async function Home() {
  const latestPosts = getListedPosts().slice(0, 3);
  const featured = getFeaturedProjects();
  const featuredWithStats = await Promise.all(
    featured.map(async (project) => ({ project, stats: await getProjectStats(project) }))
  );
  const nowItems = [...now.items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);

  return (
    <div data-scroll-snap>
      <JsonLd data={siteGraph()} />

      {/* Hero */}
      <CinematicHero />

      {/* Focus areas + open source */}
      <ScrollFade className="min-h-[calc(100svh-3.5rem)] snap-start snap-always relative flex flex-col">
        <div className="container mx-auto max-w-screen-2xl px-4 md:px-8 pt-16 pb-28 flex-grow flex flex-col gap-16">
          <section aria-labelledby="focus-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
              <h2 id="focus-heading" className="text-3xl font-bold tracking-tight">
                What I work on
              </h2>
              <Link href="/topics" className="text-primary font-medium hover:underline">
                All topics &rarr;
              </Link>
            </div>
            <p className="text-muted-foreground max-w-3xl mb-8 leading-relaxed">{profile.bio[0]}</p>
            <FocusAreas />
          </section>

          <section aria-labelledby="oss-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-8">
              <h2 id="oss-heading" className="text-3xl font-bold tracking-tight">
                Open source
              </h2>
              <Link href="/projects" className="text-primary font-medium hover:underline">
                All projects &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-6">
              {featuredWithStats.map(({ project, stats }) => (
                <ProjectCard key={project.slug} project={project} stats={stats} highlight />
              ))}
            </div>
          </section>
        </div>
        <ScrollIndicator />
      </ScrollFade>

      {/* Latest writing (+ now, when there is something current) */}
      <ScrollFade className="min-h-[calc(100svh-3.5rem)] snap-start snap-always relative">
        <section
          aria-labelledby="writing-heading"
          className="container mx-auto max-w-screen-2xl px-4 md:px-8 pt-16 pb-24 h-full flex flex-col justify-center"
        >
          <div className="flex justify-between items-baseline mb-10">
            <h2 id="writing-heading" className="text-3xl font-bold tracking-tight">
              Latest writing
            </h2>
            <Link href="/blog" className="text-primary font-medium hover:underline">
              View all posts &rarr;
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {latestPosts.map((post) => (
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

          {nowItems.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold tracking-tight mb-6">Now</h2>
              <ul className="space-y-3">
                {nowItems.map((item) => (
                  <li key={`${item.date}-${item.text}`} className="flex gap-4 text-muted-foreground">
                    <time className="font-mono text-sm shrink-0 pt-0.5" dateTime={item.date}>
                      {item.date}
                    </time>
                    <span>{item.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
        <ScrollIndicator />
      </ScrollFade>

      {/* Newsletter first, contact second */}
      <ScrollFade className="min-h-[calc(100svh-3.5rem)] snap-start snap-always flex flex-col items-center justify-center text-center px-4 relative">
        <section id="newsletter" aria-labelledby="newsletter-heading" className="container mx-auto max-w-4xl py-24 scroll-mt-24">
          <div className="relative group">
            <div className="absolute -inset-1 bg-linear-to-r from-primary to-primary-foreground opacity-25 blur-3xl group-hover:opacity-50 transition duration-1000 group-hover:duration-200" />
            <div className="relative bg-card/50 backdrop-blur-xl border border-border/50 rounded-3xl p-8 md:p-16 shadow-2xl">
              <h2 id="newsletter-heading" className="text-3xl md:text-5xl font-bold tracking-tight mb-6">
                New posts, by email.
              </h2>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
                Notes on backend systems, infrastructure and the tooling behind AI coding agents. No spam, ever.
              </p>
              <div className="flex justify-center mb-8">
                <Newsletter source="home" />
              </div>
              <p className="text-sm text-muted-foreground">
                Or just say hi:{" "}
                <Button
                  render={<Link href={`mailto:${profile.email}`} />}
                  variant="link"
                  nativeButton={false}
                  className="px-1 h-auto"
                >
                  email
                </Button>
                <span aria-hidden="true">·</span>
                <Button
                  render={<Link href={profile.social.x} target="_blank" rel="noopener noreferrer" />}
                  variant="link"
                  nativeButton={false}
                  className="px-1 h-auto"
                >
                  X
                </Button>
              </p>
            </div>
          </div>
        </section>
      </ScrollFade>
    </div>
  );
}

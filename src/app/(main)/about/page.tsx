import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Icons } from "@/components/icons";
import {
  Mail,
  Download,
  MapPin,
  ExternalLink,
  Briefcase,
  GraduationCap,
  Award,
  Zap,
  FolderGit2
} from "lucide-react";
import { absoluteUrl, siteConfig } from "@/lib/site";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbNode, profilePageGraph } from "@/lib/jsonld";
import { experience, profile, projects } from "@/content";

const aboutDescription = `${profile.title} at ${profile.employer.name}. Backend engineering, infrastructure and open-source tooling for AI coding agents.`;

export const metadata: Metadata = {
  title: "About",
  description: aboutDescription,
  alternates: {
    canonical: absoluteUrl("/about"),
    types: {
      "application/rss+xml": "/rss.xml",
    },
  },
  openGraph: {
    title: `About | ${siteConfig.name}`,
    description: aboutDescription,
    url: absoluteUrl("/about"),
    siteName: siteConfig.name,
    locale: siteConfig.locale,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `About | ${siteConfig.name}`,
    description: aboutDescription,
    creator: siteConfig.twitter,
  },
};

export default function AboutPage() {
  return (
    <div className="container mx-auto max-w-5xl px-4 md:px-8 py-16 md:py-24">
      <JsonLd
        data={[
          profilePageGraph("/about"),
          breadcrumbNode([
            { name: "Home", path: "/" },
            { name: "About", path: "/about" },
          ]),
        ]}
      />
      <div className="glass-panel rounded-3xl p-6 md:p-10">
        {/* Header / Hero */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12 text-center md:text-left">
        <Image
          src="/profile.jpeg"
          alt="Siddhartha Katiyar"
          width={120}
          height={120}
          className="rounded-full border border-border object-cover shrink-0"
          priority
        />
        <div className="flex-1 w-full">
          <div className="mb-4">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">{profile.name}</h1>
            <p className="text-muted-foreground font-medium">{profile.title} at {profile.employer.name} · Backend & Infrastructure</p>
          </div>

          <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground text-sm mb-6">
            <MapPin className="h-4 w-4" />
            <span>{profile.location}</span>
          </div>

          <div className="space-y-4 text-lg text-foreground/80 leading-relaxed mb-6">
            {profile.bio.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>

          <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-6">
            <Link
              href={profile.social.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="GitHub"
            >
              <Icons.gitHub className="h-5 w-5" />
            </Link>
            <Link
              href={profile.social.x}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="X (Twitter)"
            >
              <Icons.twitter className="h-[18px] w-[18px]" />
            </Link>
            <Link
              href={profile.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="LinkedIn"
            >
              <Icons.linkedin className="h-5 w-5" />
            </Link>
            <Link
              href={`mailto:${profile.email}`}
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Email"
            >
              <Mail className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </div>

      <Separator className="my-12" />

      {/* What I'm Interested In */}
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-6">
          <Zap className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-bold tracking-tight">What I&apos;m Interested In</h2>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {profile.interests.map((interest, i) => (
            <li key={i} className="flex items-center gap-3 text-muted-foreground">
              <div className="h-1.5 w-1.5 rounded-full bg-primary/50 shrink-0" />
              <span>{interest}</span>
            </li>
          ))}
        </ul>
      </section>

      <Separator className="my-12" />

      {/* Experience */}
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-8">
          <Briefcase className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-bold tracking-tight">Experience</h2>
        </div>

        <div className="space-y-10">
          {experience.map((job) => (
            <div key={job.company} className="relative pl-4 md:pl-0">
              <div className="hidden md:block absolute left-[-21px] top-2 h-2 w-2 rounded-full bg-border" />
              <div className="hidden md:block absolute left-[-18px] top-4 bottom-[-32px] w-px bg-border/50" />
              
              <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-1 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-semibold text-foreground">{job.role}</h3>
                  <span className="text-muted-foreground hidden sm:inline">at</span>
                  <Link
                    href={job.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline font-medium inline-flex items-center gap-1"
                  >
                    {job.company}
                  </Link>
                </div>
                <span className="text-sm text-muted-foreground font-mono shrink-0">{job.period}</span>
              </div>
              
              <ul className="space-y-2 mb-4">
                {job.highlights.map((point, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex gap-3 items-start">
                    <span className="text-muted-foreground mt-0.5">▹</span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>
              
              <div className="flex flex-wrap gap-2">
                {job.skills.map((s) => (
                  <Badge key={s} variant="secondary" className="text-xs font-normal bg-muted/50 text-muted-foreground">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Separator className="my-12" />

      {/* Projects */}
      <section className="mb-12">
        <div className="flex items-center gap-2 mb-8">
          <FolderGit2 className="h-5 w-5 text-muted-foreground" />
          <h2 className="text-xl font-bold tracking-tight">Projects</h2>
        </div>

        <div className="space-y-10">
          {projects.map((project) => (
            <div key={project.slug} className="relative pl-4 md:pl-0">
              <div className="hidden md:block absolute left-[-21px] top-2 h-2 w-2 rounded-full bg-border" />
              <div className="hidden md:block absolute left-[-18px] top-4 bottom-[-32px] w-px bg-border/50" />

              <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-1 mb-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-semibold text-foreground">
                    <Link href={`/projects/${project.slug}`} className="hover:text-primary transition-colors">
                      {project.name}
                    </Link>
                  </h3>
                  <span className="text-muted-foreground hidden sm:inline">—</span>
                  <span className="text-foreground/80 font-medium">{project.tagline}</span>
                </div>
                <Link
                  href={project.links.repo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors text-sm shrink-0 flex items-center gap-1"
                >
                  GitHub <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>

              <ul className="space-y-2 mb-4">
                {project.highlights.map((point, i) => (
                  <li key={i} className="text-sm text-muted-foreground flex gap-3 items-start">
                    <span className="text-muted-foreground mt-0.5" aria-hidden="true">▹</span>
                    <span className="leading-relaxed">{point}</span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-wrap gap-2">
                {project.stack.map((s) => (
                  <Badge key={s} variant="secondary" className="text-xs font-normal bg-muted/50 text-muted-foreground">
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Separator className="my-12" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Education */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <GraduationCap className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-xl font-bold tracking-tight">Education</h2>
          </div>
          {profile.education.map((item) => (
            <p key={item.degree} className="text-muted-foreground text-sm">
              <span className="font-medium text-foreground">{item.degree}</span> <br />
              {item.school} <br />
              <span className="font-mono text-xs mt-1 block">{item.period}</span>
            </p>
          ))}
        </section>

        {/* Awards */}
        <section>
          <div className="flex items-center gap-2 mb-6">
            <Award className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-xl font-bold tracking-tight">Honors</h2>
          </div>
          <ul className="space-y-4">
            {profile.honors.map((award) => (
              <li key={award.title} className="text-sm">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="font-medium text-foreground">{award.title}</span>
                  {award.link && (
                    <Link
                      href={award.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${award.title} profile (opens in a new tab)`}
                      className="text-muted-foreground hover:text-primary transition-colors"
                    >
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  )}
                </div>
                <p className="text-muted-foreground text-xs">{award.description}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      </div>

      <Separator className="my-16" />
      
      {/* Contact CTA */}
      <section className="pb-12 text-center">
        <div className="relative group max-w-2xl mx-auto">
          <div className="absolute -inset-1 bg-linear-to-r from-primary/50 to-primary-foreground/50 opacity-10 blur-2xl group-hover:opacity-20 transition duration-1000 group-hover:duration-200" />
          <div className="relative bg-muted/20 border border-border/50 rounded-2xl p-8 md:p-12">
            <h2 className="text-2xl font-bold tracking-tight mb-4">Stay in touch</h2>
            <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
              I write about backend systems, infrastructure and AI agent tooling. Subscribe for new posts, or just say hi.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button
                render={<Link href="#subscribe" />}
                size="default"
                nativeButton={false}
                className="px-6 w-full sm:w-auto"
              >
                Subscribe
              </Button>
              <Button
                render={<Link href={`mailto:${profile.email}`} />}
                variant="outline"
                size="default"
                nativeButton={false}
                className="px-6 w-full sm:w-auto"
              >
                Say hi
              </Button>
              <Button 
                render={<Link href={profile.social.x} target="_blank" rel="noopener noreferrer" />} 
                variant="outline" 
                size="default" 
                nativeButton={false}
                className="px-6 w-full sm:w-auto"
              >
                DM on X
              </Button>
              <Button
                render={
                  <Link
                    href={profile.resumePath}
                    target="_blank"
                    rel="noopener noreferrer"
                  />
                }
                nativeButton={false}
                variant="ghost"
                className="px-4 w-full sm:w-auto gap-2 text-muted-foreground hover:text-foreground"
              >
                <Download className="h-4 w-4" />
                Résumé
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

import { Terminal } from "./terminal/terminal";
import { ScrollIndicator } from "./scroll-indicator";
import { Button } from "./ui/button";
import Link from "next/link";
import { profile } from "@/content";

export function CinematicHero() {
  return (
    <section className="relative container mx-auto max-w-screen-2xl px-4 md:px-8 flex flex-col items-center justify-center min-h-[calc(100svh-3.5rem)] snap-start snap-always py-20 lg:py-0 overflow-hidden">
      <div className="flex w-full items-center justify-center gap-12 flex-col lg:flex-row">
        <div className="max-w-xl text-center lg:text-left flex-1 mt-10 lg:mt-0">
          <h1 className="text-4xl md:text-5xl lg:text-4xl xl:text-5xl 2xl:text-6xl font-bold tracking-tight mb-6 leading-tight text-balance">
            {profile.heroHeading}
          </h1>
          <p className="text-base md:text-xl text-muted-foreground mb-10 font-medium">
            {profile.heroSubheading}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Button render={<Link href="/blog" />} size="lg" nativeButton={false}>
              Read the writing
            </Button>
            <Button render={<Link href="/projects" />} variant="outline" size="lg" nativeButton={false}>
              See the projects
            </Button>
            <Button render={<Link href="#newsletter" />} variant="ghost" size="lg" nativeButton={false}>
              Subscribe
            </Button>
          </div>
        </div>

        <div className="w-full lg:w-[600px] xl:w-[700px] flex-shrink-0">
          <div className="relative group">
            <div className="absolute -inset-1 bg-linear-to-r from-primary/30 to-primary-foreground/30 blur-xl opacity-20 group-hover:opacity-40 transition duration-1000 rounded-xl" />
            <div className="relative">
              <Terminal />
            </div>
          </div>
        </div>
      </div>

      <div className="hidden lg:block absolute bottom-8 left-1/2 -translate-x-1/2 relative">
        <ScrollIndicator />
      </div>
    </section>
  );
}

import Link from "next/link";
import { Newsletter } from "@/components/newsletter";
import { Icons } from "@/components/icons";
import { getNotes } from "@/lib/notes";
import { now, profile, uses } from "@/content";

export function Footer() {
  const hasNotes = getNotes().length > 0;
  return (
    <footer className="border-t py-12 bg-background relative z-10 md:snap-end">
      <div className="container px-4 md:px-8 mx-auto max-w-screen-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <h2 className="font-bold mb-4 text-lg">siddhartha.<span className="italic font-medium">work</span></h2>
            <p className="text-muted-foreground text-sm mb-6 leading-relaxed max-w-sm">
              {profile.tagline}
            </p>
            <div className="flex space-x-6">
              <a 
                href={profile.social.github} 
                target="_blank" 
                rel="noreferrer" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="GitHub"
              >
                <Icons.gitHub className="h-5 w-5" />
              </a>
              <a 
                href={profile.social.x} 
                target="_blank" 
                rel="noreferrer" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="X (Twitter)"
              >
                <Icons.twitter className="h-[18px] w-[18px]" />
              </a>
              <a 
                href={profile.social.linkedin} 
                target="_blank" 
                rel="noreferrer" 
                className="text-muted-foreground hover:text-foreground transition-colors"
                aria-label="LinkedIn"
              >
                <Icons.linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>
          <div className="flex flex-col items-center md:items-start text-center md:text-left">
            <h2 className="font-bold mb-4">Quick Links</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link href="/" className="hover:text-foreground">Home</Link></li>
              <li><Link href="/blog" className="hover:text-foreground">Writing</Link></li>
              <li><Link href="/projects" className="hover:text-foreground">Projects</Link></li>
              <li><Link href="/topics" className="hover:text-foreground">Topics</Link></li>
              {now.items.length > 0 && <li><Link href="/now" className="hover:text-foreground">Now</Link></li>}
              {hasNotes && <li><Link href="/notes" className="hover:text-foreground">Notes</Link></li>}
              {uses.groups.length > 0 && <li><Link href="/uses" className="hover:text-foreground">Uses</Link></li>}
              <li><Link href="/about" className="hover:text-foreground">About</Link></li>
              <li><Link href="/search" className="hover:text-foreground">Search</Link></li>
              <li><a href="/rss.xml" className="hover:text-foreground">RSS</a></li>
            </ul>
          </div>
          <div id="subscribe" className="flex flex-col items-center md:items-start text-center md:text-left scroll-mt-24">
            <h2 className="font-bold mb-4">Subscribe to my newsletter</h2>
            <p className="text-muted-foreground text-sm mb-4 max-w-xs">
              Get an email whenever I write a new post. No spam, ever.
            </p>
            <Newsletter source="footer" />
          </div>
        </div>
        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} {profile.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

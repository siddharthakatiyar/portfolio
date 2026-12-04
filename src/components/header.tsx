"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { Icons } from "@/components/icons";
import { profile } from "@/content";
import { FolderGit2, Layers, Mail, Search } from "lucide-react";

const routes = [
  { href: "/blog", label: "Writing" },
  { href: "/projects", label: "Projects" },
  { href: "/topics", label: "Topics" },
  { href: "/about", label: "About" },
];

const mobileRoutes = [{ href: "/", label: "Home" }, ...routes];

const routeIcons = {
  "/": Icons.home,
  "/blog": Icons.blog,
  "/projects": FolderGit2,
  "/topics": Layers,
  "/about": Icons.user,
} as const;

function isActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center px-4 md:px-8 mx-auto">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
              siddhartha.<span className="italic font-medium">work</span>
          </Link>
          <nav aria-label="Primary" className="flex items-center space-x-6 text-sm font-medium">
            {routes.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                aria-current={isActive(pathname, route.href) ? "page" : undefined}
                className={`transition-colors hover:text-foreground/80 ${
                  isActive(pathname, route.href) ? "text-foreground" : "text-foreground/60"
                }`}
              >
                {route.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Mobile branding */}
        <div className="md:hidden flex-1 flex items-center">
          <Link href="/" className="flex items-center space-x-2">
              siddhartha.<span className="italic font-medium">work</span>
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <Button
            render={<Link href="#subscribe" />}
            variant="outline"
            size="sm"
            nativeButton={false}
            className="hidden md:inline-flex"
          >
            Subscribe
          </Button>
          <Button
            render={<Link href="/search" aria-label="Search" />}
            variant="ghost"
            size="icon"
            nativeButton={false}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </Button>
          <ThemeToggle />
          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  className="px-0 text-base hover:bg-transparent focus-visible:bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 md:hidden"
                >
                  <Icons.menu className="h-6 w-6" aria-hidden="true" />
                  <span className="sr-only">Open menu</span>
                </Button>
              }
            />
            <SheetContent side="left" className="w-[300px] sm:w-[400px] flex flex-col p-0 bg-background border-r">
              <div className="p-6 border-b">
                <SheetTitle className="font-bold text-lg tracking-tight">siddhartha.<span className="italic font-medium">work</span></SheetTitle>
                <SheetDescription className="sr-only">Site navigation</SheetDescription>
              </div>
              
              <div className="flex-1 overflow-y-auto py-6 px-4">
                <nav aria-label="Mobile" className="flex flex-col space-y-4">
                  {mobileRoutes.map((route) => {
                    const Icon = routeIcons[route.href as keyof typeof routeIcons];
                    return (
                      <Link
                        key={route.href}
                        href={route.href}
                        aria-current={isActive(pathname, route.href) ? "page" : undefined}
                        className={`flex items-center gap-4 px-4 py-3 rounded-lg text-lg font-medium transition-all ${
                          isActive(pathname, route.href)
                            ? "bg-primary/10 text-primary" 
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                        {route.label}
                      </Link>
                    );
                  })}
                  <Link
                    href="#subscribe"
                    className="flex items-center gap-4 px-4 py-3 rounded-lg text-lg font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
                  >
                    <Mail className="h-5 w-5" aria-hidden="true" />
                    Subscribe
                  </Link>
                </nav>
              </div>

              <div className="p-6 border-t bg-muted/20">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Connect</span>
                </div>
                <div className="flex gap-6">
                  <Link href={profile.social.github} target="_blank" rel="noreferrer" aria-label="GitHub" className="text-muted-foreground hover:text-foreground transition-colors">
                    <Icons.gitHub className="h-5 w-5" />
                  </Link>
                  <Link href={profile.social.x} target="_blank" rel="noreferrer" aria-label="X (Twitter)" className="text-muted-foreground hover:text-foreground transition-colors">
                    <Icons.twitter className="h-5 w-5" />
                  </Link>
                  <Link href={profile.social.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn" className="text-muted-foreground hover:text-foreground transition-colors">
                    <Icons.linkedin className="h-5 w-5" />
                  </Link>
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

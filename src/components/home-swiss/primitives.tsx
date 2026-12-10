import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** Page gutter and 12-column grid shared by every band, aligned with the site header. */
export const frame = "mx-auto w-full max-w-screen-2xl px-4 md:px-8";
export const grid = "grid grid-cols-4 gap-x-4 md:grid-cols-12 md:gap-x-6";

interface SectionProps {
  id: string;
  index: string;
  title: string;
  kicker: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}

/** A numbered band: index and title in the left three columns, content in the right nine. */
export function Section({ id, index, title, kicker, aside, children }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn(frame, "scroll-mt-20")}>
      <div className={cn(grid, "gap-y-8 border-t border-(--sw-rule-strong) pt-6 pb-14 md:pb-20")}>
        <header className="col-span-4 md:col-span-3">
          <div className="md:sticky md:top-20">
            <p className="sw-label">
              <span className="text-(--sw-accent)">{index}</span>
              <span aria-hidden="true"> / </span>
              {kicker}
            </p>
            <h2 id={headingId} className="mt-3 text-2xl font-semibold tracking-tight text-balance md:text-3xl">
              {title}
            </h2>
            {aside && <div className="mt-4 text-sm text-(--sw-muted)">{aside}</div>}
          </div>
        </header>
        <div className="col-span-4 min-w-0 md:col-span-9">{children}</div>
      </div>
    </section>
  );
}

/** Internal "more" link with an arrow that nudges on hover. */
export function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground underline decoration-(--sw-rule) underline-offset-4 transition-colors hover:decoration-(--sw-accent)"
    >
      {children}
      <ArrowRight
        aria-hidden="true"
        className="size-4 text-(--sw-accent) transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </Link>
  );
}

/** External link marked with ↗ and a screen-reader hint. */
export function ExternalLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group inline-flex items-center gap-1 underline decoration-(--sw-rule) underline-offset-4 transition-colors hover:decoration-(--sw-accent)",
        className
      )}
    >
      {children}
      <ArrowUpRight
        aria-hidden="true"
        className="size-3.5 shrink-0 text-(--sw-muted) transition-colors group-hover:text-(--sw-accent)"
      />
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

/** Value or an em dash with an accessible "not available". */
export function Value({ children }: { children: React.ReactNode }) {
  if (children === null || children === undefined || children === "") {
    return (
      <>
        <span aria-hidden="true" className="text-(--sw-muted)">
          —
        </span>
        <span className="sr-only">not available</span>
      </>
    );
  }
  return <>{children}</>;
}

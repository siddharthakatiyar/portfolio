import { IBM_Plex_Mono, IBM_Plex_Sans_Condensed } from "next/font/google";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Drafting lettering: condensed sans for titles, mono for annotations. Homepage only. */
export const bpDisplay = IBM_Plex_Sans_Condensed({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-bp-display",
  display: "swap",
});

export const bpMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-bp-mono",
  display: "swap",
});

interface ServiceProps {
  id: string;
  /** Sheet reference, e.g. "02". */
  index: string;
  /** Service address shown as the annotation, e.g. "svc/experience". */
  address: string;
  title: string;
  lede?: React.ReactNode;
  aside?: React.ReactNode;
  live?: boolean;
  children: React.ReactNode;
}

/**
 * One "service" on the sheet: a real <section> + <h2>, hung off the spine by a port.
 * The diagram language is decoration on top of ordinary document structure.
 */
export function Service({ id, index, address, title, lede, aside, live, children }: ServiceProps) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className="bp-service relative scroll-mt-20 pl-9 md:pl-12">
      <span className={cn("bp-port", live && "bp-port--live")} aria-hidden="true" />
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 mb-8">
        <div className="max-w-2xl">
          <p className="bp-label mb-2">
            <span className="text-(--bp-redline)">{index}</span>
            <span aria-hidden="true"> · </span>
            {address}
          </p>
          <h2 id={headingId} className="bp-display text-3xl md:text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.01em]">
            {title}
          </h2>
          {lede ? <p className="mt-3 text-(--bp-ink-2) leading-relaxed">{lede}</p> : null}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** |<—— label ——>|  A dimension line. Not to scale, and it says so. */
export function Dimension({ label, className }: { label: React.ReactNode; className?: string }) {
  return (
    <div className={cn("bp-dim", className)}>
      <span className="bp-dim__tick" aria-hidden="true" />
      <span className="bp-dim__rule bp-dim__rule--start" aria-hidden="true" />
      <span className="bp-label text-(--bp-ink-2)! whitespace-nowrap">{label}</span>
      <span className="bp-dim__rule bp-dim__rule--end" aria-hidden="true" />
      <span className="bp-dim__tick" aria-hidden="true" />
    </div>
  );
}

export function Balloon({ n }: { n: number }) {
  return (
    <span className="bp-balloon" aria-hidden="true">
      {n}
    </span>
  );
}

/** A section-wide link styled as an annotation: "ALL POSTS →". */
export function SheetLink({ href, children, external }: { href: string; children: React.ReactNode; external?: boolean }) {
  const className =
    "bp-label bp-link text-(--bp-ink)! hover:text-(--bp-redline)! inline-flex items-center gap-1.5 py-2";
  const inner = (
    <>
      {children}
      <span aria-hidden="true">{external ? "↗" : "→"}</span>
    </>
  );
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}

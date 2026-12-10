import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import s from "./editorial.module.css";

export const shell = "container mx-auto max-w-screen-2xl px-4 md:px-8";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function formatDate(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : dateFormat.format(date);
}

export function isoDate(value: string): string | undefined {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
}

/** Same rules as github-slugger (used by rehype-slug) for plain headings. */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

/** Text link in the page's vocabulary: ink with an accent underline. */
export function TextLink({
  href,
  children,
  className,
  external,
}: {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
}) {
  const cls = cn(s.link, className);
  if (external || href.startsWith("mailto:") || href.endsWith(".xml") || href.endsWith(".pdf")) {
    return (
      <a
        href={href}
        className={cls}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}

/**
 * A section of the monograph: a strong rule, the heading and its marginal note
 * in the left three columns, the matter in the remaining nine.
 */
export function Section({
  id,
  title,
  note,
  more,
  children,
  className,
}: {
  id: string;
  title: string;
  note?: ReactNode;
  more?: { href: string; label: string };
  children: ReactNode;
  className?: string;
}) {
  const headingId = `${id}-heading`;
  return (
    <section id={id} aria-labelledby={headingId} className={cn("scroll-mt-20", className)}>
      <div className={shell}>
        <div aria-hidden="true" className={cn("h-px bg-(--ed-rule-strong)", s.drawOnView)} />
        <div className="grid grid-cols-1 gap-x-8 gap-y-8 pt-6 md:grid-cols-12 md:pt-8">
          <div className="md:col-span-3">
            <h2
              id={headingId}
              className={cn(s.serif, "text-[2rem] leading-[1.05] font-medium tracking-[-0.02em] md:text-[2.5rem]")}
            >
              {title}
            </h2>
            {note && <p className="mt-3 max-w-[30ch] text-[0.9375rem] leading-relaxed text-(--ed-ink-2)">{note}</p>}
            {more && (
              <p className="mt-4 text-[0.9375rem]">
                <TextLink href={more.href}>{more.label}</TextLink>
              </p>
            )}
          </div>
          <div className="min-w-0 md:col-span-9">{children}</div>
        </div>
      </div>
    </section>
  );
}

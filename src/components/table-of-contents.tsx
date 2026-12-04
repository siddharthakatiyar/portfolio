"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import { useDomSnapshot } from "@/lib/use-dom-snapshot";

type Heading = { id: string; text: string; level: number };

const EMPTY_HEADINGS: Heading[] = [];

function readHeadings(): Heading[] {
  return Array.from(document.querySelectorAll(".prose h2, .prose h3")).map((element) => ({
    id: element.id,
    text: element.textContent || "",
    level: Number(element.tagName.charAt(1)),
  }));
}

export function TableOfContents({ collapsible = false }: { collapsible?: boolean }) {
  const activeIdRef = useRef("");

  const headings = useDomSnapshot(readHeadings, EMPTY_HEADINGS);

  const subscribeActive = useCallback((onStoreChange: () => void) => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && activeIdRef.current !== entry.target.id) {
            activeIdRef.current = entry.target.id;
            onStoreChange();
          }
        });
      },
      { rootMargin: "0% 0% -80% 0%" },
    );

    headings.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  const activeId = useSyncExternalStore(
    subscribeActive,
    () => activeIdRef.current,
    () => "",
  );

  if (headings.length === 0) return null;

  const list = (
      <ul className="space-y-2 text-sm">
        {headings.map((heading) => (
          <li
            key={heading.id}
            style={{ paddingLeft: `${(heading.level - 2) * 1}rem` }}
          >
            <a
              href={`#${heading.id}`}
              className={`block transition-colors hover:text-foreground ${
                activeId === heading.id
                  ? "text-primary font-medium"
                  : "text-muted-foreground"
              }`}
              onClick={(e) => {
                e.preventDefault();
                const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                document.getElementById(heading.id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
              }}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
  );

  if (collapsible) {
    return (
      <details className="mb-8 rounded-xl border border-border/50 bg-muted/20 p-4 not-prose">
        <summary className="cursor-pointer text-sm font-medium">On this page</summary>
        <div className="mt-3">{list}</div>
      </details>
    );
  }

  return (
    <nav aria-label="On this page" className="space-y-4">
      <h2 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">On this page</h2>
      {list}
    </nav>
  );
}

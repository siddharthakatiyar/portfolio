"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";

type Heading = { id: string; text: string; level: number };

const EMPTY_HEADINGS: Heading[] = [];

function readHeadings(): Heading[] {
  return Array.from(document.querySelectorAll(".prose h2, .prose h3")).map((element) => ({
    id: element.id,
    text: element.textContent || "",
    level: Number(element.tagName.charAt(1)),
  }));
}

export function TableOfContents() {
  const headingsCache = useRef<Heading[] | null>(null);
  const activeIdRef = useRef("");

  const headings = useSyncExternalStore(
    () => () => {},
    () => {
      if (headingsCache.current === null) {
        headingsCache.current = readHeadings();
      }
      return headingsCache.current;
    },
    () => EMPTY_HEADINGS,
  );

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

  return (
    <div className="space-y-4">
      <h3 className="font-medium text-sm text-muted-foreground uppercase tracking-wider">On this page</h3>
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
                document.getElementById(heading.id)?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

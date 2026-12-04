"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface Item {
  type: string;
  title: string;
  description: string;
  url: string;
  tags: string[];
  text: string;
}

function tokenize(query: string): string[] {
  return query.toLowerCase().split(/\s+/).filter((token) => token.length > 0);
}

/** Every token must match somewhere. Titles and tags count for more than body text. */
function score(item: Item, tokens: string[]): number {
  const title = item.title.toLowerCase();
  const description = item.description.toLowerCase();
  const tags = item.tags.join(" ").toLowerCase();
  const text = item.text.toLowerCase();
  let total = 0;
  for (const token of tokens) {
    const hit = (title.includes(token) ? 10 : 0) + (tags.includes(token) ? 5 : 0) + (description.includes(token) ? 3 : 0) + (text.includes(token) ? 1 : 0);
    if (hit === 0) return 0;
    total += hit;
  }
  return total;
}

function snippet(item: Item, tokens: string[]): string {
  const lower = item.text.toLowerCase();
  const index = tokens.map((token) => lower.indexOf(token)).filter((i) => i >= 0).sort((a, b) => a - b)[0];
  if (index === undefined) return item.description;
  const start = Math.max(0, index - 60);
  return `${start > 0 ? "…" : ""}${item.text.slice(start, index + 140)}…`;
}

export function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [items, setItems] = useState<Item[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/search-index.json")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("index unavailable"))))
      .then((data: Item[]) => !cancelled && setItems(data))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const tokens = useMemo(() => tokenize(query), [query]);
  const results = useMemo(() => {
    if (!items || tokens.length === 0) return [];
    return items
      .map((item) => ({ item, score: score(item, tokens) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 20);
  }, [items, tokens]);

  function onChange(value: string) {
    setQuery(value);
    router.replace(value ? `${pathname}?q=${encodeURIComponent(value)}` : pathname, { scroll: false });
  }

  return (
    <div>
      <label htmlFor="site-search" className="sr-only">
        Search the site
      </label>
      <input
        id="site-search"
        type="search"
        value={query}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Search posts, projects and topics…"
        autoComplete="off"
        className="w-full rounded-lg border border-border bg-background px-4 py-3 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
      <div role="status" aria-live="polite" className="mt-3 text-sm text-muted-foreground">
        {failed && "Search is unavailable right now."}
        {!failed && tokens.length > 0 && items && `${results.length} ${results.length === 1 ? "result" : "results"}`}
      </div>
      <ul className="mt-6 divide-y divide-border/50">
        {results.map(({ item }) => (
          <li key={item.url} className="py-4">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{item.type}</p>
            <h2 className="text-lg font-semibold mt-1">
              <Link href={item.url} className="hover:text-primary transition-colors">
                {item.title}
              </Link>
            </h2>
            <p className="text-sm text-muted-foreground mt-1 line-clamp-3">{snippet(item, tokens)}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

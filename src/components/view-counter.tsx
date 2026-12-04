"use client";

import { useEffect } from "react";
import useSWR from "swr";
import { Eye } from "lucide-react";

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error("views unavailable");
    return res.json();
  });

interface ViewCounterProps {
  slug: string;
  trackView?: boolean;
}

export function ViewCounter({ slug, trackView = false }: ViewCounterProps) {
  const { data, mutate } = useSWR(`/api/views/${slug}`, fetcher, {
    revalidateOnFocus: false,
  });

  useEffect(() => {
    if (!trackView) return;
    // Count once per browser session so refreshes and back-navigation don't inflate the number.
    const key = `viewed:${slug}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
    } catch {
      // Storage unavailable: fall through and let the server rate limit decide.
    }
    fetch(`/api/views/${slug}`, { method: "POST" })
      .then((res) => (res.ok ? res.json() : null))
      .then((body) => {
        if (body && typeof body.views === "number") mutate(body, { revalidate: false });
      })
      .catch(() => undefined);
  }, [slug, trackView, mutate]);

  const views = data?.views;

  if (views === undefined) {
    return (
      <div className="flex items-center gap-1.5 text-muted-foreground/50">
        <Eye className="w-3.5 h-3.5" />
        <span>---</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-muted-foreground/70">
      <Eye className="w-3.5 h-3.5" />
      <span>
        {views.toLocaleString()} {views === 1 ? "view" : "views"}
      </span>
    </div>
  );
}

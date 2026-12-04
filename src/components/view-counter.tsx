"use client";

import { useEffect } from "react";
import useSWR from "swr";
import { Eye } from "lucide-react";

// All counters that mount in the same tick share one request.
let pending: Map<string, ((views: number) => void)[]> | null = null;

function fetchViews(slug: string): Promise<{ views: number }> {
  return new Promise((resolve, reject) => {
    if (!pending) {
      const batch = new Map<string, ((views: number) => void)[]>();
      pending = batch;
      setTimeout(async () => {
        pending = null;
        try {
          const res = await fetch(`/api/views?slugs=${[...batch.keys()].map(encodeURIComponent).join(",")}`);
          if (!res.ok) throw new Error("views unavailable");
          const { views } = (await res.json()) as { views: Record<string, number> };
          for (const [key, waiters] of batch) waiters.forEach((done) => done(views[key] ?? 0));
        } catch (error) {
          for (const waiters of batch.values()) waiters.forEach((done) => done(NaN));
          console.error(error);
        }
      }, 20);
    }
    const waiters = pending.get(slug) ?? [];
    waiters.push((views) => (Number.isNaN(views) ? reject(new Error("views unavailable")) : resolve({ views })));
    pending.set(slug, waiters);
  });
}

interface ViewCounterProps {
  slug: string;
  trackView?: boolean;
}

export function ViewCounter({ slug, trackView = false }: ViewCounterProps) {
  const { data, mutate } = useSWR(`views:${slug}`, () => fetchViews(slug), {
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
      <div className="flex items-center gap-1.5 text-muted-foreground">
        <Eye className="w-3.5 h-3.5" />
        <span>---</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 text-muted-foreground">
      <Eye className="w-3.5 h-3.5" />
      <span>
        {views.toLocaleString()} {views === 1 ? "view" : "views"}
      </span>
    </div>
  );
}

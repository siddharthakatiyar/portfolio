import Link from "next/link";
import type { Post } from "@/lib/blog";

export function SeriesNav({ current, name, posts }: { current: string; name: string; posts: Post[] }) {
  return (
    <nav aria-label={`Series: ${name}`} className="mb-10 rounded-xl border border-border/50 bg-muted/20 p-5 not-prose">
      <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/70 mb-3">
        Series · {name}
      </p>
      <ol className="space-y-2 text-sm">
        {posts.map((post, index) => (
          <li key={post.slug} className="flex gap-3">
            <span className="font-mono text-muted-foreground/60">{index + 1}.</span>
            {post.slug === current ? (
              <span aria-current="page" className="font-medium text-foreground">
                {post.meta.title}
              </span>
            ) : (
              <Link href={`/blog/${post.slug}`} className="text-primary hover:underline">
                {post.meta.title}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbNode } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";
import { now } from "@/content";

const description = "What I'm working on, reading and thinking about right now.";

export const metadata = pageMetadata({ title: "Now", description, path: "/now" });

export default function NowPage() {
  const items = [...now.items].sort((a, b) => b.date.localeCompare(a.date));
  if (items.length === 0) notFound();

  return (
    <div className="container mx-auto max-w-3xl px-4 md:px-8 py-16 md:py-24">
      <JsonLd
        data={breadcrumbNode([
          { name: "Home", path: "/" },
          { name: "Now", path: "/now" },
        ])}
      />
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Now</h1>
      <p className="text-base text-muted-foreground leading-relaxed mb-10">
        {description}
        {now.updatedAt && (
          <>
            {" "}
            Updated <time dateTime={now.updatedAt}>{now.updatedAt}</time>.
          </>
        )}
      </p>
      <ul className="space-y-5">
        {items.map((item) => (
          <li key={`${item.date}-${item.text}`} className="flex gap-4">
            <time className="font-mono text-sm shrink-0 pt-0.5 text-muted-foreground" dateTime={item.date}>
              {item.date}
            </time>
            <span className="text-foreground/90 leading-relaxed">
              {item.href ? (
                <Link href={item.href} className="text-primary hover:underline">
                  {item.text}
                </Link>
              ) : (
                item.text
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

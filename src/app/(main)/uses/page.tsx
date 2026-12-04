import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbNode } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/site";
import { uses } from "@/content";

const description = "The hardware, editor, tools and services I use day to day.";

export const metadata = pageMetadata({ title: "Uses", description, path: "/uses" });

export default function UsesPage() {
  if (uses.groups.length === 0) notFound();

  return (
    <div className="container mx-auto max-w-3xl px-4 md:px-8 py-16 md:py-24">
      <JsonLd
        data={breadcrumbNode([
          { name: "Home", path: "/" },
          { name: "Uses", path: "/uses" },
        ])}
      />
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Uses</h1>
      <p className="text-base text-muted-foreground leading-relaxed mb-10">
        {description}
        {uses.updatedAt && (
          <>
            {" "}
            Updated <time dateTime={uses.updatedAt}>{uses.updatedAt}</time>.
          </>
        )}
      </p>
      <div className="space-y-10">
        {uses.groups.map((group) => (
          <section key={group.title} aria-labelledby={`uses-${group.title}`}>
            <h2 id={`uses-${group.title}`} className="text-xl font-semibold mb-3">
              {group.title}
            </h2>
            <ul className="space-y-2">
              {group.items.map((item) => (
                <li key={item.name} className="text-foreground/90 leading-relaxed">
                  {item.href ? (
                    <a href={item.href} className="font-medium text-primary hover:underline" target="_blank" rel="noreferrer">
                      {item.name}
                    </a>
                  ) : (
                    <span className="font-medium">{item.name}</span>
                  )}
                  {item.note && <span className="text-muted-foreground"> · {item.note}</span>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

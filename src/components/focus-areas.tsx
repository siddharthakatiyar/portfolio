import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { topics } from "@/content";

export function FocusAreas() {
  return (
    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
      {topics.map((topic) => (
        <li key={topic.slug} className="relative">
          <div className="h-full glass-panel rounded-2xl p-6 transition-all hover:border-primary/40 group">
            <h3 className="text-lg font-semibold mb-2 flex items-center justify-between gap-3">
              <Link
                href={`/topics/${topic.slug}`}
                className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:underline"
              >
                {topic.name}
              </Link>
              <ArrowRight
                className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0"
                aria-hidden="true"
              />
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{topic.short}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

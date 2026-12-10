import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Topic } from "@/content";

interface TopicsSpecimenProps {
  bioLead: string;
  topics: Topic[];
}

export function TopicsSpecimen({ bioLead, topics }: TopicsSpecimenProps) {
  return (
    <section
      aria-labelledby="focus-heading"
      className="container mx-auto max-w-screen-2xl px-5 md:px-10 py-16 md:py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 mb-12 md:mb-14 items-end">
        <div className="lg:col-span-4">
          <p className="k-font-mono text-xs uppercase tracking-[0.1em] text-[var(--k-accent-text)] mb-3">
            Focus &amp; disciplines
          </p>
          <h2
            id="focus-heading"
            className="k-font-display text-3xl md:text-4xl tracking-[-0.025em] leading-[1.08]"
            style={{ fontVariationSettings: '"wght" 760, "wdth" 102' }}
          >
            What I work on
          </h2>
        </div>

        <div className="lg:col-span-6">
          <p className="text-base md:text-lg leading-[1.6] text-[var(--k-ink-soft)] max-w-[54ch] text-pretty">
            {bioLead}
          </p>
        </div>

        <div className="lg:col-span-2 lg:text-right">
          <Link
            href="/topics"
            className="k-font-mono text-xs uppercase tracking-[0.08em] text-[var(--k-ink)] hover:text-[var(--k-accent-text)] underline underline-offset-4 decoration-[var(--k-rule-strong)] inline-flex items-center gap-1.5 transition-colors"
          >
            <span>All topics</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div>
        {topics.map((topic, index) => {
          const num = String(index + 1).padStart(2, "0");
          return (
            <Link key={topic.slug} href={`/topics/${topic.slug}`} className="k-topic-row group">
              <span className="k-font-mono text-xs md:text-sm text-[var(--k-accent-text)] pt-1">
                {num}
              </span>
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline">
                <span className="k-topic-title md:col-span-7">{topic.name}</span>
                <span className="md:col-span-5 text-sm md:text-[0.9375rem] leading-[1.5] text-[var(--k-muted)] max-w-[42ch]">
                  {topic.short}
                </span>
              </div>
              <ArrowUpRight
                className="k-topic-arrow h-5 w-5 text-[var(--k-muted)] shrink-0 mt-1"
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

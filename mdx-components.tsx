import type { MDXComponents } from "mdx/types";
import Image, { type ImageProps } from "next/image";

import { LoopVideo } from "@/components/loop-video";
import { Callout } from "@/components/callout";
import { StatCard, StatCards } from "@/components/stat-card";
import { ComparisonTable, ComparisonHeader, ComparisonRow } from "@/components/comparison-table";
import { SystemDiagram, GraphDiagram, Tradeoff, TokenEfficiencyChart, Quote } from "@/components/technical-blog";

export const mdxComponents: MDXComponents = {
    img: ({ alt = "", ...props }) => (
      <Image
        sizes="100vw"
        style={{ width: "100%", height: "auto" }}
        className="rounded-xl border border-border my-8"
        {...(props as ImageProps)}
        alt={alt}
      />
    ),
    h1: () => null, // The title is already rendered by the page header
    hr: () => (
      <div className="flex justify-center items-center my-12">
        <span className="flex gap-4 items-center justify-center text-muted-foreground/30">
          <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
          <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
        </span>
      </div>
    ),
    Callout,
    LoopVideo,
    StatCard,
    StatCards,
    ComparisonTable,
    ComparisonHeader,
    ComparisonRow,
    SystemDiagram,
    GraphDiagram,
    Tradeoff,
    TokenEfficiencyChart,
    Quote,
};

import { Suspense } from "react";
import { SearchBox } from "@/components/search-box";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Search",
  description: "Search posts, projects, topics and notes.",
  path: "/search",
  noindex: true,
});

export default function SearchPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 md:px-8 py-16 md:py-24">
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">Search</h1>
      <Suspense fallback={null}>
        <SearchBox />
      </Suspense>
    </div>
  );
}

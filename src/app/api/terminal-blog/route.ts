import { getListedPosts } from "@/lib/blog";

export async function GET() {
  const posts = getListedPosts();

  const terminalPosts = posts.slice(0, 5).map((post) => ({
    title: post.meta.title,
    slug: post.slug,
    readingTime: post.meta.readingTime,
    date: post.meta.pubDate,
  }));

  return Response.json(terminalPosts);
}

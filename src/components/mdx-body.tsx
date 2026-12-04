import { MDXRemote, type MDXRemoteProps } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import rehypePrettyCode from "rehype-pretty-code";
import { mdxComponents } from "../../mdx-components";

const options: MDXRemoteProps["options"] = {
  mdxOptions: {
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeSlug, [rehypePrettyCode, { theme: "dracula", keepBackground: true }]],
  },
};

export function MdxBody({ source }: { source: string }) {
  return (
    <div className="prose prose-neutral dark:prose-invert max-w-none prose-base">
      <MDXRemote source={source} options={options} components={mdxComponents} />
    </div>
  );
}

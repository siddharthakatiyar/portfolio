# Architecture

A statically generated Next.js 16 site (App Router) with a few small dynamic routes. Content lives in git; there is no CMS and no database except a Redis counter store.

## Content flow

```
src/content/*.ts  ──► validate.ts (zod, runs in the root layout) ──► pages, terminal, footer, metadata, JSON-LD
content/posts/*.mdx ─► lib/blog.ts (gray-matter + postFrontmatterSchema) ─► /blog, /topics, feeds, search, llms.txt, sitemap
content/notes/*.mdx ─► lib/notes.ts ─► /notes, /notes/rss.xml, search, sitemap
```

Everything public derives from these sources, so a fact (a title, a link, a project name) is written once. Bad content fails the build, not the page.

## Rendering

- Every page is prerendered. Posts, notes, projects and topics use `generateStaticParams` with `dynamicParams = false`.
- Optional sections (`/now`, `/uses`, `/notes`) return 404 and stay out of the sitemap until they have content.
- GitHub and npm numbers are fetched with a one-hour revalidate and return `null` on failure, so an outage never breaks a build.
- Open Graph images use the file convention (`opengraph-image.tsx`) and are prerendered.

## Dynamic routes (`src/app/api`, `resume.pdf`)

| Route | Purpose |
|---|---|
| `POST /api/subscribe` | Buttondown sign-up: validation, honeypot, rate limit, `source:` tag |
| `GET /api/views`, `GET/POST /api/views/[slug]` | View counts in Upstash Redis; batch read for cards; counting only on production, ignoring bots, rate-limited |
| `GET /api/terminal-blog` | Post list for the terminal |
| `GET /resume.pdf` | Counts the download, serves `content/resume.pdf` or redirects to the hosted copy |

All of them work without credentials (counters read 0, the form says sign-ups are paused). Environment variables are listed in [docs/PUBLISHING.md](docs/PUBLISHING.md).

## Client-side code

Most of the site is server components. Client components are limited to the terminal, header and sheet, theme toggle, newsletter form, view counter, table of contents, comments (Giscus, loaded when scrolled near), search box, particles (off on posts, notes and project pages and for reduced motion) and the animated diagrams (framer-motion `LazyMotion`).

## Guardrails (`scripts/`)

- `check-seo.mjs`: canonical, `og:*`, JSON-LD types, sitemap, feed and `llms.txt` consistency; noindex pages are exempt from image checks.
- `check-links.mjs`: every internal link in the built HTML resolves.
- `check-budgets.mjs`: gzip JS budget per page.
- `lighthouserc.json`: accessibility and SEO ≥ 0.9 (error), performance and best practices ≥ 0.9 (warn).

## Canonical host

`https://www.siddhartha.work` (constant in `src/lib/site.ts`). The apex redirects to it with a 308 configured in Vercel.

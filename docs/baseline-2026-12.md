# Baseline — 3 December 2026

Recorded for Phase 0 of the December plan. Pre-change numbers are from [WEBSITE_AUDIT.md](../WEBSITE_AUDIT.md) (§1.5, §8.1, §9), measured on Next.js 16.2.4 before this branch. Post-change numbers were taken on branch `phase-0/safety` after `rm -rf node_modules .next && npm ci` and `npm run build` (Next.js 16.5.0, Turbopack, `NEXT_TELEMETRY_DISABLED` unset for the local build).

## Pre-change

### Tooling (§1.5)

| Check | Result |
|---|---|
| `tsc --noEmit` | 0 errors |
| `next build` | succeeds |
| ESLint | 34 problems (18 errors, 16 warnings) |
| CI | none |
| `npm audit --omit=dev` | 43 advisories: 3 critical, 20 high, 11 moderate, 9 low |

### Production JS (§8.1)

Sum of script bytes referenced by the built HTML. Gzip figures in the audit are approximate.

| Page | JS chunks | JS raw | JS gzip | HTML |
|---|---|---|---|---|
| `/` | 14 | 918 KB | ≈284 KB | 94 KB |
| `/blog/lost-in-codebases` | 13 | 911 KB | ≈281 KB | 83 KB |
| `/about` | 12 | 773 KB | ≈235 KB | 120 KB |
| `/blog` | 12 | 769 KB | ≈235 KB | 94 KB |

### Public signals (3 Dec 2026)

| Signal | Value |
|---|---|
| ContextOS npm downloads | 1,077 / week (`@siddharthakatiyar/contextos`, 26 Nov–2 Dec) |
| ContextOS GitHub stars | 8 (`siddharthakatiyar/ContextOS`) |

## Post-change

Versions: `next` 16.5.0, `eslint-config-next` 16.5.0, `react` / `react-dom` 19.2.4 (unchanged; already inside the Next 16.5 peer range).

### Tooling

| Check | Result |
|---|---|
| `npm ci` | succeeds; no `postinstall` |
| `npm run lint` | 0 errors, 0 warnings |
| `npx tsc --noEmit` | 0 errors |
| `npm run build` | succeeds |

`npm audit --omit=dev`: **0 vulnerabilities**.

`npm audit` (including devDependencies): 2 moderate, both `postcss-selector-parser` pulled in by `@tailwindcss/typography`. `npm audit fix` does not clear them. `npm audit fix --force` would downgrade typography to 0.5.4, which is a breaking change and was not applied. No critical or high advisories remain. The typography package stays installed for Phase 1 and is not registered in CSS yet.

### Build route table

| Route | Mode |
|---|---|
| `/` | Static, revalidate 1h |
| `/about` | Static |
| `/blog` | Static |
| `/blog/designing-a-local-first-context-engine` | SSG |
| `/blog/lost-in-codebases` | SSG |
| `/blog/mongodb-to-postgresql-migration` | SSG |
| `/rss.xml` | Dynamic |
| `/sitemap.xml` | Static |
| `/robots.txt` | Static |
| `/api/terminal-blog`, `/api/views/[slug]` | Dynamic |
| `/opengraph-image-12jlf3` | Static |
| `/blog/[slug]/opengraph-image-x8nqxr` | Dynamic |

No `/outstatic` or `/api/outstatic` routes. The three prerendered slugs are exactly the posts in `content/posts`.

Built HTML still contains the Mongo post StatCards (`Documents migrated`, `2M → 130M rows`, `not-prose grid`) and ComparisonTable markup, and the context-engine post Tradeoff (`Precision vs. Recall`), SystemDiagram (`Filesystem Repository`, `Tree-sitter Parser`), GraphDiagram (`router.post()`), and TokenEfficiencyChart (`293 tokens`). `/blog` cards render the three cover images through `next/image` (`data-nimg="fill"`, `src="/images/…"`).

### Production JS

Each `<script src>` in `.next/server/app/<page>.html` was resolved under `.next/`. Raw is the sum of those files. Gzip is the sum of gzipping each file on its own (not one gzip of the concatenation). HTML is the prerendered document size.

| Page | JS chunks | JS raw | JS gzip | HTML |
|---|---|---|---|---|
| `/` | 13 | 859.4 KB | 274.2 KB | 92.7 KB |
| `/blog/lost-in-codebases` | 13 | 838.5 KB | 266.4 KB | 82.7 KB |
| `/blog/designing-a-local-first-context-engine` | 13 | 838.5 KB | 266.4 KB | 110.1 KB |
| `/blog/mongodb-to-postgresql-migration` | 13 | 838.5 KB | 266.4 KB | 171.4 KB |
| `/about` | 11 | 701.0 KB | 220.7 KB | 119.5 KB |
| `/blog` | 11 | 711.6 KB | 225.2 KB | 94.1 KB |

The three post pages share the same script set, so their JS totals match.

## Phase 1

Recorded on `phase-1/critical` after a clean production build (Next.js 16.5.0, no draft or archived fixtures). JS method is the same as the Phase 0 post-change table.

### Tooling

| Check | Result |
|---|---|
| `npm run lint` | 0 errors, 0 warnings |
| `npx tsc --noEmit` | 0 errors |
| `npm run build` | succeeds |
| `npm run check:seo` | passed, 6 pages |

`/rss.xml` is now static. Post Open Graph images are prerendered per slug. The route table is the three published posts plus `/`, `/about`, `/blog`, `/sitemap.xml`, `/robots.txt`, and the file-convention image routes.

### Production JS

| Page | JS chunks | JS raw | JS gzip | HTML |
|---|---|---|---|---|
| `/` | 12 | 736.2 KB | 233.2 KB | 101.4 KB |
| `/blog/lost-in-codebases` | 12 | 838.2 KB | 265.8 KB | 83.9 KB |
| `/blog/designing-a-local-first-context-engine` | 12 | 838.2 KB | 265.8 KB | 111.3 KB |
| `/blog/mongodb-to-postgresql-migration` | 12 | 838.2 KB | 265.8 KB | 172.6 KB |
| `/about` | 11 | 701.0 KB | 220.3 KB | 119.7 KB |
| `/blog` | 11 | 711.6 KB | 224.7 KB | 94.1 KB |

Homepage JS dropped because the hero no longer loads `framer-motion`. The hero markup is in the server HTML, so the `/` document grew. Post pages still load `framer-motion` through the MDX diagrams.

### SEO checks

`node scripts/check-seo.mjs` against `.next/server/app` after that build:

- Pass: homepage has exactly one `<h1>`, text `Backend systems, and the infrastructure AI agents run on.`
- Pass: homepage HTML does not contain the `fixed inset-0 z-[100]` boot overlay
- Pass: `/`, `/about`, `/blog`, and all three posts have exactly one canonical on `https://www.siddhartha.work`
- Pass: no `<title>` contains `Siddhartha Katiyar` twice (`About | Siddhartha Katiyar`, `Writing | Siddhartha Katiyar`, post titles use the same template once)
- Pass: every `og:image` and `twitter:image` is on `https://www.siddhartha.work`
- Pass: every sitemap `<loc>` starts with `https://www.siddhartha.work/`; published slugs are present; no draft or archived slug is present
- Pass: `robots.txt` allows `/`, disallows `/api/`, and the Sitemap line is `https://www.siddhartha.work/sitemap.xml`
- Pass: compiled CSS includes `prose-lg` (110 hits) and `prose-invert` (98 hits), with `prose-lg` h2 at `font-size:1.66667em` and list markers `list-style-type:disc`

Curl against `next start -p 8080` for that build: `/`, `/about`, `/blog`, all three posts, each page's `og:image`, `/rss.xml`, `/sitemap.xml`, `/robots.txt`, and `/api/terminal-blog` returned 200. Image responses were `image/png`. The feed was `application/rss+xml` with 3 items.

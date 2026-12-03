# siddhartha.work — Website Audit & December 2026 Plan

| | |
|---|---|
| **Audit date** | 3 December 2026 |
| **Commit audited** | `484cad6` (Merge PR #9, 5 Aug 2026), `main` |
| **Goal** | Evolve a conventional developer portfolio into a long-term personal engineering hub for **backend engineering, distributed systems, infrastructure, open-source software and AI agent infrastructure** |
| **Constraints** | No code changes in this pass. No full redesign unless technically required. Keep the current visual identity. |

### How this audit was done

- Read every source, config, content and patch file in the repository by hand.
- Ran `eslint`, `tsc --noEmit`, `next build`, `npm audit --omit=dev` and `npm outdated` on a clean `npm ci` install. The build artifacts were deleted afterwards.
- Checked the compiled HTML and CSS in `.next/` for metadata, headings and the styles actually generated.
- Ran read-only HTTP checks against production (`www.siddhartha.work`, `siddhartha.work`, the docs subdomains, GitHub and npm public APIs) to compare the live site with the repo.

Severity labels: **Critical** means broken functionality, a security exposure, or serious SEO or performance damage that exists today. **High-impact** means a large gain toward the hub goal. **Nice-to-have** means polish or longer-term work. **Preserve** means existing work to keep.

Complexity scale: **S** is under 2 hours, **M** is half a day to 1 day, **L** is 2–4 days, **XL** is more than a week.

---

## 0. Executive summary

The foundation is good. The site runs on Next.js 16 (App Router), React 19, Tailwind v4, blog posts are statically generated from MDX in git, and the visual identity is distinctive: a monochrome glass look, the `siddhartha.`*`work`* wordmark, and the interactive terminal. The three published posts already match the new direction (ContextOS / AI agent context, and a large-scale PostgreSQL migration). **No redesign is needed.** Almost every problem can be fixed inside the existing components.

The things holding the site back:

1. **The homepage is hidden behind a client-side boot animation.** The server-rendered HTML has **no `<h1>`**, and it contains a full-screen opaque overlay and a scroll lock. Hero text appears only about 4–5 s after hydration. This hurts LCP, SEO, accessibility and visitors without JavaScript.
2. **Blog typography is broken.** `@tailwindcss/typography` is installed but never registered, so every `prose-*` class does nothing. Tailwind's preflight then strips heading sizes and list bullets from articles.
3. **SEO metadata is inconsistent and partly broken on the live site:**
   - The sitemap and robots.txt use `https://siddhartha.work`, which 307-redirects to `www`.
   - No page has a canonical tag.
   - **Every blog post's `og:image` returns 404.**
   - `/about` and `/blog` have duplicated `<title>`s and inherit the homepage's `og:url`.
4. **Security.** The installed `next@16.2.4` has *critical* advisories and `outstatic@2.1.6` has a *high* one. The production dependency tree has 43 advisories in total (3 critical, 20 high).
5. **Content is copied into about 8 places and has drifted.** Five different taglines describe ContextOS. ThrottleX has three conflicting descriptions. Jsmon dates and titles disagree. The terminal says ContextOS is "Built in Go" (GitHub says TypeScript).
6. **Nothing is measured.** Analytics is page-views only. Newsletter sign-ups, résumé downloads, GitHub/npm click-throughs and terminal use are not tracked.

### Top 10 actions (in order)

| # | Action | Finding | Complexity |
|---|---|---|---|
| 1 | Upgrade `next` → 16.5.x and `outstatic` → 2.2.5; move `shadcn` to devDependencies | C5 | M |
| 2 | Server-render the hero; keep the terminal boot inside the terminal only | C1 | M |
| 3 | Register the typography plugin and visually QA all posts | C2 | S |
| 4 | Use one canonical host, add canonical tags, switch the apex redirect to 308 | C3 | S–M |
| 5 | Fix post OG images, per-page OpenGraph and duplicated titles | C4 | S |
| 6 | Stop drafts leaking; define what "archived" means | C7 | S |
| 7 | Fix the 404 "view source" CTA (repo is private) | C6 | S |
| 8 | Create a single content source for profile, experience and projects, and rewrite positioning | H1, H2 | M–L |
| 9 | Add `/projects` case studies and topic hubs | H3, H4 | L |
| 10 | Add an analytics event taxonomy and a newsletter-first conversion path | H7, H8 | M |

---

## 1. Architecture, framework, dependencies and directory structure

### 1.1 Stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js **16.2.4** (App Router, Turbopack build) | `AGENTS.md` warns this Next version has breaking changes. Read `node_modules/next/dist/docs/` during implementation (for example, OG image routes now get hashed suffixes, and `params` is a Promise). |
| UI runtime | React 19.2.4 | |
| Styling | Tailwind CSS v4 (`@tailwindcss/postcss`), `tw-animate-css`, `shadcn/tailwind.css` | Theme tokens are neutral `oklch` values in [`globals.css`](<src/app/(main)/globals.css>) |
| Components | shadcn "base-nova" style on `@base-ui/react` | `button`, `badge`, `card`, `input`, `separator`, `sheet` |
| Content | MDX files in `outstatic/content/posts`, parsed with `gray-matter` and rendered with `next-mdx-remote/rsc`, `remark-gfm`, `rehype-slug`, `rehype-pretty-code` (Shiki, `dracula`) | |
| CMS | Outstatic 2.1.6 (git-based) at `/outstatic`, patched via `patch-package` | |
| Animation | `framer-motion` 12 (hero and blog diagrams), canvas particle field | |
| Data/integrations | Upstash Redis (view counts), GitHub REST and npm downloads APIs (ISR 1 h), Buttondown (newsletter), Giscus (comments), Google Drive (résumé) | |
| Observability | `@vercel/analytics`, `@vercel/speed-insights` | |
| Hosting | Vercel behind Cloudflare (`server: cloudflare`, `x-vercel-cache`) | apex `siddhartha.work` → `www` via **307** |

### 1.2 Directory structure (annotated)

```text
.
├── AGENTS.md                      # Next.js agent rules (read bundled docs before coding)
├── README.md                      # Says the repo is public (it is not — see C6)
├── mdx-components.tsx             # MDX component map; imported directly by the blog page
├── next.config.ts                 # @next/mdx wrapper (unused), images.unoptimized = true
├── components.json                # shadcn config — css path points to a non-existent src/app/globals.css
├── .npmrc                         # legacy-peer-deps=true (hides peer conflicts)
├── patches/outstatic+2.1.6.patch  # Adds "archived" status; also contains macOS ._* binaries + mode noise
├── outstatic/
│   ├── config.json
│   └── content/
│       ├── collections.json       # STALE: lists 1 of 3 posts
│       ├── metadata.json          # STALE: generated May 2026, 1 of 3 posts
│       └── posts/*.mdx            # 3 published posts
├── public/
│   ├── images/                    # covers (71–255 KB) + query-where.gif (2.0 MB)
│   ├── profile.jpeg
│   ├── outstatic.css              # UNUSED 180 KB copy (CMS imports the package CSS)
│   └── file|globe|next|vercel|window.svg   # UNUSED create-next-app leftovers
└── src/
    ├── app/
    │   ├── (main)/                # Public site: layout, /, /about, /blog, /blog/[slug], OG images, globals.css
    │   ├── (cms)/                 # Outstatic admin: own <html> layout, cms.css (UNUSED)
    │   ├── api/outstatic/…        # Outstatic API proxy
    │   ├── api/terminal-blog/     # Latest 5 posts for the terminal
    │   ├── api/views/[slug]/      # Upstash view counter (GET/POST)
    │   ├── robots.ts  sitemap.ts  rss.xml/route.ts  favicon.ico
    ├── components/                # 20 feature components + terminal/ + ui/
    └── lib/                       # blog.ts (content loader), terminal-data.ts (duplicated profile data), sounds.ts, utils.ts
```

### 1.3 Rendering map (from `next build`)

| Route | Mode | Notes |
|---|---|---|
| `/` | Static, ISR 1 h | Server fetches npm and GitHub stats |
| `/about`, `/blog` | Static | |
| `/blog/[slug]` | SSG (3 posts) | `generateStaticParams` uses *all* files, including drafts (C7) |
| `/blog/[slug]/opengraph-image-<hash>` | Dynamic | Rendered on demand on every cache miss |
| `/opengraph-image-<hash>` | Static | |
| `/rss.xml` | Dynamic | Reads the filesystem on every request; could be static |
| `/api/views/[slug]`, `/api/terminal-blog`, `/api/outstatic/*`, `/outstatic/*` | Dynamic | |
| `/robots.txt`, `/sitemap.xml` | Static | Host comes from `NEXT_PUBLIC_APP_URL` (C3) |

### 1.4 Dependency review

| Package | Used by | Verdict |
|---|---|---|
| `next` 16.2.4 | everything | **Upgrade to 16.5.x**: critical advisories (C5) |
| `outstatic` 2.1.6 | CMS | **Upgrade to 2.2.5** (high advisory); regenerate the patch (C5) |
| `shadcn` 4.6.0 | only `@import "shadcn/tailwind.css"` | **Move to devDependencies.** Its CLI pulls MCP SDK, hono, express etc. into the production tree (C5, N12) |
| `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react` | only the `next.config.ts` wrapper; no `.mdx` routes exist | **Remove**, plus `pageExtensions` md/mdx (N12) |
| `@tailwindcss/typography` | **not registered** in CSS | **Register it** (C2) |
| `shiki` | peer of `rehype-pretty-code` | Keep (looks unused, but is required) |
| `swr` | only `view-counter.tsx` | Optional: replace with `fetch` or server-rendered counts (H9) |
| `framer-motion` | hero and 2 MDX diagrams | Keep. Lazy-load or limit to the posts that need it (H11) |
| `@upstash/redis`, `gray-matter`, `next-mdx-remote`, `rehype-*`, `remark-gfm`, `next-themes`, `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, `@base-ui/react`, `@vercel/*` | in use | Keep; minor/patch upgrades available |
| `@types/node` ^20 | | Align with the Node 22 runtime |
| `.npmrc legacy-peer-deps=true` | | Remove after upgrades so peer conflicts show up again |

### 1.5 Tooling health

| Check | Result |
|---|---|
| `tsc --noEmit` | ✅ 0 errors (strict mode) |
| `next build` | ✅ succeeds (Next 16 no longer runs lint during build) |
| `eslint` | ❌ **34 problems (18 errors, 16 warnings)**: `react/no-unescaped-entities` (home, about), `rules-of-hooks` (`useMDXComponents` called in an async page), `set-state-in-effect` (TOC, code-block portal, sound toggle), `no-explicit-any` ×6, `no-img-element`, unused imports |
| CI | ❌ None. `.github/` has only `CODEOWNERS` |
| Tests | ❌ None |
| `npm audit --omit=dev` | ❌ 43 advisories: 3 critical (`next`, `cross-spawn`, `proxy-addr`), 20 high |
| `npm outdated` | 25 packages behind. Notable: `next` 16.5.0, `outstatic` 2.2.5, `@base-ui/react` 1.9.0, `lucide-react` 1.87, `tailwindcss` 4.3.5 |

---

## 2. Pages, routes, components and navigation

### 2.1 Route inventory

| Route | File | Purpose | Key observations |
|---|---|---|---|
| `/` | [`(main)/page.tsx`](<src/app/(main)/page.tsx>) | Hero + terminal, 2 featured projects, mini-about, latest 3 posts, contact CTA | No server-rendered `<h1>` (C1). Section is titled "Featured Blogs" but shows *latest* posts with no cover images (homepage omits `coverImage`). Person JSON-LD has the wrong `jobTitle`. Desktop scroll-snap is `mandatory` (H10). |
| `/about` | [`(main)/about/page.tsx`](<src/app/(main)/about/page.tsx>) | Bio, interests, experience, projects, education, honors, CTA, résumé | Duplicated title (C4). Inherits homepage OG (C4). Data is hard-coded here and duplicated elsewhere (H1). |
| `/blog` | [`(main)/blog/page.tsx`](<src/app/(main)/blog/page.tsx>) | Post grid + tag list | Tag chips look clickable (`cursor-pointer`, hover) but do nothing (H4). Nested `<main>` (H10). Duplicated title (C4). |
| `/blog/[slug]` | [`(main)/blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>) | Article with cover, meta, MDX, author box, related posts, Giscus, TOC | OG image URL 404 (C4). No canonical (C3). Drafts reachable (C7). Typography plugin missing (C2). Duplicate JSON-LD on the Mongo post (H6). |
| `/blog/[slug]/opengraph-image` | [`opengraph-image.tsx`](<src/app/(main)/blog/[slug]/opengraph-image.tsx>) | Dynamic 1200×630 card | Works at the hashed URL; metadata points to the unhashed one (C4). No font loaded (N14). |
| `/opengraph-image` | [`(main)/opengraph-image.tsx`](<src/app/(main)/opengraph-image.tsx>) | Site card ("Building reliable systems for the AI era.") | OK; inherited by pages that should have their own |
| `/rss.xml` | [`rss.xml/route.ts`](src/app/rss.xml/route.ts) | RSS 2.0 | Titles not XML-escaped; no `atom:link`, `lastBuildDate` or categories; includes archived posts (H14) |
| `/sitemap.xml`, `/robots.txt` | [`sitemap.ts`](src/app/sitemap.ts), [`robots.ts`](src/app/robots.ts) | | Apex host on live (C3); `/outstatic` and `/api` not disallowed (H13) |
| `/outstatic/*` | [`(cms)/outstatic/[[...ost]]/page.tsx`](<src/app/(cms)/outstatic/[[...ost]]/page.tsx>) | CMS admin (GitHub OAuth) | Publicly indexable login page; loads Vercel Analytics (H13, H7) |
| `/api/views/[slug]` | [`route.ts`](<src/app/api/views/[slug]/route.ts>) | Read/increment views | Unvalidated, unthrottled writes (H9) |
| `/api/terminal-blog` | [`route.ts`](src/app/api/terminal-blog/route.ts) | Terminal `blog` command | Duplicates the loader; could be passed as props or served as static JSON (N11) |
| *(missing)* | | `/projects`, topic/tag pages, `/now`, custom 404, `/resume` | See H3, H4, N1, N6, N8 |

### 2.2 Component inventory

| Component | Kind | Used by | Notes |
|---|---|---|---|
| `header.tsx` | client | layout | Home/Blog/About only. No `aria-current`. Mobile sheet has no `SheetTitle` (imported, unused). Mobile social links have no `aria-label`/`rel`. |
| `footer.tsx` | server | layout | Tagline mentions "Competitive Programmer"; newsletter lives only here; `h3` headings without a parent `h2` |
| `cinematic-hero.tsx` | client | home | Overlay + scroll lock + delayed `<h1>` (C1) |
| `terminal/terminal.tsx` (696 lines) | client | hero | Signature feature. `theme` command toggles the `.dark` class directly and goes out of sync with `next-themes` (N11). `repo` → 404 (C6). Input has `autoFocus`, no label, no live region (H10). |
| `terminal/terminal-toolbar.tsx` | client | terminal | Good mobile idea; hard-coded `bg-[#111113]` in light mode (H17) |
| `background-particles.tsx` | client | layout (every page) | O(n²) line pass every frame, not DPR-aware, no reduced-motion, re-initialises on mobile URL-bar resize (H11) |
| `blog-card.tsx` | server (+ client counter) | home, blog, related | Raw `<img>` without dimensions; `CardTitle` is a `div` so the list has no headings; one view-count request per card (H9, H10, H11) |
| `view-counter.tsx` | client (SWR) | cards, post | Fires a POST on every post view, including bots and refreshes (H9) |
| `comments.tsx` | client | post | Giscus loaded eagerly; re-injected on theme change (N18) |
| `newsletter.tsx` | client | footer | Buttondown embed via popup window. No label, no success state, no tracking (H8) |
| `table-of-contents.tsx`, `mdx-code-block.tsx`, `reading-progress.tsx`, `copy-button.tsx` | client | post | Client-side DOM scraping (lint errors); could run at build time (N10) |
| `callout`, `stat-card`, `comparison-table`, `technical-blog` (Tradeoff, Quote, SystemDiagram, GraphDiagram, TokenEfficiencyChart, CodeBlock, Timeline) | mixed | MDX | Strong authoring kit (P3). `technical-blog.tsx` is one `"use client"` module, so framer-motion ships with every post. `CodeBlock`/`Timeline` are unused; `Timeline` is a stub. |
| `scroll-fade`, `scroll-indicator` | client | home | Fine; need reduced-motion handling |
| `theme-provider`, `theme-toggle`, `sound-toggle` | client | | `theme-provider` monkey-patches `console.error` in dev |
| `ui/*` | shadcn | | Fine |

### 2.3 Navigation

- **Primary nav:** Home · Blog · About. That is too thin for a hub: no Projects, Open Source, Topics, Now, or Subscribe entry.
- **Footer:** the same three links plus socials and the newsletter.
- **Terminal:** a second, hidden navigation layer (`projects`, `blog`, `open-post`, `resume`, …). Good for delight, but only for people who discover it.
- **Recommended IA (H2/H3/H4):** `Writing` (keep the `/blog` URL) · `Projects` · `Topics` · `About` · `Now`, plus a persistent **Subscribe** button. Mirror it in the footer, and have terminal commands map 1:1 to these routes.

---

## 3. Homepage positioning and information hierarchy

### 3.1 What the homepage says today

| Element | Current copy | Problem |
|---|---|---|
| `<title>` | "Siddhartha Katiyar \| Developer Blog & Engineering Portfolio" | Frames the site as a portfolio, not a hub |
| Meta description | "…backend infrastructure, database engineering, and **security tooling**… at Jsmon" | Security tooling is not one of the target pillars; tied to a single employer |
| Hero H1 *(client-only)* | "Building reliable systems for the AI era." | Good line. Keep it, but it must be server-rendered |
| Sub-head | "SDE at Jsmon · **Competitive Programmer** · Writing about systems, databases, and AI engineering" | CP is weak signal for the new pillars; leads with the job title instead of the domain |
| CTAs | "More about me", "My Blog" | No Projects/OSS or Subscribe CTA |
| Contact CTA | "open to **freelance**… backend infrastructure challenge or a **security project**" | Mixed message; decide whether consulting is still wanted (see open questions) |
| Keywords | includes "ThrottleX", "Rate Limiting", "Next.js Portfolio" | Ignored by Google; signals the wrong topic |

### 3.2 Current hierarchy

1. Full-screen blank overlay, then terminal boot (≈1.8 s), +1 s wait, +1.5 s fade, then the hero text animates in.
2. Featured Projects: ContextOS (live npm/GitHub stats) and ThrottleX.
3. Mini-about.
4. "Featured Blogs" (actually the latest 3).
5. Contact CTA.

Missing: an explicit **focus areas / pillars** section, **open-source** work beyond 2 repos, a **"now/currently"** signal, a **newsletter** CTA above the footer, and **proof** (metrics from the Jsmon work such as 2,000 jobs/s or the migration) on the homepage.

### 3.3 Recommended hierarchy (same visual language)

1. **Hero (server-rendered, visible at first paint):** name, H1 "Building reliable systems for the AI era.", and a pillar sub-head such as *"Backend & distributed-systems engineer. I write about databases, infrastructure, and the plumbing behind AI coding agents."* CTAs: **Read the writing**, **See the projects**, **Subscribe**. The terminal sits beside it and boots inside its own window; it no longer gates the page.
2. **Focus areas:** 4–5 pillar cards (Distributed systems · Databases & storage · Infrastructure & reliability · Open source · AI agent infrastructure), each linking to a topic hub (H4).
3. **Open source & projects:** ContextOS (npm version, weekly downloads, stars, docs link to `contextos.siddhartha.work`), ThrottleX (docs link to `throttlex.siddhartha.work`), and later external OSS contributions (N4).
4. **Latest and featured writing:** a `featured: true` frontmatter flag plus the latest posts, with cover images.
5. **Now:** 3 dated bullets from `/now` (N1).
6. **Newsletter + contact:** one card. Make the newsletter the primary action and contact secondary.

This keeps every existing visual element (glass panels, glow cards, particles, terminal, wordmark) and only reorders and reworks copy and data.

---

## 4. Professional experience and project information

### 4.1 Where profile data lives (8 sources)

[`about/page.tsx`](<src/app/(main)/about/page.tsx>) · [`terminal-data.ts`](src/lib/terminal-data.ts) · [`terminal.tsx`](src/components/terminal/terminal.tsx) (`help`, `projects`, `neofetch`) · [`page.tsx`](<src/app/(main)/page.tsx>) (project cards and JSON-LD) · [`layout.tsx`](<src/app/(main)/layout.tsx>) (metadata) · [`cinematic-hero.tsx`](src/components/cinematic-hero.tsx) · [`footer.tsx`](src/components/footer.tsx) · [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>) (author box) · post frontmatter.

### 4.2 Consistency matrix (verified)

| Fact | Source A | Source B | Source C / external truth |
|---|---|---|---|
| Jsmon start date | About: **Nov 2024 – Present** | Terminal `experience` and `stats`: **2025 – Present** | — |
| Jsmon title | About: *Software Development Engineer I* | JSON-LD: *Systems Developer / Software Engineer*; author box: *Software Engineer* | Terminal `whoami`: *Backend & Infrastructure Engineer*; hero: *SDE at Jsmon* |
| Migration scale | About: **500M+ records**, worst-case latency 10 min → 25 s | Post title: **130M rows**, "2M documents" | Probably different points in time. **Reconcile and state the date** |
| ContextOS tagline | Home: "persistent, low-latency **AI memory layer** implementing MCP" | Terminal: "AI Context Engine… **Built in Go**" | GitHub: "Intelligent context routing for AI coding assistants" (**TypeScript**); npm v1.3.1: "Universal knowledge graph for coding agents" |
| ContextOS link | About → `github.com/siddharthakatiyar` (**profile, not repo**) | Home → `/ContextOS` | Docs site `contextos.siddhartha.work` (200 OK) is **not linked anywhere** |
| ThrottleX | Home: "rate limiting, traffic orchestration and quota management **platform**… Go, Redis, gRPC microservices" | About: "distributed **scheduler**… DRR, Lua dequeuing" | Terminal: "rate limiting **library**, token bucket / sliding window". GitHub: TypeScript, no description, 0 stars, last push 30 May 2026 |
| Cisco internship | About: TDL→YANG CLI, FastAPI dashboard | Terminal: "Wireless automation, IOS-XE programmability" | — |
| Siemens | About highlight: Java/Spring Boot | About skills badge: **Next.js** | — |
| Codeforces | About: Expert, max 1735 | Terminal `stats`: "1600+ rating" | — |
| Author avatar (frontmatter) | GitHub user id `108502395` | GitHub user id `68554997` | Unused in UI but inconsistent |
| "Current status" | Terminal `status`: reading DDIA, learning AI agents | — | Undated; goes stale silently (N1) |
| Last content update | Last commit and last post: **Aug 2026** | — | Four months without visible activity |

### 4.3 Recommendations

H1 (single source of truth), H2 (positioning rewrite), H3 (project case studies), H15 (live integration data). Verify the items marked above before publishing.

---

## 5. Blog architecture, content management and publishing workflow

### 5.1 Current pipeline

```mermaid
flowchart LR
  A["Author"] -->|"Outstatic editor (GitHub OAuth)"| B["Commit to repo<br/>outstatic/content/posts/*.mdx"]
  A -->|"Hand-written MDX + PR"| B
  B --> C["Vercel build"]
  C --> D["lib/blog.ts<br/>fs + gray-matter"]
  D --> E["/blog index (published only)"]
  D --> F["/blog/[slug] SSG<br/>(ALL files, incl. drafts)"]
  D --> G["sitemap / RSS / related / terminal<br/>(published + archived)"]
  F --> H["MDXRemote + rehype-pretty-code<br/>+ custom components"]
```

### 5.2 Strengths

- Git-backed content with PR review (CODEOWNERS) needs no database. Posts are SSG and fast.
- A rich, bespoke MDX component kit for technical writing (StatCards, ComparisonTable, Tradeoff, diagrams, Callouts).
- Reading UX includes a cover, reading time, progress bar, TOC, code copy, related posts, author box and Giscus comments.

### 5.3 Issues

| Issue | Evidence | Finding |
|---|---|---|
| Drafts are publicly built | `getPostBySlug` and `generateStaticParams` ignore `status`; Outstatic commits drafts to the branch | C7 |
| "Archived" has no clear meaning | Hidden on `/blog`; listed in sitemap, RSS, related posts and terminal | C7 |
| Typography plugin missing | Compiled CSS has preflight `h1…h6{font-size:inherit}` and `ul{list-style:none}`, and no `prose-lg`/`prose-invert` rules | C2 |
| Untyped frontmatter | `jsonLd?: any`; casts with `as PostMeta`; no required-field validation; dates sorted as strings | H5 |
| Ignored fields | `canonicalUrl` and `author` in frontmatter are unused | C3, H5 |
| No `updatedAt` | `dateModified = datePublished`; sitemap `lastmod` for static pages = build time | H5, H13 |
| Mixed workflow | `collections.json` / `metadata.json` list only 1 of 3 posts (generated May 2026) | H16 |
| No taxonomy | 22 ad-hoc tags across 3 posts (`ai`, `node.js`, `startup`…); no tag pages | H4 |
| Reading time | Counts frontmatter-stripped words including code and JSX at 238 wpm | H5 |
| Assets | 2.0 MB GIF in a post; `images.unoptimized: true` site-wide | H11 |
| Patch fragility | The Outstatic patch includes AppleDouble `._client.js` binaries and file-mode changes | C5 |
| Discoverability | No search, series or "start here" path | H4, N5, N15 |

---

## 6. SEO, metadata, structured data, sitemap, robots and canonical URLs

### 6.1 Live verification (3 Dec 2026)

| Check | Result |
|---|---|
| `https://siddhartha.work` | **307** → `https://www.siddhartha.work/` (temporary; should be 308/301) |
| `sitemap.xml` `<loc>` host | `https://siddhartha.work/…`: **every URL redirects** |
| `robots.txt` `Sitemap:` | `https://siddhartha.work/sitemap.xml` (apex) |
| Homepage `og:url` / `og:image` | `https://www.siddhartha.work` / `https://siddhartha.work/opengraph-image-…`: **mixed hosts** |
| `<link rel="canonical">` | **Absent on every page** |
| Post `og:image` (`/blog/lost-in-codebases/opengraph-image`) | **404** |
| Actual post OG route (`…/opengraph-image-x8nqxr`) | 200 `image/png` |
| `/about` `<title>` | "About \| Siddhartha Katiyar \| Siddhartha Katiyar" (same for `/blog`) |
| `/about`, `/blog` `og:url` and `og:title` | Homepage values (inherited from the root layout) |
| Homepage `<h1>` in HTML | **None** |
| `/outstatic` | 200, indexable, not disallowed |
| Security headers | HSTS only; no CSP, `X-Content-Type-Options`, `Referrer-Policy` or `Permissions-Policy` |

### 6.2 Structured data

- **Home:** `Person` with `jobTitle` "Systems Developer / Software Engineer" (inconsistent), `worksFor` Jsmon, `sameAs` GitHub/X/LinkedIn. There is no `WebSite` node and no `@id` linking.
- **Posts:** `BlogPosting` without `image` or `url`, and with `dateModified = datePublished`. The Mongo post also emits a **second** `Article` from frontmatter `jsonLd`, so the page describes two entities.
- **Missing:** `ProfilePage` (About), `BreadcrumbList`, `SoftwareSourceCode`/`SoftwareApplication` for ContextOS/ThrottleX, `CollectionPage` for topic hubs.

### 6.3 Sitemap, RSS and robots

- The sitemap lists only 3 static routes plus posts. It includes archived posts and uses `changeFrequency`/`priority` (Google ignores both).
- RSS covers the essentials but uses raw string interpolation (an `&` in a title produces invalid XML). It has no self link, no categories and no full content.
- Robots allows everything, including `/api` and `/outstatic`.

See C3, C4, H6, H13, H14.

---

## 7. Analytics, event tracking and conversion measurement

### 7.1 Current state

- `@vercel/analytics` and `@vercel/speed-insights` are in **both** layouts. The CMS admin traffic therefore pollutes site analytics.
- There are **no custom events** anywhere. There is no outbound-click tracking, no newsletter conversion tracking (the Buttondown popup is a black box), no résumé-download or contact-click tracking, and no terminal-usage data.
- The Upstash view counter is a second, inflatable "popularity" metric that does not match analytics (H9).
- There is no UTM convention for posts shared on X or LinkedIn, and no Search Console linkage documented.

### 7.2 Proposed event taxonomy (H7)

| Event | Trigger | Properties | Why it matters |
|---|---|---|---|
| `newsletter_subscribe` | successful submit | `location` (footer/post/home), `post_slug` | Primary hub conversion |
| `outbound_click` | GitHub/npm/docs/LinkedIn/X links | `target`, `project`, `location` | OSS funnel |
| `resume_download` | About button, terminal `resume` | `source` | Career funnel |
| `contact_click` | mailto, DM on X | `channel`, `location` | Lead funnel |
| `post_read` | 75% scroll or TOC end | `slug`, `reading_time` | Content quality |
| `code_copy` | copy button | `slug`, `language` | Technical engagement |
| `terminal_command` | Enter in terminal | `command` (allow-listed base only) | Is the signature feature used? |
| `topic_view` | topic hub view | `topic` | Pillar interest |

> [!NOTE]
> Vercel Web Analytics custom events depend on your Vercel plan. Check this first. If they are not available, a privacy-friendly, cookie-less tool (Plausible, or a self-hosted Umami, which suits an infrastructure-focused site) supports all of the above with minimal code.

---

## 8. Accessibility, mobile responsiveness and performance

### 8.1 Measurements (local production build)

| Page | JS chunks | JS raw | JS gzip | HTML |
|---|---|---|---|---|
| `/` | 14 | 918 KB | **≈284 KB** | 94 KB |
| `/blog/lost-in-codebases` | 13 | 911 KB | **≈281 KB** | 83 KB |
| `/about` | 12 | 773 KB | ≈235 KB | 120 KB |
| `/blog` | 12 | 769 KB | ≈235 KB | 94 KB |

| Asset | Size | Note |
|---|---|---|
| `public/images/query-where.gif` | **2.0 MB** | Served as-is (image optimization disabled) |
| `contextos-cover.jpg` | 255 KB | Unoptimized; `priority` hero image on the post |
| Other covers | 71–121 KB | Raw `<img>` in cards, without dimensions (CLS) |

**Homepage time to meaningful content:** boot script ≈ 300 + 300 + 200 + 600 + 400 ms ≈ **1.8 s after hydration**. Then a 1 s `setTimeout`, then a 1.5 s overlay fade, during which the `<h1>` fades in over 1.5 s with a 0.2 s delay. That is **≈4–4.5 s after hydration on any device**, plus hydration time on slow phones. LCP is effectively tied to this animation.

### 8.2 Accessibility findings

| Issue | Where | WCAG area |
|---|---|---|
| Page content covered by an opaque overlay, scroll locked, no skip, no reduced-motion path | `cinematic-hero.tsx` | 2.2.2, 2.3.3, 1.3.1 |
| No skip link | `layout.tsx` | 2.4.1 |
| Nested `<main>` landmarks | `blog/page.tsx`, `blog/[slug]/page.tsx` inside layout `<main>` | 1.3.1 |
| Blog list has no headings (`CardTitle` is a `div`); footer uses `h3` without `h2` | `blog-card.tsx`, `footer.tsx` | 1.3.1, 2.4.6 |
| Terminal input has no accessible name; output is not announced; `autoFocus` takes focus on load | `terminal.tsx` | 4.1.2, 4.1.3, 2.4.3 |
| Mobile menu dialog has no title; social icon links have no names | `header.tsx` | 4.1.2, 2.4.4 |
| Newsletter field uses a placeholder instead of a label | `newsletter.tsx` | 3.3.2 |
| 9–10 px uppercase meta text at `muted-foreground/50–60` | cards, post header, tags | 1.4.3 (likely fails contrast) |
| Fake-interactive tag chips | `blog/page.tsx` | 2.1.1 / user expectation |
| No `prefers-reduced-motion` handling for particles, framer, `animate-bounce` or smooth scroll | several | 2.3.3 |
| `scroll-snap-type: y mandatory` on desktop with tall sections; can trap content at zoom | `globals.css` | 1.4.10, 2.1.1 |
| No `aria-current` on the active nav item | `header.tsx` | 2.4.8 |
| "Twitter" labels for X links | header, footer, about | Accuracy |

### 8.3 Mobile findings

- The terminal is a fixed `h-[500px]` and is scaled to 1.3× during boot inside `overflow-hidden`, so it is clipped on narrow screens.
- The terminal toolbar's background is hard-coded dark (`#111113`) and clashes in light mode.
- `min-h-[calc(100vh-3.5rem)]`: `100vh` is unstable on mobile Safari and Chrome. Use `svh`/`dvh`.
- The particle canvas re-initialises on every `resize`. Mobile URL-bar show/hide fires `resize` while scrolling, so particles jump and CPU spikes.
- Many stacked `backdrop-filter: blur()` layers (header, glass panels, cards, terminal) are expensive on low-end GPUs.
- The TOC is hidden below `lg` with no mobile alternative.

### 8.4 Performance findings

- The particle field runs on every page, including long-form articles. It does O(n²) distance checks per frame (≈70+ particles at 1080p, more on large screens), is not DPR-aware, and has no reduced-motion or battery consideration.
- `images.unoptimized: true` turns off all Next.js image optimization. Covers ship as full JPEGs, and the GIF ships at 2 MB.
- `technical-blog.tsx` is one client module imported through `mdx-components.tsx`, so framer-motion and its client JS load for every post.
- Each `BlogCard` makes its own `/api/views` request (N+1 serverless and Redis calls on `/blog` and `/`).
- Giscus loads eagerly on every post.
- GitHub stats use the **unauthenticated** API (60 requests/h per IP). On shared build or ISR IPs, the stats can quietly disappear.
- The per-post OG image route is dynamic: it renders on cache miss instead of at build.

See C1, H10, H11, H17.

---

## 9. Integrations

| Integration | Implementation | Status | Recommendation |
|---|---|---|---|
| **GitHub** | `fetch('api.github.com/repos/…/ContextOS')`, ISR 1 h, unauthenticated | Works (8★). The portfolio repo link is **404** (private) | H15 (token, more repos, releases), C6 |
| **npm** | Weekly downloads for `@siddharthakatiyar/contextos` | Works (1,077/wk, 26 Nov–2 Dec). The version (1.3.1) is not shown | H15 |
| **Docs subdomains** | `throttlex.siddhartha.work` only in the terminal; `contextos.siddhartha.work` nowhere | Both return 200 | Link from project cards and pages (H3) |
| **Newsletter (Buttondown)** | Embed form posting to a popup window | Works; no confirmation UX, no source tagging, footer only | H8 |
| **Comments (Giscus)** | `siddharthakatiyar/blog-comments`, pathname mapping | Works; eager load; mapping breaks if a URL changes | N18 |
| **View counter (Upstash)** | `INCR views:<slug>` on each view | Works; abusable; N+1 requests | H9 |
| **CMS (Outstatic)** | `/outstatic`, GitHub OAuth, patched | Works; vulnerable version; stale metadata | C5, H16 |
| **Résumé** | Google Drive direct-download link (2 places) | Works; untracked, off-domain, not versioned | N8 |
| **Analytics** | Vercel Analytics + Speed Insights | Page views and Web Vitals only | H7 |
| **Social** | X `@siddharthakat25`, LinkedIn, GitHub | Labelled "Twitter" | N16 |

---

## 10. Outdated information, unused components, dead code and unnecessary dependencies

### 10.1 Outdated or incorrect information

- ContextOS "Built in Go" (terminal); the repository is TypeScript. ContextOS has five different taglines across site, GitHub and npm.
- ThrottleX has three incompatible descriptions; its GitHub repo has no description and 0 stars, and was last pushed in May 2026. Decide whether to feature it, as "experimental", or archive it.
- Jsmon start date, Jsmon title, migration scale, Cisco summary, Siemens skills and Codeforces rating are inconsistent (§4.2).
- The `open-post` usage example references a non-existent slug (`building-distributed-queues`).
- The terminal `status` (reading DDIA, learning AI agents) is undated.
- The README says to clone a repo that is not public.
- `components.json` points to `src/app/globals.css`, which does not exist (the real file is `src/app/(main)/globals.css`), so `shadcn add` would break.
- `outstatic/content/collections.json` and `metadata.json` list 1 of 3 posts.
- Meta keywords and description mention security tooling, "Next.js Portfolio" and ThrottleX.

### 10.2 Unused or dead code and assets

| Item | Type | Action |
|---|---|---|
| `public/file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg` | create-next-app leftovers | Delete |
| `public/outstatic.css` (180 KB) | unused copy; CMS imports `outstatic/outstatic.css` | Delete |
| `src/app/(cms)/cms.css` | not imported anywhere | Delete or import intentionally |
| `CodeBlock`, `Timeline` MDX components | unused; `Timeline` is a placeholder stub | Delete or finish |
| `SheetTitle`/`SheetDescription` imports (header), `Terminal`/`cn` (toolbar), `useState`/`AnimatePresence` (technical-blog) | unused imports | Use `SheetTitle` for a11y; delete the rest |
| `filesystem.blog` (empty dir in terminal) | dead | Populate from posts or remove |
| `theme-provider.tsx` `console.error` monkey-patch | workaround | Re-check after upgrading `next-themes`/React |
| `--font-sans: var(--font-sans)` in `@theme inline` | self-reference | Point to the `next/font` CSS variable |
| `shadow-[…rgba(var(--border))…]` on code titles | invalid (oklch inside rgba) | Fix or remove |
| `pageExtensions: ["md","mdx"]` + `@next/mdx` wrapper | unused | Remove |

### 10.3 Unnecessary or misplaced dependencies

`@next/mdx`, `@mdx-js/loader`, `@mdx-js/react` (remove) · `shadcn` (move to devDependencies) · `swr` (optional) · `legacy-peer-deps` (remove after upgrades). Keep `shiki`, because `rehype-pretty-code` needs it as a peer.

---

## 11. Findings and recommendations

Each item lists **Purpose**, **Benefit**, **Complexity** and **Affected files**.

### 🔴 Critical issues

#### C1 — Homepage content is gated behind a client-only boot animation
- **Evidence:** The server HTML for `/` has 0 `<h1>` elements and contains `fixed inset-0 z-[100] bg-background`. `document.body.style.overflow = "hidden"` runs until boot completes. The hero text appears about 4–4.5 s after hydration. There is no `prefers-reduced-motion` path and no skip option.
- **Purpose:** Make the primary message and navigation visible at first paint, for people, crawlers and assistive technology.
- **Fix:**
  - Render the hero copy and CTAs on the server, visible immediately.
  - Remove the full-page overlay and scroll lock.
  - Run the boot sequence *inside* the terminal window only, shortened, and skipped for `prefers-reduced-motion` and repeat visits (`sessionStorage`).
  - Use a CSS or opacity entrance for the terminal instead of `scale: 1.3`.
  - Keep the terminal's look and behaviour exactly as it is.
- **Benefit:** Large LCP improvement (≈4 s → well under 2.5 s is realistic). Proper H1 for SEO. No more blank page for slow or JS-less clients. Removes an accessibility barrier.
- **Complexity:** M
- **Files:** [`cinematic-hero.tsx`](src/components/cinematic-hero.tsx), [`terminal.tsx`](src/components/terminal/terminal.tsx), [`page.tsx`](<src/app/(main)/page.tsx>), [`globals.css`](<src/app/(main)/globals.css>)

#### C2 — Article typography is unstyled (typography plugin not registered)
- **Evidence:** `@tailwindcss/typography` is in devDependencies, but `globals.css` has no `@plugin "@tailwindcss/typography";`. The compiled CSS for post pages has no `prose-lg`, `prose-base`, `prose-invert` or `prose-neutral` rules. Preflight (`h1…h6{font-size:inherit;font-weight:inherit}`, `ol,ul{list-style:none}`) therefore applies inside articles: H2/H3 render at body size, lists lose bullets, and tables are unstyled. *(Confirmed from the compiled CSS. Do a visual check after the fix.)*
- **Purpose:** Restore readable long-form technical writing, which is the core of the hub.
- **Fix:** Register the plugin. Keep the current `--tw-prose-*` variable mapping. Re-tune the custom `.prose` overrides. QA all three posts in light and dark mode and on mobile, including callouts (`prose-sm`), tables and code.
- **Benefit:** Immediate reading-quality gain on every post. The existing `prose-*` classes start working with no markup change.
- **Complexity:** S (plus about 2 h of visual QA)
- **Files:** [`globals.css`](<src/app/(main)/globals.css>), [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>), [`callout.tsx`](src/components/callout.tsx)

#### C3 — Split canonical host and missing canonical tags
- **Evidence:**
  - Production `NEXT_PUBLIC_APP_URL` resolves to `https://siddhartha.work` (seen in the live sitemap, robots and homepage `og:image`).
  - The apex redirects to `www` with a **307**.
  - Hard-coded `https://www.siddhartha.work` strings are used in OG, RSS and JSON-LD.
  - No page emits `<link rel="canonical">`, and the frontmatter `canonicalUrl` is ignored.
- **Purpose:** Give search engines one unambiguous URL per page.
- **Fix:**
  - Pick one host (recommended: `https://www.siddhartha.work`, since it already serves content).
  - Create `src/lib/site.ts` with `siteConfig.url` and use it everywhere instead of string literals.
  - Set the Vercel env var to match.
  - Add `alternates: { canonical }` on every route (root `'/'`, plus a per-post override from frontmatter).
  - Change the domain redirect to **308** in Vercel.
  - Resubmit the sitemap in Search Console.
- **Benefit:** Sitemap URLs stop redirecting; ranking signals consolidate; duplicate-content risk goes away.
- **Complexity:** S–M
- **Files:** [`layout.tsx`](<src/app/(main)/layout.tsx>), [`sitemap.ts`](src/app/sitemap.ts), [`robots.ts`](src/app/robots.ts), [`rss.xml/route.ts`](src/app/rss.xml/route.ts), [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>), [`page.tsx`](<src/app/(main)/page.tsx>), new `src/lib/site.ts`, Vercel project settings

#### C4 — Broken social metadata: post OG images 404, inherited OG on inner pages, duplicated titles
- **Evidence:**
  - `generateMetadata` hard-codes `…/blog/${slug}/opengraph-image`, which returns 404 live. Next 16 serves it at `…/opengraph-image-x8nqxr` (200).
  - `/about` and `/blog` inherit the root `openGraph` (shallow merge), so `og:url` is the homepage and `og:title` is "Developer Blog".
  - Their `title` strings already include "| Siddhartha Katiyar", so the template doubles it.
- **Purpose:** Make every shared link render a correct preview, and keep titles clean.
- **Fix:**
  - Remove the explicit `images` from post `openGraph`/`twitter` and let the `opengraph-image.tsx` file convention inject the correct URL (check the emitted tag after build, per the bundled docs at `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/opengraph-image.md`).
  - Optionally prerender OG images with `generateStaticParams`.
  - Give `/about` and `/blog` their own `openGraph` (`url`, `title`, `description`), and set `title: "About"` / `title: "Writing"`.
- **Benefit:** Posts shared on X, LinkedIn, Slack and Discord get rich cards, which is the main distribution channel for technical writing.
- **Complexity:** S
- **Files:** [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>), [`blog/[slug]/opengraph-image.tsx`](<src/app/(main)/blog/[slug]/opengraph-image.tsx>), [`about/page.tsx`](<src/app/(main)/about/page.tsx>), [`blog/page.tsx`](<src/app/(main)/blog/page.tsx>)

#### C5 — Vulnerable direct dependencies and a bloated production dependency tree
- **Evidence:**
  - `npm audit --omit=dev`: 43 advisories (3 critical, 20 high).
  - `next@16.2.4`: critical (Server Components DoS; proxy/redirect cache poisoning); fixed in 16.5.0.
  - `outstatic@2.1.6`: high (authenticated GitHub REST proxy OAuth-token issue, plus vulnerable tiptap/prosemirror); 2.2.5 is available.
  - `shadcn` CLI is in `dependencies` and pulls `@modelcontextprotocol/sdk`, `hono`, `express`, `ts-morph` and others into production.
  - The patch file contains macOS `._*` binaries and mode changes.
- **Purpose:** Close known exploitable issues on a public, server-rendered site with an OAuth-backed admin.
- **Fix:**
  - Upgrade `next`/`eslint-config-next`/`@next/*` to 16.5.x and read `node_modules/next/dist/docs/01-app/02-guides/upgrading/` first.
  - Upgrade `outstatic` to 2.2.5 and regenerate a clean patch, or upstream the "archived" status.
  - Move `shadcn` to devDependencies.
  - Run `npm audit fix` for transitive issues.
  - Remove `legacy-peer-deps` if peers resolve.
- **Benefit:** Removes critical/high advisories and shrinks the attack surface and install footprint.
- **Complexity:** M (the Outstatic patch rebase is the uncertain part)
- **Files:** [`package.json`](package.json), `package-lock.json`, [`patches/outstatic+2.1.6.patch`](patches/outstatic+2.1.6.patch), [`.npmrc`](.npmrc)

#### C6 — "View source" CTAs lead to a 404
- **Evidence:** `github.com/siddharthakatiyar/portfolio` returns 404 publicly (it is the `origin` remote, so it is private). It is promoted in the terminal welcome line ("or `repo` for source code"), the `repo`/`source` commands, the terminal title-bar GitHub icon and the README.
- **Purpose:** Remove a broken link from the most visible interactive element.
- **Fix:** Either make the repository public, which is strong for an OSS-focused hub (check that `.env*` and secrets were never committed first), or remove/redirect these CTAs.
- **Benefit:** Removes a broken first impression and supports open-source credibility.
- **Complexity:** S
- **Files:** [`terminal.tsx`](src/components/terminal/terminal.tsx), [`README.md`](README.md)

#### C7 — Drafts can be published by accident; "archived" is undefined
- **Evidence:** `getPostBySlug()` returns any file, and `generateStaticParams()` builds every `.mdx` regardless of `status`. Outstatic saves drafts as commits to the same branch, so a draft is prerendered at `/blog/<slug>` (with an OG image) on the next deploy. Archived posts are hidden from `/blog` but included in the sitemap, RSS, related posts and the terminal.
- **Purpose:** Make the publishing state reliable.
- **Fix:**
  - Centralise visibility in `lib/blog.ts`: `getPublishedPosts()`, `getListedPosts()`, `isPublic(post)`.
  - `generateStaticParams` uses only public posts and sets `dynamicParams = false`.
  - Define archived as "reachable, `noindex`, not listed, not in sitemap or RSS", or as "listed with an archived banner". Pick one.
  - Use draft preview only on preview deployments.
- **Benefit:** No accidental publication of unfinished writing; consistent indexing.
- **Complexity:** S
- **Files:** [`lib/blog.ts`](src/lib/blog.ts), [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>), [`sitemap.ts`](src/app/sitemap.ts), [`rss.xml/route.ts`](src/app/rss.xml/route.ts), [`api/terminal-blog/route.ts`](src/app/api/terminal-blog/route.ts), [`page.tsx`](<src/app/(main)/page.tsx>)

### 🟠 High-impact improvements

#### H1 — Single source of truth for profile, experience and projects
- **Purpose:** Stop the drift documented in §4.2. Every surface (About, homepage, terminal, JSON-LD, metadata, footer, author box, OG cards) reads from one typed dataset.
- **Fix:** Add `src/content/profile.ts` (name, headline, pillars, socials, email, résumé URL), `experience.ts`, `projects.ts` (id, name, tagline, status, stack, links: repo/docs/npm, metrics, featured), and `now.ts`. Generate terminal files and commands from them. Validate with `zod` (already in the dependency tree).
- **Benefit:** One edit updates the whole site; facts stay consistent; adding projects becomes trivial.
- **Complexity:** M–L
- **Files:** new `src/content/*`, [`about/page.tsx`](<src/app/(main)/about/page.tsx>), [`page.tsx`](<src/app/(main)/page.tsx>), [`terminal-data.ts`](src/lib/terminal-data.ts), [`terminal.tsx`](src/components/terminal/terminal.tsx), [`layout.tsx`](<src/app/(main)/layout.tsx>), [`footer.tsx`](src/components/footer.tsx), [`cinematic-hero.tsx`](src/components/cinematic-hero.tsx), [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>)

#### H2 — Reposition copy and homepage hierarchy toward the five pillars
- **Purpose:** Present the site as an engineering hub on backend, distributed systems, infrastructure, OSS and AI agent infrastructure, instead of as a job-seeker portfolio.
- **Fix:**
  - Apply the §3.3 hierarchy.
  - Rewrite the title, description, hero sub-head, footer tagline, About intro, author box and site OG subtitle.
  - Move competitive programming and honours to the bottom of About.
  - Decide whether to keep the freelance/security CTA.
  - Reuse existing components (glass cards, glow cards, `ScrollFade`).
- **Benefit:** Clear positioning for recruiters, peers and search; better click-through on the right queries.
- **Complexity:** M
- **Files:** [`page.tsx`](<src/app/(main)/page.tsx>), [`cinematic-hero.tsx`](src/components/cinematic-hero.tsx), [`layout.tsx`](<src/app/(main)/layout.tsx>), [`footer.tsx`](src/components/footer.tsx), [`about/page.tsx`](<src/app/(main)/about/page.tsx>), [`opengraph-image.tsx`](<src/app/(main)/opengraph-image.tsx>), [`header.tsx`](src/components/header.tsx)

#### H3 — `/projects` index and project case-study pages
- **Purpose:** Turn two repo cards into durable, indexable, linkable artefacts.
- **Fix:**
  - `/projects` lists all projects by status (active, maintained, experimental, archived).
  - `/projects/[slug]` holds MDX case studies: problem → architecture diagram (reuse `SystemDiagram`/`Tradeoff`) → key decisions → benchmarks → links to repo, npm and docs subdomains → related posts.
  - Start with ContextOS and ThrottleX, and possibly the Jsmon PostgreSQL writer and migration as an anonymised case study.
  - Add to nav, sitemap and JSON-LD (`SoftwareSourceCode`).
- **Benefit:** Strong SEO surface for project names; clear evidence of systems depth; a home for docs-site traffic.
- **Complexity:** L
- **Files:** new `src/app/(main)/projects/page.tsx`, `src/app/(main)/projects/[slug]/page.tsx`, `content/projects/*.mdx`, [`header.tsx`](src/components/header.tsx), [`footer.tsx`](src/components/footer.tsx), [`sitemap.ts`](src/app/sitemap.ts), [`terminal-data.ts`](src/lib/terminal-data.ts)

#### H4 — Topic hubs, normalised taxonomy and series
- **Purpose:** Organise writing around the pillars so the site grows into a reference library.
- **Fix:**
  - Define a controlled vocabulary (e.g. `distributed-systems`, `databases`, `infrastructure`, `open-source`, `ai-agents`, plus secondary tags).
  - Map existing tags to it.
  - Add `/blog/topics/[topic]` (or `/blog/tags/[tag]`) with an intro paragraph per pillar.
  - Make the tag chips real links.
  - Add `series` frontmatter with prev/next navigation (for example, a "ContextOS internals" series).
- **Benefit:** Internal linking, topical authority, a reading path for new visitors, and fixes the fake-clickable chips.
- **Complexity:** M
- **Files:** [`lib/blog.ts`](src/lib/blog.ts), [`blog/page.tsx`](<src/app/(main)/blog/page.tsx>), new `blog/topics/[topic]/page.tsx`, [`blog-card.tsx`](src/components/blog-card.tsx), [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>), [`sitemap.ts`](src/app/sitemap.ts)

#### H5 — Typed, validated content model
- **Purpose:** Catch content errors at build time and support hub features.
- **Fix:**
  - Use a zod schema for frontmatter: `title`, `description`, `publishedAt`, `updatedAt?`, `status`, `tags`, `topics`, `series?`, `featured?`, `coverImage?`, `coverAlt?`, `coverCredit?`, `canonicalUrl?`.
  - Fail the build on invalid posts.
  - Sort by parsed dates.
  - Compute reading time excluding code and JSX.
  - Drop free-form `jsonLd` frontmatter (generate it instead, H6).
  - Replace hand-typed photo-credit lines with a `coverCredit` field.
- **Benefit:** Reliable metadata, correct `dateModified`, less manual boilerplate per post.
- **Complexity:** M
- **Files:** [`lib/blog.ts`](src/lib/blog.ts), `outstatic/content/posts/*.mdx`, [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>), [`blog-card.tsx`](src/components/blog-card.tsx)

#### H6 — Structured-data graph
- **Purpose:** Give search engines and AI crawlers an accurate, linked entity graph.
- **Fix:**
  - Add `src/lib/jsonld.ts` to emit a site-wide `@graph`: `WebSite` + `Person` (stable `@id`, consistent `jobTitle`, `sameAs` incl. npm/GitHub).
  - `ProfilePage` on About.
  - `BlogPosting` with `url`, `image`, `dateModified`, `author`/`publisher` `@id`, `keywords`.
  - `BreadcrumbList` on posts and projects.
  - `SoftwareSourceCode` for projects.
  - Remove the duplicate frontmatter `Article`.
- **Benefit:** Eligibility for rich results, correct authorship attribution, a cleaner knowledge panel.
- **Complexity:** M
- **Files:** new `src/lib/jsonld.ts`, [`layout.tsx`](<src/app/(main)/layout.tsx>), [`page.tsx`](<src/app/(main)/page.tsx>), [`about/page.tsx`](<src/app/(main)/about/page.tsx>), [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>), `mongodb-to-postgresql-migration.mdx`

#### H7 — Analytics event taxonomy and conversion measurement
- **Purpose:** Know what drives subscriptions, OSS adoption and opportunities.
- **Fix:**
  - Implement the §7.2 events through a tiny `lib/analytics.ts` wrapper (Vercel `track()` if your plan supports it, otherwise Plausible/Umami).
  - Add a delegated outbound-link listener.
  - Remove analytics from the `(cms)` layout.
  - Document UTM conventions for social posts.
  - Connect Search Console.
  - Set a monthly 15-minute review ritual.
- **Benefit:** Data-driven decisions about which topics and CTAs to invest in.
- **Complexity:** M
- **Files:** new `src/lib/analytics.ts`, [`(cms)/layout.tsx`](<src/app/(cms)/layout.tsx>), [`newsletter.tsx`](src/components/newsletter.tsx), [`terminal.tsx`](src/components/terminal/terminal.tsx), [`about/page.tsx`](<src/app/(main)/about/page.tsx>), [`page.tsx`](<src/app/(main)/page.tsx>), [`copy-button.tsx`](src/components/copy-button.tsx), [`reading-progress.tsx`](src/components/reading-progress.tsx), [`header.tsx`](src/components/header.tsx), [`footer.tsx`](src/components/footer.tsx)

#### H8 — Newsletter as the primary conversion
- **Purpose:** Build an owned audience, the long-term asset of an engineering hub.
- **Fix:**
  - Add a labelled input with inline pending, success and error states (either a small route handler calling the Buttondown API with a server-side key, or keep the embed with `fetch` and an in-page confirmation).
  - Pass a source tag (location/post) to Buttondown; check the exact field in their docs.
  - Place the CTA at the end of every post (after the author box) and on the homepage.
  - Add a one-line value proposition ("One deep-dive a month on databases, distributed systems and AI agent infrastructure").
- **Benefit:** Higher sign-up rate, attributable sign-ups, no popup windows.
- **Complexity:** M
- **Files:** [`newsletter.tsx`](src/components/newsletter.tsx), [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>), [`page.tsx`](<src/app/(main)/page.tsx>), [`footer.tsx`](src/components/footer.tsx), optional new `src/app/api/subscribe/route.ts`

#### H9 — Harden and batch the view counter
- **Purpose:** Keep a public write endpoint from being abused, and stop N+1 requests.
- **Fix:**
  - Accept only known public slugs.
  - De-duplicate with a hashed (IP + UA + day) key with TTL, or `@upstash/ratelimit`.
  - Ignore obvious bots.
  - Use `POST` only from post pages.
  - Serve list counts through one batched `GET /api/views?slugs=…` or render them on the server with ISR.
  - Alternatively, drop counts from cards entirely.
- **Benefit:** Trustworthy numbers, predictable Upstash and serverless cost, faster list pages.
- **Complexity:** M
- **Files:** [`api/views/[slug]/route.ts`](<src/app/api/views/[slug]/route.ts>), [`view-counter.tsx`](src/components/view-counter.tsx), [`blog-card.tsx`](src/components/blog-card.tsx), [`lib/blog.ts`](src/lib/blog.ts)

#### H10 — Accessibility fixes
- **Purpose:** Meet WCAG 2.2 AA on core journeys (read a post, navigate, subscribe, contact).
- **Fix:** Everything in §8.2:
  - Skip link; one `<main>`.
  - Real heading levels in cards and footer.
  - Terminal `aria-label`, an `aria-live="polite"` output region, and no auto-focus on load.
  - `SheetTitle` (visually hidden) in the mobile menu; `aria-label` + `rel` on icon links; `aria-current` on nav.
  - Newsletter `<label>`.
  - Raise meta-text contrast and size (≥ 11–12 px, ≥ 4.5:1).
  - Reduced-motion handling for particles, framer, bounce and smooth scroll.
  - `scroll-snap-type: proximity` (or snap only the hero).
  - Rename "Twitter" to "X".
- **Benefit:** Usable for keyboard and screen-reader users; better SEO semantics; a professional signal.
- **Complexity:** M
- **Files:** [`layout.tsx`](<src/app/(main)/layout.tsx>), [`header.tsx`](src/components/header.tsx), [`footer.tsx`](src/components/footer.tsx), [`terminal.tsx`](src/components/terminal/terminal.tsx), [`newsletter.tsx`](src/components/newsletter.tsx), [`blog-card.tsx`](src/components/blog-card.tsx), [`blog/page.tsx`](<src/app/(main)/blog/page.tsx>), [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>), [`globals.css`](<src/app/(main)/globals.css>), [`background-particles.tsx`](src/components/background-particles.tsx), [`scroll-indicator.tsx`](src/components/scroll-indicator.tsx), [`about/page.tsx`](<src/app/(main)/about/page.tsx>)

#### H11 — Performance
- **Purpose:** Fast, low-battery reading on every device while keeping the visual style.
- **Fix:**
  - **Particles:** cap the count, scale for DPR, use a spatial grid or limit neighbour checks, pause when the tab is hidden, honour reduced motion, skip re-init on height-only resizes, and fade out or stop on article pages.
  - **Images:** re-enable optimization (remove `images.unoptimized`, or pre-optimise to AVIF/WebP at build if the Vercel image quota is the reason). Use `next/image` with dimensions in `BlogCard`. Convert `query-where.gif` (2 MB) to MP4/WebM `<video autoplay muted loop playsinline>`.
  - **Bundles:** split `technical-blog.tsx` so only the interactive diagrams are client components (or switch to CSS animations), and lazy-load the framer-based ones.
  - **Comments:** lazy-load Giscus when it scrolls near the viewport.
  - **CSS:** reduce stacked `backdrop-filter`s on mobile.
- **Benefit:** Lower JS (≈280 KB gzip today), better LCP, INP and CLS, smoother scrolling on low-end phones.
- **Complexity:** M–L
- **Files:** [`background-particles.tsx`](src/components/background-particles.tsx), [`next.config.ts`](next.config.ts), [`blog-card.tsx`](src/components/blog-card.tsx), [`mdx-components.tsx`](mdx-components.tsx), [`technical-blog.tsx`](src/components/technical-blog.tsx), [`comments.tsx`](src/components/comments.tsx), `public/images/*`, `lost-in-codebases.mdx`, [`globals.css`](<src/app/(main)/globals.css>)

#### H12 — CI quality gates
- **Purpose:** Stop regressions like C2, C4 and C6 from reaching production unnoticed.
- **Fix:**
  - GitHub Actions running `npm ci` → `eslint` (fix the 18 errors first) → `tsc` → `next build`.
  - Internal and external link check (e.g. lychee) on the built site.
  - Lighthouse CI with budgets for `/`, `/blog` and one post.
  - Dependabot or Renovate (grouped, weekly).
- **Benefit:** Confidence to ship often, which a long-term hub needs.
- **Complexity:** M
- **Files:** new `.github/workflows/ci.yml`, `.github/dependabot.yml`, plus the lint fixes in the files listed in §1.5

#### H13 — Indexing hygiene (robots, noindex, sitemap accuracy)
- **Purpose:** Index only what should rank, with truthful freshness signals.
- **Fix:**
  - `robots.ts`: disallow `/outstatic` and `/api/`.
  - `(cms)` layout: `robots: { index: false }`.
  - Sitemap: public posts only, `lastModified` from `updatedAt` (fallback `publishedAt`), real dates for static pages (from content data), and add projects and topic hubs.
  - Drop `priority`/`changefreq`.
- **Benefit:** Cleaner Search Console coverage; crawl budget focused on content.
- **Complexity:** S
- **Files:** [`robots.ts`](src/app/robots.ts), [`(cms)/layout.tsx`](<src/app/(cms)/layout.tsx>), [`sitemap.ts`](src/app/sitemap.ts)

#### H14 — Feed upgrade
- **Purpose:** RSS is how engineers follow engineering blogs.
- **Fix:**
  - Build the feed with proper XML escaping (or the `feed` package).
  - Add `atom:link rel="self"`, `lastBuildDate`, `<category>` per tag, a cover `enclosure`, and full HTML content or a rich excerpt.
  - Exclude non-public posts.
  - Make the feed static (`export const dynamic = "force-static"`).
  - Optional: per-topic feeds and a JSON Feed.
- **Benefit:** Valid feed in all readers; higher-quality syndication; less runtime work.
- **Complexity:** S–M
- **Files:** [`rss.xml/route.ts`](src/app/rss.xml/route.ts), [`lib/blog.ts`](src/lib/blog.ts), [`layout.tsx`](<src/app/(main)/layout.tsx>)

#### H15 — GitHub and npm integration upgrade
- **Purpose:** Show live, trustworthy OSS signals across all projects.
- **Fix:**
  - Add typed fetchers in `lib/github.ts` and `lib/npm.ts` with a `GITHUB_TOKEN` (avoids the 60 req/h unauthenticated limit), timeouts, fallbacks and cache tags.
  - Show npm version and weekly downloads, stars, last release and last commit date.
  - Drive everything from `projects.ts`.
  - Link the docs subdomains.
- **Benefit:** Credible proof of active maintenance; no silently missing stats.
- **Complexity:** M
- **Files:** new `src/lib/github.ts`, `src/lib/npm.ts`, [`page.tsx`](<src/app/(main)/page.tsx>), project pages (H3)

#### H16 — Decide and document the publishing workflow
- **Purpose:** One predictable path from idea to published post.
- **Fix:**
  - Decide whether Outstatic is the editor or git/MDX is canonical. Today it is mixed, and Outstatic's metadata knows 1 of 3 posts.
  - If keeping Outstatic: upgrade it (C5), regenerate its metadata, and configure custom fields to match H5.
  - If dropping it: remove the `(cms)` group and API route.
  - Either way, add `docs/PUBLISHING.md` (frontmatter template, image sizes, credit field, checklist: OG preview, links, `updatedAt`), and use Vercel preview deployments for drafts.
- **Benefit:** Less friction per post, fewer mistakes, easier to sustain a regular cadence.
- **Complexity:** M
- **Files:** `outstatic/content/collections.json`, `outstatic/content/metadata.json`, [`README.md`](README.md), new `docs/PUBLISHING.md`, `src/app/(cms)/*`, `src/app/api/outstatic/*`

#### H17 — Mobile responsiveness fixes
- **Purpose:** The hero and terminal are the first thing mobile visitors see.
- **Fix:**
  - Use responsive terminal height (`h-[min(500px,70svh)]`) and no 1.3× boot scale on small screens.
  - Theme-aware toolbar background (`bg-card/95`).
  - Replace `100vh` with `svh`/`dvh`.
  - Prevent particle re-init on height-only resize.
  - Full-width newsletter input on mobile.
  - A collapsible "On this page" TOC under `lg`.
- **Benefit:** No clipping, jank or light-mode colour clash on phones.
- **Complexity:** S–M
- **Files:** [`terminal.tsx`](src/components/terminal/terminal.tsx), [`terminal-toolbar.tsx`](src/components/terminal/terminal-toolbar.tsx), [`cinematic-hero.tsx`](src/components/cinematic-hero.tsx), [`page.tsx`](<src/app/(main)/page.tsx>), [`background-particles.tsx`](src/components/background-particles.tsx), [`newsletter.tsx`](src/components/newsletter.tsx), [`table-of-contents.tsx`](src/components/table-of-contents.tsx)

### 🟢 Nice-to-have improvements

| ID | Recommendation | Purpose → Benefit | Complexity | Affected files |
|---|---|---|---|---|
| N1 | **`/now` page** (dated); terminal `status` reads the same data | Shows the site is alive → fixes undated "current" claims | S | new `(main)/now/page.tsx`, `src/content/now.ts`, [`terminal-data.ts`](src/lib/terminal-data.ts) |
| N2 | **`/uses`** (hardware, editor, infra tooling) | Community staple → long-tail traffic | S | new route |
| N3 | **Notes / TIL** collection (short posts, own feed) | Lowers the cost of publishing → more frequent output between deep-dives | M | `lib/blog.ts` (generalise to collections), new routes |
| N4 | **OSS contributions feed** (merged PRs to external repos via GitHub API, plus talks) | Evidence of OSS work beyond your own repos | M | new `lib/github.ts` usage, `/projects` or `/oss` |
| N5 | **Search** (Pagefind static index, ⌘K dialog; terminal `grep`) | Findability as content grows | M | build script, new component, [`terminal.tsx`](src/components/terminal/terminal.tsx) |
| N6 | **Custom 404 / error pages** in terminal style (`command not found`) | Brand consistency → recovers lost visitors | S | new `(main)/not-found.tsx`, `error.tsx` |
| N7 | **Security headers** (CSP allowing Giscus/Vercel/Buttondown, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`) | Defence in depth, especially for `/outstatic` | S–M | [`next.config.ts`](next.config.ts) |
| N8 | **Self-hosted résumé** at `/resume.pdf` (and `/resume` page) | Tracked, versioned, on-domain → replaces the Drive link | S | `public/`, [`about/page.tsx`](<src/app/(main)/about/page.tsx>), [`terminal.tsx`](src/components/terminal/terminal.tsx) |
| N9 | **Web manifest, SVG favicon, apple-touch-icon, `theme-color`** | Polished install/share surfaces | S | `src/app/manifest.ts`, `src/app/icon.svg`, `apple-icon.png` |
| N10 | **Build-time TOC and copy buttons** (rehype plugin / pretty-code transformer) | Removes client DOM scraping and 2 lint errors; TOC available without JS | M | [`table-of-contents.tsx`](src/components/table-of-contents.tsx), [`mdx-code-block.tsx`](src/components/mdx-code-block.tsx), [`blog/[slug]/page.tsx`](<src/app/(main)/blog/[slug]/page.tsx>) |
| N11 | **Terminal upgrades:** `theme` via `next-themes` (fixes desync), `?cmd=` deep links, slug tab-completion, commands generated from content, posts passed as props instead of `/api/terminal-blog` | Keeps the signature feature delightful and correct | M | [`terminal.tsx`](src/components/terminal/terminal.tsx), [`terminal-data.ts`](src/lib/terminal-data.ts), [`api/terminal-blog/route.ts`](src/app/api/terminal-blog/route.ts) |
| N12 | **Dependency cleanup:** remove `@next/mdx`/`@mdx-js/*` + `pageExtensions`, fix `components.json` CSS path, optionally drop `swr`, consider `motion` + `LazyMotion`, align `@types/node` | Smaller install, less confusion | S | [`package.json`](package.json), [`next.config.ts`](next.config.ts), [`components.json`](components.json) |
| N13 | **Dead-code cleanup** (§10.2) | Less noise for future contributors and agents | S | files listed in §10.2 |
| N14 | **OG image polish:** load Inter for Satori, cover thumbnail or series badge, per-project and per-topic cards | Branded, recognisable previews | S–M | `opengraph-image.tsx` files |
| N15 | **"Start here" page and series navigation**; related posts weighted by topic | Onboards new readers into the pillars | S–M | [`lib/blog.ts`](src/lib/blog.ts), new route |
| N16 | **Social identity:** `rel="me"` links, Bluesky/Mastodon, webmentions, "X" naming | Decentralised discovery and verification | S | [`layout.tsx`](<src/app/(main)/layout.tsx>), [`footer.tsx`](src/components/footer.tsx) |
| N17 | **README + `ARCHITECTURE.md`** refresh | Onboarding (including AI agents) to the codebase | S | [`README.md`](README.md), new doc |
| N18 | **Giscus:** lazy-load, `data-mapping="specific"` with slug term, `data-strict="1"` | Comments survive URL changes; faster posts | S | [`comments.tsx`](src/components/comments.tsx) |
| N19 | **`/llms.txt`** (site summary and post index for AI agents) | Fits the AI-agent-infrastructure positioning; cheap to add | S | new `src/app/llms.txt/route.ts` |

### 🔵 Existing functionality worth preserving

| ID | Keep | Why |
|---|---|---|
| P1 | **Visual identity:** neutral `oklch` palette, glass panels, glow cards, `siddhartha.`*`work`* wordmark, Inter, light/dark themes, particle backdrop (optimised, not removed) | Distinctive and calm, and it already fits an "engineering" tone. No redesign needed. |
| P2 | **The interactive terminal**: commands, virtual filesystem, tab completion, history, easter eggs, mobile key toolbar, sound off by default with persistence | A memorable signature that demonstrates craft. Change only *when* it gates content (C1). |
| P3 | **Git-based MDX with bespoke technical components** (StatCards, ComparisonTable, Tradeoff, SystemDiagram, Callout) | A strong authoring kit for systems writing |
| P4 | **SSG blog pipeline and reading UX:** rehype-pretty-code, copy buttons, reading progress, TOC, related posts, author box, Giscus | Solid foundation; fix typography (C2) and it becomes excellent |
| P5 | **Dynamic OG image generation** (site and per post) | Good design; only the URL wiring is broken (C4) |
| P6 | **SEO primitives:** `metadataBase` + title template, `sitemap.ts`, `robots.ts`, RSS, JSON-LD | Correct building blocks to extend (C3, H6, H13, H14) |
| P7 | **Live npm/GitHub stats with ISR** | Exactly the right pattern for an OSS hub; extend it (H15) |
| P8 | **Route groups isolating the CMS**, plus the "archived" status concept | Clean separation; keep the idea, define the semantics (C7) |
| P9 | **Vercel Analytics + Speed Insights** | Keep as the RUM baseline; add events (H7) |
| P10 | **Buttondown, Upstash, Giscus** | Light, appropriate choices; harden and improve UX rather than replace |
| P11 | **The three existing posts** | Already on-pillar (AI agent context, retrieval architecture, large-scale Postgres migration) |
| P12 | **Strict TypeScript** with a clean `tsc` | Keep it strict as the content model grows |

### Not recommended

- **A full redesign or framework change.** There is no technical reason for one. Every issue above can be fixed in place.
- **Renaming `/blog` to `/writing`.** Keep URLs stable for SEO and Giscus mappings. Change only the *label* in the nav.
- **Adding a database-backed CMS.** Git + MDX fits the hub and keeps hosting simple.
- **Removing the terminal or particles.** Optimise and de-gate them instead.

---

## 12. Phased implementation plan — December 2026

> [!IMPORTANT]
> Your decisions on 3 Dec changed this plan. The **current plan is in §13.3**. The phase tables below are the original draft and are kept for reference.

Today is **Thursday 3 December 2026**. The plan assumes roughly 2–3 focused hours per weekday plus some weekend time, and a lighter holiday week. Each phase ends with a deploy and a short verification checklist.

```mermaid
flowchart LR
  P0["Phase 0<br/>Dec 3–6<br/>Baseline & safety"] --> P1["Phase 1<br/>Dec 7–13<br/>Critical fixes"]
  P1 --> P2["Phase 2<br/>Dec 14–20<br/>Content model & positioning"]
  P2 --> P3["Phase 3<br/>Dec 21–27<br/>Hub features & measurement"]
  P3 --> P4["Phase 4<br/>Dec 28–31<br/>Quality, perf & cleanup"]
```

### Phase 0 — Baseline & safety net (Thu 3 – Sun 6 Dec)

| Task | Findings | Est. |
|---|---|---|
| Answer the open questions (§13), especially canonical host, repo visibility, analytics tool and consulting CTA | — | 0.5 h |
| Record a baseline: Lighthouse mobile for `/`, `/blog` and one post; Speed Insights p75 LCP/INP/CLS; Search Console coverage; npm downloads (1,077/wk) and stars (8) | — | 1 h |
| Upgrade `next` → 16.5.x (read the bundled upgrade guide first); move `shadcn` to devDependencies; `npm audit fix` | C5 | 2–3 h |
| Upgrade `outstatic` → 2.2.5 and regenerate a clean patch (or upstream "archived") | C5 | 2–4 h |
| Minimal CI: `npm ci`, `eslint`, `tsc`, `next build`; fix the 18 lint errors | H12 (part) | 2–3 h |

**Exit criteria:** `npm audit --omit=dev` shows no critical advisories, CI is green on `main`, and the baseline numbers are saved in the repo (e.g. `docs/baseline-2026-12.md`).

### Phase 1 — Critical fixes (Mon 7 – Sun 13 Dec)

| Task | Findings | Est. |
|---|---|---|
| Server-rendered hero; terminal-only boot; reduced-motion and repeat-visit skip | C1 | 4–6 h |
| Register the typography plugin; QA three posts in light/dark and mobile/desktop | C2 | 2–3 h |
| `siteConfig.url`, canonical tags, env var fix, 308 redirect, sitemap resubmission | C3 | 2–3 h |
| Fix post OG URLs, per-page OpenGraph, title de-duplication; check with card validators | C4 | 1–2 h |
| Public-post guard, `dynamicParams=false`, archived semantics | C7 | 1–2 h |
| Make the portfolio repo public (after a secret scan), or fix the CTAs | C6 | 0.5–1 h |
| Robots disallow, CMS `noindex`, accurate sitemap | H13 | 1 h |

**Exit criteria:**
- Homepage HTML contains an `<h1>`.
- Lab LCP on mobile is under 2.5 s for `/`.
- Every page has one canonical URL on the chosen host.
- Every post's `og:image` returns 200.
- No duplicated titles.
- Sitemap URLs return 200 without redirects.

### Phase 2 — Content model & positioning (Mon 14 – Sun 20 Dec)

| Task | Findings | Est. |
|---|---|---|
| `src/content/` (profile, experience, projects, now) with zod; wire About, homepage, terminal, footer, author box and metadata | H1 | 6–8 h |
| Reconcile every item in §4.2 (verify the 130M vs 500M+ figures, Jsmon dates and titles, ContextOS/ThrottleX descriptions and languages) | §4, §10.1 | 1–2 h |
| Rewrite positioning copy and homepage hierarchy (§3.3); update nav labels | H2 | 4–6 h |
| `/projects` index and ContextOS and ThrottleX case-study pages; link the docs subdomains | H3 | 6–10 h |
| GitHub/npm fetchers with token; stats on project pages | H15 | 2–3 h |
| JSON-LD graph (WebSite, Person, ProfilePage, BlogPosting, SoftwareSourceCode, Breadcrumbs) | H6 | 2–3 h |

**Exit criteria:** One source of truth (grep finds no hard-coded profile facts outside `src/content`), new homepage live, `/projects` live and in the sitemap, Rich Results test passes.

### Phase 3 — Hub features & measurement (Mon 21 – Sun 27 Dec, holiday-light)

| Task | Findings | Est. |
|---|---|---|
| Typed frontmatter (`updatedAt`, `topics`, `series`, `featured`, `coverCredit`); migrate the three posts | H5 | 3–4 h |
| Topic hubs and functional tag links; series navigation | H4 | 4–6 h |
| Feed upgrade (escaping, self link, categories, content, static) | H14 | 1–2 h |
| Analytics wrapper and event taxonomy; exclude the CMS; UTM conventions doc | H7 | 3–4 h |
| Newsletter inline states, source tagging, end-of-post and homepage CTA | H8 | 3–4 h |
| View-counter hardening and batching | H9 | 2–3 h |
| `docs/PUBLISHING.md` and the Outstatic-vs-git decision applied | H16 | 1–2 h |

**Exit criteria:** Events show in the analytics dashboard; a test subscription is attributed to its source; topic pages are indexed in the sitemap; the feed passes the W3C Feed Validator.

### Phase 4 — Quality, performance & cleanup (Mon 28 – Thu 31 Dec)

| Task | Findings | Est. |
|---|---|---|
| Accessibility fixes (§8.2); keyboard and screen-reader pass (VoiceOver) | H10 | 4–6 h |
| Particles optimisation, image optimisation, GIF → video, diagram code-splitting, lazy Giscus | H11 | 4–6 h |
| Mobile fixes (terminal sizing, toolbar theme, `svh`, mobile TOC) | H17 | 2–3 h |
| Dependency and dead-code cleanup | N12, N13 | 1–2 h |
| Lighthouse CI budgets, link checker, Dependabot | H12 (rest) | 2 h |
| README / ARCHITECTURE refresh; compare against the Phase 0 baseline; write the January backlog | N17 | 1–2 h |

**Exit criteria:**
- Lighthouse mobile ≥ 90 for Performance, Accessibility, Best Practices and SEO on `/`, `/blog` and one post.
- Gzip JS on post pages measurably below the ≈281 KB baseline.
- axe reports 0 serious or critical issues.
- CI enforces budgets.

### January 2027 backlog (seeded from Nice-to-have)

N1 `/now` → N3 Notes/TIL → N4 OSS contributions feed → N5 Search → N7 Security headers → N8 Self-hosted résumé → N10 Build-time TOC → N11 Terminal upgrades → N14 OG polish → N15 Start-here page → N19 `llms.txt` → N2/N6/N9/N16/N18.

### Success metrics to track from January

| Metric | Baseline (3 Dec) | Target (Q1 2027) |
|---|---|---|
| Homepage `<h1>` in HTML / post OG images working | 0 / 0 of 3 | 1 / 3 of 3 |
| p75 LCP (Speed Insights, mobile) | record in Phase 0 | < 2.5 s |
| Indexed pages (Search Console) | record in Phase 0 | All public pages, 0 "redirect" sitemap entries |
| Newsletter subscribers/month | not measured | measured, then +X% |
| Outbound clicks to GitHub/npm/docs | not measured | measured |
| ContextOS npm weekly downloads | 1,077 | trend up |
| Publishing cadence | last post 6 Aug 2026 | ≥ 1 deep-dive/month + notes |

---

## 13. Decisions and current plan (3 Dec 2026)

### 13.1 Decisions

| Topic | Decision | Effect on findings |
|---|---|---|
| Official domain | **`https://www.siddhartha.work`**; the bare domain redirects to it permanently (308). Note: branch `origin/fix/sitemap-domain` (30 Apr) deliberately switched to the bare domain; that is now reversed. | C3 |
| Portfolio repo | **Make it public**, after a full-history secret scan (done — §13.2). You change the visibility on GitHub. | C6 |
| Analytics | **Page views only** (Vercel Analytics), no custom events. Newsletter source is tracked with a **Buttondown tag**; résumé downloads with a **server-side Upstash counter**. CMS admin traffic goes away with Outstatic. | H7 reduced |
| Contact CTA | **Subscribe first, plus a light "say hi"**. Drop the freelance/security wording. | H2, H8 |
| Focus areas | **Backend engineering · Infrastructure & reliability · Open-source software · AI agent infrastructure / context engines**. Databases and distributed systems become sub-tags under Backend and Infrastructure. Security is no longer a focus area. | H2, H4 |
| Hero | H1: **"Backend systems, and the infrastructure AI agents run on."** Subheading: **"I build reliable backends at Jsmon and open-source tools like ContextOS, a knowledge graph for coding agents."** Site OG card updated to match. | C1, H2, N14 |
| Jsmon | **2025 · Software Development Engineer** everywhere (exact start month: pending). | H1 |
| Cisco | **The About page text is correct** (TDL→YANG CLI, FastAPI dashboard); the terminal will use it. | H1 |
| ContextOS tagline | **"Universal knowledge graph for coding agents"** (the npm text). I'll give you the matching GitHub description to set yourself. | H1, H3 |
| ThrottleX | **Experimental / paused**, written in **Go** (TypeScript is only the docs site). Shown on `/projects` with a status label; removed from the homepage. | H2, H3 |
| Migration numbers | **Neither 130M nor 500M+ is current**; correct figures pending. | H1 |
| Publishing | **MDX in git with pull requests. Outstatic is removed**: `/outstatic`, `/api/outstatic`, the package, its patch, `outstatic/config.json` and the Outstatic CSS files. Posts stay at their current path, or move to `content/posts` with no URL change. | C5 (removal instead of upgrade), H16 |
| Archived posts | **Still reachable by URL, but `noindex` and left out of the blog list, sitemap, RSS, related posts and terminal.** | C7 |
| Terminal boot | **Short boot inside the terminal window, first visit only, skipped for reduced motion.** | C1 |
| Particles | **Optimized; shown on every page except blog posts and project pages.** | H11 |
| Images | **Turn Next.js image optimization back on.** | H11 |
| Newsletter | **A small server route calling the Buttondown API**, with an inline success message and the sign-up source tagged. Needs a `BUTTONDOWN_API_KEY` in Vercel. | H8 |
| Résumé | **Hosted at `/resume.pdf`**, downloads counted server-side. | N8 |
| Competitive programming | **On the About page only, moved to the bottom**; removed from the hero, footer and terminal headline. | H2 |
| Scope | **Everything in December**, including `/projects` + case studies, topic pages, `/now`, notes/TIL, OSS contributions feed, `/uses`, search and `/llms.txt`, accepting that not all of it will be polished. | §13.3 |
| Delivery | **I implement, you review: one branch and pull request per phase.** | §13.3 |

### 13.2 Secret scan result (portfolio repo, before going public)

- **Scope:** all 156 commits across `main` and 8 remote branches.
- **Method:** regex scan of every diff for AWS, GitHub, Slack, OpenAI and Google keys, JWTs, private-key blocks, Upstash/Outstatic secret assignments, and generic `SECRET/TOKEN/PASSWORD/API_KEY = value` patterns, plus a check of every file ever added for `.env`, `.pem`, credential or token names.
- **Result: no secrets found.** The only `password` matches are npm package names and blog prose. The only email address is the public one already on the site. `.env*` has always been gitignored.
- **Found and harmless:** a committed macOS `._tsconfig.json` file (added 29 Apr, later removed), plus AppleDouble binaries inside the Outstatic patch, which will be deleted when Outstatic is removed. The Giscus repo and category IDs are public by design.
- **Limitation:** this was a regex scan, not a dedicated scanner. For extra assurance, run `gitleaks detect --log-opts="--all"` before flipping visibility; I can install and run it if you want.

### 13.3 Current December plan

Each phase is one branch and one pull request. I implement, you review and merge, and Vercel preview deployments are used for checking.

| Phase | Dates | Branch | Contents | Findings |
|---|---|---|---|---|
| **0 — Safety & cleanup** | Thu 3 – Sun 6 Dec | `phase-0/safety` | Upgrade `next` and related packages to 16.5.x (after reading the bundled upgrade docs). **Remove Outstatic** entirely. Move `shadcn` to devDependencies. Remove `@next/mdx`/`@mdx-js/*`. `npm audit fix`. Fix the 18 lint errors. Add CI (lint, typecheck, build). Delete dead files. Record a baseline. | C5, H12 (part), N12, N13 |
| **1 — Critical fixes** | Mon 7 – Sun 13 Dec | `phase-1/critical` | Server-rendered hero with the new H1 and subheading; first-visit-only terminal boot. Typography plugin plus QA. `siteConfig.url` = www, canonical tags, accurate sitemap and robots, `noindex` for archived posts. Fix post OG images, per-page OpenGraph and titles. Public-post guard. Repo CTAs (live once you make the repo public). | C1, C2, C3, C4, C6, C7, H13 |
| **2 — Content model & positioning** | Mon 14 – Sun 20 Dec | `phase-2/content` | `src/content/` (profile, experience, projects, now) validated with zod. All §4.2 facts reconciled with your decisions. Homepage hierarchy with the 4 focus areas; nav = Writing · Projects · Topics · About · Now + Subscribe. **`/projects`** plus ContextOS and ThrottleX (experimental) case studies. GitHub/npm fetchers. JSON-LD graph. **Topic pages**. | H1, H2, H3, H4, H6, H15 |
| **3 — Hub features** | Mon 21 – Sun 27 Dec | `phase-3/hub` | Typed frontmatter (`updatedAt`, `topics`, `series`, `featured`, `coverCredit`). **Notes/TIL** collection with its own feed. **`/now`**, **`/uses`**. **OSS contributions feed**. RSS upgrade. Buttondown subscribe route with inline states and source tags, plus the end-of-post CTA. View-counter hardening. **`/resume.pdf`** with counter. **`/llms.txt`**. `docs/PUBLISHING.md`. | H5, H8, H9, H14, H16, N1, N2, N3, N4, N8, N19 |
| **4 — Quality, performance & search** | Mon 28 – Thu 31 Dec | `phase-4/quality` | Accessibility fixes. Particles optimized and disabled on posts and projects. Image optimization on; GIF → video; diagram code-splitting; lazy Giscus. Mobile fixes. **Site search (Pagefind)**. Lighthouse CI budgets, link checker, Dependabot. README/ARCHITECTURE. Compare against baseline. | H10, H11, H17, H12 (rest), N5, N17 |

**Still needed from you** (they block parts of Phases 2–3, not Phase 0):

1. The current migration figures (documents and rows, and the date they apply to), plus the worst-case latency improvement if it changed.
2. Your Jsmon start month in 2025.
3. The résumé PDF file.
4. Content for `/now` (3–5 current items) and `/uses` (hardware, editor, terminal, infrastructure tools).
5. During implementation, I'll ask you securely for `BUTTONDOWN_API_KEY` and `GITHUB_TOKEN`, and for any Vercel settings (env var for the domain, 308 redirect) that only you can change.

The Nice-to-have items not listed above (N6, N7, N9, N10, N11, N14–N18) are worked in where time allows; otherwise they move to January.

---

## Appendix A — Commands and checks used

```bash
npm ci                              # clean install (postinstall applies the outstatic patch)
npx eslint .                        # 34 problems (18 errors, 16 warnings)
npx tsc --noEmit                    # 0 errors
npx next build                      # succeeds; route table in §1.3
npm audit --omit=dev                # 43 advisories (3 critical, 20 high)
npm outdated                        # 25 packages behind
# Compiled output inspection
grep '<h1' .next/server/app/index.html                # 0 matches
grep '<title>' .next/server/app/{about,blog}.html     # duplicated suffix
grep 'prose-lg\|list-style:none' .next/static/chunks/*.css
# Live checks (read-only)
curl -I https://siddhartha.work                       # 307 → www
curl https://www.siddhartha.work/sitemap.xml          # apex <loc> URLs
curl -o /dev/null -w '%{http_code}' https://www.siddhartha.work/blog/lost-in-codebases/opengraph-image         # 404
curl -o /dev/null -w '%{http_code}' https://www.siddhartha.work/blog/lost-in-codebases/opengraph-image-x8nqxr  # 200
curl -o /dev/null -w '%{http_code}' https://github.com/siddharthakatiyar/portfolio                             # 404
curl https://api.npmjs.org/downloads/point/last-week/@siddharthakatiyar/contextos                              # 1,077
```

No source files were modified. `node_modules/`, `.next/` and `tsconfig.tsbuildinfo` were created temporarily for analysis and removed afterwards.

# Publishing

Everything is MDX or a typed file in git. Publishing is a pull request; merging to `main` deploys.

## Posts: `content/posts/<slug>.mdx`

The filename is the URL slug (`/blog/<slug>`).

```yaml
---
title: "…"
description: "One or two sentences. Used for meta description, feeds and cards."
publishedAt: "2026-12-30T12:00:00.000Z"
updatedAt: "2027-01-10T09:00:00.000Z"   # optional; drives dateModified and the sitemap
status: published                       # published | draft | archived
tags: ["postgresql", "migration"]
topics: ["backend"]                     # optional; adds a topic hub on top of tag-based inference
series: { name: "Migrating off MongoDB", order: 1 }   # optional; posts with the same name are linked in order
featured: true                          # optional
coverImage: "/images/cover.jpg"         # optional, under public/
coverCredit: "Photo by … on Unsplash"   # optional; shown under the cover
canonicalUrl: "https://www.siddhartha.work/blog/<slug>"   # optional; only same-site URLs are honoured
---
```

Frontmatter is validated at build time (`src/lib/post-schema.ts`). A typo in `topics`, `status` or `series` fails the build.

| status | list, sitemap, RSS, llms.txt, related | reachable by URL | indexed |
|---|---|---|---|
| published | yes | yes | yes |
| archived | no | yes | `noindex` |
| draft | no | dev and Vercel previews only | no |

Topics: `backend`, `infrastructure`, `open-source`, `ai-agent-infrastructure`. A tag also maps to a topic through `src/content/topics.ts`. A topic page is indexed once it has a post or a project.

## Notes: `content/notes/<slug>.mdx`

Short TIL-style entries with their own feed (`/notes/rss.xml`).

```yaml
---
title: "…"
date: "2026-12-30"
description: "One sentence, 200 characters max."
tags: ["postgresql"]
status: published        # or draft (dev and previews only)
---
```

`/notes` and its sitemap entries stay hidden (404) until the first note exists.

## Typed content: `src/content/`

`profile.ts`, `experience.ts`, `projects.ts`, `topics.ts`, `now.ts`, `uses.ts`. See `src/content/README.md`.

- `/now` and `/uses` are 404 until `now.items` / `uses.groups` have entries; they then appear in the sitemap and footer.
- The résumé link is `/resume.pdf`. Drop the file at `content/resume.pdf` to host it here; until then the route redirects to `profile.resumeUrl`. Downloads are counted in Redis under `downloads:resume`.

## Environment variables (Vercel)

| Name | Used by | If missing |
|---|---|---|
| `BUTTONDOWN_API_KEY` | `/api/subscribe` | The form shows "sign-ups are paused" |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_*`) | view counts, résumé counter, rate limits | Counters show 0, nothing is written, rate limits fail open |
| `GITHUB_TOKEN` (no scopes needed) | repo stats and the contributions feed | Unauthenticated GitHub API (60 requests/hour) |

Counters only change on production (`VERCEL_ENV=production`), so previews and local dev never touch live numbers. Bots are ignored, and a single IP is limited to 5 counted views per post per 10 minutes.

## Newsletter source tags

Each sign-up is tagged in Buttondown as `source:<where>`: `source:footer`, `source:home`, `source:post:<slug>`. Filter by tag in Buttondown to see which page converts.

## Checks before opening a PR

```bash
npm run lint && npx tsc --noEmit && npm run build && npm run check:seo
```

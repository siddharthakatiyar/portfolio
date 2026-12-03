# Content model

Facts about the site and its author live here and nowhere else. Pages, the terminal, the footer,
metadata and JSON-LD all import from `@/content`.

| File | What it holds |
|---|---|
| `profile.ts` | Name, title, hero copy, bio, social links, skills, education, honors, résumé URL |
| `experience.ts` | Jobs and internships, with a short form for the terminal |
| `projects.ts` | Project cards and case studies (`/projects`, `/projects/[slug]`) |
| `topics.ts` | The four focus areas and the post tags that belong to each (`/topics`) |
| `now.ts` | Dated "now" items. Empty: the homepage section stays hidden until it has items |
| `schema.ts` | zod schemas and the TypeScript types |
| `validate.ts` | Validates everything above; imported by the root layout so `next build` fails on bad content |

Data files are plain typed objects (type-only imports), so zod never reaches the client bundle.

## Adding a project
Add an object to `projects.ts`. It appears on `/projects`, gets its own case-study page, is added to
the sitemap, and shows up in the terminal (`projects`, `open <slug>`, `ls projects`). Set
`featured: true` to show it on the homepage.

## Adding a topic
Add an object to `topics.ts` and its slug to `topicSlugSchema` in `schema.ts`. A post belongs to a
topic when it shares one of the topic's `tags`. A topic with no post and no project is `noindex` and
left out of the sitemap.

## Still to confirm
- Exact Jsmon start month in 2025 (currently shown as "2025 – Present").
- Current MongoDB → PostgreSQL migration figures. The old 500M+ record and 10 min → 25 s numbers
  were removed; add the confirmed figures back to the Jsmon highlights in `experience.ts`.

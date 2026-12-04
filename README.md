# Siddhartha's Portfolio

Welcome to my personal portfolio and blog! This is a modern, interactive web application built to showcase my projects, professional experience, and technical writing. It features a unique, fully functional terminal interface that simulates a Unix-like filesystem.

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Content**: MDX files in git (`content/posts`), rendered with `next-mdx-remote`, `rehype-pretty-code`, and `shiki`
- **Animations**: Framer Motion

## Features

- **Interactive terminal** on the homepage: a virtual filesystem with `ls`, `cd`, `cat`, `projects`, `open <project>` and more. The boot animation runs on the first visit only and is skipped for reduced motion.
- **Writing**: MDX posts with typed, build-validated frontmatter, topic hubs, series navigation, related posts, RSS and per-post Open Graph images. Short **Notes** have their own feed.
- **Projects** with case studies and live GitHub and npm numbers, plus a live feed of open-source contributions.
- **Search** across posts, projects, topics and notes (`/search`, a build-time index, no third-party service).
- **Newsletter** through a small Buttondown route, with the sign-up source stored as a tag.
- **Structured data** (JSON-LD graph), `sitemap.xml`, `llms.txt` and a regression check (`npm run check:seo`).
- Accessible by default: skip link, labelled landmarks, reduced-motion support, Lighthouse accessibility 100.

## Getting Started

Follow these steps to run the project locally.

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) installed (v20+ recommended).

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/siddharthakatiyar/portfolio.git
   cd portfolio
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

### Running the Development Server

Start the development server using npm:

```bash
npm run dev
```

The server will start on port `8080` (as defined in `package.json`).
Open [http://localhost:8080](http://localhost:8080) in your browser to see the result.

## Project Structure

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the pieces fit together, and [docs/PUBLISHING.md](docs/PUBLISHING.md) for how to add a post, note or project.

- `src/app`: App Router pages and API routes.
- `src/content`: typed, zod-validated site content (profile, experience, projects, topics, now, uses).
- `src/components`, `src/lib`: UI, terminal, and server helpers (blog, feeds, JSON-LD, search index, integrations).
- `content/posts`, `content/notes`: MDX. The filename is the slug.
- `scripts`: post-build checks (`check:seo`, `check:links`, `check:budgets`).

## Quality checks

```bash
npm run lint && npx tsc --noEmit && npm run build
npm run check:seo && npm run check:links && npm run check:budgets
```

CI runs the same commands, then Lighthouse (`lighthouserc.json`). Performance numbers over time are in [docs/baseline-2026-12.md](docs/baseline-2026-12.md).

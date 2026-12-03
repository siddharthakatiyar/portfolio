# Siddhartha's Portfolio

Welcome to my personal portfolio and blog! This is a modern, interactive web application built to showcase my projects, professional experience, and technical writing. It features a unique, fully functional terminal interface that simulates a Unix-like filesystem.

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Content**: MDX files in git (`content/posts`), rendered with `next-mdx-remote`, `rehype-pretty-code`, and `shiki`
- **Animations**: Framer Motion

## Features

- 🖥️ **Interactive Terminal**: An interactive command-line interface that can navigate a virtual filesystem, read files, change themes, and run commands like `ls`, `cd`, `cat`, and `blog`.
- 📝 **Markdown Blog**: Full-featured blog with support for MDX, syntax highlighting, reading time, related posts, and copy-to-clipboard functionality.
- 🎨 **Theming**: Dark/Light mode support with a custom sound engine (which remembers your preferences).
- 🚀 **Performance**: Optimized for speed with Next.js Turbopack and Vercel Analytics.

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

- `src/app`: Next.js App Router pages and API routes.
- `src/components`: React components (UI, Terminal, Header, etc.).
- `src/lib`: Utilities, Terminal data filesystem config, and sound engine.
- `content/posts`: MDX blog posts. The filename is the slug, so `content/posts/my-post.mdx` is served at `/blog/my-post`.

## Usage

- **Navigating the Terminal:** Try running `help` to see the available commands. You can type `ls` to list directories, `cd projects` to navigate, and `cat jsmon.md` to read text files.
- **Toggle Sound:** You can enable or disable the retro terminal typing sounds using the volume icon in the terminal window's top right header.
- **Publishing:** Add or edit an `.mdx` file in `content/posts` and open a pull request. Frontmatter supports `status` values `published`, `draft`, and `archived`.

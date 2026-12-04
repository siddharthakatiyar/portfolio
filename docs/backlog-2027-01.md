# January 2027 backlog

Carried over from the December plan and from what Phase 4 turned up.

## Content (needs the author)
- Corrected migration figures and the Jsmon start month (still pending from Phase 2).
- Résumé PDF at `content/resume.pdf`, then drop `profile.resumeUrl` if the Drive copy is no longer needed.
- First entries for `/now`, `/uses` and `/notes`; the sections are built and hidden until then.
- Review the ContextOS and ThrottleX case-study text in `src/content/projects.ts`.
- Cover credits for the existing posts (`coverCredit`).

## Engineering
- Find out why headless Chrome reports `NO_LCP` for `/` (it does on `main` too) and confirm real-user LCP in Speed Insights.
- Full-content RSS (`content:encoded`) by rendering MDX to HTML at build time.
- Build-time table of contents (it is computed in the browser today).
- Security headers (CSP, frame, referrer, permissions policy).
- Clear the GitHub Actions billing lock so CI runs, then make `check` a required status.
- `GITHUB_TOKEN` in Vercel so repo stats and the contributions list are not rate-limited.
- Optional: Pagefind or similar if the content outgrows the simple search index.
- Terminal: command history persistence, `grep` over posts, tab completion for project names.

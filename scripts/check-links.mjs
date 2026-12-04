import fs from "node:fs";
import path from "node:path";

/**
 * Internal link checker for the built site (no network). Every same-site href in
 * every built page must resolve to a built page, a route handler or a public file.
 */
const root = process.cwd();
const appDir = path.join(root, ".next/server/app");

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

if (!fs.existsSync(appDir)) {
  console.error("Missing .next build. Run npm run build first.");
  process.exit(1);
}

const files = walk(appDir);
const pages = new Set(
  files
    .filter((f) => f.endsWith(".html") && !path.basename(f).startsWith("_"))
    .map((f) => "/" + path.relative(appDir, f).split(path.sep).join("/").replace(/(^|\/)index\.html$/, "").replace(/\.html$/, ""))
);
pages.add("/");

// Route handlers and dynamic routes that are not prerendered HTML.
const handlers = new Set(
  files
    .filter((f) => f.endsWith(".body"))
    .map((f) => "/" + path.relative(appDir, f).split(path.sep).join("/").replace(/\.body$/, ""))
);
for (const route of ["/resume.pdf", "/api"]) handlers.add(route);

const publicDir = path.join(root, "public");
const failures = [];
let checked = 0;

for (const file of files.filter((f) => f.endsWith(".html") && !path.basename(f).startsWith("_"))) {
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(appDir, file);
  for (const [, href] of html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)) {
    if (!href.startsWith("/") || href.startsWith("//")) continue;
    const target = href.split("#")[0].split("?")[0].replace(/\/+$/, "") || "/";
    checked++;
    if (pages.has(target) || handlers.has(target) || [...handlers].some((h) => h === "/api" && target.startsWith("/api/"))) continue;
    if (fs.existsSync(path.join(publicDir, target))) continue;
    failures.push(`${rel}: ${href}`);
  }
}

if (failures.length > 0) {
  console.error(`check:links failed (${failures.length})`);
  for (const line of [...new Set(failures)]) console.error(`- ${line}`);
  process.exit(1);
}
console.log(`check:links passed (${checked} internal links, ${pages.size} pages)`);

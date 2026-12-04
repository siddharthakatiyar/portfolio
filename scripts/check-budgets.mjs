import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

/**
 * JavaScript budgets: gzip size of every script a built page references.
 * Baseline (3 Dec 2026): home 284 KB, post 281 KB, other pages 235 KB.
 */
const root = process.cwd();
const appDir = path.join(root, ".next/server/app");
const budgets = [
  { page: "index.html", kb: 255 },
  { page: "blog.html", kb: 245 },
  { page: "about.html", kb: 245 },
  { page: "projects.html", kb: 235 },
  { match: /^blog\/.+\.html$/, kb: 265 },
];

function scriptsOf(html) {
  return new Set([...html.matchAll(/<script[^>]+src="(\/_next\/[^"]+)"/g)].map((m) => m[1]));
}

function gzipKb(urls) {
  let bytes = 0;
  for (const url of urls) {
    const file = path.join(root, ".next", url.slice("/_next/".length).split("?")[0]);
    if (fs.existsSync(file)) bytes += zlib.gzipSync(fs.readFileSync(file)).length;
  }
  return bytes / 1024;
}

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (full.endsWith(".html")) acc.push(full);
  }
  return acc;
}

if (!fs.existsSync(appDir)) {
  console.error("Missing .next build. Run npm run build first.");
  process.exit(1);
}

const failures = [];
for (const file of walk(appDir)) {
  const rel = path.relative(appDir, file).split(path.sep).join("/");
  const budget = budgets.find((b) => (b.page ? b.page === rel : b.match.test(rel)));
  if (!budget) continue;
  const kb = gzipKb(scriptsOf(fs.readFileSync(file, "utf8")));
  const line = `${rel.padEnd(52)} ${kb.toFixed(0).padStart(4)} KB / ${budget.kb} KB`;
  if (kb > budget.kb) failures.push(line);
  else console.log(`ok   ${line}`);
}

if (failures.length > 0) {
  console.error("check:budgets failed");
  for (const line of failures) console.error(`over ${line}`);
  process.exit(1);
}
console.log("check:budgets passed");

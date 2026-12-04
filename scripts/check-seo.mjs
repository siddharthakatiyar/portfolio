import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const appDir = path.join(root, ".next/server/app");
const postsDir = path.join(root, "content/posts");
const host = "www.siddhartha.work";
const origin = `https://${host}`;
const hero =
  "Backend systems, and the infrastructure AI agents run on.";

const failures = [];

function fail(message) {
  failures.push(message);
}

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function decode(value) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

function attr(tag, name) {
  const match = tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`, "i"));
  return match ? decode(match[1]) : "";
}

function metaValues(html, key) {
  const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
  const values = [];
  for (const tag of tags) {
    const property = attr(tag, "property");
    const name = attr(tag, "name");
    if (property !== key && name !== key) continue;
    const content = attr(tag, "content");
    if (content) values.push(content);
  }
  return values;
}

function canonicals(html) {
  const tags = html.match(/<link\b[^>]*>/gi) ?? [];
  return tags.filter((tag) => attr(tag, "rel") === "canonical").map((tag) => attr(tag, "href"));
}

function assertWww(url, label) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    fail(`${label} is not an absolute URL: ${url}`);
    return;
  }
  if (parsed.protocol !== "https:" || parsed.hostname !== host) {
    fail(`${label} is not on ${origin}: ${url}`);
  }
}

function readFrontmatter(file) {
  const text = fs.readFileSync(file, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const block = match?.[1] ?? "";
  const status = block.match(/^status:\s*['"]?([A-Za-z]+)['"]?/m)?.[1] ?? "published";
  const slug = path.basename(file).replace(/\.mdx?$/, "");
  return { slug, status };
}

if (!fs.existsSync(appDir)) {
  console.error(`Missing ${appDir}. Run npm run build first.`);
  process.exit(1);
}

const htmlFiles = walk(appDir).filter((file) => {
  if (!file.endsWith(".html")) return false;
  const base = path.basename(file);
  return !base.startsWith("_");
});

if (htmlFiles.length === 0) {
  fail("No built HTML pages under .next/server/app");
}

const pageReport = [];

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  const rel = path.relative(appDir, file);
  const title = decode((html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "").trim());
  const canonical = canonicals(html);
  const ogUrl = metaValues(html, "og:url");
  const ogImage = metaValues(html, "og:image");
  const twitterImage = metaValues(html, "twitter:image");

  if (!title) fail(`${rel} has no <title>`);
  const nameCount = title.split("Siddhartha Katiyar").length - 1;
  if (nameCount > 1) fail(`${rel} title repeats the author name: ${title}`);

  if (canonical.length !== 1) {
    fail(`${rel} has ${canonical.length} canonical links`);
  } else {
    assertWww(canonical[0], `${rel} canonical`);
  }

  if (ogUrl.length !== 1) fail(`${rel} has ${ogUrl.length} og:url tags (expected 1)`);
  for (const url of ogUrl) assertWww(url, `${rel} og:url`);
  const noindex = /<meta[^>]+name="robots"[^>]+noindex/i.test(html);
  if (!noindex && ogImage.length !== 1) fail(`${rel} has ${ogImage.length} og:image tags (expected 1)`);
  for (const url of ogImage) assertWww(url, `${rel} og:image`);
  if (!noindex && twitterImage.length !== 1) fail(`${rel} has ${twitterImage.length} twitter:image tags (expected 1)`);
  for (const url of twitterImage) assertWww(url, `${rel} twitter:image`);
  if (metaValues(html, "description").filter(Boolean).length !== 1) {
    fail(`${rel} needs exactly one non-empty meta description`);
  }

  pageReport.push({
    rel,
    title,
    canonical: canonical[0] ?? "",
    ogUrl: ogUrl[0] ?? "",
    ogImage: ogImage[0] ?? "",
    twitterImage: twitterImage[0] ?? "",
  });
}

const home = htmlFiles.find((file) => path.basename(file) === "index.html" && !file.includes(`${path.sep}blog${path.sep}`));
if (!home) {
  fail("Homepage HTML (index.html) was not found");
} else {
  const html = fs.readFileSync(home, "utf8");
  const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((match) =>
    decode(match[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim())
  );
  if (h1s.length !== 1) fail(`Homepage has ${h1s.length} <h1> elements`);
  if (h1s[0] !== hero) fail(`Homepage <h1> is ${JSON.stringify(h1s[0] ?? "")}`);
  if (html.includes("z-[100]") || html.includes("fixed inset-0 z-[100]")) {
    fail("Homepage HTML still contains the boot overlay");
  }
}

const posts = fs.existsSync(postsDir)
  ? fs.readdirSync(postsDir)
      .filter((name) => !name.startsWith(".") && /\.mdx?$/.test(name))
      .map((name) => readFrontmatter(path.join(postsDir, name)))
  : [];

const sitemapPath = path.join(appDir, "sitemap.xml.body");
const robotsPath = path.join(appDir, "robots.txt.body");

if (!fs.existsSync(sitemapPath)) fail(`Missing ${sitemapPath}`);
if (!fs.existsSync(robotsPath)) fail(`Missing ${robotsPath}`);

if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1].trim()));
  if (locs.length === 0) fail("Sitemap has no <loc> entries");
  for (const loc of locs) {
    if (!loc.startsWith(`${origin}/`)) fail(`Sitemap loc is not on the www host: ${loc}`);
    if (/<(priority|changefreq)>/i.test(xml)) {
      fail("Sitemap still includes priority or changefreq");
      break;
    }
  }
  for (const post of posts) {
    const loc = `${origin}/blog/${post.slug}`;
    const listed = locs.includes(loc);
    if (post.status === "published" && !listed) fail(`Published post missing from sitemap: ${post.slug}`);
    if ((post.status === "archived" || post.status === "draft") && listed) {
      fail(`${post.status} post is in the sitemap: ${post.slug}`);
    }
  }
}

const rssPath = path.join(appDir, "rss.xml.body");
if (!fs.existsSync(rssPath)) {
  fail(`Missing ${rssPath}`);
} else {
  const xml = fs.readFileSync(rssPath, "utf8");
  // Well-formedness: no bare ampersands, no stray "<" inside text, balanced item tags.
  const withoutCdata = xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "");
  if (/&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);)/i.test(withoutCdata)) {
    fail("rss.xml contains an unescaped ampersand");
  }
  const opens = (xml.match(/<item>/g) ?? []).length;
  const closes = (xml.match(/<\/item>/g) ?? []).length;
  if (opens !== closes) fail(`rss.xml has unbalanced <item> tags (${opens}/${closes})`);
  for (const title of [...xml.matchAll(/<title>([\s\S]*?)<\/title>/g)].map((m) => m[1])) {
    if (!title.startsWith("<![CDATA[") && /[<>]/.test(title)) fail(`rss.xml title has unescaped markup: ${title}`);
  }
  if (!new RegExp(`<atom:link[^>]+href="${origin}/rss.xml"[^>]+rel="self"`).test(xml)) {
    fail("rss.xml has no atom:link rel=self pointing at the www feed URL");
  }
  const links = [...xml.matchAll(/<link>([^<]+)<\/link>/g)].map((match) => decode(match[1].trim()));
  for (const post of posts) {
    const loc = `${origin}/blog/${post.slug}`;
    const listed = links.includes(loc);
    if (post.status === "published" && !listed) fail(`Published post missing from rss.xml: ${post.slug}`);
    if ((post.status === "archived" || post.status === "draft") && listed) {
      fail(`${post.status} post is in rss.xml: ${post.slug}`);
    }
  }
}

if (fs.existsSync(robotsPath)) {
  const text = fs.readFileSync(robotsPath, "utf8");
  const line = text.split(/\r?\n/).find((entry) => /^sitemap:/i.test(entry.trim()));
  if (!line) fail("robots.txt has no Sitemap line");
  else {
    const value = line.replace(/^sitemap:\s*/i, "").trim();
    if (!value.startsWith(`${origin}/`)) fail(`robots.txt sitemap is not on the www host: ${value}`);
  }
  if (!/disallow:\s*\/api\//i.test(text)) fail("robots.txt does not disallow /api/");
}

// ── llms.txt ───────────────────────────────────────────────────────
const llmsPath = path.join(appDir, "llms.txt.body");
if (!fs.existsSync(llmsPath)) {
  fail(`Missing ${llmsPath}`);
} else {
  const text = fs.readFileSync(llmsPath, "utf8");
  if (!text.startsWith("# ")) fail("llms.txt must start with an H1 title");
  for (const url of text.match(/\((https?:\/\/[^)]+)\)/g) ?? []) {
    const href = url.slice(1, -1);
    if (href.includes("siddhartha") && !href.startsWith(`${origin}/`) && !href.includes("github.com")) {
      fail(`llms.txt links off the www host: ${href}`);
    }
  }
  for (const post of posts) {
    const listed = text.includes(`${origin}/blog/${post.slug})`);
    if (post.status === "published" && !listed) fail(`Published post missing from llms.txt: ${post.slug}`);
    if (post.status !== "published" && listed) fail(`${post.status} post is in llms.txt: ${post.slug}`);
  }
}

// ── Structured data ────────────────────────────────────────────────
function jsonLdNodes(html, rel) {
  const blocks = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  const nodes = [];
  for (const block of blocks) {
    let data;
    try {
      data = JSON.parse(block[1]);
    } catch {
      fail(`${rel} has JSON-LD that is not valid JSON`);
      continue;
    }
    for (const item of Array.isArray(data) ? data : [data]) {
      if (item && Array.isArray(item["@graph"])) nodes.push(...item["@graph"]);
      else if (item) nodes.push(item);
    }
  }
  return nodes;
}

function nodeTypes(nodes) {
  return nodes.flatMap((node) => (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]));
}

const expectedTypes = {
  "index.html": ["WebSite", "Person"],
  "about.html": ["ProfilePage", "Person", "BreadcrumbList"],
  "projects.html": ["CollectionPage", "BreadcrumbList"],
  "topics.html": ["CollectionPage", "BreadcrumbList"],
};
for (const file of htmlFiles) {
  const rel = path.relative(appDir, file);
  const html = fs.readFileSync(file, "utf8");
  const nodes = jsonLdNodes(html, rel);
  const types = nodeTypes(nodes);
  const wanted = expectedTypes[rel] ?? [];
  if (rel.startsWith(`projects${path.sep}`)) wanted.push("SoftwareSourceCode", "BreadcrumbList");
  if (rel.startsWith(`topics${path.sep}`)) wanted.push("CollectionPage", "BreadcrumbList");
  if (rel.startsWith(`blog${path.sep}`)) wanted.push("BlogPosting", "BreadcrumbList");
  for (const type of wanted) {
    if (!types.includes(type)) fail(`${rel} is missing JSON-LD type ${type}`);
  }
  for (const type of new Set(types)) {
    // One Person and one BlogPosting per page: duplicates confuse rich-result parsers.
    if (["Person", "BlogPosting", "SoftwareSourceCode"].includes(type) && types.filter((x) => x === type).length > 1) {
      fail(`${rel} has more than one JSON-LD ${type}`);
    }
  }
  for (const node of nodes) {
    for (const key of ["url", "@id"]) {
      const value = node[key];
      if (typeof value === "string" && /^https?:\/\//.test(value) && value !== origin && !value.startsWith(`${origin}/`)) {
        fail(`${rel} JSON-LD ${node["@type"]} ${key} is not on the www host: ${value}`);
      }
    }
  }
}

// ── Hub pages in the sitemap ───────────────────────────────────────
if (fs.existsSync(sitemapPath)) {
  const xml = fs.readFileSync(sitemapPath, "utf8");
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decode(match[1].trim()));
  for (const required of ["/projects", "/topics", "/about", "/blog"]) {
    if (!locs.includes(`${origin}${required}`)) fail(`Sitemap is missing ${required}`);
  }
  for (const loc of locs) {
    const rel = loc.slice(origin.length + 1);
    if (!rel || rel.startsWith("blog/")) continue;
    const built = htmlFiles.some((file) => path.relative(appDir, file) === `${rel}.html`);
    if (!built) fail(`Sitemap lists a page that was not built: ${loc}`);
    const html = built ? fs.readFileSync(path.join(appDir, `${rel}.html`), "utf8") : "";
    if (/<meta[^>]+name="robots"[^>]+noindex/i.test(html)) fail(`Sitemap lists a noindex page: ${loc}`);
  }
}

if (failures.length > 0) {
  console.error(`check:seo failed (${failures.length})`);
  for (const message of failures) console.error(`- ${message}`);
  process.exit(1);
}

console.log(`check:seo passed (${pageReport.length} pages)`);
for (const page of pageReport) {
  console.log(`- ${page.rel}`);
  console.log(`  title: ${page.title}`);
  console.log(`  canonical: ${page.canonical}`);
  console.log(`  og:url: ${page.ogUrl}`);
  console.log(`  og:image: ${page.ogImage}`);
  if (page.twitterImage) console.log(`  twitter:image: ${page.twitterImage}`);
}

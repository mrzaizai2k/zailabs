#!/usr/bin/env node
/**
 * Asserts the prerendered HTML is production-ready. Run after `npm run build`:
 *   npm run check:build
 *
 * Reads every URL from build/client/sitemap.xml (generated from the route table),
 * then checks each page's HTML — what crawlers and link previews actually see.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const CLIENT = join(import.meta.dirname, "..", "build", "client");
const failures = [];
const fail = (page, msg) => failures.push(`${page}: ${msg}`);

const sitemap = readFileSync(join(CLIENT, "sitemap.xml"), "utf8");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (urls.length === 0) fail("sitemap.xml", "no <loc> entries");

const count = (html, re) => (html.match(re) ?? []).length;
const attr = (html, re) => html.match(re)?.[1];

for (const url of urls) {
  const path = new URL(url).pathname;
  const file = join(CLIENT, path === "/" ? "" : path, "index.html");
  if (!existsSync(file)) {
    fail(path, `missing ${file}`);
    continue;
  }
  const html = readFileSync(file, "utf8");

  const title = attr(html, /<title>([^<]*)<\/title>/);
  if (!title) fail(path, "missing <title>");
  else if (title.length > 65) fail(path, `title is ${title.length} chars (max 65)`);

  const desc = attr(html, /<meta name="description" content="([^"]*)"/);
  if (!desc) fail(path, "missing meta description");
  else if (desc.length > 160) fail(path, `description is ${desc.length} chars (max 160)`);

  const canonical = attr(html, /<link rel="canonical" href="([^"]+)"/);
  if (canonical !== url) fail(path, `canonical ${canonical} !== sitemap URL ${url}`);

  const h1 = count(html, /<h1[\s>]/g);
  if (h1 !== 1) fail(path, `${h1} <h1> elements (want exactly 1)`);

  if (!/<html[^>]* lang="(vi|en)"/.test(html)) fail(path, "missing <html lang>");
  if (/name="robots" content="noindex/.test(html)) fail(path, "indexable page is marked noindex");

  // Desktop + mobile nav must both mark this page as current in the static HTML.
  const current = [...html.matchAll(/<a[^>]*aria-current="page"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  const navPages = ["/", "/dich-vu", "/web-mau", "/bang-gia", "/ve-zai", "/hoi-dap", "/en", "/en/services", "/en/templates", "/en/pricing", "/en/about", "/en/faq"];
  if (navPages.includes(path) && (current.length !== 2 || current.some((href) => href !== path))) {
    fail(path, `nav aria-current links ${JSON.stringify(current)} (want 2 × "${path}")`);
  }

  if (!html.includes("window.__reactRouterContext")) fail(path, "missing hydration script");
}

// 404 page: exists, not indexable, no canonical.
const notFound = join(CLIENT, "404", "index.html");
if (!existsSync(notFound)) fail("/404", "missing 404/index.html");
else {
  const html = readFileSync(notFound, "utf8");
  if (!/name="robots" content="noindex/.test(html)) fail("/404", "not marked noindex");
  if (/rel="canonical"/.test(html)) fail("/404", "should not have a canonical URL");
}

const robots = readFileSync(join(CLIENT, "robots.txt"), "utf8");
if (!/^Sitemap: https?:\/\/.+\/sitemap\.xml$/m.test(robots)) fail("robots.txt", "missing Sitemap line");

if (failures.length) {
  console.error(`✗ build check failed (${failures.length}):\n  ` + failures.join("\n  "));
  process.exit(1);
}
console.log(`✓ build check passed: ${urls.length} pages + 404, sitemap, robots.txt`);

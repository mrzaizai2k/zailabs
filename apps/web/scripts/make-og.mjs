#!/usr/bin/env node
/**
 * Renders public/og.png (1200×630): the card Zalo/Facebook show when a zailabs.studio link is shared.
 * Run by hand after changing the wording; same Playwright setup as scripts/shoot-demos.mjs:
 *
 *   docker run --rm -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.49.1-noble \
 *     sh -c "npm i --no-save --no-audit --no-fund playwright@1.49.1 && node scripts/make-og.mjs"
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const WEB = join(import.meta.dirname, "..");
// Fonts inlined as data URLs: a page made with setContent can't load file:// fonts.
const fontUrl = (subset, w) =>
  `data:font/woff2;base64,${readFileSync(
    join(WEB, "app/assets/fonts", `be-vietnam-pro-${subset}-${w}-normal.woff2`),
  ).toString("base64")}`;
const font = (w) => fontUrl("vietnamese", w);
const fontLatin = (w) => fontUrl("latin", w);

const faces = [600, 800, 900]
  .map(
    (w) => `
@font-face { font-family: BVP; font-weight: ${w}; src: url("${fontLatin(w)}"); }
@font-face { font-family: BVP; font-weight: ${w}; src: url("${font(w)}");
  unicode-range: U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0,
    U+0300-0301, U+0303-0304, U+0308-0309, U+0323, U+0329, U+1EA0-1EF9, U+20AB; }`,
  )
  .join("");

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${faces}
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; font-family: BVP, sans-serif; color: #fff;
  background-color: #0e0e10;
  background-image: linear-gradient(#1c1c21 1px, transparent 1px), linear-gradient(90deg, #1c1c21 1px, transparent 1px);
  background-size: 40px 40px; padding: 64px 72px; display: flex; flex-direction: column; }
.logo { font-weight: 900; font-size: 44px; letter-spacing: -0.02em; }
.logo i { font-style: normal; background: #c6f432; color: #0e0e10; border-radius: 10px; padding: 0 7px; margin: 0 2px; }
h1 { margin-top: auto; font-weight: 900; font-size: 76px; line-height: 1.08; text-transform: uppercase; letter-spacing: -0.01em; }
h1 span { background: linear-gradient(transparent 12%, #c6f432 12%, #c6f432 92%, transparent 92%); color: #0e0e10; padding: 0 10px; border-radius: 8px; }
.sub { margin-top: 28px; display: flex; gap: 14px; font-weight: 600; font-size: 26px; color: #b9bcc4; }
.sub b { color: #fff; font-weight: 800; }
.url { position: absolute; right: 72px; top: 76px; font-weight: 800; font-size: 26px; color: #c6f432; }
</style></head><body>
<div class="logo">z<i>ai</i>labs</div>
<div class="url">zailabs.studio</div>
<h1>Website cho tiệm nhỏ,<br><span>làm nhanh, giá nhỏ</span></h1>
<p class="sub"><b>Từ 499.000đ</b> · Xem bản nháp miễn phí · Không ràng buộc</p>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
const out = join(WEB, "public", "og.png");
await page.screenshot({ path: out, type: "png" });
await browser.close();
console.log(`✓ ${out}`);

#!/usr/bin/env node
/**
 * Makes the preview images for the "Web ZaiLabs đã làm" cards (public/demos/*.webp):
 * a real screenshot of each site in a browser window, with the phone view in front.
 *
 * Run by hand, not part of the build. Needs Playwright + Chromium. Easiest is the
 * official image (no install on the host); from apps/web:
 *
 *   docker run --rm --network host -v "$PWD":/work -w /work \
 *     mcr.microsoft.com/playwright:v1.49.1-noble \
 *     sh -c "npm i --no-save --no-audit --no-fund playwright@1.49.1 && node scripts/shoot-demos.mjs"
 *
 * Sunny is shot from the local stack (scripts/v1-up.sh --local), so start that first.
 * Pass names to shoot only some: node scripts/shoot-demos.mjs sunny-homestay
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright";

const OUT_DIR = join(import.meta.dirname, "..", "public", "demos");

const DEMOS = [
  {
    name: "sunny-homestay",
    url: "http://sunny-homestay.zailabs.localhost:8088/",
    shownUrl: "sunny-homestay.zailabs.studio",
  },
  {
    name: "nhacocay",
    url: "http://nhacocay.zailabs.localhost:8088/",
    shownUrl: "nhacocay.zailabs.studio",
  },
  { name: "mrzaizai2k", url: "https://mrzaizai2k.com/", shownUrl: "mrzaizai2k.com" },
];

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
/** Time for preloaders and reveal-on-scroll animations to finish. */
const SETTLE_MS = 7000;

async function shoot(browser, url, viewport, deviceScaleFactor, isMobile) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor, isMobile, hasTouch: isMobile });
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: "networkidle", timeout: 60_000 });
  await page.waitForTimeout(SETTLE_MS);
  const png = await page.screenshot({ type: "png" });
  await ctx.close();
  return png.toString("base64");
}

/** Draws browser window + phone on a 1280×800 canvas in the page and returns WebP bytes. */
async function compose(browser, desktopB64, phoneB64, shownUrl) {
  const page = await browser.newPage();
  const dataUrl = await page.evaluate(
    async ({ desktopB64, phoneB64, shownUrl }) => {
      const load = (b64) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.src = `data:image/png;base64,${b64}`;
        });
      const [desk, phone] = await Promise.all([load(desktopB64), load(phoneB64)]);

      const W = 1280, H = 800;
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      const g = c.getContext("2d");

      // site background: paper + faint grid
      g.fillStyle = "#f2f5f8";
      g.fillRect(0, 0, W, H);
      g.strokeStyle = "#e4e9ef";
      g.lineWidth = 1;
      for (let x = 0; x <= W; x += 40) {
        g.beginPath();
        g.moveTo(x + 0.5, 0);
        g.lineTo(x + 0.5, H);
        g.stroke();
      }
      for (let y = 0; y <= H; y += 40) {
        g.beginPath();
        g.moveTo(0, y + 0.5);
        g.lineTo(W, y + 0.5);
        g.stroke();
      }

      // browser window
      const bx = 56, bw = 1000, bar = 40;
      const bh = bar + Math.round((bw * desk.height) / desk.width);
      const by = Math.round((H - bh) / 2) - 14;
      g.save();
      g.shadowColor = "rgba(14,14,16,0.22)";
      g.shadowBlur = 40;
      g.shadowOffsetY = 18;
      g.fillStyle = "#fff";
      g.beginPath();
      g.roundRect(bx, by, bw, bh, 14);
      g.fill();
      g.restore();
      g.save();
      g.beginPath();
      g.roundRect(bx, by, bw, bh, 14);
      g.clip();
      g.fillStyle = "#eef1f5";
      g.fillRect(bx, by, bw, bar);
      ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
        g.fillStyle = col;
        g.beginPath();
        g.arc(bx + 22 + i * 18, by + bar / 2, 6, 0, Math.PI * 2);
        g.fill();
      });
      g.fillStyle = "#fff";
      g.beginPath();
      g.roundRect(bx + 100, by + 8, 420, bar - 16, 12);
      g.fill();
      g.fillStyle = "#5e6e84";
      g.font = "600 14px system-ui, sans-serif";
      g.textBaseline = "middle";
      g.fillText(shownUrl, bx + 116, by + bar / 2 + 1);
      g.drawImage(desk, bx, by + bar, bw, bh - bar);
      g.restore();

      // phone in front, bottom-right
      const pad = 10, pw = 232;
      const ph = Math.round((pw * phone.height) / phone.width);
      const fw = pw + pad * 2, fh = ph + pad * 2;
      const fx = W - 56 - fw, fy = H - 40 - fh;
      g.save();
      g.shadowColor = "rgba(14,14,16,0.35)";
      g.shadowBlur = 36;
      g.shadowOffsetY = 16;
      g.fillStyle = "#0e0e10";
      g.beginPath();
      g.roundRect(fx, fy, fw, fh, 38);
      g.fill();
      g.restore();
      g.save();
      g.beginPath();
      g.roundRect(fx + pad, fy + pad, pw, ph, 28);
      g.clip();
      g.drawImage(phone, fx + pad, fy + pad, pw, ph);
      g.restore();

      return c.toDataURL("image/webp", 0.86);
    },
    { desktopB64, phoneB64, shownUrl },
  );
  await page.close();
  return Buffer.from(dataUrl.split(",")[1], "base64");
}

const only = process.argv.slice(2);
const browser = await chromium.launch();
try {
  for (const demo of DEMOS.filter((d) => !only.length || only.includes(d.name))) {
    const desktop = await shoot(browser, demo.url, DESKTOP, 1, false);
    const phone = await shoot(browser, demo.url, PHONE, 2, true);
    const webp = await compose(browser, desktop, phone, demo.shownUrl);
    const out = join(OUT_DIR, `${demo.name}.webp`);
    writeFileSync(out, webp);
    console.log(`✓ ${out} (${Math.round(webp.length / 1024)} KB)`);
  }
} finally {
  await browser.close();
}

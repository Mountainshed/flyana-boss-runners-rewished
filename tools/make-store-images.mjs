// Makes the extension icons and the Chrome Web Store screenshot from the
// runner art, then turns them into PNGs with headless Chrome (or Edge).
//
//   node tools/make-store-images.mjs            screenshot only
//   node tools/make-store-images.mjs --icons    also redraw the icons
//
// The icons shipped since the butterfly redesign are hand-made art (kept in
// store/art/), so they're only redrawn when --icons is passed.
//
// Writes:
//   extension/icons/icon-16.png, -32, -48, -128   toolbar and store icons
//   store/screenshot-1280x800.png                   store listing screenshot
// The SVG/HTML sources go in store/src/ so they can be edited and re-run.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SPRITES = join(root, "extension", "packs", "flyana-boss", "sprites");
const ICONS = join(root, "extension", "icons");
const STORE = join(root, "store");
const SRC = join(STORE, "src");
for (const d of [ICONS, STORE, SRC]) mkdirSync(d, { recursive: true });

const BROWSERS = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
].filter(Boolean);
const browser = BROWSERS.find((p) => existsSync(p));
if (!browser) throw new Error("No Chrome or Edge found. Set CHROME to its path.");

// One frame of a sprite sheet, as an SVG group placed at (x, y) and scaled.
function frame(sheetFile, i, x, y, scale) {
  const lines = readFileSync(join(SPRITES, sheetFile), "utf8").split("\n").map((l) => l.trim());
  const cells = lines.filter((l) => l.startsWith("<g transform="));
  return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-48 * i} 0)">${cells[i]}</g>`;
}

function render(htmlFile, pngFile, w, h) {
  execFileSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--default-background-color=00000000", `--window-size=${w},${h}`,
    `--screenshot=${pngFile}`, pathToFileURL(htmlFile).href,
  ], { stdio: "ignore", timeout: 60000 });
}

const page = (body, w, h, bg = "transparent") =>
  `<!DOCTYPE html><html><head><meta charset="utf-8"><style>html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:${bg}}</style></head><body>${body}</body></html>`;

// ---------- icons ----------
// 128 px: a rounded tile in the runners' colors with Bobbi and Folayan
// mid-stride. Small sizes show one runner only, so they stay readable.
function iconSvg(size) {
  const two = size >= 48;
  const pad = size === 128 ? 8 : size >= 48 ? 3 : 1;
  const tile = size - pad * 2;
  const r = tile * 0.22;
  const k = two ? tile / 48 * 0.92 : tile / 48 * 1.18;
  const art = two
    ? frame("lowpoly-halter-run.svg", 5, pad + tile * 0.30, pad + tile * 0.02, k) +
      frame("lowpoly-patchwork-run.svg", 2, pad - tile * 0.06, pad + tile * 0.05, k)
    : frame("lowpoly-patchwork-run.svg", 2, pad - tile * 0.12, pad - tile * 0.10, k);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#0ea5b7"/></linearGradient>
    <clipPath id="clip"><rect x="${pad}" y="${pad}" width="${tile}" height="${tile}" rx="${r}"/></clipPath>
  </defs>
  <rect x="${pad}" y="${pad}" width="${tile}" height="${tile}" rx="${r}" fill="url(#bg)"/>
  <g clip-path="url(#clip)">${art}</g>
</svg>`;
}

if (process.argv.includes("--icons")) for (const size of [16, 32, 48, 128]) {
  const svgFile = join(SRC, `icon-${size}.svg`);
  writeFileSync(svgFile, iconSvg(size));
  const htmlFile = join(SRC, `icon-${size}.html`);
  writeFileSync(htmlFile, page(`<img src="icon-${size}.svg" width="${size}" height="${size}" style="display:block">`, size, size));
  render(htmlFile, join(ICONS, `icon-${size}.png`), size, size);
}

// ---------- store screenshot (1280 x 800) ----------
// A plain mock results page (no real Google branding) with Bobbi and Folayan
// frozen mid-run, enlarged so they're easy to see in the store.
const K = 4.2; // runners drawn 4.2x their real size
const runners =
  frame("lowpoly-patchwork-run.svg", 0, 470, 2, (30 / 48) * K) +
  frame("lowpoly-halter-run.svg", 5, 470 + 36 * K, 2, (30 / 48) * K);
const shot = page(`
<div style="font:16px/1.4 system-ui,Segoe UI,sans-serif;color:#e8eaed;background:#202124;width:1280px;height:800px;position:relative">
  <div style="padding:34px 60px 0;display:flex;align-items:center;gap:24px">
    <div style="font-size:30px;font-weight:600;color:#e8eaed;letter-spacing:.5px">Search</div>
    <div style="width:640px;height:52px;border-radius:26px;background:#303134;display:flex;align-items:center;padding:0 26px;font-size:20px">flyana boss</div>
  </div>
  <div style="display:flex;gap:30px;padding:22px 60px 14px 196px;font-size:16px;color:#9aa0a6">
    <span>AI Mode</span><span style="color:#e8eaed;border-bottom:3px solid #e8eaed;padding-bottom:8px">All</span><span>Images</span><span>Videos</span><span>News</span><span>Shopping</span>
  </div>
  <svg width="1280" height="${Math.round(30 * K) + 8}" style="display:block;filter:drop-shadow(0 0 1.4px rgba(255,255,255,.6))">${runners}</svg>
  <div style="padding:20px 196px">
    <div style="font-size:36px">Flyana Boss</div>
    <div style="color:#9aa0a6;font-size:17px">Hip hop duo</div>
    <div style="margin-top:28px;display:flex;gap:18px">
      ${[0, 1, 2].map(() => `<div style="width:250px;height:150px;border-radius:14px;background:#2b2c30"></div>`).join("")}
    </div>
  </div>
  <div style="position:absolute;left:0;right:0;bottom:0;padding:28px 60px;background:linear-gradient(90deg,#7c3aed,#0ea5b7);color:#fff;display:flex;justify-content:space-between;align-items:center">
    <div style="font-size:30px;font-weight:700">Search Flyana Boss. Watch them run.</div>
    <div style="font-size:18px;opacity:.95">Bobbi &amp; Folayan · Flyana Boss Runners ReWished</div>
  </div>
</div>`, 1280, 800, "#202124");
const shotHtml = join(SRC, "screenshot.html");
writeFileSync(shotHtml, shot);
render(shotHtml, join(STORE, "screenshot-1280x800.png"), 1280, 800);

console.log("Wrote icons to", ICONS, "and the screenshot to", STORE);

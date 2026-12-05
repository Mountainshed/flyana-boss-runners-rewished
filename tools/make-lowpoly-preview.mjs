// Builds design/lowpoly-preview.html: one self-contained page (art embedded,
// no server needed) showing every runner, enlarged and at real size.
//
//   node tools/make-lowpoly-sprites.mjs && node tools/make-lowpoly-preview.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SPRITES = join(root, "extension", "packs", "flyana-boss", "sprites");
const uri = (name) => "data:image/svg+xml;base64," + readFileSync(join(SPRITES, name)).toString("base64");

const art = {
  smooth: uri("runner-glide.svg"),
  glide: uri("lowpoly-runner-glide.svg"),
  run: uri("lowpoly-runner-run.svg"),
  patchwork: uri("lowpoly-patchwork-run.svg"),
  halter: uri("lowpoly-halter-run.svg"),
};

// Actual size on Google: 30 px tall, so 48 px art is scaled by 0.625.
const S = 30 / 48;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Flyana Boss Runners ReWished: low-poly drafts</title>
<style>
  body { margin: 0; font: 15px/1.5 system-ui, sans-serif; background: #f4f4f6; color: #202124; }
  main { max-width: 900px; margin: 0 auto; padding: 24px; }
  h1 { font-size: 22px; margin: 0 0 4px; }
  h2 { font-size: 17px; margin: 30px 0 6px; }
  p { margin: 4px 0 12px; color: #444; }
  .row { display: flex; gap: 14px; flex-wrap: wrap; align-items: flex-end; }
  .card { background: #fff; border: 1px solid #dadce0; border-radius: 10px; padding: 12px 14px; }
  .card.dark { background: #202124; border-color: #3c4043; color: #e8eaed; }
  .label { font-size: 13px; color: #5f6368; margin-top: 6px; }
  .dark .label { color: #9aa0a6; }
  .big { width: 144px; height: 144px; background-size: auto 144px; background-repeat: no-repeat; }
  .cell { width: 72px; height: 72px; background-size: auto 72px; background-repeat: no-repeat; }
  .frames { display: flex; gap: 4px; flex-wrap: wrap; }
  .anim { animation-timing-function: steps(var(--n)); animation-iteration-count: infinite; animation-name: strip; }
  @keyframes strip { to { background-position: calc(-1 * var(--w) * var(--n)) 0; } }

  .serp { border-radius: 10px; overflow: hidden; border: 1px solid #dadce0; margin: 10px 0; position: relative; }
  .serp.dark { background: #202124; border-color: #3c4043; color: #e8eaed; }
  .serp.light { background: #fff; }
  .serp .tabs { display: flex; gap: 20px; padding: 14px 20px 10px; font-size: 13px; color: #9aa0a6; }
  .serp.light .tabs { color: #5f6368; }
  .serp .tabs b { color: inherit; border-bottom: 3px solid currentColor; padding-bottom: 6px; }
  .lane { position: relative; height: 32px; overflow: hidden; }
  .serp .title { padding: 4px 20px 16px; font-size: 24px; }
  .train { position: absolute; bottom: 0; left: 0; animation: cross 6s linear infinite; }
  .train > div { position: absolute; bottom: 0; background-repeat: no-repeat; }
  @keyframes cross { from { transform: translateX(900px); } to { transform: translateX(-160px); } }
  ${Object.entries(art).map(([k, v]) => `.img-${k} { background-image: url(${v}); }`).join(" ")}
  .tag { display: inline-block; font-size: 12px; padding: 1px 8px; border-radius: 10px; background: #e8f0fe; color: #1a56c4; margin-left: 6px; vertical-align: 2px; }
</style>
</head>
<body>
<main>
  <h1>Flyana Boss Runners ReWished: the art</h1>
  <p>Flat, hard-edged facets lit from the front: the house style from here on.</p>

  <h2>Bobbi and Folayan in their current look <span class="tag">Default</span></h2>
  <p>Drawn from the two reference photos: hair and outfits copied, simplified to a few facets each so they still read at 30 px tall.</p>
  ${["patchwork", "halter"].map((k) => `
  <div class="card dark" style="margin-bottom:10px">
    <div class="frames">${Array.from({ length: 8 }, (_, i) => `<div class="cell img-${k}" style="background-position:${-72 * i}px 0"></div>`).join("")}</div>
    <div class="row" style="margin-top:8px">
      <div class="big anim img-${k}" style="--n:8;--w:144px;animation-duration:${8 / 14}s"></div>
      <div class="card" style="padding:6px"><div class="big anim img-${k}" style="--n:8;--w:144px;animation-duration:${8 / 14}s;animation-delay:-0.2s"></div></div>
    </div>
    <div class="label">${k === "patchwork"
      ? "Bobbi: curly copper hair, white crop top with black panel and green collar, silver chains, patchwork skirt with ribbons, white socks, black-and-white sneakers"
      : "Folayan (YiiiNKA): long black curls with platinum front pieces, elf ears and hoops, black deep-V halter, silver chains, fur stole, black shorts, glittery gold-and-black heeled boots"}</div>
  </div>`).join("")}

  <h2>The 2023-style runner vs low-poly, enlarged</h2>
  <div class="row">
    <div class="card dark"><div class="big img-smooth" style=""></div><div class="label">2023 style (Original)</div></div>
    <div class="card dark"><div class="big img-glide" style=""></div><div class="label">Low-poly glide</div></div>
    <div class="card"><div class="big img-glide" style=""></div><div class="label">Low-poly, light page</div></div>
  </div>

  <h2>Generic low-poly run cycle</h2>
  <p>Eight frames; below them it's playing at its real speed.</p>
  <div class="card dark">
    <div class="frames">${Array.from({ length: 8 }, (_, i) => `<div class="cell img-run" style="background-position:${-72 * i}px 0"></div>`).join("")}</div>
    <div class="row" style="margin-top:8px"><div class="big anim img-run" style="--n:8;--w:144px;animation-duration:${8 / 14}s;"></div></div>
  </div>

  <h2>At real size on a results page</h2>
  ${["dark", "light"].map((mode) => `
  <div class="serp ${mode}">
    <div class="tabs"><span>AI Mode</span><b>All</b><span>Images</span><span>Videos</span><span>News</span><span>Shopping</span></div>
    ${lane("Default: Bobbi and Folayan", [
      sprite("patchwork", 48, 8, 0, 0),
      sprite("halter", 48, 8, 36, 3),
    ], mode, 1)}
    ${lane("Low-poly glide (generic)", [
      sprite("glide", 48, 1, 0, 0),
      sprite("glide", 48, 1, 36, 0),
    ], mode, 0)}
    ${lane("Low-poly run cycle (generic)", [
      sprite("run", 48, 8, 0, 0),
      sprite("run", 48, 8, 36, 3),
    ], mode, 2)}
    <div class="title">Flyana Boss</div>
  </div>`).join("")}
</main>
</body>
</html>
`;

function sprite(key, cellW, frames, left, startFrame, fps = 14) {
  const w = cellW * S, h = 30;
  const anim = frames > 1
    ? `animation:strip ${frames / fps}s steps(${frames}) infinite;animation-delay:${-startFrame / fps}s;--n:${frames};--w:${w}px;`
    : "";
  const glow = key === "patchwork" || key === "halter" ? "filter:drop-shadow(0 0 0.7px rgba(255,255,255,.6)) drop-shadow(0 0 0.7px rgba(255,255,255,.6));" : "";
  return `<div class="img-${key}" style="${glow}left:${left.toFixed(1)}px;width:${w}px;height:${h}px;background-size:${w * frames}px ${h}px;${anim}"></div>`;
}

function lane(label, sprites, mode, delay) {
  const color = mode === "dark" ? "#9aa0a6" : "#5f6368";
  return `<div style="font-size:12px;color:${color};padding:0 20px">${label}</div>
    <div class="lane"><div class="train" style="animation-delay:${-delay}s">${sprites.join("")}</div></div>`;
}

const out = join(root, "design", "lowpoly-preview.html");
writeFileSync(out, html);
console.log("Wrote", out);

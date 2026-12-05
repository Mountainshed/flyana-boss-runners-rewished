// Generates the placeholder runner art as SVG sprite sheets.
// Original drawing, styled after the 2023 Easter egg's look: dark skin,
// brown ponytail, cyan top, purple shorts, white sneakers, soft shading.
//
//   node tools/make-runner-sprites.mjs
//
// Writes into extension/packs/flyana-boss/sprites/:
//   runner-glide.svg  one frozen stride pose (how the original moved)
//   runner-run.svg    an 8-frame run cycle (optional upgrade)
// Every frame is a 48x48 cell; the figure faces left.

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "extension", "packs", "flyana-boss", "sprites");
const CELL = 48;

const C = {
  skinNear: "#8a5636",
  skinFar: "#623b22",
  hair: "url(#hair)",
  hairDark: "#3a2014",
  eye: "#24140b",
  shoeNear: "#f6f6f6",
  shoeFar: "#cfcfd4",
  sole: "#8d8d96",
  shortsNear: "#9a3f98",
  shortsFar: "#6c2a70",
};

const DEFS = `
  <defs>
    <linearGradient id="top" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7beef7"/><stop offset="1" stop-color="#1597b2"/>
    </linearGradient>
    <linearGradient id="shorts" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#c25bbb"/><stop offset="1" stop-color="#6a2878"/>
    </linearGradient>
    <linearGradient id="hair" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#7a4a2c"/><stop offset="1" stop-color="#3e2215"/>
    </linearGradient>
    <radialGradient id="face" cx="0.65" cy="0.35" r="0.75">
      <stop offset="0" stop-color="#a46a45"/><stop offset="1" stop-color="#7a4a2e"/>
    </radialGradient>
  </defs>`;

// Drawn facing right (+x forward, +y down); each frame is mirrored at the end.
const rad = (d) => (d * Math.PI) / 180;
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const dirDown = (deg) => [Math.sin(rad(deg)), Math.cos(rad(deg))]; // 0 = straight down, + = forward
const f = (n) => +n.toFixed(2);
const pt = (p) => `${f(p[0])} ${f(p[1])}`;
const line = (a, b, color, w) =>
  `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;

function leg(hip, thighDeg, kneeFlexDeg, near) {
  const thigh = dirDown(thighDeg);
  const knee = add(hip, thigh, 9.5);
  const shinDeg = thighDeg - kneeFlexDeg;
  const shin = dirDown(shinDeg);
  const ankle = add(knee, shin, 9.2);
  const foot = [Math.cos(rad(shinDeg)), -Math.sin(rad(shinDeg))]; // forward, square to the shin
  const skin = near ? C.skinNear : C.skinFar;
  return [
    line(hip, knee, skin, near ? 4.4 : 4.0),
    line(knee, ankle, skin, near ? 3.6 : 3.3),
    line(hip, add(hip, thigh, 4.6), near ? C.shortsNear : C.shortsFar, near ? 5.4 : 5.0),
    line(add(ankle, foot, -0.6), add(ankle, foot, 3.0), near ? C.shoeNear : C.shoeFar, 2.9),
    line(add(add(ankle, foot, -0.4), shin, 1.2), add(add(ankle, foot, 2.8), shin, 1.2), C.sole, 0.9),
  ].join("");
}

function arm(shoulder, upperDeg, elbowFlexDeg, near) {
  const elbow = add(shoulder, dirDown(upperDeg), 6.6);
  const hand = add(elbow, dirDown(upperDeg + elbowFlexDeg), 5.8);
  const skin = near ? C.skinNear : C.skinFar;
  return line(shoulder, elbow, skin, near ? 3.1 : 2.8) + line(elbow, hand, skin, near ? 2.8 : 2.5) +
    `<circle cx="${f(hand[0])}" cy="${f(hand[1])}" r="${near ? 1.6 : 1.4}" fill="${skin}"/>`;
}

// One pose: legs and arms as [thigh, knee] / [upper arm, elbow] angles.
function figure({ nearLeg, farLeg, nearArm, farArm, bob = 0, lean = 18, sway = 0 }) {
  const hip = [21, 25.5 + bob];
  const up = [Math.sin(rad(lean)), -Math.cos(rad(lean))];
  const side = [Math.cos(rad(lean)), Math.sin(rad(lean))];
  const shoulder = add(hip, up, 11.5);
  const head = add(add(shoulder, up, 6.4), side, 1.2);

  const waist = add(hip, up, 1.5);
  const chest = add(shoulder, up, 0.6);
  const torso = [add(waist, side, -3.5), add(waist, side, 3.4), add(chest, side, 4.1), add(chest, side, -3.9)];
  const torsoPath = `<path d="M${torso.map(pt).join(" L")} Z" fill="url(#top)" stroke="url(#top)" stroke-width="1.6" stroke-linejoin="round"/>`;
  const shorts = `<ellipse cx="${f(hip[0])}" cy="${f(hip[1] + 0.4)}" rx="4.2" ry="3.1" transform="rotate(${lean} ${f(hip[0])} ${f(hip[1])})" fill="url(#shorts)"/>`;

  // Long ponytail streaming back, thick at the tie and thinner at the tip.
  const tieAt = add(head, [-3.6, -2.6]);
  const ctrl = add(head, [-8.4, -2.6 + sway * 0.3]);
  const tail = add(head, [-11.2, 0.8 + sway]);
  const mid = add(head, [-7.6, -1.6 + sway * 0.6]);
  const ponytail =
    `<path d="M${pt(tieAt)} Q${pt(ctrl)} ${pt(tail)}" fill="none" stroke="${C.hairDark}" stroke-width="2" stroke-linecap="round"/>` +
    `<path d="M${pt(tieAt)} Q${pt(add(head, [-6.4, -3.2]))} ${pt(mid)}" fill="none" stroke="${C.hair}" stroke-width="3.2" stroke-linecap="round"/>`;
  const hairCap = `<circle cx="${f(head[0] - 0.8)}" cy="${f(head[1] - 0.6)}" r="4.9" fill="${C.hair}"/>`;
  const face = `<circle cx="${f(head[0] + 0.7)}" cy="${f(head[1] + 0.5)}" r="4.1" fill="url(#face)"/>`;
  const fringe = "";
  const eye = `<circle cx="${f(head[0] + 3)}" cy="${f(head[1])}" r="0.6" fill="${C.eye}"/>`;
  const neck = line(shoulder, add(head, up, -2.5), C.skinNear, 2.6);

  return [
    arm(add(shoulder, side, -0.6), ...farArm, false),
    leg(hip, ...farLeg, false),
    neck,
    torsoPath,
    shorts,
    leg(hip, ...nearLeg, true),
    ponytail, hairCap, face, fringe, eye,
    arm(add(shoulder, side, 0.4), ...nearArm, true),
  ].join("");
}

// Run cycle for one leg: [thigh, knee]. The other leg is half a cycle behind.
const LEG = [[38, 18], [22, 14], [2, 24], [-22, 30], [-36, 58], [-16, 98], [16, 100], [34, 58]];
const BOB = [0.4, 1.1, 0.3, -1.0, 0.4, 1.1, 0.3, -1.0];
const armFor = (thigh) => [-0.95 * thigh, 100]; // swings opposite its own side's leg

function runFrame(i) {
  const near = LEG[i];
  const far = LEG[(i + 4) % 8];
  return figure({
    nearLeg: near, farLeg: far,
    nearArm: armFor(far[0]), farArm: armFor(near[0]),
    bob: BOB[i], sway: Math.sin((i / 8) * 2 * Math.PI * 2) * 1.2,
  });
}

// The frozen stride from the 2023 recording: front leg reaching, back leg
// nearly straight behind, elbows bent, leaning into it.
const glideFrame = () => figure({
  nearLeg: [32, 30], farLeg: [-44, 18],
  nearArm: [38, 78], farArm: [-42, 92],
  lean: 20, sway: 0.6,
});

function sheet(frames) {
  const cells = frames
    .map((body, i) => `<g transform="translate(${CELL * (i + 1)} 0) scale(-1 1)">${body}</g>`)
    .join("\n  ");
  const w = CELL * frames.length;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${CELL}" viewBox="0 0 ${w} ${CELL}">${DEFS}\n  ${cells}\n</svg>\n`;
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, "runner-glide.svg"), sheet([glideFrame()]));
writeFileSync(join(OUT_DIR, "runner-run.svg"), sheet(Array.from({ length: 8 }, (_, i) => runFrame(i))));
console.log("Wrote runner-glide.svg and runner-run.svg to", OUT_DIR);

// Generates the low-poly art: flat-shaded facets, the house style going
// forward. Same 2023 colors as the smooth runner, but every body part is a
// few hard-edged polygons lit from the front and above.
//
//   node tools/make-lowpoly-sprites.mjs
//
// Writes into extension/packs/flyana-boss/sprites/:
//   lowpoly-runner-glide.svg  one frozen stride (48x48, 1 frame)
//   lowpoly-runner-run.svg    run cycle (48x48 cells, 8 frames)
//   lowpoly-patchwork-run.svg Bobbi, patchwork-skirt look from the duo's photos
//   lowpoly-halter-run.svg    Folayan (YiiiNKA), black-halter look
// Runner frames face left (drawn facing right, then mirrored).

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "extension", "packs", "flyana-boss", "sprites");
const CELL = 48;

// ---------- geometry and color helpers ----------
const rad = (d) => (d * Math.PI) / 180;
const add = (p, v, k = 1) => [p[0] + v[0] * k, p[1] + v[1] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]) || 1;
const unit = (v) => [v[0] / len(v), v[1] / len(v)];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const dirDown = (deg) => [Math.sin(rad(deg)), Math.cos(rad(deg))]; // 0 = down, + = forward
const f = (n) => +n.toFixed(2);
const pt = (p) => `${f(p[0])},${f(p[1])}`;

// Light comes from the front and above (runners are drawn facing right and
// mirrored afterwards).
const LIGHT = unit([0.55, -0.83]);

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
// t > 0 mixes toward white, t < 0 toward black.
const shade = (color, t) => hex(rgb(color).map((v) => (t >= 0 ? v + (255 - v) * t : v * (1 + t))));

// A filled facet. The thin same-color stroke hides hairline seams.
const facet = (pts, color) =>
  `<polygon points="${pts.map(pt).join(" ")}" fill="${color}" stroke="${color}" stroke-width="0.3" stroke-linejoin="round"/>`;

// A tapered limb from a to b, split diagonally into a lit and a shaded facet.
function limb(a, b, wa, wb, color, contrast = 0.14) {
  const n = (() => { const d = unit(sub(b, a)); return [-d[1], d[0]]; })();
  const a1 = add(a, n, wa / 2), a2 = add(a, n, -wa / 2);
  const b1 = add(b, n, wb / 2), b2 = add(b, n, -wb / 2);
  const lit = dot(n, LIGHT) >= 0 ? 1 : -1; // which side faces the light
  return facet([a1, b1, a2], shade(color, contrast * lit)) + facet([a2, b1, b2], shade(color, -contrast * lit));
}

// A faceted gem: n-sided polygon fanned from a point nudged toward the light,
// each triangle shaded by how much it faces the light.
function gem(c, r, n, color, { rot = 0, sx = 1, sy = 1, from = 0, to = 360, contrast = 0.3 } = {}) {
  const pts = [];
  const span = to - from;
  const full = span >= 360;
  for (let i = 0; i < (full ? n : n + 1); i++) {
    const a = rad(from + rot + (span * i) / n);
    pts.push([c[0] + Math.cos(a) * r * sx, c[1] + Math.sin(a) * r * sy]);
  }
  const hub = full ? add(c, LIGHT, r * 0.22) : c;
  const closed = full ? [...pts, pts[0]] : pts;
  let out = "";
  for (let i = 0; i < closed.length - 1; i++) {
    const mid = [(closed[i][0] + closed[i + 1][0]) / 2, (closed[i][1] + closed[i + 1][1]) / 2];
    out += facet([hub, closed[i], closed[i + 1]], shade(color, dot(unit(sub(mid, c)), LIGHT) * contrast));
  }
  return out;
}

// ---------- the runner ----------
const C = {
  skinNear: "#8a5636", skinFar: "#66402a",
  top: "#2fbcd6",
  shortsNear: "#9a3f98", shortsFar: "#6e2c72",
  hair: "#5c3520", hairDark: "#3a2014",
  shoeNear: "#f4f4f6", shoeFar: "#c9c9d0", sole: "#8d8d96",
  eye: "#1e1009",
};

function leg(hip, thighDeg, kneeFlexDeg, near) {
  const thigh = dirDown(thighDeg);
  const knee = add(hip, thigh, 9.5);
  const shinDeg = thighDeg - kneeFlexDeg;
  const shin = dirDown(shinDeg);
  const ankle = add(knee, shin, 9.2);
  const foot = [Math.cos(rad(shinDeg)), -Math.sin(rad(shinDeg))];
  const skin = near ? C.skinNear : C.skinFar;
  const shoe = near ? C.shoeNear : C.shoeFar;
  const heel = add(ankle, foot, -1.0), toe = add(ankle, foot, 3.4);
  return [
    limb(hip, knee, near ? 4.8 : 4.4, 3.6, skin),
    gem(knee, 1.8, 5, skin, { contrast: 0.15 }),
    limb(knee, ankle, 3.4, 2.4, skin),
    limb(hip, add(hip, thigh, 4.8), near ? 6 : 5.6, near ? 5.2 : 4.8, near ? C.shortsNear : C.shortsFar, 0.18),
    // Shoe: a wedge, then a thin sole under it.
    facet([add(heel, shin, -1.3), add(toe, shin, 0.2), add(toe, shin, 1.1), add(heel, shin, 1.1)], shoe),
    facet([add(heel, shin, 1.1), add(toe, shin, 1.1), add(toe, shin, 1.9), add(heel, shin, 1.9)], C.sole),
  ].join("");
}

function arm(shoulder, upperDeg, elbowFlexDeg, near) {
  const elbow = add(shoulder, dirDown(upperDeg), 6.6);
  const hand = add(elbow, dirDown(upperDeg + elbowFlexDeg), 5.8);
  const skin = near ? C.skinNear : C.skinFar;
  return limb(shoulder, elbow, 3.2, 2.6, skin) + gem(elbow, 1.35, 5, skin, { contrast: 0.12 }) +
    limb(elbow, hand, 2.6, 2.0, skin) + gem(hand, 1.55, 5, skin, { contrast: 0.2 });
}

function figure({ nearLeg, farLeg, nearArm, farArm, bob = 0, lean = 18, sway = 0 }) {
  const hip = [21, 25.5 + bob];
  const up = [Math.sin(rad(lean)), -Math.cos(rad(lean))];
  const side = [Math.cos(rad(lean)), Math.sin(rad(lean))];
  const shoulder = add(hip, up, 11.5);
  const head = add(add(shoulder, up, 6.4), side, 1.2);

  // Torso: four corners, fanned from its middle into four lit/shaded facets.
  const waist = add(hip, up, 1.5), chest = add(shoulder, up, 0.6);
  const corners = [add(waist, side, -3.7), add(waist, side, 3.5), add(chest, side, 4.4), add(chest, side, -4.1)];
  const centre = [(waist[0] + chest[0]) / 2, (waist[1] + chest[1]) / 2];
  let torso = "";
  for (let i = 0; i < 4; i++) {
    const a = corners[i], b = corners[(i + 1) % 4];
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    torso += facet([centre, a, b], shade(C.top, dot(unit(sub(m, centre)), LIGHT) * 0.32));
  }

  // Ponytail: two tapered segments streaming back.
  const tie = add(head, [-3.6, -2.6]);
  const p1 = add(head, [-7.6, -2.2 + sway * 0.4]);
  const p2 = add(head, [-11.4, 0.9 + sway]);
  const ponytail = limb(tie, p1, 3.4, 2.6, C.hair, 0.18) + gem(p1, 1.25, 5, C.hair, { contrast: 0.1 }) +
    limb(p1, p2, 2.6, 0.5, C.hairDark, 0.14);

  const face = gem(add(head, [0.7, 0.5]), 4.2, 7, "#8f5a38", { rot: 10, contrast: 0.28 });
  // Hair cap over the top and back of the head; the face stays open in front.
  const hairCap = gem(add(head, [-0.6, -0.6]), 5.0, 6, C.hair, { from: -230, to: -25, contrast: 0.3 });
  const eyeAt = add(head, [3.1, -0.1]);
  const eye = facet([add(eyeAt, [-0.5, -0.4]), add(eyeAt, [0.6, -0.3]), add(eyeAt, [0.1, 0.5])], C.eye);
  const neck = limb(shoulder, add(head, up, -2.6), 2.8, 2.6, C.skinNear, 0.1);

  return [
    arm(add(shoulder, side, -0.6), ...farArm, false),
    leg(hip, ...farLeg, false),
    neck,
    torso,
    gem(add(hip, up, 0.6), 3.9, 6, C.shortsNear, { rot: lean + 90, sx: 0.95, sy: 0.72, contrast: 0.26 }),
    leg(hip, ...nearLeg, true),
    ponytail, face, hairCap, eye,
    arm(add(shoulder, side, 0.4), ...nearArm, true),
  ].join("");
}

// Run cycle for one leg: [thigh, knee]. The other leg is half a cycle behind.
const LEG = [[38, 18], [22, 14], [2, 24], [-22, 30], [-36, 58], [-16, 98], [16, 100], [34, 58]];
const BOB = [0.4, 1.1, 0.3, -1.0, 0.4, 1.1, 0.3, -1.0];
const armFor = (thigh) => [-0.95 * thigh, 100];
const sway = (i) => Math.sin((i / 8) * 4 * Math.PI) * 1.2;

const runFrame = (i) => {
  const near = LEG[i], far = LEG[(i + 4) % 8];
  return figure({ nearLeg: near, farLeg: far, nearArm: armFor(far[0]), farArm: armFor(near[0]), bob: BOB[i], sway: sway(i) });
};

const glideFrame = () => figure({
  nearLeg: [32, 30], farLeg: [-44, 18], nearArm: [38, 78], farArm: [-42, 92], lean: 20, sway: 0.6,
});

// ---------- the members ----------
// Low-poly takes on the two looks from the duo's reference photos (their
// current Instagram look). Each look lists colors and which hair, top,
// bottom and legwear to draw. Same skeleton and run cycle as the generic
// runner. Names are attached in the pack, not here.

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// A torso point: t runs waist (0) to chest (1); s runs back (-1) to front (+1).
function torsoFrame(hip, up, side) {
  const waist = add(hip, up, 1.5), chest = add(hip, up, 12.1);
  const half = (t) => 3.6 + 0.7 * t;
  return (t, s) => add(lerp(waist, chest, t), side, s * half(Math.min(Math.max(t, 0), 1)));
}

// A patch of the torso between t0..t1 and s0..s1, as two shaded facets.
function patch(at, t0, t1, s0, s1, color, contrast = 0.12) {
  const a = at(t0, s0), b = at(t0, s1), c = at(t1, s1), d = at(t1, s0);
  return facet([a, b, c], shade(color, contrast)) + facet([a, c, d], shade(color, -contrast));
}

// A cluster of gems (hair curls, fur): [dx, dy, r] offsets from a point.
const cluster = (at, blobs, colors, n = 6) =>
  blobs.map(([dx, dy, r], i) => gem(add(at, [dx, dy]), r, n, colors[i % colors.length], { rot: i * 17, contrast: 0.32 })).join("");

const LOOKS = {
  // Curly auburn hair; white crop top with a black front panel and green
  // collar; silver chains; patchwork skirt with ribbon strips; white socks
  // and black-and-white sneakers.
  patchwork: {
    skin: "#a66a42",
    hair: ["#6a2c15", "#8c3c1a", "#aa5428"],
    hairBack: [[-2.0, -2.8, 4.3], [-4.6, -0.2, 3.8], [-4.8, 3.2, 3.2], [-2.4, 4.0, 2.4], [-6.6, 1.6, 2.6], [0.6, -4.6, 2.9]],
    hairFront: [[2.4, -4.0, 1.8], [-0.6, 3.2, 1.6]],
    top(at) {
      return patch(at, 0.42, 1.0, -1, 1, "#efefea") +
        patch(at, 0.46, 0.9, 0.2, 1, "#17171a", 0.08) +
        patch(at, 0.86, 1.08, -1, 1, "#1d8a4e", 0.15) +
        facet([at(0.97, 0.45), at(0.97, 0.75), at(0.72, 0.62)], "#c9ccd3") + // chains
        facet([at(0.7, 0.55), at(0.7, 0.72), at(0.56, 0.64)], "#e1e3e8");
    },
    sleeve: "#efefea",
    bottom(hip, up, side, sway) {
      const wb = add(hip, up, 1.2), wf = add(wb, side, 4.2), wbk = add(wb, side, -4.4);
      const hf = add(wf, dirDown(16), 7.2), hb = add(wbk, dirDown(-38 - sway * 3), 7.6);
      const cols = ["#e9c64a", "#3b6fd8", "#8a4fc4", "#eceae4"];
      let out = "";
      for (let k = 0; k < 4; k++) {
        const t0 = k / 4, t1 = (k + 1) / 4;
        const q = [lerp(wbk, wf, t0), lerp(wbk, wf, t1), lerp(hb, hf, t1), lerp(hb, hf, t0)];
        out += facet([q[0], q[1], q[2]], shade(cols[k], 0.1)) + facet([q[0], q[2], q[3]], shade(cols[k], -0.1));
      }
      // Ribbon strips streaming from the back of the hem, and the chain belt.
      out += limb(lerp(hb, hf, 0.1), add(hb, [-3.2, 4.2 + sway]), 1.3, 0.6, "#2fb5c9", 0.1);
      out += limb(lerp(hb, hf, 0.3), add(lerp(hb, hf, 0.3), [-2.0, 5.6 + sway * 0.6]), 1.2, 0.6, "#e07a2f", 0.1);
      out += limb(wbk, wf, 0.9, 0.9, "#c9ccd3", 0.15);
      return out;
    },
    legwear(knee, ankle, foot, shin, near) {
      const sockTop = lerp(knee, ankle, 0.55);
      const heel = add(ankle, foot, -1.2), toe = add(ankle, foot, 3.6);
      return limb(sockTop, ankle, 3.0, 2.8, near ? "#f6f6f4" : "#d6d6d2", 0.08) +
        facet([add(heel, shin, -1.6), add(toe, shin, -0.2), add(toe, shin, 0.9), add(heel, shin, 0.9)], near ? "#1b1b1e" : "#2a2a2e") +
        facet([add(heel, shin, 0.9), add(toe, shin, 0.9), add(toe, shin, 2.2), add(heel, shin, 2.2)], near ? "#f4f4f2" : "#cfcfcc");
    },
  },

  // Long black curls with platinum-blonde front pieces and pointed elf ears;
  // black deep-V halter top; silver chains; fur stole at the hips; black
  // shorts; knee-high glittery gold-and-black heeled boots.
  halter: {
    skin: "#5d3722",
    hair: ["#141113", "#231c1f", "#2f2629"],
    hairBack: [[-1.8, -2.4, 4.4], [-4.8, 0.4, 3.9], [-7.2, 3.4, 3.4], [-4.4, 4.6, 3.2], [-8.6, 6.8, 2.8], [-5.8, 8.6, 2.5]],
    hairFront: [[0.0, -4.2, 2.5]],
    blonde: true,
    ear: true,
    top(at) {
      return patch(at, -0.08, 1.06, -1, 1, "#141416", 0.1) +
        facet([at(1.04, 0.95), at(1.04, 0.2), at(0.42, 0.68)], "#5d3722") + // the deep V
        facet([at(0.98, 0.5), at(0.98, 0.78), at(0.62, 0.66)], "#c9ccd3") + // chains
        facet([at(0.74, 0.56), at(0.74, 0.74), at(0.5, 0.67)], "#dfe1e6");
    },
    wrist: "#1a1a1c",
    shorts: "#121214",
    bottom(hip, up, side, sway) {
      // Fur stole around the hips, with an end hanging off the back.
      const at = add(hip, up, 1.6);
      return cluster(at, [[-3.6, 0.2, 2.1], [-1.4, 0.8, 2.0], [1.0, 0.6, 2.0], [3.2, -0.2, 1.8], [-5.0, 2.2 + sway * 0.5, 1.6]],
        ["#bfae98", "#8f7c68", "#d4c6b3"], 6);
    },
    legwear(knee, ankle, foot, shin, near) {
      const top = lerp(knee, ankle, -0.08);
      const boot = near ? "#2a2018" : "#1f1811";
      const toe = add(ankle, foot, 3.8), heel = add(ankle, foot, -1.0);
      const g = lerp(knee, ankle, 0.35), g2 = lerp(knee, ankle, 0.7);
      return limb(top, ankle, 4.0, 3.0, boot, 0.16) +
        facet([add(g, foot, -0.4), add(g, foot, 0.9), add(g, shin, 0.9)], "#d7b44c") + // glitter
        facet([add(g2, foot, 0.2), add(g2, foot, 1.2), add(g2, shin, 0.8)], "#e8cf7a") +
        facet([add(heel, shin, -1.4), add(toe, shin, 0.4), add(toe, shin, 1.3), add(heel, shin, 1.2)], boot) +
        facet([add(heel, shin, 1.0), add(heel, foot, 1.0), add(add(heel, shin, 3.0), foot, 0.4)], "#15110c"); // heel
    },
  },
};

function memberLeg(hip, thighDeg, kneeFlexDeg, near, L) {
  const thigh = dirDown(thighDeg);
  const knee = add(hip, thigh, 9.5);
  const shinDeg = thighDeg - kneeFlexDeg;
  const shin = dirDown(shinDeg);
  const ankle = add(knee, shin, 9.2);
  const foot = [Math.cos(rad(shinDeg)), -Math.sin(rad(shinDeg))];
  const skin = near ? L.skin : shade(L.skin, -0.22);
  let out = limb(hip, knee, near ? 4.8 : 4.4, 3.6, skin) + gem(knee, 1.8, 5, skin, { contrast: 0.15 }) + limb(knee, ankle, 3.4, 2.4, skin);
  if (L.shorts) out += limb(hip, add(hip, thigh, 3.8), near ? 5.8 : 5.4, near ? 5.0 : 4.6, near ? L.shorts : shade(L.shorts, 0.08), 0.12);
  return out + L.legwear(knee, ankle, foot, shin, near);
}

function memberArm(shoulder, upperDeg, elbowFlexDeg, near, L) {
  const elbow = add(shoulder, dirDown(upperDeg), 6.6);
  const hand = add(elbow, dirDown(upperDeg + elbowFlexDeg), 5.8);
  const skin = near ? L.skin : shade(L.skin, -0.22);
  let out = limb(shoulder, elbow, 3.2, 2.6, skin) + gem(elbow, 1.35, 5, skin, { contrast: 0.12 }) +
    limb(elbow, hand, 2.6, 2.0, skin) + gem(hand, 1.55, 5, skin, { contrast: 0.2 });
  if (L.sleeve) out += limb(shoulder, add(shoulder, dirDown(upperDeg), 3.2), 4.0, 3.6, near ? L.sleeve : shade(L.sleeve, -0.15), 0.1);
  if (L.wrist) out += limb(lerp(elbow, hand, 0.55), lerp(elbow, hand, 0.8), 2.6, 2.4, L.wrist, 0.1);
  return out;
}

function memberFigure({ nearLeg, farLeg, nearArm, farArm, bob = 0, lean = 18, sway = 0 }, L) {
  const hip = [21, 25.5 + bob];
  const up = [Math.sin(rad(lean)), -Math.cos(rad(lean))];
  const side = [Math.cos(rad(lean)), Math.sin(rad(lean))];
  const shoulder = add(hip, up, 11.5);
  const head = add(add(shoulder, up, 6.4), side, 1.2);
  const at = torsoFrame(hip, up, side);
  const swing = (blobs) => blobs.map(([dx, dy, r]) => [dx, dy + (dx < -3 ? sway * 0.5 : 0), r]);

  let ear = "";
  if (L.ear) {
    const base = add(head, [-0.6, 0.4]);
    ear = facet([add(base, [-1.0, 0.8]), add(base, [0.9, -0.2]), add(base, [-2.6, -4.4])], shade(L.skin, 0.05)) +
      facet([add(base, [-0.4, 0.5]), add(base, [0.3, 0.0]), add(base, [-1.9, -3.2])], shade(L.skin, -0.2)) +
      gem(add(base, [-0.2, 2.0]), 0.8, 5, "#d3d6dc", { contrast: 0.2 }); // hoop
  }
  let blonde = "";
  if (L.blonde) {
    // Platinum front pieces: along the hairline and down beside the face.
    blonde = limb(add(head, [-1.0, -4.6]), add(head, [3.4, -3.6]), 1.7, 1.0, "#eadb9f", 0.12) +
      limb(add(head, [-1.0, -4.0]), add(head, [-1.8, 3.6]), 1.8, 0.8, "#dccb8c", 0.12);
  }

  return [
    memberArm(add(shoulder, side, -0.6), ...farArm, false, L),
    memberLeg(hip, ...farLeg, false, L),
    limb(shoulder, add(head, up, -2.6), 2.8, 2.6, L.skin, 0.1), // neck
    patch(at, 0, 1.05, -1, 1, L.skin, 0.1), // bare torso under the top
    L.top(at),
    memberLeg(hip, ...nearLeg, true, L),
    L.bottom(hip, up, side, sway),
    cluster(head, swing(L.hairBack), L.hair),
    gem(add(head, [0.8, 0.5]), 4.1, 7, L.skin, { rot: 10, contrast: 0.28 }), // face
    cluster(head, L.hairFront, L.hair),
    blonde,
    ear,
    facet([add(head, [2.7, -0.5]), add(head, [3.8, -0.4]), add(head, [3.2, 0.4])], "#1b0f09"), // eye
    memberArm(add(shoulder, side, 0.4), ...nearArm, true, L),
  ].join("");
}

const memberRunFrame = (look) => (i) => {
  const near = LEG[i], far = LEG[(i + 4) % 8];
  return memberFigure({ nearLeg: near, farLeg: far, nearArm: armFor(far[0]), farArm: armFor(near[0]), bob: BOB[i], sway: sway(i) }, LOOKS[look]);
};

// ---------- sheets ----------
function sheet(frames, cellW = CELL, mirror = true) {
  const cells = frames
    .map((body, i) => mirror
      ? `<g transform="translate(${cellW * (i + 1)} 0) scale(-1 1)">${body}</g>`
      : `<g transform="translate(${cellW * i} 0)">${body}</g>`)
    .join("\n  ");
  const w = cellW * frames.length;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${CELL}" viewBox="0 0 ${w} ${CELL}">\n  ${cells}\n</svg>\n`;
}

const eight = (fn) => Array.from({ length: 8 }, (_, i) => fn(i));
mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(join(OUT_DIR, "lowpoly-runner-glide.svg"), sheet([glideFrame()]));
writeFileSync(join(OUT_DIR, "lowpoly-runner-run.svg"), sheet(eight(runFrame)));
for (const look of Object.keys(LOOKS)) {
  writeFileSync(join(OUT_DIR, `lowpoly-${look}-run.svg`), sheet(eight(memberRunFrame(look))));
}
console.log("Wrote the low-poly sprites to", OUT_DIR);

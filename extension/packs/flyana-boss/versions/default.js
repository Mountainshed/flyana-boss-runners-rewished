// Flyana Boss Default: our own version, in the low-poly house style. The duo
// themselves run across, drawn from their current look (their Instagram
// profile photo): legs and arms moving, a few frames out of step.
//
// The two looks come from tools/make-lowpoly-sprites.mjs:
//   "patchwork" (Bobbi): curly copper hair, white crop top with a black panel and
//                        green collar, patchwork skirt with ribbons, sneakers
//   "halter" (Folayan, also known as YiiiNKA; she goes by her stage names):
//                        long black curls with blonde front pieces, elf ears, black
//                        halter, fur stole, black shorts, glittery boots
// glow: true adds a faint light rim so the dark outfits show in dark mode.
SearchRunners.registerVersion("flyana-boss", {
  id: "default",
  name: "Flyana Boss Default",
  description: "Our version: low-poly Bobbi and Folayan in their current look, running for real. New touches land here first.",

  characters: [
    {
      id: "bobbi", kind: "sprite", requires: "likeness",
      src: "packs/flyana-boss/sprites/lowpoly-patchwork-run.svg",
      frameWidth: 48, frameHeight: 48, frames: 8, fps: 14, startFrame: 0,
      facing: "left", sizePx: 30, trailPx: 0, glow: true,
    },
    {
      id: "folayan", kind: "sprite", requires: "likeness",
      src: "packs/flyana-boss/sprites/lowpoly-halter-run.svg",
      frameWidth: 48, frameHeight: 48, frames: 8, fps: 14, startFrame: 3,
      facing: "left", sizePx: 30, trailPx: 36, glow: true,
    },
  ],

  // Optional additions, each skipped until its approval reads "approved":
  // extras: [{ id: "...", requires: "likeness", characters: [ ... ] }],
});

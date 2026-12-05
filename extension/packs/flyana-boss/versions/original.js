// Flyana Boss Original: the 2023 Google Easter egg as it was. Two identical
// runners hold one frozen running pose and glide right to left. No moving
// legs, no extras. Keep this one faithful; new ideas go in other versions.
SearchRunners.registerVersion("flyana-boss", {
  id: "original",
  name: "Flyana Boss Original",
  description: "Just like Google's 2023 Easter egg: two runners glide across in one frozen stride.",

  // Characters, leader first. trailPx = how far behind the leader one starts.
  // kind "sprite": a horizontal strip of frames in the artist's sprites/
  // folder; frames: 1 means a single still pose.
  // kind "emoji": a text emoji, drawn by the system's emoji font.
  characters: [
    {
      id: "runner-1", kind: "sprite",
      src: "packs/flyana-boss/sprites/runner-glide.svg",
      frameWidth: 48, frameHeight: 48, frames: 1, fps: 1,
      facing: "left", sizePx: 30, trailPx: 0,
    },
    {
      id: "runner-2", kind: "sprite",
      src: "packs/flyana-boss/sprites/runner-glide.svg",
      frameWidth: 48, frameHeight: 48, frames: 1, fps: 1,
      facing: "left", sizePx: 30, trailPx: 36,
    },
  ],
});

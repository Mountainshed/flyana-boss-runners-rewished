// Draws a pack's runners across the page once, then removes them.
// The runners live in their own layer: they never take clicks and never
// change Google's own elements.
(() => {
  const STAGE_ATTR = "data-search-runners";

  const STYLE = `
    :host { all: initial; }
    .train { position: absolute; left: 0; bottom: 0; will-change: transform; }
    .char { position: absolute; bottom: 0; line-height: 1; }
    .flip { display: block; transform: scaleX(-1); }
    .emoji {
      display: block;
      font-family: "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif;
      animation: bob 0.3s ease-in-out infinite alternate;
    }
    .sprite { display: block; background-repeat: no-repeat; }
    @keyframes bob { from { transform: translateY(0); } to { transform: translateY(-3px); } }
  `;

  const isApproved = (pack, requires) => SearchRunners.isApproved(pack.approvals, requires);

  // Base characters plus approved extras, minus anything still awaiting approval.
  function resolveCharacters(pack) {
    const extras = (pack.extras ?? [])
      .filter((extra) => isApproved(pack, extra.requires))
      .flatMap((extra) => extra.characters ?? []);
    return [...(pack.characters ?? []), ...extras].filter((c) => isApproved(pack, c.requires));
  }

  function assetUrl(path) {
    if (/^(data|https?|chrome-extension):/.test(path)) return path;
    return globalThis.chrome?.runtime?.getURL ? chrome.runtime.getURL(path) : path;
  }

  // Page-coordinate top of the lane: just under the first anchor that exists.
  function laneTop(lane) {
    for (const selector of lane.anchors ?? []) {
      const el = document.querySelector(selector);
      const rect = el?.getBoundingClientRect();
      // Some anchors are zero-height wrappers; their bottom edge still marks the spot.
      if (rect && rect.bottom > 0) return rect.bottom + window.scrollY + (lane.gapPx ?? 0);
    }
    return lane.fallbackTopPx ?? 0;
  }

  function characterWidth(c) {
    return c.kind === "sprite" ? (c.frameWidth * c.sizePx) / c.frameHeight : c.sizePx;
  }

  function buildCharacter(c, travelDirection) {
    const outer = document.createElement("span");
    outer.className = "char";

    // Mirror the art when it faces away from the direction of travel.
    const facesTravel = (c.facing ?? "left") === (travelDirection === "rtl" ? "left" : "right");
    const holder = document.createElement("span");
    if (!facesTravel) holder.className = "flip";
    outer.append(holder);

    if (c.kind === "sprite") {
      const scale = c.sizePx / c.frameHeight;
      const w = c.frameWidth * scale;
      const el = document.createElement("span");
      el.className = "sprite";
      Object.assign(el.style, {
        width: `${w}px`,
        height: `${c.sizePx}px`,
        backgroundImage: `url("${assetUrl(c.src)}")`,
        backgroundSize: `${w * c.frames}px ${c.sizePx}px`,
      });
      // A faint light rim, so dark outfits still show on Google's dark mode
      // (it vanishes against a light page).
      if (c.glow) el.style.filter = "drop-shadow(0 0 0.7px rgba(255,255,255,.6)) drop-shadow(0 0 0.7px rgba(255,255,255,.6))";
      // A one-frame sheet is a still pose that glides; more frames loop as a cycle.
      if (c.frames > 1) {
        const frameMs = 1000 / c.fps;
        el.animate(
          [{ backgroundPosition: "0 0" }, { backgroundPosition: `${-w * c.frames}px 0` }],
          {
            duration: c.frames * frameMs,
            delay: -(c.startFrame ?? 0) * frameMs, // start partway in, so runners aren't in lockstep
            iterations: Infinity,
            easing: `steps(${c.frames})`,
          },
        );
      }
      holder.append(el);
    } else {
      const el = document.createElement("span");
      el.className = "emoji";
      el.style.fontSize = `${c.sizePx}px`;
      el.textContent = c.emoji;
      holder.append(el);
    }
    return outer;
  }

  // Ends the current run, if any: the pair disappears at once.
  function stop() {
    document.querySelectorAll(`[${STAGE_ATTR}]`).forEach((n) => n.remove());
  }

  function play(pack) {
    // Never start moving art for someone who asked for less motion.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
    const characters = resolveCharacters(pack);
    if (characters.length === 0) return null;

    stop();

    const { scene } = pack;
    const lane = scene.lane ?? {};
    const host = document.createElement("div");
    host.setAttribute(STAGE_ATTR, pack.id);
    host.setAttribute("aria-hidden", "true");
    Object.assign(host.style, {
      position: "absolute",
      left: "0",
      top: `${laneTop(lane)}px`,
      width: "100%",
      height: `${lane.heightPx ?? 36}px`,
      overflow: "hidden",
      pointerEvents: "none",
      zIndex: "2147483000",
      contain: "layout paint",
    });

    const root = host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = STYLE;
    const train = document.createElement("div");
    train.className = "train";
    root.append(style, train);

    // Lay characters out inside the moving "train" so the gaps stay constant.
    const maxTrail = Math.max(...characters.map((c) => c.trailPx ?? 0));
    let trainWidth = 0;
    for (const c of characters) {
      const trail = c.trailPx ?? 0;
      const left = scene.direction === "rtl" ? trail : maxTrail - trail;
      const el = buildCharacter(c, scene.direction);
      el.style.left = `${left}px`;
      train.append(el);
      trainWidth = Math.max(trainWidth, left + characterWidth(c));
    }
    train.style.width = `${trainWidth}px`;

    document.documentElement.append(host);

    const stageWidth = host.clientWidth;
    const offRight = `translateX(${stageWidth}px)`;
    const offLeft = `translateX(${-trainWidth}px)`;
    const animation = train.animate(
      scene.direction === "rtl"
        ? [{ transform: offRight }, { transform: offLeft }]
        : [{ transform: offLeft }, { transform: offRight }],
      { duration: scene.durationMs ?? 6000, easing: "linear" },
    );
    // Removing the stage (stop) also halts its animations, so whichever way a
    // run ends, only its own stage goes; a newer run is never touched.
    animation.finished.then(() => host.remove(), () => host.remove());
    return animation;
  }

  Object.assign(SearchRunners, { play, stop, resolveCharacters });
})();

// Everything shared by all Flyana Boss versions. Each version lives in
// versions/ and adds its own characters on top of this.
SearchRunners.registerArtist({
  id: "flyana-boss",
  displayName: "Flyana Boss",

  // The version used until someone picks one in the extension's popup.
  startingVersion: "original",

  // What the artists have approved. A version, character or extra marked
  // `requires: "<key>"` (or a list of keys) is hidden or skipped until every
  // key it names is "approved".
  approvals: {
    likeness: "approved", // Bobbi and Folayan drawn as themselves (OK'd by the duo, Dec 2026)
  },

  // Matched against the search box text, case- and punctuation-insensitive,
  // as whole words: "flyana boss songs" matches, "flyanabossy" does not.
  // First names alone ("bobbi", "folayan") are left out on purpose: they'd
  // also fire for other people with those names. "yinka", "big mark" and
  // "chicken man" are in by request, so they also fire for unrelated searches
  // that use those words.
  triggers: {
    phrases: [
      "flyana boss", "flyanaboss",
      "bobbi lanea", "bobbilanea", // also covers "bobbi lanea tyler"
      "bobby lanea", // a common misspelling
      "folayan omi", "kunerede", // covers "folayan omi kunerede", "folayan kunerede"
      "yiiinka", "yinka", // Folayan's solo name (YiiiNKA) and her given name
      "marky style", "markystyle", // Folayan's husband, the duo's producer
      "big mark", "chicken man", "chickenman", // Marky Style's alter egos
    ],
  },

  // Timing and placement, taken from the July 2023 recording of the original:
  // two runners enter at the right edge and cross right to left in about 6 s,
  // in the empty strip between the search tabs and the results.
  // A version can override any of these with its own `scene`.
  scene: {
    durationMs: 6000,
    direction: "rtl", // "rtl" = right to left, "ltr" = left to right
    lane: {
      // The lane sits just under the first of these elements that exists.
      // If Google renames them all, the lane falls back to fallbackTopPx.
      anchors: ["#hdtb", "#top_nav", "#appbar", "#searchform"],
      gapPx: 2,
      fallbackTopPx: 138,
      heightPx: 32,
    },
  },

  // Attribution lines for any third-party art the versions use.
  credits: [],
});

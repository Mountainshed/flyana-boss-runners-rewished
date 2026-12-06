// Watches the search and plays the picked version once per new search: when
// the query names an artist, or on every search if that's switched on.
(() => {
  const SR = SearchRunners;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let lastKey = null;
  // Bumped whenever the current run is ended, so a settings read that was
  // still in flight knows its search is no longer the current one.
  let runId = 0;

  function stopRun() {
    runId += 1;
    SR.stop();
  }

  async function check() {
    const url = new URL(location.href);
    const params = url.searchParams;
    const query = params.get("q") ?? "";
    // Only Google's results page (/search), and only its main "All" view;
    // tbm/udm mark Images, Videos, News, AI Mode and so on.
    const onResults = url.pathname === "/search";
    const isAllTab = !params.has("tbm") && !params.has("udm");
    const key = `${url.pathname}|${query}|${isAllTab}`;
    if (key === lastKey) return;
    lastKey = key;

    // A new search, a different tab or a different page: the old pair goes.
    stopRun();
    const id = runId;
    if (!onResults || !query || !isAllTab || reducedMotion.matches) return;

    const settings = await SR.loadSettings();
    // The user may have moved on, or asked for less motion, while we waited.
    if (id !== runId || reducedMotion.matches) return;
    const artist = SR.artistForQuery(query, SR.artists, SR.enabledArtistIds, settings);
    if (!artist) return;
    const version = SR.chooseVersion(artist, settings.chosenVersions[artist.id]);
    if (version) SR.play(SR.buildPack(artist, version));
  }

  // Reduced motion switched on mid-run: the runners leave at once.
  reducedMotion.addEventListener("change", (event) => {
    if (event.matches) stopRun();
  });

  check();
  // Google can swap in new results without a full page load. Where Chrome
  // reports those navigations (the Navigation API), react as each one
  // commits; check() ignores repeats of the same search, so overlapping
  // events are harmless. Back/Forward also fire popstate. The poll is the
  // safety net for anything the events miss.
  globalThis.navigation?.addEventListener?.("currententrychange", check);
  globalThis.navigation?.addEventListener?.("navigatesuccess", check);
  window.addEventListener("popstate", check);
  setInterval(check, globalThis.navigation ? 1000 : 250);
})();

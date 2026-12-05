// Watches the search query and plays the picked version once per new search:
// when the query names an artist, or on every search if that's switched on.
(() => {
  const SR = SearchRunners;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let lastQueryKey = null;

  async function check() {
    const params = new URL(location.href).searchParams;
    const query = params.get("q") ?? "";
    // Only the main "All" results; tbm/udm mark Images, News, AI Mode and so on.
    const isAllTab = !params.has("tbm") && !params.has("udm");
    const key = `${query}|${isAllTab}`;
    if (key === lastQueryKey) return;
    lastQueryKey = key;

    if (!query || !isAllTab || reducedMotion.matches) return;
    const settings = await SR.loadSettings();
    const artist = SR.artistForQuery(query, SR.artists, SR.enabledArtistIds, settings);
    if (!artist) return;
    const version = SR.chooseVersion(artist, settings.chosenVersions[artist.id]);
    if (version) SR.play(SR.buildPack(artist, version));
  }

  check();
  // Google can swap in new results without a full page load, so keep an eye
  // on the address. One cheap string comparison per second.
  setInterval(check, 1000);
})();

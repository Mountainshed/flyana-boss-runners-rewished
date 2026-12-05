// Artists, their versions, and which version the person picked.
// Used by both the content script and the popup.
(() => {
  const SR = SearchRunners;

  // True when every approval key named by `requires` reads "approved".
  // `requires` can be missing, one key, or a list of keys.
  function isApproved(approvals, requires) {
    const keys = requires == null ? [] : [].concat(requires);
    return keys.every((key) => approvals?.[key] === "approved");
  }

  // Versions that can play: approved and with at least one character.
  function availableVersions(artist) {
    return artist.versions.filter(
      (v) => isApproved(artist.approvals, v.requires) && (v.characters ?? []).length > 0,
    );
  }

  // The picked version if it's available, else the artist's starting version,
  // else the first available one.
  function chooseVersion(artist, chosenId) {
    const available = availableVersions(artist);
    return (
      available.find((v) => v.id === chosenId) ??
      available.find((v) => v.id === artist.startingVersion) ??
      available[0] ??
      null
    );
  }

  // Everything the player needs, with the version layered over the artist.
  function buildPack(artist, version) {
    return {
      id: `${artist.id}/${version.id}`,
      displayName: version.name,
      approvals: artist.approvals,
      scene: {
        ...artist.scene,
        ...version.scene,
        lane: { ...artist.scene?.lane, ...version.scene?.lane },
      },
      characters: version.characters ?? [],
      extras: version.extras ?? [],
      credits: [...(artist.credits ?? []), ...(version.credits ?? [])],
    };
  }

  const storage = () => globalThis.chrome?.storage?.sync ?? null;

  // The person's settings, each keyed by artist id:
  //   chosenVersions: { [artistId]: versionId }  which version plays
  //   everySearch:    { [artistId]: true }       play on every search, not
  //                                              just the artist's triggers
  // Empty when storage isn't there (preview pages) or the extension was
  // reloaded under an open tab.
  const SETTING_KEYS = ["chosenVersions", "everySearch"];

  async function loadSettings() {
    let stored = {};
    try {
      stored = (await storage()?.get(SETTING_KEYS)) ?? {};
    } catch {}
    return Object.fromEntries(SETTING_KEYS.map((k) => [k, stored[k] ?? {}]));
  }

  async function saveSetting(key, artistId, value) {
    const settings = await loadSettings();
    settings[key][artistId] = value;
    await storage()?.set({ [key]: settings[key] });
  }

  // Which artist plays for this query: one whose triggers match, else the
  // first enabled artist set to play on every search, else none.
  function artistForQuery(query, artists, enabledIds, settings) {
    const enabled = artists.filter((a) => enabledIds.includes(a.id));
    return (
      SR.findArtist(query, enabled, enabledIds) ??
      enabled.find((a) => settings.everySearch?.[a.id] === true) ??
      null
    );
  }

  Object.assign(SR, {
    isApproved, availableVersions, chooseVersion, buildPack,
    loadSettings, saveSetting, artistForQuery,
  });
})();

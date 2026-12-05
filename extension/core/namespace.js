// Shared namespace for every script in the bundle (content script and popup).
// Loaded first (see manifest.json), so artists and versions can register.
globalThis.SearchRunners ??= {
  artists: [],
  enabledArtistIds: [],

  // One artist: name, triggers, timing and approvals shared by all versions.
  registerArtist(artist) {
    this.artists.push({ ...artist, versions: [] });
  },

  // One version of an artist: its own name, characters and extras.
  registerVersion(artistId, version) {
    const artist = this.artists.find((a) => a.id === artistId);
    if (!artist) throw new Error(`Search Runners: unknown artist "${artistId}"`);
    artist.versions.push(version);
  },
};

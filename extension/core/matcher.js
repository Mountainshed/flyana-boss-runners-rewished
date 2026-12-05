// Decides whether a search query triggers an artist.
(() => {
  // Lowercase, strip accents, turn punctuation into spaces, collapse spaces.
  function normalize(text) {
    return String(text)
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  }

  // True when any trigger phrase appears in the query as whole words.
  function matchesTriggers(query, triggers) {
    const padded = ` ${normalize(query)} `;
    return (triggers?.phrases ?? []).some((phrase) => {
      const p = normalize(phrase);
      return p !== "" && padded.includes(` ${p} `);
    });
  }

  // The first enabled artist whose triggers match the query, or null.
  function findArtist(query, artists, enabledIds) {
    return (
      artists.find(
        (artist) => enabledIds.includes(artist.id) && matchesTriggers(query, artist.triggers),
      ) ?? null
    );
  }

  Object.assign(SearchRunners, { normalize, matchesTriggers, findArtist });
})();

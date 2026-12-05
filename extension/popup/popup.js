// Lets the person pick which version plays for each artist, and whether it
// plays on every search or only when the artist is searched for.
// Loads the same artist and version files as the content script, straight
// from the manifest, so a new version shows up here without extra wiring.
(async () => {
  const SKIP = new Set(["core/player.js", "core/main.js"]); // page-only scripts
  const files = chrome.runtime.getManifest().content_scripts[0].js.filter((f) => !SKIP.has(f));
  for (const file of files) {
    await new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = `../${file}`;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`Couldn't load ${file}`));
      document.head.append(s);
    });
  }

  const SR = SearchRunners;
  document.getElementById("title").textContent = chrome.i18n.getMessage("extName");
  const settings = await SR.loadSettings();
  const root = document.getElementById("artists");

  for (const artist of SR.artists.filter((a) => SR.enabledArtistIds.includes(a.id))) {
    const current = SR.chooseVersion(artist, settings.chosenVersions[artist.id]);
    const section = document.createElement("section");
    section.className = "artist";
    const heading = document.createElement("h2");
    heading.textContent = artist.displayName;
    section.append(heading);

    for (const version of SR.availableVersions(artist)) {
      const label = document.createElement("label");
      label.className = "version";
      const input = Object.assign(document.createElement("input"), {
        type: "radio", name: artist.id, value: version.id, checked: version === current,
      });
      input.addEventListener("change", () => SR.saveSetting("chosenVersions", artist.id, version.id));
      const text = document.createElement("span");
      const name = Object.assign(document.createElement("div"), { className: "name", textContent: version.name });
      const desc = Object.assign(document.createElement("div"), { className: "desc", textContent: version.description ?? "" });
      text.append(name, desc);
      label.append(input, text);
      section.append(label);
    }
    // On/off switch: every search, or only searches that name the artist.
    const toggle = document.createElement("label");
    toggle.className = "toggle";
    const box = Object.assign(document.createElement("input"), {
      type: "checkbox", role: "switch", checked: settings.everySearch[artist.id] === true,
    });
    box.addEventListener("change", () => SR.saveSetting("everySearch", artist.id, box.checked));
    const toggleText = document.createElement("span");
    toggleText.append(
      Object.assign(document.createElement("div"), { className: "name", textContent: "Show on every search" }),
      Object.assign(document.createElement("div"), {
        className: "desc",
        textContent: `When off, they only run when you search ${artist.displayName} or a member's name.`,
      }),
    );
    toggle.append(toggleText, box);
    section.append(toggle);

    root.append(section);
  }
})();

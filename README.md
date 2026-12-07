# Flyana Boss Runners ReWished

A fan-made Chrome extension that brings back Google's 2023 **Flyana Boss**
Easter egg. Search for Flyana Boss and little runners dash across the top of
your results, the way they did when "You Wish" blew up.

![Bobbi and Folayan running across a search results page](store/screenshot-1280x800.png)

By Tarkan Rider. Made with the permission of Flyana Boss. Not affiliated
with Google.

## What it does

- Search **flyana boss**, a member's name, or one of the other search words
  below on Google, in any country. Two runners cross the strip under the
  search tabs, right to left, in about 6 seconds.
- Click the extension's icon to pick a version:

  | Version | What it is |
  |---|---|
  | **Flyana Boss Original** | The 2023 Easter egg as it was: two runners hold one frozen stride and glide across. Plays until you pick another. |
  | **Flyana Boss Fairy** | Low-poly Bobbi and Folayan in their current look, with legs and arms that actually move. |

- Switch on **Show on every search** in the same menu to have them run after
  every Google search, not just Flyana Boss ones.

### Search words

`flyana boss`, `flyanaboss`, `bobbi` (also `bobbi lanea tyler`),
`bobbilanea`, `bobby lanea`, `folayan` (also `folayan omi kunerede`),
`kunerede`, `yiiinka`, `yinka`, `marky style`, `markystyle`, `big mark`,
`chicken man` and `chickenman`. Matching ignores capital letters, accents and
punctuation, and needs whole words. `bobbi`, `folayan`, `yinka`, `big mark`
and `chicken man` were added on request, so they also fire for unrelated
searches that use those words, such as "Bobbi Brown makeup".

## Install

**From the Chrome Web Store:** [Flyana Boss Runners ReWished](https://chromewebstore.google.com/detail/flyana-boss-runners-rewis/ckmkoejnmdgffabdhbmkffgkilkkddgg). Click **Add to Chrome**.

**From this repository** (Chrome, Edge, Brave and other Chromium browsers):

1. Download this repository (green **Code** button, then **Download ZIP**)
   and unzip it.
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and pick the `extension` folder.
4. Search `flyana boss` on Google.

## Privacy

The extension reads the search text in the address bar of Google results
pages, and nothing else. It stores two settings (your chosen version and the
"every search" switch) in your browser's own extension storage. It makes no
network requests and collects, sends or sells nothing. See
[PRIVACY.md](PRIVACY.md).

It runs only on Google Search result pages (google.com and Google's other
country sites), only on the main "All" results, and not at all when your
system's "reduce motion" setting is on. The runners sit in their own layer:
clicks pass straight through, and the layer removes itself when they finish.

## How it's organised

```
extension/                 the extension itself (load this folder)
  manifest.json            entry point; the name comes from _locales
  _locales/en/messages.json  name and description
  core/                    the engine; knows nothing about any artist
    namespace.js           shared object that artists and versions register on
    catalog.js             versions, approvals and saved settings
    matcher.js             search-word matching
    player.js              draws and animates the runners
    main.js                watches the search and starts the player
  popup/                   the menu behind the toolbar icon
  icons/                   toolbar and store icons
  packs/
    enabled.js             which artists are switched on
    flyana-boss/
      artist.js            search words, timing, approvals (shared)
      versions/            one file per version
      sprites/             the runner art (SVG sprite sheets)
tools/                     scripts that draw the art and build things
design/lowpoly-preview.html  every runner, enlarged and at real size
store/                     Chrome Web Store screenshot and listing text
```

### Common changes

- **Rename the extension:** edit `extName` (and `extShortName`, 12
  characters at most) in `extension/_locales/en/messages.json`.
- **Search words:** edit `triggers.phrases` in
  `extension/packs/flyana-boss/artist.js`.
- **A version's runners:** edit `characters` in its file under `versions/`.
  Use `kind: "sprite"` with art in `sprites/` (one horizontal strip of equal
  frames; `frames: 1` is a still pose), or `kind: "emoji"`. `glow: true`
  adds a faint light rim so dark outfits show in Google's dark mode.
- **Add a version:** copy a file in `versions/`, change its `id` and `name`,
  and add it to the `js` list in `manifest.json` (after `artist.js`). It
  appears in the menu automatically.
- **Add an artist:** copy `packs/flyana-boss/`, change the ids, add its files
  to `manifest.json` (before `packs/enabled.js`), and add its id to
  `packs/enabled.js`.
- **Approvals:** `artist.js` has an `approvals` list. A version, character
  or extra marked `requires: "<key>"` is hidden or skipped until that key
  reads `"approved"`, so work waiting on the artists can sit in the code,
  switched off.
- **Google country sites:** the list is in `tools/google-domains.txt` (from
  https://www.google.com/supported_domains). After changing it, run
  `node tools/update-google-domains.mjs`. Don't hand-edit the `matches`
  lists in `manifest.json`.

### The art

All the runners are original drawings made by scripts (Node.js 18 or newer):

- `node tools/make-runner-sprites.mjs`: the smooth 2023-style runner
  (Original).
- `node tools/make-lowpoly-sprites.mjs`: the low-poly runners, including
  Bobbi and Folayan (their colors, hair and outfits are in the `LOOKS`
  table).
- `node tools/make-lowpoly-preview.mjs`: rebuilds
  `design/lowpoly-preview.html`, a single page you can open by
  double-clicking.
- `node tools/make-store-images.mjs`: the icons and the store screenshot
  (needs Chrome or Edge installed).
- `node tools/serve.mjs`: a small local server on http://localhost:5178,
  for trying pages that load the extension's files.

### Packaging for the Chrome Web Store

From the project folder:

```
node tools/package.mjs
```

This writes `dist/flyana-boss-runners-rewished-<version>.zip`, ready to
upload.

## License

The code and original artwork are released under the
[PolyForm Noncommercial License 1.0.0](LICENSE.md): anyone may use, copy,
change and share them for free, but **not for commercial purposes**.

The names and likenesses of Flyana Boss and its members, and of Marky Style,
are used with the artists' permission for this project only. They are
**not** covered by the license. See [NOTICE.md](NOTICE.md).

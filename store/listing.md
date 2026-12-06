# Chrome Web Store listing

Everything to paste into the Chrome Web Store developer dashboard
(https://chrome.google.com/webstore/devconsole) for Flyana Boss Runners
ReWished. Upload `dist/flyana-boss-runners-rewished-<version>.zip` (made by
`node tools/package.mjs`) as the package.

## Store listing tab

**Name** (comes from the package): Flyana Boss Runners ReWished

**Summary** (comes from the package): Fan-made revival of Google's Flyana Boss
Easter egg: Bobbi and Folayan run across your search results. Not affiliated
with Google.

**Description:**

> Remember when you searched Flyana Boss in 2023 and two little runners
> dashed across your Google results? They're back.
>
> Search "Flyana Boss" (or Bobbi LaNea, Folayan Omi, YiiiNKA, Marky Style and
> more) on Google and the runners cross the top of your results.
>
> Pick your version from the toolbar icon:
> • Flyana Boss Original: the 2023 Easter egg as it was, two runners gliding
>   across in one frozen stride.
> • Flyana Boss Fairy: low-poly Bobbi and Folayan in their current look,
>   legs and arms moving for real.
>
> Want them every time? Switch on "Show on every search" and they'll run
> after every Google search.
>
> • Works on Google in every country.
> • Clicks pass straight through the runners; they vanish when they finish.
> • Respects your system's "reduce motion" setting.
> • No data collected, no network requests, no ads.
>
> By Tarkan Rider. Made with the permission of Flyana Boss. Unofficial fan project, not
> affiliated with or endorsed by Google. Free for non-commercial use; source
> code: https://github.com/Mountainshed/flyana-boss-runners-rewished

**Category:** Lifestyle › Fun (or Entertainment)

**Language:** English

**Graphic assets:**
- Store icon (128×128): `extension/icons/icon-128.png` (the butterfly)
- Screenshots (1280×800), in this order:
  1. `store/screenshot-1-original.png`
  2. `store/screenshot-2-fairy.png`
  3. `store/screenshot-1280x800.png` (the runners on a results page)
- Small promo tile (440×280): `store/small-tile-440x280.png`
- Marquee promo tile (1400×560): `store/marquee-1400x560.png`
- The art as it was delivered (before resizing) is in `store/art/`.

**Official URL:** none. **Homepage URL:**
https://github.com/Mountainshed/flyana-boss-runners-rewished
**Support URL:**
https://github.com/Mountainshed/flyana-boss-runners-rewished/issues

## Privacy practices tab

**Single purpose:**

> Plays a short animation of Flyana Boss runners across Google Search results
> when the search is about Flyana Boss (or on every search, if the user turns
> that on).

**Permission justifications:**

- `storage`: Saves two settings the user picks in the popup: which version
  of the animation plays, and whether it plays on every search.
- Host permissions (`https://www.google.<country>/search*`, Google's search
  domains only): The content script reads the search query from the page
  address to decide whether to play the animation, and draws the animation
  on the results page. It runs on Google's country domains so it works for
  users outside the US.

**Are you using remote code?** No, I am not using remote code. (Everything
ships in the package; there are no network requests.)

**Data usage:** tick nothing. The extension doesn't collect any of the listed
data types. Then tick all three certifications:
- I do not sell or transfer user data to third parties, outside of the
  approved use cases
- I do not use or transfer user data for purposes that are unrelated to my
  item's single purpose
- I do not use or transfer user data to determine creditworthiness or for
  lending purposes

**Privacy policy URL:**
https://github.com/Mountainshed/flyana-boss-runners-rewished/blob/main/PRIVACY.md

## Distribution tab

- **Visibility:** Public (or Unlisted first, to test the store version with
  friends before everyone can find it).
- **Regions:** All regions.
- **Pricing:** Free.

## Good to know

- Google reviews every new extension; it can take a few days.
- The listing uses the artists' names and likenesses. Keep the duo's written
  permission (a message or email is fine) somewhere you can find it; if a
  reviewer or a rights holder asks, you can show it.
- Each update: bump `version` in `extension/manifest.json`, run
  `node tools/package.mjs`, and upload the new zip.

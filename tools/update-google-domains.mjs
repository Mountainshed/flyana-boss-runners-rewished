// Writes Google's country domains (tools/google-domains.txt) into the
// extension's manifest, so the runners play on google.de, google.co.uk and
// the rest, not just google.com.
//
//   node tools/update-google-domains.mjs

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "extension", "manifest.json");

const domains = readFileSync(join(root, "tools", "google-domains.txt"), "utf8")
  .split("\n")
  .filter((line) => !line.startsWith("#"))
  .join(" ")
  .split(/\s+/)
  .filter(Boolean);

for (const d of domains) {
  if (!/^[a-z]{2,3}(\.[a-z]{2,3})?$/.test(d)) throw new Error(`Doesn't look like a Google domain ending: "${d}"`);
}
const unique = [...new Set(domains)];

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
manifest.content_scripts[0].matches = unique.map((d) => `https://www.google.${d}/search*`);
manifest.web_accessible_resources[0].matches = unique.map((d) => `https://www.google.${d}/*`);
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
console.log(`Manifest now covers ${unique.length} Google domains.`);

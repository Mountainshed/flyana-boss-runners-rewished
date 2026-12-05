// Zips the extension folder for the Chrome Web Store.
//
//   node tools/package.mjs
//
// Writes dist/flyana-boss-runners-rewished-<version>.zip with manifest.json at
// the top level. Notes for developers (*.md) are left out.

import { readFileSync, readdirSync, statSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const ext = join(root, "extension");
const { version } = JSON.parse(readFileSync(join(ext, "manifest.json"), "utf8"));

const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (!name.endsWith(".md")) files.push(relative(ext, p).split("\\").join("/"));
  }
})(ext);

mkdirSync(join(root, "dist"), { recursive: true });
const out = join(root, "dist", `flyana-boss-runners-rewished-${version}.zip`);
if (existsSync(out)) rmSync(out);

// Windows ships bsdtar, which writes zips; elsewhere use zip.
if (process.platform === "win32") {
  execFileSync("C:/Windows/System32/tar.exe", ["-a", "-c", "-f", out, "-C", ext, ...files]);
} else {
  execFileSync("zip", ["-q", "-X", out, ...files], { cwd: ext });
}
console.log(`Wrote ${relative(root, out)} (${files.length} files)`);

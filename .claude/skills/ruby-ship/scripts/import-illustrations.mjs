#!/usr/bin/env node
// Imports the zip from "Download images (PNG, 4x)" in RubyLint Local.
//   node import-illustrations.mjs <zip> docs/pages/<Name>.illustrations.md
// The company route: no Figma access token. The plugin exported every
// illustration frame at 4x and wrote index.json ({ component, scale, images:
// { "<nodeId>": { file, frame } } }). This copies the PNGs to
// docs/pages/img/<Name>/ and adds them to docs/pages/img/index.json in the same
// shape export-illustrations.mjs writes, so the documentation build is unchanged.
// Every frame id of the list (table rows and "Figma frame <id>") must be in the
// zip; if one is missing, nothing is written and the script exits 1.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { listFrameIds } from "../../../../scripts/lib/illustration-ids.mjs";

const [zip, src] = process.argv.slice(2);
if (!zip || !src) {
  console.error("usage: import-illustrations.mjs <zip from RubyLint Local> docs/pages/<Name>.illustrations.md");
  process.exit(1);
}
const name = path.basename(src, ".md").replace(/\.illustrations$/, "");
const dir = path.dirname(src);

// Frame ids: the same three places export-illustrations.mjs reads (listFrameIds)
const needed = new Set(listFrameIds(fs.readFileSync(src, "utf8")));

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "rubylint-images-"));
const unzip = spawnSync("unzip", ["-o", "-q", zip, "-d", tmp], { encoding: "utf8" });
if (unzip.status !== 0) {
  console.error(`Cannot read the zip ${zip}: ${(unzip.stderr || "").trim()}`);
  process.exit(1);
}
// index.json sits at the root (RubyLint Local) or in one top-level folder (Ruby DS: images/)
const entries = fs.readdirSync(tmp, { withFileTypes: true });
const base =
  !fs.existsSync(path.join(tmp, "index.json")) && entries.length === 1 && entries[0].isDirectory()
    ? path.join(tmp, entries[0].name)
    : tmp;
const zipIndexPath = path.join(base, "index.json");
if (!fs.existsSync(zipIndexPath)) {
  console.error("The zip has no index.json. Download the images again from RubyLint Local.");
  process.exit(1);
}
const zipIndex = JSON.parse(fs.readFileSync(zipIndexPath, "utf8"));
// File names are plain names inside the zip; anything with a folder in it is refused
const images = zipIndex.images || {};
for (const [id, img] of Object.entries(images)) {
  if (!img || typeof img.file !== "string" || img.file !== path.basename(img.file) || !img.file.endsWith(".png")) {
    console.error(`The zip's index.json has an unsafe or wrong file name for ${id}. Download the images again from RubyLint Local.`);
    process.exit(1);
  }
}
const missing = [...needed].filter((id) => !images[id] || !fs.existsSync(path.join(base, images[id].file)));
if (missing.length) {
  console.error(`The zip has no image for ${missing.join(", ")}. Build those frames in RubyLint Local and download the images again.`);
  process.exit(1);
}

const outDir = path.join(dir, "img", name);
fs.mkdirSync(outDir, { recursive: true });
const indexPath = path.join(dir, "img", "index.json");
const index = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, "utf8")) : { note: "", images: {} };
index.note = "Illustrations exported from Figma as PNG at 4x (frames are 640 by 400, files 2560 by 1600; preview frames are 240 by 160, files 960 by 640). Regenerate with export-illustrations.mjs, or with Download images in RubyLint Local and import-illustrations.mjs, after a design change.";
const scale = zipIndex.scale || 4;
for (const [id, img] of Object.entries(images)) {
  const data = fs.readFileSync(path.join(base, img.file));
  fs.writeFileSync(path.join(outDir, img.file), data);
  index.images[id] = { file: `img/${name}/${img.file}`, frame: img.frame, scale };
  console.log(`img/${name}/${img.file} ${Math.round(data.length / 1024)} KB`);
}
fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + "\n");
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${Object.keys(images).length} files at ${scale}x`);

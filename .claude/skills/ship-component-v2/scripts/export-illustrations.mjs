#!/usr/bin/env node
// Exports the Figma illustration frames of one component as PNG files.
//   node export-illustrations.mjs docs/pages/<Name>.illustrations.md [scale]
//   node export-illustrations.mjs docs/pages/<Name>.md [scale]
// An illustrations list (a file ending in .illustrations.md, step 4a) is exported in full:
// every frame id it names in the do-dont table, on the anatomy line and in the Images
// table, whatever the frame is called, because the designer can link a frame drawn by hand.
// A page source keeps the older rule: the ids found in it (the "## Images" table, the
// do-dont table, the anatomy image block and the Preview column of the related
// components cards), and only frames named Do, Don't, Anatomy or Preview.
// See scripts/lib/illustration-ids.mjs. It asks the Figma REST API for a PNG of each
// at 4x (illustration frames are 640 by 400, so files are 2560 by 1600; preview
// frames are 240 by 160, so files are 960 by 640), and writes them to
// docs/pages/img/<Name>/. docs/pages/img/index.json maps each node id to its file.
// Needs FIGMA_ACCESS_TOKEN in the environment (set -a; . ./.env; set +a). The file
// key comes from docs/pages/site.config.json, not from .env. FIGMA_FILE_KEY,
// when set, is used in its place (a Figma branch in pilot mode).
// It reads the file as saved in Figma's cloud: wait a few seconds after a change.
import fs from "node:fs";
import path from "node:path";
import { readSiteConfig } from "../../../../scripts/lib/site-config.mjs";
import { listFrameIds, pageFrameIds } from "../../../../scripts/lib/illustration-ids.mjs";

const [src, scaleArg] = process.argv.slice(2);
const token = process.env.FIGMA_ACCESS_TOKEN;
if (!src || !token) {
  console.error("usage: FIGMA_ACCESS_TOKEN=... export-illustrations.mjs docs/pages/<Name>.md [scale 1-4, default 4]");
  process.exit(1);
}
const scale = Math.min(4, Math.max(1, Number(scaleArg) || 4));
const name = path.basename(src, ".md").replace(/\.illustrations$/, "");
const dir = path.dirname(src);
const configKey = readSiteConfig(dir).figmaFileKey;
const key = process.env.FIGMA_FILE_KEY || configKey;
if (process.env.FIGMA_FILE_KEY) console.log(`File key from FIGMA_FILE_KEY (${key}), not from site.config.json`);
const isList = src.endsWith(".illustrations.md");
const text = fs.readFileSync(src, "utf8");
const ids = isList ? listFrameIds(text) : pageFrameIds(text);
if (!ids.length) {
  console.error(isList
    ? "The list has no frame ids. Check the export (step 3b)."
    : `No illustration frame ids in ${src}. Copy the tables of docs/pages/${name}.illustrations.md into it (step 12a).`);
  process.exit(1);
}
const api = async (url) => {
  const res = await fetch(url, { headers: { "X-Figma-Token": token } });
  if (!res.ok) throw new Error(`Figma API ${res.status} for ${url.split("?")[0]}`);
  return res.json();
};
const slug = (s) => s.toLowerCase().replace(/don't/g, "dont").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const q = encodeURIComponent(ids.join(","));
const nodes = (await api(`https://api.figma.com/v1/files/${key}/nodes?ids=${q}&depth=1`)).nodes;
if (isList) {
  const absent = ids.filter((id) => !nodes[id]?.document);
  if (absent.length) {
    console.error(`Not found in the Figma file: ${absent.join(", ")}. Check the export (step 3b).`);
    process.exit(1);
  }
}
// A list is exported in full; a page source keeps only frames with an illustration name.
const frames = isList ? ids : ids.filter((id) => /^(Do|Don't|Anatomy|Preview) \//.test(nodes[id]?.document?.name || ""));
const skipped = ids.filter((id) => !frames.includes(id));
if (skipped.length) console.log(`skipped (not an illustration frame): ${skipped.join(", ")}`);
const images = (await api(`https://api.figma.com/v1/images/${key}?ids=${encodeURIComponent(frames.join(","))}&scale=${scale}&format=png`)).images;
const outDir = path.join(dir, "img", name);
fs.mkdirSync(outDir, { recursive: true });
const indexPath = path.join(dir, "img", "index.json");
const index = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, "utf8")) : { note: "", images: {} };
index.note = "Illustrations exported from Figma as PNG at 4x (frames are 640 by 400, files 2560 by 1600; preview frames are 240 by 160, files 960 by 640). Regenerate with export-illustrations.mjs after a design change.";
const used = new Set();
for (const id of frames) {
  if (!images[id]) throw new Error(`Figma returned no image for ${id}`);
  const title = nodes[id].document.name;
  // Frames linked by hand can share a name (or have none that slugs): the id keeps the files apart.
  let base = slug(title) || "frame";
  if (used.has(base)) base = `${base}-${id.replace(":", "-")}`;
  used.add(base);
  const file = `${base}.png`;
  const data = Buffer.from(await (await fetch(images[id])).arrayBuffer());
  fs.writeFileSync(path.join(outDir, file), data);
  index.images[id] = { file: `img/${name}/${file}`, frame: title, scale };
  console.log(`img/${name}/${file} ${Math.round(data.length / 1024)} KB`);
}
fs.writeFileSync(indexPath, JSON.stringify(index, null, 2) + "\n");
console.log(`${frames.length} files at ${scale}x`);

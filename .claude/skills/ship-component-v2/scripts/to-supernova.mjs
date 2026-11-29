#!/usr/bin/env node
// Converts a neutral documentation source into Supernova page bodies (MDX-lite).
//   node to-supernova.mjs docs/pages/<Name>.md docs/pages/supernova.config.json [out.json]
// Prints (or writes) { title, description, tabs: [{ title, mdx }] }, ready for the
// CREATE_DOC_TABBED_PAGE action or one WRITE_DOC_PAGE_CONTENT per tab.
// It writes nothing to Supernova: the caller does, after stating the credit cost.
// The source is read by the same parser and shared rules as the Docusaurus
// site (scripts/lib/doc-source.mjs, doc-rules.mjs); the conversion itself is
// scripts/lib/doc-to-supernova.mjs.
import fs from "node:fs";
import path from "node:path";
import { parseDocSource } from "../../../../scripts/lib/doc-source.mjs";
import { toSupernova } from "../../../../scripts/lib/doc-to-supernova.mjs";
import { readSiteConfig } from "../../../../scripts/lib/site-config.mjs";

const [src, configPath, outPath] = process.argv.slice(2);
if (!src || !configPath) {
  console.error("usage: to-supernova.mjs docs/pages/<Name>.md supernova.config.json [out.json]");
  process.exit(1);
}
const name = path.basename(src, ".md");
const cfg = { ...JSON.parse(fs.readFileSync(configPath, "utf8")), ...readSiteConfig(path.dirname(configPath)) };
const comp = cfg.components?.[name];
if (!comp) {
  console.error(`No entry for "${name}" under "components" in ${configPath}. Add its componentId and storybookEntityId.`);
  process.exit(1);
}
// Frames exported by export-illustrations.mjs: a preview frame must be in this
// list before its link goes to Supernova, so a mistyped node id stops here.
const exportedPath = path.join(path.dirname(src), "img", "index.json");
const images = fs.existsSync(exportedPath) ? JSON.parse(fs.readFileSync(exportedPath, "utf8")).images : {};

let result;
try {
  result = toSupernova(parseDocSource(fs.readFileSync(src, "utf8"), src), { cfg, comp, images });
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
const json = JSON.stringify(result, null, 2);
if (outPath) {
  fs.writeFileSync(outPath, json + "\n");
  const count = (json.match(/figmaUrl=/g) || []).length;
  console.log(`wrote ${outPath}: ${result.tabs.map((t) => `${t.title} (${t.mdx.split("\n").length} lines)`).join(", ")}; ${count} Figma images`);
} else {
  console.log(json);
}

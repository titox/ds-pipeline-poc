// Usage: node scripts/tokens/bridge/assemble.mjs <folder>
// The folder holds what was exported through the bridge, and only what changed:
//   <key>.json       one per exported collection (the result of export-collection.js; the file
//                    name may have the "@" or not)
//   styles.json      the result of export-styles.js
//   collections.json optional: the list of collection keys from Figma
//   removed.json     optional: an array of collection keys to drop from tokens.json. A committed
//                    collection is dropped only when it is listed here (check.mjs prints the line).
// A collection or the styles that are not in the folder keep their committed content. The order
// of the current files is kept (Figma lists items in the order of its panels), so a diff shows
// only real changes and anything new comes last.
// Writes scripts/tokens/tokens.json (2-space JSON, trailing newline) and scripts/tokens/styles.json
// (2-space JSON, no trailing newline), the same formatting as the files in the repository.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assemblePartial, keepOrder } from "../../lib/token-assemble.mjs";

const folder = process.argv[2];
if (!folder) {
  console.error("Usage: node scripts/tokens/bridge/assemble.mjs <folder>");
  process.exit(1);
}

const tokensDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
// figma_execute wraps what the code returns in { result: ... }; accept saved results with or without it.
const unwrap = (value) => (value && typeof value === "object" && !Array.isArray(value) && "result" in value ? value.result : value);
const readJSON = (file) => unwrap(JSON.parse(fs.readFileSync(path.join(folder, file), "utf8")));
const readCurrent = (file) => JSON.parse(fs.readFileSync(path.join(tokensDir, file), "utf8"));

const order = fs.existsSync(path.join(folder, "collections.json"))
  ? [readJSON("collections.json")].flat().flatMap((item) => item.collections ?? item)
  : undefined;

const removed = fs.existsSync(path.join(folder, "removed.json")) ? readJSON("removed.json") : [];
if (!Array.isArray(removed) || !removed.every((key) => typeof key === "string")) {
  throw new Error("removed.json must be an array of collection keys");
}

// Every other .json file with a collection key ("@...") at its top level is an exported collection.
const parts = fs
  .readdirSync(folder)
  .filter((name) => name.endsWith(".json") && !["collections.json", "styles.json", "removed.json"].includes(name))
  .map((name) => readJSON(name))
  .filter((part) => Object.keys(part).every((key) => key.startsWith("@")));

const tokens = assemblePartial(readCurrent("tokens.json"), parts, order, removed);
removed.forEach((key) => console.log(`Dropped collection ${key}`));
const stylesCurrent = readCurrent("styles.json");
let styles = stylesCurrent;
if (fs.existsSync(path.join(folder, "styles.json"))) {
  const fresh = readJSON("styles.json");
  if (!Array.isArray(fresh)) throw new Error("styles.json in the folder must be an array of styles");
  styles = keepOrder(fresh, stylesCurrent);
}

fs.writeFileSync(path.join(tokensDir, "tokens.json"), JSON.stringify(tokens, null, 2) + "\n");
fs.writeFileSync(path.join(tokensDir, "styles.json"), JSON.stringify(styles, null, 2));
console.log(
  `Wrote tokens.json (${parts.length} of ${Object.keys(tokens).length} collections from the folder) and styles.json (${styles === stylesCurrent ? "kept" : "from the folder"})`,
);

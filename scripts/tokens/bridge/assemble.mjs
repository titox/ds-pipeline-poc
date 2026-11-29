// Usage: node scripts/tokens/bridge/assemble.mjs <folder>
// The folder holds what was exported through the bridge, and only what changed:
//   <key>.json       one per exported collection (the result of export-collection.js; the file
//                    name may have the "@" or not)
//   styles.json      the result of export-styles.js
//   collections.json optional: the list of collection keys from Figma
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
const readJSON = (file) => JSON.parse(fs.readFileSync(path.join(folder, file), "utf8"));
const readCurrent = (file) => JSON.parse(fs.readFileSync(path.join(tokensDir, file), "utf8"));

const order = fs.existsSync(path.join(folder, "collections.json"))
  ? [readJSON("collections.json")].flat().flatMap((item) => item.collections ?? item)
  : undefined;

// Every other .json file with a collection key ("@...") at its top level is an exported collection.
const parts = fs
  .readdirSync(folder)
  .filter((name) => name.endsWith(".json") && name !== "collections.json" && name !== "styles.json")
  .map((name) => readJSON(name))
  .filter((part) => Object.keys(part).every((key) => key.startsWith("@")));

const tokens = assemblePartial(readCurrent("tokens.json"), parts, order);
const stylesCurrent = readCurrent("styles.json");
const styles = fs.existsSync(path.join(folder, "styles.json"))
  ? keepOrder(readJSON("styles.json"), stylesCurrent)
  : stylesCurrent;

fs.writeFileSync(path.join(tokensDir, "tokens.json"), JSON.stringify(tokens, null, 2) + "\n");
fs.writeFileSync(path.join(tokensDir, "styles.json"), JSON.stringify(styles, null, 2));
console.log(
  `Wrote tokens.json (${parts.length} of ${Object.keys(tokens).length} collections from the folder) and styles.json (${fs.existsSync(path.join(folder, "styles.json")) ? "from the folder" : "kept"})`,
);

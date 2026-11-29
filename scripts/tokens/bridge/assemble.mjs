// Usage: node scripts/tokens/bridge/assemble.mjs <folder>
// The folder holds collections.json (the list of collection keys, in order), one <key>.json
// per collection (the result of export-collection.js, without the "@" in the file name
// or with it, both are accepted) and styles.json (the result of export-styles.js).
// Writes scripts/tokens/tokens.json (2-space JSON, trailing newline) and scripts/tokens/styles.json
// (2-space JSON, no trailing newline), the same formatting as the files in the repository.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { assembleTokens, keepOrder } from "../../lib/token-assemble.mjs";

const folder = process.argv[2];
if (!folder) {
  console.error("Usage: node scripts/tokens/bridge/assemble.mjs <folder>");
  process.exit(1);
}

const tokensDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const readJSON = (file) => JSON.parse(fs.readFileSync(path.join(folder, file), "utf8"));

let keys = readJSON("collections.json");
if (!Array.isArray(keys)) keys = keys.collections;

const parts = keys.map((key) => {
  const file = [`${key}.json`, `${key.replace(/^@/, "")}.json`].find((name) =>
    fs.existsSync(path.join(folder, name)),
  );
  if (!file) throw new Error(`Missing collection file for ${key} in ${folder}`);
  return readJSON(file);
});

// Figma lists collections, variables and styles in the order of its panels. The files in the
// repository keep an older order, so the current files are the reference for the order: a diff
// then shows only real changes, and anything new comes last.
const readCurrent = (file) => {
  const target = path.join(tokensDir, file);
  return fs.existsSync(target) ? JSON.parse(fs.readFileSync(target, "utf8")) : undefined;
};
const tokens = keepOrder(assembleTokens(parts, keys), readCurrent("tokens.json"));
const styles = keepOrder(readJSON("styles.json"), readCurrent("styles.json"));
fs.writeFileSync(path.join(tokensDir, "tokens.json"), JSON.stringify(tokens, null, 2) + "\n");
fs.writeFileSync(path.join(tokensDir, "styles.json"), JSON.stringify(styles, null, 2));
console.log(`Wrote tokens.json (${keys.length} collections) and styles.json`);

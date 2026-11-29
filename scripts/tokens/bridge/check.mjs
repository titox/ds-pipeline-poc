// Usage: node scripts/tokens/bridge/check.mjs <result.json>
// <result.json> is the result of export-hashes.js, run through figma_execute and saved by the
// assistant. Compares it with scripts/tokens/tokens.json and styles.json and prints one line per
// collection (same, changed, new, removed) and one for the styles.
// Exit code: 0 everything is the same, 1 something changed, 2 malformed input.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compareHashes, hashesOf } from "../../lib/token-hash.mjs";

const file = process.argv[2];
if (!file) {
  console.error("Usage: node scripts/tokens/bridge/check.mjs <result.json>");
  process.exit(2);
}

let live;
try {
  live = JSON.parse(fs.readFileSync(file, "utf8"));
  // figma_execute wraps the returned value in { result: ... }; accept both.
  if (live && live.result && live.result.collections) live = live.result;
  const valid = (item) => item && typeof item.hash === "string" && typeof item.count === "number";
  if (!live || typeof live.collections !== "object" || live.collections === null ||
      !Object.values(live.collections).every(valid) || !valid(live.styles)) {
    throw new Error("expected { collections: { <key>: { hash, count } }, styles: { hash, count } }");
  }
} catch (error) {
  console.error(`Malformed input ${file}: ${error.message}`);
  process.exit(2);
}

const tokensDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const readCurrent = (name) => JSON.parse(fs.readFileSync(path.join(tokensDir, name), "utf8"));
const rows = compareHashes(live, hashesOf(readCurrent("tokens.json"), readCurrent("styles.json")));

for (const row of rows) {
  const counts = row.state === "removed" ? `${row.committed.count} tokens committed`
    : row.name === "styles" ? `${row.live.count} styles`
    : `${row.live.count} tokens`;
  console.log(`${row.name.padEnd(24)} ${row.state.padEnd(8)} ${counts}`);
}
const changed = rows.filter((row) => row.state !== "same");
const removedKeys = rows.filter((row) => row.state === "removed").map((row) => row.name);
if (removedKeys.length > 0) {
  console.log(`To drop ${removedKeys.join(", ")} put this in removed.json in the folder: ${JSON.stringify(removedKeys)}`);
}
console.log(changed.length === 0 ? "Everything is the same: nothing to sync." : `${changed.length} to sync.`);
process.exit(changed.length === 0 ? 0 : 1);

#!/usr/bin/env node
// Writes the illustrations list of one component from its version 4 RubyLint contract.
//   node illustrations-from-contract.mjs docs/components/<Name>.contract.json [--check]
// --check only reports: it prints the summary and exits 0, or prints what is missing and exits 1.
// --check accepts any JSON file (the export before it is copied).
// Without --check it takes only a file ending in .contract.json (the copy in docs/components/),
// writes docs/pages/<Name>.illustrations.md, relative to the current folder, and prints the path.
import fs from "node:fs";
import path from "node:path";
import { illustrationsOf } from "../../../../scripts/lib/contract.mjs";
import { illustrationsMarkdown } from "../../../../scripts/lib/illustrations-from-contract.mjs";

const args = process.argv.slice(2);
const check = args.includes("--check");
const file = args.find((a) => !a.startsWith("--"));
if (!file) {
  console.error("usage: illustrations-from-contract.mjs docs/components/<Name>.contract.json [--check]");
  process.exit(1);
}
if (!check && !file.endsWith(".contract.json")) {
  console.error("Give the contract in docs/components/, for example docs/components/Switch-Field.contract.json.");
  process.exit(1);
}

let contract;
try {
  contract = JSON.parse(fs.readFileSync(file, "utf8"));
} catch (e) {
  console.error(`Cannot read ${file}: ${e.message}`);
  process.exit(1);
}

const result = illustrationsOf(contract);
if (!result.ok) {
  console.error(result.missing.join("\n"));
  process.exit(1);
}
if (check) {
  const { pairs, anatomy } = contract.illustrations;
  console.log(`Illustrations complete: ${pairs.length} pairs, anatomy with ${anatomy.parts.length} parts`);
  process.exit(0);
}
const name = path.basename(file).replace(/\.contract\.json$/, "");
const out = path.join("docs/pages", `${name}.illustrations.md`);
fs.writeFileSync(out, illustrationsMarkdown(contract));
console.log(out);

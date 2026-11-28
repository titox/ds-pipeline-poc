// Code syntax names against src/theme.css. Run with:
//   npm run code-syntax -- <variables.json> [--prefix sds] [--drop-top-group]
// The JSON is an array of { name, collection?, codeSyntax? }.
// Exit code 0: every name exists and is unique. 1: names missing or ambiguous.
// 2: wrong arguments, unreadable file, empty array or a wrong-shaped entry.
import fs from "node:fs";
import path from "node:path";
import { checkCodeSyntax } from "./lib/code-syntax.mjs";

const usage = "Usage: npm run code-syntax -- <variables.json> [--prefix sds] [--drop-top-group]";
const fail = (message) => {
  console.error(message);
  process.exit(2);
};

const args = process.argv.slice(2);
let file = null;
let prefix = "";
let dropTopGroup = false;
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--prefix") {
    prefix = args[++i];
    if (prefix === undefined || prefix.startsWith("--")) fail(usage);
  } else if (args[i] === "--drop-top-group") dropTopGroup = true;
  else if (args[i].startsWith("--") || file) fail(usage);
  else file = args[i];
}
if (!file) fail(usage);

let variables;
let themeCss;
try {
  variables = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(variables)) throw new Error("the JSON is not an array");
  themeCss = fs.readFileSync(path.resolve(import.meta.dirname, "..", "src", "theme.css"), "utf8");
} catch (error) {
  fail(`Cannot read input: ${error.message}`);
}
if (variables.length === 0) fail("The JSON array is empty: dump the local variables of the file.");
variables.forEach((entry, index) => {
  if (!entry || typeof entry !== "object" || typeof entry.name !== "string" || !entry.name) {
    fail(`Entry ${index} has no string name.`);
  }
});

const result = checkCodeSyntax({ variables, themeCss, prefix, dropTopGroup });
console.log(`set: ${result.set}`);
console.log(`matching: ${result.matching.length}`);
console.log(`missing: ${result.missing.length}`);
for (const m of result.missing) console.log(`  ${m.variable} -> ${m.name}`);
console.log(`ambiguous: ${result.ambiguous.length}`);
for (const a of result.ambiguous) console.log(`  ${a.variable} -> ${a.name}`);
process.exit(result.missing.length || result.ambiguous.length ? 1 : 0);

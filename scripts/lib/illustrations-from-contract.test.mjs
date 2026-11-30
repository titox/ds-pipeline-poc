import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { illustrationsMarkdown } from "./illustrations-from-contract.mjs";
import { parseDocSource } from "./doc-source.mjs";

const sample = JSON.parse(fs.readFileSync(new URL("./fixtures/Sample-Field.contract.json", import.meta.url), "utf8"));
const md = illustrationsMarkdown(sample);

test("heading and intro", () => {
  assert.match(md, /^# Sample Field: illustrations\n/);
  assert.match(md, /Frames on the Figma page "Docs \/ Sample Field" \(section 100:1\), made by the designer in the RubyLint plugin\. Exported on 30 November 2026\./);
});
test("the do-dont table has the block comment, the sources and three cells per row", () => {
  assert.match(md, /## Do and don't\n\n<!-- block: do-dont -->\n<!-- Sources: the designer's pairs in the RubyLint export\. Pair 1: ".+"\. Pair 2: /);
  assert.match(md, /\| Use it for A \\\| B choices\. \| .+ \| 100:2, 100:3 \|/);
});
test("a line break in a text becomes a space", () => {
  const c = structuredClone(sample); c.illustrations.pairs[0].dont.text = "One.\nTwo.";
  assert.match(illustrationsMarkdown(c), /\| One\. Two\. \|/);
});
test("anatomy block and parts", () => {
  assert.match(md, /## Anatomy\n\n<!-- block: image -->\n.+ Figma frame 100:8\n\n1\. \*\*.+:\*\* .+\n2\. \*\*.+ \(optional\):\*\* /);
});
test("images table lists the six pair frames with their alt", () => {
  assert.match(md, /## Images\n/);
  assert.equal((md.match(/^\| 100:[2-7] \| .+ \|$/gm) || []).length, 6);
});
test("the parser of the site reads the result", () => {
  const front = "---\ncomponent: Sample Field\nfigmaNode: \"1:2\"\nstorybook: sds-sample--story-sample-field\nsource: src/ui/Sample/Sample.tsx\nsummary: Sample Field is a small field used to test the parser.\nupdated: 2026-11-29\n---\n\n";
  // The list is material for a page: its sections go under a tab as ### sections, "## Images" stays top level.
  const body = md.split("\n").slice(1).join("\n").replace(/^## (Do and don't|Anatomy)$/gm, "### $1");
  const doc = parseDocSource(`${front}## Tab: Usage\n${body}`, "x.md");
  assert.equal(Object.keys(doc.alts).length, 6);
});
test("an incomplete contract throws the missing lines", () => {
  assert.throws(() => illustrationsMarkdown({ contractVersion: 3 }), /version 3/);
});

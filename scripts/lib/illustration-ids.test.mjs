import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { listFrameIds, pageFrameIds } from "./illustration-ids.mjs";
import { illustrationsMarkdown } from "./illustrations-from-contract.mjs";

const sample = JSON.parse(fs.readFileSync(new URL("./fixtures/Sample-Field.contract.json", import.meta.url), "utf8"));

// A list as step 4a writes it, with one frame linked by hand (12:345, any name) and short ids.
const list = `# Sample Field: illustrations

Frames on the Figma page "Docs / Sample Field" (section 4012:1), made by the designer in the RubyLint plugin. Exported on 30 November 2026.

## Do and don't

<!-- block: do-dont -->
<!-- Sources: the designer's pairs in the RubyLint export. Pair 1: "Usage: see 3:4 of the guide". -->
| Do | Don't | Figma frame |
|---|---|---|
| Use it for A \\| B choices. | Use it for 7:30 times. | 4012:7, 12:345 |
| Keep labels short. | Write long labels. | 4012:20, 4012:21 |

## Anatomy

<!-- block: image -->
A Sample Field with two numbered markers: 1 label, 2 hint. Figma frame 4012:30

1. **Label:** the text, shown at 16:9.

## Images

Alternative text for the illustrations. They are frames on the Figma page "Docs / Sample Field".

| Node | Alt |
|---|---|
| 4012:7 | A field |
| 12:345 | A frame the designer drew by hand |
| 4012:20 | Short labels |
| 4012:21 | Long labels |
| 4012:40 | A row only in the Images table |
`;

test("a list: every frame it names, a hand-linked one and short ids included", () => {
  assert.deepEqual(listFrameIds(list), ["4012:7", "12:345", "4012:20", "4012:21", "4012:30", "4012:40"]);
});
test("a list: the section id of the intro line is not collected", () => {
  assert.ok(!listFrameIds(list).includes("4012:1"));
});
test("a list: ids outside the three places are not collected", () => {
  for (const id of ["3:4", "7:30", "16:9"]) assert.ok(!listFrameIds(list).includes(id), id);
});
test("a list: a row only in the Images table is collected", () => {
  const onlyImages = list.replace(/<!-- block: do-dont -->[\s\S]*?\n\n/, "").replace(/Figma frame 4012:30/, "");
  assert.deepEqual(listFrameIds(onlyImages), ["4012:7", "12:345", "4012:20", "4012:21", "4012:40"]);
});
test("a list written from the fixture gives its seven frames and not the section", () => {
  assert.deepEqual(listFrameIds(illustrationsMarkdown(sample)).sort(), ["100:2", "100:3", "100:4", "100:5", "100:6", "100:7", "100:8"]);
});
test("a list with no ids gives none", () => {
  assert.deepEqual(listFrameIds("# Empty\n\n## Images\n\n| Node | Alt |\n|---|---|\n"), []);
});
test("a page source keeps the older ids, adds short ones in the three places and leaves out figmaNode", () => {
  const page = `---\nfigmaNode: "9762:1902"\n---\n\nNode 9762:1902 in the Figma file. Contrast 16.67:1.\n\n${list.split("\n").slice(4).join("\n")}\n| Figma preview | Switch Group | Stacks. | Page Switch Group | Node 3228:14240 |\n`;
  const ids = pageFrameIds(page);
  for (const id of ["4012:7", "12:345", "4012:30", "4012:40", "3228:14240"]) assert.ok(ids.includes(id), id);
  assert.ok(!ids.includes("9762:1902"));
  assert.ok(!ids.includes("67:1"));
});

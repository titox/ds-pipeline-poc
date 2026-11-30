// parseDocSource, run on the fixture and on small inline sources.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseDocSource } from "./doc-source.mjs";

const fixture = fs.readFileSync(new URL("./fixtures/Sample-Field.md", import.meta.url), "utf8");
const doc = parseDocSource(fixture, "Sample-Field.md");
const tab = (n) => doc.tabs[n];
const find = (n, pred) => tab(n).blocks.find(pred);

const FRONT = `---
component: X
figmaNode: "1:1"
storybook: s
source: a.tsx
summary: One.
updated: 2026-11-29
---
`;

test("front matter goes into meta", () => {
  assert.deepEqual(doc.meta, {
    component: "Sample Field",
    figmaNode: "1:2",
    storybook: "sds-sample--story-sample-field",
    source: "src/ui/Sample/Sample.tsx",
    summary: "Sample Field is a small field used to test the parser.",
    updated: "2026-11-29",
    draft: false,
  });
});

test("draft: true in the front matter gives meta.draft true; any other value is an error", () => {
  const body = "## Tab: Usage\n\nText.\n";
  const withDraft = (v) => FRONT.replace("---\n", `---\ndraft: ${v}\n`) + body;
  assert.equal(parseDocSource(withDraft("true"), "X.md").meta.draft, true);
  assert.equal(parseDocSource(withDraft("false"), "X.md").meta.draft, false);
  assert.equal(parseDocSource(FRONT + body, "X.md").meta.draft, false);
  assert.throws(() => parseDocSource(withDraft("yes"), "X.md"), /X\.md:2: front matter key "draft" must be true or false/);
});

test("the Images table goes into alts", () => {
  assert.deepEqual(doc.alts, { "10:1": "First illustration", "10:2": "Second illustration" });
});

test("three tabs with their titles in order", () => {
  assert.deepEqual(doc.tabs.map((t) => t.title), ["Usage", "Design", "Code and accessibility"]);
});

test("the top comment and the Images section produce no block", () => {
  assert.deepEqual(tab(0).blocks[0], { type: "heading", level: 3, text: "Status" });
  assert.equal(doc.tabs.flatMap((t) => t.blocks).some((b) => JSON.stringify(b).includes("Neutral source")), false);
});

test("heading", () => assert.deepEqual(tab(0).blocks[0], { type: "heading", level: 3, text: "Status" }));

test("status keeps inline Markdown", () => {
  assert.deepEqual(find(0, (b) => b.type === "status"), {
    type: "status",
    head: ["Area", "Status", "Detail"],
    rows: [["Design", "Ready", "Ten variants."], ["Review", "Passed", "**All** pass."]],
  });
});

test("paragraph joins its lines and keeps inline Markdown", () => {
  assert.deepEqual(find(0, (b) => b.type === "paragraph"), {
    type: "paragraph",
    text: "Sample Field is a field with `code` and a [link](https://example.test). It continues on a second line.",
  });
});

test("cards", () => {
  assert.deepEqual(find(0, (b) => b.type === "cards"), {
    type: "cards",
    head: ["Logo", "Title", "Subtitle", "Target"],
    rows: [["Figma", "Sample Field", "Figma component set", "Node 1:2"]],
  });
});

test("unordered and ordered lists", () => {
  const lists = tab(0).blocks.filter((b) => b.type === "list");
  assert.deepEqual(lists[0], { type: "list", ordered: false, items: ["One thing.", "Another thing with `code`."] });
  assert.deepEqual(lists[1], { type: "list", ordered: true, start: 1, items: ["First step.", "Second step."] });
});

test("do-dont, with a source note between marker and table", () => {
  assert.deepEqual(find(0, (b) => b.type === "do-dont"), {
    type: "do-dont",
    head: ["Do", "Don't", "Figma frame"],
    rows: [["Do this.", "Don't do that.", "10:1, 10:2"]],
  });
});

test("callout and contact", () => {
  assert.deepEqual(find(0, (b) => b.type === "callout"), { type: "callout", text: "Ask the team." });
  assert.deepEqual(find(0, (b) => b.type === "contact"), {
    type: "contact",
    title: "Contact the team",
    subtitle: "Microsoft Teams channel",
    href: "placeholder link",
  });
});

test("image, with and without an exported file", () => {
  const images = tab(1).blocks.filter((b) => b.type === "image");
  assert.deepEqual(images[0], { type: "image", alt: "A Sample Field with two numbered markers", node: "10:1" });
  assert.deepEqual(images[1], { type: "image", alt: "Exported illustration", node: "10:2", file: "img/Sample-Field/10-2.png" });
});

test("a plain table, with an escaped pipe kept as written", () => {
  assert.deepEqual(find(1, (b) => b.type === "table"), {
    type: "table",
    head: ["Value", "What it shows"],
    rows: [["One", "The first."], ["Two", "The second, with a pipe \\| in it."]],
  });
});

test("tabs-in-page holds a table per tab", () => {
  assert.deepEqual(find(1, (b) => b.type === "tabs-in-page"), {
    type: "tabs-in-page",
    tabs: [
      { title: "Colour", blocks: [{ type: "table", head: ["Part", "Token"], rows: [["Label", "`Text/Default/Default`"]] }] },
      { title: "All states", blocks: [{ type: "table", head: ["Part", "Token"], rows: [["Radius", "`Radius/Full`"]] }] },
    ],
  });
});

test("code with a marker, and fenced code without one", () => {
  const codes = tab(2).blocks.filter((b) => b.type === "code");
  assert.deepEqual(codes[0], { type: "code", lang: "tsx", text: 'import { SampleField } from "primitives";' });
  assert.deepEqual(codes[1], { type: "code", lang: "", text: "# not a heading\nplain" });
});

test("storybook", () => {
  assert.deepEqual(find(2, (b) => b.type === "storybook"), { type: "storybook", id: "sds-sample--story-sample-field" });
});

test("changelog", () => {
  assert.deepEqual(find(2, (b) => b.type === "changelog"), {
    type: "changelog",
    head: ["Date", "Version", "Notes"],
    rows: [["29 November 2026", "Unreleased", "First note."]],
  });
});

test("a #### heading outside tabs-in-page is a level 4 heading", () => {
  const d = parseDocSource(`${FRONT}\n## Tab: A\n\n#### Deep\n`, "A.md");
  assert.deepEqual(d.tabs[0].blocks, [{ type: "heading", level: 4, text: "Deep" }]);
});

test("an unknown marker throws with the line", () => {
  const src = fixture.replace("<!-- block: callout -->", "<!-- block: banana -->");
  const line = src.split("\n").findIndex((l) => l.includes("banana")) + 1;
  assert.throws(() => parseDocSource(src, "Sample-Field.md"), { message: `Sample-Field.md:${line}: unknown block "banana"` });
});

test("text before the first tab throws with the line", () => {
  const src = `${FRONT}\nStray text.\n\n## Tab: A\n`;
  assert.throws(() => parseDocSource(src, "Sample-Field.md"), { message: /^Sample-Field\.md:10: unexpected text before the first tab/ });
});

test("a table marker without a table throws", () => {
  const src = `${FRONT}\n## Tab: A\n\n<!-- block: status -->\nJust words.\n`;
  assert.throws(() => parseDocSource(src, "A.md"), { message: 'A.md:13: block "status" needs a table' });
});

test("missing front matter throws", () => {
  assert.throws(() => parseDocSource("## Tab: A\n", "A.md"), { message: "A.md:1: front matter is missing" });
});

test("an ordered list keeps the number it starts at", () => {
  const d = parseDocSource(`${FRONT}\n## Tab: A\n\n3. Third.\n4. Fourth.\n`, "A.md");
  assert.deepEqual(d.tabs[0].blocks[0], { type: "list", ordered: true, start: 3, items: ["Third.", "Fourth."] });
});

test("contact: the link is the original text after the second comma", () => {
  const d = parseDocSource(`${FRONT}\n## Tab: A\n\n<!-- block: contact -->\nContact us, Teams, https://chat.example.test/a,b?x=1,2\n`, "A.md");
  assert.deepEqual(d.tabs[0].blocks[0], { type: "contact", title: "Contact us", subtitle: "Teams", href: "https://chat.example.test/a,b?x=1,2" });
  assert.throws(() => parseDocSource(`${FRONT}\n## Tab: A\n\n<!-- block: contact -->\nOnly, two\n`, "B.md"), /B\.md:\d+: contact needs/);
});

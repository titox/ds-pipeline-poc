// isDraft, isPageSource and splitDrafts: which documentation sources the site publishes.
import { test } from "node:test";
import assert from "node:assert/strict";
import { isDraft, isPageSource, splitDrafts } from "./drafts.mjs";

const doc = (component, draft) => ({ meta: { component, draft }, alts: {}, tabs: [] });

test("a source is a draft only when its meta says draft: true", () => {
  assert.equal(isDraft(doc("Button", true)), true);
  assert.equal(isDraft(doc("Button", false)), false);
  assert.equal(isDraft({ meta: { component: "Button" } }), false);
});

test("a page source has front matter with a component key", () => {
  assert.equal(isPageSource("---\ncomponent: Button\n---\n"), true);
  assert.equal(isPageSource("---\r\ndraft: true\r\ncomponent: Button\r\n---\r\n"), true);
  assert.equal(isPageSource("# Notes\n"), false);
  assert.equal(isPageSource("---\ntitle: Notes\n---\n"), false);
});

test("drafts are set apart from the pages, each with its image folder", () => {
  const { pages, drafts } = splitDrafts([
    { file: "Button.md", doc: doc("Button", true) },
    { file: "Input-Field.md", doc: doc("Input Field", false) },
  ]);
  assert.deepEqual(pages.map((p) => [p.file, p.imageFolder]), [["Input-Field.md", "Input-Field"]]);
  assert.deepEqual(drafts.map((d) => [d.file, d.imageFolder, d.doc.meta.component]), [["Button.md", "Button", "Button"]]);
});

test("a path in the file name is ignored for the image folder", () => {
  const { pages } = splitDrafts([{ file: "docs/pages/Radio-Field.md", doc: doc("Radio Field", false) }]);
  assert.equal(pages[0].imageFolder, "Radio-Field");
});

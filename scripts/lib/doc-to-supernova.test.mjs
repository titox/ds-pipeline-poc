// toSupernova and the shared reading rules, on small inline sources.
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDocSource } from "./doc-source.mjs";
import { toSupernova } from "./doc-to-supernova.mjs";
import { contactOf } from "./doc-rules.mjs";

const site = { figmaFileKey: "KEY", storybookBase: "https://example.test/sb", repoBase: "https://example.test/repo/", contactHref: "https://teams.example.test/" };
const ctx = { cfg: { ...site, healthPropertyIds: ["P1"], logos: {} }, comp: { componentId: "C1", storybookEntityId: "E1" }, images: { "9:9": { file: "img/X/p.png" } } };
const FRONT = `---
component: Sample Field
figmaNode: "1:2"
storybook: s
source: a.tsx
summary: One.
updated: 2026-11-29
---

## Tab: Usage
`;
const convert = (body) => toSupernova(parseDocSource(`${FRONT}\n${body}\n`, "X.md"), ctx).tabs[0].mdx;

test("status: the health chips, then every row as a table, under the Status heading", () => {
  const mdx = convert(`### Status

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | Ten variants. |
| React | Ready | Matches. |

### What it is

First line
second line.`);
  assert.ok(
    mdx.startsWith(
      '## Status\n\n<SNComponentHealth component="C1" selectedPropertyIds={["P1"]} />\n\n<SNTable showBorder highlightHeaderRow highlightHeaderColumn={false}>\n  <SNTableRow>\n    <SNTableCell>\n      Area\n    </SNTableCell>',
    ),
  );
  assert.ok(mdx.includes("    <SNTableCell>\n      Ten variants.\n    </SNTableCell>"));
  assert.ok(mdx.endsWith("</SNTable>\n\n## What it is\n\nFirst line second line.\n"));
});

test("cards: a preview frame that was not exported stops the conversion", () => {
  assert.throws(
    () =>
      convert(`<!-- block: cards -->
| Logo | Title | Subtitle | Target | Preview |
|---|---|---|---|---|
| Figma | A | B | Node 1:2 | Node 8:8 |`),
    /^Error: Sample Field: preview frame not exported yet: 8:8\. Run export-illustrations\.mjs first\.$/,
  );
});

test("the output keeps the shape the Supernova write expects", () => {
  const out = toSupernova(parseDocSource(`${FRONT}\nText.\n`, "X.md"), ctx);
  assert.deepEqual(Object.keys(out), ["title", "description", "tabs"]);
  assert.deepEqual(out.tabs, [{ title: "Usage", mdx: "Text.\n" }]);
});

test("contactOf: placeholder, real address, unsafe link and no contactHref", () => {
  const b = (href) => ({ title: "T", subtitle: "S", href });
  assert.deepEqual(contactOf(site, b("placeholder link")), { title: "T", subtitle: "S (placeholder link)", href: "https://teams.example.test/" });
  assert.deepEqual(contactOf(site, b("mailto:team@example.test")), { title: "T", subtitle: "S", href: "mailto:team@example.test" });
  assert.equal(contactOf(site, b("javascript:alert(1)")).href, "https://teams.example.test/");
  assert.equal(contactOf({}, b("placeholder")).href, null);
});

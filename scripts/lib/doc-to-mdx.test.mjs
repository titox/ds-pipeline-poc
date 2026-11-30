// toMdx and slugOf, run on the fixture and on small inline sources.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseDocSource } from "./doc-source.mjs";
import { toMdx, slugOf } from "./doc-to-mdx.mjs";

const fixture = fs.readFileSync(new URL("./fixtures/Sample-Field.md", import.meta.url), "utf8");
const site = {
  figmaFileKey: "KEY",
  storybookBase: "https://example.test/storybook",
  repoBase: "https://example.test/repo/blob/main/",
  destinations: ["docusaurus"],
};
const images = {
  "10:1": { file: "img/Sample-Field/do-this.png" },
  "10:2": { file: "img/Sample-Field/dont-that.png" },
};
const ctx = { site, images, slug: "sample-field" };
const mdx = toMdx(parseDocSource(fixture, "Sample-Field.md"), ctx);

const FRONT = `---
component: Sample Field
figmaNode: "1:2"
storybook: s
source: a.tsx
summary: One.
updated: 2026-11-29
---
`;
const convert = (body, c = ctx) => toMdx(parseDocSource(`${FRONT}\n## Tab: Usage\n\n${body}\n`, "X.md"), c);

test("slugOf", () => {
  assert.equal(slugOf("Radio Field"), "radio-field");
  assert.equal(slugOf("Input Field"), "input-field");
});

test("front matter and tabs", () => {
  assert.ok(mdx.startsWith('---\ntitle: "Sample Field"\ndescription: "Sample Field is a small field used to test the parser."\nslug: "/sample-field"\n---\n'));
  assert.match(mdx, /<DocTabs>\n\n<DocTab title="Usage">\n\n/);
  assert.match(mdx, /<\/DocTab>\n\n<DocTab title="Design">/);
  assert.match(mdx, /<\/DocTab>\n\n<\/DocTabs>\n$/);
});

test("headings move one level down", () => {
  assert.match(mdx, /\n## Status\n/);
  assert.match(mdx, /\n### Colour\n|<InPageTab title="Colour">/);
});

test("status block", () => {
  assert.match(
    mdx,
    /<StatusChips rows=\{\[\{"area":"Design","status":"Ready","detail":"Ten variants\."\},\{"area":"Review","status":"Passed","detail":"\*\*All\*\* pass\."\}\]\} \/>/,
  );
});

test("paragraph keeps inline Markdown", () => {
  assert.match(mdx, /Sample Field is a field with `code` and a \[link\]\(https:\/\/example\.test\)\. It continues on a second line\./);
});

test("cards: the three kinds of target", () => {
  const out = convert(`### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Sample Field | Figma component set | Node 1:2 |
| Storybook | Stories | In Storybook | Story \`sds-x--y\` |
| Code | Source | The file | \`src/ui/Sample/Sample.tsx\` |
`);
  assert.ok(
    out.includes(
      '<LinkCards cards={[{"logo":"figma","title":"Sample Field","subtitle":"Figma component set","href":"https://www.figma.com/design/KEY/?node-id=1-2"},' +
        '{"logo":"storybook","title":"Stories","subtitle":"In Storybook","href":"https://example.test/storybook/?path=/story/sds-x--y"},' +
        '{"logo":"code","title":"Source","subtitle":"The file","href":"https://example.test/repo/blob/main/src/ui/Sample/Sample.tsx"}]} />',
    ),
  );
});

test("cards: a row with a preview gets the exported image", () => {
  const out = convert(
    `### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target | Preview |
|---|---|---|---|---|
| Figma preview | Other Field | For other things. | Story \`sds-x--y\` | Node 9:9 |
| Figma preview | Plain Field | No picture. | Story \`sds-x--z\` | |
`,
    { ...ctx, images: { "9:9": { file: "img/Sample-Field/preview-other-field.png" } } },
  );
  assert.ok(out.includes('"href":"https://example.test/storybook/?path=/story/sds-x--y","image":"/img/Sample-Field/preview-other-field.png"}'));
  assert.ok(out.includes('"href":"https://example.test/storybook/?path=/story/sds-x--z"}'));
});

test("cards: a preview that was not exported stops the build", () => {
  assert.throws(
    () =>
      convert(`### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target | Preview |
|---|---|---|---|---|
| Figma preview | Other Field | For other things. | Story \`sds-x--y\` | Node 8:8 |
`),
    /no exported image for node 8:8/,
  );
});

test("label lines become headings and lists stay lists", () => {
  assert.match(mdx, /\n### Use it for\n\n- One thing\.\n- Another thing with `code`\.\n/);
  assert.match(mdx, /\n### Not for this\n\n1\. First step\.\n2\. Second step\.\n/);
});

test("do-dont block", () => {
  assert.ok(
    mdx.includes(
      '<DoDont pairs={[{"doText":"Do this.","dontText":"Don\'t do that.","doImage":"/img/Sample-Field/do-this.png","dontImage":"/img/Sample-Field/dont-that.png","doAlt":"First illustration","dontAlt":"Second illustration"}]} />',
    ),
  );
});

test("do-dont with a node missing from the index throws", () => {
  const src = `${FRONT.replace("component: Sample Field", "component: Radio Field")}\n## Tab: U\n\n<!-- block: do-dont -->\n| Do | Don't | Figma frame |\n|---|---|---|\n| a | b | 1:2, 1:3 |\n`;
  assert.throws(() => toMdx(parseDocSource(src, "R.md"), ctx), /^Error: Radio Field: no exported image for node 1:2$/);
});

test("callout and contact", () => {
  assert.match(mdx, /<Callout>\n\nAsk the team\.\n\n<\/Callout>/);
  assert.ok(mdx.includes('<ContactCard title="Contact the team" subtitle="Microsoft Teams channel (placeholder link)" />'));
});

const contactMdx = (link, siteExtra = {}) => {
  const src = `${FRONT}\n## Tab: Usage\n\n<!-- block: contact -->\nContact the team, Microsoft Teams channel, ${link}\n`;
  return toMdx(parseDocSource(src, "S.md"), { ...ctx, site: { ...site, ...siteExtra } });
};

test("contact: a real source address wins over contactHref", () => {
  const out = contactMdx("https://chat.example.test/team", { contactHref: "https://teams.example.test/" });
  assert.ok(out.includes('<ContactCard title="Contact the team" subtitle="Microsoft Teams channel" href="https://chat.example.test/team" />'));
});

test("contact: a placeholder with contactHref gets the configured link and the Supernova subtitle", () => {
  const out = contactMdx("placeholder link", { contactHref: "https://teams.example.test/" });
  assert.ok(out.includes('<ContactCard title="Contact the team" subtitle="Microsoft Teams channel (placeholder link)" href="https://teams.example.test/" />'));
});

test("contact: neither an address nor contactHref gives no link", () => {
  assert.ok(contactMdx("placeholder link").includes('subtitle="Microsoft Teams channel (placeholder link)" />'));
});

test("image block: index and own file", () => {
  assert.ok(mdx.includes('<Illustration src="/img/Sample-Field/do-this.png" alt="A Sample Field with two numbered markers" />'));
  assert.ok(mdx.includes('<Illustration src="/img/Sample-Field/10-2.png" alt="Exported illustration" />'));
});

test("plain table keeps the pipe escape", () => {
  assert.match(mdx, /\| Value \| What it shows \|\n\| --- \| --- \|\n\| One \| The first\. \|\n\| Two \| The second, with a pipe \\\| in it\. \|/);
});

test("in-page tabs", () => {
  assert.match(mdx, /<InPageTabs>\n\n<InPageTab title="Colour">\n\n\| Part \| Token \|/);
  assert.match(mdx, /<\/InPageTab>\n\n<InPageTab title="All states">/);
  assert.match(mdx, /<\/InPageTab>\n\n<\/InPageTabs>/);
});

test("code, storybook and changelog", () => {
  assert.match(mdx, /```tsx\nimport \{ SampleField \} from "primitives";\n```/);
  assert.match(mdx, /```\n# not a heading\nplain\n```/);
  assert.ok(mdx.includes('<StoryEmbed id="sds-sample--story-sample-field" base="https://example.test/storybook" />'));
  assert.ok(mdx.includes('<Changelog rows={[{"date":"29 November 2026","version":"Unreleased","notes":"First note."}]} />'));
});

test("Review Focus 3: braces and angle brackets are escaped in prose and cells", () => {
  const out = convert(`### Text

Use \`<Switch>\` or <Switch> with {value} and **bold** and [a](https://x.test).

| Part | Note |
|---|---|
| <Switch> | {a} and \`{b}\` |
`);
  assert.ok(out.includes("Use `<Switch>` or \\<Switch> with \\{value\\} and **bold** and [a](https://x.test)."));
  assert.ok(out.includes("| \\<Switch> | \\{a\\} and `{b}` |"));
  assert.ok(!/[^\\`]\{value\}/.test(out));
});

test("Review Focus 3: nothing is escaped in fenced code, and JSON props stay JSON", () => {
  const out = convert(`### Code

\`\`\`tsx
const a = <Switch checked={x} />;
\`\`\`

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | Uses \`{x}\` and "quotes". |
`);
  assert.ok(out.includes("const a = <Switch checked={x} />;"));
  assert.ok(out.includes('"detail":"Uses `{x}` and \\"quotes\\"."'));
});

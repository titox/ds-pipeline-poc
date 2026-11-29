// Parity: Supernova and Docusaurus must hold the same data (the designer's rule
// of 29 November 2026). Both converters run on every real page source and on
// the fixture; the visible data is read back from each OUTPUT (not from the
// shared parse), platform syntax is normalised away, and the two sequences
// must be equal tab by tab.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseDocSource } from "./doc-source.mjs";
import { toMdx, slugOf } from "./doc-to-mdx.mjs";
import { toSupernova } from "./doc-to-supernova.mjs";
import { readSiteConfig } from "./site-config.mjs";

const SEP = " ¦ ";
const pagesDir = fileURLToPath(new URL("../../docs/pages/", import.meta.url));

// Backslash escapes are Markdown or MDX syntax, not data.
const norm = (s) => String(s).replace(/\\([\\|{}<>`*_[\]()#+.!-])/g, "$1").replace(/\s+/g, " ").trim();
const unattr = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const nodeOfUrl = (url) => (url.match(/node-id=(\d+)-(\d+)/) || []).slice(1).join(":") || "-";

function splitCells(line) {
  const s = line.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "");
  return s.split(/(?<!\\)\|/).map(norm);
}

// The Markdown both outputs share: headings, lists, pipe tables, code and paragraphs.
// Returns the index after what it read, or -1 when the line is not Markdown it knows.
function markdown(lines, i, out, listItem) {
  const t = lines[i].trim();
  const fence = t.match(/^(`{3,})(.*)$/);
  if (fence) {
    const body = [];
    let k = i + 1;
    while (k < lines.length && !new RegExp(`^\`{${fence[1].length},}\\s*$`).test(lines[k].trim())) body.push(lines[k++]);
    out.push(`code:${fence[2].trim()}\n${body.join("\n")}`);
    return k + 1;
  }
  const h = t.match(/^(#{1,6}) (.*)$/);
  if (h) {
    out.push(`h${h[1].length}:${norm(h[2])}`);
    return i + 1;
  }
  if (t.startsWith("|")) {
    let k = i;
    for (; k < lines.length && lines[k].trim().startsWith("|"); k++) {
      if (/^\|(\s*:?-{3,}:?\s*\|)+$/.test(lines[k].trim())) continue;
      out.push(`row:${splitCells(lines[k]).join(SEP)}`);
    }
    return k;
  }
  if (/^(- |\d+\. )/.test(t)) {
    let k = i;
    for (; k < lines.length && /^(- |\d+\. )/.test(lines[k].trim()); k++) listItem(lines[k].trim());
    return k;
  }
  return -1;
}

function paragraph(lines, i, out, stop) {
  const parts = [];
  let k = i;
  while (k < lines.length && lines[k].trim() && !stop(lines[k].trim())) parts.push(lines[k++].trim());
  out.push(`p:${norm(parts.join(" "))}`);
  return k;
}

const listItemTo = (out) => (t) => {
  const m = t.match(/^(- |\d+\. )(.*)$/);
  out.push(`${m[1] === "- " ? "li" : "oli"}:${norm(m[2])}`);
};

// ---- Supernova MDX-lite -------------------------------------------------------

function supernovaData(mdx, storyIds) {
  const lines = mdx.split("\n");
  const out = [];
  let statusTable = false;
  const until = (i, close) => {
    let k = i;
    while (!lines[k].trim().startsWith(close)) k++;
    return k;
  };
  const listItem = (t) => {
    // The related-components list is Supernova's drawing of cards without a preview.
    const card = t.match(/^- \[\*\*(.*?)\*\*\]\((.*?)\): (.*)$/);
    if (card) out.push(`card:${[card[1], card[3], card[2], "-"].map(norm).join(SEP)}`);
    else listItemTo(out)(t);
  };
  for (let i = 0; i < lines.length; ) {
    const t = lines[i].trim();
    if (!t) {
      i++;
      continue;
    }
    if (t.startsWith("<SNComponentHealth")) {
      out.push("chips");
      statusTable = true;
      i++;
      continue;
    }
    if (t.startsWith("<SNTable ")) {
      const end = until(i, "</SNTable>");
      const rows = lines
        .slice(i, end)
        .join("\n")
        .split("<SNTableRow>")
        .slice(1)
        .map((r) => [...r.matchAll(/<SNTableCell>([\s\S]*?)<\/SNTableCell>/g)].map((c) => norm(c[1])));
      if (statusTable) for (const r of rows.slice(1)) out.push(`status:${r.join(SEP)}`);
      else for (const r of rows) out.push(`row:${r.join(SEP)}`);
      statusTable = false;
      i = end + 1;
      continue;
    }
    if (t.startsWith("<SNShortcuts ")) {
      const end = until(i, "</SNShortcuts>");
      const kind = t.includes('variant="iconOnLeft"') ? "contact" : "card";
      const text = lines.slice(i, end).join("\n");
      for (const m of text.matchAll(/<SNShortcut title="([^"]*)" description="([^"]*)" href="([^"]*)" openInNewTab(?: \/>|>\s*(<SNImage[^>]*\/>)\s*<\/SNShortcut>)/g)) {
        const fields = [m[1], m[2], m[3]].map((v) => norm(unattr(v)));
        if (kind === "card") fields.push(m[4]?.includes("figmaUrl") ? nodeOfUrl(m[4]) : "-");
        out.push(`${kind}:${fields.join(SEP)}`);
      }
      i = end + 1;
      continue;
    }
    if (t.startsWith("<SNGuidelines")) {
      const end = until(i, "</SNGuidelines>");
      const text = lines.slice(i, end).join("\n");
      for (const m of text.matchAll(/<SNGuideline type="(do|dont)">([\s\S]*?)<\/SNGuideline>/g)) {
        const img = m[2].match(/<SNImage alt="([^"]*)" figmaUrl="([^"]*)" \/>/);
        const words = m[2].replace(/<SNImage[^>]*\/>/, "");
        out.push(`${m[1]}:${[norm(words), img ? nodeOfUrl(img[2]) : "-", img ? norm(unattr(img[1])) : ""].join(SEP)}`);
      }
      i = end + 1;
      continue;
    }
    let m;
    if ((m = t.match(/^<SNImage alt="([^"]*)" figmaUrl="([^"]*)" \/>$/))) {
      out.push(`img:${nodeOfUrl(m[2])}${SEP}${norm(unattr(m[1]))}`);
      i++;
      continue;
    }
    if (t.startsWith("<SNCallout")) {
      const end = until(i, "</SNCallout>");
      out.push(`callout:${norm(lines.slice(i + 1, end).join(" "))}`);
      i = end + 1;
      continue;
    }
    if ((m = t.match(/^<SNStorybook id="([^"]*)"/))) {
      out.push(`story:${storyIds[m[1]] ?? m[1]}`);
      i++;
      continue;
    }
    if ((m = t.match(/^<SNTab title="([^"]*)">$/))) {
      out.push(`subtab:${norm(unattr(m[1]))}`);
      i++;
      continue;
    }
    if (/^<\/?SN(Section|Column|Tab)\b/.test(t)) {
      i++;
      continue;
    }
    assert.ok(!t.startsWith("<SN"), `Supernova tag the parity test does not know: ${t}`);
    const next = markdown(lines, i, out, listItem);
    i = next >= 0 ? next : paragraph(lines, i, out, (s) => /^<\/?SN/.test(s) || /^(#{1,6} |\||```|- |\d+\. )/.test(s));
  }
  return out;
}

// ---- Docusaurus MDX -----------------------------------------------------------

// Attribute values: "plain" or {JSON}.
function attrs(tag) {
  const found = {};
  const re = /(\w+)=/g;
  let m;
  while ((m = re.exec(tag))) {
    let k = m.index + m[0].length;
    if (tag[k] === '"') {
      const end = tag.indexOf('"', k + 1);
      found[m[1]] = tag.slice(k + 1, end);
      re.lastIndex = end + 1;
    } else if (tag[k] === "{") {
      for (let end = tag.indexOf("}", k); end >= 0; end = tag.indexOf("}", end + 1)) {
        try {
          found[m[1]] = JSON.parse(tag.slice(k + 1, end));
          re.lastIndex = end + 1;
          break;
        } catch {
          // not the closing brace yet
        }
      }
    }
  }
  return found;
}

function docusaurusData(mdx, imageNodes) {
  const lines = mdx.split("\n");
  const tabs = [];
  let out = null;
  const nodeOfImage = (src) => {
    if (!src) return "-";
    if (imageNodes[src]) return imageNodes[src];
    const m = src.match(/(\d+)-(\d+)\.png$/);
    return m ? `${m[1]}:${m[2]}` : src;
  };
  let i = 0;
  if (lines[0] === "---") i = lines.indexOf("---", 1) + 1;
  for (; i < lines.length; ) {
    const t = lines[i].trim();
    if (!t || /^<\/?(DocTabs|InPageTabs)>$|^<\/(DocTab|InPageTab)>$/.test(t)) {
      i++;
      continue;
    }
    if (t.startsWith("<DocTab ")) {
      tabs.push({ title: attrs(t).title, data: [] });
      out = tabs.at(-1).data;
      i++;
      continue;
    }
    const a = attrs(t);
    if (t.startsWith("<InPageTab ")) out.push(`subtab:${norm(a.title)}`);
    else if (t.startsWith("<StatusChips ")) {
      out.push("chips");
      for (const r of a.rows) out.push(`status:${[r.area, r.status, r.detail].map(norm).join(SEP)}`);
    } else if (t.startsWith("<LinkCards ")) {
      for (const c of a.cards) out.push(`card:${[c.title, c.subtitle, c.href].map(norm).join(SEP)}${SEP}${nodeOfImage(c.image)}`);
    } else if (t.startsWith("<DoDont ")) {
      for (const p of a.pairs) {
        out.push(`do:${[norm(p.doText), nodeOfImage(p.doImage), norm(p.doAlt)].join(SEP)}`);
        out.push(`dont:${[norm(p.dontText), nodeOfImage(p.dontImage), norm(p.dontAlt)].join(SEP)}`);
      }
    } else if (t.startsWith("<Changelog ")) {
      // The component draws this header row itself.
      out.push(`row:Date${SEP}Version${SEP}Notes`);
      for (const r of a.rows) out.push(`row:${[r.date, r.version, r.notes].map(norm).join(SEP)}`);
    } else if (t.startsWith("<Illustration ")) out.push(`img:${nodeOfImage(a.src)}${SEP}${norm(a.alt)}`);
    else if (t.startsWith("<StoryEmbed ")) out.push(`story:${a.id}`);
    else if (t.startsWith("<ContactCard ")) out.push(`contact:${[a.title, a.subtitle, a.href ?? ""].map(norm).join(SEP)}`);
    else if (t === "<Callout>") {
      const end = lines.indexOf("</Callout>", i);
      out.push(`callout:${norm(lines.slice(i + 1, end).join(" "))}`);
      i = end + 1;
      continue;
    } else {
      assert.ok(!/^<[A-Z]/.test(t), `site component the parity test does not know: ${t}`);
      const next = markdown(lines, i, out, listItemTo(out));
      i = next >= 0 ? next : paragraph(lines, i, out, (s) => /^<[A-Z/]/.test(s) || /^(#{1,6} |\||```|- |\d+\. )/.test(s));
      continue;
    }
    i++;
  }
  return tabs;
}

// ---- Both converters on one source --------------------------------------------

function compare(text, file, { site, cfg, comp, images }) {
  const doc = parseDocSource(text, file);
  const sn = toSupernova(doc, { cfg, comp, images });
  const mdx = toMdx(doc, { site, images, slug: slugOf(doc.meta.component) });
  const imageNodes = Object.fromEntries(Object.entries(images).map(([node, v]) => ["/img/" + v.file.replace(/^img\//, ""), node]));
  const docusaurus = docusaurusData(mdx, imageNodes);
  const storyIds = { [comp.storybookEntityId]: doc.meta.storybook };
  assert.deepEqual(
    sn.tabs.map((t) => t.title),
    docusaurus.map((t) => t.title),
    `${file}: tab titles`,
  );
  sn.tabs.forEach((t, n) => {
    const data = supernovaData(t.mdx, storyIds);
    assert.ok(data.length > 0, `${file}: tab "${t.title}" has no data`);
    assert.deepEqual(data, docusaurus[n].data, `${file}: tab "${t.title}"`);
  });
  assert.equal(sn.title, doc.meta.component);
  return { sn, mdx };
}

const site = readSiteConfig(pagesDir);
const snConfig = JSON.parse(fs.readFileSync(path.join(pagesDir, "supernova.config.json"), "utf8"));
const cfg = { ...snConfig, ...site };
const images = JSON.parse(fs.readFileSync(path.join(pagesDir, "img", "index.json"), "utf8")).images;
const sources = fs.readdirSync(pagesDir).filter((f) => f.endsWith(".md") && !f.endsWith(".illustrations.md"));
const testComp = { componentId: "COMPONENT", storybookEntityId: "ENTITY" };

test("parity covers every real page source", () => {
  assert.ok(sources.length >= 5, `found ${sources.join(", ")}`);
});

for (const file of sources) {
  test(`parity: ${file}`, () => {
    const name = path.basename(file, ".md");
    compare(fs.readFileSync(path.join(pagesDir, file), "utf8"), file, { site, cfg, comp: cfg.components?.[name] ?? testComp, images });
  });
}

const fixtureSite = {
  figmaFileKey: "KEY",
  storybookBase: "https://example.test/storybook",
  repoBase: "https://example.test/repo/blob/main/",
  contactHref: "https://teams.example.test/",
  destinations: ["supernova", "docusaurus"],
};
const fixtureCtx = {
  site: fixtureSite,
  cfg: { ...fixtureSite, healthPropertyIds: ["P1"], logos: {} },
  comp: testComp,
  images: {
    "10:1": { file: "img/Sample-Field/do-this.png" },
    "10:2": { file: "img/Sample-Field/10-2.png" },
    "9:9": { file: "img/Sample-Field/preview-other.png" },
  },
};

test("parity: the fixture", () => {
  compare(fs.readFileSync(new URL("./fixtures/Sample-Field.md", import.meta.url), "utf8"), "Sample-Field.md", fixtureCtx);
});

const FRONT = `---
component: Sample Field
figmaNode: "1:2"
storybook: sds-sample--story-sample-field
source: a.tsx
summary: One.
updated: 2026-11-29
---

## Tab: Usage
`;

test("parity: the divergences found in task 5a", () => {
  const { sn, mdx } = compare(
    `${FRONT}
### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target | Preview |
|---|---|---|---|---|
| Figma | With preview | Outside related components. | Node 1:2 | Node 9:9 |
| Code | No preview | A path. | \`src/a.tsx\` | |

### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Storybook | Other Field | No preview column. | Story \`sds-x--y\` |

### Text

A paragraph written
on two lines, with a pipe \\| in it.

| A | B |
|---|---|
| one \\| two | three |

<!-- block: contact -->
Contact the team, Teams, https://chat.example.test/a,b

<!-- block: contact -->
Contact the team, Teams, n/a

<!-- block: contact -->
Contact the team, Teams, javascript:alert(1)
`,
    "Cases.md",
    fixtureCtx,
  );
  const usage = sn.tabs[0].mdx;
  assert.ok(usage.includes('<SNShortcuts variant="imageOnTop" columns={3}>'), "a preview outside Related components is shown on Supernova");
  assert.ok(mdx.includes('"image":"/img/Sample-Field/preview-other.png"'), "and on Docusaurus");
  assert.ok(usage.includes("- [**Other Field**]("), "related components without previews keep the list form");
  assert.ok(usage.includes("A paragraph written on two lines, with a pipe \\| in it."));
  assert.ok(usage.includes("| one \\| two | three |"));
  assert.ok(usage.includes('href="https://chat.example.test/a, b"'), "everything after the second comma is the link");
  assert.ok(usage.includes('href="n/a"'), "a relative address passes the safe-address rule on both");
  assert.equal((usage.match(/href="https:\/\/teams\.example\.test\/"/g) || []).length, 1, "an unsafe link falls back to contactHref");
});

test("an image without a Figma frame is refused by the parser both destinations use", () => {
  assert.throws(() => parseDocSource(`${FRONT}\n<!-- block: image -->\nA picture with no frame.\n`, "NoFrame.md"), /^Error: NoFrame\.md:13: image needs/);
});

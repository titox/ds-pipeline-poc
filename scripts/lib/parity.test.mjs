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
import { pageHrefOf, toMdx, slugOf } from "./doc-to-mdx.mjs";
import { toSupernova } from "./doc-to-supernova.mjs";
import { readSiteConfig } from "./site-config.mjs";
import { isRealAddress } from "./safe-address.mjs";
import { splitDrafts } from "./drafts.mjs";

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

// Ordered items keep their number: a list that starts at 3 must start at 3 on both.
const listItemTo = (out) => (t) => {
  const m = t.match(/^(- |(\d+)\. )(.*)$/);
  out.push(m[2] ? `oli:${m[2]}:${norm(m[3])}` : `li:${norm(m[3])}`);
};

// ---- Supernova MDX-lite -------------------------------------------------------

// A link to a component's own documentation page is written differently on
// each site ("sn:item/<page id>" on Supernova, "/<slug>" on Docusaurus). Both
// are read back as "page:<slug>", so the test proves each site links the same
// component's page, on that site.
const pageKeyOfSupernova = (cfg) => {
  const byId = {};
  for (const [name, c] of Object.entries(cfg.components ?? {})) {
    for (const id of [c.tabGroupId, ...Object.values(c.tabPageIds ?? {})]) if (id) byId[id] = slugOf(name);
  }
  return (href) => {
    const m = href.match(/^sn:item\/(.+)$/);
    if (!m) return href;
    assert.ok(byId[m[1]], `Supernova link to a page the configuration does not know: ${href}`);
    return `page:${byId[m[1]]}`;
  };
};
const pageKeyOfDocusaurus = (names) => {
  const slugs = new Set(names.map(slugOf));
  return (href) => (href.startsWith("/") && slugs.has(href.slice(1)) ? `page:${href.slice(1)}` : href);
};

function supernovaData(mdx, storyIds, pageKey = (h) => h) {
  const lines = mdx.split("\n");
  const out = [];
  let statusTable = false;
  let section = "";
  const until = (i, close) => {
    let k = i;
    while (!lines[k].trim().startsWith(close)) k++;
    return k;
  };
  const listItem = (t) => {
    // The related-components list is Supernova's drawing of cards without a preview.
    const card = section === "Related components" && t.match(/^- (?:\[\*\*(.*?)\*\*\]\((.*?)\)|\*\*(.*?)\*\*): (.*)$/);
    if (card) out.push(`card:${[card[1] ?? card[3], card[4], pageKey(card[2] ?? ""), "-"].map(norm).join(SEP)}`);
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
      if (statusTable) {
        assert.deepEqual(rows[0], ["Area", "Status", "Detail"], "the status table's header row");
        for (const r of rows.slice(1)) out.push(`status:${r.join(SEP)}`);
      }
      else for (const r of rows) out.push(`row:${r.join(SEP)}`);
      statusTable = false;
      i = end + 1;
      continue;
    }
    if (t.startsWith("<SNShortcuts ")) {
      const end = until(i, "</SNShortcuts>");
      const kind = t.includes('variant="iconOnLeft"') ? "contact" : "card";
      const text = lines.slice(i, end).join("\n");
      for (const m of text.matchAll(/<SNShortcut title="([^"]*)" description="([^"]*)"(?: href="([^"]*)")?( openInNewTab)?(?: \/>|>\s*(<SNImage[^>]*\/>)\s*<\/SNShortcut>)/g)) {
        m[3] ??= "";
        const internal = m[3].startsWith("sn:item/");
        assert.equal(Boolean(m[4]), Boolean(m[3]) && !internal, `a link to another site opens in a new tab, and only that: ${m[0].split("\n")[0]}`);
        const fields = [m[1], m[2], pageKey(m[3])].map((v) => norm(unattr(v)));
        if (kind === "card") fields.push(m[5]?.includes("figmaUrl") ? nodeOfUrl(m[5]) : "-");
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
    const h2 = t.match(/^## (.*)$/);
    if (h2) section = h2[1];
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

// What the site components do at render time, written here from their code
// (ContactCard, LinkCards, InlineMarkdown all use isRealAddress): a link whose
// target is not a real address is not drawn as a link. The Supernova output is
// read raw, so equality proves the Supernova converter made the same decision.
const shownHref = (href) => (href && isRealAddress(href) ? href : "");
const inlineShown = (text) =>
  String(text ?? "")
    .split(/(`+[^`]*`+)/)
    .map((part, k) => (k % 2 ? part : part.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) => (isRealAddress(url) ? m : label))))
    .join("");
const prop = (v) => norm(inlineShown(v));

function docusaurusData(mdx, imageNodes, pageKey = (h) => h) {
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
  let description = "";
  if (lines[0] === "---") {
    i = lines.indexOf("---", 1) + 1;
    const d = lines.slice(1, i - 1).find((l) => l.startsWith("description: "));
    if (d) description = JSON.parse(d.slice("description: ".length));
  }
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
      for (const r of a.rows) out.push(`status:${[r.area, r.status, r.detail].map(prop).join(SEP)}`);
    } else if (t.startsWith("<LinkCards ")) {
      for (const c of a.cards) out.push(`card:${[prop(c.title), prop(c.subtitle), norm(pageKey(shownHref(c.href)))].join(SEP)}${SEP}${nodeOfImage(c.image)}`);
    } else if (t.startsWith("<DoDont ")) {
      for (const p of a.pairs) {
        out.push(`do:${[prop(p.doText), nodeOfImage(p.doImage), norm(p.doAlt)].join(SEP)}`);
        out.push(`dont:${[prop(p.dontText), nodeOfImage(p.dontImage), norm(p.dontAlt)].join(SEP)}`);
      }
    } else if (t.startsWith("<Changelog ")) {
      // The component draws this header row itself.
      out.push(`row:Date${SEP}Version${SEP}Notes`);
      for (const r of a.rows) out.push(`row:${[r.date, r.version, r.notes].map(prop).join(SEP)}`);
    } else if (t.startsWith("<Illustration ")) out.push(`img:${nodeOfImage(a.src)}${SEP}${norm(a.alt)}`);
    else if (t.startsWith("<StoryEmbed ")) out.push(`story:${a.id}`);
    else if (t.startsWith("<ContactCard ")) out.push(`contact:${[prop(a.title), prop(a.subtitle), norm(shownHref(a.href))].join(SEP)}`);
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
  return { description, tabs };
}

// ---- Both converters on one source --------------------------------------------

// `pages`: the components with a published Docusaurus page. Supernova reads its
// own list from "components" in cfg; a page that only one site has shows up
// here as a card that is a link on one side only.
function compare(text, file, { site, cfg, comp, images, pages = [] }) {
  const doc = parseDocSource(text, file);
  const sn = toSupernova(doc, { cfg, comp, images });
  const mdx = toMdx(doc, { site, images, slug: slugOf(doc.meta.component), pageHref: pageHrefOf(pages) });
  const imageNodes = Object.fromEntries(Object.entries(images).map(([node, v]) => ["/img/" + v.file.replace(/^img\//, ""), node]));
  const { description, tabs: docusaurus } = docusaurusData(mdx, imageNodes, pageKeyOfDocusaurus(pages));
  assert.equal(sn.description, description, `${file}: page description`);
  const storyIds = { [comp.storybookEntityId]: doc.meta.storybook };
  assert.deepEqual(
    sn.tabs.map((t) => t.title),
    docusaurus.map((t) => t.title),
    `${file}: tab titles`,
  );
  sn.tabs.forEach((t, n) => {
    const data = supernovaData(t.mdx, storyIds, pageKeyOfSupernova(cfg));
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
// The pages the Docusaurus build publishes: every source that is not a draft.
const pages = splitDrafts(sources.map((file) => ({ file, doc: parseDocSource(fs.readFileSync(path.join(pagesDir, file), "utf8"), file) }))).pages.map((s) => s.doc.meta.component);

test("parity covers every real page source", () => {
  assert.ok(sources.length >= 5, `found ${sources.join(", ")}`);
});

// Per-page parity compares the two sites, so it runs only while both are active
// destinations. The fixture tests below always run.
const bothActive = ["supernova", "docusaurus"].every((d) => (site.destinations ?? []).includes(d));

for (const file of sources) {
  const name = path.basename(file, ".md");
  // A page that Supernova does not have yet (no entry in supernova.config.json) is listed as
  // skipped by name, so the gap shows in every test run until the page is written there.
  const skip = !bothActive ? "Supernova is not an active destination" : !cfg.components?.[name] ? `${name} has no Supernova page yet` : false;
  test(`parity: ${file}`, { skip }, () => {
    compare(fs.readFileSync(path.join(pagesDir, file), "utf8"), file, { site, cfg, comp: cfg.components?.[name] ?? testComp, images, pages });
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
| Figma | Not a link | Target n/a. | n/a | |

### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Storybook | Other Field | No preview column. | Story \`sds-x--y\` |
| Storybook | Plain Field | Target is text. | none yet |

### Text

A paragraph written
on two lines, with a pipe \\| in it.

See [the notes](n/a) and [the site](https://example.test/x).

3. Third step.
4. Fourth step.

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
  assert.ok(usage.includes('href="https://chat.example.test/a,b"'), "the link after the second comma is kept whole");
  assert.ok(!usage.includes('href="n/a"') && !mdx.includes('"n/a"'), "text that is not a real address is never a link");
  assert.equal((usage.match(/href="https:\/\/teams\.example\.test\/"/g) || []).length, 2, "n/a and an unsafe link fall back to contactHref");
  assert.ok(usage.includes('<SNShortcut title="Not a link" description="Target n/a." />'), "a card whose target is not an address has no link");
  assert.ok(usage.includes("- **Plain Field**: Target is text."), "nor does a related component in the list form");
  assert.ok(usage.includes("See the notes and [the site](https://example.test/x)."), "inline links: only real addresses stay links");
  assert.ok(usage.includes("3. Third step.\n4. Fourth step."), "an ordered list keeps its start number");
  assert.ok(mdx.includes("3. Third step.\n4. Fourth step."));
});

test("an image without a Figma frame is refused by the parser both destinations use", () => {
  assert.throws(() => parseDocSource(`${FRONT}\n<!-- block: image -->\nA picture with no frame.\n`, "NoFrame.md"), /^Error: NoFrame\.md:13: image needs/);
});

test("parity: a related component links to its page on each site; one with no page is left out", () => {
  const components = { "Other-Field": { tabGroupId: "G1", tabPageIds: { Usage: "U1", Design: "D1" } } };
  const { sn, mdx } = compare(
    `${FRONT}
### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target | Preview |
|---|---|---|---|---|
| Figma preview | Other Field | Has a page. | Page Other Field | Node 9:9 |
| Figma preview | Missing Field | No page yet. | Page Missing Field | Node 9:9 |
`,
    "inline.md",
    { ...fixtureCtx, cfg: { ...fixtureCtx.cfg, components }, pages: ["Other Field"] },
  );
  const usage = sn.tabs[0].mdx;
  assert.ok(usage.includes('<SNShortcut title="Other Field" description="Has a page." href="sn:item/U1">'), "Supernova links its own page, in the same tab");
  assert.ok(mdx.includes('"title":"Other Field","subtitle":"Has a page.","href":"/other-field"'), "Docusaurus links its own page");
  assert.ok(!usage.includes("Missing Field") && !mdx.includes("Missing Field"), "a component with no page is not listed on either site");
  assert.ok(!usage.includes("storybook") && !mdx.includes("storybook"), "a related component never links to Storybook");
});

test("parity: a related section with no available component is left out with its heading", () => {
  const { sn, mdx } = compare(
    `${FRONT}
### What it is

Text.

### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Storybook | Missing Field | No page yet. | Page Missing Field |

### Need help?

More text.
`,
    "inline.md",
    fixtureCtx,
  );
  const usage = sn.tabs[0].mdx;
  assert.ok(!usage.includes("Related components") && !mdx.includes("Related components"), "no empty heading is left");
  assert.ok(usage.includes("## Need help?") && mdx.includes("## Need help?"), "the next section is kept");
});

test("parity: a page that only one site has is reported", () => {
  const source = `${FRONT}
### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Storybook | Other Field | Has a page. | Page Other Field |
`;
  assert.throws(() => compare(source, "inline.md", { ...fixtureCtx, pages: ["Other Field"] }), /tab "Usage"/);
});

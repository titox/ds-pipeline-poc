// The rules every documentation destination shares when it reads a parsed
// source (see doc-source.mjs): how a card's columns, a contact line, a do and
// don't row, the status rows and the changelog rows become data. doc-to-mdx.mjs
// (Docusaurus) and doc-to-supernova.mjs (Supernova) both import these, so the
// two sites cannot drift apart: only how each platform draws the data differs.
import { isRealAddress } from "./safe-address.mjs";

// Lines that are written as plain text in the source but shown as headings.
export const LABEL_LINES = /^(Use it for|Not for this|The component handles|You must do)$/;

export const figmaUrl = (site, node) => `https://www.figma.com/design/${site.figmaFileKey}/?node-id=${node.trim().replace(":", "-")}`;
export const storyUrl = (site, id) => `${site.storybookBase}/?path=/story/${id}`;

// A cell by its column name, or by its position when the header is renamed.
export const col = (head, row, name, fallback) => {
  const k = head.findIndex((h) => h.trim().toLowerCase() === name);
  return row[k >= 0 ? k : fallback] ?? "";
};

// Target cell of a card: "Node <id>" links to Figma, "Story <id>" to Storybook,
// a path on a "code" card to the repository; anything else is used as written.
export function cardTarget(site, logo, raw) {
  const t = raw.replace(/`/g, "");
  let m;
  if ((m = t.match(/Node (\d+:\d+)/))) return figmaUrl(site, m[1]);
  if ((m = t.match(/Story (\S+)/))) return storyUrl(site, m[1]);
  if (logo === "code") return site.repoBase + t;
  return t;
}

// The component a card's Target cell names with "Page <Component name>", or
// null. Such a card links to that component's documentation page on the site
// it is shown on, never to Storybook.
export const pageTarget = (raw) => raw.replace(/`/g, "").trim().match(/^Page\s+(.+)$/)?.[1].trim() ?? null;

// A related component is listed only where it has a documentation page: a card
// whose Target is "Page <Component name>" is left out when pageHref has no
// address for it (Supernova does not show a card without a link, and every
// destination must list the same components). A cards block left with no row
// is removed, together with its heading when nothing else sits under it.
// Both converters apply this to the parsed source, each with its own pageHref.
export function withAvailablePages(doc, pageHref = () => null) {
  const prune = (blocks) => {
    const out = [];
    blocks.forEach((b, i) => {
      if (b.type === "tabs-in-page") return out.push({ ...b, tabs: b.tabs.map((t) => ({ ...t, blocks: prune(t.blocks) })) });
      if (b.type !== "cards") return out.push(b);
      const rows = b.rows.filter((r) => {
        const page = pageTarget(col(b.head, r, "target", 3));
        return !page || pageHref(page);
      });
      if (rows.length) return out.push({ ...b, rows });
      const heading = out.at(-1);
      const next = blocks[i + 1];
      if (heading?.type === "heading" && (!next || (next.type === "heading" && next.level <= heading.level))) out.pop();
    });
    return out;
  };
  return { ...doc, tabs: doc.tabs.map((t) => ({ ...t, blocks: prune(t.blocks) })) };
}

// One card: logo (lower case), title, subtitle, link (null when the target is
// not a real address, so no destination links it), and the Figma frame of its
// Preview cell (null when the row has none). Every destination shows the
// preview wherever the source has one.
//
// A "Page <Component name>" target is a link inside the site: pageHref, given
// by each destination, turns the component name into that site's own address.
// A component with no documentation page there yet has no card at all (see
// withAvailablePages). `internal` is true for these cards.
export function cardOf(site, head, row, pageHref = () => null) {
  const logo = col(head, row, "logo", 0).toLowerCase();
  const target = col(head, row, "target", 3);
  const page = pageTarget(target);
  const href = page ? pageHref(page) || null : cardTarget(site, logo, target);
  const preview = col(head, row, "preview", 4).match(/\d+:\d+/);
  return {
    logo,
    title: col(head, row, "title", 1),
    subtitle: col(head, row, "subtitle", 2),
    href: page ? href : isRealAddress(href) ? href : null,
    internal: Boolean(page),
    preview: preview ? preview[0] : null,
  };
}

// The contact line. A link containing "placeholder" is not an address: the
// subtitle says so and the card links to the shared contactHref. A real
// address (isRealAddress in safe-address.mjs) is used as written; any other
// text ("n/a", a bare relative path) also falls back to contactHref. href is
// null when there is none.
export function contactOf(site, block) {
  const placeholder = /placeholder/i.test(block.href);
  const subtitle = placeholder ? `${block.subtitle} (placeholder link)` : block.subtitle;
  const href = !placeholder && isRealAddress(block.href) ? block.href.trim() : site.contactHref || null;
  return { title: block.title, subtitle, href };
}

// One do and don't row: the do and the don't, each with its Figma frame (the
// first and second node id of the "Figma frame" cell) and the alternative text
// from the "## Images" table.
export function doDontOf(alts, head, row) {
  const [doNode, dontNode] = col(head, row, "figma frame", 2).match(/\d+:\d+/g) || [];
  const side = (type, text, node) => ({ type, text, node: node || null, alt: node ? (alts[node] ?? "") : "" });
  return [side("do", col(head, row, "do", 0), doNode), side("dont", col(head, row, "don't", 1), dontNode)];
}

// The rows of a status block: area, status value and detail text.
export const statusRowsOf = (block) =>
  block.rows.map((r) => ({ area: col(block.head, r, "area", 0), status: col(block.head, r, "status", 1), detail: col(block.head, r, "detail", 2) }));

// The rows of a changelog block: date, version and notes.
export const changelogRowsOf = (block) =>
  block.rows.map((r) => ({ date: col(block.head, r, "date", 0), version: col(block.head, r, "version", 1), notes: col(block.head, r, "notes", 2) }));

// Inline links in the text: a [label](target) whose target is not a real
// address is shown as its label alone, on every destination (the site's
// InlineMarkdown applies the same predicate). Code spans are left as written.
export const plainLinks = (text) =>
  text
    .split(/(`+[^`]*`+)/)
    .map((part, k) => (k % 2 ? part : part.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, url) => (isRealAddress(url) ? m : label))))
    .join("");

// The parsed source with the link rule applied to every piece of text a reader
// sees (code, story ids, image nodes and the contact link are not text).
// Both converters start from this, so they make the same link decisions.
export function withLinkRule(doc) {
  const text = (v) => (typeof v === "string" ? plainLinks(v) : Array.isArray(v) ? v.map(text) : v);
  const block = (b) => {
    if (b.type === "code" || b.type === "storybook" || b.type === "image") return b;
    if (b.type === "tabs-in-page") return { ...b, tabs: b.tabs.map((t) => ({ title: plainLinks(t.title), blocks: t.blocks.map(block) })) };
    const out = { ...b };
    for (const key of ["text", "items", "head", "rows", "title", "subtitle"]) if (key in out) out[key] = text(out[key]);
    return out;
  };
  return { ...doc, tabs: doc.tabs.map((t) => ({ ...t, blocks: t.blocks.map(block) })) };
}

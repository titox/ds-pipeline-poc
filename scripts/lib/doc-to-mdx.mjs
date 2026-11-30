// toMdx: turns a parsed documentation source (see doc-source.mjs) into the MDX
// page the Docusaurus site renders. Pure: images and site settings come in
// through ctx, nothing is read from disk.
//
//   ctx = { site, images, slug, pageHref }
//   site     the object readSiteConfig returns
//   images   the "images" object of docs/pages/img/index.json
//   slug     the page slug
//   pageHref component name -> the address of its page on this site, or null
//            when it has none (see pageHrefOf); optional
//
// The reading rules it shares with the Supernova converter live in doc-rules.mjs.
import { LABEL_LINES, cardOf, changelogRowsOf, contactOf, doDontOf, statusRowsOf, withAvailablePages, withLinkRule } from "./doc-rules.mjs";

export const slugOf = (component) =>
  component
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// The pageHref of a set of pages: the site-absolute address of a component's
// page (Docusaurus adds the site's base address), or null when the component is
// not among `components`. `base` is the version prefix, such as "/1.0".
export const pageHrefOf = (components, base = "") => {
  const known = new Set(components);
  return (name) => (known.has(name) ? `${base}/${slugOf(name)}` : null);
};

// Text that MDX shows literally: braces and angle brackets are escaped, while
// bold, links and code spans keep working. Code spans and existing backslash
// escapes (such as "\|" in table cells) are copied as they are.
export function escapeInline(text) {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === "\\" && i + 1 < text.length) {
      out += c + text[++i];
    } else if (c === "`") {
      let n = 1;
      while (text[i + n] === "`") n++;
      const fence = "`".repeat(n);
      const close = findClosing(text, fence, i + n);
      if (close < 0) {
        out += fence;
        i += n - 1;
      } else {
        out += text.slice(i, close + n);
        i = close + n - 1;
      }
    } else if (c === "{" || c === "}" || c === "<") {
      out += "\\" + c;
    } else out += c;
  }
  return out;
}

function findClosing(text, fence, from) {
  for (let k = text.indexOf(fence, from); k >= 0; k = text.indexOf(fence, k + 1)) {
    let end = k;
    while (text[end] === "`") end++;
    if (end - k === fence.length) return k;
    k = end - 1;
  }
  return -1;
}

// A JSX attribute: a plain string when it is safe, otherwise a JSON expression.
const attr = (v) => (/^[^"{}<>&\\\n]*$/.test(v) ? `"${v}"` : `{${JSON.stringify(v)}}`);
const json = (v) => `{${JSON.stringify(v)}}`;

export function toMdx(source, ctx) {
  const { site, images, slug, pageHref } = ctx;
  const doc = withAvailablePages(withLinkRule(source), pageHref);
  const component = doc.meta.component;

  const imagePath = (file) => "/img/" + file.replace(/^img\//, "");
  function imageOf(node, own) {
    const file = own || images[node]?.file;
    if (!file) throw new Error(`${component}: no exported image for node ${node}`);
    return imagePath(file);
  }
  const fence = (text) => {
    const longest = Math.max(0, ...(text.match(/`{3,}/g) || []).map((s) => s.length));
    return "`".repeat(Math.max(3, longest + 1));
  };

  function block(b) {
    switch (b.type) {
      case "heading":
        return `${"#".repeat(b.level - 1)} ${escapeInline(b.text)}`;
      case "paragraph":
        return LABEL_LINES.test(b.text) ? `### ${b.text}` : escapeInline(b.text);
      case "list":
        return b.items.map((it, n) => `${b.ordered ? `${b.start + n}.` : "-"} ${escapeInline(it)}`).join("\n");
      case "table":
        return [b.head, b.head.map(() => "---"), ...b.rows].map((r) => `| ${r.map(escapeInline).join(" | ")} |`).join("\n");
      case "code": {
        const f = fence(b.text);
        return `${f}${b.lang}\n${b.text}\n${f}`;
      }
      case "status":
        return `<StatusChips rows=${json(statusRowsOf(b))} />`;
      case "cards":
        return `<LinkCards cards=${json(
          b.rows.map((r) => {
            const { preview, internal, ...card } = cardOf(site, b.head, r, pageHref);
            if (!card.href) delete card.href;
            if (preview) card.image = imageOf(preview);
            return card;
          }),
        )} />`;
      case "do-dont":
        return `<DoDont pairs=${json(
          b.rows.map((r) => {
            const [d, dont] = doDontOf(doc.alts, b.head, r);
            return {
              doText: d.text,
              dontText: dont.text,
              doImage: d.node ? imageOf(d.node) : null,
              dontImage: dont.node ? imageOf(dont.node) : null,
              doAlt: d.alt,
              dontAlt: dont.alt,
            };
          }),
        )} />`;
      case "changelog":
        return `<Changelog rows=${json(changelogRowsOf(b))} />`;
      case "image":
        return `<Illustration src=${attr(imageOf(b.node, b.file))} alt=${attr(b.alt)} />`;
      case "storybook":
        return `<StoryEmbed id=${attr(b.id)} base=${attr(site.storybookBase)} />`;
      case "callout":
        return `<Callout>\n\n${escapeInline(b.text)}\n\n</Callout>`;
      case "contact": {
        const { title, subtitle, href } = contactOf(site, b);
        return `<ContactCard title=${attr(title)} subtitle=${attr(subtitle)}${href ? ` href=${attr(href)}` : ""} />`;
      }
      case "tabs-in-page":
        return `<InPageTabs>\n\n${b.tabs.map((t) => `<InPageTab title=${attr(t.title)}>\n\n${blocks(t.blocks)}\n\n</InPageTab>`).join("\n\n")}\n\n</InPageTabs>`;
      default:
        throw new Error(`${component}: cannot convert block "${b.type}"`);
    }
  }
  const blocks = (list) => list.map(block).join("\n\n");

  const front = ["---", `title: ${JSON.stringify(component)}`, `description: ${JSON.stringify(doc.meta.summary)}`, `slug: ${JSON.stringify("/" + slug)}`, "---"].join("\n");
  const tabs = doc.tabs.map((t) => `<DocTab title=${attr(t.title)}>\n\n${blocks(t.blocks)}\n\n</DocTab>`).join("\n\n");
  return `${front}\n\n<DocTabs>\n\n${tabs}\n\n</DocTabs>\n`;
}

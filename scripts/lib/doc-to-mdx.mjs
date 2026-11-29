// toMdx: turns a parsed documentation source (see doc-source.mjs) into the MDX
// page the Docusaurus site renders. Pure: images and site settings come in
// through ctx, nothing is read from disk.
//
//   ctx = { site, images, slug }
//   site   the object readSiteConfig returns
//   images the "images" object of docs/pages/img/index.json
//   slug   the page slug

const REAL_ADDRESS = /^(https?:|mailto:|\/|#)/i;
const LABEL_LINES = /^(Use it for|Not for this|The component handles|You must do)$/;

export const slugOf = (component) =>
  component
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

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

export function toMdx(doc, ctx) {
  const { site, images, slug } = ctx;
  const component = doc.meta.component;

  const figmaUrl = (node) => `https://www.figma.com/design/${site.figmaFileKey}/?node-id=${node.trim().replace(":", "-")}`;
  const storyUrl = (id) => `${site.storybookBase}/?path=/story/${id}`;
  function target(logo, raw) {
    const t = raw.replace(/`/g, "");
    let m;
    if ((m = t.match(/Node (\d+:\d+)/))) return figmaUrl(m[1]);
    if ((m = t.match(/Story (\S+)/))) return storyUrl(m[1]);
    if (logo === "code") return site.repoBase + t;
    return t;
  }
  const imagePath = (file) => "/img/" + file.replace(/^img\//, "");
  function imageOf(node, own) {
    const file = own || images[node]?.file;
    if (!file) throw new Error(`${component}: no exported image for node ${node}`);
    return imagePath(file);
  }
  const col = (head, row, name, fallback) => {
    const k = head.findIndex((h) => h.toLowerCase() === name);
    return row[k >= 0 ? k : fallback] ?? "";
  };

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
        return b.items.map((it, n) => `${b.ordered ? `${n + 1}.` : "-"} ${escapeInline(it)}`).join("\n");
      case "table":
        return [b.head, b.head.map(() => "---"), ...b.rows].map((r) => `| ${r.map(escapeInline).join(" | ")} |`).join("\n");
      case "code": {
        const f = fence(b.text);
        return `${f}${b.lang}\n${b.text}\n${f}`;
      }
      case "status":
        return `<StatusChips rows=${json(b.rows.map((r) => ({ area: col(b.head, r, "area", 0), status: col(b.head, r, "status", 1), detail: col(b.head, r, "detail", 2) })))} />`;
      case "cards":
        return `<LinkCards cards=${json(
          b.rows.map((r) => {
            const logo = col(b.head, r, "logo", 0).toLowerCase();
            const card = { logo, title: col(b.head, r, "title", 1), subtitle: col(b.head, r, "subtitle", 2), href: target(logo, col(b.head, r, "target", 3)) };
            const preview = col(b.head, r, "preview", 4).match(/\d+:\d+/);
            if (preview) card.image = imageOf(preview[0]);
            return card;
          }),
        )} />`;
      case "do-dont":
        return `<DoDont pairs=${json(
          b.rows.map((r) => {
            const nodes = (col(b.head, r, "figma frame", 2).match(/\d+:\d+/g) || []);
            const [doNode, dontNode] = nodes;
            return {
              doText: r[0],
              dontText: r[1],
              doImage: doNode ? imageOf(doNode) : null,
              dontImage: dontNode ? imageOf(dontNode) : null,
              doAlt: doNode ? (doc.alts[doNode] ?? "") : "",
              dontAlt: dontNode ? (doc.alts[dontNode] ?? "") : "",
            };
          }),
        )} />`;
      case "changelog":
        return `<Changelog rows=${json(b.rows.map((r) => ({ date: col(b.head, r, "date", 0), version: col(b.head, r, "version", 1), notes: col(b.head, r, "notes", 2) })))} />`;
      case "image":
        return `<Illustration src=${attr(imageOf(b.node, b.file))} alt=${attr(b.alt)} />`;
      case "storybook":
        return `<StoryEmbed id=${attr(b.id)} base=${attr(site.storybookBase)} />`;
      case "callout":
        return `<Callout>\n\n${escapeInline(b.text)}\n\n</Callout>`;
      case "contact": {
        // Same rule as to-supernova.mjs: a link containing "placeholder" is not an
        // address, so the subtitle says so and the card links to the shared contactHref.
        const placeholder = /placeholder/i.test(b.href);
        const subtitle = placeholder ? `${b.subtitle} (placeholder link)` : b.subtitle;
        const href = placeholder || !REAL_ADDRESS.test(b.href.trim()) ? site.contactHref : b.href;
        return `<ContactCard title=${attr(b.title)} subtitle=${attr(subtitle)}${href ? ` href=${attr(href)}` : ""} />`;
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

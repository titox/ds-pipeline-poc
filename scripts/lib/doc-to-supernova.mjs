// toSupernova: turns a parsed documentation source (see doc-source.mjs) into
// Supernova page bodies (MDX-lite), one per tab. Pure: settings and the list of
// exported frames come in through ctx. The reading rules it shares with the
// Docusaurus converter live in doc-rules.mjs.
//
//   ctx = { cfg, comp, images }
//   cfg    supernova.config.json merged with readSiteConfig (site values win)
//   comp   the component's entry under "components" (componentId, storybookEntityId)
//   images the "images" object of docs/pages/img/index.json
//
// Returns { title, description, tabs: [{ title, mdx }] }.
import { LABEL_LINES, cardOf, changelogRowsOf, contactOf, doDontOf, figmaUrl, statusRowsOf, withAvailablePages, withLinkRule } from "./doc-rules.mjs";

const attr = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");

export function toSupernova(source, ctx) {
  const { cfg, comp, images = {} } = ctx;
  // The Supernova page of a component, as a link inside the documentation
  // ("sn:item/<id>" of its first tab), or null when the component has no page
  // under "components" in supernova.config.json yet.
  const pageHref = (name) => {
    const entry = cfg.components?.[name.trim().replace(/\s+/g, "-")];
    const id = Object.values(entry?.tabPageIds ?? {})[0] ?? entry?.tabGroupId;
    return id ? `sn:item/${id}` : null;
  };

  const doc = withAvailablePages(withLinkRule(source), pageHref);
  const component = doc.meta.component;
  const frameUrl = (node) => figmaUrl(cfg, node);
  const image = (node, alt) => `<SNImage alt="${attr(alt || doc.alts[node.trim()] || "")}" figmaUrl="${frameUrl(node)}" />`;

  function table(head, rows, indent = "", headerColumn = false) {
    const row = (r) =>
      `${indent}  <SNTableRow>\n` +
      r.map((c) => `${indent}    <SNTableCell>\n${c ? `${indent}      ${c}` : ""}\n${indent}    </SNTableCell>`).join("\n\n") +
      `\n${indent}  </SNTableRow>`;
    return `${indent}<SNTable showBorder highlightHeaderRow highlightHeaderColumn${headerColumn ? "" : "={false}"}>\n${[head, ...rows].map(row).join("\n\n")}\n${indent}</SNTable>`;
  }
  const pipeTable = (head, rows) => [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");

  // A shortcut shows the Figma frame `frame` when one is given, otherwise the logo.
  // A link inside the documentation (`internal`) opens in the same tab. A card
  // with no link has neither attribute: "openInNewTab" only goes beside an href.
  function shortcut(title, description, href, logo, indent = "  ", frame = "", internal = false) {
    const l = cfg.logos?.[logo];
    const open = `${indent}<SNShortcut title="${attr(title)}" description="${attr(description)}"${href ? ` href="${attr(href)}"${internal ? "" : " openInNewTab"}` : ""}`;
    const img = frame ? `<SNImage figmaUrl="${frameUrl(frame)}" />` : l ? `<SNImage resourceId="${l.resourceId}" src="${l.src}" />` : "";
    return img ? `${open}>\n${indent}  ${img}\n${indent}</SNShortcut>` : `${open} />`;
  }

  let section = ""; // the current "###" section, for the related-components list
  function cards(b) {
    const list = b.rows.map((r) => cardOf(cfg, b.head, r, pageHref));
    const missing = list.map((c) => c.preview).filter((id) => id && !images[id]);
    if (missing.length) throw new Error(`${component}: preview frame not exported yet: ${missing.join(", ")}. Run export-illustrations.mjs first.`);
    if (list.some((c) => c.preview)) {
      const items = list.map((c) => shortcut(c.title, c.subtitle, c.href, "", "  ", c.preview || "", c.internal && Boolean(c.href)));
      return `<SNShortcuts variant="imageOnTop" columns={3}>\n${items.join("\n\n")}\n</SNShortcuts>`;
    }
    // Related components without preview frames: a plain list, as before the image cards.
    if (section === "Related components") return list.map((c) => `- ${c.href ? `[**${c.title}**](${c.href})` : `**${c.title}**`}: ${c.subtitle}`).join("\n");
    const items = list.map((c) => shortcut(c.title, c.subtitle, c.href, c.logo, "  ", "", c.internal && Boolean(c.href)));
    return `<SNShortcuts variant="iconOnTop" columns={${Math.min(items.length, 3)}}>\n${items.join("\n\n")}\n</SNShortcuts>`;
  }

  // inTabs: inside an in-page tab, where tables use the explicit block form,
  // which is what is known to work there. Top-level tables go as GFM pipe
  // tables: Supernova turns them into native tables and the payload stays small.
  function block(b, inTabs) {
    switch (b.type) {
      case "heading":
        if (b.level === 3) section = b.text;
        return `${"#".repeat(b.level - 1)} ${b.text}`;
      case "paragraph":
        return LABEL_LINES.test(b.text) ? `### ${b.text}` : b.text;
      case "list":
        return b.items.map((it, n) => `${b.ordered ? `${b.start + n}.` : "-"} ${it}`).join("\n");
      case "table":
        return inTabs ? table(b.head, b.rows, "      ", b.head[0] === "Part" && b.head.length > 2) : pipeTable(b.head, b.rows);
      case "code":
        return `\`\`\`${b.lang}\n${b.text}\n\`\`\``;
      case "status": {
        // The chips read the component record; the rows below carry the source's detail text.
        const rows = statusRowsOf(b).map((r) => [r.area, r.status, r.detail]);
        return [
          `<SNComponentHealth component="${comp.componentId}" selectedPropertyIds={${JSON.stringify(cfg.healthPropertyIds)}} />`,
          table(["Area", "Status", "Detail"], rows),
        ].join("\n\n");
      }
      case "cards":
        return cards(b);
      case "do-dont": {
        const items = b.rows.flatMap((r) =>
          doDontOf(doc.alts, b.head, r).map(
            (s) => `  <SNGuideline type="${s.type}">\n${s.node ? `    ${image(s.node)}\n\n` : ""}    ${s.text}\n  </SNGuideline>`,
          ),
        );
        return `<SNGuidelines columns={2}>\n${items.join("\n\n")}\n</SNGuidelines>`;
      }
      case "changelog": {
        const rows = changelogRowsOf(b).map((r) => [r.date, r.version, r.notes]);
        const head = ["Date", "Version", "Notes"];
        return inTabs ? table(head, rows, "      ") : pipeTable(head, rows);
      }
      case "image":
        return image(b.node, b.alt);
      case "storybook":
        return `<SNStorybook id="${comp.storybookEntityId}" variant="playground" />`;
      case "callout":
        return `<SNCallout type="Info">\n  ${b.text}\n</SNCallout>`;
      case "contact": {
        const c = contactOf(cfg, b);
        return `<SNShortcuts variant="iconOnLeft" columns={1}>\n${shortcut(c.title, c.subtitle, c.href, "teams")}\n</SNShortcuts>`;
      }
      case "tabs-in-page": {
        const inner = b.tabs
          .map((t) => `  <SNTab title="${attr(t.title)}">\n    <SNColumn>\n${t.blocks.map((x) => block(x, true)).join("\n\n")}\n    </SNColumn>\n  </SNTab>`)
          .join("\n\n");
        return `<SNSection sectionType="Tabs" variantId="Tabs">\n${inner}\n</SNSection>`;
      }
      default:
        throw new Error(`${component}: cannot convert block "${b.type}"`);
    }
  }

  return {
    title: component,
    description: doc.meta.summary || "",
    tabs: doc.tabs.map((t) => ({ title: t.title, mdx: t.blocks.map((b) => block(b, false)).join("\n\n") + "\n" })),
  };
}

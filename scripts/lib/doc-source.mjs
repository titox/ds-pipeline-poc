// parseDocSource: reads the neutral documentation source (docs/pages/<Name>.md)
// into a plain object that every destination converter consumes. Pure: the
// caller passes the text and the file name used in error messages.

const META_KEYS = ["component", "figmaNode", "storybook", "source", "summary", "updated"];
const TABLE_BLOCKS = new Set(["status", "cards", "do-dont", "changelog"]);
const KNOWN_BLOCKS = new Set([...TABLE_BLOCKS, "text", "image", "tabs-in-page", "code", "storybook", "callout", "contact"]);
const LIST_ITEM = /^(?:[-*]\s+|(\d+)\.\s+)(.*)$/;

export function parseDocSource(text, file) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const fail = (n, msg) => {
    throw new Error(`${file}:${n + 1}: ${msg}`);
  };

  let i = 0;
  const meta = readFrontMatter();
  const alts = {};
  const tabs = [];

  let tab = null; // current tab
  let target = null; // block list receiving content
  let pending = null; // { type, line } marker waiting for its content
  let inTabsInPage = null; // the open tabs-in-page block

  while (i < lines.length) {
    const raw = lines[i];
    const t = raw.trim();
    if (!t) {
      i++;
      continue;
    }
    if (t.startsWith("<!--")) {
      readComment();
      continue;
    }
    if (/^## Images\s*$/.test(t)) {
      closeOpenSections();
      tab = null;
      target = null;
      i++;
      readImages();
      continue;
    }
    const tabHead = t.match(/^## Tab:\s*(.+)$/);
    if (tabHead) {
      closeOpenSections();
      tab = { title: tabHead[1].trim(), blocks: [] };
      tabs.push(tab);
      target = tab.blocks;
      i++;
      continue;
    }
    if (!tab) fail(i, `unexpected text before the first tab: "${t}"`);
    if (/^## /.test(t)) fail(i, `unexpected section "${t}"`);

    const h = t.match(/^(###|####) (.+)$/);
    if (h && !(h[1] === "####" && inTabsInPage)) {
      closeOpenSections();
      target = tab.blocks;
      target.push({ type: "heading", level: h[1].length, text: h[2].trim() });
      i++;
      continue;
    }
    if (h) {
      requireNoMarker();
      const sub = { title: h[2].trim(), blocks: [] };
      inTabsInPage.tabs.push(sub);
      target = sub.blocks;
      i++;
      continue;
    }
    if (!target) fail(i, `content before the first "####" of a tabs-in-page block: "${t}"`);
    readBlock();
  }
  closeOpenSections();
  if (!tabs.length) fail(lines.length - 1, "no tabs found");
  return { meta, alts, tabs };

  function readFrontMatter() {
    if (lines[0].trim() !== "---") fail(0, "front matter is missing");
    const end = lines.findIndex((l, n) => n > 0 && l.trim() === "---");
    if (end < 0) fail(0, "front matter is not closed");
    const found = {};
    let draft = false;
    for (let n = 1; n < end; n++) {
      if (!lines[n].trim()) continue;
      const m = lines[n].match(/^([A-Za-z]+):\s*(.*)$/);
      if (!m) fail(n, `cannot read front matter line "${lines[n]}"`);
      found[m[1]] = unquote(m[2].trim());
      // Optional: "draft: true" marks a page the designer has not yet approved (see drafts.mjs).
      if (m[1] === "draft") {
        if (found.draft !== "true" && found.draft !== "false") fail(n, 'front matter key "draft" must be true or false');
        draft = found.draft === "true";
      }
    }
    for (const key of META_KEYS) if (!(key in found)) fail(end, `front matter key "${key}" is missing`);
    i = end + 1;
    return { ...Object.fromEntries(META_KEYS.map((k) => [k, found[k]])), draft };
  }

  function readComment() {
    const start = i;
    let body = "";
    while (i < lines.length) {
      body += lines[i] + "\n";
      if (lines[i].includes("-->")) break;
      i++;
    }
    if (i >= lines.length) fail(start, "comment is not closed");
    i++;
    const m = body.match(/^\s*<!--\s*block:\s*([^\s>-][^\s>]*)\s*-->/);
    if (!m) return; // a plain comment: a source note, no block
    if (!KNOWN_BLOCKS.has(m[1])) fail(start, `unknown block "${m[1]}"`);
    if (!tab) fail(start, `block marker "${m[1]}" before the first tab`);
    if (pending) fail(start, `block "${pending.type}" has no content`);
    pending = { type: m[1], line: start };
    if (m[1] === "tabs-in-page") {
      inTabsInPage = { type: "tabs-in-page", tabs: [] };
      target.push(inTabsInPage);
      target = null; // waits for the first "####"
      pending = null;
    }
  }

  function readImages() {
    while (i < lines.length) {
      const t = lines[i].trim();
      if (!t) {
        i++;
      } else if (t.startsWith("<!--")) {
        readComment();
      } else if (t.startsWith("|")) {
        const { head, rows } = readTable();
        if (head.length < 2) fail(i - 1, "Images table needs a Node and an Alt column");
        for (const r of rows) alts[r[0]] = r[1];
      } else if (/^#{2,}\s/.test(t) && !/^## Images/.test(t)) {
        return;
      } else if (/^(?:[-*]\s|\d+\.\s|```)/.test(t)) {
        fail(i, `unexpected text in the Images section: "${t}"`);
      } else {
        i++; // the intro sentence under "## Images"
      }
    }
  }

  function readBlock() {
    const t = lines[i].trim();
    const type = pending?.type;
    pending = null;
    const at = i;
    if (type === "storybook") {
      target.push({ type, id: t });
      i++;
    } else if (type === "image") {
      target.push(imageBlock(t));
      i++;
    } else if (type === "contact") {
      // The link is the original text after the second comma: commas inside it are kept.
      const first = t.indexOf(",");
      const second = first < 0 ? -1 : t.indexOf(",", first + 1);
      if (second < 0) fail(at, 'contact needs "title, subtitle, link"');
      target.push({ type, title: t.slice(0, first).trim(), subtitle: t.slice(first + 1, second).trim(), href: t.slice(second + 1).trim() });
      i++;
    } else if (type === "callout") {
      target.push({ type, text: readParagraph() });
    } else if (type === "code" || t.startsWith("```")) {
      if (!t.startsWith("```")) fail(at, 'block "code" needs a fenced code sample');
      target.push(readCode());
    } else if (TABLE_BLOCKS.has(type)) {
      if (!t.startsWith("|")) fail(at, `block "${type}" needs a table`);
      target.push({ type, ...readTable() });
    } else if (t.startsWith("|")) {
      target.push({ type: "table", ...readTable() });
    } else if (LIST_ITEM.test(t)) {
      target.push(readList());
    } else {
      target.push({ type: "paragraph", text: readParagraph() });
    }
  }

  function imageBlock(t) {
    const m = t.match(/^(.*?)\s*Figma frame\s+(\d+:\d+)(?:\s+(\S+))?\s*$/);
    if (!m) fail(i, 'image needs "<alt text>. Figma frame <node id>"');
    const node = m[2];
    const block = { type: "image", alt: m[1].replace(/\.$/, "") || alts[node] || "", node };
    if (m[3]) block.file = m[3];
    return block;
  }

  function readCode() {
    const open = i;
    const lang = lines[i].trim().slice(3).trim();
    const body = [];
    i++;
    while (i < lines.length && !lines[i].trim().startsWith("```")) body.push(lines[i++]);
    if (i >= lines.length) fail(open, "code fence is not closed");
    i++;
    return { type: "code", lang, text: body.join("\n") };
  }

  function readTable() {
    const start = i;
    const rows = [];
    while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(splitRow(lines[i++]));
    if (rows.length < 2 || !rows[1].every((c) => /^:?-{3,}:?$/.test(c))) fail(start, "table needs a header row and a separator row");
    const [head, , ...body] = rows;
    body.forEach((r, n) => {
      if (r.length !== head.length) fail(start + 2 + n, `table row has ${r.length} cells, the header has ${head.length}`);
    });
    return { head, rows: body };
  }

  function readList() {
    const first = lines[i].trim().match(LIST_ITEM)[1];
    const ordered = Boolean(first);
    const items = [];
    while (i < lines.length) {
      const m = lines[i].trim().match(LIST_ITEM);
      if (m && Boolean(m[1]) === ordered) {
        items.push(m[2]);
        i++;
      } else if (items.length && /^\s+\S/.test(lines[i]) && !m) {
        items[items.length - 1] += " " + lines[i].trim(); // continuation line
        i++;
      } else break;
    }
    // An ordered list keeps the number it starts at; Markdown numbers the rest.
    return ordered ? { type: "list", ordered, start: Number(first), items } : { type: "list", ordered, items };
  }

  function readParagraph() {
    const parts = [];
    while (i < lines.length) {
      const t = lines[i].trim();
      if (!t || /^(#{2,4} |\||```|<!--)/.test(t) || (parts.length && LIST_ITEM.test(t))) break;
      parts.push(t);
      i++;
    }
    return parts.join(" ");
  }

  function requireNoMarker() {
    if (pending) fail(pending.line, `block "${pending.type}" has no content`);
  }

  function closeOpenSections() {
    requireNoMarker();
    inTabsInPage = null;
  }
}

function splitRow(line) {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);
  const cells = [];
  let cur = "";
  for (let k = 0; k < s.length; k++) {
    if (s[k] === "\\" && s[k + 1] === "|") {
      cur += "\\|";
      k++;
    } else if (s[k] === "|") {
      cells.push(cur.trim());
      cur = "";
    } else cur += s[k];
  }
  cells.push(cur.trim());
  return cells;
}

function unquote(v) {
  const m = v.match(/^(["'])(.*)\1$/);
  return m ? m[2] : v;
}

// Which Figma frame ids export-illustrations.mjs exports. Pure: the caller reads the file.
//
// listFrameIds: the ids an illustrations list names, in its three places only: the last
// column of each do-dont table, the id after "Figma frame" on the anatomy line, and the
// first column of the "## Images" table. Ids are any "<digits>:<digits>" there, short ones
// too (4012:7, 12:345). Nothing else in the file is read, so the section id of the intro
// line is never collected.
//
// pageFrameIds: the ids of a page source (docs/pages/<Name>.md). It keeps the older pattern
// over the whole file (ids of 3 to 5 and 3 to 6 digits, which also finds the Preview column
// of the related components cards) and adds the ids of the three places above. The
// component node (figmaNode in the front matter) is left out. The caller still keeps only
// frames named Do, Don't, Anatomy or Preview, so an extra id here is only skipped.

const ID = /^\d+:\d+$/;
const cells = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split(/(?<!\\)\|/).map((c) => c.trim());
const isRow = (line) => line.trim().startsWith("|");

function doDontIds(lines) {
  const ids = [];
  lines.forEach((line, i) => {
    if (!/<!--\s*block:\s*do-dont\s*-->/.test(line)) return;
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j].trim();
      if (l.startsWith("<!--")) continue;
      if (!isRow(l)) break;
      const last = cells(l).at(-1) ?? "";
      for (const part of last.split(",").map((s) => s.trim())) if (ID.test(part)) ids.push(part);
    }
  });
  return ids;
}

function anatomyIds(text) {
  return [...text.matchAll(/Figma frame\s+(\d+:\d+)\b/g)].map((m) => m[1]);
}

function imagesIds(lines) {
  const ids = [];
  const start = lines.findIndex((l) => /^## Images\s*$/.test(l.trim()));
  if (start < 0) return ids;
  for (let j = start + 1; j < lines.length; j++) {
    if (/^## /.test(lines[j])) break;
    if (!isRow(lines[j])) continue;
    const first = cells(lines[j])[0] ?? "";
    if (ID.test(first)) ids.push(first);
  }
  return ids;
}

export function listFrameIds(text) {
  const lines = text.split(/\r?\n/);
  return [...new Set([...doDontIds(lines), ...anatomyIds(text), ...imagesIds(lines)])];
}

export function pageFrameIds(text) {
  const node = (text.match(/^figmaNode:\s*"?([\d:]+)/m) || [])[1];
  const older = text.match(/\b\d{3,5}:\d{3,6}\b/g) || [];
  return [...new Set([...older, ...listFrameIds(text)])].filter((id) => id !== node);
}

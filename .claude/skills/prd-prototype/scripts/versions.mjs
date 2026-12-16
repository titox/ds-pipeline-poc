// Versions of a prototype and its pending change list (plain files, no dependencies).
// Used by the studio server, migrate-to-versions.mjs and assemble-gallery.mjs.
//
// A prototype record (brief.json, or an entry of library.json) may hold:
//   versions: Version[]   one per applied change set; v1 is the first build
//   current:  number      the latest version's n
// Version = { n, date, stamp, stamps: string[], note, single, pdf, figmaUrl? }
//   stamps: every build stamp of that version's single file ("YYYY-MM-DD HH.MM"); comments save the
//   stamp of the file they were made on, so a comment maps to its version by lookup.
// The pending list lives in <folder>/changes/pending.json:
// Pending = { items: PendingItem[] }
// PendingItem = { id, kind: "comment" | "prompt", commentId?, author?, text, screen?, commentVersion?, added }

import fs from "node:fs";
import path from "node:path";

/** The versions, newest first; [] when there are none */
export const listVersions = (entry) =>
  [...(Array.isArray(entry?.versions) ? entry.versions : [])].sort((a, b) => b.n - a.n);

/** The version named by `current`, else the highest; null without versions */
export const currentVersion = (entry) => {
  const list = listVersions(entry);
  return list.find((version) => version.n === entry.current) ?? list[0] ?? null;
};

/** The n of the version whose single file carried this stamp, or null */
export const versionForStamp = (versions, stamp) =>
  (versions ?? []).find((version) => (version.stamps ?? []).includes(stamp))?.n ?? null;

export const versionDir = (folder, n) => path.join(folder, "versions", `v${n}`);

export const nextVersion = (entry) => (listVersions(entry)[0]?.n ?? 0) + 1;

const fail = (code, message) => Object.assign(new Error(message), { code });

/** A new list with the item added; refuses empty text and a comment already in the list */
export const addPending = (list, item, now) => {
  const items = list?.items ?? [];
  const text = String(item?.text ?? "").trim();
  if (!text) throw fail("empty", "A change needs some text.");
  if (item.kind === "comment" && items.some((old) => old.kind === "comment" && old.commentId === item.commentId)) {
    throw fail("duplicate", "already pending");
  }
  const id = `p-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  return { items: [...items, { ...item, kind: item.kind === "comment" ? "comment" : "prompt", text, id, added: now }] };
};

export const removePending = (list, id) => ({ items: (list?.items ?? []).filter((item) => item.id !== id) });

const pendingFile = (folder) => path.join(folder, "changes", "pending.json");

export const readPending = (folder) => {
  try {
    const data = JSON.parse(fs.readFileSync(pendingFile(folder), "utf8"));
    return { items: Array.isArray(data.items) ? data.items : [] };
  } catch {
    return { items: [] };
  }
};

export const writePending = (folder, list) => {
  fs.mkdirSync(path.dirname(pendingFile(folder)), { recursive: true });
  fs.writeFileSync(pendingFile(folder), `${JSON.stringify(list, null, 2)}\n`);
};

/** A write to the studio server is accepted only as JSON from the studio's own page: a page from
 * another site can send a plain-text form post to localhost without asking, but not JSON. */
export const trustedRequest = (headers) => {
  if (!String(headers["content-type"] ?? "").toLowerCase().startsWith("application/json")) return false;
  const site = headers["sec-fetch-site"];
  if (site && site !== "same-origin" && site !== "none") return false;
  const origin = headers.origin;
  if (origin) {
    try {
      if (new URL(origin).host !== headers.host) return false;
    } catch {
      return false;
    }
  }
  return true;
};

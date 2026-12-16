// Turns each built prototype into version 1: its files move into <folder>/versions/v1/ and its
// record (brief.json, or the entry in library.json) gets `versions` and `current`.
//
// Usage: node migrate-to-versions.mjs <docs/prototypes> [--stamps <file.json>] [--live <slug> --live-source <sds>] [--dry-run]
//   --stamps       { "<prototype>": ["YYYY-MM-DD HH.MM", …] }: stamps already saved with comments
//   --live         the prototype now in <sds>/src/prototype; its v1 source is copied from there
// Runs again safely: a prototype that already has versions is left alone.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { versionDir } from "./versions.mjs";

const SINGLE = /prototype-(\d{4})-(\d{2})-(\d{2})-(\d{2})-(\d{2})\.html$/;
const MOVED = /^(general-report\.(html|pdf)|report\.json|design-system-(check|gaps)\.md|accessibility-check.*\.md|a11y-steps\.json)$/;

/** Moves the files of a built prototype into versions/v1 and returns the updated record */
export function migrateEntry({ folder, record, stamps = {}, liveSource, dryRun = false, log = () => {} }) {
  if (Array.isArray(record.versions) && record.versions.length) {
    log(`${record.slug}: already versioned`);
    return record;
  }
  if (record.status === "brief") {
    log(`${record.slug}: a brief, not built yet`);
    return record;
  }
  const files = fs.readdirSync(folder);
  const single = files.filter((name) => SINGLE.test(name)).sort().at(-1);
  if (!single) {
    log(`${record.slug}: no single file, skipped`);
    return record;
  }
  const v1 = versionDir(folder, 1);
  const moves = [single, ...files.filter((name) => MOVED.test(name))].map((name) => [
    path.join(folder, name),
    path.join(v1, name),
  ]);
  const [, y, mo, d, h, mi] = single.match(SINGLE);
  const stamp = `${y}-${mo}-${d} ${h}.${mi}`;
  const date = fs.statSync(path.join(folder, single)).mtime.toISOString();
  const version = {
    n: 1,
    date,
    stamp,
    stamps: [...new Set([stamp, ...(stamps[record.prototype ?? record.slug] ?? [])])],
    note: "First build",
    single,
    pdf: "general-report.pdf",
    ...(record.figmaUrl ? { figmaUrl: record.figmaUrl } : {}),
  };
  log(`${record.slug}: ${moves.length} files and the source → versions/v1 (stamp ${stamp})`);
  if (dryRun) return { ...record, versions: [version], current: 1 };

  fs.mkdirSync(v1, { recursive: true });
  for (const [from, to] of moves) fs.renameSync(from, to);

  // Source: always versions/v1/source/prototype/ plus versions/v1/source/prototype.html
  const oldSource = path.join(folder, "source");
  const newSource = path.join(v1, "source");
  if (fs.existsSync(oldSource)) {
    if (fs.existsSync(path.join(oldSource, "prototype"))) {
      fs.renameSync(oldSource, newSource);
    } else {
      // Flat backup: the files of src/prototype, with prototype.html saved as prototype.html.bak
      fs.mkdirSync(newSource, { recursive: true });
      fs.renameSync(oldSource, path.join(newSource, "prototype"));
      const bak = path.join(newSource, "prototype", "prototype.html.bak");
      if (fs.existsSync(bak)) fs.renameSync(bak, path.join(newSource, "prototype.html"));
    }
  }
  if (liveSource) {
    fs.mkdirSync(newSource, { recursive: true });
    fs.cpSync(path.join(liveSource, "src", "prototype"), path.join(newSource, "prototype"), { recursive: true, force: true });
    fs.copyFileSync(path.join(liveSource, "prototype.html"), path.join(newSource, "prototype.html"));
  }
  fs.writeFileSync(
    path.join(v1, "changes.json"),
    `${JSON.stringify({ n: 1, date, note: "First build", items: [], departures: [] }, null, 2)}\n`,
  );
  const next = { ...record, versions: [version], current: 1 };
  if (record.sourceFolder) next.sourceFolder = path.join(path.dirname(record.sourceFolder), "versions", "v1", "source");
  return next;
}

const option = (args, name) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 ? args[at + 1] : undefined;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const home = path.resolve(args[0] ?? "");
  if (!args[0] || !fs.existsSync(home)) {
    console.error("Usage: node migrate-to-versions.mjs <docs/prototypes> [--stamps file] [--live slug --live-source sds] [--dry-run]");
    process.exit(2);
  }
  const dryRun = args.includes("--dry-run");
  const stamps = option(args, "stamps") ? JSON.parse(fs.readFileSync(option(args, "stamps"), "utf8")) : {};
  const live = option(args, "live");
  const liveRoot = option(args, "live-source") && path.resolve(option(args, "live-source"));
  const log = (line) => console.log(`${dryRun ? "[dry run] " : ""}${line}`);
  const writeJson = (file, data) => !dryRun && fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);

  for (const name of fs.readdirSync(home)) {
    const briefFile = path.join(home, name, "brief.json");
    if (!fs.existsSync(briefFile)) continue;
    const brief = JSON.parse(fs.readFileSync(briefFile, "utf8"));
    const record = { ...brief, slug: brief.slug ?? name };
    const out = migrateEntry({ folder: path.join(home, name), record, stamps, liveSource: live === record.slug ? liveRoot : undefined, dryRun, log });
    if (out !== record) writeJson(briefFile, out);
  }
  const listFile = path.join(home, "library.json");
  if (fs.existsSync(listFile)) {
    const list = JSON.parse(fs.readFileSync(listFile, "utf8"));
    const next = list.map((record) =>
      migrateEntry({ folder: path.resolve(home, record.folder), record, stamps, liveSource: live === record.slug ? liveRoot : undefined, dryRun, log }),
    );
    writeJson(listFile, next);
  }
}

// Builds the read-only gallery for GitHub Pages (prototypes-site/) from the prototype folders.
//
// Usage: node assemble-gallery.mjs <docs/prototypes> <studio static build> <out> --terms <file> [--icons <dir>]
//   studio static build: the folder written by
//     STUDIO_OUT=<dir> VITE_STUDIO_STATIC=1 npx vite build --config vite.studio-static.config.mjs
//   --terms: local file, one name per line, that must appear nowhere in the gallery (client,
//            products, partners, real people). It is never published. A hit stops the build.
//
// Per prototype: every version's single file, report (HTML and PDF) and check files go to
// files/<slug>/v<n>/; the PRD to files/<slug>/. Links shared before versions existed keep working:
// version 1's files are also copied to files/<slug>/. Never published: changes.json, pending.json,
// report.json, source/.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { currentVersion, listVersions, versionDir } from "./versions.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PUBLISHED = /(\.html|\.pdf|\.md)$/;
const PRIVATE = /^(changes\.json|pending\.json|chat\.json|report\.json|a11y-steps\.json)$/;
const SINGLE = /prototype-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}\.html$/;

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
};

/** Every prototype: folders with a brief, then the older ones in library.json */
const records = (protos) => {
  const list = [];
  for (const name of fs.readdirSync(protos)) {
    const brief = readJson(path.join(protos, name, "brief.json"), null);
    if (brief) list.push({ record: { ...brief, slug: brief.slug ?? name }, folder: path.join(protos, name) });
  }
  for (const old of readJson(path.join(protos, "library.json"), [])) {
    if (!list.some((item) => item.record.slug === old.slug)) {
      list.push({ record: old, folder: path.resolve(protos, old.folder) });
    }
  }
  return list;
};

/** The files of one version folder (or the folder itself for an unversioned prototype) that are published */
const publishedFiles = (dir) =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((name) => PUBLISHED.test(name) && !PRIVATE.test(name) && fs.statSync(path.join(dir, name)).isFile())
    : [];

export function assemble({ protos, studio, out, terms, icons = path.resolve(HERE, "../assets/studio") }) {
  const words = fs.existsSync(terms)
    ? fs.readFileSync(terms, "utf8").split("\n").map((line) => line.trim().toLowerCase()).filter(Boolean)
    : [];
  const tmp = `${out}.tmp`;
  fs.rmSync(tmp, { recursive: true, force: true });
  fs.mkdirSync(tmp, { recursive: true });
  const written = [];
  const copy = (from, to) => {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    written.push(to);
  };

  // The static studio, with root links made relative (the gallery lives under /prototypes/)
  const relative = (text) => text.replace(/(href|src)="\/studio/g, '$1="./studio');
  fs.writeFileSync(path.join(tmp, "index.html"), relative(fs.readFileSync(path.join(studio, "studio.html"), "utf8")));
  fs.cpSync(path.join(studio, "assets"), path.join(tmp, "assets"), { recursive: true });
  for (const name of ["studio-icon.svg", "studio-icon-192.png", "studio-icon-512.png"]) {
    if (fs.existsSync(path.join(icons, name))) copy(path.join(icons, name), path.join(tmp, name));
  }
  const manifest = fs
    .readFileSync(path.join(icons, "studio.webmanifest"), "utf8")
    .replace(/"start_url":\s*"[^"]*"/, '"start_url": "./"')
    .replace(/"scope":\s*"[^"]*"/, '"scope": "./"')
    .replace(/"\/studio-icon/g, '"./studio-icon');
  fs.writeFileSync(path.join(tmp, "studio.webmanifest"), manifest);

  const library = [];
  const notes = [];
  for (const { record, folder } of records(protos)) {
    if (record.status === "brief") continue;
    const target = path.join(tmp, "files", record.slug);
    const versions = listVersions(record);
    const current = currentVersion(record);
    for (const version of versions) {
      for (const name of publishedFiles(versionDir(folder, version.n))) {
        copy(path.join(versionDir(folder, version.n), name), path.join(target, `v${version.n}`, name));
        // Links shared before versions existed point at files/<slug>/<name>: version 1 answers them
        if (version.n === 1) copy(path.join(versionDir(folder, 1), name), path.join(target, name));
      }
      notes.push(version.note ?? "");
    }
    if (!current) {
      for (const name of publishedFiles(folder)) {
        if (name !== record.prdFile) copy(path.join(folder, name), path.join(target, name));
      }
    }
    if (record.prdFile && fs.existsSync(path.join(folder, record.prdFile))) {
      copy(path.join(folder, record.prdFile), path.join(target, record.prdFile));
      // Each version's report links to the PRD beside it
      for (const version of versions) {
        copy(path.join(folder, record.prdFile), path.join(target, `v${version.n}`, record.prdFile));
      }
    }
    const rootSingle = current ? null : publishedFiles(folder).filter((name) => SINGLE.test(name)).sort().at(-1) ?? null;
    library.push({
      slug: record.slug,
      title: record.title,
      prototype: record.prototype ?? record.slug,
      created: record.created,
      updated: current?.date ?? record.updated ?? record.created,
      status: "built",
      devices: record.devices,
      screens: record.screens,
      single: current?.single ?? rootSingle,
      report: "general-report.html",
      pdf: current?.pdf ?? "general-report.pdf",
      prdFile: record.prdFile ?? null,
      ...(current?.figmaUrl ?? record.figmaUrl ? { figmaUrl: current?.figmaUrl ?? record.figmaUrl } : {}),
      versions: versions.map(({ n, date, note, single, pdf, figmaUrl, stamps }) => ({ n, date, note, single, pdf, stamps, ...(figmaUrl ? { figmaUrl } : {}) })),
      current: current?.n ?? null,
      live: false,
    });
  }
  const listFile = path.join(tmp, "library.json");
  fs.writeFileSync(listFile, `${JSON.stringify(library, null, 2)}\n`);
  written.push(listFile);

  // Anonymisation: every text file and every version note; embedded data (fonts, images) is skipped,
  // because base64 can contain any short run of letters
  const hits = [];
  for (const note of notes) for (const word of words) if (note.toLowerCase().includes(word)) hits.push(`version note: “${note}”`);
  for (const file of written) {
    if (!/\.(html|md|json)$/.test(file)) continue;
    const text = fs.readFileSync(file, "utf8").replace(/data:[^"')\s]+/g, "").toLowerCase();
    for (const word of words) if (text.includes(word)) hits.push(path.relative(tmp, file));
  }
  if (hits.length) {
    fs.rmSync(tmp, { recursive: true, force: true });
    return { files: [], hits };
  }
  fs.rmSync(out, { recursive: true, force: true });
  fs.renameSync(tmp, out);
  return { files: written.map((file) => path.relative(tmp, file)), hits };
}

const option = (args, name) => {
  const at = args.indexOf(`--${name}`);
  return at >= 0 ? args[at + 1] : undefined;
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const [protos, studio, out] = args;
  const terms = option(args, "terms");
  if (!protos || !studio || !out || !terms) {
    console.error("Usage: node assemble-gallery.mjs <docs/prototypes> <studio build> <out> --terms <file> [--icons <dir>]");
    process.exit(2);
  }
  const result = assemble({ protos: path.resolve(protos), studio: path.resolve(studio), out: path.resolve(out), terms: path.resolve(terms), ...(option(args, "icons") ? { icons: path.resolve(option(args, "icons")) } : {}) });
  if (result.hits.length) {
    console.error(`Stopped: names from the terms file found in:\n${[...new Set(result.hits)].join("\n")}`);
    process.exit(1);
  }
  console.log(`Gallery written to ${out}: ${result.files.length} files.`);
}

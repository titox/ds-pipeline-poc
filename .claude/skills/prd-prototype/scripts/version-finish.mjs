// Turns the edited live prototype into its next version ("Changes and versions", steps 5 to 7):
// anonymisation scan, design-system-only check, accessibility check at the brief's sizes, general
// report (HTML and PDF), single file, source copy, changes.json, and the new entry in the list of
// versions. Nothing is written to the version folder when the anonymisation scan or the design
// system check fails: fix the prototype and run it again.
//
// Usage: node .claude/skills/prd-prototype/scripts/version-finish.mjs <slug> --note "<one line>" --changes <file.json>
//   <file.json>: { "items": [{ "id", "kind": "comment" | "prompt", "outcome": "done" | "declined", "what",
//                              "commentId"? }], "departures": [{ "change", "prd", "why", "agreedBy", "date" }] }
//   First version of a brand-new prototype (no versions yet):
//   node .claude/skills/prd-prototype/scripts/version-finish.mjs <slug> --first --gaps <file.md> --note "<one line>" --changes <file.json> [--motion applied|skipped]
//   --first copies the gaps file to versions/v1/design-system-gaps.md and sets status "built", screens and motion in the brief.
// The prototype must be running (the studio server): STUDIO_URL, default http://localhost:8010.
// Prints one JSON line at the end: { ok, n, folder, single, checks }.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { DEVICE_SIZES, findPrototype, firstBuildFields, HOME, icloudDuplicates, keyHits, latestVersion, replaceDir, ROOT, versionDir } from "./version-lib.mjs";

const args = process.argv.slice(2);
const option = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const slug = args[0];
const note = option("note");
const changesFile = option("changes");
const isFirst = args.includes("--first");
const gapsFile = option("gaps");
const motion = option("motion");
const fail = (message) => {
  console.error(message);
  console.log(JSON.stringify({ ok: false, error: message }));
  process.exit(1);
};
if (!slug || !note || !changesFile || (isFirst && !gapsFile)) {
  console.error(
    'Usage: node version-finish.mjs <slug> --note "<one line>" --changes <file.json>\n' +
      '   or: node version-finish.mjs <slug> --first --gaps <file.md> --note "<one line>" --changes <file.json> [--motion applied|skipped]',
  );
  process.exit(2);
}

const target = findPrototype(slug);
const latest = latestVersion(target.entry);
if (isFirst && latest) fail("--first is only for a prototype without versions.");
if (!isFirst && !latest) fail("This prototype has no versions yet: use --first --gaps <file.md> for the first one.");
if (isFirst && !fs.existsSync(path.resolve(gapsFile))) fail(`The gaps file ${gapsFile} does not exist.`);
const n = (latest?.n ?? 0) + 1;
const dir = versionDir(target.folder, n);
const live = path.join(ROOT, "src/prototype");
const scripts = path.join(ROOT, ".claude/skills/prd-prototype/scripts");
const url = `${process.env.STUDIO_URL ?? "http://localhost:8010"}/prototype.html#plain`;

const changes = JSON.parse(fs.readFileSync(path.resolve(changesFile), "utf8"));
if (!Array.isArray(changes.items)) fail("The changes file needs an \"items\" list.");
if (fs.existsSync(dir)) fail(`v${n} already exists. Nothing was changed.`);

// 0. iCloud copies ("name 2.tsx") must not be in the source
const duplicates = icloudDuplicates(live);
if (duplicates.length) fail(`iCloud duplicates in src/prototype, delete them first: ${duplicates.join(", ")}`);

// 1. The live prototype must be this one
const config = fs.readFileSync(path.join(live, "review.config.ts"), "utf8");
const liveId = config.match(/prototype:\s*"([^"]+)"/)?.[1];
if (liveId !== (target.entry.prototype ?? slug))
  fail(`src/prototype holds "${liveId}", not "${slug}". Run version-start.mjs first.`);

// 2. Anonymisation scan: the local terms file against the source, the changes and the note
//    (and, for the first version, the gaps file and the PRD).
//    The term itself is never printed, only where it was found.
const terms = (() => {
  try {
    return fs
      .readFileSync(path.join(HOME, ".anonymise-terms"), "utf8")
      .split("\n")
      .map((t) => t.trim())
      .filter((t) => t && !t.startsWith("#"));
  } catch {
    return [];
  }
})();
const hits = [];
const scan = (label, text) => {
  text.split("\n").forEach((line, i) => {
    terms.forEach((term, t) => {
      if (line.toLowerCase().includes(term.toLowerCase())) hits.push(`${label}:${i + 1} (term ${t + 1})`);
    });
  });
};
const walk = (folder) =>
  fs.readdirSync(folder, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? walk(path.join(folder, d.name)) : [path.join(folder, d.name)],
  );
for (const file of walk(live).filter((f) => /\.(tsx?|css|json|html|md)$/.test(f)))
  scan(path.relative(ROOT, file), fs.readFileSync(file, "utf8"));
scan("changes", JSON.stringify(changes, null, 1));
scan("note", note);
// First version: the gaps file and the PRD are published with it, so they are scanned too
if (isFirst) {
  scan("gaps", fs.readFileSync(path.resolve(gapsFile), "utf8"));
  const prd = path.join(target.folder, target.entry.prdFile ?? "prd.md");
  if (fs.existsSync(prd)) scan(`prd (${path.basename(prd)})`, fs.readFileSync(prd, "utf8"));
}
if (hits.length) fail(`Anonymisation scan: a name from the terms file was found at ${hits.join(", ")}. Replace it with generic words.`);

// 2b. No API key in what is published: the source (report.json included), the changes, the note and
//     the gaps. Only where it was found is printed, never the value.
const keys = [
  ...walk(live).flatMap((file) => keyHits(path.relative(ROOT, file), fs.readFileSync(file, "utf8"))),
  ...keyHits("changes", JSON.stringify(changes, null, 1)),
  ...keyHits("note", note),
  ...(isFirst ? keyHits("gaps", fs.readFileSync(path.resolve(gapsFile), "utf8")) : []),
];
if (keys.length) fail(`An API key ("sk-ant-") was found at ${keys.join(", ")}. Remove it; nothing was written.`);

const run = (label, command, commandArgs) => {
  const result = spawnSync(command, commandArgs, { cwd: ROOT, encoding: "utf8", env: { ...process.env } });
  return { label, ok: result.status === 0, stdout: result.stdout ?? "", out: (result.stdout ?? "") + (result.stderr ?? "") };
};

// 3. Design-system-only check: blocking
fs.mkdirSync(dir, { recursive: true });
const ds = run("design system", "node", [path.join(scripts, "check-ds-only.mjs"), live, "--out", path.join(dir, "design-system-check.md")]);
if (!ds.ok) {
  fs.rmSync(dir, { recursive: true, force: true });
  fail(`Design-system-only check failed:\n${ds.out.slice(-2000)}`);
}

// 4. Accessibility at the brief's sizes: reported, not blocking (design system issues are gaps)
const checks = { anonymisation: "pass", designSystem: "pass", accessibility: {} };
const steps = path.join(live, "a11y-steps.json");
const devices = target.entry.devices?.length ? target.entry.devices : ["iphone"];
if (fs.existsSync(steps)) {
  for (const device of devices) {
    const size = DEVICE_SIZES[device] ?? DEVICE_SIZES.iphone;
    const a11y = run(`a11y ${size.width}`, "node", [
      path.join(scripts, "a11y-check.mjs"),
      url,
      "--steps",
      steps,
      "--out",
      path.join(dir, `accessibility-check-${size.width}.md`),
      "--width",
      String(size.width),
      "--height",
      String(size.height),
    ]);
    checks.accessibility[size.width] = a11y.ok ? "pass" : "fail";
  }
} else checks.accessibility = "no a11y-steps.json: not run";

// 5. General report (HTML and PDF), at the first device's width
const first = DEVICE_SIZES[target.entry.startDevice ?? devices[0]] ?? DEVICE_SIZES.iphone;
const report = run("report", "node", [
  path.join(scripts, "build-report.mjs"),
  url,
  "--spec",
  path.join(live, "report.json"),
  "--out",
  path.join(dir, "general-report.html"),
  "--width",
  String(first.width),
]);
checks.report = report.ok ? "built" : `failed: ${report.out.slice(-500)}`;

// 6. Single file
const base = (latest?.single ?? `${slug}-prototype.html`).replace(/-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}\.html$/, "").replace(/\.html$/, "");
const single = run("single file", "node", [path.join(scripts, "build-single-file.mjs"), "--out-dir", dir, "--name", base]);
// A late failure removes the half-written version folder, so the next try can write v<n> again
const failLate = (message) => {
  fs.rmSync(dir, { recursive: true, force: true });
  fail(message);
};
if (!single.ok) failLate(`Single file failed:\n${single.out.slice(-1500)}`);
// build-single-file prints the file's path as the last line of its standard output
const singleFile = path.basename(single.stdout.trim().split("\n").pop() ?? "");
if (!/\.html$/.test(singleFile)) failLate(`Single file: no file name in the output:\n${single.out.slice(-800)}`);
// The built files too (single file, general report): nothing is kept when a key is in them
const builtKeys = ["general-report.html", singleFile]
  .map((name) => path.join(dir, name))
  .filter((file) => fs.existsSync(file))
  .flatMap((file) => keyHits(path.basename(file), fs.readFileSync(file, "utf8")));
if (builtKeys.length) {
  failLate(`An API key ("sk-ant-") was found at ${builtKeys.join(", ")}. Remove it from the prototype; nothing was written.`);
}
const stamp = singleFile.slice(base.length + 1, -5).replace(/^(\d{4}-\d{2}-\d{2})-(\d{2})-(\d{2})$/, "$1 $2.$3");

if (!fs.existsSync(path.join(live, "report.json"))) failLate("src/prototype/report.json is missing: write the report data first.");

// 7. Gaps carried over, source copy, changes.json and the new version entry
const previousGaps = latest && path.join(versionDir(target.folder, latest.n), "design-system-gaps.md");
if (isFirst) fs.copyFileSync(path.resolve(gapsFile), path.join(dir, "design-system-gaps.md"));
else if (previousGaps && fs.existsSync(previousGaps)) fs.copyFileSync(previousGaps, path.join(dir, "design-system-gaps.md"));
fs.copyFileSync(path.join(live, "report.json"), path.join(dir, "report.json"));
replaceDir(live, path.join(dir, "source/prototype"));
fs.copyFileSync(path.join(ROOT, "prototype.html"), path.join(dir, "source/prototype.html"));
const date = new Date().toISOString();
fs.writeFileSync(
  path.join(dir, "changes.json"),
  JSON.stringify({ n, date, note, items: changes.items, departures: changes.departures ?? [] }, null, 2) + "\n",
);
const entry = findPrototype(slug).entry; // re-read: version-start may have changed "live"
entry.versions = [
  ...(entry.versions ?? []),
  { n, date, stamp, stamps: [stamp], note, single: singleFile, pdf: "general-report.pdf" },
];
entry.current = n;
if (isFirst) Object.assign(entry, firstBuildFields(JSON.parse(fs.readFileSync(path.join(live, "report.json"), "utf8")), motion));
findPrototype(slug).save(entry);

console.log(JSON.stringify({ ok: true, n, folder: path.relative(path.dirname(HOME), dir), single: singleFile, checks }));

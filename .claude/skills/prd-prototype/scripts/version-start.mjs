// Makes a prototype the live one in src/prototype, from the source copy of its latest version,
// so the next version can be built on it ("Changes and versions", step 2).
// If another prototype is live, its source is first saved back to its own latest version.
// Usage: node .claude/skills/prd-prototype/scripts/version-start.mjs <slug>
// A prototype with no versions yet starts fresh: the starter files, nothing built (fresh: true).
// Prints one JSON line: { slug, folder, latest, next, live, fresh } (fresh: true when the starter files were
// just put in; false otherwise, including a no-version prototype that was already live).
import fs from "node:fs";
import path from "node:path";
import {
  allPrototypes,
  findPrototype,
  icloudDuplicates,
  latestVersion,
  replaceDir,
  ROOT,
  startFresh,
  versionDir,
} from "./version-lib.mjs";

const ASSETS = path.resolve(import.meta.dirname, "../assets");

const slug = process.argv[2];
if (!slug) {
  console.error("Usage: node version-start.mjs <slug>");
  process.exit(2);
}

const target = findPrototype(slug);
const latest = latestVersion(target.entry);
const live = path.join(ROOT, "src/prototype");
const liveHtml = path.join(ROOT, "prototype.html");

// Which prototype is really in src/prototype: its review.config.ts names it
const liveId = (() => {
  try {
    return fs.readFileSync(path.join(live, "review.config.ts"), "utf8").match(/prototype:\s*"([^"]+)"/)?.[1] ?? null;
  } catch {
    return null;
  }
})();
const targetId = target.entry.prototype ?? slug;
let fresh = false;

if (liveId !== targetId) {
  // Save the live one back to its own latest version, then bring this one in
  const owner = allPrototypes().find((p) => (p.entry.prototype ?? p.slug) === liveId);
  const ownerLatest = owner && latestVersion(owner.entry);
  if (ownerLatest) {
    const source = path.join(versionDir(owner.folder, ownerLatest.n), "source");
    replaceDir(live, path.join(source, "prototype"));
    fs.copyFileSync(liveHtml, path.join(source, "prototype.html"));
  } else if (liveId) {
    console.error(`src/prototype holds "${liveId}", which has no version to save it to. Stopped.`);
    process.exit(1);
  }
  if (latest) {
    const source = path.join(versionDir(target.folder, latest.n), "source");
    replaceDir(path.join(source, "prototype"), live);
    fs.copyFileSync(path.join(source, "prototype.html"), liveHtml);
  } else {
    startFresh({ root: ROOT, assets: ASSETS, slug: targetId, title: target.entry.title ?? slug });
    const duplicates = icloudDuplicates(live);
    if (duplicates.length) {
      console.error(`iCloud left duplicate files in src/prototype:\n${duplicates.join("\n")}`);
      process.exit(1);
    }
    fresh = true;
  }
}
// Already live with no versions yet (a restarted first build): src/prototype is kept as it is
// (fresh stays false) and only the live flags below are written, so the viewer finds it
for (const p of allPrototypes()) {
  const isLive = p.slug === slug;
  if (Boolean(p.entry.live) !== isLive) p.save({ ...p.entry, live: isLive });
}

console.log(
  JSON.stringify({
    slug,
    folder: target.folder,
    latest: latest?.n ?? 0,
    next: (latest?.n ?? 0) + 1,
    live: path.relative(ROOT, live),
    fresh,
  }),
);

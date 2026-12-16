// Shared by version-start.mjs and version-finish.mjs: find a prototype, its versions and the
// file that lists them (its own brief.json, or its entry in docs/prototypes/library.json).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

/** The design system folder (where this skill lives) and the workspace above it */
export const ROOT = path.resolve(import.meta.dirname, "../../../..");
export const WORKSPACE = path.resolve(ROOT, "..");
export const HOME = path.join(WORKSPACE, "docs/prototypes");

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
};
const writeJson = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2) + "\n");

/** Every prototype: { slug, entry, folder, save(entry) } */
export const allPrototypes = () => {
  const list = [];
  for (const name of fs.readdirSync(HOME)) {
    const file = path.join(HOME, name, "brief.json");
    const brief = readJson(file, null);
    if (!brief) continue;
    list.push({
      slug: name,
      entry: brief,
      folder: path.join(HOME, name),
      save: (entry) => writeJson(file, entry),
    });
  }
  const libraryFile = path.join(HOME, "library.json");
  for (const old of readJson(libraryFile, [])) {
    if (list.some((p) => p.slug === old.slug)) continue;
    list.push({
      slug: old.slug,
      entry: old,
      folder: path.resolve(HOME, old.folder),
      save: (entry) => {
        const library = readJson(libraryFile, []);
        writeJson(
          libraryFile,
          library.map((e) => (e.slug === old.slug ? entry : e)),
        );
      },
    });
  }
  return list;
};

export const findPrototype = (slug) => {
  const found = allPrototypes().find((p) => p.slug === slug);
  if (!found) throw new Error(`No prototype "${slug}".`);
  return found;
};

export const latestVersion = (entry) =>
  (entry.versions ?? []).reduce((a, b) => (!a || b.n > a.n ? b : a), null);

export const versionDir = (folder, n) => path.join(folder, "versions", `v${n}`);

/** Copies a folder, replacing the target */
export const replaceDir = (from, to) => {
  fs.rmSync(to, { recursive: true, force: true });
  fs.cpSync(from, to, { recursive: true });
};

/** What PrototypeApp.tsx holds after a fresh start: both export forms, renders nothing */
export const PROTOTYPE_APP_STUB = `// Placeholder until the first build writes the prototype: renders nothing.
export function PrototypeApp() {
  return null;
}

export default PrototypeApp;
`;

const configValue = (text, key) => text.match(new RegExp(`\\b${key}:\\s*("(?:[^"\\\\]|\\\\.)*")`))?.[1];

/**
 * Empties src/prototype for a brand-new prototype: keeps the live _tools (newer than the assets copy),
 * puts the starter main.tsx, prototype.css and review.config.ts in, copies the starter prototype.html
 * to <root>/prototype.html and names the slug and title in review.config.ts.
 * Keeps the outgoing review.config.ts Supabase url and key (live comments stay on) and writes a
 * PrototypeApp.tsx stub that renders nothing, so main.tsx's import resolves before the first screen.
 * Assumes the live prototype was already saved back. Never touches vite.prototype.config.mjs.
 */
export const startFresh = ({ root, assets, slug, title }) => {
  const live = path.join(root, "src/prototype");
  // The Supabase values of the outgoing prototype (never printed)
  const outgoing = (() => {
    try {
      return fs.readFileSync(path.join(live, "review.config.ts"), "utf8");
    } catch {
      return "";
    }
  })();
  const supabase = { supabaseUrl: configValue(outgoing, "supabaseUrl"), supabaseKey: configValue(outgoing, "supabaseKey") };
  const keep = fs.mkdtempSync(path.join(os.tmpdir(), "start-fresh-tools-"));
  const tools = path.join(live, "_tools");
  const saved = path.join(keep, "_tools");
  try {
    if (fs.existsSync(tools)) fs.cpSync(tools, saved, { recursive: true });
    fs.rmSync(live, { recursive: true, force: true });
    fs.mkdirSync(live, { recursive: true });
    for (const name of ["main.tsx", "prototype.css", "review.config.ts"]) {
      fs.copyFileSync(path.join(assets, name), path.join(live, name));
    }
    if (fs.existsSync(saved)) fs.cpSync(saved, tools, { recursive: true });
    else fs.cpSync(path.join(assets, "_tools"), tools, { recursive: true });
    fs.writeFileSync(path.join(live, "PrototypeApp.tsx"), PROTOTYPE_APP_STUB);
  } finally {
    fs.rmSync(keep, { recursive: true, force: true });
  }
  fs.copyFileSync(path.join(assets, "prototype.html"), path.join(root, "prototype.html"));
  const config = path.join(live, "review.config.ts");
  let text = fs
    .readFileSync(config, "utf8")
    .replace(/(\btitle:\s*)"(?:[^"\\]|\\.)*"/, (_, k) => k + JSON.stringify(title))
    .replace(/(\bprototype:\s*)"(?:[^"\\]|\\.)*"/, (_, k) => k + JSON.stringify(slug));
  for (const [key, value] of Object.entries(supabase)) {
    if (value) text = text.replace(new RegExp(`(\\b${key}:\\s*)"(?:[^"\\\\]|\\\\.)*"`), (_, k) => k + value);
  }
  fs.writeFileSync(config, text);
};

/** Files and folders under dir that iCloud duplicated ("name 2.ext", "folder 2"), as relative paths */
export const icloudDuplicates = (dir) => {
  const found = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (/ \d+(\.[^/]+)?$/.test(entry.name)) found.push(path.relative(dir, full));
      else if (entry.isDirectory()) walk(full);
    }
  };
  walk(dir);
  return found;
};

/** The brief fields a finished first build sets: { status: "built", screens, motion } */
export const firstBuildFields = (reportJson, motion) => ({
  status: "built",
  screens: Array.isArray(reportJson?.screens) ? reportJson.screens.length : 0,
  motion: motion === "skipped" ? "skipped" : "applied",
});

/** The device sizes of a brief, for the accessibility check */
export const DEVICE_SIZES = {
  iphone: { width: 390, height: 844 },
  "ipad-portrait": { width: 820, height: 1180 },
  "ipad-landscape": { width: 1180, height: 820 },
  desktop: { width: 1440, height: 900 },
};

/** Where an Anthropic API key ("sk-ant-") appears in a text: "label:line" entries, never the value */
export const keyHits = (label, text) =>
  String(text)
    .split("\n")
    .flatMap((line, i) => (line.includes("sk-ant-") ? [`${label}:${i + 1}`] : []));

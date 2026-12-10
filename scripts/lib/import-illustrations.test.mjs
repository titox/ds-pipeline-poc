// .claude/skills/ruby-ship/scripts/import-illustrations.mjs: the zip from
// "Download images" in RubyLint Local goes into docs/pages/img/<Name>/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const cli = path.resolve(import.meta.dirname, "..", "..", ".claude", "skills", "ruby-ship", "scripts", "import-illustrations.mjs");
const hasZip = spawnSync("zip", ["-v"]).status === 0 && spawnSync("unzip", ["-v"]).status === 0;

const md = `# Sample Field: illustrations

Frames on the Figma page "Docs / Sample Field" (section 900:100).

| Do | Don't | Figma frame |
|---|---|---|
| Do one. | Not one. | 900:101, 900:102 |

A Sample Field with two numbered markers. Figma frame 900:103
`;

function setup(images) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "import-ill-"));
  const pages = path.join(dir, "docs", "pages");
  fs.mkdirSync(path.join(pages, "img"), { recursive: true });
  fs.writeFileSync(path.join(pages, "Sample-Field.illustrations.md"), md);
  fs.writeFileSync(path.join(pages, "img", "index.json"), JSON.stringify({ note: "old", images: { "1:1": { file: "img/Other/x.png", frame: "Do / X", scale: 4 } } }));
  const zipDir = path.join(dir, "zip");
  fs.mkdirSync(zipDir);
  const index = { component: "Sample Field", scale: 4, images: {} };
  for (const [id, frame, file] of images) {
    fs.writeFileSync(path.join(zipDir, file), Buffer.from([137, 80, 78, 71, id.length]));
    index.images[id] = { file, frame };
  }
  fs.writeFileSync(path.join(zipDir, "index.json"), JSON.stringify(index));
  spawnSync("zip", ["-q", "-j", path.join(dir, "sample-field-illustrations.zip"), ...fs.readdirSync(zipDir).map((f) => path.join(zipDir, f))]);
  return { dir, pages, zip: path.join(dir, "sample-field-illustrations.zip") };
}
const run = (args, cwd) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", cwd });

test("imports every frame and updates index.json", { skip: !hasZip && "zip or unzip is missing" }, () => {
  const { dir, pages, zip } = setup([
    ["900:101", "Do / One", "do-one.png"],
    ["900:102", "Don't / One", "dont-one.png"],
    ["900:103", "Anatomy / Sample Field", "anatomy-sample-field.png"],
  ]);
  const r = run([zip, "docs/pages/Sample-Field.illustrations.md"], dir);
  assert.equal(r.status, 0, r.stderr);
  for (const f of ["do-one.png", "dont-one.png", "anatomy-sample-field.png"]) assert.ok(fs.existsSync(path.join(pages, "img", "Sample-Field", f)), f);
  const index = JSON.parse(fs.readFileSync(path.join(pages, "img", "index.json"), "utf8"));
  assert.deepEqual(index.images["900:101"], { file: "img/Sample-Field/do-one.png", frame: "Do / One", scale: 4 });
  assert.deepEqual(index.images["1:1"], { file: "img/Other/x.png", frame: "Do / X", scale: 4 });
  assert.match(index.note, /RubyLint Local/);
  assert.equal(index.images["900:100"], undefined); // the section is not a frame
});

test("stops when a frame of the page is missing", { skip: !hasZip && "zip or unzip is missing" }, () => {
  const { dir, pages, zip } = setup([
    ["900:101", "Do / One", "do-one.png"],
    ["900:102", "Don't / One", "dont-one.png"],
  ]);
  const r = run([zip, "docs/pages/Sample-Field.illustrations.md"], dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /900:103/);
  assert.equal(fs.existsSync(path.join(pages, "img", "Sample-Field")), false); // nothing written
});

test("without arguments it prints the usage and exits 1", () => {
  const r = run([], os.tmpdir());
  assert.equal(r.status, 1);
  assert.match(r.stderr, /usage: import-illustrations\.mjs/);
});

test("refuses a file name with a folder in it", { skip: !hasZip && "zip or unzip is missing" }, () => {
  const { dir, pages, zip } = setup([
    ["900:101", "Do / One", "do-one.png"],
    ["900:102", "Don't / One", "dont-one.png"],
    ["900:103", "Anatomy / Sample Field", "anatomy-sample-field.png"],
  ]);
  // Rewrite index.json inside the zip with a path that leaves the folder
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "import-ill-bad-"));
  spawnSync("unzip", ["-q", zip, "-d", tmp]);
  const idx = JSON.parse(fs.readFileSync(path.join(tmp, "index.json"), "utf8"));
  idx.images["900:101"].file = "../../evil.png";
  fs.writeFileSync(path.join(tmp, "index.json"), JSON.stringify(idx));
  fs.rmSync(zip);
  spawnSync("zip", ["-q", "-j", zip, ...fs.readdirSync(tmp).map((f) => path.join(tmp, f))]);
  const r = run([zip, "docs/pages/Sample-Field.illustrations.md"], dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /unsafe or wrong file name for 900:101/);
  assert.equal(fs.existsSync(path.join(pages, "img", "Sample-Field")), false);
});

test("a time in an alt text is not taken for a frame id", { skip: !hasZip && "zip or unzip is missing" }, () => {
  const { dir, pages, zip } = setup([
    ["900:101", "Do / One", "do-one.png"],
    ["900:102", "Don't / One", "dont-one.png"],
    ["900:103", "Anatomy / Sample Field", "anatomy-sample-field.png"],
  ]);
  const file = path.join(pages, "Sample-Field.illustrations.md");
  fs.writeFileSync(file, fs.readFileSync(file, "utf8") + "\n## Images\n\n| Node | Alt |\n|---|---|\n| 900:101 | An alarm set for 10:30 |\n");
  const r = run([zip, "docs/pages/Sample-Field.illustrations.md"], dir);
  assert.equal(r.status, 0, r.stderr);
});

test("reads a zip whose files sit in one folder (the Ruby DS export)", { skip: !hasZip && "zip or unzip is missing" }, () => {
  const { dir, pages, zip } = setup([
    ["900:101", "Do / One", "do-one.png"],
    ["900:102", "Don't / One", "dont-one.png"],
    ["900:103", "Anatomy / Sample Field", "anatomy-sample-field.png"],
  ]);
  // Same files, moved into images/ inside the zip
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "import-ill-folder-"));
  spawnSync("unzip", ["-q", zip, "-d", path.join(tmp, "images")]);
  fs.rmSync(zip);
  spawnSync("zip", ["-q", "-r", zip, "images"], { cwd: tmp });
  const r = run([zip, "docs/pages/Sample-Field.illustrations.md"], dir);
  assert.equal(r.status, 0, r.stderr);
  assert.ok(fs.existsSync(path.join(pages, "img", "Sample-Field", "do-one.png")));
});

import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { assemble } from "./assemble-gallery.mjs";

const write = (file, text = "x") => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

const fixture = (note2 = "Header label fixed") => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "gallery-"));
  const protos = path.join(root, "prototypes");
  const x = path.join(protos, "x");
  write(path.join(x, "prd.md"), "# PRD");
  write(path.join(x, "changes/pending.json"), '{"items":[]}');
  for (const n of [1, 2]) {
    const v = path.join(x, `versions/v${n}`);
    write(path.join(v, `x-prototype-2026-12-0${n}-10-00.html`), `<html>v${n}</html>`);
    write(path.join(v, "general-report.html"), "<html>report</html>");
    write(path.join(v, "general-report.pdf"), "%PDF");
    write(path.join(v, "design-system-gaps.md"), "gaps");
    write(path.join(v, "report.json"), "{}");
    write(path.join(v, "changes.json"), "{}");
    write(path.join(v, "source/prototype/App.tsx"), "code");
  }
  const version = (n, note) => ({
    n,
    date: `2026-12-0${n}T10:00:00Z`,
    stamp: `2026-12-0${n} 10.00`,
    stamps: [`2026-12-0${n} 10.00`],
    note,
    single: `x-prototype-2026-12-0${n}-10-00.html`,
    pdf: "general-report.pdf",
  });
  write(
    path.join(x, "brief.json"),
    JSON.stringify({ title: "X", slug: "x", prototype: "x", prdFile: "prd.md", status: "built", live: true, versions: [version(1, "First build"), version(2, note2)], current: 2 }),
  );
  write(path.join(protos, "library.json"), "[]");
  const studio = path.join(root, "studio-build");
  write(path.join(studio, "studio.html"), '<link rel="manifest" href="/studio.webmanifest" /><link rel="icon" href="/studio-icon.svg" /><script src="./assets/studio-1.js"></script>');
  write(path.join(studio, "assets/studio-1.js"), "js");
  const icons = path.join(root, "icons");
  write(path.join(icons, "studio.webmanifest"), '{"start_url": "/studio.html", "scope": "/", "icons": [{ "src": "/studio-icon.svg" }]}');
  for (const name of ["studio-icon.svg", "studio-icon-192.png", "studio-icon-512.png"]) write(path.join(icons, name));
  const terms = path.join(root, "terms.txt");
  write(terms, "acmecorp\n");
  return { root, protos, studio, icons, terms, out: path.join(root, "site") };
};

const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(path.join(dir, d.name)) : [path.join(dir, d.name)]));

test("assemble copies every version, keeps old links, never the private files", () => {
  const f = fixture();
  const { hits } = assemble(f);
  assert.deepEqual(hits, []);
  const files = (slug) => path.join(f.out, "files", slug);
  assert.ok(fs.existsSync(path.join(files("x"), "v1/x-prototype-2026-12-01-10-00.html")));
  assert.ok(fs.existsSync(path.join(files("x"), "v2/x-prototype-2026-12-02-10-00.html")));
  assert.ok(fs.existsSync(path.join(files("x"), "v2/general-report.pdf")));
  assert.ok(fs.existsSync(path.join(files("x"), "v2/design-system-gaps.md")));
  assert.ok(fs.existsSync(path.join(files("x"), "x-prototype-2026-12-01-10-00.html")), "old link to v1 kept");
  assert.ok(fs.existsSync(path.join(files("x"), "general-report.pdf")), "old report link kept");
  assert.ok(fs.existsSync(path.join(files("x"), "prd.md")));
  // Each version's report links to prd.md beside it
  assert.ok(fs.existsSync(path.join(files("x"), "v1/prd.md")), "PRD next to the v1 report");
  assert.ok(fs.existsSync(path.join(files("x"), "v2/prd.md")), "PRD next to the v2 report");
  const all = walk(f.out).map((file) => path.relative(f.out, file));
  assert.ok(!all.some((file) => /changes\.json|pending\.json|report\.json|[/\\]source[/\\]/.test(file)), all.join("\n"));
  const library = JSON.parse(fs.readFileSync(path.join(f.out, "library.json"), "utf8"));
  assert.equal(library[0].current, 2);
  assert.deepEqual(library[0].versions.map((v) => v.n), [2, 1]);
  assert.equal(library[0].live, false);
  assert.equal(library[0].single, "x-prototype-2026-12-02-10-00.html");
  const index = fs.readFileSync(path.join(f.out, "index.html"), "utf8");
  assert.match(index, /href="\.\/studio\.webmanifest"/);
  assert.ok(fs.existsSync(path.join(f.out, "assets/studio-1.js")));
  assert.match(fs.readFileSync(path.join(f.out, "studio.webmanifest"), "utf8"), /"start_url": "\.\/"/);
  fs.rmSync(f.root, { recursive: true });
});

test("assemble stops on a name from the terms file and leaves no site", () => {
  const f = fixture("Logo of AcmeCorp replaced");
  const { hits } = assemble(f);
  assert.ok(hits.some((hit) => hit.startsWith("version note")), hits.join("\n"));
  assert.ok(!fs.existsSync(f.out));
  assert.ok(!fs.existsSync(`${f.out}.tmp`));
  fs.rmSync(f.root, { recursive: true });
});

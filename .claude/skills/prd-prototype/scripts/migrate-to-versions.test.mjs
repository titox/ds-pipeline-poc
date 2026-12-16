import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { migrateEntry } from "./migrate-to-versions.mjs";

const write = (file, text = "x") => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

const fixture = (layout) => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "migrate-"));
  write(path.join(folder, "x-prototype-2026-12-01-17-07.html"));
  for (const name of ["general-report.html", "general-report.pdf", "design-system-check.md", "design-system-gaps.md", "accessibility-check-375.md", "prd.md"]) {
    write(path.join(folder, name));
  }
  if (layout === "flat") {
    write(path.join(folder, "source/PrototypeApp.tsx"));
    write(path.join(folder, "source/report.json"), "{}");
    write(path.join(folder, "source/prototype.html.bak"), "<html>");
  } else {
    write(path.join(folder, "source/prototype/PrototypeApp.tsx"));
    write(path.join(folder, "source/prototype.html"), "<html>");
  }
  return folder;
};

const record = { slug: "x", prototype: "x", prdFile: "prd.md", status: "built", figmaUrl: "https://figma/x" };

for (const layout of ["flat", "nested"]) {
  test(`migrateEntry moves a ${layout} prototype into versions/v1`, () => {
    const folder = fixture(layout);
    const out = migrateEntry({ folder, record, stamps: { x: ["2026-12-01 16.40", "2026-12-01 17.07"] } });
    const v1 = path.join(folder, "versions/v1");
    for (const name of ["x-prototype-2026-12-01-17-07.html", "general-report.pdf", "design-system-gaps.md", "accessibility-check-375.md", "changes.json"]) {
      assert.ok(fs.existsSync(path.join(v1, name)), name);
    }
    assert.ok(fs.existsSync(path.join(v1, "source/prototype/PrototypeApp.tsx")));
    assert.ok(fs.existsSync(path.join(v1, "source/prototype.html")));
    assert.ok(!fs.existsSync(path.join(folder, "source")), "old source moved");
    assert.ok(fs.existsSync(path.join(folder, "prd.md")), "PRD stays at the root");
    assert.ok(!fs.existsSync(path.join(folder, "general-report.pdf")));
    assert.equal(out.current, 1);
    assert.equal(out.versions[0].stamp, "2026-12-01 17.07");
    assert.deepEqual(out.versions[0].stamps, ["2026-12-01 17.07", "2026-12-01 16.40"]);
    assert.equal(out.versions[0].note, "First build");
    assert.equal(out.versions[0].single, "x-prototype-2026-12-01-17-07.html");
    assert.equal(out.versions[0].figmaUrl, "https://figma/x");
    assert.equal(JSON.parse(fs.readFileSync(path.join(v1, "changes.json"), "utf8")).note, "First build");
    // A second run changes nothing
    assert.deepEqual(migrateEntry({ folder, record: out, stamps: {} }), out);
    fs.rmSync(folder, { recursive: true });
  });
}

test("migrateEntry skips a brief that is not built", () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "migrate-"));
  const brief = { slug: "b", status: "brief" };
  assert.deepEqual(migrateEntry({ folder, record: brief, stamps: {} }), brief);
  assert.ok(!fs.existsSync(path.join(folder, "versions")));
  fs.rmSync(folder, { recursive: true });
});

test("migrateEntry copies the live source when given", () => {
  const folder = fixture("nested");
  const live = fs.mkdtempSync(path.join(os.tmpdir(), "live-"));
  write(path.join(live, "src/prototype/Live.tsx"));
  write(path.join(live, "prototype.html"), "<live>");
  migrateEntry({ folder, record, stamps: {}, liveSource: live });
  const v1 = path.join(folder, "versions/v1/source");
  assert.ok(fs.existsSync(path.join(v1, "prototype/Live.tsx")));
  assert.equal(fs.readFileSync(path.join(v1, "prototype.html"), "utf8"), "<live>");
  assert.ok(fs.existsSync(path.join(live, "src/prototype/Live.tsx")), "live source left in place");
  fs.rmSync(folder, { recursive: true });
  fs.rmSync(live, { recursive: true });
});

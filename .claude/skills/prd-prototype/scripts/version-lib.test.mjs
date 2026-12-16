import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { firstBuildFields, icloudDuplicates, keyHits, startFresh } from "./version-lib.mjs";

const write = (file, text) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
};

const setup = () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "start-fresh-"));
  const root = path.join(tmp, "root");
  const assets = path.join(tmp, "assets");
  write(path.join(assets, "main.tsx"), "// starter main\n");
  write(path.join(assets, "prototype.css"), "/* starter css */\n");
  write(path.join(assets, "prototype.html"), "<html>starter</html>\n");
  write(path.join(assets, "review.config.ts"), 'export const reviewConfig = {\n  title: "Title of the PRD",\n  prototype: "change-me",\n};\n');
  write(path.join(assets, "_tools/old.ts"), "// older tools\n");
  write(path.join(root, "src/prototype/_tools/fonts/x.woff2"), "font");
  write(path.join(root, "src/prototype/_tools/store.ts"), "// live tools\n");
  write(path.join(root, "src/prototype/screens/Home.tsx"), "// old screen\n");
  write(path.join(root, "src/prototype/PrototypeApp.tsx"), "// old app\n");
  write(path.join(root, "prototype.html"), "<html>old</html>\n");
  write(path.join(root, "vite.prototype.config.mjs"), "// keep me\n");
  return { tmp, root, assets };
};

test("startFresh: keeps live _tools, writes slug and title, drops old screens", () => {
  const { root, assets } = setup();
  startFresh({ root, assets, slug: "demo", title: 'Demo "one"' });
  const live = path.join(root, "src/prototype");
  assert.equal(fs.readFileSync(path.join(live, "_tools/fonts/x.woff2"), "utf8"), "font");
  assert.equal(fs.readFileSync(path.join(live, "_tools/store.ts"), "utf8"), "// live tools\n");
  assert.equal(fs.existsSync(path.join(live, "_tools/old.ts")), false);
  assert.equal(fs.existsSync(path.join(live, "screens")), false);
  assert.doesNotMatch(fs.readFileSync(path.join(live, "PrototypeApp.tsx"), "utf8"), /old app/);
  assert.equal(fs.readFileSync(path.join(live, "main.tsx"), "utf8"), "// starter main\n");
  assert.equal(fs.readFileSync(path.join(live, "prototype.css"), "utf8"), "/* starter css */\n");
  const config = fs.readFileSync(path.join(live, "review.config.ts"), "utf8");
  assert.match(config, /prototype: "demo"/);
  assert.match(config, /title: "Demo \\"one\\""/);
  assert.doesNotMatch(config, /change-me|Title of the PRD/);
  assert.equal(fs.readFileSync(path.join(root, "prototype.html"), "utf8"), "<html>starter</html>\n");
  assert.equal(fs.readFileSync(path.join(root, "vite.prototype.config.mjs"), "utf8"), "// keep me\n");
});

test("startFresh: writes a PrototypeApp stub with the name main.tsx imports, rendering nothing", () => {
  const { root, assets } = setup();
  write(path.join(assets, "main.tsx"), 'import { PrototypeApp } from "./PrototypeApp";\n');
  startFresh({ root, assets, slug: "demo", title: "Demo" });
  const stub = fs.readFileSync(path.join(root, "src/prototype/PrototypeApp.tsx"), "utf8");
  assert.match(stub, /export function PrototypeApp\(\)/);
  assert.match(stub, /return null;/);
});

test("startFresh: keeps the outgoing Supabase url and key, so live comments stay on", () => {
  const { root, assets } = setup();
  write(
    path.join(assets, "review.config.ts"),
    'export const reviewConfig = {\n  title: "Title of the PRD",\n  prototype: "change-me",\n  supabaseUrl: "",\n  supabaseKey: "",\n};\n',
  );
  write(
    path.join(root, "src/prototype/review.config.ts"),
    'export const reviewConfig = {\n  title: "Old",\n  prototype: "old",\n  supabaseUrl: "https://example.supabase.co",\n  supabaseKey: "sb_publishable_test",\n};\n',
  );
  startFresh({ root, assets, slug: "demo", title: "Demo" });
  const config = fs.readFileSync(path.join(root, "src/prototype/review.config.ts"), "utf8");
  assert.match(config, /supabaseUrl: "https:\/\/example\.supabase\.co"/);
  assert.match(config, /supabaseKey: "sb_publishable_test"/);
  assert.match(config, /prototype: "demo"/);
  assert.match(config, /title: "Demo"/);
});

test("startFresh: no outgoing config leaves the Supabase values empty", () => {
  const { root, assets } = setup();
  write(path.join(assets, "review.config.ts"), 'export const reviewConfig = {\n  title: "T",\n  prototype: "change-me",\n  supabaseUrl: "",\n  supabaseKey: "",\n};\n');
  startFresh({ root, assets, slug: "demo", title: "Demo" });
  const config = fs.readFileSync(path.join(root, "src/prototype/review.config.ts"), "utf8");
  assert.match(config, /supabaseUrl: ""/);
  assert.match(config, /supabaseKey: ""/);
});

test("icloudDuplicates: finds 'a 2.tsx' and 'screens 2', ignores v2.tsx", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dups-"));
  write(path.join(dir, "a 2.tsx"), "x");
  write(path.join(dir, "a.tsx"), "x");
  write(path.join(dir, "v2.tsx"), "x");
  write(path.join(dir, "screens 2/b.tsx"), "x");
  write(path.join(dir, "screens/c 3.ts"), "x");
  assert.deepEqual(icloudDuplicates(dir).sort(), ["a 2.tsx", "screens 2", "screens/c 3.ts"]);
});

test("firstBuildFields: screens from the report, motion applied unless skipped", () => {
  assert.deepEqual(firstBuildFields({ screens: [{}, {}, {}] }, "applied"), { status: "built", screens: 3, motion: "applied" });
  assert.deepEqual(firstBuildFields({}, "applied"), { status: "built", screens: 0, motion: "applied" });
  assert.deepEqual(firstBuildFields(undefined, "skipped"), { status: "built", screens: 0, motion: "skipped" });
  assert.equal(firstBuildFields({ screens: [{}] }, undefined).motion, "applied");
  assert.equal(firstBuildFields({ screens: [{}] }, "bogus").motion, "applied");
});

test("keyHits: where an API key appears, never the value", () => {
  const fake = "sk-" + "ant-api03-abcdefgh";
  assert.deepEqual(keyHits("report.json", `{\n"a": "${fake}"\n}`), ["report.json:2"]);
  assert.deepEqual(keyHits("note", "First build"), []);
  for (const hit of keyHits("x", fake)) assert.ok(!hit.includes("ant-api03"));
});

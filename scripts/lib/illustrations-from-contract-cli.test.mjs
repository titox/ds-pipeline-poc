// The command line wrapper .claude/skills/ship-component-v2/scripts/illustrations-from-contract.mjs,
// run on the fixture and on temporary copies of it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const cli = path.resolve(import.meta.dirname, "..", "..", ".claude", "skills", "ship-component-v2", "scripts", "illustrations-from-contract.mjs");
const fixture = path.resolve(import.meta.dirname, "fixtures", "Sample-Field.contract.json");
const run = (args, cwd) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", cwd });

// A temporary folder with docs/components and docs/pages, as in the repository.
function tempRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "illustrations-cli-"));
  fs.mkdirSync(path.join(dir, "docs", "components"), { recursive: true });
  fs.mkdirSync(path.join(dir, "docs", "pages"), { recursive: true });
  return dir;
}
const pagesOf = (dir) => fs.readdirSync(path.join(dir, "docs", "pages"));

test("--check on the fixture exits 0, prints the complete line and writes nothing", () => {
  const dir = tempRepo();
  const r = run([fixture, "--check"], dir);
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), "Illustrations complete: 3 pairs, anatomy with 2 parts");
  assert.deepEqual(pagesOf(dir), []);
});

test("--check on a version 3 contract exits 1 with the version line", () => {
  const dir = tempRepo();
  const c = JSON.parse(fs.readFileSync(fixture, "utf8"));
  c.contractVersion = 3;
  const file = path.join(dir, "export-v3.json");
  fs.writeFileSync(file, JSON.stringify(c));
  const r = run([file, "--check"], dir);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /^The contract is version 3\. Export it again with the RubyLint plugin that has the Illustrations section\.$/m);
  assert.deepEqual(pagesOf(dir), []);
});

test("write mode refuses a file that does not end in .contract.json", () => {
  const dir = tempRepo();
  const file = path.join(dir, "Sample-Field-json.json");
  fs.copyFileSync(fixture, file);
  const r = run([file], dir);
  assert.equal(r.status, 1);
  assert.equal(r.stderr.trim(), "Give the contract in docs/components/, for example docs/components/Switch-Field.contract.json.");
  assert.deepEqual(pagesOf(dir), []);
});

test("write mode on docs/components/Sample-Field.contract.json writes docs/pages/Sample-Field.illustrations.md", () => {
  const dir = tempRepo();
  fs.copyFileSync(fixture, path.join(dir, "docs", "components", "Sample-Field.contract.json"));
  const r = run(["docs/components/Sample-Field.contract.json"], dir);
  assert.equal(r.status, 0, r.stderr);
  const out = path.join("docs", "pages", "Sample-Field.illustrations.md");
  assert.equal(r.stdout.trim(), out);
  assert.match(fs.readFileSync(path.join(dir, out), "utf8"), /^# Sample Field: illustrations\n/);
});

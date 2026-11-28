// Exit codes of scripts/code-syntax-check.mjs, run on temporary files.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const cli = path.resolve(import.meta.dirname, "..", "code-syntax-check.mjs");
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "code-syntax-"));

const run = (variables) => {
  const file = path.join(dir, `${Math.random().toString(36).slice(2)}.json`);
  fs.writeFileSync(file, JSON.stringify(variables));
  return spawnSync(process.execPath, [cli, file, "--prefix", "sds"], { encoding: "utf8" }).status;
};

test("an empty array gives 2", () => assert.equal(run([]), 2));
test("a null entry gives 2", () => assert.equal(run([{ name: "color/black/100" }, null]), 2));
test("a missing name gives 1", () => assert.equal(run([{ name: "color/brand/not-a-token" }]), 1));
test("all matching gives 0", () => assert.equal(run([{ name: "color/black/100" }]), 0));

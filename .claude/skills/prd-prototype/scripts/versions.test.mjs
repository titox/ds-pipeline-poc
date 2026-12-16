import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import {
  addPending,
  currentVersion,
  listVersions,
  nextVersion,
  readPending,
  removePending,
  versionDir,
  versionForStamp,
  writePending,
} from "./versions.mjs";

test("listVersions: empty without versions, newest first", () => {
  assert.deepEqual(listVersions({}), []);
  const entry = { versions: [{ n: 1 }, { n: 3 }, { n: 2 }] };
  assert.deepEqual(listVersions(entry).map((v) => v.n), [3, 2, 1]);
  assert.deepEqual(entry.versions.map((v) => v.n), [1, 3, 2], "input not mutated");
});

test("currentVersion: current field, else highest, else null", () => {
  assert.equal(currentVersion({ versions: [{ n: 1 }, { n: 2 }] }).n, 2);
  assert.equal(currentVersion({ versions: [{ n: 1 }, { n: 2 }], current: 1 }).n, 1);
  assert.equal(currentVersion({}), null);
});

test("versionForStamp: finds the version holding the stamp", () => {
  const versions = [
    { n: 1, stamps: ["2026-12-01 17.07"] },
    { n: 2, stamps: ["2026-12-03 10.15", "2026-12-03 11.00"] },
  ];
  assert.equal(versionForStamp(versions, "2026-12-03 11.00"), 2);
  assert.equal(versionForStamp(versions, "2026-11-30 09.00"), null);
  assert.equal(versionForStamp([{ n: 1 }], "x"), null, "a version without stamps");
});

test("nextVersion and versionDir", () => {
  assert.equal(nextVersion({}), 1);
  assert.equal(nextVersion({ versions: [{ n: 1 }, { n: 2 }] }), 3);
  assert.equal(versionDir("/a/b", 3), path.join("/a/b", "versions", "v3"));
});

test("addPending: adds with id and date", () => {
  const list = addPending({ items: [] }, { kind: "prompt", text: "Make the header sticky" }, "2026-12-02T12:00:00Z");
  assert.equal(list.items.length, 1);
  assert.match(list.items[0].id, /^p-/);
  assert.equal(list.items[0].added, "2026-12-02T12:00:00Z");
  assert.equal(list.items[0].text, "Make the header sticky");
});

test("addPending: refuses a comment already pending, and empty text", () => {
  const once = addPending({ items: [] }, { kind: "comment", commentId: "c1", text: "x" }, "t");
  assert.throws(
    () => addPending(once, { kind: "comment", commentId: "c1", text: "x" }, "t"),
    (error) => error.code === "duplicate",
  );
  assert.throws(
    () => addPending({ items: [] }, { kind: "prompt", text: "  " }, "t"),
    (error) => error.code === "empty",
  );
});

test("removePending removes only the matching item", () => {
  let list = addPending({ items: [] }, { kind: "prompt", text: "a" }, "t");
  list = addPending(list, { kind: "prompt", text: "b" }, "t");
  const [first, second] = list.items;
  assert.deepEqual(removePending(list, first.id).items, [second]);
});

test("readPending / writePending round trip", () => {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "versions-"));
  assert.deepEqual(readPending(folder), { items: [] });
  const list = addPending({ items: [] }, { kind: "prompt", text: "a" }, "t");
  writePending(folder, list);
  assert.deepEqual(readPending(folder), list);
  fs.rmSync(folder, { recursive: true });
});

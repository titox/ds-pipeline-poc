// assembleTokens: joins the per-collection exports into the shape of tokens.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { assembleTokens, assemblePartial, keepOrder } from "./token-assemble.mjs";

const current = JSON.parse(
  fs.readFileSync(new URL("../tokens/tokens.json", import.meta.url), "utf8"),
);

test("splitting tokens.json by top-level key and assembling it again gives the same object, in the same key order", () => {
  const parts = Object.entries(current).map(([key, value]) => ({ [key]: value }));
  const assembled = assembleTokens(parts, Object.keys(current));
  assert.deepEqual(assembled, current);
  assert.deepEqual(Object.keys(assembled), Object.keys(current));
});

test("the top-level key order follows the order of the parts", () => {
  const assembled = assembleTokens([{ "@b": { x: 1 } }, { "@a": { y: 2 } }]);
  assert.deepEqual(Object.keys(assembled), ["@b", "@a"]);
});

test("throws naming a required collection that is missing", () => {
  assert.throws(
    () => assembleTokens([{ "@color": {} }], ["@color", "@size"]),
    /@size/,
  );
});

test("throws when two parts carry the same collection", () => {
  assert.throws(
    () => assembleTokens([{ "@color": {} }, { "@color": {} }]),
    /@color/,
  );
});

test("keepOrder puts keys in the order of the reference, new keys last, content untouched", () => {
  const fresh = { b: { y: 1, x: 2 }, a: 3, c: 4, d: { n: 1 } };
  const reference = { a: 0, b: { x: 0, y: 0 }, gone: 0, d: { m: 0, n: 0 } };
  const ordered = keepOrder(fresh, reference);
  assert.deepEqual(ordered, fresh);
  assert.deepEqual(Object.keys(ordered), ["a", "b", "d", "c"]);
  assert.deepEqual(Object.keys(ordered.b), ["x", "y"]);
});

test("keepOrder orders a list of named entries like the reference, new entries last", () => {
  const fresh = [{ name: "C" }, { name: "A" }, { name: "N" }, { name: "B" }];
  const reference = [{ name: "A" }, { name: "B" }, { name: "C" }];
  assert.deepEqual(keepOrder(fresh, reference).map((e) => e.name), ["A", "B", "C", "N"]);
});

test("keepOrder returns the fresh value when there is no reference", () => {
  const fresh = { a: 1 };
  assert.deepEqual(keepOrder(fresh, undefined), fresh);
});

test("assemblePartial keeps a collection that was not exported and replaces the one that was", () => {
  const committed = { "@a": { v: 1 }, "@b": { v: 2 }, "@c": { v: 3 } };
  const result = assemblePartial(committed, [{ "@b": { v: 20 } }]);
  assert.deepEqual(result, { "@a": { v: 1 }, "@b": { v: 20 }, "@c": { v: 3 } });
  assert.deepEqual(Object.keys(result), ["@a", "@b", "@c"]);
});

test("assemblePartial adds a new collection last and follows a given order", () => {
  const committed = { "@a": { v: 1 }, "@b": { v: 2 } };
  assert.deepEqual(Object.keys(assemblePartial(committed, [{ "@n": { v: 9 } }])), ["@a", "@b", "@n"]);
  const ordered = assemblePartial(committed, [{ "@b": { v: 5 } }], ["@b", "@a"]);
  assert.deepEqual(Object.keys(ordered), ["@a", "@b"], "the committed order wins, as in assemble.mjs");
});

test("assemblePartial throws naming a collection of the order that exists nowhere", () => {
  assert.throws(() => assemblePartial({ "@a": {} }, [], ["@a", "@zzz"]), /@zzz/);
});

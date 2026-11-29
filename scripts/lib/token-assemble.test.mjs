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

test("keepOrder keeps two styles that share a name but not a type, in the reference order", () => {
  const reference = [{ type: "TEXT", name: "Body" }, { type: "EFFECT", name: "Body" }];
  const fresh = [{ type: "EFFECT", name: "Body", v: 2 }, { type: "TEXT", name: "Body", v: 1 }];
  assert.deepEqual(keepOrder(fresh, reference), [
    { type: "TEXT", name: "Body", v: 1 },
    { type: "EFFECT", name: "Body", v: 2 },
  ]);
});

test("keepOrder drops nothing when a type and name repeat: the fresh list comes back as it is", () => {
  const fresh = [{ type: "TEXT", name: "Body", v: 1 }, { type: "TEXT", name: "Body", v: 2 }, { type: "TEXT", name: "A" }];
  const reference = [{ type: "TEXT", name: "A" }, { type: "TEXT", name: "Body" }];
  assert.deepEqual(keepOrder(fresh, reference), fresh);
  assert.equal(keepOrder(fresh, reference).length, 3);
});

test("keepOrder takes the fresh value of a changed leaf and lets a removed list entry go", () => {
  const reference = { g: { a: { $value: 1 }, b: { $value: 2 } }, list: [{ name: "X" }, { name: "Y" }] };
  const fresh = { g: { b: { $value: 2 }, a: { $value: 10 } }, list: [{ name: "Y" }] };
  const result = keepOrder(fresh, reference);
  assert.equal(result.g.a.$value, 10);
  assert.deepEqual(Object.keys(result.g), ["a", "b"]);
  assert.deepEqual(result.list, [{ name: "Y" }]);
});

test("assemblePartial drops a committed collection only when it is listed as removed", () => {
  const committed = { "@a": { v: 1 }, "@b": { v: 2 }, "@c": { v: 3 } };
  assert.deepEqual(assemblePartial(committed, [], undefined, ["@b"]), { "@a": { v: 1 }, "@c": { v: 3 } });
  assert.deepEqual(assemblePartial(committed, [], ["@a", "@c"]), committed, "missing from the order list is not removal");
});

test("assemblePartial throws naming a removed key that is not committed, or one also exported", () => {
  assert.throws(() => assemblePartial({ "@a": {} }, [], undefined, ["@nope"]), /@nope/);
  assert.throws(() => assemblePartial({ "@a": {} }, [{ "@a": {} }], undefined, ["@a"]), /@a/);
});

test("assemblePartial throws naming an exported collection that is not in the order list", () => {
  assert.throws(() => assemblePartial({ "@a": {} }, [{ "@n": {} }], ["@a"]), /@n/);
});

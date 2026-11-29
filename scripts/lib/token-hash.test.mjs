// token-hash: order-independent hashes used to see whether Figma differs from the committed files.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { canonical, hashOf, countTokens, stylesForHash, hashesOf } from "./token-hash.mjs";

const read = (relative) => fs.readFileSync(new URL(relative, import.meta.url), "utf8");

test("the order of object keys does not change the hash, at any depth", () => {
  const a = { x: 1, y: { p: [1, 2], q: "z" } };
  const b = { y: { q: "z", p: [1, 2] }, x: 1 };
  assert.equal(canonical(a), canonical(b));
  assert.equal(hashOf(a), hashOf(b));
});

test("a changed value, a renamed key or a new key changes the hash", () => {
  const base = { a: { $value: "#fff" } };
  assert.notEqual(hashOf(base), hashOf({ a: { $value: "#fff1" } }));
  assert.notEqual(hashOf(base), hashOf({ b: { $value: "#fff" } }));
  assert.notEqual(hashOf(base), hashOf({ a: { $value: "#fff" }, c: 1 }));
});

test("the order of an array is part of the hash (effects and modes are ordered)", () => {
  assert.notEqual(hashOf({ e: [1, 2] }), hashOf({ e: [2, 1] }));
});

test("styles: entry order and the per-file key do not change the hash; a changed style does", () => {
  const one = { key: "aaa", name: "Body", type: "TEXT", lineHeight: 1.4 };
  const two = { key: "bbb", name: "Shadow", type: "EFFECT", effects: [] };
  const base = hashOf(stylesForHash([one, two]));
  assert.equal(hashOf(stylesForHash([two, one])), base);
  assert.equal(hashOf(stylesForHash([{ ...one, key: "other" }, two])), base);
  assert.notEqual(hashOf(stylesForHash([{ ...one, lineHeight: 1.5 }, two])), base);
});

test("countTokens counts the nodes that have a $value", () => {
  assert.equal(countTokens({ $extensions: {}, a: { b: { $value: 1 }, c: { $value: 2 } }, d: { $value: 3 } }), 3);
});

test("hashesOf gives a hash and a count per collection and for the styles", () => {
  const result = hashesOf({ "@a": { x: { $value: 1 } } }, [{ name: "S", type: "TEXT" }]);
  assert.deepEqual(Object.keys(result.collections), ["@a"]);
  assert.equal(result.collections["@a"].count, 1);
  assert.equal(result.styles.count, 1);
});

test("the shared functions in export-hashes.js are identical to the ones in token-hash.mjs", () => {
  const between = (text, name) => {
    const start = text.indexOf(`// <shared:${name}>`);
    const end = text.indexOf(`// </shared:${name}>`);
    assert.ok(start >= 0 && end > start, `markers ${name} not found`);
    return text.slice(start, end);
  };
  const mjs = between(read("./token-hash.mjs"), "token-hash");
  const bridge = between(read("../tokens/bridge/export-hashes.js"), "token-hash");
  assert.equal(bridge, mjs);
});

test("the export code copied into export-hashes.js is identical to export-collection.js and export-styles.js", () => {
  const between = (text, name) => {
    const start = text.indexOf(`// <shared:${name}>`);
    const end = text.indexOf(`// </shared:${name}>`);
    assert.ok(start >= 0 && end > start, `markers ${name} not found`);
    return text.slice(start, end);
  };
  const hashes = read("../tokens/bridge/export-hashes.js");
  assert.equal(between(hashes, "collection-export"), between(read("../tokens/bridge/export-collection.js"), "collection-export"));
  assert.equal(between(hashes, "styles-export"), between(read("../tokens/bridge/export-styles.js"), "styles-export"));
});

test("compareHashes reports same, changed, new and removed collections, and the styles", async () => {
  const { compareHashes } = await import("./token-hash.mjs");
  const h = (hash, count = 1) => ({ hash, count });
  const rows = compareHashes(
    { collections: { "@a": h("1"), "@b": h("2"), "@n": h("9") }, styles: h("s1", 3) },
    { collections: { "@a": h("1"), "@b": h("3"), "@gone": h("4") }, styles: h("s0", 3) },
  );
  assert.deepEqual(
    rows.map((row) => `${row.name}:${row.state}`),
    ["@a:same", "@b:changed", "@n:new", "@gone:removed", "styles:changed"],
  );
});

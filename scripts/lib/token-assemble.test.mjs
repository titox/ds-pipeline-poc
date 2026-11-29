// assembleTokens: joins the per-collection exports into the shape of tokens.json.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { assembleTokens } from "./token-assemble.mjs";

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

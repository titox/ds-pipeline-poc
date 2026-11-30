// versionTags: which git tags name a documentation version, newest first.
import { test } from "node:test";
import assert from "node:assert/strict";
import { versionTags } from "./versions.mjs";

test("keeps only tags named docs-v<number>.<number> and returns the versions", () => {
  assert.deepEqual(versionTags(["v1.0.0", "docs-v0.1", "release", "docs-v1.0", "docs-v1", "docs-v1.0.1", "docs-vx.y", "xdocs-v2.0"]), ["1.0", "0.1"]);
});

test("orders numerically, newest first: 0.10 above 0.9", () => {
  assert.deepEqual(versionTags(["docs-v0.9", "docs-v0.10", "docs-v0.2", "docs-v1.0"]), ["1.0", "0.10", "0.9", "0.2"]);
});

test("returns an empty list for no tags or no matching tag", () => {
  assert.deepEqual(versionTags([]), []);
  assert.deepEqual(versionTags(["v1.0.0", "latest"]), []);
});

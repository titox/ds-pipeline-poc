import { test } from "node:test";
import assert from "node:assert/strict";
import { storybookBaseFor, LOCAL_STORYBOOK } from "./storybook-base.mjs";

const configured = "https://example.test/storybook";

test("dev with the local Storybook up uses the local address", () => {
  assert.equal(storybookBaseFor({ mode: "dev", localUp: true, configured }), LOCAL_STORYBOOK);
});
test("dev with the local Storybook down keeps the configured address", () => {
  assert.equal(storybookBaseFor({ mode: "dev", localUp: false, configured }), configured);
});
test("an explicit address wins in both modes", () => {
  for (const mode of ["dev", "build"]) {
    assert.equal(storybookBaseFor({ mode, env: "https://other.test/sb", localUp: true, configured }), "https://other.test/sb");
  }
});
test("build ignores the local Storybook", () => {
  assert.equal(storybookBaseFor({ mode: "build", localUp: true, configured }), configured);
});

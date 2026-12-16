import test from "node:test";
import assert from "node:assert/strict";
import { briefTitle } from "./brief-title.mjs";

test("a typed title wins", () => {
  assert.equal(briefTitle("  My title ", "# Heading"), "My title");
});
test("an empty title takes the first heading", () => {
  assert.equal(briefTitle("", "Intro\n\n# Book a visit\n\n# Second"), "Book a visit");
});
test("a heading with trailing spaces is trimmed", () => {
  assert.equal(briefTitle(undefined, "# Book a visit   \nBody"), "Book a visit");
});
test("no heading falls back", () => {
  assert.equal(briefTitle("", "Just text\n## Sub heading"), "Untitled prototype");
});

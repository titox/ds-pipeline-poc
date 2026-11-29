// boardRow, run on rows shaped like the output of scripts/component-status.mjs --json.
import { test } from "node:test";
import assert from "node:assert/strict";
import { boardRow } from "./board.mjs";

const row = (over = {}) => ({
  name: "Checkbox Field",
  status: "Documented",
  audit: "97%",
  code: true,
  codeConnect: true,
  story: true,
  review: "Pass (round 4, 2026-11-25)",
  page: "Yes",
  ...over,
});
const doc = (component, codeConnect) => ({
  meta: { component },
  tabs: [{ title: "Usage", blocks: [{ type: "status", rows: [["Design", "Ready", ""], ["Code Connect", codeConnect, "x"]] }] }],
});

test("a documented component with a passed review", () => {
  assert.deepEqual(boardRow(row(), doc("Checkbox Field", "Ready")), {
    name: "Checkbox Field",
    slug: "checkbox-field",
    react: "Ready",
    review: "Passed",
    codeConnect: "Ready",
    documentation: "Ready",
    audit: "97%",
  });
});

test("a failed review with a page gives Failed and a slug", () => {
  const r = boardRow(row({ name: "Input Field", review: "Fail (round 2, 2026-11-25)", audit: "97%" }), doc("Input Field", "Ready"));
  assert.equal(r.review, "Failed");
  assert.equal(r.slug, "input-field");
});

test("a component with only a contract has no slug and nothing ready", () => {
  const r = boardRow(row({ name: "Radio Group", code: false, story: false, codeConnect: false, review: "None", audit: "90%" }), null);
  assert.deepEqual(r, {
    name: "Radio Group",
    slug: null,
    react: "Missing",
    review: "Not tested",
    codeConnect: "Missing",
    documentation: "Missing",
    audit: "90%",
  });
});

test("Code Connect comes from the page's block over the script's value", () => {
  assert.equal(boardRow(row({ codeConnect: false }), doc("Checkbox Field", "Pending")).codeConnect, "Pending");
  assert.equal(boardRow(row({ codeConnect: true }), doc("Checkbox Field", "Ready")).codeConnect, "Ready");
});

test("without a page, Code Connect is Pending when the file exists", () => {
  assert.equal(boardRow(row({ codeConnect: true }), null).codeConnect, "Pending");
});

test("React needs both the component and its story; the verdict text is read tolerantly", () => {
  assert.equal(boardRow(row({ story: false }), null).react, "Missing");
  assert.equal(boardRow(row({ review: "  Pass, round 2 (late)" }), null).review, "Passed");
  assert.equal(boardRow(row({ review: "Fail, again" }), null).review, "Failed");
});

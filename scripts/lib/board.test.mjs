// boardRow, run on rows shaped like the output of scripts/component-status.mjs --json.
import { test } from "node:test";
import assert from "node:assert/strict";
import { boardOrder, boardRow } from "./board.mjs";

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
const doc = (component, codeConnect, { draft = false, head = ["Area", "Status", "Detail"], rows } = {}) => ({
  meta: { component, draft },
  tabs: [{ title: "Usage", blocks: [{ type: "status", head, rows: rows ?? [["Design", "Ready", ""], ["Code Connect", codeConnect, "x"]] }] }],
});

test("a documented component with a passed review", () => {
  assert.deepEqual(boardRow(row(), doc("Checkbox Field", "Ready")), {
    name: "Checkbox Field",
    slug: "checkbox-field",
    react: "Ready",
    review: "Passed",
    codeConnect: "Ready",
    documentation: "Ready",
    audit: "97",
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
    audit: "90",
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

test("a draft page has no link and its documentation is Pending, not Ready and not Missing", () => {
  const r = boardRow(row({ name: "Button" }), doc("Button", "Ready", { draft: true }));
  assert.equal(r.slug, null);
  assert.equal(r.documentation, "Pending");
  assert.equal(r.codeConnect, "Ready");
});

test("the status block is read by column name, as both converters read it", () => {
  const head = ["Status", "Area", "Detail"];
  const r = boardRow(row(), doc("Checkbox Field", null, { head, rows: [["Ready", "Design", ""], ["Known issues", "Code Connect", "x"]] }));
  assert.equal(r.codeConnect, "Known issues");
});

test("the audit is the score alone, and the rows are ordered by name as in Supernova", () => {
  assert.equal(boardRow(row({ audit: "97% (v3)" }), null).audit, "97");
  assert.deepEqual(boardOrder([{ name: "Button Danger" }, { name: "Checkbox Field" }, { name: "Button" }]).map((r) => r.name), ["Button", "Button Danger", "Checkbox Field"]);
});

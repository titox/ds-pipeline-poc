import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { contractVersion, scoreOf, handoffOf, illustrationsOf } from "./contract.mjs";

const sample = JSON.parse(fs.readFileSync(new URL("./fixtures/Sample-Field.contract.json", import.meta.url), "utf8"));

const v2 = { component: "Radio Field", readinessScore: 91, mcpScore: 72 };
const v3 = {
  contractVersion: 3, component: "Radio Field", auditScore: 88,
  audit: { aiHandoff: [
    { check: "Auto layout", status: "pass", suggestion: "ok" },
    { check: "Variables mapped to code", status: "fail", value: "0 of 12", suggestion: "No variable has code syntax" },
    { check: "Usage guidance", status: "warning", suggestion: "Says what it is, not when to use it" },
    { check: "Code Connect", status: "info", suggestion: "Not checked" },
  ] },
};

test("version", () => {
  assert.equal(contractVersion(v2), 2);
  assert.equal(contractVersion(v3), 3);
});

test("score", () => {
  assert.deepEqual(scoreOf(v2), { label: "Readiness", value: 91 });
  assert.deepEqual(scoreOf(v3), { label: "Audit", value: 88 });
  assert.deepEqual(scoreOf({}), { label: "Readiness", value: null });
});

test("handoff", () => {
  assert.equal(handoffOf(v2), null);
  assert.equal(handoffOf({ contractVersion: 3, audit: {} }), null);
  const h = handoffOf(v3);
  assert.deepEqual([h.pass, h.fail, h.warning, h.info], [1, 1, 1, 1]);
  assert.deepEqual(h.problems.map((p) => p.check), ["Variables mapped to code", "Usage guidance"]);
});

test("version 4 reads like version 3", () => {
  const v4 = { contractVersion: 4, auditScore: 97, audit: { aiHandoff: [{ status: "pass" }] } };
  assert.equal(contractVersion(v4), 4);
  assert.deepEqual(scoreOf(v4), { label: "Audit", value: 97 });
  assert.equal(handoffOf(v4).pass, 1);
});
test("illustrationsOf stops on version 3, on null and on complete false", () => {
  assert.match(illustrationsOf({ contractVersion: 3 }).missing[0], /version 3/);
  assert.match(illustrationsOf({ contractVersion: 4, illustrations: null }).missing[0], /no illustrations/);
  const gap = { contractVersion: 4, illustrations: { complete: false, missing: ["Pair 2: the Don't frame was deleted"] } };
  assert.deepEqual(illustrationsOf(gap), { ok: false, missing: ["Pair 2: the Don't frame was deleted"] });
});
test("illustrationsOf does not trust complete: true", () => {
  const c = structuredClone(sample); c.illustrations.pairs[1].dont.nodeId = null;
  assert.deepEqual(illustrationsOf(c), { ok: false, missing: ["Pair 2: the Don't has no frame"] });
});
test("illustrationsOf passes the fixture", () => {
  assert.deepEqual(illustrationsOf(sample), { ok: true, missing: [] });
});
test("illustrationsOf with complete false and no usable reason falls back to the structural check", () => {
  const c = structuredClone(sample); c.illustrations.complete = false; c.illustrations.missing = [];
  c.illustrations.pairs[0].do.alt = "";
  assert.deepEqual(illustrationsOf(c), { ok: false, missing: ["Pair 1: the Do alternative text is empty"] });
  const d = structuredClone(sample); d.illustrations.complete = false; d.illustrations.missing = [42, ""];
  d.illustrations.anatomy.nodeId = null;
  assert.deepEqual(illustrationsOf(d), { ok: false, missing: ["Anatomy: no frame"] });
});
test("illustrationsOf with complete false, no missing and good data gives the fixed line", () => {
  const c = structuredClone(sample); c.illustrations.complete = false; delete c.illustrations.missing;
  assert.deepEqual(illustrationsOf(c), { ok: false, missing: ["The export says the illustrations are incomplete but gives no reason. Export again from the plugin."] });
});

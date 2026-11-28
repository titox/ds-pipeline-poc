import { test } from "node:test";
import assert from "node:assert/strict";
import { contractVersion, scoreOf, handoffOf } from "./contract.mjs";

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

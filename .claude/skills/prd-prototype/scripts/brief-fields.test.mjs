import test from "node:test";
import assert from "node:assert/strict";
import { briefFields } from "./brief-fields.mjs";

test("unknown devices are dropped, duplicates collapse", () => {
  const r = briefFields({ devices: ["iphone", "toaster", "iphone", "desktop"] });
  assert.deepEqual(r.fields.devices, ["iphone", "desktop"]);
});
test("no known device is an error", () => {
  assert.equal(briefFields({ devices: ["toaster"] }).ok, false);
  assert.equal(briefFields({}).ok, false);
  assert.equal(briefFields(null).ok, false);
});
test("__proto__ start device falls back to the first device", () => {
  assert.equal(briefFields({ devices: ["desktop"], startDevice: "__proto__" }).fields.startDevice, "desktop");
  assert.equal(briefFields({ devices: ["iphone", "desktop"], startDevice: "desktop" }).fields.startDevice, "desktop");
});
test("newlines collapse and lengths are capped", () => {
  const r = briefFields({ devices: ["iphone"], language: "Eng\nlish\r\n now", flows: ["a\nb", "", "x".repeat(300)] });
  assert.equal(r.fields.language, "Eng lish now");
  assert.equal(r.fields.flows[0], "a b");
  assert.equal(r.fields.flows.length, 2);
  assert.equal(r.fields.flows[1].length, 200);
});
test("extra keys are dropped; where defaults to claude-code; empty language is left out", () => {
  const r = briefFields({ devices: ["iphone"], live: true, current: 3, versions: [1], language: "" });
  assert.deepEqual(Object.keys(r.fields).sort(), ["devices", "flows", "modelScreen", "startDevice", "where"]);
  assert.equal(r.fields.where, "claude-code");
  assert.equal(briefFields({ devices: ["iphone"], where: "studio" }).fields.where, "studio");
});

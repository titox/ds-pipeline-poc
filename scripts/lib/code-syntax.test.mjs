import { test } from "node:test";
import assert from "node:assert/strict";
import { webNameFor, customProperties, checkCodeSyntax } from "./code-syntax.mjs";

test("same rule as the plugin", () => {
  assert.equal(webNameFor("bg/neutral/weak", "", false), "var(--bg-neutral-weak)");
  assert.equal(webNameFor("bg/neutral/weak", "ds", false), "var(--ds-bg-neutral-weak)");
  assert.equal(webNameFor("bg/neutral/weak", "", true), "var(--neutral-weak)");
  assert.equal(webNameFor("bg", "", true), "var(--bg)");
});

const themeCss = ":root {\n  --sds-color-black-100: #0c0c0d0d;\n  --sds-size-space-200: 8px;\n}";

test("custom properties are read from the css", () => {
  assert.deepEqual([...customProperties(themeCss)], ["--sds-color-black-100", "--sds-size-space-200"]);
});

test("variables are sorted into set, matching and missing", () => {
  const r = checkCodeSyntax({
    themeCss, prefix: "sds", dropTopGroup: false,
    variables: [
      { name: "color/black/100" },
      { name: "size/space/200", codeSyntax: { WEB: "var(--sds-size-space-200)" } },
      { name: "color/brand/unknown" },
    ],
  });
  assert.equal(r.set, 1);
  assert.deepEqual(r.matching, ["color/black/100"]);
  assert.deepEqual(r.missing, [{ variable: "color/brand/unknown", name: "var(--sds-color-brand-unknown)" }]);
});

test("two unset variables with the same computed name are both ambiguous", () => {
  const r = checkCodeSyntax({
    themeCss, prefix: "sds", dropTopGroup: false,
    variables: [
      { name: "color/black/100", collection: "Primitives" },
      { name: "color/black/100", collection: "Brand" },
    ],
  });
  assert.deepEqual(r.matching, []);
  assert.deepEqual(r.missing, []);
  assert.deepEqual(r.ambiguous, [
    { variable: "color/black/100", name: "var(--sds-color-black-100)" },
    { variable: "color/black/100", name: "var(--sds-color-black-100)" },
  ]);
});

test("an unset variable whose name equals a set WEB value is ambiguous", () => {
  const r = checkCodeSyntax({
    themeCss, prefix: "sds", dropTopGroup: false,
    variables: [
      { name: "space/200", codeSyntax: { WEB: "var(--sds-size-space-200)" } },
      { name: "size/space/200" },
    ],
  });
  assert.equal(r.set, 1);
  assert.deepEqual(r.matching, []);
  assert.deepEqual(r.missing, []);
  assert.deepEqual(r.ambiguous, [{ variable: "size/space/200", name: "var(--sds-size-space-200)" }]);
});

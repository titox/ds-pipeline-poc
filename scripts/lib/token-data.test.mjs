// tokenData: the data behind the Tokens page of the Docusaurus site.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tokenData } from "./token-data.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const NS = "com.figma.sds";
const leaf = (type, modes) => ({ $type: type, $value: Object.values(modes)[0], $extensions: { [NS]: { figmaId: "x", modes } } });

const fixture = {
  "@color_primitives": {
    brand: { 200: leaf("color", { value: "#e6e6e6" }), 100: leaf("color", { value: "#f5f5f5" }), 1000: leaf("color", { value: "#111111" }) },
    white: { 1000: leaf("color", { value: "#ffffff" }) },
    gray: { 900: leaf("color", { value: "#1e1e1e" }) },
  },
  "@color": {
    background: {
      default: {
        default: leaf("color", { sds_light: "{@color_primitives.White.1000}", sds_dark: "{@color_primitives.Gray.900}" }),
      },
    },
    text: { default: { inverse: leaf("color", { sds_light: "{@color_primitives.White.1000}", sds_dark: "#000000" }) } },
  },
  "@size": { space: { 100: leaf("number", { default: 4 }) }, radius: { full: leaf("number", { default: 9999 }) } },
  "@typography_primitives": {
    "family-sans": leaf("fontFamily", { default: "Inter" }),
    "scale-03": leaf("number", { default: 16 }),
    "weight-bold": leaf("fontWeight", { default: 700 }),
  },
  "@typography": {
    body: {
      "font-family": leaf("fontFamily", { mode_1: "{@typography_primitives.Family Sans}" }),
      "size-medium": leaf("number", { mode_1: "{@typography_primitives.Scale 03}" }),
    },
  },
};

test("a semantic colour resolves its alias to a value in both modes", () => {
  const [bg, inverse] = tokenData(fixture).semanticColours;
  assert.deepEqual(bg, { name: "background/default/default", cssVar: "--sds-color-background-default-default", light: "#ffffff", dark: "#1e1e1e" });
  assert.equal(inverse.dark, "#000000");
});

test("ramps keep the step order of the source", () => {
  const { ramps } = tokenData(fixture);
  assert.deepEqual(ramps.map((r) => r.hue), ["brand", "white", "gray"]);
  // Integer-like keys are ordered by JavaScript, so the order is that of the parsed file.
  assert.deepEqual(ramps[0].steps.map((s) => s.name), Object.keys(fixture["@color_primitives"].brand).map((k) => `brand/${k}`));
  assert.deepEqual(ramps[0].steps[0], { name: "brand/100", cssVar: "--sds-color-brand-100", value: "#f5f5f5" });
});

test("sizes carry their group, and typography resolves its aliases", () => {
  const { sizes, typography } = tokenData(fixture);
  assert.deepEqual(sizes[0], { group: "space", name: "space/100", cssVar: "--sds-size-space-100", value: "4px" });
  const byName = Object.fromEntries(typography.map((t) => [t.name, t]));
  assert.equal(byName["weight-bold"].value, "700");
  assert.equal(byName["scale-03"].value, "16px");
  assert.deepEqual(byName["body/font-family"], { name: "body/font-family", cssVar: "--sds-typography-body-font-family", value: "Inter" });
  assert.equal(byName["body/size-medium"].value, "16px");
});

test("an alias that points nowhere is an error, not a blank swatch", () => {
  const broken = structuredClone(fixture);
  broken["@color"].background.default.default.$extensions[NS].modes.sds_dark = "{@color_primitives.Gray.50}";
  assert.throws(() => tokenData(broken), /Gray\.50/);
});

const real = JSON.parse(fs.readFileSync(path.join(root, "scripts/tokens/tokens.json"), "utf8"));
const css = fs.readFileSync(path.join(root, "src/theme.css"), "utf8");
// The light colour block is the one under the "color: sds_light" comment; the
// primitives sit in their own block above it.
const lightBlock = css.match(/\/\* color: sds_light \(default\) \*\/\n:root \{\n([\s\S]*?)\n\}/)[1];
const lightDeclarations = [...lightBlock.matchAll(/^\s*(--sds-color-[\w-]+):/gm)].map((m) => m[1]);

test("cssVar of a known token is the name found in theme.css", () => {
  const { semanticColours, ramps, sizes } = tokenData(real);
  const bg = semanticColours.find((c) => c.name === "background/default/default");
  assert.equal(bg.cssVar, "--sds-color-background-default-default");
  assert.ok(lightDeclarations.includes(bg.cssVar));
  assert.match(css, new RegExp(`${ramps[0].steps[0].cssVar}:`));
  assert.match(css, new RegExp(`${sizes[0].cssVar}:`));
});

test("every semantic colour is declared in the light block of theme.css, and the counts agree", () => {
  const { semanticColours } = tokenData(real);
  assert.equal(semanticColours.length, lightDeclarations.length);
  assert.deepEqual(semanticColours.map((c) => c.cssVar).sort(), [...lightDeclarations].sort());
});

test("light and dark differ for the default background of the real file", () => {
  const bg = tokenData(real).semanticColours.find((c) => c.name === "background/default/default");
  assert.notEqual(bg.light, bg.dark);
  assert.match(bg.light, /^#[0-9a-f]{6,8}$/i);
});

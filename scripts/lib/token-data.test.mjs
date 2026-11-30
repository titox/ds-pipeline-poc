// tokenData: the data behind the Tokens page of the Docusaurus site.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { colourOf, tokenData, tokenPage } from "./token-data.mjs";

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

// ---- tokenPage: the sections and tabs of the Tokens page -----------------------

const styles = JSON.parse(fs.readFileSync(path.join(root, "scripts/tokens/styles.json"), "utf8"));
const page = tokenPage(real, styles);
const titles = (section) => page[section].tabs.map((t) => t.title);
const tab = (section, name) => page[section].tabs.find((t) => t.title === name);
const names = (t) => t.groups.flatMap((g) => g.tokens.map((k) => (g.name ? `${g.name}/${k.name}` : k.name)));

test("colourOf splits a colour with transparency into its hex and its opacity", () => {
  assert.deepEqual(colourOf("#0c0c0d0d"), { hex: "#0c0c0d", alpha: 0.05, css: "#0c0c0d0d", label: "rgba(12,12,13,5%)" });
  assert.equal(colourOf("#FFFFFF").label, "#ffffff");
});

test("the page has the sections and tabs of the Tokens page in Supernova, in its order", () => {
  assert.deepEqual(Object.keys(page), ["semantic", "primitives", "typography", "size", "effects", "strings"]);
  assert.deepEqual(titles("semantic"), ["Background", "Text", "Border", "Icon"]);
  assert.deepEqual(titles("primitives"), ["Brand", "Gray", "Slate", "Red", "Green", "Yellow", "Blue", "Pink", "Black", "White"]);
  assert.deepEqual(titles("typography"), ["Text styles", "Font family", "Font size", "Font style"]);
  assert.deepEqual(titles("size"), ["Space", "Radius", "Dimension", "Device width"]);
  assert.deepEqual(titles("effects"), ["Shadow", "Blur"]);
});

test("every token of the token file is on the page exactly once", () => {
  const vars = Object.values(page).flatMap((s) => s.tabs.flatMap((t) => t.groups.flatMap((g) => g.tokens.map((k) => k.cssVar))));
  assert.equal(new Set(vars).size, vars.length, "no token is listed twice");
  const all = tokenData(real);
  const fromFile = [...all.semanticColours, ...all.ramps.flatMap((r) => r.steps), ...all.sizes, ...all.typography].map((t) => t.cssVar);
  for (const v of fromFile) assert.ok(vars.includes(v), `${v} is missing from the page`);
});

test("a semantic colour shows both modes, written as the published Supernova page writes them", () => {
  const t = tab("semantic", "Background").groups[0].tokens[0];
  assert.equal(t.name, "Default");
  assert.equal(t.light.label, "#ffffff");
  assert.equal(t.dark.label, "#1e1e1e");
  assert.equal(tab("semantic", "Text").groups[0].tokens[1].dark.label, "rgba(255,255,255,70%)");
  assert.equal(t.cssVar, "--sds-color-background-default-default");
});

test("a numbered scale is in numeric order, and the focus role comes last", () => {
  assert.deepEqual(names(tab("size", "Space")).slice(0, 4), ["Space/0", "Space/050", "Space/100", "Space/150"]);
  assert.equal(tab("semantic", "Border").groups.at(-1).name, "Focus");
  assert.deepEqual(tab("primitives", "Brand").groups[0].tokens.map((k) => k.name), ["100", "200", "300", "400", "500", "600", "700", "800", "900", "1000"]);
});

test("the opaque scales have a contrast grid, the transparency scales do not", () => {
  assert.equal(tab("primitives", "Brand").grid, true);
  assert.equal(tab("primitives", "Black").grid, false);
});

test("text styles resolve their variables, and Figma-internal styles are left out", () => {
  const t = tab("typography", "Text styles");
  assert.equal(t.groups[0].tokens[0].value, "Inter 700 72px/120%");
  assert.equal(t.groups[0].tokens.find((k) => k.name === "Body Emphasis").value, "Inter Italic 16px/140%");
  assert.equal(t.groups[0].tokens.find((k) => k.name === "Body Emphasis").font.italic, true);
  assert.deepEqual(t.groups.map((g) => g.name), ["", "Single Line"]);
  assert.equal(t.groups[0].tokens.find((k) => k.name === "Body Link").value, "Inter 400 16px/140%, underline");
  assert.match(t.groups[1].tokens[0].description, /^Used for any text element/);
  assert.ok(!names(t).some((n) => /utilities/i.test(n)));
  const css = fs.readFileSync(path.join(root, "src/theme.css"), "utf8");
  for (const k of t.groups.flatMap((g) => g.tokens)) assert.ok(css.includes(`${k.cssVar}:`), `${k.cssVar} is in theme.css`);
});

test("effects: shadows in numeric order with their CSS value, blurs with their kind", () => {
  const shadow = tab("effects", "Shadow");
  assert.deepEqual(shadow.groups.map((g) => g.name), ["Drop Shadow", "Inner Shadow"]);
  assert.deepEqual(shadow.groups[0].tokens.map((k) => k.name), ["100", "200", "300", "400", "500", "600"].map((n) => `Drop Shadow / ${n}`));
  assert.equal(shadow.groups[0].tokens[0].value, "0 1px 4px 0 rgba(12,12,13,5%)");
  assert.equal(shadow.groups[0].tokens[0].shadow, "0 1px 4px 0 rgba(12, 12, 13, 0.05)");
  assert.ok(shadow.groups[1].tokens[0].value.startsWith("inset "));
  assert.deepEqual(tab("effects", "Blur").groups[0].tokens.map((k) => k.value), ["backdrop-filter: blur(4px)", "filter: blur(4px)", "backdrop-filter: blur(4px)"]);
  const css = fs.readFileSync(path.join(root, "src/theme.css"), "utf8");
  for (const k of page.effects.tabs.flatMap((t) => t.groups.flatMap((g) => g.tokens))) assert.ok(css.includes(`${k.cssVar}:`), `${k.cssVar} is in theme.css`);
});

test("every number is written in pixels, as Supernova writes it", () => {
  const dimension = tab("size", "Dimension").groups[0].tokens;
  assert.equal(dimension.find((k) => k.name === "Weight Bold").value, "700px");
  assert.equal(dimension.find((k) => k.name === "Root Font Size").value, "16px");
  assert.equal(tab("size", "Device width").groups[0].tokens[0].value, "1200px");
  assert.deepEqual(names(page.strings.tabs[0]), ["Device", "Body/Font Style Italic"]);
});

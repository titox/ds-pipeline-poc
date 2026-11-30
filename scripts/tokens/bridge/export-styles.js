// Body of one `figma_execute` call: exports the local text, effect and paint styles as an
// array with the shape of scripts/tokens/styles.json.
//
// Origin: the style reading (getLocalEffectStylesAsync, getLocalPaintStylesAsync,
// getLocalTextStylesAsync and the boundVariables handling) follows
// scripts/tokens/figma-plugin-styles-json/code.js. One deliberate difference: the styles
// plugin writes fontName, a variables map and extra hex fields, which are not the shape
// scripts/tokens/app.mjs reads. The committed styles.json has the shape built by
// scripts/tokens/fromFigma.mjs (fileRESTResponseToStylesJSON), so this file returns that
// shape: text styles as { type, name, fontSize, fontFamily, fontWeight, fontStyle, lineHeight,
// textDecoration (only when the style has one), description }
// where a bound variable is { type: "VARIABLE_ALIAS", id }, effect styles with their effects
// and boundVariables, and paint styles as { key, name, styleType, remote, description }.
// The result is small (about 26 kB), so it is returned in one call.
// The block between the shared markers is identical in export-hashes.js (a test checks it).

// <shared:styles-export>
const EFFECT_KEY_ORDER = [
  "type", "visible", "color", "blendMode", "offset", "radius", "spread",
  "showShadowBehindNode", "boundVariables",
];

const BOUND_KEY_ORDER = ["radius", "spread", "color", "offsetX", "offsetY"];

function orderKeys(object, order = EFFECT_KEY_ORDER) {
  const ordered = {};
  order.filter((key) => key in object).forEach((key) => (ordered[key] = object[key]));
  Object.keys(object).forEach((key) => {
    if (!(key in ordered)) ordered[key] = object[key];
  });
  return ordered;
}

// The REST export has no blurType, and leaves out a spread of 0 when a variable is bound to it.
// The generator uses the bound variable then, so both are left out to keep the committed shape.
function effectShape(effect) {
  const { blurType, ...rest } = JSON.parse(JSON.stringify(effect));
  if (rest.spread === 0 && rest.boundVariables && rest.boundVariables.spread) delete rest.spread;
  if (rest.boundVariables) rest.boundVariables = orderKeys(rest.boundVariables, BOUND_KEY_ORDER);
  return orderKeys(rest);
}

async function readStyles() {
  const result = [];

  for (const style of await figma.getLocalTextStylesAsync()) {
    const bound = style.boundVariables || {};
    const alias = (property, fallback) => (bound[property] ? bound[property] : fallback);
    result.push({
      type: "TEXT",
      name: style.name,
      fontSize: alias("fontSize", style.fontSize),
      fontFamily: alias("fontFamily", style.fontName.family),
      // Not bound: left out, as the REST export does.
      fontWeight: bound.fontWeight || undefined,
      fontStyle: alias("fontStyle", /italic/i.test(style.fontName.style) ? "italic" : "normal"),
      // Unitless line height (1.4 for 140%); not a variable in Figma.
      lineHeight:
        style.lineHeight && style.lineHeight.unit === "PERCENT"
          ? Math.round(style.lineHeight.value) / 100
          : undefined,
      // "UNDERLINE" or "STRIKETHROUGH"; left out when the style has none.
      textDecoration:
        style.textDecoration && style.textDecoration !== "NONE" ? style.textDecoration : undefined,
      // The designer's note on the style; the documentation shows it under the name.
      description: style.description || "",
    });
  }

  for (const style of await figma.getLocalEffectStylesAsync()) {
    result.push({
      key: style.key,
      name: style.name,
      styleType: "EFFECT",
      remote: style.remote,
      description: style.description,
      type: "EFFECT",
      effects: style.effects.map(effectShape),
    });
  }

  for (const style of await figma.getLocalPaintStylesAsync()) {
    result.push({
      key: style.key,
      name: style.name,
      styleType: "FILL",
      remote: style.remote,
      description: style.description,
    });
  }

  return JSON.parse(JSON.stringify(result));
}
// </shared:styles-export>

return await readStyles();

// Body of one `figma_execute` call: returns only small hashes of what export-collection.js and
// export-styles.js would produce, so a normal run does not pass ~100 kB of JSON through the
// assistant. Compare the result with the committed files using check.mjs.
//
//   { collections: { "<key>": { hash, count } ... }, styles: { hash, count } }
//
// The hash is order-independent (object keys sorted; styles sorted by type and name, without
// the per-file `key`). Read only: nothing in the document is changed.
// The blocks between the shared markers are identical to export-collection.js, export-styles.js
// and scripts/lib/token-hash.mjs (a test checks it).

// <shared:token-hash>
function fnv(text) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16);
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") {
    const sorted = {};
    Object.keys(value).sort().forEach((key) => (sorted[key] = sortKeys(value[key])));
    return sorted;
  }
  return value;
}

// JSON with the keys of every object sorted, so the order Figma lists things in does not matter.
function canonical(value) {
  return JSON.stringify(sortKeys(value));
}

function hashOf(value) {
  return fnv(canonical(value));
}

// Number of tokens in a collection: every node that has a $value.
function countTokens(node) {
  if (!node || typeof node !== "object") return 0;
  if ("$value" in node) return 1;
  return Object.keys(node).reduce((sum, key) => sum + countTokens(node[key]), 0);
}

// Styles in a stable order (by type, then name) without `key`, which Figma assigns per file.
function stylesForHash(styles) {
  return styles
    .map(({ key, ...rest }) => rest)
    .sort((a, b) => {
      const left = `${a.type}|${a.name}`;
      const right = `${b.type}|${b.name}`;
      return left < right ? -1 : left > right ? 1 : 0;
    });
}
// </shared:token-hash>

// <shared:collection-export>
const KEY_PREFIX_COLLECTION = `@`;
const NAMESPACE = "com.figma.sds";

const variableCache = new Map();
async function getVariable(id) {
  if (!variableCache.has(id)) {
    variableCache.set(id, await figma.variables.getVariableByIdAsync(id));
  }
  return variableCache.get(id);
}

async function collectionAsJSON(
  collectionIdToKeyMap,
  { modes, variableIds, id: figmaId },
) {
  const collection = {};
  const { keyToId, idToKey } = uniqueKeyIdMaps(modes, "modeId");
  const modeKeys = Object.values(idToKey);
  collection.$extensions = {
    [NAMESPACE]: { figmaId, modes: modeKeys },
  };
  for (const variableId of variableIds) {
    const { name, resolvedType, valuesByMode, description } =
      await getVariable(variableId);
    const value = valuesByMode[keyToId[modeKeys[0]]];
    const fontWeight =
      resolvedType === "FLOAT" &&
      Boolean(name.match(/\/?weight/i)) &&
      "fontWeight";
    const fontFamily =
      resolvedType === "STRING" &&
      Boolean(name.match(/\/?family/i)) &&
      "fontFamily";
    if (
      (value !== undefined &&
        ["COLOR", "FLOAT", "STRING"].includes(resolvedType)) ||
      fontFamily
    ) {
      let obj = collection;
      name.split("/").forEach((groupName) => {
        const safeName = groupName
          .split(/[^\da-zA-Z]+/)
          .join("-")
          .toLowerCase();
        obj[safeName] = obj[safeName] || {};
        obj = obj[safeName];
      });
      obj.$type =
        resolvedType === "COLOR"
          ? "color"
          : resolvedType === "FLOAT"
            ? fontWeight || "number"
            : fontFamily || "unknown";
      obj.$value = await valueToJSON(value, resolvedType, collectionIdToKeyMap);
      obj.$description = description || "";
      const modeValues = {};
      for (const modeKey of modeKeys) {
        modeValues[modeKey] = await valueToJSON(
          valuesByMode[keyToId[modeKey]],
          resolvedType,
          collectionIdToKeyMap,
        );
      }
      obj.$extensions = {
        [NAMESPACE]: { figmaId: variableId, modes: modeValues },
      };
    }
  }
  return collection;
}

async function valueToJSON(value, resolvedType, collectionIdToKeyMap) {
  if (value.type === "VARIABLE_ALIAS") {
    const variable = await getVariable(value.id);
    const prefix = collectionIdToKeyMap[variable.variableCollectionId];
    return `{${prefix}.${variable.name.replace(/\//g, ".")}}`;
  }
  return resolvedType === "COLOR" ? rgbToHex(value) : value;
}

function uniqueKeyIdMaps(nodesWithNames, idKey, prefix = "") {
  const idToKey = {};
  const keyToId = {};
  nodesWithNames.forEach((node) => {
    const key = sanitizeName(node.name);
    let int = 2;
    let uniqueKey = `${prefix}${key}`;
    while (keyToId[uniqueKey]) {
      uniqueKey = `${prefix}${key}_${int}`;
      int++;
    }
    keyToId[uniqueKey] = node[idKey];
    idToKey[node[idKey]] = uniqueKey;
  });
  return { idToKey, keyToId };
}

function sanitizeName(name) {
  return name
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .replace(/^ +/, "")
    .replace(/ +$/, "")
    .replace(/ +/g, "_")
    .toLowerCase();
}

function rgbToHex({ r, g, b, a }) {
  const toHex = (value) => {
    const hex = Math.round(value * 255).toString(16);
    return hex.length === 1 ? "0" + hex : hex;
  };

  const hex = [toHex(r), toHex(g), toHex(b)];
  if (a !== 1) {
    hex.push(toHex(a));
  }
  return `#${hex.join("")}`;
}
// </shared:collection-export>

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

const collections = await figma.variables.getLocalVariableCollectionsAsync();
const { idToKey } = uniqueKeyIdMaps(collections, "id", KEY_PREFIX_COLLECTION);
const result = { collections: {} };
for (const collection of collections) {
  const json = await collectionAsJSON(idToKey, collection);
  result.collections[idToKey[collection.id]] = { hash: hashOf(json), count: countTokens(json) };
}
const styles = await readStyles();
result.styles = { hash: hashOf(stylesForHash(styles)), count: styles.length };
return result;

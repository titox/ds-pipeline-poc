// Body of one `figma_execute` call: exports ONE variable collection, or lists the collections.
//
// Set COLLECTION below, paste the whole file as the code of the call.
//   COLLECTION = null          -> returns { collections: ["@typography_primitives", ...] }
//   COLLECTION = "@color"      -> returns { "@color": <collection JSON> }
//
// Origin: collectionAsJSON, valueToJSON, uniqueKeyIdMaps, sanitizeName and rgbToHex are copied
// from scripts/tokens/figma-plugin-token-json/code.js. The logic and the result shape are the
// same, so the result of each call is exactly what the plugin writes for that collection in
// tokens.json, including $extensions. Only these changes were made: the plugin's synchronous
// variable calls became their async versions (the bridge runs in a plugin that may not allow
// the synchronous ones), and figma.showUI is not used; the object is returned instead.
// As in the plugin, the id-to-key map is built over ALL collections, so an alias into another
// collection resolves to the same string even though only one collection is serialised.
// The block between the shared markers is identical in export-hashes.js (a test checks it).

const COLLECTION = "@color";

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

const collections = await figma.variables.getLocalVariableCollectionsAsync();
const { idToKey } = uniqueKeyIdMaps(collections, "id", KEY_PREFIX_COLLECTION);

if (COLLECTION === null) {
  return { collections: collections.map((collection) => idToKey[collection.id]) };
}

const wanted = collections.find(
  (collection) =>
    idToKey[collection.id] === COLLECTION ||
    idToKey[collection.id] === `${KEY_PREFIX_COLLECTION}${COLLECTION}`,
);
if (!wanted) {
  throw new Error(
    `No collection ${COLLECTION}. Available: ${collections.map((c) => idToKey[c.id]).join(", ")}`,
  );
}
return { [idToKey[wanted.id]]: await collectionAsJSON(idToKey, wanted) };

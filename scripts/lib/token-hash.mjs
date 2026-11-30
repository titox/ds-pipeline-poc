// Order-independent hashes of the token and style exports. The same block of functions between the
// shared markers is copied into scripts/tokens/bridge/export-hashes.js, which runs inside Figma and
// cannot import; token-hash.test.mjs checks that both copies are identical.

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

export { canonical, hashOf, countTokens, stylesForHash };

/**
 * @param {object} tokens - tokens.json shape.
 * @param {object[]} styles - styles.json shape.
 * @returns {{ collections: Record<string, { hash: string, count: number }>, styles: { hash: string, count: number } }}
 */
export function hashesOf(tokens, styles) {
  const collections = {};
  for (const [key, collection] of Object.entries(tokens)) {
    collections[key] = { hash: hashOf(collection), count: countTokens(collection) };
  }
  return { collections, styles: { hash: hashOf(stylesForHash(styles)), count: styles.length } };
}

/**
 * @param {{ collections: Record<string, { hash: string, count: number }>, styles: { hash: string, count: number } }} live - the result of export-hashes.js.
 * @param {ReturnType<typeof hashesOf>} committed - hashesOf the committed files.
 * @returns {{ name: string, state: "same" | "changed" | "new" | "removed", live?: object, committed?: object }[]}
 *   one entry per collection (in the order of Figma, removed ones last) and a final "styles" entry.
 */
export function compareHashes(live, committed) {
  const rows = [];
  for (const [name, now] of Object.entries(live.collections)) {
    const before = committed.collections[name];
    const state = !before ? "new" : before.hash === now.hash ? "same" : "changed";
    rows.push({ name, state, live: now, committed: before });
  }
  for (const [name, before] of Object.entries(committed.collections)) {
    if (!live.collections[name]) rows.push({ name, state: "removed", committed: before });
  }
  rows.push({
    name: "styles",
    state: live.styles.hash === committed.styles.hash ? "same" : "changed",
    live: live.styles,
    committed: committed.styles,
  });
  return rows;
}

// assembleTokens: joins the per-collection exports read through the Figma bridge
// into one object with the shape of scripts/tokens/tokens.json.

/**
 * @param {object[]} parts - one object per collection, { "@key": collectionJSON }.
 * @param {string[]} [required] - collection keys that must be present.
 * @returns {object} one object; its top-level key order follows the order of `parts`.
 */
export function assembleTokens(parts, required = []) {
  const assembled = {};
  for (const part of parts) {
    for (const [key, value] of Object.entries(part)) {
      if (Object.hasOwn(assembled, key)) {
        throw new Error(`Collection ${key} appears twice`);
      }
      assembled[key] = value;
    }
  }
  const missing = required.filter((key) => !Object.hasOwn(assembled, key));
  if (missing.length > 0) {
    throw new Error(`Missing collection: ${missing.join(", ")}`);
  }
  return assembled;
}

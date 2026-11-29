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

const isPlainObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

/**
 * Orders `fresh` like `reference`: object keys that exist in the reference come first, in its
 * order, then the keys that are new; lists of entries with a `name` are ordered the same way.
 * The content is never changed. Figma lists collections, variables and styles in the order of its
 * panels, which differs from the order the committed files have, so keeping the committed order
 * makes a diff show only real changes.
 * @param {unknown} fresh
 * @param {unknown} reference
 * @returns {unknown}
 */
export function keepOrder(fresh, reference) {
  if (isPlainObject(fresh) && isPlainObject(reference)) {
    const ordered = {};
    for (const key of Object.keys(reference)) {
      if (Object.hasOwn(fresh, key)) ordered[key] = keepOrder(fresh[key], reference[key]);
    }
    for (const key of Object.keys(fresh)) {
      if (!Object.hasOwn(ordered, key)) ordered[key] = fresh[key];
    }
    return ordered;
  }
  if (
    Array.isArray(fresh) && Array.isArray(reference) &&
    fresh.every((e) => isPlainObject(e) && "name" in e) && reference.every((e) => isPlainObject(e) && "name" in e)
  ) {
    const byName = new Map(fresh.map((entry) => [entry.name, entry]));
    const ordered = [];
    for (const ref of reference) {
      if (byName.has(ref.name)) {
        ordered.push(keepOrder(byName.get(ref.name), ref));
        byName.delete(ref.name);
      }
    }
    return [...ordered, ...byName.values()];
  }
  return fresh;
}

/**
 * Assembles tokens when only some collections were exported: a collection that is not in `parts`
 * keeps its committed content, a new one is added last. With `order` (the list from Figma) the
 * result follows it and every listed collection must exist; without it the committed order is kept.
 * @param {object} committed - the current tokens.json.
 * @param {object[]} parts - { "@key": collectionJSON } objects, as exported.
 * @param {string[]} [order]
 * @returns {object}
 */
export function assemblePartial(committed, parts, order) {
  const exported = assembleTokens(parts);
  const merged = { ...committed, ...exported };
  if (!order) return keepOrder(merged, committed);
  const list = order.map((key) => ({ [key]: merged[key] }));
  return keepOrder(assembleTokens(list.filter((part) => Object.values(part)[0] !== undefined), order), committed);
}

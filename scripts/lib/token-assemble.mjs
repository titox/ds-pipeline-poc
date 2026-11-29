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
    // Styles may share a name across types, so entries are told apart by type and name.
    const idOf = (entry) => `${entry.type ?? entry.styleType ?? ""}|${entry.name}`;
    const freshIds = fresh.map(idOf);
    const referenceIds = reference.map(idOf);
    // If an identifier repeats, entries cannot be matched safely: keep the fresh list as it is
    // rather than drop anything.
    if (new Set(freshIds).size !== freshIds.length || new Set(referenceIds).size !== referenceIds.length) {
      return fresh;
    }
    const byId = new Map(fresh.map((entry) => [idOf(entry), entry]));
    const ordered = [];
    for (const ref of reference) {
      const id = idOf(ref);
      if (byId.has(id)) {
        ordered.push(keepOrder(byId.get(id), ref));
        byId.delete(id);
      }
    }
    return [...ordered, ...byId.values()];
  }
  return fresh;
}

/**
 * Assembles tokens when only some collections were exported: a collection that is not in `parts`
 * keeps its committed content, a new one is added last, the committed order is kept. A committed
 * collection is dropped only when its key is in `removed`.
 * @param {object} committed - the current tokens.json.
 * @param {object[]} parts - { "@key": collectionJSON } objects, as exported.
 * @param {string[]} [order] - the list of keys from Figma: every exported part must be in it and
 *   every key in it must exist in the result.
 * @param {string[]} [removed] - keys of committed collections to drop; each must be committed.
 * @returns {object}
 */
export function assemblePartial(committed, parts, order, removed = []) {
  const exported = assembleTokens(parts);
  const unknown = removed.filter((key) => !Object.hasOwn(committed, key));
  if (unknown.length > 0) {
    throw new Error(`Cannot remove a collection that is not in the current file: ${unknown.join(", ")}`);
  }
  const clash = removed.filter((key) => Object.hasOwn(exported, key));
  if (clash.length > 0) {
    throw new Error(`Collection is both exported and listed as removed: ${clash.join(", ")}`);
  }
  if (order) {
    const outside = Object.keys(exported).filter((key) => !order.includes(key));
    if (outside.length > 0) {
      throw new Error(`Exported collection is not in the list of collections: ${outside.join(", ")}`);
    }
  }
  const merged = { ...committed, ...exported };
  removed.forEach((key) => delete merged[key]);
  if (order) assembleTokens([merged], order);
  return keepOrder(merged, committed);
}

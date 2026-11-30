// Reads RubyLint contracts of version 2 (readinessScore), version 3 (auditScore, audit.aiHandoff)
// and version 4 (version 3 plus the illustrations key).

export const contractVersion = (contract) => (contract?.contractVersion === 4 ? 4 : contract?.contractVersion === 3 ? 3 : 2);

export function scoreOf(contract) {
  if (contractVersion(contract) >= 3) return { label: "Audit", value: contract.auditScore ?? null };
  return { label: "Readiness", value: contract?.readinessScore ?? null };
}

export function handoffOf(contract) {
  if (contractVersion(contract) < 3) return null;
  const items = contract.audit?.aiHandoff;
  if (!Array.isArray(items)) return null;
  const count = (status) => items.filter((i) => i.status === status).length;
  return {
    pass: count("pass"),
    fail: count("fail"),
    warning: count("warning"),
    info: count("info"),
    problems: items.filter((i) => i.status === "fail" || i.status === "warning"),
  };
}

const blank = (v) => typeof v !== "string" || v.trim() === "";

// Checks the illustrations of a version 4 contract. It does not trust "complete: true":
// the structure is checked again, with the wording the plugin uses.
export function illustrationsOf(contract) {
  const version = contractVersion(contract);
  if (version < 4) {
    return { ok: false, missing: [`The contract is version ${version}. Export it again with the RubyLint plugin that has the Illustrations section.`] };
  }
  const ill = contract.illustrations;
  if (!ill) {
    return { ok: false, missing: ['The export has no illustrations. Open "Illustrations" in the plugin, build the frames and export again.'] };
  }
  const own = Array.isArray(ill.missing) ? ill.missing.filter((m) => typeof m === "string" && m.trim() !== "") : [];
  if (ill.complete === false && own.length) return { ok: false, missing: own };
  const missing = [];
  const pairs = Array.isArray(ill.pairs) ? ill.pairs : [];
  if (pairs.length < 3) missing.push(`Fewer than three pairs (${pairs.length})`);
  pairs.forEach((pair, i) => {
    for (const [key, label] of [["do", "Do"], ["dont", "Don't"]]) {
      const side = pair?.[key] ?? {};
      if (blank(side.text)) missing.push(`Pair ${i + 1}: the ${label} text is empty`);
      if (blank(side.alt)) missing.push(`Pair ${i + 1}: the ${label} alternative text is empty`);
      if (blank(side.nodeId)) missing.push(`Pair ${i + 1}: the ${label} has no frame`);
    }
  });
  const anatomy = ill.anatomy ?? {};
  if (blank(anatomy.nodeId)) missing.push("Anatomy: no frame");
  if (blank(anatomy.alt)) missing.push("Anatomy: the alternative text is empty");
  if (!Array.isArray(anatomy.parts) || anatomy.parts.length === 0) missing.push("Anatomy: no parts");
  if (ill.complete === false && missing.length === 0) {
    return { ok: false, missing: ["The export says the illustrations are incomplete but gives no reason. Export again from the plugin."] };
  }
  return { ok: missing.length === 0, missing };
}

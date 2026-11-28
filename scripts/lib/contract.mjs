// Reads RubyLint contracts of version 2 (readinessScore) and version 3 (auditScore, audit.aiHandoff).

export const contractVersion = (contract) => (contract?.contractVersion === 3 ? 3 : 2);

export function scoreOf(contract) {
  if (contractVersion(contract) === 3) return { label: "Audit", value: contract.auditScore ?? null };
  return { label: "Readiness", value: contract?.readinessScore ?? null };
}

export function handoffOf(contract) {
  if (contractVersion(contract) !== 3) return null;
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

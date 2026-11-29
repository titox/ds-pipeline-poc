// The one rule for addresses the documentation site may link to.
// Allowed: http, https, mailto, a site-absolute path with a single leading
// slash, a #fragment and relative paths. Everything else is rejected: any other
// scheme (javascript:, data:, vbscript: ...) in any letter case and behind
// whitespace or control characters, and protocol-relative //host addresses.
export function isSafeAddress(address) {
  // Browsers ignore leading controls/whitespace and tabs/newlines inside a scheme.
  const a = String(address).replace(/[\u0000-\u001f\u007f-\u009f\s]/g, "");
  if (a === "") return false;
  if (/^(https?|mailto):/i.test(a)) return true;
  if (/^[\\/]{2}/.test(a) || a.startsWith("\\")) return false;
  // Any other "scheme:" before the first / ? # is rejected.
  return !/^[^/?#]*:/.test(a);
}

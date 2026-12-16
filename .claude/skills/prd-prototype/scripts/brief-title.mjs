// The title of a new brief: the one typed in the form, else the PRD's first "# " heading, else a fallback
export const FALLBACK_TITLE = "Untitled prototype";

export function briefTitle(typed, prd) {
  const own = typeof typed === "string" ? typed.trim() : "";
  if (own) return own;
  const heading = String(prd ?? "").match(/^#[ \t]+(.+?)[ \t#]*$/m)?.[1]?.trim();
  return heading || FALLBACK_TITLE;
}

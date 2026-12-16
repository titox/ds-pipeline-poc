// Review shortcuts, as in Figma: C turns comment mode on or off, I the Inspector, Esc turns either off.
// Never while the person is typing, and never with a modifier (Cmd+C must still copy).

export type ReviewKey = "c" | "i" | "Escape";

export function reviewKey(event: KeyboardEvent): ReviewKey | null {
  if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return null;
  // Esc works everywhere, also while writing a comment (it cancels it); C and I only outside text fields
  if (event.key === "Escape") return "Escape";
  const target = event.target as HTMLElement | null;
  if (
    target &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  ) {
    return null;
  }
  if (event.key === "c" || event.key === "C") return "c";
  if (event.key === "i" || event.key === "I") return "i";
  return null;
}

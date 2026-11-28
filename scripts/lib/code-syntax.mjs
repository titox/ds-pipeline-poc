// Web code syntax names for Figma variables, checked against the custom properties of src/theme.css.
// The naming rule is the one of the RubyLint plugin (src/fixes/code-syntax-fixer.ts).

const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");

/** "bg/neutral/weak" -> "var(--bg-neutral-weak)", with optional prefix and group dropping */
export function webNameFor(path, prefix, dropTopGroup, collection = "") {
  let parts = path.split("/").map((part) => part.trim()).filter(Boolean);
  if (dropTopGroup && parts.length > 1) parts = parts.slice(1);
  const segments = [slug(prefix), slug(collection), ...parts.map(slug)].filter(Boolean);
  return `var(--${segments.join("-")})`;
}

/** Every --name declared in the css text */
export function customProperties(css) {
  const names = new Set();
  for (const match of css.matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)) names.add(match[1]);
  return names;
}

// Like the plugin when it applies names: the collection is not passed in.
// A name that clashes with another computed name or with a WEB value already set
// would be renamed by the plugin, so it is ambiguous, not matching or missing.
export function checkCodeSyntax({ variables, themeCss, prefix, dropTopGroup }) {
  const declared = customProperties(themeCss);
  const set = variables.filter((variable) => variable.codeSyntax?.WEB).length;
  const taken = new Set(variables.map((variable) => variable.codeSyntax?.WEB).filter(Boolean));
  const unset = variables
    .filter((variable) => !variable.codeSyntax?.WEB)
    .map((variable) => ({ variable: variable.name, name: webNameFor(variable.name, prefix, dropTopGroup) }));
  const counts = new Map();
  for (const { name } of unset) counts.set(name, (counts.get(name) || 0) + 1);
  const matching = [];
  const missing = [];
  const ambiguous = [];
  for (const entry of unset) {
    if (counts.get(entry.name) > 1 || taken.has(entry.name)) ambiguous.push(entry);
    else if (declared.has(entry.name.slice(4, -1))) matching.push(entry.variable);
    else missing.push(entry);
  }
  return { set, matching, missing, ambiguous };
}

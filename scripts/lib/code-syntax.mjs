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
export function checkCodeSyntax({ variables, themeCss, prefix, dropTopGroup }) {
  const declared = customProperties(themeCss);
  let set = 0;
  const matching = [];
  const missing = [];
  for (const variable of variables) {
    if (variable.codeSyntax?.WEB) {
      set++;
      continue;
    }
    const name = webNameFor(variable.name, prefix, dropTopGroup);
    if (declared.has(name.slice(4, -1))) matching.push(variable.name);
    else missing.push({ variable: variable.name, name });
  }
  return { set, matching, missing };
}

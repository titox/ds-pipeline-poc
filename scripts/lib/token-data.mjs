// The data behind the Tokens page of the Docusaurus site, read from the token
// file (scripts/tokens/tokens.json). Aliases are resolved to their final
// value; names are the ones src/theme.css uses, from the shared naming function.
import { TOKEN_PREFIX, cssProperty } from "./token-name.mjs";

const NAMESPACE = "com.figma.sds";
// The collection prefix is the one scripts/tokens/app.mjs gives each collection.
const PREFIX = {
  "@color_primitives": "color",
  "@color": "color",
  "@size": "size",
  "@typography_primitives": "typography",
  "@typography": "typography",
  "@responsive": "responsive",
};

// Leaves of a collection in source order, as { path: [segments], token }.
function leaves(node, trail = []) {
  const out = [];
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith("$") || typeof child !== "object" || child === null) continue;
    if ("$value" in child) out.push({ path: [...trail, key], token: child });
    else out.push(...leaves(child, [...trail, key]));
  }
  return out;
}

const modesOf = (token) => token.$extensions?.[NAMESPACE]?.modes ?? { default: token.$value };
// "{@typography_primitives.Scale 03}" and "typography/scale-03" both normalise to "scale-03".
const normal = (s) => s.toLowerCase().replace(/[./ ]/g, "-");

export function tokenData(tokens) {
  const index = new Map();
  for (const collection of Object.keys(tokens)) {
    for (const { path, token } of leaves(tokens[collection])) index.set(`${collection}:${normal(path.join("/"))}`, token);
  }

  // An alias becomes the first mode value of the token it points to, repeatedly.
  const resolve = (value, seen = new Set()) => {
    if (typeof value !== "string" || !value.startsWith("{")) return value;
    const ref = value.slice(1, -1);
    const dot = ref.indexOf(".");
    const key = `${ref.slice(0, dot)}:${normal(ref.slice(dot + 1))}`;
    const target = index.get(key);
    if (!target || seen.has(key)) throw new Error(`token alias ${ref} does not resolve`);
    return resolve(Object.values(modesOf(target))[0], new Set(seen).add(key));
  };
  const show = (token, value) => {
    const v = resolve(value);
    return token.$type === "number" ? `${v}px` : String(v);
  };
  const cssVar = (collection, path) => cssProperty([`${TOKEN_PREFIX}${PREFIX[collection]}`, ...path]);

  const semanticColours = leaves(tokens["@color"] ?? {}).map(({ path, token }) => {
    const modes = modesOf(token);
    return {
      name: path.join("/"),
      cssVar: cssVar("@color", path),
      light: show(token, modes.sds_light),
      dark: show(token, modes.sds_dark),
    };
  });

  const ramps = [];
  for (const { path, token } of leaves(tokens["@color_primitives"] ?? {})) {
    const [hue] = path;
    let ramp = ramps.find((r) => r.hue === hue);
    if (!ramp) ramps.push((ramp = { hue, steps: [] }));
    ramp.steps.push({ name: path.join("/"), cssVar: cssVar("@color_primitives", path), value: show(token, Object.values(modesOf(token))[0]) });
  }

  const sizes = leaves(tokens["@size"] ?? {}).map(({ path, token }) => ({
    group: path[0],
    name: path.join("/"),
    cssVar: cssVar("@size", path),
    value: show(token, Object.values(modesOf(token))[0]),
  }));

  const typography = ["@typography_primitives", "@typography"].flatMap((collection) =>
    leaves(tokens[collection] ?? {}).map(({ path, token }) => ({
      name: path.join("/"),
      cssVar: cssVar(collection, path),
      value: show(token, Object.values(modesOf(token))[0]),
    })),
  );

  return { semanticColours, ramps, sizes, typography };
}

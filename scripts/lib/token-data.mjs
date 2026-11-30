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

// ---- The Tokens page, section by section ---------------------------------------
//
// tokenPage: the same sections, tabs, groups and tokens as the Tokens page in
// Supernova, in the same order, built from the token file and the styles file
// (scripts/tokens/styles.json). Supernova sorts tokens by type, so the tabs
// below follow its types: font sizes, font families, the italic weights
// ("Font style"), spaces, radii, every other number ("Dimension"), the device
// width, shadows, blurs and strings.
//
// Returns { semantic, primitives, typography, size, effects, strings }, each
// { tabs: [{ title, grid?, groups: [{ name, tokens: [...] }] }] }. A group with
// name "" holds the tokens that sit directly in the tab.

// "default-hover" -> "Default Hover"; digits are kept as written ("050").
const title = (s) => s.split(/[-\s]+/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
const kebab = (s) => s.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
// Supernova's order of the primitive hues.
const HUES = ["brand", "gray", "slate", "red", "green", "yellow", "blue", "pink", "black", "white"];
const TRANSPARENCY_SCALES = new Set(["black", "white"]);

// A colour as the published Supernova page writes it: "#ffffff" when opaque,
// "rgba(12,12,13,5%)" when not.
//   "#0c0c0d0d" -> { hex: "#0c0c0d", alpha: 0.05, css: "#0c0c0d0d", label: "rgba(12,12,13,5%)" }
export function colourOf(value) {
  const v = String(value).trim();
  const m = v.match(/^#([0-9a-f]{6})([0-9a-f]{2})?$/i);
  if (!m) return { hex: v, alpha: 1, css: v, label: v };
  const hex = `#${m[1].toLowerCase()}`;
  const alpha = m[2] ? Math.round((parseInt(m[2], 16) / 255) * 100) / 100 : 1;
  const rgb = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).join(",");
  return { hex, alpha, css: v, label: alpha < 1 ? `rgba(${rgb},${Math.round(alpha * 100)}%)` : hex };
}

export function tokenPage(tokens, styles = []) {
  const index = new Map();
  const byFigmaId = new Map();
  for (const collection of Object.keys(tokens)) {
    for (const { path, token } of leaves(tokens[collection])) {
      const entry = { collection, path, token };
      index.set(`${collection}:${normal(path.join("/"))}`, entry);
      const id = token.$extensions?.[NAMESPACE]?.figmaId;
      if (id) byFigmaId.set(id, entry);
    }
  }
  const aliasTarget = (value) => {
    if (typeof value !== "string" || !value.startsWith("{")) return null;
    const ref = value.slice(1, -1);
    const dot = ref.indexOf(".");
    const target = index.get(`${ref.slice(0, dot)}:${normal(ref.slice(dot + 1))}`);
    if (!target) throw new Error(`token alias ${ref} does not resolve`);
    return target;
  };
  const resolve = (value, seen = new Set()) => {
    const target = aliasTarget(value);
    if (!target) return value;
    if (seen.has(target)) throw new Error(`token alias ${value} does not resolve`);
    return resolve(Object.values(modesOf(target.token))[0], new Set(seen).add(target));
  };
  const first = (token) => Object.values(modesOf(token))[0];
  const cssVar = (collection, path) => cssProperty([`${TOKEN_PREFIX}${PREFIX[collection]}`, ...path]);
  const base = ({ collection, path, token }, name) => ({
    name: name ?? title(path.at(-1)),
    description: token.$description || "",
    cssVar: cssVar(collection, path),
  });
  const list = (collection) => leaves(tokens[collection] ?? {}).map(({ path, token }) => ({ collection, path, token }));
  // A JSON object lists keys that look like whole numbers first ("100" before
  // "050"), so the file does not keep the order of a numbered scale. Numbered
  // steps are put back in numeric order; named tokens follow in source order.
  const stepOrder = (entries) => {
    const step = (e) => /^\d+$/.test(e.path.at(-1));
    return [...entries.filter(step).sort((a, b) => Number(a.path.at(-1)) - Number(b.path.at(-1))), ...entries.filter((e) => !step(e))];
  };
  // Entries grouped by one path segment, groups in source order.
  const grouped = (entries, segment, make) => {
    const groups = [];
    for (const e of entries) {
      const name = title(e.path[segment]);
      let g = groups.find((x) => x.name === name);
      if (!g) groups.push((g = { name, entries: [] }));
      g.entries.push(e);
    }
    return groups.map((g) => ({ name: g.name, tokens: stepOrder(g.entries).map(make) }));
  };

  // -- Colour
  const mode = (token, key) => colourOf(resolve(modesOf(token)[key]));
  // The roles of a semantic colour in the order Figma and Supernova list them; a new role goes last.
  const ROLES = ["Default", "Neutral", "Brand", "Positive", "Warning", "Danger", "Disabled", "Utilities", "Focus"];
  const roleOrder = (groups) => [...groups].sort((a, b) => (ROLES.indexOf(a.name) + 1 || 99) - (ROLES.indexOf(b.name) + 1 || 99));
  const semanticToken = (e) => ({ kind: "colour", ...base(e), light: mode(e.token, "sds_light"), dark: mode(e.token, "sds_dark") });
  const semantic = {
    tabs: ["background", "text", "border", "icon"]
      .filter((g) => tokens["@color"]?.[g])
      .map((g) => ({ title: title(g), groups: roleOrder(grouped(list("@color").filter((e) => e.path[0] === g), 1, semanticToken)) })),
  };
  const primitiveList = list("@color_primitives");
  const hues = [...new Set(primitiveList.map((e) => e.path[0]))].sort((a, b) => (HUES.indexOf(a) + 1 || 99) - (HUES.indexOf(b) + 1 || 99));
  const primitives = {
    tabs: hues.map((hue) => ({
      title: title(hue),
      grid: !TRANSPARENCY_SCALES.has(hue),
      groups: [{ name: "", tokens: stepOrder(primitiveList.filter((e) => e.path[0] === hue)).map((e) => ({ kind: "step", ...base(e), colour: colourOf(resolve(first(e.token))) })) }],
    })),
  };

  // -- Numbers and strings
  const number = (e) => {
    const v = resolve(first(e.token));
    // Supernova stores every number as a dimension, so it writes "700px" for a
    // font weight and "1px" for the scale factor. The page says the same here:
    // the two sites must not disagree. The fix belongs in the token type in Supernova.
    return { number: Number(v), value: `${v}px` };
  };
  const text = (e) => String(resolve(first(e.token)));
  const typographyList = list("@typography");
  const primitiveType = list("@typography_primitives");
  const responsive = list("@responsive");
  const sizeList = list("@size");
  const isItalic = (e) => /-italic$/.test(e.path.at(-1));
  const tok = (kind, value) => (e) => ({ kind, ...base(e), ...value(e) });
  const dimension = tok("dimension", number);

  // -- Typography
  const styleName = (s) => s.name.split("/").map((p) => p.trim());
  const bound = (v) => (v && typeof v === "object" ? byFigmaId.get(v.id) : null);
  const styleValue = (v) => {
    const e = bound(v);
    return e ? resolve(first(e.token)) : v;
  };
  const textStyle = (s) => {
    const size = Number(styleValue(s.fontSize));
    const family = String(styleValue(s.fontFamily));
    const weightRaw = styleValue(s.fontWeight);
    const italic = /italic/i.test(String(styleValue(s.fontStyle))) || /italic/i.test(String(weightRaw));
    const weight = Number(weightRaw) || 400;
    const lineHeight = Math.round(Number(s.lineHeight) * 100);
    // "UNDERLINE" -> "underline"; a style without decoration has no such field.
    const decoration = s.textDecoration ? { UNDERLINE: "underline", STRIKETHROUGH: "line-through" }[s.textDecoration] ?? null : null;
    return {
      kind: "text-style",
      name: styleName(s).at(-1),
      description: s.description || "",
      cssVar: `--${TOKEN_PREFIX}font-${kebab(s.name)}`,
      value: `${family} ${italic ? "Italic" : weight} ${size}px/${lineHeight}%${decoration ? `, ${decoration}` : ""}`,
      font: { family, size, weight, italic, lineHeight: Number(s.lineHeight), decoration },
    };
  };
  // Styles whose name starts with "." are Figma-internal and are not published.
  const textStyles = styles.filter((s) => s.type === "TEXT" && !s.name.startsWith("."));
  const styleGroups = (list_, make) => {
    const groups = [{ name: "", tokens: [] }];
    for (const s of list_) {
      const parts = styleName(s);
      const name = parts.length > 1 ? parts.slice(0, -1).join(" / ") : "";
      let g = groups.find((x) => x.name === name);
      if (!g) groups.push((g = { name, tokens: [] }));
      g.tokens.push(make(s));
    }
    return groups.filter((g) => g.tokens.length);
  };
  const direct = (tokens_) => (tokens_.length ? [{ name: "", tokens: tokens_ }] : []);
  const typography = {
    tabs: [
      { title: "Text styles", groups: styleGroups(textStyles, textStyle) },
      {
        title: "Font family",
        groups: [
          ...direct(primitiveType.filter((e) => e.token.$type === "fontFamily").map(tok("font-family", (e) => ({ value: text(e), family: String(resolve(first(e.token))) })))),
          ...grouped(typographyList.filter((e) => e.token.$type === "fontFamily"), 0, tok("font-family", (e) => ({ value: text(e), family: String(resolve(first(e.token))) }))),
        ],
      },
      { title: "Font size", groups: grouped(typographyList.filter((e) => e.token.$type === "number"), 0, tok("font-size", number)) },
      { title: "Font style", groups: direct(primitiveType.filter(isItalic).map(tok("font-style", (e) => ({ value: text(e) })))) },
    ].filter((t) => t.groups.length),
  };

  // -- Space and size
  const sizeGroup = (name, kind) => grouped(sizeList.filter((e) => e.path[0] === name), 0, tok(kind, number));
  const size = {
    tabs: [
      { title: "Space", groups: sizeGroup("space", "space") },
      { title: "Radius", groups: sizeGroup("radius", "radius") },
      {
        title: "Dimension",
        groups: [
          ...direct([
            ...primitiveType.filter((e) => e.token.$type === "number").map(dimension),
            ...primitiveType.filter((e) => e.token.$type === "fontWeight").map(dimension),
            ...responsive.filter((e) => e.token.$type === "number" && e.path[0] !== "device-width").map(dimension),
          ]),
          ...grouped(sizeList.filter((e) => !["space", "radius"].includes(e.path[0])), 0, dimension),
          ...grouped(typographyList.filter((e) => e.token.$type === "fontWeight"), 0, dimension),
        ],
      },
      { title: "Device width", groups: direct(responsive.filter((e) => e.path[0] === "device-width").map(tok("size", number))) },
    ].filter((t) => t.groups.length),
  };

  // -- Effects
  const px = (n) => (n ? `${n}px` : "0");
  // The colour of a shadow: as CSS for the picture, and as Supernova writes it for the text.
  const rgb = (c) => [c.r, c.g, c.b].map((n) => Math.round(n * 255));
  const rgbaCss = (c) => `rgba(${rgb(c).join(", ")}, ${Math.round(c.a * 100) / 100})`;
  const rgbaText = (c) => `rgba(${rgb(c).join(",")},${Math.round(c.a * 100)}%)`;
  const visible = (s) => (s.effects ?? []).filter((f) => f.visible !== false);
  const shadowOf = (s, colour) =>
    visible(s)
      .filter((f) => /SHADOW/.test(f.type))
      .map((f) => `${f.type === "INNER_SHADOW" ? "inset " : ""}${px(f.offset.x)} ${px(f.offset.y)} ${px(f.radius)} ${px(f.spread ?? 0)} ${colour(f.color)}`)
      .join(", ");
  const effectStyles = styles.filter((s) => s.type === "EFFECT" && !s.name.startsWith("."));
  const isShadow = (s) => visible(s).some((f) => /SHADOW/.test(f.type));
  const byNumber = (a, b) => a.name.localeCompare(b.name, "en", { numeric: true });
  const shadow = (s) => ({
    kind: "shadow",
    name: styleName(s).join(" / "),
    description: s.description || "",
    cssVar: `--${TOKEN_PREFIX}effects-shadows-${kebab(s.name)}`,
    value: shadowOf(s, rgbaText),
    shadow: shadowOf(s, rgbaCss),
  });
  const blur = (s) => {
    const f = visible(s).find((x) => /BLUR/.test(x.type));
    const layer = f.type === "LAYER_BLUR";
    return {
      kind: "blur",
      name: styleName(s).at(-1),
      description: s.description || "",
      cssVar: `--${TOKEN_PREFIX}effects-${layer ? "filter" : "backdrop-filter"}-${kebab(s.name)}`,
      value: `${layer ? "filter" : "backdrop-filter"}: blur(${f.radius}px)`,
      blur: { radius: f.radius, layer },
    };
  };
  const effects = {
    tabs: [
      { title: "Shadow", groups: styleGroups([...effectStyles.filter(isShadow)].sort(byNumber), shadow) },
      { title: "Blur", groups: styleGroups(effectStyles.filter((s) => !isShadow(s)), blur) },
    ].filter((t) => t.groups.length),
  };

  // -- Strings
  const string = tok("string", (e) => ({ value: text(e) }));
  const strings = {
    tabs: [
      {
        title: "",
        groups: [
          ...direct(responsive.filter((e) => e.token.$type !== "number").map(string)),
          ...grouped(typographyList.filter((e) => e.token.$type !== "number" && e.token.$type !== "fontFamily" && e.token.$type !== "fontWeight"), 0, string),
        ],
      },
    ].filter((t) => t.groups.length),
  };

  return { semantic, primitives, typography, size, effects, strings };
}

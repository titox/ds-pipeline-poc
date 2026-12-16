// Proves that a prototype folder is built only from the design system.
// Usage: node check-ds-only.mjs <prototype folder> [--out <report.md>]
// Run it from the design system repository root (it uses the repository's own TypeScript).
// Exit code 1 when an error is found. Findings that need a person's judgement are listed, not failed.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const ts = require("typescript");

const args = process.argv.slice(2);
const outIndex = args.indexOf("--out");
const outFile = outIndex >= 0 ? args[outIndex + 1] : null;
const folderArg = args.find(
  (a, i) => !a.startsWith("--") && !(outIndex >= 0 && i === outIndex + 1),
);
const dir = folderArg ? path.resolve(folderArg) : "";
if (!folderArg || !fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) {
  console.error("Usage: node check-ds-only.mjs <prototype folder> [--out <report.md>]");
  process.exit(2);
}

// Import sources that count as the design system (the aliases of the repository)
const DS_SOURCES = new Set(["primitives", "compositions", "layout", "icons", "images", "hooks"]);
const FRAMEWORK = new Set(["react", "react-dom/client"]);
// Plain elements a prototype may use, for structure only
const STRUCTURE_ELEMENTS = new Set(["div", "main", "span"]);
// CSS properties that carry a visual decision: their values must come from tokens
const VISUAL_PROPERTY =
  /^(color|background(-color)?|font(-.+)?|line-height|letter-spacing|border(-.+)?|outline(-.+)?|box-shadow|padding(-.+)?|margin(-.+)?|gap|row-gap|column-gap|width|height|min-.+|max-.+|top|right|bottom|left|inset|opacity|fill|stroke)$/;
const FREE_VALUE = /^(0|none|auto|inherit|initial|unset|transparent|currentColor|100%|100dvh|1)$/;

// The review tools (comments, toolbar) are shared tooling around the prototype, not part of it
const TOOLS_FOLDER = "_tools";
let toolsSkipped = false;
const walk = (d, out = []) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory() && e.name === TOOLS_FOLDER) {
      toolsSkipped = true;
      continue;
    }
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
};
const rel = (p) => path.relative(dir, p);
const errors = [];
const judgement = [];
const used = new Map(); // component -> source
const local = new Map(); // local component -> file
const elements = new Map(); // plain element -> count
const interim = [];

const files = walk(dir);

for (const file of files.filter((f) => /\.tsx?$/.test(f))) {
  const text = fs.readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const line = (node) => sf.getLineAndCharacterOfPosition(node.getStart()).line + 1;
  const imported = new Map(); // name -> source

  const visit = (node) => {
    if (ts.isImportDeclaration(node)) {
      const source = node.moduleSpecifier.text;
      const names = [];
      const clause = node.importClause;
      if (clause?.name) names.push(clause.name.text);
      if (clause?.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const el of clause.namedBindings.elements) names.push(el.name.text);
      }
      const isLocal = source.startsWith(".");
      if (!isLocal && !DS_SOURCES.has(source) && !FRAMEWORK.has(source)) {
        errors.push(`${rel(file)}:${line(node)} imports from "${source}", which is not the design system`);
      }
      if (isLocal && !source.endsWith(".css")) {
        const target = path.resolve(path.dirname(file), source);
        if (!target.startsWith(dir) && !/[\\/]index\.css$/.test(target)) {
          errors.push(`${rel(file)}:${line(node)} imports "${source}" from outside the prototype folder`);
        }
      }
      for (const n of names) imported.set(n, isLocal ? "local" : source);
    }
    if (ts.isFunctionDeclaration(node) && node.name && /^[A-Z]/.test(node.name.text)) {
      local.set(node.name.text, rel(file));
    }
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tag = node.tagName.getText(sf);
      if (/^[a-z]/.test(tag)) {
        elements.set(tag, (elements.get(tag) ?? 0) + 1);
        if (!STRUCTURE_ELEMENTS.has(tag)) {
          errors.push(`${rel(file)}:${line(node)} uses the plain element <${tag}>; use a design system component`);
        }
      } else if (tag !== "Fragment" && !tag.includes(".")) {
        const source = imported.get(tag);
        if (source && DS_SOURCES.has(source)) used.set(tag, source);
        else if (!source && !local.has(tag)) {
          // declared later in the same file: resolved after the walk
          pendingLocal.push({ tag, file, at: line(node) });
        }
      }
      for (const attr of node.attributes.properties) {
        if (!ts.isJsxAttribute(attr)) continue;
        const name = attr.name.getText(sf);
        if (name === "style") {
          const value = attr.initializer?.getText(sf) ?? "";
          if (/#[0-9a-fA-F]{3,8}\b|\d(px|rem|em)\b|rgba?\(/.test(value)) {
            errors.push(`${rel(file)}:${line(attr)} has an inline style with a raw value`);
          } else {
            judgement.push(`${rel(file)}:${line(attr)} inline style on <${tag}>: ${value.replace(/\s+/g, " ").slice(0, 80)}`);
          }
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  const pendingLocal = [];
  visit(sf);
  for (const p of pendingLocal) {
    if (!local.has(p.tag)) errors.push(`${rel(p.file)}:${p.at} uses <${p.tag}>, which is neither imported from the design system nor defined in the prototype`);
  }
}

for (const file of files.filter((f) => f.endsWith(".css"))) {
  const text = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  const declaration = /(^|[;{}\n])\s*(--[\w-]+|[a-z-]+)\s*:\s*([^;{}]+);/g;
  let m;
  while ((m = declaration.exec(text))) {
    const [, , property, rawValue] = m;
    const value = rawValue.trim().replace(/\s+/g, " ");
    const at = text.slice(0, m.index + m[0].length).split("\n").length;
    if (property.startsWith("--sds-")) {
      errors.push(`${rel(file)}:${at} declares the design system token ${property}; tokens come from the token script`);
    } else if (property.startsWith("--")) {
      interim.push(`${property}: ${value} (${rel(file)}:${at})`);
    } else if (/#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\d(px|rem|em)\b/.test(value)) {
      errors.push(`${rel(file)}:${at} ${property} has a raw value: ${value}`);
    } else if (VISUAL_PROPERTY.test(property) && !FREE_VALUE.test(value) && !/var\(--/.test(value)) {
      // a keyframe opacity or a similar unitless number is a design decision without a token
      judgement.push(`${rel(file)}:${at} ${property}: ${value} is not a token`);
    }
  }
}

const lines = [];
lines.push(`# Design-system-only check: ${path.basename(dir)}`, "");
lines.push(`Result: **${errors.length === 0 ? "Pass" : "Fail"}** (${errors.length} errors, ${judgement.length} points for judgement)`, "");
lines.push("## Design system components used", "", "| Component | From |", "|---|---|");
for (const [name, source] of [...used].sort()) lines.push(`| \`${name}\` | \`${source}\` |`);
lines.push("", "## Compositions defined in the prototype", "");
lines.push(...(local.size ? [...local].sort().map(([n, f]) => `- \`${n}\` (${f})`) : ["None."]));
lines.push("", "## Plain elements, for structure only", "");
lines.push(...(elements.size ? [...elements].sort().map(([n, c]) => `- \`<${n}>\`: ${c}`) : ["None."]));
if (toolsSkipped) {
  lines.push("", "## Not checked", "", `The \`${TOOLS_FOLDER}\` folder: the review tools (comment pins, toolbar, panel). They are shared tooling with a neutral look of their own, drawn around the prototype, and they are absent when the page is opened with \`#plain\`.`);
}
lines.push("", "## Values that are not design system tokens", "");
lines.push(...(interim.length ? interim.map((i) => `- ${i}`) : ["None."]));
lines.push("", "## Points for judgement", "");
lines.push(...(judgement.length ? judgement.map((j) => `- ${j}`) : ["None."]));
lines.push("", "## Errors", "");
lines.push(...(errors.length ? errors.map((e) => `- ${e}`) : ["None."]), "");

const report = lines.join("\n");
if (outFile) fs.writeFileSync(outFile, report);
console.log(report);
process.exit(errors.length ? 1 : 0);

// illustrationsMarkdown: turns the illustrations of a version 4 RubyLint contract into the
// neutral Markdown list docs/pages/<Name>.illustrations.md. Pure: the caller reads and writes files.
import { illustrationsOf } from "./contract.mjs";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const flat = (s) => String(s ?? "").replace(/\s*[\r\n]+\s*/g, " ").trim();
const cell = (s) => flat(s).replace(/\|/g, "\\|");

function longDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function illustrationsMarkdown(contract) {
  const check = illustrationsOf(contract);
  if (!check.ok) throw new Error(check.missing.join("\n"));
  const { page, sectionId, pairs, anatomy } = contract.illustrations;
  const name = contract.component;
  const date = longDate(contract.exportedAt);

  const sources = pairs
    .map((p, i) => {
      const src = flat(p.source).replace(/-->/g, "->").replace(/\.$/, "");
      return src ? `Pair ${i + 1}: "${src}"` : `Pair ${i + 1}: written by the designer`;
    })
    .join(". ");
  const alt = flat(anatomy.alt);
  const rows = pairs.map((p) => `| ${cell(p.do.text)} | ${cell(p.dont.text)} | ${p.do.nodeId}, ${p.dont.nodeId} |`);
  const parts = anatomy.parts.map((p) => `${p.number}. **${flat(p.name)}${p.optional ? " (optional)" : ""}:** ${flat(p.description)}`);
  const images = pairs.flatMap((p) => [p.do, p.dont]).map((s) => `| ${s.nodeId} | ${cell(s.alt)} |`);

  return [
    `# ${name}: illustrations`,
    "",
    `Frames on the Figma page "${page}"${sectionId ? ` (section ${sectionId})` : ""}, made by the designer in the RubyLint plugin.${date ? ` Exported on ${date}.` : ""}`,
    "",
    "## Do and don't",
    "",
    "<!-- block: do-dont -->",
    `<!-- Sources: the designer's pairs in the RubyLint export. ${sources}. -->`,
    "| Do | Don't | Figma frame |",
    "|---|---|---|",
    ...rows,
    "",
    "## Anatomy",
    "",
    "<!-- block: image -->",
    `${/[.!?]$/.test(alt) ? alt : `${alt}.`} Figma frame ${anatomy.nodeId}`,
    "",
    ...parts,
    "",
    "## Images",
    "",
    `Alternative text for the illustrations. They are frames on the Figma page "${page}".`,
    "",
    "| Node | Alt |",
    "|---|---|",
    ...images,
    "",
  ].join("\n");
}

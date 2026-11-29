// Builds the Docusaurus pages from the neutral documentation sources:
//   docs/pages/<Name>.md           ->  docs-site/docs/components/<slug>.mdx
//   docs/pages/img/<Name>/         ->  docs-site/static/img/<Name>/
// Generated files are git-ignored; index.mdx is hand-written and never touched.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseDocSource } from "../lib/doc-source.mjs";
import { slugOf, toMdx } from "../lib/doc-to-mdx.mjs";
import { readSiteConfig } from "../lib/site-config.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pagesDir = path.join(root, "docs/pages");
const outDir = path.join(root, "docs-site/docs/components");
const imgSrc = path.join(pagesDir, "img");
const imgOut = path.join(root, "docs-site/static/img");

const isPageSource = (text) => {
  const m = text.replace(/\r\n?/g, "\n").match(/^---\n([\s\S]*?)\n---/);
  return !!m && /^component:/m.test(m[1]);
};

const site = readSiteConfig(pagesDir);
const images = JSON.parse(fs.readFileSync(path.join(imgSrc, "index.json"), "utf8")).images;

fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) {
  if (f.endsWith(".mdx") && f !== "index.mdx") fs.rmSync(path.join(outDir, f));
}

const written = [];
const sources = fs
  .readdirSync(pagesDir)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".illustrations.md"))
  .sort();
for (const file of sources) {
  const text = fs.readFileSync(path.join(pagesDir, file), "utf8");
  if (!isPageSource(text)) continue;
  const doc = parseDocSource(text, file);
  const slug = slugOf(doc.meta.component);
  fs.writeFileSync(path.join(outDir, `${slug}.mdx`), toMdx(doc, { site, images, slug }));
  written.push(`${slug}.mdx`);
}

fs.rmSync(imgOut, { recursive: true, force: true });
let folders = 0;
if (fs.existsSync(imgSrc)) {
  for (const entry of fs.readdirSync(imgSrc, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    fs.cpSync(path.join(imgSrc, entry.name), path.join(imgOut, entry.name), { recursive: true });
    folders++;
  }
}

console.log(`docs: wrote ${written.length} page(s) (${written.join(", ")}) and copied ${folders} image folder(s)`);

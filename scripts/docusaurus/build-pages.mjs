// Builds the Docusaurus pages from the neutral documentation sources:
//   docs/pages/<Name>.md           ->  docs-site/docs/components/<slug>.mdx
//   docs/pages/img/<Name>/         ->  docs-site/static/img/<Name>/
// A source with "draft: true" (drafts.mjs) gets no page and none of its images.
//   component status rows          ->  docs-site/src/data/board.json
//   scripts/tokens/tokens.json     ->  docs-site/src/data/tokens.json
// Generated files are git-ignored; index.mdx is hand-written and never touched.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { parseDocSource } from "../lib/doc-source.mjs";
import { pageHrefOf, slugOf, toMdx } from "../lib/doc-to-mdx.mjs";
import { boardOrder, boardRow } from "../lib/board.mjs";
import { isPageSource, splitDrafts } from "../lib/drafts.mjs";
import { readSiteConfig } from "../lib/site-config.mjs";
import { tokenData, tokenPage } from "../lib/token-data.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pagesDir = path.join(root, "docs/pages");
const outDir = path.join(root, "docs-site/docs/components");
const imgSrc = path.join(pagesDir, "img");
const imgOut = path.join(root, "docs-site/static/img");

// DOCS_STORYBOOK_BASE (set by run.mjs dev when the local Storybook runs) overrides the public address.
const site = { ...readSiteConfig(pagesDir) };
if (process.env.DOCS_STORYBOOK_BASE) site.storybookBase = process.env.DOCS_STORYBOOK_BASE;
const images = JSON.parse(fs.readFileSync(path.join(imgSrc, "index.json"), "utf8")).images;

fs.mkdirSync(outDir, { recursive: true });
for (const f of fs.readdirSync(outDir)) {
  if (f.endsWith(".mdx") && f !== "index.mdx") fs.rmSync(path.join(outDir, f));
}

const docs = new Map(); // component name -> parsed doc, drafts included (the board shows them)
const written = [];
const sources = fs
  .readdirSync(pagesDir)
  .filter((f) => f.endsWith(".md") && !f.endsWith(".illustrations.md"))
  .sort()
  .map((file) => ({ file, text: fs.readFileSync(path.join(pagesDir, file), "utf8") }))
  .filter((s) => isPageSource(s.text))
  .map(({ file, text }) => ({ file, doc: parseDocSource(text, file) }));
const { pages, drafts } = splitDrafts(sources);
for (const { doc } of sources) docs.set(doc.meta.component, doc);
for (const { doc } of drafts) console.log(`docs: ${doc.meta.component} is a draft, not published`);
// A "Page <Component name>" card links to a page this run publishes; drafts have none.
const pageHref = pageHrefOf(pages.map(({ doc }) => doc.meta.component));
for (const { doc } of pages) {
  const slug = slugOf(doc.meta.component);
  fs.writeFileSync(path.join(outDir, `${slug}.mdx`), toMdx(doc, { site, images, slug, pageHref }));
  written.push(`${slug}.mdx`);
}

// The status board: the rows of `npm run status`, read without touching docs/components.md.
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sds-board-"));
const rowsFile = path.join(tmp, "rows.json");
const status = spawnSync("node", [path.join(root, "scripts/component-status.mjs"), "--json", rowsFile], { cwd: root, stdio: "inherit" });
if (status.status !== 0) {
  console.error("docs: could not read the component status");
  process.exit(status.status ?? 1);
}
const board = boardOrder(JSON.parse(fs.readFileSync(rowsFile, "utf8")).map((row) => boardRow(row, docs.get(row.name) ?? null)));
fs.rmSync(tmp, { recursive: true, force: true });
const dataDir = path.join(root, "docs-site/src/data");
fs.mkdirSync(dataDir, { recursive: true });
fs.writeFileSync(path.join(dataDir, "board.json"), JSON.stringify(board, null, 2) + "\n");

// The Tokens page: the token file and the styles file, with aliases resolved,
// laid out in the sections and tabs of the Tokens page in Supernova.
const tokenFile = JSON.parse(fs.readFileSync(path.join(root, "scripts/tokens/tokens.json"), "utf8"));
const styleFile = JSON.parse(fs.readFileSync(path.join(root, "scripts/tokens/styles.json"), "utf8"));
const tokens = { ...tokenData(tokenFile), page: tokenPage(tokenFile, styleFile) };
fs.writeFileSync(path.join(dataDir, "tokens.json"), JSON.stringify(tokens, null, 2) + "\n");

fs.rmSync(imgOut, { recursive: true, force: true });
const draftFolders = new Set(drafts.map((d) => d.imageFolder));
let folders = 0;
if (fs.existsSync(imgSrc)) {
  for (const entry of fs.readdirSync(imgSrc, { withFileTypes: true })) {
    if (!entry.isDirectory() || draftFolders.has(entry.name)) continue;
    fs.cpSync(path.join(imgSrc, entry.name), path.join(imgOut, entry.name), { recursive: true });
    folders++;
  }
}

console.log(`docs: wrote ${written.length} page(s) (${written.join(", ")}) and copied ${folders} image folder(s), board of ${board.length} row(s), ${tokens.semanticColours.length} semantic colour(s)`);

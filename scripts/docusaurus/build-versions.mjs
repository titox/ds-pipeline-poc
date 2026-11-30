// Builds the documentation versions from git tags named docs-v<major>.<minor>:
//   docs-site/versioned_docs/version-<v>/components/<slug>.mdx
//   docs-site/versioned_sidebars/version-<v>-sidebars.json
//   docs-site/versions.json
// Each page is the docs/pages source as it was at the tag (git show), converted
// by the current parser and converter. Images are served from the working tree.
// A source that is a draft at the tag ("draft: true", drafts.mjs) is left out.
// The Overview and Tokens pages are the current ones, copied in.
// Everything here is git-ignored and removed before each run; with no matching
// tag nothing is written. A tagged source that cannot be converted stops the
// run with the tag and file named.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import { parseDocSource } from "../lib/doc-source.mjs";
import { pageHrefOf, slugOf, toMdx } from "../lib/doc-to-mdx.mjs";
import { isDraft, isPageSource } from "../lib/drafts.mjs";
import { readSiteConfig } from "../lib/site-config.mjs";
import { versionTags } from "../lib/versions.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const siteDir = path.join(root, "docs-site");
const currentDocs = path.join(siteDir, "docs");
const pagesDir = path.join(root, "docs/pages");

const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

// The tag's own site.config.json when it has one, otherwise the current file.
const siteAt = (tag) => {
  let text;
  try {
    text = git("show", `${tag}:docs/pages/site.config.json`);
  } catch {
    return readSiteConfig(pagesDir);
  }
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "sds-site-"));
  try {
    fs.writeFileSync(path.join(tmp, "site.config.json"), text);
    return readSiteConfig(tmp);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
};

const fail = (tag, file, err) => {
  console.error(`docs versions: ${tag}: ${file}: ${err instanceof Error ? err.message : err}`);
  process.exit(1);
};

// Remove what an earlier run generated.
fs.rmSync(path.join(siteDir, "versioned_docs"), { recursive: true, force: true });
fs.rmSync(path.join(siteDir, "versioned_sidebars"), { recursive: true, force: true });
fs.rmSync(path.join(siteDir, "versions.json"), { force: true });

const versions = versionTags(git("tag", "--list", "docs-v*").split("\n").map((t) => t.trim()).filter(Boolean));
if (versions.length === 0) {
  console.log("docs versions: no docs-v<major>.<minor> tag, no versions written");
  process.exit(0);
}

const hasTokens = fs.existsSync(path.join(currentDocs, "tokens.mdx"));

for (const version of versions) {
  const tag = `docs-v${version}`;
  const docsOut = path.join(siteDir, "versioned_docs", `version-${version}`);
  const compOut = path.join(docsOut, "components");
  fs.mkdirSync(compOut, { recursive: true });

  let site;
  let images;
  try {
    site = siteAt(tag);
  } catch (err) {
    fail(tag, "docs/pages/site.config.json", err);
  }
  try {
    images = JSON.parse(git("show", `${tag}:docs/pages/img/index.json`)).images;
  } catch (err) {
    fail(tag, "docs/pages/img/index.json", err);
  }

  const files = git("ls-tree", "--name-only", tag, "docs/pages/")
    .split("\n")
    .filter((f) => f.endsWith(".md") && !f.endsWith(".illustrations.md"))
    .sort();
  const slugs = [];
  const docs = [];
  for (const file of files) {
    try {
      const text = git("show", `${tag}:${file}`);
      if (!isPageSource(text)) continue;
      const doc = parseDocSource(text, path.basename(file));
      if (!isDraft(doc)) docs.push({ file, doc });
    } catch (err) {
      fail(tag, file, err);
    }
  }
  // A "Page <Component name>" card links to the page of the same version.
  const pageHref = pageHrefOf(docs.map(({ doc }) => doc.meta.component), `/${version}`);
  for (const { file, doc } of docs) {
    try {
      const slug = slugOf(doc.meta.component);
      fs.writeFileSync(path.join(compOut, `${slug}.mdx`), toMdx(doc, { site, images, slug, pageHref }));
      slugs.push(slug);
    } catch (err) {
      fail(tag, file, err);
    }
  }

  // The Overview and Tokens pages are the current ones.
  fs.copyFileSync(path.join(currentDocs, "components/index.mdx"), path.join(compOut, "index.mdx"));
  if (hasTokens) fs.copyFileSync(path.join(currentDocs, "tokens.mdx"), path.join(docsOut, "tokens.mdx"));

  const sidebars = { components: ["components/index", ...slugs.sort().map((s) => `components/${s}`)] };
  if (hasTokens) sidebars.tokens = ["tokens"];
  fs.mkdirSync(path.join(siteDir, "versioned_sidebars"), { recursive: true });
  fs.writeFileSync(path.join(siteDir, "versioned_sidebars", `version-${version}-sidebars.json`), JSON.stringify(sidebars, null, 2) + "\n");
  console.log(`docs versions: ${tag}: wrote ${slugs.length} page(s) (${slugs.join(", ")})`);
}

fs.writeFileSync(path.join(siteDir, "versions.json"), JSON.stringify(versions, null, 2) + "\n");
console.log(`docs versions: ${versions.length} version(s): ${versions.join(", ")}`);

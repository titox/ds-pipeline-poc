// Runs the Docusaurus site for the root scripts: node scripts/docusaurus/run.mjs <dev|build>
// When Docusaurus is not an active destination the build prints one line and
// exits 0, so CI behaves the same as a local run.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { isActive, readSiteConfig } from "../lib/site-config.mjs";
import { LOCAL_STORYBOOK, storybookBaseFor } from "../lib/storybook-base.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const mode = process.argv[2];
if (mode !== "dev" && mode !== "build") {
  console.error("usage: node scripts/docusaurus/run.mjs <dev|build>");
  process.exit(2);
}

if (mode === "build" && !isActive(readSiteConfig(path.join(root, "docs/pages")), "docusaurus")) {
  console.log("docs: Docusaurus is not an active destination, skipped");
  process.exit(0);
}

// In dev, point the pages at the local Storybook when it answers within one second.
const env = { ...process.env };
if (mode === "dev" && !env.DOCS_STORYBOOK_BASE) {
  let localUp = false;
  try {
    localUp = (await fetch(`${LOCAL_STORYBOOK}/index.json`, { signal: AbortSignal.timeout(1000) })).ok;
  } catch {
    localUp = false;
  }
  const configured = readSiteConfig(path.join(root, "docs/pages")).storybookBase;
  const base = storybookBaseFor({ mode, env: undefined, localUp, configured });
  if (base !== configured) env.DOCS_STORYBOOK_BASE = base;
  console.log(`docs: pages use the ${localUp ? "local" : "public"} Storybook (${base})`);
}

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { cwd: root, stdio: "inherit", env });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
run("node", ["scripts/docusaurus/build-pages.mjs"]);
run("node", ["scripts/docusaurus/build-versions.mjs"]);
run("npm", mode === "dev" ? ["--prefix", "docs-site", "run", "start", "--", "--port", "3000", "--no-open"] : ["--prefix", "docs-site", "run", "build"]);

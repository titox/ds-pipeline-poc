import fs from "node:fs";
import path from "node:path";
import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const docsDir = path.join(__dirname, "docs");

// Overview first, then the generated component pages in alphabetical order.
const pages = fs
  .readdirSync(path.join(docsDir, "components"))
  .filter((f) => f.endsWith(".mdx") && f !== "index.mdx")
  .map((f) => f.replace(/\.mdx$/, ""))
  .sort();

const sidebars: SidebarsConfig = {
  components: ["components/index", ...pages.map((p) => `components/${p}`)],
};

// The Tokens page arrives in a later task; its sidebar exists only once the file does.
if (fs.existsSync(path.join(docsDir, "tokens.mdx"))) sidebars.tokens = ["tokens"];

export default sidebars;

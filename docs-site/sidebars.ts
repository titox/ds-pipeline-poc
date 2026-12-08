import fs from "node:fs";
import path from "node:path";
import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const docsDir = path.join(__dirname, "docs");
const componentsDir = path.join(docsDir, "components");

// Overview first, then the generated component pages grouped by their Storybook
// section ("sds-primitives-avatars--story-avatar" goes under "Avatars"), so the
// menu matches Storybook. Groups and the pages inside them are in alphabetical
// order, which puts a base component (Avatar) before the ones built from it
// (Avatar Block, Avatar Group). A page with no story stays at the top level.
type Page = { id: string; title: string; group: string | null };

const groupOf = (mdx: string): string | null => {
  const id = mdx.match(/<StoryEmbed id="([^"]+)"/)?.[1];
  const section = id?.split("--")[0].split("-").pop();
  return section ? section.charAt(0).toUpperCase() + section.slice(1) : null;
};

const pages: Page[] = fs
  .readdirSync(componentsDir)
  .filter((f) => f.endsWith(".mdx") && f !== "index.mdx")
  .map((f) => {
    const mdx = fs.readFileSync(path.join(componentsDir, f), "utf8");
    const title = mdx.match(/^title:\s*"?(.+?)"?\s*$/m)?.[1] ?? f.replace(/\.mdx$/, "");
    return { id: `components/${f.replace(/\.mdx$/, "")}`, title, group: groupOf(mdx) };
  })
  .sort((a, b) => a.title.localeCompare(b.title));

const groups = [...new Set(pages.map((p) => p.group).filter((g): g is string => !!g))].sort();

const sidebars: SidebarsConfig = {
  components: [
    "components/index",
    ...groups.map((label) => ({
      type: "category" as const,
      label,
      collapsible: true,
      collapsed: true,
      items: pages.filter((p) => p.group === label).map((p) => p.id),
    })),
    ...pages.filter((p) => !p.group).map((p) => p.id),
  ],
};

// The Tokens page arrives in a later task; its sidebar exists only once the file does.
if (fs.existsSync(path.join(docsDir, "tokens.mdx"))) sidebars.tokens = ["tokens"];

export default sidebars;

import fs from "node:fs";
import path from "node:path";
import type { SidebarsConfig } from "@docusaurus/plugin-content-docs";

const docsDir = path.join(__dirname, "docs");
const componentsDir = path.join(docsDir, "components");

// The menu follows the one in Supernova: the first page, then a Components
// group, and under every page its tabs (Usage, Design, Code and accessibility)
// as links that open the page on that tab.

const read = (file: string) => fs.readFileSync(path.join(componentsDir, file), "utf8");
const frontMatter = (text: string, key: string) => {
  const line = text.split("\n").find((l) => l.startsWith(`${key}: `));
  if (!line) return null;
  const value = line.slice(key.length + 2).trim();
  return value.startsWith('"') ? (JSON.parse(value) as string) : value;
};
// The same rule as DocTabs.tsx: the tab is named in the address by the first word of its title.
const tabKey = (title: string) => title.toLowerCase().split(/\s+/)[0];
const tabsOf = (text: string) => [...text.matchAll(/^<DocTab title="([^"]+)">/gm)].map((m) => m[1]);

// A page as a menu item: a group of its tabs when it has tabs, otherwise a plain link.
function pageItem(file: string) {
  const id = `components/${file.replace(/\.mdx$/, "")}`;
  const text = read(file);
  const tabs = tabsOf(text);
  if (tabs.length === 0) return id;
  const slug = (frontMatter(text, "slug") ?? `/${id}`).replace(/\/$/, "");
  return {
    type: "category" as const,
    label: frontMatter(text, "sidebar_label") ?? frontMatter(text, "title") ?? id,
    link: { type: "doc" as const, id },
    collapsed: true,
    items: tabs.map((title, n) => ({
      type: "link" as const,
      label: title,
      href: `${slug || "/"}?tab=${tabKey(title)}`,
      // Read by the menu link (src/theme/DocSidebarItem/Link): the first tab is the open one when the address names none.
      customProps: { tab: tabKey(title), firstTab: n === 0 },
    })),
  };
}

// Component pages grouped by their Storybook section ("sds-primitives-avatars--story-avatar"
// goes under "Avatars"), so the menu matches Storybook. Groups and the pages inside them are in
// alphabetical order, which puts a base component (Avatar) before the ones built from it
// (Avatar Block, Avatar Group). A page with no story stays directly under Components.
const groupOf = (text: string): string | null => {
  const id = text.match(/<StoryEmbed id="([^"]+)"/)?.[1];
  const section = id?.split("--")[0].split("-").pop();
  return section ? section.charAt(0).toUpperCase() + section.slice(1) : null;
};
const pages = fs
  .readdirSync(componentsDir)
  .filter((f) => f.endsWith(".mdx") && f !== "index.mdx")
  .map((file) => {
    const text = read(file);
    return { file, title: frontMatter(text, "title") ?? file, group: groupOf(text) };
  })
  .sort((a, b) => a.title.localeCompare(b.title));
const groups = [...new Set(pages.map((p) => p.group).filter((g): g is string => !!g))].sort();

const sidebars: SidebarsConfig = {
  components: [
    pageItem("index.mdx"),
    {
      type: "category",
      label: "Components",
      collapsed: false,
      collapsible: true,
      items: [
        ...groups.map((label) => ({
          type: "category" as const,
          label,
          collapsible: true,
          collapsed: true,
          items: pages.filter((p) => p.group === label).map((p) => pageItem(p.file)),
        })),
        ...pages.filter((p) => !p.group).map((p) => pageItem(p.file)),
      ],
    },
  ],
};

// A separate Tokens page gets its own menu; today the tokens are a tab of the first page.
if (fs.existsSync(path.join(docsDir, "tokens.mdx"))) sidebars.tokens = ["tokens"];

export default sidebars;

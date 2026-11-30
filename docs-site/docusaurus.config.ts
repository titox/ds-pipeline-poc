import fs from "node:fs";
import path from "node:path";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

const hasVersions = fs.existsSync(path.join(__dirname, "versions.json"));

const config: Config = {
  title: "SDS Design PoC",
  url: "https://titox.github.io",
  baseUrl: "/ds-pipeline-poc/docs/",
  onBrokenLinks: "throw",
  i18n: { defaultLocale: "en", locales: ["en"] },
  // Local search: the index is built with the site and no external service is called.
  themes: [
    [
      require.resolve("@easyops-cn/docusaurus-search-local"),
      {
        hashed: true,
        language: ["en"],
        indexDocs: true,
        indexBlog: false,
        indexPages: false,
        docsRouteBasePath: "/",
        highlightSearchTermsOnTargetPage: true,
        explicitSearchResultPath: true,
      },
    ],
  ],
  presets: [
    [
      "classic",
      {
        docs: {
          routeBasePath: "/",
          sidebarPath: "./sidebars.ts",
          // The current docs are "latest"; versions built from git tags sit beside them.
          lastVersion: "current",
          versions: { current: { label: "latest" } },
        },
        blog: false,
        theme: { customCss: "./src/css/custom.css" },
      } satisfies Preset.Options,
    ],
  ],
  themeConfig: {
    colorMode: { respectPrefersColorScheme: true },
    navbar: {
      title: "SDS Design PoC",
      items: [
        { type: "docSidebar", sidebarId: "components", label: "Components", position: "left" },
        // The Tokens link is added when docs/tokens.mdx exists.
        ...(fs.existsSync(path.join(__dirname, "docs", "tokens.mdx"))
          ? [{ type: "docSidebar" as const, sidebarId: "tokens", label: "Tokens", position: "left" as const }]
          : []),
        // The version menu is added when scripts/docusaurus/build-versions.mjs wrote versions.json.
        ...(hasVersions ? [{ type: "docsVersionDropdown" as const, position: "right" as const }] : []),
      ],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;

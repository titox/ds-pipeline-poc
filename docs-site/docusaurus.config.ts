import fs from "node:fs";
import path from "node:path";
import type { Config } from "@docusaurus/types";
import type * as Preset from "@docusaurus/preset-classic";

const config: Config = {
  title: "SDS Design PoC",
  url: "https://titox.github.io",
  baseUrl: "/ds-pipeline-poc/docs/",
  onBrokenLinks: "throw",
  i18n: { defaultLocale: "en", locales: ["en"] },
  presets: [
    [
      "classic",
      {
        docs: { routeBasePath: "/", sidebarPath: "./sidebars.ts" },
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
      ],
    },
  } satisfies Preset.ThemeConfig,
};

export default config;

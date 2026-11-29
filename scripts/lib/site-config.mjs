// Settings every documentation destination shares (docs/pages/site.config.json):
// the Figma file key, the Storybook and repository addresses, the contact card
// address (optional) and the list of active destinations.
import fs from "node:fs";
import path from "node:path";

const DESTINATIONS = ["supernova", "docusaurus"];

export const readSiteConfig = (pagesDir) => {
  const raw = JSON.parse(fs.readFileSync(path.join(pagesDir, "site.config.json"), "utf8"));
  if (!Array.isArray(raw.destinations)) throw new Error('site.config.json: "destinations" is missing');
  for (const name of raw.destinations) {
    if (!DESTINATIONS.includes(name)) throw new Error(`site.config.json: unknown destination "${name}"`);
  }
  const { figmaFileKey, storybookBase, repoBase, destinations, contactHref } = raw;
  // contactHref is optional: when absent the key is left out, so contact cards have no link.
  return { figmaFileKey, storybookBase, repoBase, destinations, ...(contactHref ? { contactHref } : {}) };
};

export const isActive = (cfg, name) => cfg.destinations.includes(name);

// readSiteConfig and isActive, run on temporary folders.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { readSiteConfig, isActive } from "./site-config.mjs";

const base = { figmaFileKey: "abc123", storybookBase: "https://example.test/storybook", repoBase: "https://example.test/repo/blob/main/" };

const folderWith = (config) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "site-config-"));
  fs.writeFileSync(path.join(dir, "site.config.json"), JSON.stringify(config));
  return dir;
};

test("reads the four keys", () => {
  const cfg = readSiteConfig(folderWith({ ...base, destinations: ["supernova", "docusaurus"] }));
  assert.deepEqual(cfg, { ...base, destinations: ["supernova", "docusaurus"] });
});

test("isActive is true for a listed name and false for an unlisted one", () => {
  const cfg = readSiteConfig(folderWith({ ...base, destinations: ["docusaurus"] }));
  assert.equal(isActive(cfg, "docusaurus"), true);
  assert.equal(isActive(cfg, "supernova"), false);
});

test("a missing destinations key throws", () => {
  assert.throws(() => readSiteConfig(folderWith(base)), { message: 'site.config.json: "destinations" is missing' });
});

test("an unknown destination throws", () => {
  assert.throws(() => readSiteConfig(folderWith({ ...base, destinations: ["supernova", "wiki"] })), {
    message: 'site.config.json: unknown destination "wiki"',
  });
});

test("contactHref is returned when present", () => {
  const cfg = readSiteConfig(folderWith({ ...base, destinations: ["docusaurus"], contactHref: "https://teams.example.test/" }));
  assert.equal(cfg.contactHref, "https://teams.example.test/");
});

test("contactHref is left out when absent", () => {
  const cfg = readSiteConfig(folderWith({ ...base, destinations: ["docusaurus"] }));
  assert.equal("contactHref" in cfg, false);
});

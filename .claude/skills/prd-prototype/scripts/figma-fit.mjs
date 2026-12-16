#!/usr/bin/env node
// Measures the real prototype so a Figma build can be compared with it, number by number.
//
//   node .claude/skills/prd-prototype/scripts/figma-fit.mjs <prototype url or html file> --steps <a11y-steps.json> --out <folder> [--width 390] [--height 2500] [--deep <css selector>]...
//
// For every state in the steps file (same format as a11y-check.mjs) it writes:
//   <out>/<state>.png   a screenshot at the given width, in a window tall enough that nothing scrolls
//   <out>/fit.json      per state: the blocks of the screen (top and nested level), with x, y, width,
//                       height, font size and line height, relative to the top of the page
// and prints a compact table. Compare it with the same numbers read from the Figma frames
// (figma_execute: absoluteBoundingBox of the same blocks, minus the frame's origin).
// Uses the repository's Playwright. Reads only the prototype; changes nothing.
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const require = createRequire(path.join(process.cwd(), "package.json"));
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const target = args[0];
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : args[i + 1];
};
const deepSelectors = args.flatMap((a, i) => (a === "--deep" ? [args[i + 1]] : []));
const stepsFile = opt("--steps");
const out = opt("--out");
const width = Number(opt("--width", 390));
const height = Number(opt("--height", 2500));
if (!target || !stepsFile || !out) {
  console.error("Usage: figma-fit.mjs <url or html file> --steps <steps.json> --out <folder> [--width 390] [--height 2500] [--deep <selector>]");
  process.exit(1);
}
fs.mkdirSync(out, { recursive: true });
const url = /^https?:|^file:/.test(target) ? target : "file://" + path.resolve(target) + "#plain";
const steps = JSON.parse(fs.readFileSync(stepsFile, "utf8"));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
await page.goto(url);
await page.waitForTimeout(800);

const runAction = async (a) => {
  if (a.click) {
    const c = a.click;
    await page.getByRole(c.role, { name: c.name, exact: !!c.exact }).first().click();
  } else if (a.clickText) await page.getByText(a.clickText, { exact: true }).first().click();
  else if (a.fill) await page.getByLabel(a.fill.label).fill(a.fill.value);
  else if (a.waitForText) await page.getByText(a.waitForText).first().waitFor();
  else if (a.wait) await page.waitForTimeout(a.wait);
};

const results = [];
for (const step of steps) {
  for (const a of step.actions) await runAction(a);
  await page.waitForTimeout(450);
  const data = await page.evaluate((deep) => {
    const round = (n) => Math.round(n * 10) / 10;
    const box = (el, depth) => {
      const b = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        depth,
        tag: el.tagName.toLowerCase(),
        cls: (el.className || "").toString().split(" ")[0],
        text: (el.innerText || "").replace(/\s+/g, " ").slice(0, 36),
        x: round(b.x), y: round(b.y), w: round(b.width), h: round(b.height),
        fs: cs.fontSize, lh: cs.lineHeight, pad: cs.padding, gap: cs.gap,
      };
    };
    const blocks = [];
    // The areas of the screen that sit beside the scrolling content (notices, tab bar) and the content itself
    const root = document.querySelector("[data-screen]") || document.body;
    for (const el of root.children) if (el.getBoundingClientRect().height > 0) blocks.push(box(el, 0));
    const main = root.querySelector("main") || root;
    const first = main.firstElementChild;
    for (const el of first ? first.children : []) if (el.getBoundingClientRect().height > 0) blocks.push(box(el, 1));
    for (const sel of deep) for (const el of document.querySelectorAll(sel)) blocks.push(box(el, 2));
    return blocks;
  }, deepSelectors);
  const file = path.join(out, step.name.replace(/[^\p{L}\p{N}]+/gu, "_") + ".png");
  await page.screenshot({ path: file });
  results.push({ name: step.name, png: file, blocks: data });
}
fs.writeFileSync(path.join(out, "fit.json"), JSON.stringify(results, null, 1));
await browser.close();

for (const r of results) {
  console.log(`== ${r.name}`);
  for (const b of r.blocks) {
    console.log(`  d${b.depth} ${b.tag.padEnd(7)} y=${String(b.y).padStart(7)} h=${String(b.h).padStart(6)} x=${String(b.x).padStart(5)} w=${String(b.w).padStart(5)}  ${b.text}`);
  }
}

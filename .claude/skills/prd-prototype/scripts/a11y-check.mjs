// Accessibility check of a running prototype, state by state, with axe-core.
// Usage: node a11y-check.mjs <url> --steps <steps.json> [--out <report.md>] [--width 375] [--height 812]
// Run it from the design system repository root (it uses the repository's Playwright and @axe-core/playwright).
// The prototype must be running. Exit code 1 when axe finds a violation.
//
// steps.json is a list of states to reach and test, in order, in one browser session:
//   [{ "name": "Ayuda", "reload": true,
//      "actions": [{ "click": { "role": "button", "name": "Ayuda" } }, { "wait": 300 },
//                  { "waitForText": "Centro de ayuda" },
//                  { "fill": { "label": "Pet name", "value": "Rex" } }] }]
// Every state is tested in the light and in the dark colour scheme.
// axe finds only part of the problems. What it cannot judge is listed in the report as "to check by hand".
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(path.join(process.cwd(), "package.json"));
const { chromium } = require("playwright");
const { AxeBuilder } = require("@axe-core/playwright");

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const url = args[0];
const stepsFile = option("steps");
const outFile = option("out");
const width = Number(option("width", 375));
const height = Number(option("height", 812));
if (!url || url.startsWith("--") || !stepsFile) {
  console.error("Usage: node a11y-check.mjs <url> --steps <steps.json> [--out <report.md>] [--width 375] [--height 812]");
  process.exit(2);
}
const steps = JSON.parse(fs.readFileSync(stepsFile, "utf8"));
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

const results = []; // { scheme, state, violations, incomplete, passes }
const browser = await chromium.launch();
try {
  for (const scheme of ["light", "dark"]) {
    const context = await browser.newContext({
      viewport: { width, height },
      colorScheme: scheme,
      reducedMotion: "reduce", // contrast is measured on the settled state, not mid-fade
    });
    const page = await context.newPage();
    await page.goto(url, { waitUntil: "networkidle" });
    for (const step of steps) {
      if (step.reload) await page.goto(url, { waitUntil: "networkidle" });
      for (const action of step.actions ?? []) {
        if (action.click) {
          await page
            .getByRole(action.click.role, { name: action.click.name, exact: action.click.exact ?? false })
            .first()
            .click();
        } else if (action.fill) {
          await page.getByLabel(action.fill.label, { exact: true }).fill(action.fill.value);
        } else if (action.clickText) {
          // For controls whose input is hidden behind the design system's own box (checkboxes, switches)
          await page.getByText(action.clickText, { exact: true }).first().click();
        } else if (action.wait) {
          await page.waitForTimeout(action.wait);
        } else if (action.waitForText) {
          await page.getByText(action.waitForText).first().waitFor({ timeout: action.timeout ?? 15000 });
        }
      }
      const axe = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      // Keyboard walk, once per state: every control must be reachable with Tab, have a name and show focus
      let keyboard = null;
      if (scheme === "light") {
        keyboard = await page.evaluate(() => {
          const controls = [...document.querySelectorAll("a[href], button, input, select, textarea, [tabindex]")]
            .filter((el) => !el.disabled && el.tabIndex >= 0 && el.getClientRects().length > 0);
          document.activeElement?.blur?.();
          return { expected: controls.length };
        });
        const stops = [];
        // The walk may start mid-page (after a click) and pass through the page end, so it goes round until it meets a control twice
        for (let i = 0; i < keyboard.expected * 2 + 6; i++) {
          await page.keyboard.press("Tab");
          const stop = await page.evaluate(() => {
            const el = document.activeElement;
            if (!el || el === document.body) return null;
            // A visually hidden input (checkbox, switch, radio) shows its focus on its label wrapper
            // or the drawn box inside it, so those count too
            const shows = (node) => {
              const style = getComputedStyle(node);
              return (
                style.outlineStyle !== "none" ||
                style.boxShadow !== "none" ||
                getComputedStyle(node, "::before").boxShadow !== "none"
              );
            };
            const wrapper = el.tagName === "INPUT" ? el.closest("label") : null;
            const ring = shows(el) || (wrapper !== null && [wrapper, ...wrapper.querySelectorAll("*")].some(shows));
            // The accessible name: aria-label, aria-labelledby, a <label>, then the visible text
            const byIds = (el.getAttribute("aria-labelledby") || "")
              .split(/\s+/)
              .map((id) => document.getElementById(id)?.textContent ?? "")
              .join(" ");
            const byLabel = [...(el.labels ?? [])].map((label) => label.textContent).join(" ");
            const name = (el.getAttribute("aria-label") || byIds || byLabel || el.innerText || el.title || "")
              .trim()
              .replace(/\s+/g, " ");
            el.dataset.a11yWalk = String((Number(el.dataset.a11yWalk) || 0) + 1);
            return { tag: el.tagName.toLowerCase(), name, ring, again: Number(el.dataset.a11yWalk) > 1 };
          });
          if (!stop) continue;
          if (stop.again) break;
          stops.push(stop);
        }
        await page.evaluate(() => {
          document.querySelectorAll("[data-a11y-walk]").forEach((el) => delete el.dataset.a11yWalk);
          document.activeElement?.blur?.();
        });
        keyboard.stops = stops;
      }
      results.push({
        scheme,
        state: step.name,
        keyboard,
        violations: axe.violations,
        incomplete: axe.incomplete,
        passes: axe.passes.length,
      });
    }
    await context.close();
  }
} finally {
  await browser.close();
}

const target = (node) => node.target.join(" ");
const short = (text, n = 110) => (text.length > n ? `${text.slice(0, n)}…` : text);
const total = results.reduce((sum, r) => sum + r.violations.length, 0);
const nodes = results.reduce((sum, r) => sum + r.violations.reduce((s, v) => s + v.nodes.length, 0), 0);

const lines = [];
lines.push("# Accessibility check (axe-core)", "");
const resultLine = lines.length;
lines.push("", "");
lines.push(`Rules: WCAG 2.0, 2.1 and 2.2, levels A and AA. Viewport ${width} × ${height}. ${steps.length} states, each in light and dark.`, "");
lines.push("| State | Scheme | Violations | Elements | Needs a person | Rules passed |", "|---|---|---|---|---|---|");
for (const r of results) {
  lines.push(`| ${r.state} | ${r.scheme} | ${r.violations.length} | ${r.violations.reduce((s, v) => s + v.nodes.length, 0)} | ${r.incomplete.length} | ${r.passes} |`);
}

// Group the same rule across states, so one cause is read once
const byRule = new Map();
for (const r of results) {
  for (const v of r.violations) {
    const entry = byRule.get(v.id) ?? { rule: v, where: new Map() };
    for (const n of v.nodes) {
      const key = target(n);
      const seen = entry.where.get(key) ?? { node: n, states: new Set() };
      seen.states.add(`${r.state} (${r.scheme})`);
      entry.where.set(key, seen);
    }
    byRule.set(v.id, entry);
  }
}
lines.push("", "## Violations", "");
if (byRule.size === 0) lines.push("None.");
for (const [id, { rule, where }] of byRule) {
  lines.push(`### ${id} (${rule.impact})`, "", `${rule.help}. ${rule.helpUrl}`, "");
  for (const [key, { node, states }] of where) {
    lines.push(`- \`${short(key, 90)}\``);
    lines.push(`  - Where: ${[...states].join(", ")}`);
    const detail = [...node.any, ...node.all, ...node.none].map((c) => c.message).filter(Boolean)[0];
    if (detail) lines.push(`  - ${short(detail, 220)}`);
  }
  lines.push("");
}

const byIncomplete = new Map();
for (const r of results) {
  for (const v of r.incomplete) {
    const entry = byIncomplete.get(v.id) ?? { rule: v, states: new Set(), count: 0 };
    entry.states.add(`${r.state} (${r.scheme})`);
    entry.count += v.nodes.length;
    byIncomplete.set(v.id, entry);
  }
}
lines.push("## Keyboard walk", "", "Tab pressed through each state. A control that is not reached, has no name or shows no focus indicator is a problem.", "");
lines.push("| State | Controls | Reached with Tab | Without a name | Without a focus indicator |", "|---|---|---|---|---|");
let keyboardProblems = 0;
for (const r of results.filter((x) => x.keyboard)) {
  const { expected, stops } = r.keyboard;
  const unnamed = stops.filter((s) => !s.name && s.tag !== "main");
  const noRing = stops.filter((s) => !s.ring);
  keyboardProblems += (expected !== stops.length ? 1 : 0) + unnamed.length + noRing.length;
  const list = (items) => (items.length ? ` (${items.map((s) => s.name || s.tag).slice(0, 3).join(", ")})` : "");
  lines.push(`| ${r.state} | ${expected} | ${stops.length} | ${unnamed.length}${list(unnamed)} | ${noRing.length}${list(noRing)} |`);
}
lines.push("");
lines.push("## To check by hand", "", "axe could not decide these. A person has to look.", "");
if (byIncomplete.size === 0) lines.push("None reported by axe.");
for (const [id, { rule, states, count }] of byIncomplete) {
  lines.push(`- **${id}**: ${rule.help} (${count} elements; ${[...states].join(", ")})`);
}
lines.push("", "Not tested here: whether the Tab order makes sense, screen reader wording, touch target comfort, motion, or whether the text makes sense.", "");

lines[resultLine] = `Result: **${total === 0 && keyboardProblems === 0 ? "Pass" : "Fail"}** (${total} rule violations on ${nodes} elements across ${results.length} checks; ${keyboardProblems} keyboard problems)`;
const report = lines.join("\n");
if (outFile) fs.writeFileSync(outFile, report);
console.log(report);
process.exit(total || keyboardProblems ? 1 : 0);

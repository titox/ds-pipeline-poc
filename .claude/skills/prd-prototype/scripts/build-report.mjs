// Builds the single general report of a prototype: one self-contained HTML page with
// annotated screenshots of every screen (which component is which, where it comes from,
// which variant, which issue), the gaps, the checks and what was not verified.
//
// Usage: node build-report.mjs <url> --spec <report.json> --out <report.html> [--width 375] [--scheme light]
// Run it from the design system repository root, with the prototype running.
// It also writes the same report as a PDF next to it (report-pdf.mjs), for the studio's download.
//
// report.json (written by the assistant for each prototype):
// {
//   "title", "subtitle", "date", "intro",
//   "facts":   [{ "value", "label", "tone": "good" | "bad" | "neutral" }],
//   "storybookUrl": public Storybook address ending in "/" (used by the prototype's Inspector),
//   "screens": [{ "name", "screen" (the data-screen value), "description", "reload",
//                 "viewport": { "width", "height" } (optional: this screen's size, for a desktop view in a phone report),
//                 "actions": [same as a11y-steps.json],
//                 "annotations": [{ "selector", "hasText", "nth", "component", "origin": "ds" | "composition" | "gap",
//                                   "detail", "issue", "badge": "left" | "right", "story" (Storybook story id, ds only) }] }],
//   "sections": [{ "title", "intro", "table": { "head": [], "rows": [[]] }, "list": [] }],
//   "appendices": [{ "label", "file" }]
// }
// Text in the spec is plain text; `code` in backticks becomes monospace.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { PRINT_CSS, reportPdf } from "./report-pdf.mjs";

const require = createRequire(path.join(process.cwd(), "package.json"));
const { chromium } = require("playwright");

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const url = args[0];
const specFile = option("spec");
const outFile = option("out");
const width = Number(option("width", 375));
const scheme = option("scheme", "light");
if (!url || url.startsWith("--") || !specFile || !outFile) {
  console.error("Usage: node build-report.mjs <url> --spec <report.json> --out <report.html> [--width 375] [--scheme light]");
  process.exit(2);
}
const spec = JSON.parse(fs.readFileSync(specFile, "utf8"));

// For the picture, the whole screen is laid out at full height: nothing is hidden behind a scroll
const CAPTURE_CSS = `
  .proto-app { height: auto !important; min-height: 100dvh; }
  .proto-scroll { overflow: visible !important; flex: none !important; }
`;

const problems = [];
const shots = [];
const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width, height: 812 },
    deviceScaleFactor: 2,
    colorScheme: scheme,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "networkidle" });
  for (const screen of spec.screens) {
    const viewport = screen.viewport ?? { width, height: 812 };
    const current = page.viewportSize();
    if (current.width !== viewport.width || current.height !== viewport.height) {
      await page.setViewportSize(viewport);
      await page.waitForTimeout(300);
    }
    if (screen.reload) await page.goto(url, { waitUntil: "networkidle" });
    for (const action of screen.actions ?? []) {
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
    const style = await page.addStyleTag({ content: CAPTURE_CSS });
    await page.waitForTimeout(350);
    const size = await page.evaluate(() => ({
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
    }));
    const boxes = [];
    for (const [index, a] of (screen.annotations ?? []).entries()) {
      let locator = page.locator(a.selector);
      if (a.hasText) locator = locator.filter({ hasText: a.hasText });
      locator = a.nth === undefined ? locator.first() : locator.nth(a.nth);
      const box = (await locator.count()) ? await locator.boundingBox() : null;
      if (!box) {
        problems.push(`${screen.name}: nothing matches callout ${index + 1} (${a.selector}${a.hasText ? `, "${a.hasText}"` : ""})`);
        boxes.push(null);
        continue;
      }
      const scroll = await page.evaluate(() => ({ x: window.scrollX, y: window.scrollY }));
      boxes.push({ x: box.x + scroll.x, y: box.y + scroll.y, w: box.width, h: box.height });
    }
    const png = await page.screenshot({ fullPage: true });
    shots.push({ screen, size, boxes, png: png.toString("base64") });
    await style.evaluate((el) => el.remove());
  }
  await context.close();
} finally {
  await browser.close();
}

const esc = (text) =>
  String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const rich = (text) => esc(text).replace(/`([^`]+)`/g, "<code>$1</code>");
const ORIGIN = {
  ds: { label: "Design system component", short: "DS" },
  composition: { label: "Composition of design system parts", short: "Composition" },
  gap: { label: "Gap in the design system", short: "Gap" },
};
const pct = (value, total) => `${((value / total) * 100).toFixed(3)}%`;

const screenHtml = ({ screen, size, boxes, png }, screenIndex) => {
  const marks = boxes
    .map((box, i) => {
      if (!box) return "";
      const a = screen.annotations[i];
      const side = a.badge === "right" ? "right" : "left";
      return `<div class="mark origin-${a.origin}${a.issue ? " has-issue" : ""}" style="left:${pct(box.x, size.width)};top:${pct(box.y, size.height)};width:${pct(box.w, size.width)};height:${pct(box.h, size.height)}"><span class="badge badge-${side}">${i + 1}</span></div>`;
    })
    .join("");
  const rows = screen.annotations
    .map((a, i) => {
      if (!boxes[i]) return "";
      return `<tr class="origin-${a.origin}">
        <td><span class="badge static">${i + 1}</span></td>
        <td><strong>${rich(a.component)}</strong><span class="chip">${ORIGIN[a.origin].short}</span>
          ${a.detail ? `<div class="detail">${rich(a.detail)}</div>` : ""}
          ${a.issue ? `<div class="issue"><span aria-hidden="true">!</span> ${rich(a.issue)}</div>` : ""}</td>
      </tr>`;
    })
    .join("");
  // A wide (desktop) picture takes the full width, with its legend below
  const wide = size.width > 600 ? " screen-wide" : "";
  return `<section class="screen${wide}" id="screen-${screenIndex + 1}">
    <h3>${esc(screen.name)}</h3>
    ${screen.description ? `<p>${rich(screen.description)}</p>` : ""}
    <div class="screen-grid">
      <figure class="shot">
        <div class="shot-frame"><img alt="Screenshot of the ${esc(screen.name)} screen with numbered callouts" src="data:image/png;base64,${png}">${marks}</div>
      </figure>
      <table class="legend"><tbody>${rows}</tbody></table>
    </div>
  </section>`;
};

const sectionHtml = (section) => {
  const table = section.table
    ? `<div class="table-wrap"><table class="data"><thead><tr>${section.table.head.map((h) => `<th>${rich(h)}</th>`).join("")}</tr></thead><tbody>${section.table.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${rich(cell)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table></div>`
    : "";
  const list = section.list ? `<ul>${section.list.map((item) => `<li>${rich(item)}</li>`).join("")}</ul>` : "";
  return `<section><h2>${esc(section.title)}</h2>${section.intro ? `<p>${rich(section.intro)}</p>` : ""}${table}${list}</section>`;
};

const counts = { ds: 0, composition: 0, gap: 0 };
for (const shot of shots) shot.screen.annotations.forEach((a, i) => shot.boxes[i] && counts[a.origin]++);

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(spec.title)}</title>
<style>
  :root {
    --ink: #16181d; --muted: #5b6270; --line: #dfe3ea; --paper: #ffffff; --wash: #f5f6f9;
    --ds: #1d4ed8; --composition: #7c3aed; --gap: #b45309; --issue: #b91c1c;
    --good: #166534; --bad: #b91c1c;
  }
  @media (prefers-color-scheme: dark) {
    :root {
      --ink: #eef0f4; --muted: #a3abb9; --line: #333944; --paper: #14161b; --wash: #1c1f26;
      --ds: #7aa2ff; --composition: #b79bff; --gap: #f0a04b; --issue: #ff8a80;
      --good: #6fd08c; --bad: #ff8a80;
    }
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font: 16px/1.55 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 68rem; margin: 0 auto; padding: 3rem 1.5rem 5rem; }
  h1 { font-size: 2.1rem; line-height: 1.15; margin: 0 0 0.4rem; letter-spacing: -0.01em; }
  h2 { font-size: 1.4rem; margin: 3.5rem 0 0.75rem; padding-top: 1.5rem; border-top: 1px solid var(--line); }
  h3 { font-size: 1.15rem; margin: 0 0 0.25rem; }
  p { margin: 0 0 1rem; max-width: 46rem; }
  .subtitle { color: var(--muted); font-size: 1.1rem; margin-bottom: 0.25rem; }
  .meta { color: var(--muted); font-size: 0.9rem; }
  code { font: 0.88em ui-monospace, "SF Mono", Menlo, monospace; background: var(--wash); padding: 0.1em 0.35em; border-radius: 4px; }
  ul { padding-left: 1.2rem; max-width: 46rem; }
  li { margin-bottom: 0.4rem; }
  .facts { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 0.75rem; margin: 2rem 0 0; }
  .fact { background: var(--wash); border-radius: 10px; padding: 1rem 1.1rem; }
  .fact .value { font-size: 1.7rem; font-weight: 700; line-height: 1.1; }
  .fact .label { color: var(--muted); font-size: 0.88rem; margin-top: 0.3rem; }
  .fact.good .value { color: var(--good); } .fact.bad .value { color: var(--bad); }
  .key { display: flex; flex-wrap: wrap; gap: 0.5rem 1.5rem; margin: 1rem 0 2rem; font-size: 0.92rem; }
  .key span { display: inline-flex; align-items: center; gap: 0.45rem; }
  .swatch { width: 0.9rem; height: 0.9rem; border-radius: 3px; border: 2px solid currentColor; }
  .screen { margin-top: 2.75rem; }
  .screen-grid { display: grid; grid-template-columns: minmax(0, 24rem) minmax(0, 1fr); gap: 2rem; align-items: start; margin-top: 1rem; }
  @media (max-width: 52rem) { .screen-grid { grid-template-columns: 1fr; } }
  .screen-wide .screen-grid { grid-template-columns: 1fr; }
  .shot { margin: 0; padding: 0.9rem; background: var(--wash); border-radius: 18px; }
  .shot-frame { position: relative; line-height: 0; }
  .shot-frame img { width: 100%; height: auto; display: block; border-radius: 10px; }
  .mark { position: absolute; border: 2px solid var(--c); border-radius: 6px; pointer-events: none; }
  .origin-ds { --c: var(--ds); } .origin-composition { --c: var(--composition); } .origin-gap { --c: var(--gap); }
  .mark.origin-composition { border-style: dashed; }
  .mark.origin-gap { border-style: dotted; border-width: 3px; }
  .badge { position: absolute; top: -0.7rem; min-width: 1.4rem; height: 1.4rem; padding: 0 0.3rem; border-radius: 0.7rem; background: var(--c); color: var(--paper); font: 700 0.78rem/1.4rem system-ui, sans-serif; text-align: center; box-shadow: 0 0 0 2px var(--paper); }
  .badge-left { left: -0.7rem; } .badge-right { right: -0.7rem; }
  .mark.has-issue .badge { box-shadow: 0 0 0 2px var(--paper), 0 0 0 4px var(--issue); }
  .badge.static { position: static; display: inline-block; box-shadow: none; }
  .legend { width: 100%; border-collapse: collapse; }
  .legend td { padding: 0.6rem 0.5rem; border-bottom: 1px solid var(--line); vertical-align: top; }
  .legend td:first-child { width: 2.4rem; padding-left: 0; }
  .chip { display: inline-block; margin-left: 0.5rem; padding: 0 0.45rem; border: 1px solid var(--c); color: var(--c); border-radius: 999px; font-size: 0.72rem; font-weight: 600; vertical-align: 0.1em; }
  .detail { color: var(--muted); font-size: 0.9rem; margin-top: 0.15rem; }
  .issue { color: var(--issue); font-size: 0.9rem; margin-top: 0.25rem; font-weight: 600; }
  .issue span { display: inline-block; width: 1.1rem; height: 1.1rem; line-height: 1.1rem; text-align: center; border-radius: 50%; background: var(--issue); color: var(--paper); font-size: 0.75rem; margin-right: 0.2rem; }
  .table-wrap { overflow-x: auto; }
  table.data { border-collapse: collapse; width: 100%; font-size: 0.93rem; margin: 0.5rem 0 1rem; }
  table.data th, table.data td { text-align: left; padding: 0.55rem 0.75rem 0.55rem 0; border-bottom: 1px solid var(--line); vertical-align: top; }
  table.data th { color: var(--muted); font-weight: 600; font-size: 0.82rem; white-space: nowrap; }
  footer { margin-top: 4rem; color: var(--muted); font-size: 0.88rem; border-top: 1px solid var(--line); padding-top: 1.25rem; }
  @media print { ${PRINT_CSS} }
</style>
</head>
<body>
<main>
  <header>
    <h1>${esc(spec.title)}</h1>
    ${spec.subtitle ? `<div class="subtitle">${rich(spec.subtitle)}</div>` : ""}
    <div class="meta">${esc(spec.date ?? "")}</div>
    <div class="facts">${(spec.facts ?? [])
      .map((f) => `<div class="fact ${esc(f.tone ?? "neutral")}"><div class="value">${esc(f.value)}</div><div class="label">${rich(f.label)}</div></div>`)
      .join("")}</div>
  </header>
  ${spec.intro ? `<section><h2>What this is</h2>${spec.intro.split("\n\n").map((p) => `<p>${rich(p)}</p>`).join("")}</section>` : ""}
  <section>
    <h2>The screens, part by part</h2>
    <p>Each number marks one part of the screen. The outline and the label say where the part comes from. The pictures show the whole screen at full height, in the ${esc(scheme)} colour scheme at ${width} points wide; areas that stay fixed while scrolling are shown in their place in the flow.</p>
    <div class="key">
      <span class="origin-ds" style="color:var(--ds)"><i class="swatch"></i>${ORIGIN.ds.label} (${counts.ds})</span>
      <span style="color:var(--composition)"><i class="swatch" style="border-style:dashed"></i>${ORIGIN.composition.label} (${counts.composition})</span>
      <span style="color:var(--gap)"><i class="swatch" style="border-style:dotted"></i>${ORIGIN.gap.label} (${counts.gap})</span>
      <span style="color:var(--issue)"><b>!</b> Issue found on this part</span>
    </div>
    ${shots.map(screenHtml).join("\n")}
  </section>
  ${(spec.sections ?? []).map(sectionHtml).join("\n")}
  ${
    spec.appendices?.length
      ? `<section><h2>Appendices</h2><p>The raw outputs behind this report, kept as evidence.</p><ul>${spec.appendices
          .map((a) => `<li><a href="${esc(a.file)}">${esc(a.label)}</a> (<code>${esc(a.file)}</code>)</li>`)
          .join("")}</ul></section>`
      : ""
  }
  <footer>Generated from the running prototype by <code>build-report.mjs</code>. Screenshots are taken, not drawn: every callout was located on the live page.</footer>
</main>
</body>
</html>
`;

fs.writeFileSync(outFile, html);
// The studio offers the report as a PDF, so one is written next to the HTML
const pdfFile = await reportPdf(outFile);
console.log(`PDF written: ${pdfFile}`);
const placed = shots.reduce((n, s) => n + s.boxes.filter(Boolean).length, 0);
console.log(`Report written: ${outFile} (${shots.length} screens, ${placed} callouts, ${(html.length / 1e6).toFixed(1)} MB)`);
if (problems.length) {
  console.log("Callouts not placed:");
  for (const p of problems) console.log(`- ${p}`);
  process.exit(1);
}

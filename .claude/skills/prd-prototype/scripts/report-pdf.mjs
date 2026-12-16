// Prints a general report (the HTML written by build-report.mjs) to a PDF next to it, which is
// what the Prototype studio offers to download. build-report.mjs calls it at the end; run it by
// hand to make the PDF of a report built earlier.
//
// Usage: node report-pdf.mjs <general-report.html> [--out <general-report.pdf>]
// Run it from the design system repository root (it uses the repository's Playwright).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

const require = createRequire(path.join(process.cwd(), "package.json"));
const { chromium } = require("playwright");

// Print layout: each picture fits on one A4 page (phone pictures beside their legend), sections
// flow across pages, and a heading stays with what follows it. Also used inside the HTML report.
export const PRINT_CSS = `
  main { padding: 0 !important; max-width: none !important; }
  h2 { margin-top: 2rem !important; }
  h2, h3, .screen > p { break-after: avoid; }
  .screen, section { break-inside: auto !important; }
  .screen { margin-top: 0; break-before: page; }
  .screen-grid { grid-template-columns: minmax(0, 46%) minmax(0, 1fr) !important; gap: 1.25rem !important; }
  .screen-wide .screen-grid { grid-template-columns: 1fr !important; }
  .shot { break-inside: avoid; display: flex; justify-content: center; }
  .shot-frame { width: fit-content; }
  .shot-frame img { width: auto !important; max-width: 100%; max-height: 225mm; }
  .fact, .legend tr, table.data tr { break-inside: avoid; }
`;

export async function reportPdf(htmlFile, pdfFile = htmlFile.replace(/\.html$/, ".pdf")) {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    // Light on paper, whatever the machine's setting
    await page.emulateMedia({ media: "print", colorScheme: "light" });
    await page.goto(pathToFileURL(path.resolve(htmlFile)).href, { waitUntil: "load" });
    await page.addStyleTag({ content: `@media print { ${PRINT_CSS} }` });
    await page.evaluate(() => document.fonts.ready);
    await page.pdf({
      path: pdfFile,
      format: "A4",
      printBackground: true,
      margin: { top: "14mm", bottom: "14mm", left: "12mm", right: "12mm" },
    });
  } finally {
    await browser.close();
  }
  return pdfFile;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [htmlFile, ...rest] = process.argv.slice(2);
  if (!htmlFile || !fs.existsSync(htmlFile)) {
    console.error("Usage: node report-pdf.mjs <general-report.html> [--out <general-report.pdf>]");
    process.exit(2);
  }
  const i = rest.indexOf("--out");
  const file = await reportPdf(htmlFile, i >= 0 ? rest[i + 1] : undefined);
  console.log(`PDF written: ${file} (${(fs.statSync(file).size / 1e6).toFixed(1)} MB)`);
}

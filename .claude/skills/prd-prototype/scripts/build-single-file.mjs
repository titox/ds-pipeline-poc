// Builds the prototype as ONE self-contained HTML file: scripts, styles, images and fonts inside,
// with the review tools and a version stamp. Nothing else is needed to open it.
// Usage: node build-single-file.mjs [--out-dir <folder>] [--name <base name>] [--no-fonts]
// Run it from the design system repository root. Prints the path of the file on the last line.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const option = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const root = process.cwd();
const config = path.join(root, "vite.prototype.config.mjs");
if (!fs.existsSync(config)) {
  console.error("vite.prototype.config.mjs not found. Run this from the design system repository root.");
  process.exit(2);
}
const outDir = path.resolve(option("out-dir", "dist-prototype/single"));
const baseName = option("name", "prototype");
const withFonts = !args.includes("--no-fonts");

// Version stamp: date and time of the build, so a comment can be traced to the file it was made on
const now = new Date();
const pad = (n) => String(n).padStart(2, "0");
const version = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}.${pad(now.getMinutes())}`;

execFileSync("npx", ["vite", "build", "--config", config], {
  cwd: root,
  // production on purpose: started from the dev server, the build would otherwise carry the development libraries
  env: { ...process.env, NODE_ENV: "production", PROTO_VERSION: version },
  stdio: ["ignore", "ignore", "inherit"],
});

const buildDir = path.join(root, "dist-prototype/build");
let html = fs.readFileSync(path.join(buildDir, "prototype.html"), "utf8");
const notes = [];

// 1. Scripts and styles go inside the page
html = html.replace(/<script\b([^>]*?)\bsrc="([^"]+)"([^>]*)><\/script>/g, (_tag, before, src, after) => {
  const code = fs.readFileSync(path.join(buildDir, src), "utf8").replace(/<\/script/gi, "<\\/script");
  const attributes = `${before}${after}`.replace(/\s*crossorigin(="[^"]*")?/g, "");
  return `<script${attributes}>${code}</script>`;
});
html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="(\.[^"]+)"[^>]*>/g, (_tag, href) => {
  const css = fs.readFileSync(path.join(buildDir, href), "utf8").replace(/<\/style/gi, "<\\/style");
  return `<style>${css}</style>`;
});

// 2. Fonts: the page asks Google Fonts for them; here they are fetched once and put inside.
//    Only the families the screens actually show, and only the Latin ranges.
const fontLink = /<link\b[^>]*href="(https:\/\/fonts\.googleapis\.com\/css2[^"]+)"[^>]*>/g;
const fontUrls = [...html.matchAll(fontLink)].map((m) => m[1].replace(/&amp;/g, "&"));
html = html.replace(fontLink, "").replace(/<link\b[^>]*rel="preconnect"[^>]*>\s*/g, "");
if (withFonts && fontUrls.length) {
  try {
    const families = option("fonts", "Inter");
    const cssUrl = `https://fonts.googleapis.com/css2?${families
      .split(",")
      .map((f) => `family=${encodeURIComponent(f.trim()).replace(/%20/g, "+")}:wght@100..900`)
      .join("&")}&display=swap`;
    const response = await fetch(cssUrl, {
      headers: { "User-Agent": "Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36" },
    });
    if (!response.ok) throw new Error(`font list answered ${response.status}`);
    const blocks = (await response.text()).split(/(?=\/\*\s*[\w-]+\s*\*\/)/);
    const wanted = blocks.filter((b) => /^\/\*\s*(latin|latin-ext)\s*\*\//.test(b.trim()));
    let fontCss = "";
    let bytes = 0;
    for (const block of wanted) {
      const url = block.match(/url\((https:[^)]+\.woff2)\)/)?.[1];
      if (!url) continue;
      const font = Buffer.from(await (await fetch(url)).arrayBuffer());
      bytes += font.length;
      fontCss += block.replace(url, `data:font/woff2;base64,${font.toString("base64")}`);
    }
    if (!fontCss) throw new Error("no Latin font files found");
    html = html.replace("</head>", `<style>${fontCss}</style></head>`);
    notes.push(`fonts embedded: ${families} (${Math.round(bytes / 1024)} kB)`);
  } catch (error) {
    notes.push(`fonts NOT embedded (${error.message}); the file falls back to a system font`);
  }
} else {
  notes.push("fonts not embedded; the file uses a system font");
}

// 3. Nothing may still point outside the file
const outside = [...html.matchAll(/<(?:script|link|img)\b[^>]*(?:src|href)="(https?:[^"]+)"/g)].map((m) => m[1]);
if (outside.length) notes.push(`still loads from outside: ${[...new Set(outside)].join(", ")}`);

html = html.replace("<head>", `<head>\n  <meta name="prototype-version" content="${version}">`);

fs.mkdirSync(outDir, { recursive: true });
const file = path.join(outDir, `${baseName}-${version.replace(/[ .]/g, "-")}.html`);
fs.writeFileSync(file, html);
console.error(`Single file built: ${(html.length / 1e6).toFixed(2)} MB, version ${version}; ${notes.join("; ")}`);
console.log(file);

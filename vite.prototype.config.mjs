// Vite config for the prototype only (local file, not part of the design system build).
// Dev: serves prototype.html and studio.html, adds the "Download single file" address and the
// studio's addresses (library, briefs, files), which keep prototypes in <workspace>/docs/prototypes.
// Build: one entry, everything inlined, ready for build-single-file.mjs.
import react from "@vitejs/plugin-react";
import { execFile } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { studioServer } from "./.claude/skills/prd-prototype/scripts/studio-server.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
const ui = (folder) => path.resolve(root, "src/ui", folder);
const buildScript = path.resolve(root, ".claude/skills/prd-prototype/scripts/build-single-file.mjs");

const download = () => ({
  name: "prototype-download",
  configureServer(server) {
    server.middlewares.use("/__prototype/download", (_request, response) => {
      const outDir = path.resolve(root, "dist-prototype/single");
      execFile("node", [buildScript, "--out-dir", outDir], { cwd: root }, (error, stdout, stderr) => {
        const file = stdout.trim().split("\n").pop();
        if (error || !file || !fs.existsSync(file)) {
          response.statusCode = 500;
          response.setHeader("Content-Type", "text/plain; charset=utf-8");
          response.end(`The single file could not be built.\n\n${stderr || stdout || error}`);
          return;
        }
        response.setHeader("Content-Type", "text/html; charset=utf-8");
        response.setHeader("Content-Disposition", `attachment; filename="${path.basename(file)}"`);
        fs.createReadStream(file).pipe(response);
      });
    });
  },
});

// A change under src/prototype reloads only the pages on /prototype.html (the viewer, #plain, #frame).
// Without this, an update no module accepts (report.json read by import.meta.glob, review.config.ts,
// a file that exports more than components) makes Vite send a full reload with no path, which
// reloads every page, the studio too, and cuts the chat stream mid-build. "post" runs it after
// Vite's own import.meta.glob hook, which would otherwise add main.tsx back.
const prototypeReloadOnly = () => {
  const folder = `${path.resolve(root, "src/prototype").split(path.sep).join("/")}/`;
  return {
    name: "prototype-reload-only",
    enforce: "post",
    hotUpdate: {
      order: "post",
      handler({ file }) {
        if (this.environment.name !== "client" || !file.split(path.sep).join("/").startsWith(folder)) return;
        this.environment.hot.send({ type: "full-reload", path: "/prototype.html" });
        return [];
      },
    },
  };
};

export default defineConfig({
  root,
  base: "./",
  plugins: [react(), download(), prototypeReloadOnly(), studioServer({ workspace: process.env.STUDIO_WORKSPACE ?? path.resolve(root, "..") })],
  define: {
    __PROTO_VERSION__: JSON.stringify(process.env.PROTO_VERSION ?? "local"),
  },
  resolve: {
    alias: {
      compositions: ui("compositions"),
      data: path.resolve(root, "src/data"),
      hooks: ui("hooks"),
      icons: ui("icons"),
      images: ui("images"),
      layout: ui("layout"),
      primitives: ui("primitives"),
      utils: ui("utils"),
    },
  },
  build: {
    outDir: "dist-prototype/build",
    emptyOutDir: true,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    cssCodeSplit: false,
    modulePreload: false,
    rollupOptions: {
      input: path.resolve(root, "prototype.html"),
      output: { inlineDynamicImports: true },
    },
  },
});

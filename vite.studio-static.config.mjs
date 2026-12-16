// Local only: builds the read-only studio gallery for GitHub Pages (VITE_STUDIO_STATIC=1).
import path from "node:path";
import { fileURLToPath } from "node:url";
import base from "./vite.prototype.config.mjs";

const root = path.dirname(fileURLToPath(import.meta.url));
export default {
  ...base,
  plugins: base.plugins.filter((p) => p && !String(p.name ?? "").startsWith("prototype-download") && !String(p.name ?? "").includes("studio")),
  build: {
    outDir: process.env.STUDIO_OUT ?? "dist-prototype/studio-static",
    emptyOutDir: true,
    rollupOptions: { input: path.resolve(root, "studio.html") },
  },
};

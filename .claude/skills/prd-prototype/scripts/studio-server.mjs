// Server side of the Prototype studio (studio.html), added to the prototype's Vite dev server.
// It keeps one folder per prototype in the workspace, outside the public repository, because
// a PRD can name a client:
//
//   <workspace>/docs/prototypes/<slug>/brief.json   the intake form's answers
//   <workspace>/docs/prototypes/<slug>/prd.md       the PRD as pasted or uploaded
//   <workspace>/docs/prototypes/<slug>/*.html       single files and the general report
//   <workspace>/docs/prototypes/library.json        older prototypes kept in other folders
//
// Addresses (local only), besides the manifest, icons and service worker in ../assets/studio:
//   GET  /__studio/library               every prototype with its files
//   POST /__studio/brief                 { brief, prd } → saves a new prototype folder
//   POST /__studio/remove                { slug } → own folder to the macOS Trash, or out of library.json
//   GET  /__studio/file?slug=…&name=…[&version=n]  one file of a prototype (viewer, report PDF, PRD);
//                                        with version, from versions/v<n>/
//   GET|POST /__studio/chat              the changes chat with Claude (studio-chat.mjs)
import { studioChat } from "./studio-chat.mjs";
import { briefTitle } from "./brief-title.mjs";
import { briefFields, titleLine } from "./brief-fields.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { trustedRequest, currentVersion, listVersions, versionDir } from "./versions.mjs";

// Manifest, icons and service worker that make the studio installable as an app
const STATIC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../assets/studio");
const STATIC_TYPES = {
  "/studio.webmanifest": "application/manifest+json",
  "/studio-sw.js": "text/javascript",
  "/studio-icon.svg": "image/svg+xml",
  "/studio-icon-192.png": "image/png",
  "/studio-icon-512.png": "image/png",
};

const SINGLE = /prototype-\d{4}-\d{2}-\d{2}-\d{2}-\d{2}\.html$/;

const readJson = (file, fallback) => {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
};

const slugify = (text) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "prototype";

export function studioServer({ workspace }) {
  const home = path.join(workspace, "docs/prototypes");

  /** Every prototype: the folders with a brief, plus the older ones listed in library.json */
  const entries = () => {
    fs.mkdirSync(home, { recursive: true });
    const list = [];
    for (const name of fs.readdirSync(home)) {
      const folder = path.join(home, name);
      const brief = readJson(path.join(folder, "brief.json"), null);
      if (brief) list.push({ ...brief, slug: name, folder, ownFolder: true });
    }
    for (const old of readJson(path.join(home, "library.json"), [])) {
      if (!list.some((entry) => entry.slug === old.slug)) {
        list.push({ ...old, folder: path.resolve(home, old.folder) });
      }
    }
    return list;
  };

  const describe = (entry) => {
    const { folder, ...rest } = entry;
    const versions = listVersions(entry);
    const current = currentVersion(entry);
    if (current) {
      // A versioned prototype: its files are those of the current version
      const dir = versionDir(folder, current.n);
      const files = fs.existsSync(dir) ? fs.readdirSync(dir) : [];
      const root = fs.existsSync(folder) ? fs.readdirSync(folder) : [];
      return {
        ...rest,
        versions,
        current: current.n,
        single: files.includes(current.single) ? current.single : null,
        report: files.includes("general-report.html") ? "general-report.html" : null,
        pdf: files.includes(current.pdf ?? "general-report.pdf") ? (current.pdf ?? "general-report.pdf") : null,
        prdFile: entry.prdFile && root.includes(entry.prdFile) ? entry.prdFile : null,
        updated: current.date ?? entry.created,
      };
    }
    const files = fs.existsSync(folder) ? fs.readdirSync(folder) : [];
    const singles = files.filter((file) => SINGLE.test(file)).sort();
    return {
      ...rest,
      versions: [],
      current: null,
      single: singles.at(-1) ?? null,
      report: files.includes("general-report.html") ? "general-report.html" : null,
      pdf: files.includes("general-report.pdf") ? "general-report.pdf" : null,
      prdFile: entry.prdFile && files.includes(entry.prdFile) ? entry.prdFile : null,
      updated: singles.at(-1)
        ? fs.statSync(path.join(folder, singles.at(-1))).mtime.toISOString()
        : entry.created,
    };
  };

  /** The JSON body of a request (null when it is not JSON) */
  const readBody = (request, limit = 2_000_000) =>
    new Promise((resolve) => {
      let raw = "";
      request.on("data", (chunk) => {
        raw += chunk;
        if (raw.length > limit) request.destroy();
      });
      request.on("end", () => {
        try {
          resolve(JSON.parse(raw));
        } catch {
          resolve(null);
        }
      });
    });

  const send = (response, status, body) => {
    response.statusCode = status;
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.end(JSON.stringify(body));
  };

  return {
    name: "prototype-studio",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const name = (request.url ?? "").split("?")[0];
        const type = STATIC_TYPES[name];
        if (!type) return next();
        response.setHeader("Content-Type", type);
        fs.createReadStream(path.join(STATIC, name.slice(1))).pipe(response);
      });

      server.middlewares.use("/__studio/library", (_request, response) => {
        send(response, 200, entries().map(describe).sort((a, b) => (a.updated < b.updated ? 1 : -1)));
      });

      server.middlewares.use("/__studio/brief", (request, response) => {
        if (request.method !== "POST") return send(response, 405, { error: "POST only" });
        if (!trustedRequest(request.headers)) return send(response, 403, { error: "Only the studio page may do this." });
        let raw = "";
        request.on("data", (chunk) => {
          raw += chunk;
          if (raw.length > 2_000_000) request.destroy();
        });
        request.on("end", () => {
          let data = null;
          try {
            data = JSON.parse(raw);
          } catch {
            // answered below
          }
          if (!data?.brief || typeof data.prd !== "string" || !data.prd.trim()) {
            return send(response, 400, { error: "A PRD is needed." });
          }
          // An empty title falls back to the PRD's first heading, then "Untitled prototype"
          const title = titleLine(briefTitle(data.brief.title, data.prd));
          const fields = briefFields(data.brief);
          if (!fields.ok) return send(response, 400, { error: fields.error });
          const slug = slugify(title);
          if (entries().some((entry) => entry.slug === slug)) {
            return send(response, 409, { error: `A prototype called “${slug}” already exists. Change the title.` });
          }
          const folder = path.join(home, slug);
          fs.mkdirSync(folder, { recursive: true });
          const brief = {
            ...fields.fields,
            title,
            slug,
            prototype: slug,
            prdFile: "prd.md",
            created: new Date().toISOString(),
            status: "brief",
          };
          fs.writeFileSync(path.join(folder, "prd.md"), data.prd);
          fs.writeFileSync(path.join(folder, "brief.json"), `${JSON.stringify(brief, null, 2)}\n`);
          send(response, 201, describe({ ...brief, folder }));
        });
      });

      // Remove: a prototype's own folder goes to the Trash (recoverable); an older prototype listed in
      // library.json only leaves the list, because its folder holds other documents too
      server.middlewares.use("/__studio/remove", (request, response) => {
        if (request.method !== "POST") return send(response, 405, { error: "POST only" });
        if (!trustedRequest(request.headers)) return send(response, 403, { error: "Only the studio page may do this." });
        let raw = "";
        request.on("data", (chunk) => (raw += chunk));
        request.on("end", () => {
          let slug = "";
          try {
            slug = String(JSON.parse(raw).slug ?? "");
          } catch {
            // answered below
          }
          const entry = entries().find((e) => e.slug === slug);
          if (!entry) return send(response, 404, { error: "No such prototype." });
          try {
            if (entry.ownFolder && path.dirname(entry.folder) === home) {
              const trash = path.join(os.homedir(), ".Trash");
              let target = path.join(trash, path.basename(entry.folder));
              if (fs.existsSync(target)) target = `${target} ${new Date().toISOString().replace(/[:.]/g, "-")}`;
              fs.renameSync(entry.folder, target);
            } else {
              const listFile = path.join(home, "library.json");
              const list = readJson(listFile, []).filter((old) => old.slug !== slug);
              fs.writeFileSync(listFile, `${JSON.stringify(list, null, 2)}\n`);
            }
            send(response, 200, { removed: slug });
          } catch (cause) {
            send(response, 500, { error: `Could not remove it: ${cause.message}` });
          }
        });
      });

      // The changes chat: see studio-chat.mjs. A POST (turns, decisions, gate clicks) must come from the studio page
      const chat = studioChat({
        root: server.config.root,
        workspace,
        findEntry: (slug) => entries().find((entry) => entry.slug === slug) ?? null,
      });
      server.middlewares.use("/__studio/chat", (request, response, next) => {
        if (request.method === "POST" && !trustedRequest(request.headers)) {
          return send(response, 403, { error: "Only the studio page may do this." });
        }
        return chat(request, response, next);
      });

      server.middlewares.use("/__studio/file", (request, response) => {
        const url = new URL(request.url ?? "", "http://local");
        const entry = entries().find((e) => e.slug === url.searchParams.get("slug"));
        const name = path.basename(url.searchParams.get("name") ?? "");
        const n = Number(url.searchParams.get("version"));
        const candidates = !entry || !name
          ? []
          : n > 0
            ? [path.join(versionDir(entry.folder, n), name)]
            : [path.join(entry.folder, name), ...(currentVersion(entry) ? [path.join(versionDir(entry.folder, currentVersion(entry).n), name)] : [])];
        const file = candidates.find((candidate) => fs.existsSync(candidate)) ?? "";
        if (!file || !fs.existsSync(file) || !/\.(html|md|txt|json|pdf)$/.test(name)) {
          return send(response, 404, { error: "No such file" });
        }
        const type = name.endsWith(".html")
          ? "text/html; charset=utf-8"
          : name.endsWith(".json")
            ? "application/json; charset=utf-8"
            : name.endsWith(".pdf")
              ? "application/pdf"
              : "text/plain; charset=utf-8";
        response.setHeader("Content-Type", type);
        fs.createReadStream(file).pipe(response);
      });
    },
  };
}

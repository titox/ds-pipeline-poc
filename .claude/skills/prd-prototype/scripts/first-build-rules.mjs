// The pure rules of a first build in the Prototype studio (studio-chat.mjs, mode "first-build"):
// which tool calls Claude may make, how a gate card is answered, and the run's cost cap.
// No I/O here, so the tests run without the Agent SDK or the API.
import fs from "node:fs";
import path from "node:path";
import { gateReply } from "./first-build-prompt.mjs";

export const COST_CAP_USD = 15;
/** The same rate as costLine in src/studio/Chat.tsx */
export const EUR_PER_USD = 0.93;
export const SHOW_GATE = "mcp__studio__show_gate";
export const PROPOSE_BUILD = "mcp__studio__propose_build";
const SCRIPTS = ".claude/skills/prd-prototype/scripts";
const A11Y_URL = /^http:\/\/localhost:8010\/prototype\.html(#[\w-]*)?$/;
const MAX_CHANGE_TEXT = 4000;

/**
 * A path as the file system sees it, for comparing: resolved against base, symlinks followed
 * through its nearest existing ancestor (the rest may not exist yet), NFC, lower case (the macOS
 * file system ignores case, so .ENV.local is .env.local). null for a dangling symlink.
 */
export const canonPath = (file, base = "/") => {
  let head = path.resolve(base, file);
  const tail = [];
  for (;;) {
    try {
      head = fs.realpathSync.native(head);
      break;
    } catch {
      try {
        fs.lstatSync(head);
        return null; // it exists but cannot be resolved: a dangling or looping symlink
      } catch {
        /* missing: go up */
      }
      const parent = path.dirname(head);
      if (parent === head) break;
      tail.unshift(path.basename(head));
      head = parent;
    }
  }
  return path.join(head, ...tail).normalize("NFC").toLowerCase();
};

const inside = (file, roots) => file !== null && roots.some((r) => file === r || file.startsWith(r + path.sep));
/** A .env file (or anything in a .env folder) or the anonymisation terms, in any case */
export const isSecretPath = (file) =>
  file === null ||
  String(file)
    .split(/[\\/]/)
    .some((part) => /^\.env/i.test(part) || part.toLowerCase() === ".anonymise-terms");

/** The canonical roots of a first build */
const places = ({ root, folder, prototypes }) => {
  const r = canonPath(root);
  const proto = canonPath("src/prototype", root);
  const own = canonPath(folder);
  return { root: r, proto, own, prototypes: prototypes ? canonPath(prototypes) : path.dirname(own) };
};

/** Where a first build may write: src/prototype and the prototype's folder, minus the run's own files */
const writable = (file, ctx) => {
  const { proto, own } = places(ctx);
  const full = canonPath(file, ctx.root);
  if (!inside(full, [proto, own]) || isSecretPath(full)) return false;
  if (path.basename(full) === "vite.prototype.config.mjs") return false;
  if (full === path.join(own, "brief.json") || full === path.join(own, "changes", "chat.json")) return false;
  if (inside(full, [path.join(own, "versions"), path.join(proto, "_tools")])) return false;
  return true;
};

/**
 * One shell command split into words, or null when it is not one plain command. Denied anywhere:
 * ; & | ` < > $ \ and control characters (newlines included). Denied outside quotes: glob and
 * grouping characters. A word may not start with ~ or # (home expansion, comment).
 */
const words = (command) => {
  if (/[;&|`<>$\\\u0000-\u0008\u000a-\u001f\u007f]/.test(command)) return null;
  const out = [];
  let word = null;
  let quote = null;
  for (const ch of command) {
    if (quote) {
      if (ch === quote) quote = null;
      else word += ch;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      word ??= "";
    } else if (ch === " " || ch === "\t") {
      if (word !== null) out.push(word);
      word = null;
    } else if (/[*?[\]{}()!]/.test(ch)) return null;
    else word = (word ?? "") + ch;
  }
  if (quote) return null;
  if (word !== null) out.push(word);
  if (out.some((w) => w.startsWith("~") || w.startsWith("#"))) return null;
  return out;
};

/** A version note: 1-300 characters, not starting with "-" (version-finish would read it as an option) */
const noteOk = (v) => v.length > 0 && v.length <= 300 && !v.startsWith("-");

/** Options after the fixed words: each known option once at most, with its value checked */
const options = (rest, spec) => {
  const seen = new Set();
  for (let i = 0; i < rest.length; i++) {
    const name = rest[i];
    const check = spec[name];
    if (!check || seen.has(name)) return false;
    seen.add(name);
    if (check === true) continue; // a flag
    const value = rest[++i];
    if (value === undefined || !check(value)) return false;
  }
  return true;
};

/** The skill script a "node <script> …" command runs (its file name), or null */
const scriptOf = (w, root) => {
  if (w[0] !== "node" || w.length < 3) return null;
  return (
    [`${SCRIPTS}/`, path.join(root, SCRIPTS) + "/"]
      .map((prefix) => (w[1].startsWith(prefix) ? w[1].slice(prefix.length) : null))
      .find((name) => name && /^[\w-]+\.mjs$/.test(name)) ?? null
  );
};

/**
 * Build mode (a changes version): only version-start.mjs <slug> and version-finish.mjs <slug>
 * --note <text> --changes <file in src/prototype or the changes folder>, word by word.
 */
export const allowBuildBash = (command, { root, folder, slug }) => {
  const w = typeof command === "string" ? words(command.trim()) : null;
  if (!w) return false;
  const script = scriptOf(w, root);
  if (script === "version-start.mjs") return w.length === 3 && w[2] === slug;
  if (script !== "version-finish.mjs" || w[2] !== slug) return false;
  const changesFile = (v) => buildWritable(v, { root, folder });
  return options(w.slice(3), { "--note": noteOk, "--changes": changesFile });
};

/** Where a changes build may write: src/prototype and <folder>/changes, never chat.json or a secret */
const buildWritable = (file, { root, folder }) => {
  const full = canonPath(file, root);
  const changes = canonPath(path.join(folder, "changes"));
  return (
    inside(full, [canonPath("src/prototype", root), changes]) && !isSecretPath(full) && full !== path.join(changes, "chat.json")
  );
};

const bashAllowed = (command, ctx) => {
  const w = words(command.trim());
  if (!w || w.length === 0) return false;
  const { root, folder, slug } = ctx;
  const inFolder = (v) => writable(v, ctx) && inside(canonPath(v, root), [canonPath(folder)]);
  const inBuild = (v) => writable(v, ctx);
  const number = (v) => /^\d{2,5}$/.test(v);

  if (w[0] === "npx") return w.join(" ") === "npx tsc --noEmit -p .";
  const script = scriptOf(w, root);
  if (!script) return false;

  if (script === "version-start.mjs") return w.length === 3 && w[2] === slug;
  if (script === "version-finish.mjs")
    return (
      w[2] === slug &&
      options(w.slice(3), {
        "--first": true,
        "--gaps": inBuild,
        "--changes": inBuild,
        "--note": noteOk,
        "--motion": (v) => v === "applied" || v === "skipped",
      })
    );
  if (script === "check-ds-only.mjs")
    return canonPath(w[2], root) === canonPath("src/prototype", root) && options(w.slice(3), { "--out": inFolder });
  if (script === "a11y-check.mjs")
    return (
      A11Y_URL.test(w[2]) &&
      options(w.slice(3), { "--steps": inBuild, "--out": inFolder, "--width": number, "--height": number })
    );
  return false;
};

const READ_TOOLS = ["Read", "Glob", "Grep"];

/**
 * Read, Glob, Grep in every mode: inside the repository or docs/prototypes, never a secret, no
 * absolute or ".." patterns, and no Grep (it shows contents) over the folders holding the secrets.
 */
const readVerdict = (name, input, ctx) => {
  const deny = (message) => ({ allow: false, message });
  const root = path.resolve(ctx.root);
  const { root: rootC, own, prototypes } = places(ctx);
  const outside = "That file is outside the prototype and the design system.";
  const raw = name === "Read" ? input.file_path : (input.path ?? root);
  if (typeof raw !== "string") return deny("Give a file or folder path.");
  const file = canonPath(raw, root);
  if (!inside(file, [rootC, prototypes, own]) || isSecretPath(file)) return deny(outside);
  const pattern = String((name === "Glob" ? input.pattern : input.glob) ?? "");
  if (path.isAbsolute(pattern) || pattern.split(/[\\/]/).includes("..")) return deny("Use a relative pattern without .., and set path instead.");
  if (name === "Grep" && (file === rootC || file === prototypes))
    return deny("Search a folder inside the repository (src/ui, src/prototype) or the prototype's folder, not the whole repository.");
  if (name === "Grep" && /env|anonymise/i.test(pattern)) return deny(outside);
  return { allow: true };
};

/**
 * May Claude make this tool call in the changes chat? mode "message" (read, propose_build) or
 * "build" (also edit src/prototype and <folder>/changes, run version-start/finish for this slug).
 * ctx: { root, folder, slug, prototypes? } (prototypes: the docs/prototypes folder, default the
 * folder's parent). @returns {{ allow: boolean, message?: string }}
 */
export const allowChatTool = (mode, name, input, ctx) => {
  const deny = (message) => ({ allow: false, message });
  input = input && typeof input === "object" ? input : {};
  if (name === PROPOSE_BUILD)
    return mode === "message" ? { allow: true } : deny("Not allowed in the studio chat.");
  if (READ_TOOLS.includes(name)) return readVerdict(name, input, ctx);
  if (mode !== "build")
    return deny("You cannot edit or run anything in this conversation. Use propose_build when the designer asks to build.");
  if (name === "Edit" || name === "Write") {
    if (typeof input.file_path !== "string" || !buildWritable(input.file_path, ctx))
      return deny("Only src/prototype and this prototype's changes folder may be edited (not changes/chat.json or .env files).");
    return { allow: true };
  }
  if (name === "Bash") {
    if (!allowBuildBash(input.command, ctx))
      return deny(
        "Only version-start.mjs and version-finish.mjs for this prototype may be run, as one plain command (no ; | & < > $ \\ or backticks; options --note and --changes only; every path in double quotes, the paths contain spaces).",
      );
    return { allow: true };
  }
  return deny("Not allowed in the studio chat.");
};

/**
 * May Claude make this tool call in a first build? ctx: { root, folder, slug } (absolute paths;
 * the prototypes folder holding .anonymise-terms is the parent of folder).
 * @returns {{ allow: boolean, message?: string }}
 */
export const allowFirstBuild = (name, input, ctx) => {
  const deny = (message) => ({ allow: false, message });
  const root = path.resolve(ctx.root);
  input = input && typeof input === "object" ? input : {};

  if (name === SHOW_GATE) return { allow: true };
  if (READ_TOOLS.includes(name)) return readVerdict(name, input, ctx);
  if (name === "Edit" || name === "Write") {
    if (typeof input.file_path !== "string" || !writable(input.file_path, { root, folder: ctx.folder }))
      return deny(
        "Only src/prototype and this prototype's folder may be edited (not brief.json, changes/chat.json, versions/, _tools/, .env files or vite.prototype.config.mjs).",
      );
    if (!path.isAbsolute(input.file_path)) return deny("Use an absolute path.");
    return { allow: true };
  }
  if (name === "Bash") {
    if (typeof input.command !== "string" || !bashAllowed(input.command, { root, folder: ctx.folder, slug: ctx.slug }))
      return deny(
        `Bash runs only these, as one plain command with no ; | & < > $ or backticks, every path in double quotes (the paths contain spaces): version-start.mjs ${ctx.slug}, version-finish.mjs ${ctx.slug} with --first --gaps --changes --note --motion, check-ds-only.mjs src/prototype [--out <file in the prototype's folder>], a11y-check.mjs "http://localhost:8010/prototype.html#plain" with --steps --out --width --height, and npx tsc --noEmit -p .`,
      );
    return { allow: true };
  }
  return deny("Not allowed in the first build.");
};

const runActive = (chat) => chat?.run?.mode === "first-build" && !chat.run.done;

/** The cap message when the run has reached its cost cap (and marks the run stopped), or null */
export const capRefusal = (chat) => {
  const run = chat?.run;
  if (!run || run.mode !== "first-build" || !(run.costUsd >= COST_CAP_USD)) return null;
  run.stopped = "cap";
  return `Cost limit reached (€${(run.costUsd * EUR_PER_USD).toFixed(2)}). The run stopped.`;
};

/** What a turn cost: its result's total_cost_usd, or the per-turn budget when no result came (aborted, failed) */
export const turnCost = (usd, budget) => (typeof usd === "number" && Number.isFinite(usd) ? usd : budget);

/** Adds a turn's cost to the run; returns the cap message when the run has now reached the cap */
export const addRunCost = (chat, usd) => {
  if (!chat?.run || chat.run.mode !== "first-build") return null;
  chat.run.costUsd = Number(((chat.run.costUsd ?? 0) + (Number(usd) || 0)).toFixed(6));
  return capRefusal(chat);
};

/** Starts a run on a chat; a brief with a version, or a chat that already started, is refused */
export const startRun = (chat, { latest }) => {
  if (latest > 0) return { status: 409, error: "This prototype already has a first version." };
  if (chat.run || chat.messages?.length)
    return { status: 409, error: "This build has already started. A run cannot be resumed." };
  chat.run = { mode: "first-build", gate: 0, costUsd: 0 };
  return { status: 200 };
};

/**
 * After a build ends with version n built (v1 of a first build, or v2, v3… of a changes build):
 * the next changes-chat turn starts a fresh Agent SDK session instead of resuming the build's long
 * one (a resumed first build cost 188k input tokens for one question). The visible messages stay;
 * a note tells the new session what just happened (the system prompt carries the rest).
 */
export const endSessionAfterBuild = (chat, n) => {
  if (!chat || !(n >= 1)) return;
  chat.sessionId = null;
  const line = `v${n} was just built${n === 1 ? " by the first build" : ""}. This is a new conversation: the earlier messages are on the designer's screen only. Read the files named above when you need them.`;
  chat.note = [chat.note, line].filter(Boolean).join("\n");
};

/** Why a typed message is refused during a run (null: it may go ahead) */
export const textRefusal = (chat) => {
  if (!runActive(chat)) return null;
  const cap = capRefusal(chat);
  if (cap) return cap;
  if (chat.messages?.some((m) => m.from === "gate" && m.state === "ask"))
    return "Answer the card first: the build goes on from its buttons.";
  return null;
};

const CHOICES = { approve: "approved", apply: "approved", change: "changed", skip: "skipped" };
const SAID = { approve: "Approved.", apply: "Apply the motion.", skip: "Skip motion." };

/**
 * A click on a gate card. Mutates chat on success (card state, the designer's line, run.gate).
 * @returns {{ status: number, prompt?: string, error?: string }}
 */
export const answerGate = (chat, body) => {
  if (!body || typeof body !== "object" || typeof body.id !== "string" || typeof body.choice !== "string")
    return { status: 400, error: "A card and a choice are needed." };
  if (!runActive(chat)) return { status: 409, error: "No build is running." };
  const card = chat.messages.find((m) => m.from === "gate" && m.id === body.id);
  if (!card) return { status: 404, error: "No such card." };
  if (card.state !== "ask") return { status: 409, error: "That card was already answered." };
  const cap = capRefusal(chat);
  if (cap) return { status: 409, error: cap };
  const fits = card.gate === 4 ? ["apply", "skip", "change"] : ["approve", "change"];
  if (!fits.includes(body.choice)) return { status: 400, error: "That choice does not fit this card." };
  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (body.choice === "change" && !text) return { status: 400, error: "Say what to change." };
  if (text.length > MAX_CHANGE_TEXT) return { status: 400, error: "The change is too long." };

  card.state = CHOICES[body.choice];
  chat.run.gate = card.gate;
  chat.messages.push({ from: "you", text: body.choice === "change" ? `Change: ${text}` : SAID[body.choice], at: new Date().toISOString() });
  const prompt = gateReply({
    gate: card.gate,
    screen: card.screen,
    choice: body.choice === "apply" ? "approve" : body.choice,
    text,
  });
  return { status: 200, prompt };
};

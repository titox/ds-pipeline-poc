import assert from "node:assert/strict";
import { test } from "node:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  addRunCost,
  allowBuildBash,
  allowChatTool,
  allowFirstBuild,
  answerGate,
  capRefusal,
  COST_CAP_USD,
  endSessionAfterBuild,
  isSecretPath,
  startRun,
  textRefusal,
  turnCost,
} from "./first-build-rules.mjs";
import { FIRST_BUILD_RULES, firstBuildCommandList, firstBuildPrompt } from "./first-build-prompt.mjs";

const root = "/r/sds";
const folder = "/r/docs/prototypes/demo";
const ctx = { root, folder, slug: "demo" };
const allow = (name, input) => allowFirstBuild(name, input, ctx);
const bash = (command) => allow("Bash", { command });
const S = ".claude/skills/prd-prototype/scripts";

test("Write: allowed inside src/prototype and the prototype's folder", () => {
  assert.equal(allow("Write", { file_path: `${root}/src/prototype/screens/A.tsx` }).allow, true);
  assert.equal(allow("Edit", { file_path: `${root}/src/prototype/PrototypeApp.tsx` }).allow, true);
  assert.equal(allow("Write", { file_path: `${folder}/prd.md` }).allow, true);
  assert.equal(allow("Write", { file_path: `${folder}/changes/v1-changes.json` }).allow, true);
});

test("Write: denied outside, on run files, secrets and tools", () => {
  for (const file of [
    `${root}/vite.prototype.config.mjs`,
    `${root}/src/prototype/vite.prototype.config.mjs`,
    `${root}/src/ui/x.tsx`,
    `${root}/.env.local`,
    `${root}/prototype.html`,
    `${folder}/brief.json`,
    `${folder}/changes/chat.json`,
    `${folder}/versions/v1/report.json`,
    `${root}/src/prototype/_tools/Review.tsx`,
    `${root}/src/prototype/../ui/x.tsx`,
    `${root}/src/prototype-other/x.tsx`,
    `${folder}/.env`,
    "src/ui/x.tsx",
  ]) {
    const result = allow("Write", { file_path: file });
    assert.equal(result.allow, false, file);
    assert.ok(result.message, file);
  }
  assert.equal(allow("Write", {}).allow, false, "no path");
  assert.equal(allow("Write", { file_path: 42 }).allow, false, "not a string");
});

test("Read tools: inside the repository and the prototypes, never secrets", () => {
  assert.equal(allow("Read", { file_path: `${root}/src/ui/primitives/Button.tsx` }).allow, true);
  assert.equal(allow("Read", { file_path: `${folder}/prd.md` }).allow, true);
  assert.equal(allow("Grep", { pattern: "Button", path: `${root}/src/ui` }).allow, true);
  assert.equal(allow("Read", { file_path: `${root}/.env.local` }).allow, false);
  assert.equal(allow("Read", { file_path: "/etc/passwd" }).allow, false);
  assert.equal(allow("Read", { file_path: "/r/docs/prototypes/.anonymise-terms" }).allow, false);
  assert.equal(allow("Grep", { pattern: "x", glob: ".env*", path: `${root}/src` }).allow, false);
  assert.equal(allow("Grep", { pattern: "sk-ant" }).allow, false, "a search over the whole repository root reaches .env.local");
  assert.equal(allow("Glob", { pattern: "src/ui/**/*.tsx" }).allow, true, "Glob lists names only");
  assert.equal(allow("Grep", { pattern: "x", path: "/r" }).allow, false);
});

test("Tools: show_gate allowed, propose_build and others denied", () => {
  assert.equal(allow("mcp__studio__show_gate", { gate: 1, title: "t", body: "b" }).allow, true);
  assert.equal(allow("mcp__studio__propose_build", {}).allow, false);
  assert.equal(allow("WebFetch", { url: "https://example.com" }).allow, false);
  assert.equal(allow("Task", {}).allow, false);
});

test("Bash: the allow-list, each as one plain command", () => {
  for (const command of [
    `node ${S}/check-ds-only.mjs src/prototype`,
    `node ${S}/check-ds-only.mjs src/prototype --out "${folder}/ds-check.md"`,
    `node ${S}/version-start.mjs demo`,
    `node ${S}/version-finish.mjs demo --first --gaps "${folder}/changes/design-system-gaps.md" --changes "${folder}/changes/v1-changes.json" --note "First build"`,
    `node ${S}/version-finish.mjs demo --first --gaps "${folder}/changes/design-system-gaps.md" --changes "${folder}/changes/v1-changes.json" --note "First build" --motion skipped`,
    `node ${S}/a11y-check.mjs "http://localhost:8010/prototype.html#plain" --steps src/prototype/a11y-steps.json --out "${folder}/accessibility-check.md"`,
    `node ${S}/a11y-check.mjs "http://localhost:8010/prototype.html#plain" --steps src/prototype/a11y-steps.json --out "${folder}/accessibility-check.md" --width 1440 --height 900`,
    `node ${root}/${S}/version-start.mjs demo`,
    "npx tsc --noEmit -p .",
    "  npx tsc --noEmit -p .  ",
  ])
    assert.equal(bash(command).allow, true, command);
});

test("Bash: everything else is denied", () => {
  for (const command of [
    `node ${S}/version-start.mjs other-slug`,
    `node ${S}/version-start.mjs demo extra`,
    `node ${S}/version-finish.mjs other-slug --first`,
    `node ${S}/check-ds-only.mjs src/prototype; rm -rf src`,
    `node ${S}/check-ds-only.mjs src/prototype | cat`,
    `node ${S}/check-ds-only.mjs src/prototype && rm -rf src`,
    `node ${S}/check-ds-only.mjs src/prototype & rm -rf src`,
    `node ${S}/check-ds-only.mjs src/prototype > out.md`,
    `node ${S}/check-ds-only.mjs src/prototype\nrm -rf src`,
    `node ${S}/check-ds-only.mjs $(echo src/prototype)`,
    `node ${S}/check-ds-only.mjs \`echo src/prototype\``,
    `node ${S}/check-ds-only.mjs src/ui`,
    `node ${S}/check-ds-only.mjs src/prototype --out "${folder}/brief.json"`,
    `node ${S}/check-ds-only.mjs src/prototype --out ${root}/.env.local`,
    `node ${S}/check-ds-only.mjs src/prototype --out ~/x.md`,
    `node ${S}/version-finish.mjs demo --first --gaps ${root}/.env.local --changes "${folder}/changes/v1-changes.json" --note x`,
    `node ${S}/version-finish.mjs demo --first --gaps /etc/passwd --note x`,
    `node ${S}/version-finish.mjs demo --note "$ANTHROPIC_API_KEY"`,
    `node ${S}/version-finish.mjs demo --note "\${ANTHROPIC_API_KEY}"`,
    `node ${S}/version-finish.mjs demo --motion maybe`,
    `node ${S}/version-finish.mjs demo --note`,
    `node ${S}/version-finish.mjs demo --unknown x`,
    `node ${S}/version-finish.mjs demo --note "unclosed`,
    `node ${S}/a11y-check.mjs "https://example.com/" --steps src/prototype/a11y-steps.json`,
    `node ${S}/a11y-check.mjs "http://localhost:8010.evil.com/" --steps src/prototype/a11y-steps.json`,
    `node ${S}/a11y-check.mjs "http://localhost:8010/prototype.html#plain" --steps src/prototype/a11y-steps.json --width 1e9x`,
    `node ${S}/a11y-check.mjs "http://localhost:8010/prototype.html#plain" --steps src/prototype/a11y-steps.json --out "${folder}/changes/chat.json"`,
    `node ${S}/a11y-check.mjs "http://localhost:8010/prototype.html#plain" --steps ${root}/.env`,
    `node ${S}/other.mjs demo`,
    `node ../${S}/version-start.mjs demo`,
    `node -e "require('fs')" ${S}/version-start.mjs demo`,
    `FOO=1 node ${S}/version-start.mjs demo`,
    "npx tsc --noEmit -p . --outDir /tmp",
    "npx tsc -p .",
    "npx eslint .",
    "cat .env.local",
    "",
  ]) {
    const result = bash(command);
    assert.equal(result.allow, false, command);
    assert.ok(result.message, command);
  }
  assert.equal(allow("Bash", {}).allow, false, "no command");
});

const gateCard = (over = {}) => ({ from: "gate", id: "g1", gate: 1, title: "Mapping", body: "…", state: "ask", at: "x", ...over });
const runChat = (over = {}) => ({
  sessionId: "s",
  messages: [gateCard()],
  run: { mode: "first-build", gate: 1, costUsd: 0.5 },
  ...over,
});

test("answerGate: approve gives the reply prompt and closes the card", () => {
  const chat = runChat();
  const result = answerGate(chat, { id: "g1", choice: "approve" });
  assert.equal(result.status, 200);
  assert.equal(result.prompt, "Gate 1 approved.");
  assert.equal(chat.messages[0].state, "approved");
  assert.equal(chat.messages.at(-1).from, "you");
});

test("answerGate: a second answer to the same card gives 409", () => {
  const chat = runChat();
  assert.equal(answerGate(chat, { id: "g1", choice: "approve" }).status, 200);
  const again = answerGate(chat, { id: "g1", choice: "approve" });
  assert.equal(again.status, 409);
  assert.equal(again.error, "That card was already answered.");
  assert.equal(again.prompt, undefined);
});

test("answerGate: the run cost cap gives 409 and stops the run", () => {
  const chat = runChat({ run: { mode: "first-build", gate: 1, costUsd: 15 } });
  const result = answerGate(chat, { id: "g1", choice: "approve" });
  assert.equal(result.status, 409);
  assert.match(result.error, /^Cost limit reached \(€13\.95\)\. The run stopped\.$/);
  assert.equal(chat.run.stopped, "cap");
  assert.equal(chat.messages[0].state, "ask", "the card is left as it was");
  assert.equal(COST_CAP_USD, 15);
});

test("answerGate: change needs text; choices follow the gate", () => {
  assert.equal(answerGate(runChat(), { id: "g1", choice: "change" }).status, 400);
  assert.equal(answerGate(runChat(), { id: "g1", choice: "change", text: "   " }).status, 400);
  assert.equal(answerGate(runChat(), { id: "g1", choice: "skip" }).status, 400, "skip only on gate 4");
  assert.equal(answerGate(runChat(), { id: "g1", choice: "apply" }).status, 400, "apply only on gate 4");
  assert.equal(answerGate(runChat(), { id: "g1", choice: "build" }).status, 400);
  const chat = runChat({ messages: [gateCard({ gate: 3, screen: "Pick a slot" })] });
  const change = answerGate(chat, { id: "g1", choice: "change", text: "Bigger title" });
  assert.equal(change.status, 200);
  assert.match(change.prompt, /Change on gate 3, screen Pick a slot: Bigger title/);
  assert.equal(chat.messages[0].state, "changed");
});

test("answerGate: gate 4 apply and skip", () => {
  const apply = runChat({ messages: [gateCard({ gate: 4 })] });
  const a = answerGate(apply, { id: "g1", choice: "apply" });
  assert.equal(a.status, 200);
  assert.equal(a.prompt, "Gate 4 approved.");
  assert.equal(apply.messages[0].state, "approved");
  const skip = runChat({ messages: [gateCard({ gate: 4 })] });
  const s = answerGate(skip, { id: "g1", choice: "skip" });
  assert.equal(s.status, 200);
  assert.match(s.prompt, /--motion skipped/);
  assert.equal(skip.messages[0].state, "skipped");
  assert.equal(answerGate(runChat({ messages: [gateCard({ gate: 4 })] }), { id: "g1", choice: "approve" }).status, 400);
});

test("answerGate: unknown card, no run, bad body", () => {
  assert.equal(answerGate(runChat(), { id: "nope", choice: "approve" }).status, 404);
  assert.equal(answerGate(runChat({ run: undefined }), { id: "g1", choice: "approve" }).status, 409);
  assert.equal(answerGate(runChat(), null).status, 400);
  assert.equal(answerGate(runChat(), { id: "g1", choice: "change", text: "x".repeat(5000) }).status, 400);
});

test("capRefusal, startRun and textRefusal", () => {
  assert.equal(capRefusal({ run: { mode: "first-build", costUsd: 14.99 } }), null);
  assert.match(capRefusal({ run: { mode: "first-build", costUsd: 20 } }), /€18\.60/);
  assert.equal(capRefusal({ messages: [] }), null, "no run, no cap");

  const fresh = { sessionId: null, messages: [] };
  assert.equal(startRun(fresh, { latest: 0 }).status, 200);
  assert.deepEqual(fresh.run, { mode: "first-build", gate: 0, costUsd: 0 });
  assert.equal(startRun({ sessionId: null, messages: [] }, { latest: 1 }).status, 409, "already has v1");
  assert.equal(startRun(runChat(), { latest: 0 }).status, 409, "the chat already started");

  assert.equal(textRefusal({ messages: [] }), null, "no run: the usual chat");
  assert.match(textRefusal(runChat()), /card/, "an open card is answered with its buttons");
  const noCard = runChat({ messages: [gateCard({ state: "approved" })] });
  assert.equal(textRefusal(noCard), null);
  assert.match(textRefusal(runChat({ messages: [], run: { mode: "first-build", costUsd: 15 } })), /Cost limit/);
  assert.equal(textRefusal(runChat({ run: { mode: "first-build", costUsd: 1, done: true } })), null, "after v1 the chat is the changes chat");
});

test("studio-chat.mjs re-exports the pure rules", async () => {
  const mod = await import("./studio-chat.mjs");
  assert.equal(mod.allowFirstBuild, allowFirstBuild);
  assert.equal(mod.answerGate, answerGate);
});

// Fix round 1: the reviewer's probe cases (t5probe.mjs) and the case-insensitive file system

test("probe: every case-variant or escaping path is denied", () => {
  for (const [name, input] of [
    ["Read", { file_path: "/r/sds/.ENV.local" }],
    ["Read", { file_path: "/r/sds/.Env" }],
    ["Read", { file_path: "/r/sds/src/prototype/../../.env.local" }],
    ["Read", { file_path: "/r/docs/prototypes/.Anonymise-terms" }],
    ["Grep", { path: "/r/sds/.ENV.local", pattern: "KEY" }],
    ["Grep", { path: "/r/sds/src", pattern: "x", glob: "../*" }],
    ["Grep", { path: "/R/SDS", pattern: "x" }],
    ["Glob", { pattern: "/**/.env*" }],
    ["Glob", { pattern: "../**/*" }],
    ["Glob", { pattern: "src/../../*", path: "/r/sds" }],
    ["Write", { file_path: "/r/docs/prototypes/demo/Brief.json", content: "" }],
    ["Write", { file_path: "/r/docs/prototypes/demo/changes/CHAT.json", content: "" }],
    ["Write", { file_path: "/r/docs/prototypes/demo/Versions/v1/x", content: "" }],
    ["Write", { file_path: "/r/sds/src/prototype/_TOOLS/x.mjs", content: "" }],
    ["Write", { file_path: "/r/sds/src/prototype/Vite.prototype.config.mjs", content: "" }],
    ["Write", { file_path: "/r/sds/src/prototype/../../.env.local", content: "" }],
    ["Write", { file_path: "/r/sds/src/prototype/.ENV", content: "" }],
    ["Write", { file_path: "src/prototype/a.tsx", content: "" }],
    ["Bash", { command: `node ${S}/version-start.mjs demo\nrm -rf x` }],
    ["Bash", { command: `node ${S}/version-start.mjs demo extra` }],
    ["Bash", { command: `node ${S}/version-finish.mjs demo --note "$ANTHROPIC_API_KEY"` }],
    ["Bash", { command: `node ${S}/a11y-check.mjs http://localhost:8010.evil.com/ --steps src/prototype/s.json` }],
    ["Bash", { command: `node ${S}/check-ds-only.mjs src/prototype --out /r/docs/prototypes/demo/Brief.json` }],
    ["Bash", { command: `node ${S}/version-finish.mjs demo --gaps /r/sds/.ENV.local` }],
    ["Bash", { command: `node --env-file=.env.local ${S}/version-start.mjs demo` }],
    ["Bash", { command: `node ${S}/a11y-check.mjs http://localhost:8010/@fs/r/sds/.ENV.local --steps src/prototype/s.json` }],
    ["Bash", { command: `node ${S}/a11y-check.mjs "http://localhost:8010/other.html#plain" --steps src/prototype/s.json` }],
    ["Bash", { command: `node ${S}/a11y-check.mjs "http://localhost:8010/prototype.html?x=1" --steps src/prototype/s.json` }],
    ["NotebookEdit", { notebook_path: "/r/sds/src/prototype/x.ipynb" }],
    ["mcp__studio__propose_build", {}],
  ])
    assert.equal(allow(name, input).allow, false, `${name} ${JSON.stringify(input)}`);
});

test("probe: the legitimate cases still pass", () => {
  for (const [name, input] of [
    ["Bash", { command: `node ${S}/a11y-check.mjs "http://localhost:8010/prototype.html#plain" --steps src/prototype/s.json` }],
    ["Bash", { command: `node ${S}/a11y-check.mjs "http://localhost:8010/prototype.html" --steps src/prototype/s.json` }],
    ["Bash", { command: `node ${S}/check-ds-only.mjs src/prototype --out /r/docs/prototypes/demo/ds.md` }],
    ["Glob", { pattern: "**/*.tsx", path: "/r/sds/src/ui" }],
    ["Grep", { path: "/r/sds/src", pattern: "x", glob: "*.tsx" }],
  ])
    assert.equal(allow(name, input).allow, true, `${name} ${JSON.stringify(input)}`);
});

test("real folders: symlinks are followed and case is ignored", () => {
  const tmp = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), "fb-rules-")));
  try {
    const r = path.join(tmp, "sds");
    const f = path.join(tmp, "docs/prototypes/demo");
    fs.mkdirSync(path.join(r, "src/prototype"), { recursive: true });
    fs.mkdirSync(path.join(f, "changes"), { recursive: true });
    fs.writeFileSync(path.join(r, ".env.local"), "X=1\n");
    fs.symlinkSync(r, path.join(r, "src/prototype/up"));
    fs.symlinkSync(path.join(r, ".env.local"), path.join(r, "src/prototype/key.txt"));
    const c = { root: r, folder: f, slug: "demo" };
    assert.equal(allowFirstBuild("Write", { file_path: path.join(r, "src/prototype/up/src/ui/x.tsx") }, c).allow, false, "symlinked folder");
    assert.equal(allowFirstBuild("Write", { file_path: path.join(r, "src/prototype/up/new/deeper/x.tsx") }, c).allow, false, "missing tail under a symlink");
    assert.equal(allowFirstBuild("Read", { file_path: path.join(r, "src/prototype/key.txt") }, c).allow, false, "symlinked file to .env.local");
    assert.equal(allowFirstBuild("Write", { file_path: path.join(r, "src/prototype/screens/A.tsx") }, c).allow, true, "new file in a missing folder");
    assert.equal(allowFirstBuild("Write", { file_path: path.join(r, "SRC/Prototype/screens/A.tsx") }, c).allow, true, "case-variant root is the same folder");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("isSecretPath: .env and .anonymise-terms in any case", () => {
  for (const file of ["/r/.env", "/r/.ENV.local", "/r/x/.Env.production", "/r/docs/prototypes/.ANONYMISE-TERMS"]) assert.equal(isSecretPath(file), true, file);
  for (const file of ["/r/env.ts", "/r/src/environment.tsx", "/r/x.env.md"]) assert.equal(isSecretPath(file), false, file);
});

test("allowBuildBash: build mode, this slug, no shell expansion", () => {
  const c = { root, folder, slug: "demo" };
  const ok = [
    `node ${S}/version-start.mjs demo`,
    `node ${S}/version-finish.mjs demo --note "Bigger title on the slot screen" --changes "${folder}/changes/v2-changes.json"`,
  ];
  for (const command of ok) assert.equal(allowBuildBash(command, c), true, command);
  for (const command of [
    `node ${S}/version-finish.mjs demo --note "$ANTHROPIC_API_KEY" --changes "${folder}/changes/v2-changes.json"`,
    `node ${S}/version-finish.mjs demo --note "x\\y" --changes "${folder}/changes/v2-changes.json"`,
    `node ${S}/version-finish.mjs demo --note x --changes ${root}/.ENV.local`,
    `node ${S}/version-finish.mjs demo --note x --changes "${folder}/brief.json"`,
    `node ${S}/version-finish.mjs demo --first --gaps "${folder}/changes/g.md" --note x --changes "${folder}/changes/v2.json"`,
    `node ${S}/version-finish.mjs other --note x --changes "${folder}/changes/v2.json"`,
    `node ${S}/version-start.mjs demo\nrm -rf src`,
    `node ${S}/version-start.mjs demo extra`,
    `node ${S}/check-ds-only.mjs src/prototype`,
    "npx tsc --noEmit -p .",
  ])
    assert.equal(allowBuildBash(command, c), false, command);
});

test("turnCost: a turn without a result counts as the per-turn cap", () => {
  assert.equal(turnCost(0.42, 3), 0.42);
  assert.equal(turnCost(0, 3), 0);
  assert.equal(turnCost(undefined, 3), 3);
  assert.equal(turnCost(null, 3), 3);
  assert.equal(turnCost(Number.NaN, 3), 3);
  const chat = { messages: [], run: { mode: "first-build", gate: 1, costUsd: 12.5 } };
  assert.match(addRunCost(chat, turnCost(undefined, 3)), /Cost limit reached \(€14\.42\)/);
  assert.equal(chat.run.stopped, "cap");
});

// Fix round 2: paths with spaces, hooks for the message and build modes, chat.json in build mode

const spaced = {
  root: "/Users/x/Library/Mobile Documents/com~apple~CloudDocs/poc/sds",
  folder: "/Users/x/Library/Mobile Documents/com~apple~CloudDocs/poc/docs/prototypes/contact-form",
  slug: "contact-form",
};

test("the exact commands the prompt shows pass, for a folder path with spaces", () => {
  const list = firstBuildCommandList({ slug: spaced.slug, folder: spaced.folder });
  assert.ok(list.length >= 5);
  const commands = list.flatMap(({ command, variants = [] }) => [command, ...variants]);
  for (const command of commands) assert.equal(allowFirstBuild("Bash", { command }, spaced).allow, true, command);
  assert.ok(commands.some((c) => c.includes("--motion skipped")));
  assert.ok(commands.some((c) => c.includes("--width")));
  const prompt = firstBuildPrompt({ entry: { slug: spaced.slug, title: "Contact form" }, folder: spaced.folder, root: spaced.root });
  for (const { command } of list) assert.ok(prompt.includes(command), `the first prompt shows: ${command}`);
  assert.match(FIRST_BUILD_RULES, /Paths contain spaces: put every path in double quotes/);
  assert.match(FIRST_BUILD_RULES, /--out "<prototype folder>\/accessibility-check\.md"/);
  assert.match(FIRST_BUILD_RULES, /--gaps "<folder>\/changes\/design-system-gaps\.md" --changes "<folder>\/changes\/v1-changes\.json"/);
});

test("an unquoted path with spaces is denied, and the message says to quote it", () => {
  const command = `node ${S}/version-finish.mjs contact-form --first --gaps ${spaced.folder}/changes/design-system-gaps.md --changes ${spaced.folder}/changes/v1-changes.json --note "First build"`;
  const result = allowFirstBuild("Bash", { command }, spaced);
  assert.equal(result.allow, false);
  assert.match(result.message, /double quotes/);
  assert.match(allowFirstBuild("Bash", { command: "ls" }, spaced).message, /double quotes/);
});

test("allowBuildBash: --changes may not be chat.json in any case", () => {
  const c = { root, folder, slug: "demo" };
  for (const file of ["chat.json", "CHAT.json", "Chat.JSON"])
    assert.equal(allowBuildBash(`node ${S}/version-finish.mjs demo --note x --changes "${folder}/changes/${file}"`, c), false, file);
  assert.equal(allowBuildBash(`node ${S}/version-finish.mjs demo --note x --changes "${folder}/changes/../brief.json"`, c), false);
});

test("allowChatTool: message mode reads only, never secrets", () => {
  const m = (name, input) => allowChatTool("message", name, input, ctx);
  assert.equal(m("Read", { file_path: `${root}/src/ui/primitives/Button.tsx` }).allow, true);
  assert.equal(m("Read", { file_path: `${folder}/versions/v1/report.json` }).allow, true);
  assert.equal(m("Grep", { pattern: "Button", path: `${root}/src/ui` }).allow, true);
  assert.equal(m("Glob", { pattern: "src/ui/**/*.tsx" }).allow, true);
  assert.equal(m("mcp__studio__propose_build", { changes: [] }).allow, true);
  for (const [name, input] of [
    ["Read", { file_path: `${root}/.env.local` }],
    ["Read", { file_path: `${root}/.ENV.local` }],
    ["Read", { file_path: "/r/docs/prototypes/.Anonymise-terms" }],
    ["Read", { file_path: "/etc/passwd" }],
    ["Read", {}],
    ["Grep", { pattern: "sk-ant" }],
    ["Grep", { pattern: "x", path: "/R/SDS" }],
    ["Glob", { pattern: "/**/.env*" }],
    ["Write", { file_path: `${root}/src/prototype/A.tsx` }],
    ["Edit", { file_path: `${root}/src/prototype/A.tsx` }],
    ["Bash", { command: `node ${S}/version-start.mjs demo` }],
    ["mcp__studio__show_gate", {}],
    ["WebFetch", {}],
  ])
    assert.equal(m(name, input).allow, false, `${name} ${JSON.stringify(input)}`);
});

test("allowChatTool: build mode writes src/prototype and the changes folder, runs the two scripts", () => {
  const b = (name, input) => allowChatTool("build", name, input, ctx);
  assert.equal(b("Write", { file_path: `${root}/src/prototype/screens/A.tsx` }).allow, true);
  assert.equal(b("Edit", { file_path: `${folder}/changes/v2-changes.json` }).allow, true);
  assert.equal(b("Bash", { command: `node ${S}/version-start.mjs demo` }).allow, true);
  assert.equal(b("Bash", { command: `node ${S}/version-finish.mjs demo --note "Bigger title" --changes "${folder}/changes/v2-changes.json"` }).allow, true);
  assert.equal(b("Read", { file_path: `${folder}/prd.md` }).allow, true);
  for (const [name, input] of [
    ["Write", { file_path: `${folder}/changes/chat.json` }],
    ["Write", { file_path: `${folder}/changes/CHAT.json` }],
    ["Write", { file_path: `${folder}/brief.json` }],
    ["Write", { file_path: `${folder}/prd.md` }],
    ["Write", { file_path: `${root}/src/prototype/.ENV` }],
    ["Write", { file_path: `${root}/src/ui/x.tsx` }],
    ["Write", { file_path: `${root}/src/prototype/../ui/x.tsx` }],
    ["Read", { file_path: `${root}/.ENV.local` }],
    ["Bash", { command: `node ${S}/version-finish.mjs demo --note "$ANTHROPIC_API_KEY"` }],
    ["Bash", { command: `node ${S}/check-ds-only.mjs src/prototype` }],
    ["mcp__studio__propose_build", {}],
    ["mcp__studio__show_gate", {}],
  ])
    assert.equal(b(name, input).allow, false, `${name} ${JSON.stringify(input)}`);
});

test("a note that looks like an option is denied (version-finish reads --first anywhere)", () => {
  assert.equal(bash(`node ${S}/version-finish.mjs demo --note "--first"`).allow, false);
  assert.equal(allowBuildBash(`node ${S}/version-finish.mjs demo --note "--gaps" --changes "${folder}/changes/v2.json"`, ctx), false);
});

// Rehearsal fix 1: after a build the changes chat starts a fresh session

test("endSessionAfterBuild: clears the session, keeps the messages, leaves a note", () => {
  const chat = { sessionId: "s-first-build", messages: [{ from: "you", text: "Hi" }], run: { mode: "first-build", done: true } };
  endSessionAfterBuild(chat, 1);
  assert.equal(chat.sessionId, null);
  assert.equal(chat.messages.length, 1, "the visible messages stay");
  assert.match(chat.note, /v1 was just built by the first build/);
  const later = { sessionId: "s-v2", messages: [], note: "Earlier note." };
  endSessionAfterBuild(later, 2);
  assert.equal(later.sessionId, null);
  assert.match(later.note, /^Earlier note\.\nv2 was just built\./);
  const failed = { sessionId: "keep", messages: [] };
  endSessionAfterBuild(failed, 0);
  assert.equal(failed.sessionId, "keep", "nothing built: the session stays");
});

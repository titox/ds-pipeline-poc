// The studio's changes chat: Claude through the Agent SDK, run by the local studio server.
// Spec: docs/superpowers/specs/2026-12-02-studio-chat-design.md.
//
// Three kinds of turn:
// - A message turn (read-only): Claude may read the prototype, its PRD, versions and the design
//   system, answer, and show a change table with the propose_build tool. It cannot edit or run.
// - A build turn, started only by the designer's Build button on that table: Claude may edit
//   src/prototype and the prototype's changes folder, and run exactly two scripts
//   (version-start.mjs and version-finish.mjs) for this prototype. Nothing else.
// - A first-build turn, for a brief without versions (Prototype studio, Build): Claude builds v1
//   through the four gates, stopping at each with the show_gate tool until the designer clicks.
//   It may edit src/prototype and the prototype's folder (not brief.json or changes/chat.json)
//   and run a short allow-list of commands. The rules are in first-build-rules.mjs (tested).
//   Run state in chat.json: run { mode: "first-build", gate, costUsd, stopped?: "cap", done? };
//   $3 per turn, $15 per run.
//
//   GET  /__studio/chat?slug=…   { messages, hasKey, busy, run }
//   POST /__studio/chat          { slug, model, shown, latest, text, quote? }       a message
//                                { slug, model, shown, latest, decide: { id, build } } a button
//                                { slug, model, firstBuild: true }                  starts a first build
//                                { slug, model, gate: { id, choice, text? } }       a gate card click
//                                { slug, markFixed: n }   marks version n's comments fixed (JSON answer)
//   All but markFixed answer with an NDJSON stream:
//     { type: "text", delta } | { type: "tool", label } | { type: "proposal", message }
//     | { type: "gate", message } | { type: "built", n } | { type: "done", text, cost, run? }
//     | { type: "error", message }
//
// The API key is read from <design system>/.env.local (ANTHROPIC_API_KEY), which the designer
// fills in. It stays in this process and the Agent SDK's child process; it is never sent to the
// browser, never written to the chat file and never logged.
import fs from "node:fs";
import path from "node:path";
import { createSdkMcpServer, query, tool } from "@anthropic-ai/claude-agent-sdk";
import { z } from "zod";
import { FIRST_BUILD_RULES, firstBuildPrompt } from "./first-build-prompt.mjs";
import {
  addRunCost,
  allowChatTool,
  allowFirstBuild,
  answerGate,
  endSessionAfterBuild,
  SHOW_GATE,
  startRun,
  textRefusal,
  turnCost,
} from "./first-build-rules.mjs";

export { allowFirstBuild, answerGate };

export const MODELS = {
  sonnet: { id: "claude-sonnet-5-5", label: "Sonnet 5.5" },
  opus: { id: "claude-opus-5-5", label: "Opus 5.5" },
  fable: { id: "claude-fable-5-2", label: "Fable 5.2" },
};

const READ_TOOLS = ["Read", "Glob", "Grep"];
const BUILD_TOOLS = [...READ_TOOLS, "Edit", "Write", "Bash"];
const PROPOSE = "mcp__studio__propose_build";
const FIRST_BUILD_TURN_USD = 3;

/** The key from .env.local, or null. Read on every request, so adding it needs no restart. */
const apiKey = (root) => {
  try {
    const line = fs
      .readFileSync(path.join(root, ".env.local"), "utf8")
      .split("\n")
      .find((l) => l.startsWith("ANTHROPIC_API_KEY="));
    const value = line?.slice("ANTHROPIC_API_KEY=".length).trim().replace(/^["']|["']$/g, "");
    return value ? value : null;
  } catch {
    return null;
  }
};


const chatFile = (folder) => path.join(folder, "changes", "chat.json");
const readChatFile = (folder) => {
  try {
    return JSON.parse(fs.readFileSync(chatFile(folder), "utf8"));
  } catch {
    return { sessionId: null, messages: [] };
  }
};
/** The chat, with any changes left in the old pending list (changes/pending.json) moved into it once */
const readChat = (folder) => {
  const chat = readChatFile(folder);
  const pendingFile = path.join(folder, "changes", "pending.json");
  if (!fs.existsSync(pendingFile)) return chat;
  let items = [];
  try {
    items = JSON.parse(fs.readFileSync(pendingFile, "utf8")).items ?? [];
  } catch {
    return chat;
  }
  for (const item of items) {
    const at = item.added ?? new Date().toISOString();
    if (item.kind === "comment" && item.commentId)
      chat.messages.push({
        from: "you",
        text: "Fix this comment. (Saved before the chat existed.)",
        quote: { id: item.commentId, author: item.author ?? "Reviewer", body: item.text, ...(item.screen ? { screen: item.screen } : {}) },
        at,
      });
    else if (item.text) chat.messages.push({ from: "you", text: `${item.text} (Saved before the chat existed.)`, at });
  }
  if (items.length)
    chat.note = [chat.note, `${items.length} change${items.length === 1 ? " was" : "s were"} saved in the old Changes list before the chat existed; they are the designer's earliest messages above. Consider them with the next request.`, ...items.map((item) => `- ${item.kind === "comment" ? `comment ${item.commentId} by ${item.author ?? "a reviewer"}${item.screen ? ` on "${item.screen}"` : ""}` : "change"}: ${item.text}`)].filter(Boolean).join("\n");
  writeChat(folder, chat);
  fs.rmSync(pendingFile);
  return chat;
};
const writeChat = (folder, chat) => {
  fs.mkdirSync(path.dirname(chatFile(folder)), { recursive: true });
  fs.writeFileSync(chatFile(folder), JSON.stringify(chat, null, 2) + "\n");
};

const latestN = (entry) => (entry.versions ?? []).reduce((max, v) => Math.max(max, v.n), 0);

/** A short line for the chat while Claude works */
const toolLabel = (name, input, slug) => {
  const file = input?.file_path ?? input?.path ?? "";
  const short = typeof file === "string" && file ? path.basename(file) : "";
  if (name === "Read") return `Reading ${short}`;
  if (name === "Glob") return `Looking for ${input?.pattern ?? "files"}`;
  if (name === "Grep") return `Searching for “${input?.pattern ?? ""}”`;
  if (name === "Edit") return `Editing ${short}`;
  if (name === "Write") return `Writing ${short}`;
  if (name === "Bash" && /version-start/.test(input?.command ?? "")) return `Making ${slug} the live prototype`;
  if (name === "Bash" && /version-finish/.test(input?.command ?? ""))
    return "Running the checks and building the version (about 2 minutes)";
  if (name === "Bash" && /check-ds-only/.test(input?.command ?? "")) return "Checking it uses only the design system";
  if (name === "Bash" && /a11y-check/.test(input?.command ?? "")) return "Running the accessibility check";
  if (name === "Bash" && /npx tsc/.test(input?.command ?? "")) return "Checking the types";
  if (name === SHOW_GATE) return "Preparing the card";
  return name;
};

const context = ({ entry, folder, shown, latest, root }) => {
  const versionDir = shown ? path.join(folder, "versions", `v${shown}`) : folder;
  return `You are the changes assistant of the Prototype studio, talking with the designer who owns the prototype "${entry.title}" (slug ${entry.slug}).

Where things are:
- The PRD: ${entry.prdFile ? path.join(folder, entry.prdFile) : "the .md file in " + folder}
- The version on show: v${shown ?? "?"}; the latest version: v${latest ?? "?"}. Source copy of the version on show: ${path.join(versionDir, "source")}; its report, checks and changes.json: ${versionDir}
- The design system: ${path.join(root, "src")} (components in src/ui, tokens in src/theme.css). Prototypes use only the design system; nothing is invented.
- The prototype workflow: ${path.join(root, ".claude/skills/prd-prototype/SKILL.md")}, sections "Changes and versions" and "Anonymise first".

How you write: British English, short sentences, plain words, no emojis, no em dashes. Name no client, company, product or person; the prototypes are anonymised. Keep replies short: a few sentences, or a short list.`;
};

const MESSAGE_RULES = `
What you do in this conversation:
- Answer the designer's questions about the prototype, the PRD and the design system, reading the files above.
- When the designer asks for a change, or sends a comment with "Fix this comment", restate it as one concrete change, say which screen and design system part it touches, and say plainly whether the PRD asks for it, does not mention it, or goes against it (quote the PRD line). A change that needs a part the design system lacks is a gap: say so.
- Keep track of the changes agreed so far. When the designer asks to build, apply, or go ahead, call the tool propose_build once with every agreed change (for a change that comes from a comment sent with Fix, set kind "comment" and commentId to that comment's id), then end your turn with one short sentence. Never claim that something is built: building starts only when the designer presses the Build button under the table.
- You cannot edit files or run commands in this conversation.`;

const buildPrompt = ({ entry, folder, proposal, root }) => {
  const latest = latestN(entry);
  const prev = path.join(folder, "versions", `v${latest}`);
  const changesFile = path.join(folder, "changes", `v${proposal.next}-changes.json`);
  return `The designer pressed Build v${proposal.next}. Build exactly these approved changes, nothing else:
${JSON.stringify(proposal.changes, null, 2)}

Steps:
1. Run: node .claude/skills/prd-prototype/scripts/version-start.mjs ${entry.slug}
2. Make the changes in ${path.join(root, "src/prototype")}, using only design system components and tokens. Read the files before editing. Edit nothing outside src/prototype except the changes file in step 4.
3. Update ${path.join(root, "src/prototype/report.json")}: set "date" to today; in "sections", replace or add "Changes in this version" (intro "Version ${proposal.next}, <date>.", table head ["#", "Change", "Screen", "Result"]) and "Departures from the PRD" (table head ["Change", "What the PRD says", "Why", "Agreed by, date"]): keep every earlier departure from ${path.join(prev, "report.json")} and add those of this version (every change that is not in the PRD or goes against it, agreed by "Designer", date today). If a label used by ${path.join(root, "src/prototype/a11y-steps.json")} changed, update that file too.
4. Write ${changesFile} as JSON: {"items": [{"id", "kind": "comment" or "prompt", "commentId" (comments only), "outcome": "done", "what": "<what you changed, which files>"}], "departures": [this version's departures, same fields as in step 3: "change", "prd", "why", "agreedBy", "date"]}.
5. Run: node .claude/skills/prd-prototype/scripts/version-finish.mjs ${entry.slug} --note "<one anonymised line saying what v${proposal.next} changes>" --changes "${changesFile}"
   It takes about two minutes. If it fails on the anonymisation scan or the design system check, fix the prototype and run it again, at most three times.
6. Reply in three to five short lines: what changed, the check results (accessibility per width), and anything you could not do.`;
};

export function studioChat({ root, workspace, findEntry }) {
  let busy = false;

  const send = (response, status, body) => {
    response.statusCode = status;
    response.setHeader("Content-Type", "application/json; charset=utf-8");
    response.end(JSON.stringify(body));
  };

  const readBody = (request) =>
    new Promise((resolve) => {
      let raw = "";
      request.on("data", (chunk) => {
        raw += chunk;
        if (raw.length > 200_000) request.destroy();
      });
      request.on("end", () => {
        try {
          resolve(JSON.parse(raw));
        } catch {
          resolve(null);
        }
      });
    });

  /** One turn of Claude, streamed to the browser */
  const runTurn = async ({ response, emit, entry, chat, prompt, model, mode, shown, latest, key, proposal }) => {
    const folder = entry.folder;
    // The tool rules of each mode (first-build-rules.mjs, tested), used by canUseTool and the PreToolUse hook
    const ruleContext = { root, folder, slug: entry.slug, prototypes: path.join(workspace, "docs/prototypes") };
    const verdictFor = (name, input) =>
      mode === "first-build" ? allowFirstBuild(name, input, ruleContext) : allowChatTool(mode, name, input, ruleContext);
    const abort = new AbortController();
    response.on("close", () => abort.abort());

    const env = { ...process.env, ANTHROPIC_API_KEY: key, CLAUDE_AGENT_SDK_CLIENT_APP: "prototype-studio/0.3" };
    for (const name of Object.keys(env)) {
      if (name === "ANTHROPIC_AUTH_TOKEN" || name.startsWith("CLAUDE_CODE_") || name === "CLAUDECODE") delete env[name];
    }

    // The change table: Claude hands it over as data, the chat shows it with the two buttons
    const proposeTool = tool(
      "propose_build",
      "Show the designer the change table for the next version, with Build and Not yet buttons. Call it once, with every agreed change, when the designer asks to build.",
      {
        changes: z
          .array(
            z.object({
              change: z.string().describe("One concrete change, in plain words"),
              screen: z.string().describe("The screen it touches"),
              part: z.string().describe("The design system part it uses or changes"),
              prd: z.enum(["in the PRD", "not in the PRD", "against the PRD"]),
              prdQuote: z.string().describe("The PRD line it relies on or departs from, or an empty string"),
              kind: z.enum(["comment", "prompt"]),
              commentId: z.string().optional().describe("The comment id, for a comment sent with Fix"),
            }),
          )
          .min(1),
      },
      async ({ changes }) => {
        const message = {
          from: "proposal",
          id: `p${Date.now().toString(36)}`,
          next: latestN(entry) + 1,
          changes,
          state: "ask",
          at: new Date().toISOString(),
        };
        chat.messages.push(message);
        writeChat(folder, chat);
        emit({ type: "proposal", message });
        return {
          content: [
            {
              type: "text",
              text: "The table is on the designer's screen with Build and Not yet buttons. Do not build. End your turn with one short sentence.",
            },
          ],
        };
      },
    );

    // A gate card of the first build: Claude shows it and ends its turn; the designer's click starts the next turn
    let gateShown = false;
    const gateTool = tool(
      "show_gate",
      "Show the designer the card of a gate (1 mapping, 2 model screen, 3 one screen, 4 motion) with its buttons, then end your turn. Once per turn.",
      {
        gate: z.number().int().min(1).max(4).describe("1, 2, 3 or 4"),
        screen: z.string().max(200).optional().describe("For gates 2 and 3: the data-screen value of the screen's root; the live frame opens at it"),
        title: z.string().min(1).max(200),
        body: z.string().min(1).max(30_000).describe("Markdown; tables allowed"),
      },
      async ({ gate, screen, title, body }) => {
        if (gateShown)
          return { content: [{ type: "text", text: "A card is already on the designer's screen. End your turn now." }] };
        gateShown = true;
        const message = {
          from: "gate",
          id: `g${Date.now().toString(36)}`,
          gate,
          ...(screen ? { screen } : {}),
          title,
          body,
          state: "ask",
          at: new Date().toISOString(),
        };
        chat.messages.push(message);
        if (chat.run) chat.run.gate = gate;
        writeChat(folder, chat);
        emit({ type: "gate", message });
        return { content: [{ type: "text", text: "The card is on the designer's screen. End your turn now." }] };
      },
    );
    const firstBuild = mode === "first-build";
    const studio = createSdkMcpServer({ name: "studio", tools: [firstBuild ? gateTool : proposeTool] });

    let answer = "";
    let cost = null;
    try {
      const run = query({
        prompt,
        options: {
          model: model.id,
          cwd: root,
          tools: mode === "message" ? READ_TOOLS : BUILD_TOOLS,
          mcpServers: mode === "build" ? {} : { studio },
          settingSources: [], // no user or project settings, hooks or plugins: the chat is self-contained
          permissionMode: "default",
          // The rules also run as a PreToolUse hook, in every mode: a hook runs on every call, also on
          // the calls the default mode allows without asking (and so without canUseTool), such as reads.
          hooks: {
            PreToolUse: [
              {
                onFailure: "block",
                hooks: [
                  async (hookInput) => {
                    const verdict = verdictFor(hookInput.tool_name, hookInput.tool_input);
                    if (!verdict.allow)
                      return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: verdict.message } };
                    if (!firstBuild || hookInput.tool_name !== "Bash") return {};
                    // First build: an allowed command runs in the foreground with a long timeout; it was checked just above
                    const updatedInput = { ...hookInput.tool_input, timeout: 600_000, run_in_background: false };
                    emit({ type: "tool", label: toolLabel("Bash", updatedInput, entry.slug) });
                    return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow", updatedInput } };
                  },
                ],
              },
            ],
          },
          canUseTool: async (name, input) => {
            const verdict = verdictFor(name, input);
            if (!verdict.allow) return { behavior: "deny", message: verdict.message };
            if (name === PROPOSE) emit({ type: "tool", label: "Preparing the change table" });
            else if (name === "Bash") input = { ...input, timeout: 600_000, ...(firstBuild ? { run_in_background: false } : {}) };
            if (name !== PROPOSE && !(firstBuild && name === "Bash")) emit({ type: "tool", label: toolLabel(name, input, entry.slug) }); // first-build Bash: the hook says it
            return { behavior: "allow", updatedInput: input };
          },
          systemPrompt: {
            type: "preset",
            preset: "claude_code",
            append:
              context({ entry, folder, shown, latest, root }) +
              (mode === "message" ? MESSAGE_RULES : firstBuild ? FIRST_BUILD_RULES : ""),
          },
          resume: chat.sessionId ?? undefined,
          includePartialMessages: true,
          maxTurns: mode === "message" ? 25 : 80,
          maxBudgetUsd: firstBuild ? FIRST_BUILD_TURN_USD : mode === "build" ? 5 : 2,
          env,
          abortController: abort,
        },
      });

      for await (const message of run) {
        if (message.type === "system" && message.subtype === "init") chat.sessionId = message.session_id;
        if (
          message.type === "stream_event" &&
          message.parent_tool_use_id === null &&
          message.event.type === "content_block_delta" &&
          message.event.delta.type === "text_delta"
        ) {
          answer += message.event.delta.text;
          emit({ type: "text", delta: message.event.delta.text });
        }
        if (message.type === "stream_event" && message.event.type === "message_start" && answer && !answer.endsWith("\n\n")) {
          // a new assistant message after tool use: keep the replies apart
          answer += "\n\n";
          emit({ type: "text", delta: "\n\n" });
        }
        if (message.type === "result") {
          if (message.subtype === "success" && !answer.trim()) answer = message.result;
          cost = {
            usd: message.total_cost_usd,
            model: model.label,
            inTokens:
              (message.usage?.input_tokens ?? 0) +
              (message.usage?.cache_read_input_tokens ?? 0) +
              (message.usage?.cache_creation_input_tokens ?? 0),
            outTokens: message.usage?.output_tokens ?? 0,
          };
          if (message.subtype !== "success") emit({ type: "error", message: `Claude stopped: ${message.subtype}.` });
        }
      }
    } catch (error) {
      const text = String(error instanceof Error ? error.message : error).replace(/sk-ant-[\w-]+/g, "[key]");
      emit({ type: "error", message: text });
    }

    let capped = null;
    let builtFirst = false;
    if (firstBuild) {
      // A turn with no result (aborted, failed) counts as its whole budget: its real cost is not known
      capped = addRunCost(chat, turnCost(cost?.usd, FIRST_BUILD_TURN_USD));
      builtFirst = latestN(findEntry(entry.slug) ?? entry) >= 1;
      if (builtFirst) {
        chat.run.done = true;
        endSessionAfterBuild(chat, 1); // the changes chat starts a fresh session, not the build's
        emit({ type: "built", n: 1 });
      }
    }
    if (mode === "build" && proposal) {
      const built = latestN(findEntry(entry.slug) ?? entry) >= proposal.next;
      const stored = chat.messages.find((m) => m.id === proposal.id);
      if (stored) stored.state = built ? "built" : "failed";
      if (built) {
        endSessionAfterBuild(chat, proposal.next); // the next message starts a fresh session
        emit({ type: "built", n: proposal.next });
      }
    }
    chat.messages.push({
      from: "claude",
      text: answer.trim(),
      cost,
      ...(mode === "build" && proposal ? { built: latestN(findEntry(entry.slug) ?? entry) >= proposal.next ? proposal.next : null } : {}),
      ...(builtFirst ? { built: 1 } : {}),
      at: new Date().toISOString(),
    });
    if (capped && !builtFirst) {
      chat.messages.push({ from: "claude", text: capped, at: new Date().toISOString() });
      emit({ type: "error", message: capped });
    }
    writeChat(folder, chat);
    emit({ type: "done", text: answer.trim(), cost, ...(chat.run ? { run: chat.run } : {}) });
  };

  /**
   * The "Mark fixed" button: the comments sent with Fix that version n built become resolved, with
   * fixed_in = "v<n>". Written with the prototype's own public key (it may set only these two
   * columns), read from that version's review.config.ts. No Claude involved.
   */
  const markFixed = async (response, entry, n) => {
    const chat = readChat(entry.folder);
    const proposal = chat.messages.find((m) => m.from === "proposal" && m.next === n && m.state === "built");
    const ids = [...new Set((proposal?.changes ?? []).map((c) => c.commentId).filter(Boolean))];
    if (!proposal || ids.length === 0) return send(response, 400, { error: `v${n} fixed no comments.` });
    if (proposal.marked) return send(response, 200, { messages: chat.messages });
    let config;
    try {
      config = fs.readFileSync(path.join(entry.folder, "versions", `v${n}`, "source/prototype/review.config.ts"), "utf8");
    } catch {
      return send(response, 500, { error: `v${n} has no review settings.` });
    }
    const supabaseUrl = config.match(/supabaseUrl:\s*"([^"]+)"/)?.[1];
    const supabaseKey = config.match(/supabaseKey:\s*"([^"]+)"/)?.[1];
    if (!supabaseUrl || !supabaseKey) return send(response, 500, { error: "No comment service is set for this prototype." });
    const safe = ids.filter((id) => /^[\w-]+$/.test(id));
    const answer = await fetch(
      `${supabaseUrl}/rest/v1/prototype_comments?id=in.(${safe.join(",")})&prototype=eq.${encodeURIComponent(entry.prototype ?? entry.slug)}`,
      {
        method: "PATCH",
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify({ resolved: true, fixed_in: `v${n}` }),
      },
    ).catch((error) => ({ ok: false, status: 0, text: async () => String(error) }));
    if (!answer.ok) return send(response, 502, { error: `The comment service answered ${answer.status}: ${(await answer.text()).slice(0, 200)}` });
    const rows = await answer.json();
    proposal.marked = rows.length;
    chat.messages.push({
      from: "claude",
      text:
        rows.length === 0
          ? "No comment was changed: the comments were not found. They may have been deleted."
          : `Marked ${rows.length} comment${rows.length === 1 ? "" : "s"} as fixed in v${n}. ${rows.length === 1 ? "It now shows" : "They now show"} "Fixed in v${n}" and ${rows.length === 1 ? "is" : "are"} resolved.`,
      at: new Date().toISOString(),
    });
    writeChat(entry.folder, chat);
    return send(response, 200, { messages: chat.messages });
  };

  return async (request, response) => {
    const url = new URL(request.url ?? "/", "http://studio");

    if (request.method === "GET") {
      const entry = findEntry(url.searchParams.get("slug"));
      if (!entry) return send(response, 404, { error: "No such prototype." });
      const chat = readChat(entry.folder);
      return send(response, 200, { messages: chat.messages, hasKey: Boolean(apiKey(root)), busy, run: chat.run ?? null });
    }
    if (request.method !== "POST") return send(response, 405, { error: "GET or POST only." });

    const body = await readBody(request);
    const entry = findEntry(body?.slug);
    if (entry && body?.markFixed) return markFixed(response, entry, Number(body.markFixed));
    const model = typeof body?.model === "string" && Object.hasOwn(MODELS, body.model) ? MODELS[body.model] : MODELS.sonnet;
    const text = typeof body?.text === "string" ? body.text.trim() : "";
    const decide = body?.decide && typeof body.decide === "object" ? body.decide : null;
    const gate = body?.gate && typeof body.gate === "object" ? body.gate : null;
    const start = body?.firstBuild === true;
    if (!entry || (!text && !decide && !gate && !start))
      return send(response, 400, { error: "A prototype and a message are needed." });
    const key = apiKey(root);
    if (!key)
      return send(response, 412, {
        error: "No API key yet. Add ANTHROPIC_API_KEY to .env.local in the design system folder.",
      });
    if (busy) return send(response, 409, { error: "Claude is still working on another message." });

    const chat = readChat(entry.folder);
    let proposal = null;
    let mode = "message";
    let prompt = null;
    if (start) {
      const started = startRun(chat, { latest: latestN(entry) });
      if (started.status !== 200) return send(response, started.status, { error: started.error });
      mode = "first-build";
      prompt = firstBuildPrompt({ entry, folder: entry.folder, root });
    } else if (gate) {
      const answered = answerGate(chat, gate);
      if (answered.status !== 200) {
        if (chat.run?.stopped) writeChat(entry.folder, chat);
        return send(response, answered.status, { error: answered.error });
      }
      mode = "first-build";
      prompt = answered.prompt;
    } else if (decide) {
      proposal = chat.messages.find((m) => m.from === "proposal" && m.id === decide.id);
      if (!proposal || proposal.state !== "ask") return send(response, 409, { error: "That table was already answered." });
      if (proposal.next !== latestN(entry) + 1)
        return send(response, 409, { error: `v${proposal.next - 1} is no longer the latest version. Ask for a new table.` });
      if (!decide.build) {
        proposal.state = "declined";
        chat.messages.push({ from: "you", text: "Not yet.", at: new Date().toISOString() });
        chat.note = `The designer pressed "Not yet" on the v${proposal.next} table. Nothing was built.`;
        writeChat(entry.folder, chat);
        return send(response, 200, { messages: chat.messages });
      }
      proposal.state = "building";
      chat.messages.push({ from: "you", text: `Build v${proposal.next}.`, at: new Date().toISOString() });
    } else {
      const refused = textRefusal(chat);
      if (refused) {
        if (chat.run?.stopped) writeChat(entry.folder, chat);
        return send(response, 409, { error: refused });
      }
      if (chat.run?.mode === "first-build" && !chat.run.done) mode = "first-build";
      const quote = body.quote && typeof body.quote === "object" ? body.quote : null;
      chat.messages.push({ from: "you", text, ...(quote ? { quote } : {}), at: new Date().toISOString() });
    }
    writeChat(entry.folder, chat);

    busy = true;
    response.statusCode = 200;
    response.setHeader("Content-Type", "application/x-ndjson; charset=utf-8");
    response.setHeader("Cache-Control", "no-store");
    const emit = (event) => {
      if (!response.writableEnded) response.write(JSON.stringify(event) + "\n");
    };

    try {
      if (prompt) {
        // first build: the start prompt or the reply to a gate card
      } else if (proposal) prompt = buildPrompt({ entry, folder: entry.folder, proposal, root });
      else {
        const quote = body.quote && typeof body.quote === "object" ? body.quote : null;
        prompt = quote
          ? `${text}\n\nThe comment (id ${quote.id}), by ${quote.author}${quote.screen ? ` on the screen "${quote.screen}"` : ""}:\n"${quote.body}"`
          : text;
        if (chat.note) {
          prompt = `(${chat.note})\n\n${prompt}`;
          delete chat.note;
        }
      }
      await runTurn({
        response,
        emit,
        entry,
        chat,
        prompt,
        model,
        mode: proposal ? "build" : mode,
        shown: body.shown ?? null,
        latest: body.latest ?? null,
        key,
        proposal,
      });
    } finally {
      busy = false;
      response.end();
    }
  };
}

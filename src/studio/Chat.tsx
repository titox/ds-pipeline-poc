import { FormEvent, useCallback, useEffect, useRef, useState } from "react";

// The changes chat with Claude (spec docs/superpowers/specs/2026-12-02-studio-chat-design.md).
// Claude reads and answers; when asked to build it shows a change table, and only the Build button
// under it starts a build. The studio server runs Claude (studio-chat.mjs); the key never reaches here.

export type ChatComment = {
  id: string;
  author: string;
  body: string;
  screen?: string;
};

type Model = "sonnet" | "opus" | "fable";
const MODELS: Record<Model, string> = { sonnet: "Sonnet 5.5", opus: "Opus 5.5", fable: "Fable 5.2" };
const MODEL_KEY = "st-chat-model";

type Cost = { usd: number; model: string; inTokens: number; outTokens: number } | null;
type ProposedChange = {
  change: string;
  screen: string;
  part: string;
  prd: "in the PRD" | "not in the PRD" | "against the PRD";
  prdQuote: string;
  kind: "comment" | "prompt";
  commentId?: string;
};
type Message = {
  from: "you" | "claude" | "proposal" | "gate";
  text?: string;
  quote?: ChatComment;
  cost?: Cost;
  steps?: string[];
  error?: string;
  built?: number | null;
  // proposals
  id?: string;
  next?: number;
  changes?: ProposedChange[];
  state?: "ask" | "building" | "built" | "failed" | "declined" | "approved" | "changed" | "skipped";
  marked?: number;
  // gate cards of a first build
  gate?: number;
  screen?: string;
  title?: string;
  body?: string;
};
type Run = { mode: string; gate: number; costUsd: number; stopped?: string; done?: boolean } | null;
type GateChoice = { id: string; choice: "approve" | "change" | "apply" | "skip"; text?: string };
const eur = (usd: number) => `€${(usd * 0.93).toFixed(2)}`;

const savedModel = (): Model => {
  try {
    const saved = localStorage.getItem(MODEL_KEY);
    return saved !== null && Object.prototype.hasOwnProperty.call(MODELS, saved) ? (saved as Model) : "sonnet";
  } catch {
    return "sonnet";
  }
};

const costLine = (cost: Cost) => {
  if (!cost) return "";
  const k = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : String(n));
  return `${cost.model} · ${k(cost.inTokens)} tokens in, ${k(cost.outTokens)} out · about €${(cost.usd * 0.93).toFixed(2)}`;
};

/** Claude's reply as paragraphs and simple lists; no HTML from the reply is ever rendered */
function Reply({ text }: { text: string }) {
  const blocks = text.trim().split(/\n{2,}/);
  return (
    <>
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        const cells = (line: string) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
        const rows =
          lines.length >= 2 && lines.every((line) => line.trim().startsWith("|"))
            ? lines.filter((line) => !/^\s*\|?[\s:|-]*-[\s:|-]*\|?\s*$/.test(line)).map(cells)
            : [];
        if (rows.length > 0) {
          const [head, ...body] = rows;
          return (
            <table key={i} className="st-chat-table">
              <thead>
                <tr>{head.map((c, j) => <th key={j} scope="col">{plain(c)}</th>)}</tr>
              </thead>
              <tbody>
                {body.map((row, j) => (
                  <tr key={j}>{row.map((c, k) => <td key={k}>{plain(c)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          );
        }
        if (lines.every((line) => /^\s*(\d+\.|[-*])\s+/.test(line))) {
          const ordered = /^\s*\d+\./.test(lines[0]);
          const items = lines.map((line) => line.replace(/^\s*(\d+\.|[-*])\s+/, ""));
          return ordered ? (
            <ol key={i}>{items.map((item, j) => <li key={j}>{plain(item)}</li>)}</ol>
          ) : (
            <ul key={i}>{items.map((item, j) => <li key={j}>{plain(item)}</li>)}</ul>
          );
        }
        return <p key={i}>{plain(block)}</p>;
      })}
    </>
  );
}

/** **bold** and `code` only */
const plain = (text: string) =>
  text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) =>
    part.startsWith("**") ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : part.startsWith("`") ? (
      <code key={i}>{part.slice(1, -1)}</code>
    ) : (
      part
    ),
  );

const GATE_ANSWERS: Record<string, string> = { approved: "Approved", changed: "Change sent", skipped: "Skipped" };

/** One review card of a first build: its text, then the buttons, then what was answered */
function GateCard({ m, disabled, onAnswer }: { m: Message; disabled: boolean; onAnswer: (choice: GateChoice["choice"], text?: string) => void }) {
  const [changing, setChanging] = useState(false);
  const [text, setText] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  // The Change box takes the focus when it opens, so typing goes there and not into the message box
  useEffect(() => {
    if (changing) box.current?.focus();
  }, [changing]);
  const last = m.gate === 4;
  const answered = m.state && m.state !== "ask" ? (last && m.state === "approved" ? "Applied" : GATE_ANSWERS[m.state]) : "";
  return (
    <div className="st-msg st-msg-claude st-gate">
      <p>
        <strong>{m.title}</strong>
        <span className="st-meta st-chat-where">
          Step {m.gate} of 4{m.screen ? ` · ${m.screen}` : ""}
        </span>
      </p>
      {m.body && <Reply text={m.body} />}
      {m.state === "ask" ? (
        changing ? (
          <div className="st-gate-change">
            <label className="st-visually-hidden" htmlFor={`st-gate-${m.id}`}>
              What should change
            </label>
            <textarea ref={box} id={`st-gate-${m.id}`} rows={3} value={text} placeholder="What should change?" onChange={(e) => setText(e.target.value)} />
            <div className="st-chat-actions">
              <button type="button" className="st-button st-primary" disabled={disabled || !text.trim()} onClick={() => onAnswer("change", text.trim())}>
                Send
              </button>
              <button type="button" className="st-button" disabled={disabled} onClick={() => setChanging(false)}>
                Back
              </button>
            </div>
          </div>
        ) : (
          <div className="st-chat-actions">
            <button type="button" className="st-button st-primary" disabled={disabled} onClick={() => onAnswer(last ? "apply" : "approve")}>
              {last ? "Apply" : "Approve"}
            </button>
            {last ? (
              <button type="button" className="st-button" disabled={disabled} onClick={() => onAnswer("skip")}>
                Skip
              </button>
            ) : (
              <button type="button" className="st-button" disabled={disabled} onClick={() => setChanging(true)}>
                Change
              </button>
            )}
          </div>
        )
      ) : (
        <p className="st-meta">{answered}</p>
      )}
    </div>
  );
}

export function Chat({
  slug,
  title,
  version,
  latest,
  open,
  onOpenChange,
  incoming,
  onBuilt,
  firstBuild,
  onGateScreen,
}: {
  /** During a first build: the screen of the newest gate card (null when it has none), so the live frame can open at it */
  onGateScreen?: (screen: string | null) => void;
  /** Set by the studio for a prototype with no version yet: the chat starts the first build itself, once */
  firstBuild?: { model: Model };
  onBuilt: (n: number) => void;
  slug: string;
  title: string;
  version: number | null;
  latest: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** A comment sent with Fix; each new one is sent once */
  incoming: ChatComment | null;
}) {
  const [model, setModel] = useState<Model>(savedModel);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [hasKey, setHasKey] = useState(true);
  const [messages, setMessages] = useState<Message[]>([]);
  const [problem, setProblem] = useState("");
  const [run, setRun] = useState<Run>(null);
  const [loaded, setLoaded] = useState(false);
  const started = useRef(new Set<string>());
  const list = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  // The saved conversation of this prototype
  useEffect(() => {
    let live = true;
    setLoaded(false);
    fetch(`/__studio/chat?slug=${encodeURIComponent(slug)}`)
      .then((r) => r.json())
      .then((data) => {
        if (!live) return;
        setMessages(data.messages ?? []);
        setHasKey(Boolean(data.hasKey));
        setRun(data.run ?? null);
        setLoaded(true);
      })
      .catch(() => live && setProblem("The studio server did not answer."));
    return () => {
      live = false;
    };
  }, [slug]);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [messages, open]);

  useEffect(() => {
    if (open) field.current?.focus();
  }, [open]);

  const ask = useCallback(
    async (
      text: string | null,
      quote?: ChatComment,
      decide?: { id: string; build: boolean },
      first?: { model?: Model; gate?: GateChoice },
    ) => {
      setBusy(true);
      setProblem("");
      // A first build is known from the moment it starts (the server's run arrives only with "done")
      if (first?.model) setRun((was) => was ?? { mode: "first-build", gate: 0, costUsd: 0 });
      const answered = { approve: "approved", apply: "approved", change: "changed", skip: "skipped" } as const;
      setMessages((was) => [
        ...was.map((m) =>
          decide && m.id === decide.id
            ? { ...m, state: "building" as const }
            : first?.gate && m.id === first.gate.id
              ? { ...m, state: answered[first.gate.choice] }
              : m,
        ),
        ...(text === null ? [] : [{ from: "you" as const, text, quote }]),
        { from: "claude", text: "", steps: [] },
      ]);
      // The reply being written is always the last Claude message
      const update = (change: (last: Message) => Message) =>
        setMessages((was) => {
          const at = was.map((m) => m.from).lastIndexOf("claude");
          return was.map((m, i) => (i === at ? change(m) : m));
        });
      // A card answer that did not go through: the card is open again and its "you" line is removed
      let accepted = false;
      const reopen = () => {
        const gate = first?.gate;
        if (!gate) return;
        setMessages((was) => {
          const at = was.map((m) => m.from).lastIndexOf("you");
          return was.filter((_, i) => i !== at).map((m) => (m.id === gate.id ? { ...m, state: "ask" as const } : m));
        });
      };
      try {
        const response = await fetch("/__studio/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(
            first?.model
              ? { slug, model: first.model, firstBuild: true }
              : first?.gate
                ? { slug, model, gate: first.gate }
                : { slug, text, quote, decide, model, shown: version, latest },
          ),
        });
        if (!response.ok || !response.body) {
          const body = await response.json().catch(() => ({}));
          if (response.status === 412) setHasKey(false);
          reopen();
          update((last) => ({ ...last, error: body.error ?? `The studio server answered ${response.status}.` }));
          return;
        }
        accepted = true;
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            if (!line.trim()) continue;
            const event = JSON.parse(line);
            if (event.type === "text") update((last) => ({ ...last, text: (last.text ?? "") + event.delta }));
            if (event.type === "proposal")
              setMessages((was) => {
                // the table goes before the reply being written
                const at = was.map((m) => m.from).lastIndexOf("claude");
                return [...was.slice(0, at), event.message, ...was.slice(at)];
              });
            if (event.type === "gate")
              setMessages((was) => {
                // the card goes before the reply being written
                const at = was.map((m) => m.from).lastIndexOf("claude");
                return [...was.slice(0, at), event.message, ...was.slice(at)];
              });
            if (event.type === "built") {
              update((last) => ({ ...last, built: event.n }));
              if (event.n === 1) setRun((was) => (was?.mode === "first-build" ? { ...was, done: true } : was));
              setMessages((was) => was.map((m) => (m.from === "proposal" && m.next === event.n ? { ...m, state: "built" } : m)));
              onBuilt(event.n);
            }
            if (event.type === "tool")
              update((last) => ({ ...last, steps: [...(last.steps ?? []), event.label] }));
            if (event.type === "done") {
              update((last) => ({ ...last, cost: event.cost }));
              if (event.run) setRun(event.run);
            }
            if (event.type === "error") update((last) => ({ ...last, error: event.message }));
          }
        }
      } catch (error) {
        if (!accepted) reopen();
        update((last) => ({ ...last, error: String(error) }));
      } finally {
        setBusy(false);
      }
    },
    [slug, model, version, latest, onBuilt],
  );

  // A first build starts itself once, when the chat is empty (the ref holds through StrictMode's second run)
  useEffect(() => {
    if (!firstBuild || !loaded || !hasKey || messages.length > 0 || started.current.has(slug)) return;
    started.current.add(slug);
    setModel(firstBuild.model);
    void ask(null, undefined, undefined, { model: firstBuild.model });
  }, [firstBuild, loaded, hasKey, messages.length, slug, ask]);

  const answerGate = (card: Message, choice: GateChoice["choice"], text?: string) => {
    if (!card.id || busy) return;
    const you = { approve: "Approved.", apply: "Apply the motion.", skip: "Skip motion.", change: `Change: ${text ?? ""}` }[choice];
    void ask(you, undefined, undefined, { gate: { id: card.id, choice, ...(text ? { text } : {}) } });
  };
  const lastClaude = messages.map((m) => m.from).lastIndexOf("claude");
  // A first build running: from its start (the firstBuild prop) until v1 is built
  const firstBuildRunning = !run?.done && (run?.mode === "first-build" || (Boolean(firstBuild) && latest === null));
  const gateScreen = firstBuildRunning ? ([...messages].reverse().find((m) => m.from === "gate")?.screen ?? null) : null;
  useEffect(() => {
    onGateScreen?.(gateScreen);
  }, [gateScreen, onGateScreen]);

  const [marking, setMarking] = useState(false);
  const markFixed = async (n: number) => {
    setMarking(true);
    setProblem("");
    const response = await fetch("/__studio/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, markFixed: n }),
    }).catch(() => null);
    const body = response ? await response.json().catch(() => ({})) : {};
    if (response?.ok) setMessages(body.messages ?? []);
    else setProblem(body.error ?? "The studio server did not answer.");
    setMarking(false);
  };
  /** The comments a built version fixed, and whether they are already marked */
  const fixedBy = (n: number) => {
    const proposal = messages.find((m) => m.from === "proposal" && m.next === n);
    const ids = new Set((proposal?.changes ?? []).map((c) => c.commentId).filter(Boolean));
    return { count: ids.size, marked: proposal?.marked !== undefined };
  };

  const decide = async (proposal: Message, build: boolean) => {
    if (!proposal.id || busy) return;
    if (build) return ask(`Build v${proposal.next}.`, undefined, { id: proposal.id, build: true });
    const response = await fetch("/__studio/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, decide: { id: proposal.id, build: false }, model }),
    });
    const body = await response.json().catch(() => ({}));
    if (response.ok) setMessages(body.messages ?? []);
    else setProblem(body.error ?? `The studio server answered ${response.status}.`);
  };

  // A comment sent with Fix arrives as your message, quoted
  const seen = useRef(new Set<string>());
  useEffect(() => {
    if (!incoming || seen.current.has(incoming.id) || busy) return;
    seen.current.add(incoming.id);
    void ask("Fix this comment.", incoming);
  }, [incoming, ask, busy]);

  const send = (event: FormEvent) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || busy) return;
    setDraft("");
    void ask(text);
  };

  return (
    <>
      {!open && (
        <button type="button" className="st-chat-fab" aria-label="Changes chat" onClick={() => onOpenChange(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          {busy && <span className="st-chat-badge">…</span>}
        </button>
      )}
      {open && (
        <aside className="st-chat" aria-label="Changes chat">
          <header className="st-chat-head">
            <div className="st-chat-title">
              <strong>{title}</strong>
              {version && <span className="st-meta"> · v{version}</span>}
            </div>
            <label className="st-chat-model">
              <span className="st-visually-hidden">Model</span>
              <select
                value={model}
                disabled={busy}
                onChange={(e) => {
                  const next = e.target.value as Model;
                  setModel(next);
                  try {
                    localStorage.setItem(MODEL_KEY, next);
                  } catch {
                    /* private mode: the choice lasts this visit */
                  }
                }}
              >
                {(Object.keys(MODELS) as Model[]).map((key) => (
                  <option key={key} value={key}>
                    {MODELS[key]}
                  </option>
                ))}
              </select>
            </label>
            <button type="button" className="st-button" onClick={() => onOpenChange(false)}>
              Close
            </button>
          </header>
          <p className="st-chat-mock">
            {hasKey
              ? firstBuildRunning
                ? "Claude builds this prototype step by step. Each step waits for your answer on its card."
                : "Claude reads and answers. Nothing is built until you press Build under a change table."
              : "No API key yet: add ANTHROPIC_API_KEY to .env.local in the design system folder."}
          </p>
          <div ref={list} className="st-chat-list" aria-live="polite">
            {messages.length === 0 && (
              <div className="st-msg st-msg-claude">
                <p>
                  Ask about {title} or its PRD, describe a change, or press Fix on a comment.
                </p>
              </div>
            )}
            {messages.map((m, i) =>
              m.from === "gate" ? (
                <GateCard key={m.id ?? i} m={m} disabled={busy || Boolean(run?.stopped)} onAnswer={(choice, text) => answerGate(m, choice, text)} />
              ) : m.from === "proposal" ? (
                <div key={i} className="st-msg st-msg-claude">
                  <p>Here is what v{m.next} would change. Please check the warnings.</p>
                  <table className="st-chat-table">
                    <thead>
                      <tr>
                        <th scope="col">Change</th>
                        <th scope="col">PRD</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(m.changes ?? []).map((c, j) => (
                        <tr key={j}>
                          <td>
                            {c.change}
                            <span className="st-meta st-chat-where">
                              {c.screen} · {c.part}
                            </span>
                          </td>
                          <td className={c.prd === "in the PRD" ? "st-good" : "st-warn"} title={c.prdQuote || undefined}>
                            {c.prd === "in the PRD" ? "In the PRD" : c.prd === "not in the PRD" ? "Not in the PRD" : "Against the PRD"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {m.state === "ask" ? (
                    <div className="st-chat-actions">
                      <button type="button" className="st-button st-primary" disabled={busy} onClick={() => void decide(m, true)}>
                        Build v{m.next}
                      </button>
                      <button type="button" className="st-button" disabled={busy} onClick={() => void decide(m, false)}>
                        Not yet
                      </button>
                    </div>
                  ) : (
                    <p className="st-meta">
                      {m.state === "building" && `Building v${m.next}…`}
                      {m.state === "built" && `v${m.next} is built.`}
                      {m.state === "failed" && `v${m.next} was not built. See the reply below.`}
                      {m.state === "declined" && "You pressed Not yet."}
                    </p>
                  )}
                </div>
              ) : m.from === "you" ? (
                <div key={i} className="st-msg st-msg-you">
                  {m.quote && (
                    <blockquote className="st-quote">
                      <span className="st-meta">
                        {m.quote.author}
                        {m.quote.screen ? ` · Screen “${m.quote.screen}”` : ""}
                      </span>
                      {m.quote.body}
                    </blockquote>
                  )}
                  <p>{m.text}</p>
                </div>
              ) : (
                <div key={i} className="st-msg st-msg-claude">
                  {m.steps && m.steps.length > 0 && (
                    <p className="st-meta st-chat-steps">{m.steps[m.steps.length - 1]}{busy && i === messages.length - 1 && !m.text ? "…" : ""}</p>
                  )}
                  {m.text ? <Reply text={m.text} /> : busy && i === messages.length - 1 && !m.error && <p className="st-meta">Claude is thinking…</p>}
                  {m.error && <p className="st-warn">{m.error}</p>}
                  {m.built && (
                    <div className="st-chat-actions">
                      <button type="button" className="st-button st-primary" onClick={() => onBuilt(m.built!)}>
                        Open v{m.built}
                      </button>
                      {fixedBy(m.built).count > 0 && (
                        <button
                          type="button"
                          className="st-button"
                          disabled={marking || fixedBy(m.built).marked}
                          onClick={() => void markFixed(m.built!)}
                        >
                          {fixedBy(m.built).marked
                            ? `Comments marked fixed in v${m.built}`
                            : `Mark ${fixedBy(m.built).count} comment${fixedBy(m.built).count > 1 ? "s" : ""} fixed in Supabase`}
                        </button>
                      )}
                    </div>
                  )}
                  {m.cost && <p className="st-meta st-chat-cost">{costLine(m.cost)}</p>}
                  {firstBuildRunning && run && run.costUsd > 0 && i === lastClaude && <p className="st-meta st-chat-cost">Run so far: {eur(run.costUsd)}</p>}
                </div>
              ),
            )}
            {problem && <p className="st-warn">{problem}</p>}
          </div>
          <form className="st-chat-form" onSubmit={send}>
            <label className="st-visually-hidden" htmlFor="st-chat-field">
              Message
            </label>
            <textarea
              id="st-chat-field"
              ref={field}
              rows={2}
              value={draft}
              placeholder="Describe a change, or ask about the PRD"
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) send(e);
              }}
            />
            <button type="submit" className="st-button st-primary" disabled={!draft.trim() || busy || !hasKey}>
              Send
            </button>
          </form>
        </aside>
      )}
    </>
  );
}

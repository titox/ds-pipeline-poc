import { ChangeEvent, FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { reviewConfig } from "../prototype/review.config";
import { isStudioMessage, StudioMessage } from "../prototype/_tools/studio-link";
import { Icon, IconName } from "./icons";
import { PRESETS } from "../prototype/_tools/viewport";

// Prototype studio: the library of prototypes, the intake form that writes a brief for the
// prd-prototype skill, and a viewer that runs a prototype's single file with all its review tools.
// The top bar has the title, which leads back to the library, and on the right "New prototype". A prototype opens from its card;
// to change it, the title in the prototype's own toolbar is a menu (see _tools/studio-link.ts).
// Local only: the dev server keeps the files in <workspace>/docs/prototypes.

type Entry = {
  slug: string;
  title: string;
  prototype: string;
  created?: string;
  updated?: string;
  status?: "brief" | "built";
  devices?: string[];
  screens?: number;
  live?: boolean;
  single: string | null;
  report: string | null;
  /** The report as a PDF, the one the library offers */
  pdf: string | null;
  /** True when the prototype has its own folder in docs/prototypes (not an older one in library.json) */
  ownFolder?: boolean;
  prdFile: string | null;
};

/** The words the designer pastes to Claude to build a built prototype's screens in Figma */
const figmaCommand = (slug: string) => `send ${slug} to Figma`;

type View = "library" | "new" | "viewer";

const LANGUAGES = ["Español", "English", "Català", "Português", "Français"];

const fileUrl = (entry: Entry, name: string) =>
  `/__studio/file?slug=${encodeURIComponent(entry.slug)}&name=${encodeURIComponent(name)}`;

const day = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";

/** Open comments per prototype, read from the shared comment service when it is set up */
async function openComments(ids: string[]): Promise<Record<string, number>> {
  const { supabaseUrl, supabaseKey } = reviewConfig;
  if (!supabaseUrl || !supabaseKey || ids.length === 0) return {};
  const headers: Record<string, string> = { apikey: supabaseKey };
  if (!supabaseKey.startsWith("sb_")) headers.Authorization = `Bearer ${supabaseKey}`;
  const list = ids.map((id) => `"${id.replace(/"/g, "")}"`).join(",");
  const response = await fetch(
    `${supabaseUrl.replace(/\/$/, "")}/rest/v1/prototype_comments?select=prototype&resolved=eq.false&prototype=in.(${encodeURIComponent(list)})`,
    { headers },
  );
  if (!response.ok) return {};
  const rows: { prototype: string }[] = await response.json();
  return rows.reduce<Record<string, number>>((count, row) => {
    count[row.prototype] = (count[row.prototype] ?? 0) + 1;
    return count;
  }, {});
}

export function Studio() {
  const [view, setView] = useState<View>("library");
  const [library, setLibrary] = useState<Entry[]>([]);
  const [comments, setComments] = useState<Record<string, number>>({});
  const [error, setError] = useState("");
  const [viewing, setViewing] = useState<string>("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/__studio/library");
      if (!response.ok) throw new Error(`The studio server answered ${response.status}.`);
      const entries: Entry[] = await response.json();
      setLibrary(entries);
      setError("");
      setComments(await openComments(entries.map((entry) => entry.prototype)).catch(() => ({})));
    } catch (cause) {
      setError(
        cause instanceof Error
          ? `${cause.message} Is the prototype server running?`
          : String(cause),
      );
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const open = (entry: Entry) => {
    setViewing(entry.slug);
    setView("viewer");
  };

  return (
    <div className="st">
      <header className="st-bar">
        {/* The title is the way back to the library; away from it, an arrow shows that */}
        {view === "library" ? (
          <h1 className="st-name">Prototype studio</h1>
        ) : (
          <button type="button" className="st-name st-home" onClick={() => setView("library")}>
            <span aria-hidden="true">‹</span> Prototype studio
            <span className="st-visually-hidden">: back to the library</span>
          </button>
        )}
        <button
          type="button"
          className="st-button st-primary st-new"
          aria-current={view === "new" ? "page" : undefined}
          onClick={() => setView("new")}
        >
          <span aria-hidden="true">+</span> New prototype
        </button>
      </header>
      {error && <p className="st-error">{error}</p>}
      <main className={`st-main st-main-${view}`}>
        {view === "library" && (
          <Library library={library} comments={comments} onOpen={open} onNew={() => setView("new")} onChanged={load} />
        )}
        {view === "new" && <NewPrototype onSaved={load} />}
        {view === "viewer" && <Viewer library={library} slug={viewing} onChoose={setViewing} />}
      </main>
    </div>
  );
}

type Layout = "cards" | "table";
const LAYOUT_KEY = "st-layout";

const savedLayout = (): Layout => {
  try {
    return localStorage.getItem(LAYOUT_KEY) === "table" ? "table" : "cards";
  } catch {
    return "cards";
  }
};

/** An icon button with a tooltip that shows on hover and on keyboard focus; the tip is also its name */
function IconAction({
  icon,
  tip,
  primary,
  ...link
}: {
  icon: IconName;
  tip: string;
  primary?: boolean;
  href?: string;
  download?: string;
  target?: string;
  onClick?: () => void;
}) {
  const className = `st-icon-button${primary ? " st-icon-primary" : ""}`;
  const body = (
    <>
      <Icon name={icon} />
      <span className="st-tip" aria-hidden="true">
        {tip}
      </span>
    </>
  );
  if (link.onClick) {
    return (
      <button type="button" className={className} aria-label={tip} onClick={link.onClick}>
        {body}
      </button>
    );
  }
  return (
    <a
      className={className}
      aria-label={tip}
      href={link.href}
      download={link.download}
      target={link.target}
      rel={link.target ? "noreferrer" : undefined}
    >
      {body}
    </a>
  );
}

/** The actions of one prototype, in the same order in both views: remove first, the viewer last */
function Actions({
  entry,
  onOpen,
  onRemove,
  onFigma,
}: {
  entry: Entry;
  onOpen: (entry: Entry) => void;
  onRemove: (entry: Entry) => void;
  onFigma: (entry: Entry) => void;
}) {
  return (
    <div className="st-actions">
      <IconAction icon="trash" tip="Remove" onClick={() => onRemove(entry)} />
      {entry.pdf && (
        <IconAction
          icon="pdf"
          tip="Download the report (PDF)"
          href={fileUrl(entry, entry.pdf)}
          download={`${entry.slug}-report.pdf`}
        />
      )}
      {entry.single && (
        <IconAction
          icon="code"
          tip="Download HTML file"
          href={fileUrl(entry, entry.single)}
          download={entry.single}
        />
      )}
      {entry.prdFile && (
        <IconAction
          icon="document"
          tip="Download the PRD (Markdown)"
          href={fileUrl(entry, entry.prdFile)}
          download={`${entry.slug}-prd.md`}
        />
      )}
      {/* The live dev version only while a brief is being built; afterwards the file is the reference */}
      {!entry.single && entry.live && (
        <IconAction icon="code" tip="Open work in progress" href="/prototype.html" target="_blank" />
      )}
      {entry.single && <IconAction icon="figma" tip="Send to Figma" onClick={() => onFigma(entry)} />}
      {entry.single && <IconAction icon="monitor" tip="Open in viewer" primary onClick={() => onOpen(entry)} />}
    </div>
  );
}

/** Asks before removing: a prototype's own folder goes to the macOS Trash; an older one only leaves the list */
function RemoveDialog({ entry, onClose }: { entry: Entry; onClose: (removed: boolean) => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  const remove = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/__studio/remove", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: entry.slug }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? `The studio server answered ${response.status}.`);
      onClose(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
      setBusy(false);
    }
  };
  return (
    <dialog ref={dialog} className="st-dialog" onCancel={() => onClose(false)} aria-labelledby="st-remove-title">
      <h2 id="st-remove-title">Remove “{entry.title}”?</h2>
      <p>
        {entry.ownFolder
          ? "Its folder (brief, PRD, files and report) goes to the Trash. You can put it back from the Trash in Finder."
          : "It leaves the library. Its files stay where they are, in an older folder that holds other documents too."}{" "}
        Its comments stay in the comment service.
      </p>
      {error && <p className="st-error">{error}</p>}
      <div className="st-dialog-actions">
        <button type="button" className="st-button" onClick={() => onClose(false)} autoFocus>
          Cancel
        </button>
        <button type="button" className="st-button st-danger" onClick={remove} disabled={busy}>
          Remove
        </button>
      </div>
    </dialog>
  );
}

/** Copies the command and reminds the designer what Claude needs: the Prototypes file open, with the Desktop Bridge plugin running */
function FigmaNotice({ entry, onClose }: { entry: Entry; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const line = figmaCommand(entry.slug);
  const [copied, setCopied] = useState(false);
  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(line);
      setCopied(true);
    } catch {
      setCopied(false); // the command stays visible below to copy by hand
    }
  }, [line]);
  useEffect(() => {
    dialog.current?.showModal();
    void copy();
  }, [copy]);
  return (
    <dialog ref={dialog} className="st-dialog" onCancel={onClose} aria-labelledby="st-figma-title">
      <h2 id="st-figma-title">Send “{entry.title}” to Figma</h2>
      <p>Before you paste the command to Claude:</p>
      <ol className="st-steps">
        <li>Open the Prototypes file in Figma.</li>
        <li>Run the Desktop Bridge plugin in it (Plugins, Development, Figma Desktop Bridge).</li>
        <li>Paste this to Claude:</li>
      </ol>
      <p className="st-copy">
        <code>{line}</code>
        <button type="button" className="st-button" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </p>
      <p className="st-meta">If the plugin is not running, Claude stops and tells you before building anything.</p>
      <div className="st-dialog-actions">
        <button type="button" className="st-button" onClick={onClose} autoFocus>
          Close
        </button>
      </div>
    </dialog>
  );
}

function Library({
  library,
  comments,
  onOpen,
  onNew,
  onChanged,
}: {
  library: Entry[];
  comments: Record<string, number>;
  onOpen: (entry: Entry) => void;
  onNew: () => void;
  onChanged: () => void;
}) {
  const [layout, setLayout] = useState<Layout>(savedLayout);
  const [removing, setRemoving] = useState<Entry | null>(null);
  const [figma, setFigma] = useState<Entry | null>(null);
  const choose = (next: Layout) => {
    setLayout(next);
    try {
      localStorage.setItem(LAYOUT_KEY, next);
    } catch {
      // the choice is kept for this visit only
    }
  };

  if (library.length === 0) {
    return (
      <div className="st-empty">
        <p>No prototypes yet.</p>
        <button type="button" className="st-button st-primary" onClick={onNew}>
          New prototype
        </button>
      </div>
    );
  }

  const devices = (entry: Entry) =>
    (entry.devices ?? []).map((id) => PRESETS.find((preset) => preset.id === id)?.label ?? id).join(" · ");
  // Only a brief is marked: a prototype in the library is otherwise built
  const brief = (entry: Entry) => (entry.single ? null : <span className="st-chip">Brief</span>);
  const date = (entry: Entry) => (entry.single ? day(entry.updated) : day(entry.created));
  const open = (entry: Entry) => comments[entry.prototype] ?? 0;

  return (
    <div className="st-library">
      {removing && (
        <RemoveDialog
          entry={removing}
          onClose={(removed) => {
            setRemoving(null);
            if (removed) onChanged();
          }}
        />
      )}
      {figma && <FigmaNotice entry={figma} onClose={() => setFigma(null)} />}
      <div className="st-layout" role="group" aria-label="View">
        {(
          [
            ["cards", "grid", "Cards"],
            ["table", "list", "Table"],
          ] as const
        ).map(([id, icon, label]) => (
          <button
            key={id}
            type="button"
            className="st-layout-option"
            aria-pressed={layout === id}
            onClick={() => choose(id)}
          >
            <Icon name={icon} />
            {label}
          </button>
        ))}
      </div>

      {layout === "cards" ? (
        <ul className="st-cards">
          {library.map((entry) => {
            const built = Boolean(entry.single);
            return (
              <li key={entry.slug} className="st-card">
                <div className="st-card-head">
                  <strong>{entry.title}</strong>
                  {brief(entry)}
                </div>
                <p className="st-meta">
                  {built ? `Updated ${date(entry)}` : `Brief saved ${date(entry)}`}
                  {entry.screens ? ` · ${entry.screens} screens` : ""}
                  {built ? ` · ${open(entry)} open comment${open(entry) === 1 ? "" : "s"}` : ""}
                </p>
                {devices(entry) && <p className="st-meta">{devices(entry)}</p>}
                {!built && (
                  <p className="st-hint">
                    Tell Claude: <code>run the brief {entry.slug}</code>
                  </p>
                )}
                <Actions entry={entry} onOpen={onOpen} onRemove={setRemoving} onFigma={setFigma} />
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="st-table-wrap">
          <table className="st-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Updated</th>
                <th scope="col" className="st-center">Screens</th>
                <th scope="col" className="st-center">Comments</th>
                <th scope="col">Devices</th>
                <th scope="col" className="st-end">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {library.map((entry) => (
                <tr key={entry.slug}>
                  <th scope="row">
                    <span className="st-row-name">
                      {entry.title}
                      {brief(entry)}
                    </span>
                    {!entry.single && (
                      <small className="st-row-hint">
                        Tell Claude: <code>run the brief {entry.slug}</code>
                      </small>
                    )}
                  </th>
                  <td className="st-nowrap">{date(entry)}</td>
                  <td className="st-center">{entry.screens ?? "–"}</td>
                  <td className="st-center">{entry.single ? open(entry) : "–"}</td>
                  <td>{devices(entry) || "–"}</td>
                  <td className="st-end">
                    <Actions entry={entry} onOpen={onOpen} onRemove={setRemoving} onFigma={setFigma} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Viewer({
  library,
  slug,
  onChoose,
}: {
  library: Entry[];
  slug: string;
  onChoose: (slug: string) => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const built = useMemo(() => library.filter((entry) => entry.single), [library]);
  const entry = built.find((e) => e.slug === slug) ?? built[0];

  // The single file's title becomes a menu of the built prototypes: it says hello, the studio
  // answers with the list, and a pick comes back as "choose"
  useEffect(() => {
    if (!entry) return;
    const answer = () =>
      frame.current?.contentWindow?.postMessage(
        {
          rtStudio: true,
          type: "prototypes",
          current: entry.slug,
          items: built.map((e) => ({ slug: e.slug, title: e.title, date: `File of ${day(e.updated)}` })),
        } satisfies StudioMessage,
        "*",
      );
    const onMessage = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || !isStudioMessage(event.data)) return;
      if (event.data.type === "hello") answer();
      if (event.data.type === "choose") onChoose(event.data.slug);
    };
    window.addEventListener("message", onMessage);
    answer();
    return () => window.removeEventListener("message", onMessage);
  }, [entry, built, onChoose]);

  if (!entry) return <p className="st-empty">No prototype has been built yet.</p>;
  const src = fileUrl(entry, entry.single!);
  return <iframe ref={frame} key={src} className="st-frame" src={src} title={entry.title} />;
}

function NewPrototype({ onSaved }: { onSaved: () => void }) {
  const [title, setTitle] = useState("");
  const [prd, setPrd] = useState("");
  const [devices, setDevices] = useState<string[]>(["iphone"]);
  const [startDevice, setStartDevice] = useState("iphone");
  const [language, setLanguage] = useState("Español");
  const [flows, setFlows] = useState("");
  const [modelScreen, setModelScreen] = useState("");
  const [namesClient, setNamesClient] = useState<"" | "yes" | "no">("");
  const [reviewers, setReviewers] = useState("");
  const [liveComments, setLiveComments] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<Entry | null>(null);

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPrd(await file.text());
    if (!title) {
      const heading = (await file.text()).match(/^#\s+(.+)$/m)?.[1];
      if (heading) setTitle(heading.trim());
    }
  };

  const toggleDevice = (id: string) => {
    const next = devices.includes(id) ? devices.filter((d) => d !== id) : [...devices, id];
    setDevices(next);
    if (!next.includes(startDevice) && next[0]) setStartDevice(next[0]);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (devices.length === 0) return setError("Choose at least one device.");
    if (!namesClient) return setError("Say whether the PRD names a client.");
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/__studio/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prd,
          brief: {
            title: title.trim(),
            devices,
            startDevice,
            language,
            flows: flows.split("\n").map((line) => line.trim()).filter(Boolean),
            modelScreen: modelScreen.trim(),
            namesClient: namesClient === "yes",
            reviewers: reviewers.split(",").map((name) => name.trim()).filter(Boolean),
            liveComments,
          },
        }),
      });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? `The studio server answered ${response.status}.`);
      setSaved(body);
      onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };

  if (saved) {
    const line = `run the brief ${saved.slug}`;
    return (
      <div className="st-done">
        <h2>Brief saved</h2>
        <p>
          “{saved.title}” is in the library. To start, tell Claude:
        </p>
        <p className="st-copy">
          <code>{line}</code>
          <button type="button" className="st-button" onClick={() => navigator.clipboard.writeText(line)}>
            Copy
          </button>
        </p>
        <p className="st-meta">
          Claude starts at gate 1, the mapping table, and asks only what the brief does not answer.
        </p>
        <button type="button" className="st-button" onClick={() => setSaved(null)}>
          Another prototype
        </button>
      </div>
    );
  }

  return (
    <form className="st-form" onSubmit={submit}>
      <fieldset>
        <legend>PRD and title</legend>
        <label>
          Title
          <input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={80} />
          <small>Shown in the prototype's toolbar and in the library.</small>
        </label>
        <label>
          PRD
          <textarea value={prd} onChange={(e) => setPrd(e.target.value)} rows={10} required />
        </label>
        <label className="st-file">
          Or load a file (.md or .txt)
          <input type="file" accept=".md,.markdown,.txt,text/plain,text/markdown" onChange={upload} />
        </label>
      </fieldset>

      <fieldset>
        <legend>Devices and sizes</legend>
        <p className="st-meta">The screens are designed for:</p>
        <div className="st-options">
          {PRESETS.map((preset) => (
            <label key={preset.id} className="st-option">
              <input
                type="checkbox"
                checked={devices.includes(preset.id)}
                onChange={() => toggleDevice(preset.id)}
              />
              {preset.label} <span className="st-meta">{preset.w} × {preset.h}</span>
            </label>
          ))}
        </div>
        <label>
          Build and review first at
          <select value={startDevice} onChange={(e) => setStartDevice(e.target.value)}>
            {PRESETS.filter((preset) => devices.includes(preset.id)).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>
      </fieldset>

      <fieldset>
        <legend>Language and flows</legend>
        <label>
          Language of the prototype
          <select value={language} onChange={(e) => setLanguage(e.target.value)}>
            {LANGUAGES.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label>
          Main flows, in order (one per line)
          <textarea value={flows} onChange={(e) => setFlows(e.target.value)} rows={4} />
          <small>Leave empty to let Claude take them from the PRD.</small>
        </label>
        <label>
          Model screen for gate 2
          <input value={modelScreen} onChange={(e) => setModelScreen(e.target.value)} />
          <small>The screen built first and alone. Empty: Claude picks the simplest one.</small>
        </label>
      </fieldset>

      <fieldset>
        <legend>Privacy and review</legend>
        <p className="st-meta">Does the PRD name a client, a product or real people?</p>
        <div className="st-options">
          <label className="st-option">
            <input type="radio" name="client" checked={namesClient === "yes"} onChange={() => setNamesClient("yes")} />
            Yes: keep everything on this machine
          </label>
          <label className="st-option">
            <input type="radio" name="client" checked={namesClient === "no"} onChange={() => setNamesClient("no")} />
            No: it is neutral
          </label>
        </div>
        <label>
          Reviewers (names, separated by commas)
          <input value={reviewers} onChange={(e) => setReviewers(e.target.value)} />
        </label>
        <label className="st-option">
          <input type="checkbox" checked={liveComments} onChange={(e) => setLiveComments(e.target.checked)} />
          Live comments: every reviewer sees all comments
        </label>
      </fieldset>

      {error && <p className="st-error">{error}</p>}
      <button type="submit" className="st-button st-primary" disabled={busy}>
        Save the brief
      </button>
    </form>
  );
}

import {
  FormEvent,
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { shellChannel } from "./channel";
import { InspectOrigin, InspectPart, ORIGIN_LABEL } from "./inspect";
import { reviewKey, ReviewKey } from "./keys";
import { memory } from "./memory";
import { CommentStore, createStore, ReviewConfig } from "./store";
import {
  isStudioMessage,
  StudioMessage,
  StudioVersion,
  versionLabel,
} from "./studio-link";
import { StudioChanges, StudioTitle } from "./StudioTitle";
import { Anchor, applyTheme, ReviewComment, Theme, VERSION } from "./types";
import {
  clampSize,
  loadSize,
  presetOf,
  PRESETS,
  saveSize,
  Size,
  sizeLabel,
} from "./viewport";

// The review tools around the prototype, working like comments in Figma:
// C (or the Comment button) turns comment mode on: the pins and the comment list appear,
// and a click on the screen places a new pin. C again or Esc turns it off and hides them,
// so the prototype is fully usable. I (or the Inspect button) turns the Inspector on: the parts
// of the screen get the general report's numbered badges, and the panel lists them.
// Only one of the two modes is on at a time. On a wide window the prototype runs in a frame whose
// size is chosen in the toolbar (iPhone, iPad, desktop) or dragged by its handles; a frame bigger
// than the window is scaled down to fit, while the prototype still lays out at the real size.

const POLL_MS = 4000;
const AUTHOR_KEY = "rt-author";
const THEME_KEY = "rt-theme";

/** The mode chosen before in this browser, else the computer's setting */
const startTheme = (): Theme => {
  const saved = memory.get(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

const time = (iso: string) =>
  new Date(iso).toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });

/** Text with `code` in back quotes, as written in the report data */
const rich = (text: string) =>
  text
    .split("`")
    .map((piece, i) =>
      i % 2 ? (
        <code key={i}>{piece}</code>
      ) : (
        <Fragment key={i}>{piece}</Fragment>
      ),
    );

/** Moon when the prototype is dark, sun when it is light (line icons, 16 px) */
function ThemeIcon({ theme }: { theme: Theme }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {theme === "dark" ? (
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )}
    </svg>
  );
}

export function Shell({
  config,
  framed,
  parts = [],
}: {
  config: ReviewConfig;
  framed: boolean;
  parts?: InspectPart[];
}) {
  const store: CommentStore = useMemo(() => createStore(config), [config]);
  const iframe = useRef<HTMLIFrameElement>(null);
  const channel = useMemo(
    () =>
      shellChannel(() =>
        framed ? (iframe.current?.contentWindow ?? null) : null,
      ),
    [framed],
  );

  const [comments, setComments] = useState<ReviewComment[]>([]);
  const commentsRef = useRef(comments);
  commentsRef.current = comments;
  const [commentMode, setCommentMode] = useState(false);
  const [listOpen, setListOpen] = useState(false); // phone only: the list as a sheet
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Anchor | null>(null);
  const [screen, setScreen] = useState("");
  const [author, setAuthor] = useState(() => memory.get(AUTHOR_KEY) ?? "");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [frameReady, setFrameReady] = useState(0);
  // Sent by the local studio only: the versions (for "on v1") and the comments already in the changes
  const [studio, setStudio] = useState<{
    pendingCommentIds: string[];
    versions: StudioVersion[];
  } | null>(null);
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent || !isStudioMessage(event.data))
        return;
      if (event.data.type === "closePanel") closePanelRef.current();
      if (event.data.type === "changes") {
        setStudio({
          pendingCommentIds: event.data.pendingCommentIds,
          versions: event.data.versions,
        });
      }
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  const [inspectMode, setInspectMode] = useState(false);
  const closePanelRef = useRef<() => void>(() => {});
  const [partIds, setPartIds] = useState<string[]>([]);
  const [selectedPart, setSelectedPart] = useState<string | null>(null);
  const [hoverPart, setHoverPart] = useState<string | null>(null);
  const [size, setSize] = useState<Size>(loadSize);
  const [theme, setTheme] = useState<Theme>(startTheme);
  // Remembered in this browser; on a phone the prototype shares this page, so it is set here too
  useEffect(() => {
    memory.set(THEME_KEY, theme);
    if (!framed) applyTheme(theme);
  }, [theme, framed]);
  /** Selecting a comment also shows the mode it was written in */
  const openComment = (id: string) => {
    setSelectedId(id);
    const comment = commentsRef.current.find((c) => c.id === id);
    if (comment?.theme === "light" || comment?.theme === "dark") setTheme(comment.theme);
  };
  const [room, setRoom] = useState<Size>({ w: 0, h: 0 });
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => saveSize(size), [size]);

  // The room the frame has, so a big frame can be scaled to fit (it changes when a panel opens)
  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) =>
      setRoom({ w: entry.contentRect.width, h: entry.contentRect.height }),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const HANDLE = 16;
  const scale =
    room.w && room.h
      ? Math.min(1, (room.w - HANDLE) / size.w, (room.h - HANDLE) / size.h)
      : 1;

  /** Dragging a handle: the pointer moves in screen pixels, the frame grows in device pixels */
  const drag =
    (edge: "right" | "bottom" | "corner") => (event: React.PointerEvent) => {
      event.preventDefault();
      const handle = event.currentTarget as HTMLElement;
      handle.setPointerCapture(event.pointerId);
      const start = { x: event.clientX, y: event.clientY, ...size, scale };
      const move = (e: PointerEvent) => {
        const dw = edge === "bottom" ? 0 : (e.clientX - start.x) / start.scale;
        const dh = edge === "right" ? 0 : (e.clientY - start.y) / start.scale;
        // The frame is centred, so an edge moves half as far as the size changes: double it
        setSize(clampSize({ w: start.w + dw * 2, h: start.h + dh * 2 }));
      };
      const end = () => {
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", end);
        handle.removeEventListener("pointercancel", end);
      };
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", end);
      handle.addEventListener("pointercancel", end);
    };

  useEffect(() => {
    document.title = config.title;
  }, [config.title]);

  const refresh = useCallback(async () => {
    try {
      setComments(await store.list());
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [store]);

  useEffect(() => {
    refresh();
    if (store.mode !== "live") return;
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [refresh, store.mode]);

  const leave = useCallback(() => {
    setCommentMode(false);
    setDraft(null);
    setSelectedId(null);
    setListOpen(false);
    setInspectMode(false);
    setSelectedPart(null);
    setHoverPart(null);
  }, []);

  // One panel at a time: the studio's chat closes when comments open, and the other way round
  closePanelRef.current = () => {
    if (commentMode || inspectMode) leave();
  };
  useEffect(() => {
    if (window.parent !== window)
      window.parent.postMessage(
        { rtStudio: true, type: "panel", open: commentMode } satisfies StudioMessage,
        "*",
      );
  }, [commentMode]);

  const toggleComments = useCallback(() => {
    const on = commentMode;
    leave();
    if (!on) setCommentMode(true);
  }, [commentMode, leave]);

  const toggleInspector = useCallback(() => {
    const on = inspectMode;
    leave();
    if (!on) setInspectMode(true);
  }, [inspectMode, leave]);

  // C toggles comment mode, I the Inspector; Esc first cancels a comment being written, then leaves the mode
  const onReviewKey = useCallback(
    (key: ReviewKey) => {
      if (key === "c") toggleComments();
      else if (key === "i") toggleInspector();
      else if (draft) setDraft(null);
      else if (commentMode || inspectMode) leave();
    },
    [commentMode, inspectMode, draft, leave, toggleComments, toggleInspector],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = reviewKey(event);
      if (key) onReviewKey(key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onReviewKey]);

  useEffect(
    () =>
      channel.listen((message) => {
        if (message.type === "ready") setFrameReady((n) => n + 1);
        if (message.type === "screen") setScreen(message.screen);
        if (message.type === "select") openComment(message.id);
        if (message.type === "place") setDraft(message.anchor);
        if (message.type === "key") onReviewKey(message.key);
        if (message.type === "parts") setPartIds(message.ids);
        if (message.type === "pick") {
          setSelectedPart(message.id);
          setListOpen(true);
        }
      }),
    [channel, onReviewKey],
  );

  // What the screen needs to draw: pins only in comment mode, and the click layer
  // only while no comment is being written
  useEffect(() => {
    channel.send({
      rt: true,
      type: "state",
      commentMode: commentMode && !draft,
      showPins: commentMode,
      comments,
      selectedId,
      draft,
      inspectMode,
      selectedPart,
      hoverPart,
      theme,
    });
  }, [
    theme,
    channel,
    commentMode,
    comments,
    selectedId,
    draft,
    frameReady,
    inspectMode,
    selectedPart,
    hoverPart,
  ]);

  // A part that left the screen is no longer selected
  useEffect(() => {
    if (selectedPart && !partIds.includes(selectedPart)) setSelectedPart(null);
  }, [partIds, selectedPart]);

  // The selected part's row is brought into view in the panel
  const panelRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!selectedPart) return;
    panelRef.current
      ?.querySelector(`[data-part="${selectedPart}"]`)
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [selectedPart, listOpen]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!draft || !body.trim() || !author.trim()) return;
    setBusy(true);
    memory.set(AUTHOR_KEY, author.trim());
    const comment: ReviewComment = {
      ...draft,
      id: crypto.randomUUID(),
      prototype: config.prototype,
      author: author.trim(),
      body: body.trim(),
      resolved: false,
      created_at: new Date().toISOString(),
      version: VERSION,
      viewport: framed
        ? sizeLabel(size)
        : `${window.innerWidth} × ${window.innerHeight}`,
      theme,
    };
    try {
      await store.add(comment);
      setDraft(null);
      setBody("");
      setSelectedId(comment.id);
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };

  const resolve = async (comment: ReviewComment) => {
    try {
      await store.setResolved(comment.id, !comment.resolved);
      await refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  };

  const open = comments.filter((c) => !c.resolved).length;
  const frameUrl = `${location.href.split("#")[0]}#frame`;

  const commentButton = (
    <button
      type="button"
      className="rt-button rt-comment-button"
      aria-pressed={commentMode}
      aria-keyshortcuts="C"
      title="Comment (C)"
      onClick={toggleComments}
    >
      Comment
      {open > 0 && <span className="rt-count">{open}</span>}
      {framed && <kbd className="rt-kbd">C</kbd>}
    </button>
  );

  const toolbar = (
    <div className="rt-toolbar" role="toolbar" aria-label="Review tools">
      <StudioTitle title={config.title} />
      <label className="rt-size">
        <span className="rt-visually-hidden">Frame size</span>
        <select
          value={presetOf(size)?.id ?? "custom"}
          onChange={(event) => {
            const preset = PRESETS.find((p) => p.id === event.target.value);
            if (preset) setSize({ w: preset.w, h: preset.h });
          }}
        >
          {PRESETS.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.label}
            </option>
          ))}
          {!presetOf(size) && <option value="custom">Custom</option>}
        </select>
        <span className="rt-size-readout" aria-live="polite">
          {size.w} × {size.h}
          {scale < 1 && ` · ${Math.round(scale * 100)}%`}
        </span>
      </label>
      <button
        type="button"
        className="rt-button rt-theme-button"
        aria-pressed={theme === "dark"}
        title={theme === "dark" ? "Dark mode on: switch to light" : "Switch to dark mode"}
        onClick={() => setTheme((was) => (was === "dark" ? "light" : "dark"))}
      >
        <ThemeIcon theme={theme} />
        <span className="rt-visually-hidden">Dark mode</span>
      </button>
      <StudioChanges />
      {commentButton}
      {parts.length > 0 && (
        <button
          type="button"
          className="rt-button"
          aria-pressed={inspectMode}
          aria-keyshortcuts="I"
          title="Inspect (I)"
          onClick={toggleInspector}
        >
          Inspect
          <kbd className="rt-kbd">I</kbd>
        </button>
      )}
      {import.meta.env.DEV && (
        <a className="rt-button" href="/__prototype/download">
          Download
        </a>
      )}
    </div>
  );

  const panel = (
    <aside className="rt-panel" aria-label="Comments">
      <div className="rt-panel-head">
        <strong>Comments</strong>
        <button type="button" className="rt-button" onClick={leave}>
          Done <kbd className="rt-kbd">Esc</kbd>
        </button>
      </div>
      {error && (
        <p className="rt-error">
          Comments could not be loaded or saved. {error}
        </p>
      )}
      {draft && (
        <form className="rt-form" onSubmit={save}>
          <strong>New comment on “{draft.screen}”</strong>
          <label>
            Your name
            <input
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              required
            />
          </label>
          <label>
            Comment
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              required
              autoFocus
            />
          </label>
          <div className="rt-row">
            <button
              type="submit"
              className="rt-button rt-primary"
              disabled={busy}
            >
              Save
            </button>
            <button
              type="button"
              className="rt-button"
              onClick={() => setDraft(null)}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      {comments.length === 0 && !draft && (
        <p className="rt-empty">
          Click the place on the screen you want to talk about.
        </p>
      )}
      <ol className="rt-list">
        {comments.map((comment, index) => (
          <li
            key={comment.id}
            className={`rt-item${comment.id === selectedId ? " rt-item-selected" : ""}${comment.resolved ? " rt-item-resolved" : ""}`}
          >
            <button
              type="button"
              className="rt-item-main"
              onClick={() => openComment(comment.id)}
            >
              <span className="rt-number">{index + 1}</span>
              <span className="rt-meta">
                <strong>{comment.author}</strong> · {time(comment.created_at)}
                <br />
                Screen “{comment.screen}”
                {comment.screen !== screen &&
                  " (open that screen to see the pin)"}
              </span>
            </button>
            <p className="rt-body">{comment.body}</p>
            <div className="rt-row">
              <button
                type="button"
                className="rt-button"
                onClick={() => resolve(comment)}
              >
                {comment.resolved ? "Reopen" : "Resolve"}
              </button>
              {/* Only inside the local studio: adds the comment to the pending changes */}
              {studio && !comment.resolved && (
                <button
                  type="button"
                  className="rt-button"
                  disabled={studio.pendingCommentIds.includes(comment.id)}
                  onClick={() =>
                    window.parent.postMessage(
                      {
                        rtStudio: true,
                        type: "fix",
                        comment,
                      } satisfies StudioMessage,
                      "*",
                    )
                  }
                >
                  {studio.pendingCommentIds.includes(comment.id)
                    ? "In the chat"
                    : "Fix"}
                </button>
              )}
              <span className="rt-version">
                {comment.viewport ? `${comment.viewport} · ` : ""}
                {comment.theme === "dark" ? "Dark · " : comment.theme === "light" ? "Light · " : ""}
                {studio
                  ? `on ${versionLabel(studio.versions, comment.version) ?? "an earlier build"}`
                  : `Version ${comment.version}`}
                {comment.fixed_in ? ` · Fixed in ${comment.fixed_in}` : ""}
              </span>
            </div>
          </li>
        ))}
      </ol>
    </aside>
  );

  const shown = partIds
    .map((id) => parts.find((part) => part.id === id))
    .filter((part): part is InspectPart => Boolean(part))
    .sort((a, b) => a.number - b.number);
  const count = (origin: InspectOrigin) =>
    shown.filter((part) => part.origin === origin).length;

  const inspectPanel = (
    <aside className="rt-panel" aria-label="Inspector" ref={panelRef}>
      <div className="rt-panel-head">
        <strong>Inspect{shown[0] ? ` · ${shown[0].state}` : ""}</strong>
        <button type="button" className="rt-button" onClick={leave}>
          Done <kbd className="rt-kbd">Esc</kbd>
        </button>
      </div>
      <p className="rt-legend">
        {(Object.keys(ORIGIN_LABEL) as InspectOrigin[]).map((origin) => (
          <span
            key={origin}
            className={`rt-chip rt-origin-${origin}`}
            title={ORIGIN_LABEL[origin].long}
          >
            {ORIGIN_LABEL[origin].short} {count(origin)}
          </span>
        ))}
      </p>
      {shown.length === 0 ? (
        <p className="rt-empty">The report describes no part of this screen.</p>
      ) : (
        <p className="rt-empty">
          Point at a part on the screen, or choose it here.
        </p>
      )}
      <ol className="rt-list">
        {shown.map((part) => (
          <li
            key={part.id}
            data-part={part.id}
            className={`rt-item rt-part rt-origin-${part.origin}${part.id === selectedPart ? " rt-item-selected" : ""}`}
            onMouseEnter={() => setHoverPart(part.id)}
            onMouseLeave={() => setHoverPart(null)}
          >
            <button
              type="button"
              className="rt-item-main"
              onClick={() => setSelectedPart(part.id)}
            >
              <span
                className={`rt-number${part.issue ? " rt-badge-issue" : ""}`}
              >
                {part.number}
              </span>
              <span>
                <strong>{part.component}</strong>{" "}
                <span className="rt-chip">
                  {ORIGIN_LABEL[part.origin].short}
                </span>
              </span>
            </button>
            {part.detail && <p className="rt-body">{rich(part.detail)}</p>}
            {part.issue && <p className="rt-issue">{rich(part.issue)}</p>}
            {part.storybook && (
              <a
                className="rt-link"
                href={part.storybook}
                target="_blank"
                rel="noreferrer"
              >
                Storybook ↗
              </a>
            )}
          </li>
        ))}
      </ol>
    </aside>
  );

  if (!framed) {
    // On a phone: a small bar over the screen; the list and the form open as a sheet
    return (
      <div className="rt rt-floating">
        <div className="rt-fab-bar">
          {commentMode && (
            <button
              type="button"
              className="rt-fab"
              onClick={() => setListOpen(true)}
            >
              List ({open})
            </button>
          )}
          {inspectMode && (
            <button
              type="button"
              className="rt-fab"
              onClick={() => setListOpen(true)}
            >
              Parts ({shown.length})
            </button>
          )}
          {!inspectMode && (
            <button
              type="button"
              className="rt-fab"
              aria-pressed={commentMode}
              onClick={toggleComments}
            >
              {commentMode ? "Done" : `Comment${open ? ` (${open})` : ""}`}
            </button>
          )}
          {!commentMode && parts.length > 0 && (
            <button
              type="button"
              className="rt-fab"
              aria-pressed={inspectMode}
              onClick={toggleInspector}
            >
              {inspectMode ? "Done" : "Inspect"}
            </button>
          )}
        </div>
        {(commentMode || inspectMode) && (draft || listOpen) && (
          <div className="rt-sheet">
            <div className="rt-toolbar">
              <strong className="rt-title">{config.title}</strong>
              <button
                type="button"
                className="rt-button"
                onClick={() => {
                  setDraft(null);
                  setListOpen(false);
                }}
              >
                Back to the screen
              </button>
            </div>
            {inspectMode ? inspectPanel : panel}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="rt rt-shell">
      {toolbar}
      <div className="rt-stage" ref={stage}>
        <div
          className={`rt-device${size.w <= 500 ? " rt-device-phone" : ""}`}
          style={{ width: size.w * scale, height: size.h * scale }}
        >
          <iframe
            ref={iframe}
            className="rt-frame"
            src={frameUrl}
            title={config.title}
            style={{
              width: size.w,
              height: size.h,
              transform: `scale(${scale})`,
            }}
          />
          <span
            className="rt-handle rt-handle-right"
            onPointerDown={drag("right")}
            aria-hidden="true"
          />
          <span
            className="rt-handle rt-handle-bottom"
            onPointerDown={drag("bottom")}
            aria-hidden="true"
          />
          <span
            className="rt-handle rt-handle-corner"
            onPointerDown={drag("corner")}
            aria-hidden="true"
          />
        </div>
      </div>
      {commentMode && panel}
      {inspectMode && inspectPanel}
    </div>
  );
}

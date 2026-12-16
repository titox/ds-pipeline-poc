import { Chat, ChatComment } from "./Chat";
import {
  ChangeEvent,
  FormEvent,
  KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  isStudioMessage,
  StudioMessage,
} from "../prototype/_tools/studio-link";
import { PRESETS } from "../prototype/_tools/viewport";
import { reviewConfig } from "../prototype/review.config";
import { Icon, IconName } from "./icons";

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
  /** The device the frame opens at (brief.json), one of the review tools' PRESETS ids */
  startDevice?: string;
  screens?: number;
  live?: boolean;
  /** Where the brief is built: missing counts as "claude-code", so old briefs keep their text */
  where?: "claude-code" | "studio";
  single: string | null;
  report: string | null;
  /** The report as a PDF, the one the library offers */
  pdf: string | null;
  /** True when the prototype has its own folder in docs/prototypes (not an older one in library.json) */
  ownFolder?: boolean;
  prdFile: string | null;
  /** Link to the prototype's section in the Figma Prototypes file, saved by "send <slug> to Figma" */
  figmaUrl?: string;
  /** Every version, newest first (empty before the first build or before versions existed) */
  versions?: Version[];
  /** The latest version's number */
  current?: number | null;
  /** The version this card shows, set by shownEntry */
  shown?: number;
};

/** One version of a prototype (brief.json "versions") */
type Version = {
  n: number;
  date: string;
  stamp: string;
  stamps: string[];
  note: string;
  single: string;
  pdf: string;
  figmaUrl?: string;
};

/** The entry as it looks at version n: that version's file, report and date */
const shownEntry = (entry: Entry, n?: number): Entry => {
  const version =
    entry.versions?.find((v) => v.n === (n ?? entry.current)) ?? null;
  if (!version) return entry;
  return {
    ...entry,
    single: version.single,
    pdf: version.pdf,
    updated: version.date,
    figmaUrl: version.figmaUrl ?? entry.figmaUrl,
    shown: version.n,
  };
};


/** A brief saved "In Claude Code" (or before the choice existed) is built by telling Claude to run it */
const inClaudeCode = (entry: Entry) =>
  !entry.where || entry.where === "claude-code";

/** An entry without a single file that is being built right now: the viewer shows the live dev page */
const isBuilding = (entry: Entry) =>
  !STATIC && !entry.single && Boolean(entry.live);

/** The viewer opens a built prototype, one being built, or a brief the studio builds (placeholder until it starts) */
const canView = (entry: Entry) =>
  Boolean(entry.single) ||
  (!STATIC && (Boolean(entry.live) || !inClaudeCode(entry)));

/** The words the designer pastes to Claude to build a built prototype's screens in Figma */
const figmaCommand = (slug: string) => `send ${slug} to Figma`;

type View = "library" | "new" | "viewer";

const LANGUAGES = ["Español", "English", "Català", "Português", "Français"];

type BuildModel = "sonnet" | "opus" | "fable";
const BUILD_MODELS: Record<BuildModel, string> = {
  sonnet: "Sonnet 5.5",
  opus: "Opus 5.5",
  fable: "Fable 5.2",
};

/** The form's three device choices and the brief device values each one sends */
const DEVICE_CHOICES: { id: string; label: string; ids: string[] }[] = [
  { id: "iphone", label: "iPhone", ids: ["iphone"] },
  { id: "ipad", label: "iPad", ids: ["ipad-portrait", "ipad-landscape"] },
  { id: "desktop", label: "Desktop", ids: ["desktop"] },
];

/** The run just started from the form: the chat starts that build once, and no other brief's */
type StartedBuild = { slug: string; model: BuildModel };

/** The published copy on GitHub Pages: read-only, files served next to the page, no studio server */
const STATIC = import.meta.env.VITE_STUDIO_STATIC === "1";

/** A file of a prototype; with `ofVersion`, from the version the entry shows (the PRD is shared) */
const fileUrl = (entry: Entry, name: string, ofVersion = true) => {
  const n = ofVersion ? entry.shown : undefined;
  return STATIC
    ? `files/${encodeURIComponent(entry.slug)}/${n ? `v${n}/` : ""}${encodeURIComponent(name)}`
    : `/__studio/file?slug=${encodeURIComponent(entry.slug)}&name=${encodeURIComponent(name)}${n ? `&version=${n}` : ""}`;
};

/**
 * The review tools keep one frame size per browser (localStorage "rt-size", see _tools/viewport.ts),
 * shared by every prototype on this address. A prototype with no version yet opens once at its
 * brief's start device; after that the designer's own choice in the toolbar stays.
 */
const SIZE_KEY = "rt-size";
const startSizeKey = (slug: string) => `st-start-size:${slug}`;
const useStartDevice = (entry: Entry | undefined, frameShown: boolean) => {
  const slug = entry?.slug;
  // Not built yet: no version and no single file (an older built prototype may have no versions list)
  const fresh = Boolean(entry && !(entry.versions ?? []).length && !entry.single && entry.status !== "built");
  const device = entry?.startDevice ?? entry?.devices?.[0];
  // A layout effect: it runs in the commit that inserts the frame, before the frame's page reads the size
  useLayoutEffect(() => {
    if (!slug || !fresh || !frameShown) return; // marked done only once the frame exists
    const preset = PRESETS.find((p) => p.id === device);
    if (!preset) return;
    try {
      if (localStorage.getItem(startSizeKey(slug))) return;
      localStorage.setItem(SIZE_KEY, JSON.stringify({ w: preset.w, h: preset.h }));
      localStorage.setItem(startSizeKey(slug), "1");
    } catch {
      /* storage blocked: the tools keep their own default */
    }
  }, [slug, fresh, device, frameShown]);
};

/**
 * The single file chooses its layout once, when it loads: the review tools around a frame when its
 * window is at least 30rem wide, the phone layout (prototype full-bleed, small buttons) otherwise
 * (src/prototype/main.tsx). A frame that loads before the studio has laid it out (a new frame
 * swapped in after a build while the page is busy or in the background) sees no width and keeps
 * the phone layout until a reload. This finds that case and reloads the frame once it has its size.
 */
const WIDE_PX = 480; // 30rem, the tools' own breakpoint
const reloaded = new WeakSet<HTMLIFrameElement>(); // once per frame: never a reload loop
/** Calls back once the file's tools have drawn either layout (React renders after the load event) */
const whenLaidOut = (frame: HTMLIFrameElement, then: (floating: boolean) => void) => {
  let doc: Document | null = null;
  try {
    doc = frame.contentDocument;
  } catch {
    return; // another origin: nothing to check
  }
  if (!doc?.body) return;
  const body = doc.body;
  const found = () =>
    body.querySelector(".rt-floating") ? true : body.querySelector(".rt-toolbar, .rt-frame") ? false : null;
  const now = found();
  if (now !== null) return then(now);
  const watch = new MutationObserver(() => {
    const layout = found();
    if (layout === null) return;
    watch.disconnect();
    window.clearTimeout(timer);
    then(layout);
  });
  const timer = window.setTimeout(() => watch.disconnect(), 10_000);
  watch.observe(body, { childList: true, subtree: true });
};
const reloadIfNarrowLayout = (frame: HTMLIFrameElement) => {
  if (reloaded.has(frame)) return;
  whenLaidOut(frame, (floating) => {
    if (floating) reloadWhenWide(frame);
  });
};
const reloadWhenWide = (frame: HTMLIFrameElement) => {
  // Reloaded when the page is on screen and the frame is wide enough; until then, watched
  const ready = () =>
    document.visibilityState === "visible" && frame.getBoundingClientRect().width >= WIDE_PX;
  const reload = () => {
    if (reloaded.has(frame) || !frame.isConnected || !ready()) return false;
    reloaded.add(frame);
    frame.contentWindow?.location.reload();
    return true;
  };
  if (reload()) return;
  const observer = new ResizeObserver(() => {
    if (!frame.isConnected || reload()) stop();
  });
  const onVisible = () => {
    if (!frame.isConnected || reload()) stop();
  };
  const stop = () => {
    observer.disconnect();
    document.removeEventListener("visibilitychange", onVisible);
  };
  observer.observe(frame);
  document.addEventListener("visibilitychange", onVisible);
};

const day = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

/** Open comments per prototype, read from the shared comment service when it is set up */
async function openComments(ids: string[]): Promise<Record<string, number>> {
  const { supabaseUrl, supabaseKey } = reviewConfig;
  if (!supabaseUrl || !supabaseKey || ids.length === 0) return {};
  const headers: Record<string, string> = { apikey: supabaseKey };
  if (!supabaseKey.startsWith("sb_"))
    headers.Authorization = `Bearer ${supabaseKey}`;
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
  const [started, setStarted] = useState<StartedBuild | null>(null);
  const [shownVersions, setShownVersions] = useState<Record<string, number>>(
    {},
  );
  const show = useCallback(
    (slug: string, n: number) =>
      setShownVersions((was) => ({ ...was, [slug]: n })),
    [],
  );

  // The library alone, without the comment counts: the light read the viewer polls with.
  // The state changes only when something the studio shows changed, so a poll that finds
  // nothing new re-renders nothing and tells the open file nothing.
  const seen = useRef("");
  const loading = useRef(0);
  const loadEntries = useCallback(async (): Promise<Entry[] | null> => {
    loading.current += 1;
    try {
      const response = await fetch(
        STATIC ? "library.json" : "/__studio/library",
      );
      if (!response.ok)
        throw new Error(`The studio server answered ${response.status}.`);
      const entries: Entry[] = await response.json();
      const key = JSON.stringify(entries);
      if (key !== seen.current) {
        seen.current = key;
        setLibrary(entries);
      }
      setError("");
      return entries;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? `${cause.message} Is the prototype server running?`
          : String(cause),
      );
      return null;
    } finally {
      loading.current -= 1;
    }
  }, []);
  // The poll skips a tick while a read is still in flight
  const poll = useCallback(async () => {
    if (loading.current === 0) await loadEntries();
  }, [loadEntries]);

  const load = useCallback(async () => {
    try {
      const entries = await loadEntries();
      if (!entries) return;
      setComments(
        await openComments(entries.map((entry) => entry.prototype)).catch(
          () => ({}),
        ),
      );
    } catch {
      // the library list already says what went wrong
    }
  }, [loadEntries]);

  useEffect(() => {
    load();
  }, [load]);

  // The first-build start belongs to the run just begun: leaving the viewer or opening another slug ends it
  useEffect(() => {
    if (started && (view !== "viewer" || viewing !== started.slug))
      setStarted(null);
  }, [started, view, viewing]);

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
          <button
            type="button"
            className="st-name st-home"
            onClick={() => {
              setStarted(null);
              setView("library");
              void load(); // a version may have been built in the viewer
            }}
          >
            <span aria-hidden="true">‹</span> Prototype studio
            <span className="st-visually-hidden">: back to the library</span>
          </button>
        )}
        {STATIC ? (
          <p className="st-meta st-new">
            Read-only gallery. New prototypes are made in the local studio.
          </p>
        ) : (
          <button
            type="button"
            className="st-button st-primary st-new"
            aria-current={view === "new" ? "page" : undefined}
            onClick={() => setView("new")}
          >
            <span aria-hidden="true">+</span> New prototype
          </button>
        )}
      </header>
      {error && <p className="st-error">{error}</p>}
      <main className={`st-main st-main-${view}`}>
        {view === "library" && (
          <Library
            library={library}
            comments={comments}
            shownVersions={shownVersions}
            onShow={show}
            onOpen={open}
            onNew={() => setView("new")}
            onChanged={load}
          />
        )}
        {view === "new" && (
          <NewPrototype
            onSaved={load}
            onStart={async (slug, model) => {
              // The viewer needs the new entry in the library before it can open on it
              await loadEntries();
              setStarted({ slug, model });
              setViewing(slug);
              setView("viewer");
            }}
          />
        )}
        {view === "viewer" && (
          <Viewer
            library={library}
            slug={viewing}
            started={started}
            shownVersions={shownVersions}
            onChoose={setViewing}
            onShowVersion={show}
            onChanged={load}
            onPoll={poll}
          />
        )}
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
      <button
        type="button"
        className={className}
        aria-label={tip}
        onClick={link.onClick}
      >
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

/** One item of the "More actions" menu: an icon and a label, as a link or a button */
type MenuItem = {
  icon: IconName;
  label: string;
  href?: string;
  download?: string;
  target?: string;
  onSelect?: () => void;
  danger?: boolean;
};

/** The "More actions" (kebab) menu: opens below its button, or above when there is no room below */
/** A menu opened by a button: placement fixed to the window (flips above when there is no room
 * below), focus on the first item, arrow keys, Esc back to the button, closes on outside click,
 * scroll and resize. Shared by "More actions" and the version menu. */
function usePopupMenu() {
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<{ top: number; left: number }>();
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const items = () =>
    Array.from(
      menu.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [],
    );
  const close = (refocus: boolean) => {
    setOpen(false);
    setPlace(undefined);
    if (refocus) button.current?.focus();
  };

  // Fixed to the window, so no row, card or scrolling table can cover or cut it. It opens below
  // the button, and flips above it when there is no room below.
  useLayoutEffect(() => {
    if (!open || !menu.current || !button.current) return;
    const at = button.current.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = menu.current;
    const gap = 6;
    const up =
      window.innerHeight - at.bottom < height + gap + 8 &&
      at.top > height + gap + 8;
    setPlace({
      top: up ? at.top - gap - height : at.bottom + gap,
      // Ends at the button's right edge; starts at its left edge when that would leave the window
      left:
        at.right - width >= 8
          ? at.right - width
          : Math.min(at.left, window.innerWidth - width - 8),
    });
  }, [open]);

  // The first item takes focus once the menu is placed (a hidden menu cannot take focus)
  useEffect(() => {
    if (open && place) items()[0]?.focus();
  }, [open, place]);

  // Scrolling or resizing the window closes the menu rather than leaving it behind
  useEffect(() => {
    if (!open) return;
    const onMove = () => close(false);
    window.addEventListener("resize", onMove);
    document.addEventListener("scroll", onMove, true);
    return () => {
      window.removeEventListener("resize", onMove);
      document.removeEventListener("scroll", onMove, true);
    };
  }, [open]);

  // A click outside or focus leaving the menu closes it
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const onMenuKey = (event: ReactKeyboardEvent) => {
    const list = items();
    const at = list.indexOf(document.activeElement as HTMLElement);
    const move = (to: number) => {
      event.preventDefault();
      list[(to + list.length) % list.length]?.focus();
    };
    if (event.key === "ArrowDown") move(at + 1);
    else if (event.key === "ArrowUp") move(at - 1);
    else if (event.key === "Home") move(0);
    else if (event.key === "End") move(list.length - 1);
    else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") close(false);
  };

  return { open, setOpen, close, place, wrap, button, menu, onMenuKey };
}

function ActionMenu({ groups }: { groups: MenuItem[][] }) {
  const { open, setOpen, close, place, wrap, button, menu, onMenuKey } =
    usePopupMenu();

  const visible = groups.filter((group) => group.length > 0);
  if (visible.length === 0) return null;
  return (
    <div
      className="st-menu-wrap"
      ref={wrap}
      onBlur={(event) => {
        if (!wrap.current?.contains(event.relatedTarget as Node)) close(false);
      }}
    >
      <button
        type="button"
        ref={button}
        className="st-icon-button"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <Icon name="more" />
        {!open && (
          <span className="st-tip" aria-hidden="true">
            More actions
          </span>
        )}
      </button>
      {open && (
        <div
          className="st-menu"
          style={
            place
              ? { top: place.top, left: place.left }
              : { visibility: "hidden" }
          }
          role="menu"
          aria-label="More actions"
          ref={menu}
          onKeyDown={onMenuKey}
        >
          {visible.map((group, index) => (
            <div key={index} role="group" className="st-menu-group">
              {group.map((item) => {
                const className = `st-menu-item${item.danger ? " st-menu-danger" : ""}`;
                const body = (
                  <>
                    <Icon name={item.icon} />
                    <span>{item.label}</span>
                  </>
                );
                return item.onSelect ? (
                  <button
                    key={item.label}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    className={className}
                    onClick={() => {
                      close(false);
                      item.onSelect?.();
                    }}
                  >
                    {body}
                  </button>
                ) : (
                  <a
                    key={item.label}
                    role="menuitem"
                    tabIndex={-1}
                    className={className}
                    href={item.href}
                    download={item.download}
                    target={item.target}
                    rel={item.target ? "noreferrer" : undefined}
                    onClick={() => close(false)}
                  >
                    {body}
                  </a>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** The actions of one prototype, the same in both views: the "More actions" menu, then the viewer */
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
  const figma: MenuItem[] = [];
  // The section with the prototype's frames, saved by "send <slug> to Figma"
  if (entry.figmaUrl)
    figma.push({
      icon: "figma",
      label: "Open in Figma",
      href: entry.figmaUrl,
      target: "_blank",
    });
  if (!STATIC && entry.single)
    figma.push({
      icon: "upload",
      label: entry.figmaUrl ? "Send to Figma again" : "Send to Figma",
      onSelect: () => onFigma(entry),
    });
  const files: MenuItem[] = [];
  if (entry.pdf)
    files.push({
      icon: "pdf",
      label: "Download the report (PDF)",
      href: fileUrl(entry, entry.pdf),
      download: `${entry.slug}-report.pdf`,
    });
  if (entry.single)
    files.push({
      icon: "code",
      label: "Download the HTML file",
      href: fileUrl(entry, entry.single),
      download: entry.single,
    });
  if (entry.prdFile)
    files.push({
      icon: "document",
      label: "Download the PRD (Markdown)",
      href: fileUrl(entry, entry.prdFile, false),
      download: `${entry.slug}-prd.md`,
    });
  // The live dev version only while a brief is being built; afterwards the file is the reference
  if (!STATIC && !entry.single && entry.live)
    files.push({
      icon: "code",
      label: "Open work in progress",
      href: "/prototype.html",
      target: "_blank",
    });
  const remove: MenuItem[] = STATIC
    ? []
    : [
        {
          icon: "trash",
          label: "Remove…",
          danger: true,
          onSelect: () => onRemove(entry),
        },
      ];

  return (
    <div className="st-actions">
      <ActionMenu groups={[figma, files, remove]} />
      {canView(entry) && (
        <IconAction
          icon="monitor"
          tip="Open in viewer"
          primary
          onClick={() => onOpen(entry)}
        />
      )}
    </div>
  );
}

/** Asks before removing: a prototype's own folder goes to the macOS Trash; an older one only leaves the list */
function RemoveDialog({
  entry,
  onClose,
}: {
  entry: Entry;
  onClose: (removed: boolean) => void;
}) {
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
      if (!response.ok)
        throw new Error(
          body.error ?? `The studio server answered ${response.status}.`,
        );
      onClose(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
      setBusy(false);
    }
  };
  return (
    <dialog
      ref={dialog}
      className="st-dialog"
      onCancel={() => onClose(false)}
      aria-labelledby="st-remove-title"
    >
      <h2 id="st-remove-title">Remove “{entry.title}”?</h2>
      <p>
        {entry.ownFolder
          ? "Its folder (brief, PRD, files and report) goes to the Trash. You can put it back from the Trash in Finder."
          : "It leaves the library. Its files stay where they are, in an older folder that holds other documents too."}{" "}
        Its comments stay in the comment service.
      </p>
      {error && <p className="st-error">{error}</p>}
      <div className="st-dialog-actions">
        <button
          type="button"
          className="st-button"
          onClick={() => onClose(false)}
          autoFocus
        >
          Cancel
        </button>
        <button
          type="button"
          className="st-button st-danger"
          onClick={remove}
          disabled={busy}
        >
          Remove
        </button>
      </div>
    </dialog>
  );
}

/** Copies the command and reminds the designer what Claude needs: the Prototypes file open, with the Desktop Bridge plugin running */
function FigmaNotice({
  entry,
  onClose,
}: {
  entry: Entry;
  onClose: () => void;
}) {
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
    <dialog
      ref={dialog}
      className="st-dialog"
      onCancel={onClose}
      aria-labelledby="st-figma-title"
    >
      <h2 id="st-figma-title">Send “{entry.title}” to Figma</h2>
      <p>Before you paste the command to Claude:</p>
      <ol className="st-steps">
        <li>Open the Prototypes file in Figma.</li>
        <li>
          Run the Desktop Bridge plugin in it (Plugins, Development, Figma
          Desktop Bridge).
        </li>
        <li>Paste this to Claude:</li>
      </ol>
      <p className="st-copy">
        <code>{line}</code>
        <button type="button" className="st-button" onClick={copy}>
          {copied ? "Copied" : "Copy"}
        </button>
      </p>
      <p className="st-meta">
        If the plugin is not running, Claude stops and tells you before building
        anything.
      </p>
      <div className="st-dialog-actions">
        <button type="button" className="st-button" onClick={onClose} autoFocus>
          Close
        </button>
      </div>
    </dialog>
  );
}

/** "v3 ▾": the versions of a prototype, newest first; picking one changes what this card opens and downloads */
function VersionMenu({
  entry,
  shown,
  onShow,
}: {
  entry: Entry;
  shown: number;
  onShow: (n: number) => void;
}) {
  const { open, setOpen, close, place, wrap, button, menu, onMenuKey } =
    usePopupMenu();
  const versions = entry.versions ?? [];
  if (versions.length === 0) return null;
  return (
    <div
      className="st-menu-wrap"
      ref={wrap}
      onBlur={(event) => {
        if (!wrap.current?.contains(event.relatedTarget as Node)) close(false);
      }}
    >
      <button
        type="button"
        ref={button}
        className="st-version"
        aria-label={`Version ${shown} of ${versions[0].n}, choose a version`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? close(false) : setOpen(true))}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        v{shown} <span aria-hidden="true">▾</span>
      </button>
      {open && (
        <div
          className="st-menu"
          style={
            place
              ? { top: place.top, left: place.left }
              : { visibility: "hidden" }
          }
          role="menu"
          aria-label={`Versions of ${entry.title}`}
          ref={menu}
          onKeyDown={onMenuKey}
        >
          {versions.map((version) => (
            <button
              key={version.n}
              type="button"
              role="menuitemradio"
              aria-checked={version.n === shown}
              tabIndex={-1}
              className="st-menu-item st-version-item"
              onClick={() => {
                close(true);
                onShow(version.n);
              }}
            >
              <span className="st-version-tick" aria-hidden="true">
                {version.n === shown ? "✓" : ""}
              </span>
              <span>
                <strong>v{version.n}</strong> · {day(version.date)}
                <br />
                <span className="st-meta">{version.note}</span>
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Library({
  library,
  comments,
  shownVersions,
  onShow,
  onOpen,
  onNew,
  onChanged,
}: {
  library: Entry[];
  comments: Record<string, number>;
  /** The version each card shows, when not the latest (not saved: a reload shows the latest) */
  shownVersions: Record<string, number>;
  onShow: (slug: string, n: number) => void;
  onOpen: (entry: Entry) => void;
  onNew: () => void;
  onChanged: () => void;
}) {
  const [layout, setLayout] = useState<Layout>(savedLayout);
  const [removing, setRemoving] = useState<Entry | null>(null);
  const [figma, setFigma] = useState<Entry | null>(null);
  /** A click on the card or row opens the prototype; clicks on its own buttons, links and menus keep their action */
  const openFromSurface = (event: React.MouseEvent, entry: Entry) => {
    if ((event.target as HTMLElement).closest("button, a, input, select, [role='menu'], dialog")) return;
    if (window.getSelection()?.toString()) return;
    if (!canView(entry)) return;
    onOpen(entry);
  };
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
        {!STATIC && (
          <button
            type="button"
            className="st-button st-primary"
            onClick={onNew}
          >
            New prototype
          </button>
        )}
      </div>
    );
  }

  const devices = (entry: Entry) =>
    (entry.devices ?? [])
      .map((id) => PRESETS.find((preset) => preset.id === id)?.label ?? id)
      .join(" · ");
  // Only a brief is marked: a prototype in the library is otherwise built
  const brief = (entry: Entry) =>
    entry.single ? null : (
      <span className="st-chip">
        {isBuilding(entry) ? "Building…" : "Brief"}
      </span>
    );
  const date = (entry: Entry) =>
    entry.single ? day(entry.updated) : day(entry.created);
  const open = (entry: Entry) => comments[entry.prototype] ?? 0;
  // An older version is on show: say so, so nobody reviews it by accident
  const behind = (entry: Entry) => {
    const latest = entry.versions?.[0]?.n;
    return entry.shown && latest && entry.shown !== latest ? (
      <p className="st-behind">
        Viewing v{entry.shown} of {latest}
      </p>
    ) : null;
  };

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
      <section className="st-hero" aria-labelledby="st-hero-title">
        <p className="st-eyebrow">Library · {library.length} prototypes</p>
        <h2 id="st-hero-title" className="st-display">
          From PRD to clickable prototype
        </h2>
      </section>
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
          {library.map((base) => {
            const entry = shownEntry(base, shownVersions[base.slug]);
            const built = Boolean(entry.single);
            return (
              <li key={entry.slug} className="st-card st-openable" onClick={(e) => openFromSurface(e, entry)}>
                <div className="st-card-head">
                  <strong>{entry.title}</strong>
                  {brief(entry)}
                  {entry.shown && (
                    <VersionMenu
                      entry={entry}
                      shown={entry.shown}
                      onShow={(n) => onShow(entry.slug, n)}
                    />
                  )}
                </div>
                {behind(entry)}
                <p className="st-meta">
                  {built
                    ? `Updated ${date(entry)}`
                    : `Brief saved ${date(entry)}`}
                  {entry.screens ? ` · ${entry.screens} screens` : ""}
                  {built
                    ? ` · ${open(entry)} open comment${open(entry) === 1 ? "" : "s"}`
                    : ""}
                </p>
                {devices(entry) && <p className="st-meta">{devices(entry)}</p>}
                {!built && inClaudeCode(entry) && (
                  <p className="st-hint">
                    Tell Claude: <code>run the brief {entry.slug}</code>
                  </p>
                )}
                <Actions
                  entry={entry}
                  onOpen={onOpen}
                  onRemove={setRemoving}
                  onFigma={setFigma}
                />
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
                <th scope="col">Version</th>
                <th scope="col">Updated</th>
                <th scope="col" className="st-center">
                  Screens
                </th>
                <th scope="col" className="st-center">
                  Comments
                </th>
                <th scope="col">Devices</th>
                <th scope="col" className="st-end">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {library.map((base) => {
                const entry = shownEntry(base, shownVersions[base.slug]);
                return (
                  <tr key={entry.slug} className="st-openable" onClick={(e) => openFromSurface(e, entry)}>
                    <th scope="row">
                      <span className="st-row-name">
                        {entry.title}
                        {brief(entry)}
                      </span>
                      {!entry.single && inClaudeCode(entry) && (
                        <small className="st-row-hint">
                          Tell Claude: <code>run the brief {entry.slug}</code>
                        </small>
                      )}
                    </th>
                    <td className="st-nowrap">
                      {entry.shown ? (
                        <>
                          <VersionMenu
                            entry={entry}
                            shown={entry.shown}
                            onShow={(n) => onShow(entry.slug, n)}
                          />
                          {behind(entry)}
                        </>
                      ) : (
                        "–"
                      )}
                    </td>
                    <td className="st-nowrap">{date(entry)}</td>
                    <td className="st-center">{entry.screens ?? "–"}</td>
                    <td className="st-center">
                      {entry.single ? open(entry) : "–"}
                    </td>
                    <td>{devices(entry) || "–"}</td>
                    <td className="st-end">
                      <Actions
                        entry={entry}
                        onOpen={onOpen}
                        onRemove={setRemoving}
                        onFigma={setFigma}
                      />
                    </td>
                  </tr>
                );
              })}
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
  started,
  shownVersions,
  onChoose,
  onShowVersion,
  onChanged,
  onPoll,
}: {
  library: Entry[];
  slug: string;
  /** The run just started from the form, if any */
  started: StartedBuild | null;
  shownVersions: Record<string, number>;
  onChoose: (slug: string) => void;
  onShowVersion: (slug: string, n: number) => void;
  onChanged: () => void;
  /** The light read of the library alone, for the 3 s poll */
  onPoll: () => Promise<unknown>;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  // Built prototypes, plus the ones being built or waiting for the studio to start them
  const built = useMemo(() => library.filter(canView), [library]);
  const found = built.find((e) => e.slug === slug) ?? built[0];
  const shownN = found ? shownVersions[found.slug] : undefined;
  // Kept stable between renders, so the file is told again only when the prototype or version changes
  const entry = useMemo(
    () => (found ? shownEntry(found, shownN) : found),
    [found, shownN],
  );
  const shownSlug = entry?.slug;
  // No single file yet: the live dev page while Claude builds, a placeholder before it starts
  const building = entry ? isBuilding(entry) : false;
  const waiting = entry ? !entry.single : false;
  useStartDevice(entry, Boolean(entry) && !(waiting && !building));
  // Files built with the version menu in their own toolbar say so in their hello;
  // older files get the studio's slim version bar instead
  const [controls, setControls] = useState(false);
  // The changes chat: one panel at a time with the file's comments
  const [chatOpen, setChatOpen] = useState(false);
  const [fixed, setFixed] = useState<ChatComment | null>(null);
  const [gateScreen, setGateScreen] = useState<string | null>(null);
  // Comments sent to the chat, so the file can mark them "In the chat"
  const [inChat, setInChat] = useState<string[]>([]);
  useEffect(() => setInChat([]), [shownSlug]);
  const openChat = useCallback((open: boolean) => {
    setChatOpen(open);
    if (open)
      frame.current?.contentWindow?.postMessage(
        { rtStudio: true, type: "closePanel" } satisfies StudioMessage,
        "*",
      );
  }, []);
  const versions = useMemo(
    () =>
      (entry?.versions ?? []).map((v) => ({ n: v.n, stamps: v.stamps ?? [] })),
    [entry?.versions],
  );

  // A prototype being built, or just started from the form, opens with the chat beside it
  const startedHere = Boolean(started && started.slug === shownSlug);
  useEffect(() => {
    if (building || startedHere) openChat(true);
  }, [building, startedHere, shownSlug, openChat]);
  // Until the file exists the list is re-read every 3 s: "live" starts the dev page,
  // and the single file takes over when the build ends
  useEffect(() => {
    if (!waiting || STATIC) return;
    let timer = 0;
    let stopped = false;
    const tick = async () => {
      await onPoll();
      if (!stopped) timer = window.setTimeout(tick, 3000);
    };
    timer = window.setTimeout(tick, 3000);
    return () => {
      stopped = true;
      window.clearTimeout(timer);
    };
  }, [waiting, shownSlug, onPoll]);

  // The single file's title becomes a menu of the built prototypes: it says hello, the studio
  // answers with the list, and a pick comes back as "choose". The local studio also sends the
  // versions and the comments already in the chat, and takes "fix" from the file into the chat.
  useEffect(() => {
    if (!entry) return;
    const tell = (message: StudioMessage) =>
      frame.current?.contentWindow?.postMessage(message, "*");
    const answer = () => {
      tell({
        rtStudio: true,
        type: "prototypes",
        current: entry.slug,
        items: built.map((e) => ({
          slug: e.slug,
          title: e.title,
          date: e.single ? `File of ${day(e.updated)}` : "Being built",
        })),
        version: entry.shown
          ? {
              shown: entry.shown,
              list: (entry.versions ?? []).map((v) => ({
                n: v.n,
                date: day(v.date),
                note: v.note,
              })),
            }
          : undefined,
        changes: undefined, // the chat replaces the toolbar Changes button
      });
      if (!STATIC)
        tell({
          rtStudio: true,
          type: "changes",
          pendingCommentIds: inChat,
          versions,
        });
    };
    const onMessage = (event: MessageEvent) => {
      if (
        event.source !== frame.current?.contentWindow ||
        !isStudioMessage(event.data)
      )
        return;
      if (event.data.type === "hello") {
        setControls(event.data.controls === true);
        answer();
      }
      if (event.data.type === "chooseVersion")
        onShowVersion(entry.slug, event.data.n);
      if (event.data.type === "toggleChanges" && !STATIC)
        openChat(!chatOpen);
      if (event.data.type === "choose") onChoose(event.data.slug);
      if (event.data.type === "panel" && event.data.open) setChatOpen(false);
      if (event.data.type === "fix" && !STATIC) {
        const { comment } = event.data;
        setFixed({
          id: comment.id,
          author: comment.author,
          body: comment.body,
          screen: comment.screen,
        });
        setInChat((ids) => (ids.includes(comment.id) ? ids : [...ids, comment.id]));
        openChat(true);
      }
    };
    window.addEventListener("message", onMessage);
    answer();
    return () => window.removeEventListener("message", onMessage);
  }, [entry, built, onChoose, onShowVersion, inChat, versions, openChat, chatOpen]);

  if (!entry)
    return <p className="st-empty">No prototype has been built yet.</p>;
  // The dev page has the same review tools as the single file
  // During a first build the live frame opens at the screen of the newest gate card
  const src = entry.single
    ? fileUrl(entry, entry.single)
    : gateScreen
      ? `/prototype.html?screen=${encodeURIComponent(gateScreen)}`
      : "/prototype.html";
  const latest = entry.versions?.[0]?.n ?? null;
  return (
    <div className={`st-viewer${controls || !entry.shown ? " st-viewer-nobar" : ""}`}>
      {!controls && entry.shown && (
        <div className="st-viewer-bar">
          <span className="st-meta">
            {entry.title} · v{entry.shown}
            {latest && latest !== entry.shown ? ` of ${latest}` : ""}
          </span>
        </div>
      )}
      {waiting && !building ? (
        <p className="st-empty">
          The first screen appears here once Claude starts building.
        </p>
      ) : (
        <iframe
          ref={frame}
          key={src}
          className="st-frame"
          src={src}
          title={entry.title}
          onLoad={(event) => reloadIfNarrowLayout(event.currentTarget)}
        />
      )}
      {!STATIC && (
        <Chat
          key={entry.slug}
          slug={entry.slug}
          title={entry.title}
          version={entry.shown ?? null}
          firstBuild={
            started && started.slug === entry.slug
              ? { model: started.model }
              : undefined
          }
          latest={latest}
          open={chatOpen}
          onOpenChange={openChat}
          incoming={fixed}
          onGateScreen={setGateScreen}
          onBuilt={(n) => {
            onChanged(); // the library learns about the new version
            onShowVersion(entry.slug, n);
          }}
        />
      )}
    </div>
  );
}

function NewPrototype({
  onSaved,
  onStart,
}: {
  onSaved: () => Promise<void> | void;
  /** In the studio: the brief is saved, open the viewer on it and start the build with this model */
  onStart: (slug: string, model: BuildModel) => Promise<void>;
}) {
  const [title, setTitle] = useState("");
  const [prd, setPrd] = useState("");
  const [choices, setChoices] = useState<string[]>(["iphone"]);
  const [startDevice, setStartDevice] = useState("");
  const [language, setLanguage] = useState("");
  const [flows, setFlows] = useState("");
  const [modelScreen, setModelScreen] = useState("");
  const [where, setWhere] = useState<"studio" | "claude-code">("studio");
  const [model, setModel] = useState<BuildModel>("sonnet");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState<Entry | null>(null);

  // The brief's device values, in the order of the choices
  const devices = DEVICE_CHOICES.filter((c) => choices.includes(c.id)).flatMap(
    (c) => c.ids,
  );

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setPrd(await file.text());
  };

  const toggle = (id: string) =>
    setChoices((was) =>
      was.includes(id) ? was.filter((c) => c !== id) : [...was, id],
    );

  const inStudio = where === "studio";
  const ready = prd.trim() !== "" && devices.length > 0 && !busy;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!ready) return;
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/__studio/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prd,
          brief: {
            // Empty: the server takes the PRD's first heading
            title: title.trim(),
            devices,
            startDevice: devices.includes(startDevice) ? startDevice : devices[0],
            language, // empty: read from the PRD
            flows: flows
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean),
            modelScreen: modelScreen.trim(),
            where,
          },
        }),
      });
      const body = await response.json();
      if (!response.ok)
        throw new Error(
          body.error ?? `The studio server answered ${response.status}.`,
        );
      if (inStudio) {
        await onStart(body.slug, model);
      } else {
        setSaved(body);
        await onSaved();
      }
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
        <p>“{saved.title}” is in the library. To start, tell Claude:</p>
        <p className="st-copy">
          <code>{line}</code>
          <button
            type="button"
            className="st-button"
            onClick={() => navigator.clipboard.writeText(line)}
          >
            Copy
          </button>
        </p>
        <p className="st-meta">
          Claude starts at gate 1, the mapping table, and asks only what the
          brief does not answer.
        </p>
        <button
          type="button"
          className="st-button"
          onClick={() => setSaved(null)}
        >
          Another prototype
        </button>
      </div>
    );
  }

  return (
    <form className="st-form" onSubmit={submit}>
      <header className="st-hero">
        <p className="st-eyebrow">New prototype</p>
        <h2 className="st-display">Start from a PRD</h2>
      </header>
      <fieldset>
        <legend>PRD</legend>
        <label>
          Paste the PRD here
          <textarea
            value={prd}
            onChange={(e) => setPrd(e.target.value)}
            rows={10}
            required
          />
        </label>
        <label className="st-file">
          Or load a file (.md or .txt)
          <input
            type="file"
            accept=".md,.markdown,.txt,text/plain,text/markdown"
            onChange={upload}
          />
        </label>
      </fieldset>

      <fieldset>
        <legend>Devices</legend>
        <div className="st-options">
          {DEVICE_CHOICES.map((choice) => (
            <label
              key={choice.id}
              className="st-option"
              htmlFor={`st-device-${choice.id}`}
            >
              <input
                id={`st-device-${choice.id}`}
                type="checkbox"
                checked={choices.includes(choice.id)}
                onChange={() => toggle(choice.id)}
              />
              {choice.label}
            </label>
          ))}
        </div>
        {devices.length === 0 && (
          <p className="st-meta">Choose at least one device.</p>
        )}
      </fieldset>

      <fieldset>
        <legend>Where</legend>
        <div className="st-options">
          <label className="st-option" htmlFor="st-where-studio">
            <input
              id="st-where-studio"
              type="radio"
              name="where"
              value="studio"
              checked={inStudio}
              onChange={() => setWhere("studio")}
            />
            <span>In the studio</span>
          </label>
          <label className="st-option" htmlFor="st-where-claude-code">
            <input
              id="st-where-claude-code"
              type="radio"
              name="where"
              value="claude-code"
              checked={!inStudio}
              onChange={() => setWhere("claude-code")}
            />
            <span>In Claude Code</span>
          </label>
        </div>
        {inStudio && (
          <label>
            Model
            <select
              value={model}
              onChange={(e) => setModel(e.target.value as BuildModel)}
            >
              {(Object.keys(BUILD_MODELS) as BuildModel[]).map((key) => (
                <option key={key} value={key}>
                  {BUILD_MODELS[key]}
                </option>
              ))}
            </select>
          </label>
        )}
      </fieldset>

      <details className="st-more">
        <summary>More options</summary>
        <fieldset>
          <legend>Title, language, flows</legend>
          <label>
            Title
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
            />
            <small>
              Empty: the PRD's first heading. Shown in the prototype's toolbar
              and in the library.
            </small>
          </label>
          <label>
            Language of the prototype
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="">From the PRD</option>
              {LANGUAGES.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Main flows, in order (one per line)
            <textarea
              value={flows}
              onChange={(e) => setFlows(e.target.value)}
              rows={4}
            />
            <small>Leave empty to let Claude take them from the PRD.</small>
          </label>
          <label>
            Model screen for gate 2
            <input
              value={modelScreen}
              onChange={(e) => setModelScreen(e.target.value)}
            />
            <small>
              The screen built first and alone. Empty: Claude picks the
              simplest one.
            </small>
          </label>
          <label>
            Build and review first at
            <select
              value={devices.includes(startDevice) ? startDevice : devices[0] ?? ""}
              onChange={(e) => setStartDevice(e.target.value)}
              disabled={devices.length === 0}
            >
              {PRESETS.filter((preset) => devices.includes(preset.id)).map(
                (preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.label}
                  </option>
                ),
              )}
            </select>
            <small>Starts on the first device ticked unless you change it.</small>
          </label>
        </fieldset>
      </details>

      {error && <p className="st-error">{error}</p>}
      <button type="submit" className="st-button st-primary" disabled={!ready}>
        {inStudio ? "Start building" : "Save brief"}
      </button>
    </form>
  );
}

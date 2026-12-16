import { KeyboardEvent, ReactNode, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { isStudioMessage, StudioItem, StudioMessage, StudioVersions } from "./studio-link";

// The prototype's title in the toolbar. Inside the Prototype studio it opens a list of the
// studio's prototypes (title, and the date of its file on a second line); picking one switches
// the studio to it. Next to it, the version on show ("v2"), a menu when there are several, and in
// the local studio a Changes button that opens the studio's Changes panel. Anywhere else the
// title is plain text and the rest is not shown.

const inStudio = window.parent !== window;

const tell = (message: StudioMessage) => window.parent.postMessage(message, "*");

type StudioState = {
  items: StudioItem[];
  current: string;
  version?: StudioVersions;
  changes?: { count: number; open: boolean };
};

// One listener for the whole file; the title and the Changes button both read it
let state: StudioState = { items: [], current: "" };
const listeners = new Set<() => void>();
if (inStudio) {
  window.addEventListener("message", (event) => {
    if (event.source !== window.parent || !isStudioMessage(event.data)) return;
    if (event.data.type !== "prototypes") return;
    const { items, current, version, changes } = event.data;
    state = { items, current, version, changes };
    listeners.forEach((listener) => listener());
  });
}
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
const useStudio = () => useSyncExternalStore(subscribe, () => state);

type Option = { key: string; name: ReactNode; detail?: string; checked: boolean; pick: () => void };

/** A button that opens a menu of options (radio items), with the keys of a menu */
function SwitchMenu({
  label,
  tip,
  className,
  children,
  options,
}: {
  label: string;
  tip: string;
  className?: string;
  children: ReactNode;
  options: Option[];
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // Focus goes to the chosen option when the list opens; a click outside closes it
  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!list.current?.contains(target) && !button.current?.contains(target)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  // Arrows move through the list, Home and End jump, Esc and Tab close it.
  // The keys stop here, so Esc does not also leave comment mode.
  const onKey = (event: KeyboardEvent) => {
    const items = Array.from(list.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []);
    const at = items.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => items[(i + items.length) % items.length]?.focus();
    const moves: Record<string, () => void> = {
      ArrowDown: () => go(at + 1),
      ArrowUp: () => go(at - 1),
      Home: () => go(0),
      End: () => go(items.length - 1),
      Escape: close,
    };
    if (event.key === "Tab") return setOpen(false);
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    event.stopPropagation();
    move();
  };

  return (
    <div className={`rt-switch${className ? ` ${className}` : ""}`}>
      <button
        ref={button}
        type="button"
        className="rt-switch-button"
        aria-haspopup="menu"
        aria-expanded={open}
        title={tip}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {children}
        <svg className="rt-switch-arrow" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      </button>
      {open && (
        <div ref={list} className="rt-switch-list" role="menu" aria-label={label} onKeyDown={onKey}>
          {options.map((option) => (
            <button
              key={option.key}
              type="button"
              role="menuitemradio"
              aria-checked={option.checked}
              className="rt-switch-item"
              onClick={() => {
                close();
                if (!option.checked) option.pick();
              }}
            >
              <span className="rt-switch-name">{option.name}</span>
              {option.detail && <span className="rt-switch-date">{option.detail}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function StudioTitle({ title }: { title: string }) {
  const { items, current, version } = useStudio();

  // Said once the listener above is in place; the studio answers with "prototypes"
  useEffect(() => {
    if (inStudio) tell({ rtStudio: true, type: "hello", controls: true });
  }, []);

  const name =
    items.length < 2 ? (
      <strong className="rt-title-text" title={title}>
        {title}
      </strong>
    ) : (
      <SwitchMenu
        label="Prototypes"
        tip="Change the prototype"
        className="rt-title-menu"
        options={items.map((item) => ({
          key: item.slug,
          name: item.title,
          detail: item.date,
          checked: item.slug === current,
          pick: () => tell({ rtStudio: true, type: "choose", slug: item.slug }),
        }))}
      >
        <strong>{title}</strong>
      </SwitchMenu>
    );

  const latest = version ? Math.max(...version.list.map((v) => v.n)) : 0;
  const versionLabel = version && (
    <>
      v{version.shown}
      {version.shown !== latest && <span className="rt-title-version-of"> of {latest}</span>}
    </>
  );

  return (
    <div className="rt-title">
      {name}
      {version &&
        (version.list.length < 2 ? (
          <span className="rt-title-version">{versionLabel}</span>
        ) : (
          <SwitchMenu
            label="Versions"
            tip="Change the version"
            className="rt-title-version-menu"
            options={version.list.map((v) => ({
              key: String(v.n),
              // Same look as the version menu on the studio's cards: "v4 · date", the note below
              name: (
                <>
                  v{v.n} <span className="rt-switch-when">· {v.date}</span>
                </>
              ),
              detail: v.note,
              checked: v.n === version.shown,
              pick: () => tell({ rtStudio: true, type: "chooseVersion", n: v.n }),
            }))}
          >
            <span className="rt-title-version">{versionLabel}</span>
          </SwitchMenu>
        ))}
    </div>
  );
}

/** Opens and closes the studio's Changes panel; only in the local studio */
export function StudioChanges() {
  const { changes } = useStudio();
  if (!changes) return null;
  return (
    <button
      type="button"
      className="rt-button rt-comment-button"
      aria-pressed={changes.open}
      title="Changes for the next version"
      onClick={() => tell({ rtStudio: true, type: "toggleChanges" })}
    >
      Changes
      {changes.count > 0 && <span className="rt-count">{changes.count}</span>}
    </button>
  );
}

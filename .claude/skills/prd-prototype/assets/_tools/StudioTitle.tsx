import { KeyboardEvent, useEffect, useRef, useState } from "react";
import { isStudioMessage, StudioItem, StudioMessage } from "./studio-link";

// The prototype's title in the toolbar. Inside the Prototype studio it opens a list of the
// studio's prototypes (title, and the date of its file on a second line); picking one switches
// the studio to it. Anywhere else it is plain text.

const inStudio = window.parent !== window;

const tell = (message: StudioMessage) => window.parent.postMessage(message, "*");

export function StudioTitle({ title }: { title: string }) {
  const [items, setItems] = useState<StudioItem[]>([]);
  const [current, setCurrent] = useState("");
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!inStudio) return;
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent || !isStudioMessage(event.data)) return;
      if (event.data.type === "prototypes") {
        setItems(event.data.items);
        setCurrent(event.data.current);
      }
    };
    window.addEventListener("message", onMessage);
    tell({ rtStudio: true, type: "hello" });
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // Focus goes to the chosen prototype when the list opens; a click outside closes it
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

  if (items.length < 2) {
    return (
      <strong className="rt-title" title={title}>
        {title}
      </strong>
    );
  }

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  const choose = (slug: string) => {
    close();
    if (slug !== current) tell({ rtStudio: true, type: "choose", slug });
  };

  // Arrows move through the list, Home and End jump, Esc and Tab close it.
  // The keys stop here, so Esc does not also leave comment mode.
  const onKey = (event: KeyboardEvent) => {
    const options = Array.from(list.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []);
    const at = options.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => options[(i + options.length) % options.length]?.focus();
    const moves: Record<string, () => void> = {
      ArrowDown: () => go(at + 1),
      ArrowUp: () => go(at - 1),
      Home: () => go(0),
      End: () => go(options.length - 1),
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
    <div className="rt-title rt-switch">
      <button
        ref={button}
        type="button"
        className="rt-switch-button"
        aria-haspopup="menu"
        aria-expanded={open}
        title="Change the prototype"
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        <strong>{title}</strong>
        <svg className="rt-switch-arrow" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.75" />
        </svg>
      </button>
      {open && (
        <div ref={list} className="rt-switch-list" role="menu" aria-label="Prototypes" onKeyDown={onKey}>
          {items.map((item) => (
            <button
              key={item.slug}
              type="button"
              role="menuitemradio"
              aria-checked={item.slug === current}
              className="rt-switch-item"
              onClick={() => choose(item.slug)}
            >
              <span className="rt-switch-name">{item.title}</span>
              <span className="rt-switch-date">{item.date}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

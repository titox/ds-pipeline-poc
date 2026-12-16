import { CSSProperties, useEffect, useRef, useState } from "react";
import { frameChannel } from "./channel";
import { InspectPart, partsOnScreen } from "./inspect";
import { reviewKey } from "./keys";
import { Anchor, applyTheme, ReviewComment, ToFrame } from "./types";

// Runs next to the prototype screen: draws the pins and, in comment mode, catches the click
// that places a new one. In the Inspector it draws the report's numbered badges and outlines
// the part under the pointer. It never changes the prototype.

type Found = { part: InspectPart; element: Element };

/** Keeps a badge whole inside the screen (it is centred on the part's corner) */
const EDGE = 12;
const clamp = (value: number, size: number) => Math.min(Math.max(value, EDGE), size - EDGE);

const ROOT = "[data-screen]";

const currentRoot = () => document.querySelector<HTMLElement>(ROOT);

function pathTo(element: Element, root: Element): number[] {
  const path: number[] = [];
  let node: Element | null = element;
  while (node && node !== root) {
    const parent: Element | null = node.parentElement;
    if (!parent) return [];
    path.unshift(Array.prototype.indexOf.call(parent.children, node));
    node = parent;
  }
  return path;
}

function elementAt(path: number[], root: Element): Element | null {
  let node: Element | null = root;
  for (const index of path) {
    node = node?.children[index] ?? null;
    if (!node) return null;
  }
  return node;
}

/** Where a pin sits on the page right now, in viewport fractions kept as CSS percentages. */
function position(anchor: Anchor): { left: number; top: number } | null {
  const root = currentRoot();
  if (!root || root.dataset.screen !== anchor.screen) return null;
  const element = elementAt(anchor.path, root);
  if (element) {
    const box = element.getBoundingClientRect();
    return { left: box.left + box.width * anchor.ox, top: box.top + box.height * anchor.oy };
  }
  return { left: window.innerWidth * anchor.fx, top: window.innerHeight * anchor.fy };
}

export function FrameAgent({ framed, parts = [] }: { framed: boolean; parts?: InspectPart[] }) {
  const channel = useRef(frameChannel(framed)).current;
  const [state, setState] = useState<ToFrame | null>(null);
  const [, setTick] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const found = useRef<Found[]>([]);

  // Light or dark mode, chosen in the tools: the design system tokens follow data-theme on <html>
  const theme = state?.theme;
  useEffect(() => {
    if (theme) applyTheme(theme);
  }, [theme]);

  useEffect(() => {
    const stop = channel.listen(setState);
    channel.send({ rt: true, type: "ready" });
    return stop;
  }, [channel]);

  // In the frame, the screen has the keyboard focus after a click: pass the shortcuts on to the tools.
  // On a phone the tools share this page and listen themselves.
  useEffect(() => {
    if (!framed) return;
    const onKey = (event: KeyboardEvent) => {
      const key = reviewKey(event);
      if (key) channel.send({ rt: true, type: "key", key });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [channel, framed]);

  // Follow the screen: which one is shown, and where its elements are (they move when it scrolls)
  useEffect(() => {
    let frame = 0;
    let lastScreen = "";
    let lastLayout = "";
    let lastParts = "";
    const loop = () => {
      const root = currentRoot();
      const screen = root?.dataset.screen ?? "";
      if (screen !== lastScreen) {
        lastScreen = screen;
        channel.send({ rt: true, type: "screen", screen });
      }
      const scroller = root?.querySelector(".proto-scroll");
      // Also twice a second, for parts that appear without a change in the number of elements
      const layout = `${Math.floor(performance.now() / 500)}|${screen}|${scroller?.scrollTop ?? 0}|${window.innerWidth}|${window.innerHeight}|${root?.querySelectorAll("*").length ?? 0}`;
      if (layout !== lastLayout) {
        lastLayout = layout;
        found.current = root ? partsOnScreen(parts, root) : [];
        const ids = found.current.map((f) => f.part.id).join(",");
        if (ids !== lastParts) {
          lastParts = ids;
          channel.send({ rt: true, type: "parts", ids: ids ? ids.split(",") : [] });
        }
        setTick((tick) => tick + 1);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [channel, parts]);

  // A part chosen in the panel is brought into view
  const selectedPart = state?.selectedPart ?? null;
  useEffect(() => {
    const target = found.current.find((f) => f.part.id === selectedPart)?.element;
    const box = target?.getBoundingClientRect();
    if (target && box && (box.top < 0 || box.bottom > window.innerHeight)) {
      target.scrollIntoView({ block: "center", behavior: "smooth" });
    }
  }, [selectedPart]);

  useEffect(() => {
    if (!state?.inspectMode) setHover(null);
  }, [state?.inspectMode]);

  if (!state) return null;

  /** The smallest part that contains the point, looked up under the click layer */
  const partAt = (event: React.MouseEvent): Found | null => {
    const layer = overlay.current;
    if (!layer) return null;
    layer.style.pointerEvents = "none";
    const target = document.elementFromPoint(event.clientX, event.clientY);
    layer.style.pointerEvents = "";
    if (!target) return null;
    let best: Found | null = null;
    let bestArea = Infinity;
    for (const f of found.current) {
      if (!f.element.contains(target)) continue;
      const box = f.element.getBoundingClientRect();
      const area = box.width * box.height;
      if (area < bestArea) {
        best = f;
        bestArea = area;
      }
    }
    return best;
  };

  const pick = (id: string) => channel.send({ rt: true, type: "pick", id });

  const place = (event: React.MouseEvent) => {
    const root = currentRoot();
    const layer = overlay.current;
    if (!root || !layer) return;
    layer.style.pointerEvents = "none";
    const target = document.elementFromPoint(event.clientX, event.clientY);
    layer.style.pointerEvents = "";
    if (!target || !root.contains(target)) return;
    const box = target.getBoundingClientRect();
    channel.send({
      rt: true,
      type: "place",
      anchor: {
        screen: root.dataset.screen ?? "",
        path: pathTo(target, root),
        ox: box.width ? (event.clientX - box.left) / box.width : 0.5,
        oy: box.height ? (event.clientY - box.top) / box.height : 0.5,
        fx: event.clientX / window.innerWidth,
        fy: event.clientY / window.innerHeight,
      },
    });
  };

  // In comment mode the layer covers the screen, so the wheel is passed on to keep scrolling possible
  const scroll = (event: React.WheelEvent) => {
    currentRoot()?.querySelector(".proto-scroll")?.scrollBy({ top: event.deltaY });
  };

  const number = (comment: ReviewComment) => state.comments.indexOf(comment) + 1;
  const pins = state.showPins
    ? state.comments.filter((c) => !c.resolved || c.id === state.selectedId)
    : [];

  if (state.inspectMode) {
    const outlined = new Set([hover, state.hoverPart, state.selectedPart].filter(Boolean));
    return (
      <div className="rt rt-layer">
        <div
          ref={overlay}
          className="rt-catch rt-catch-inspect"
          onMouseMove={(event) => setHover(partAt(event)?.part.id ?? null)}
          onMouseLeave={() => setHover(null)}
          onClick={(event) => {
            const at = partAt(event);
            if (at) pick(at.part.id);
          }}
          onWheel={scroll}
          role="presentation"
        />
        {found.current.map(({ part, element }) => {
          const box = element.getBoundingClientRect();
          // Scrolled out of view: no badge (the part is still in the panel's list)
          if (box.bottom <= 0 || box.top >= window.innerHeight) return null;
          const on = outlined.has(part.id);
          const origin = `rt-origin-${part.origin}`;
          return (
            <span key={part.id}>
              {on && (
                <span
                  className={`rt-mark ${origin}${part.id === state.selectedPart ? " rt-mark-selected" : ""}`}
                  style={{ left: box.left, top: box.top, width: box.width, height: box.height }}
                >
                  {part.id === hover && <span className="rt-mark-label">{part.component}</span>}
                </span>
              )}
              <button
                type="button"
                className={`rt-badge ${origin}${part.issue ? " rt-badge-issue" : ""}${on ? " rt-badge-on" : ""}`}
                style={{
                  left: clamp(part.badge === "right" ? box.right : box.left, window.innerWidth),
                  top: clamp(box.top, window.innerHeight),
                }}
                aria-label={`${part.number}: ${part.component}`}
                onMouseEnter={() => setHover(part.id)}
                onMouseLeave={() => setHover(null)}
                onClick={() => pick(part.id)}
              >
                {part.number}
              </button>
            </span>
          );
        })}
      </div>
    );
  }

  return (
    <div className="rt rt-layer">
      {state.commentMode && (
        <div
          ref={overlay}
          className="rt-catch"
          onClick={place}
          onWheel={scroll}
          role="presentation"
        />
      )}
      {pins.map((comment) => {
        const at = position(comment);
        if (!at) return null;
        return (
          <button
            key={comment.id}
            type="button"
            className={`rt-pin${comment.id === state.selectedId ? " rt-pin-selected" : ""}${comment.resolved ? " rt-pin-resolved" : ""}`}
            style={{ left: at.left, top: at.top } as CSSProperties}
            aria-label={`Comment ${number(comment)} by ${comment.author}`}
            onClick={() => channel.send({ rt: true, type: "select", id: comment.id })}
          >
            {number(comment)}
          </button>
        );
      })}
      {state.draft &&
        (() => {
          const at = position(state.draft);
          return at ? (
            <span className="rt-pin rt-pin-draft" style={{ left: at.left, top: at.top }}>
              +
            </span>
          ) : null;
        })()}
    </div>
  );
}

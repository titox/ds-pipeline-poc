import type { ReviewKey } from "./keys";

// Review tools: shared by every prototype, not part of the prototype and not part of the design system.

/** Where a comment is pinned: the screen, the element (as a path of child positions) and a point inside it. */
export type Anchor = {
  screen: string;
  path: number[];
  /** Position inside the element, 0 to 1 */
  ox: number;
  oy: number;
  /** Position in the whole screen, 0 to 1, used when the element can no longer be found */
  fx: number;
  fy: number;
};

/** The prototype's colour mode, set with data-theme on its <html> (the design system tokens follow it) */
export type Theme = "light" | "dark";

export type ReviewComment = Anchor & {
  id: string;
  prototype: string;
  author: string;
  body: string;
  resolved: boolean;
  created_at: string;
  version: string;
  /** Size of the prototype frame when the comment was written, for example "iPad portrait" or "1024 × 768" */
  viewport?: string;
  /** Light or dark mode of the prototype when the comment was written */
  theme?: Theme | null;
  /** The version that fixed this comment ("v3"), set when the changes are applied */
  fixed_in?: string | null;
};

/** Sent from the tools to the prototype screen */
export type ToFrame = {
  rt: true;
  type: "state";
  commentMode: boolean;
  showPins: boolean;
  comments: ReviewComment[];
  selectedId: string | null;
  draft: Anchor | null;
  /** Inspector: badges on the parts, hover and click select a part */
  inspectMode: boolean;
  selectedPart: string | null;
  /** The part whose row the pointer is over in the panel */
  hoverPart: string | null;
  /** Light or dark mode for the prototype */
  theme: Theme;
};

/** Sent from the prototype screen to the tools */
export type FromFrame =
  | { rt: true; type: "ready" }
  | { rt: true; type: "screen"; screen: string }
  | { rt: true; type: "place"; anchor: Anchor }
  | { rt: true; type: "select"; id: string }
  /** Inspector: the parts on the screen right now, and a part picked on the screen */
  | { rt: true; type: "parts"; ids: string[] }
  | { rt: true; type: "pick"; id: string }
  /** A review shortcut pressed while the prototype screen had the focus */
  | { rt: true; type: "key"; key: ReviewKey };

declare global {
  // Set by the prototype's Vite config; absent when the plain app config is used
  const __PROTO_VERSION__: string | undefined;
}

export const VERSION =
  typeof __PROTO_VERSION__ === "string" ? __PROTO_VERSION__ : "local";

/** Sets the prototype's mode on this page's <html>: the tokens and native controls follow it */
export const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
};

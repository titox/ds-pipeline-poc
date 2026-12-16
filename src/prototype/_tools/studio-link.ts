// The link between a prototype's single file and the Prototype studio that shows it in a frame.
// Opened inside the studio, the title in the toolbar becomes a menu of the studio's prototypes;
// opened anywhere else (from disk, in Teams), nobody answers and the title stays plain.
//
//   file   → studio  { rtStudio: true, type: "hello", controls: true } when the tools start
//                    (controls: this file shows the version menu and Changes in its own toolbar;
//                    files built before that say hello without it and the studio adds its own bar)
//   studio → file    { rtStudio: true, type: "prototypes", current, items, version?, changes? }
//                    version: the version on show and the list; changes: the pending count
//                    (local studio only, absent in the read-only gallery)
//   file   → studio  { rtStudio: true, type: "choose", slug }         when a prototype is picked
//   file   → studio  { rtStudio: true, type: "chooseVersion", n }     when a version is picked
//   file   → studio  { rtStudio: true, type: "toggleChanges" }        Changes in the toolbar
//   file   → studio  { rtStudio: true, type: "panel", open }          the comment panel opened or closed
//   studio → file    { rtStudio: true, type: "closePanel" }            the studio's chat opened: one panel at a time
//   studio → file    { rtStudio: true, type: "changes", pendingCommentIds, versions }
//                    after hello and after every change to the pending list (local studio only)
//   file   → studio  { rtStudio: true, type: "fix", comment }          Fix on a comment

import type { ReviewComment } from "./types";

export type StudioItem = { slug: string; title: string; date: string };

/** A version of the prototype as the file needs it: its number and the build stamps of its file */
export type StudioVersion = { n: number; stamps: string[] };

/** The versions menu: the version on show and every version with its date and one-line note */
export type StudioVersions = {
  shown: number;
  list: { n: number; date: string; note?: string }[];
};

export type StudioMessage =
  | { rtStudio: true; type: "hello"; controls?: boolean }
  | {
      rtStudio: true;
      type: "prototypes";
      current: string;
      items: StudioItem[];
      version?: StudioVersions;
      changes?: { count: number; open: boolean };
    }
  | { rtStudio: true; type: "choose"; slug: string }
  | { rtStudio: true; type: "chooseVersion"; n: number }
  | { rtStudio: true; type: "toggleChanges" }
  | { rtStudio: true; type: "panel"; open: boolean }
  | { rtStudio: true; type: "closePanel" }
  | {
      rtStudio: true;
      type: "changes";
      pendingCommentIds: string[];
      versions: StudioVersion[];
    }
  | { rtStudio: true; type: "fix"; comment: ReviewComment };

/** "v2" for a stamp found in the versions, null when the stamp belongs to none */
export const versionLabel = (
  versions: StudioVersion[],
  stamp: string,
): string | null => {
  const found = versions.find((version) => version.stamps.includes(stamp));
  return found ? `v${found.n}` : null;
};

export const isStudioMessage = (data: unknown): data is StudioMessage =>
  typeof data === "object" &&
  data !== null &&
  (data as { rtStudio?: unknown }).rtStudio === true;

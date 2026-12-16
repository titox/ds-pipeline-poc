// The link between a prototype's single file and the Prototype studio that shows it in a frame.
// Opened inside the studio, the title in the toolbar becomes a menu of the studio's prototypes;
// opened anywhere else (from disk, in Teams), nobody answers and the title stays plain.
//
//   file   → studio  { rtStudio: true, type: "hello" }                when the tools start
//   studio → file    { rtStudio: true, type: "prototypes", current, items }
//   file   → studio  { rtStudio: true, type: "choose", slug }         when a prototype is picked

export type StudioItem = { slug: string; title: string; date: string };

export type StudioMessage =
  | { rtStudio: true; type: "hello" }
  | { rtStudio: true; type: "prototypes"; current: string; items: StudioItem[] }
  | { rtStudio: true; type: "choose"; slug: string };

export const isStudioMessage = (data: unknown): data is StudioMessage =>
  typeof data === "object" && data !== null && (data as { rtStudio?: unknown }).rtStudio === true;

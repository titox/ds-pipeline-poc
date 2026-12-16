import { memory } from "./memory";

// Frame sizes for the review tools: presets, limits, and the size saved in this browser.

export type Size = { w: number; h: number };

export const PRESETS: { id: string; label: string; w: number; h: number }[] = [
  { id: "iphone", label: "iPhone", w: 390, h: 844 },
  { id: "ipad-portrait", label: "iPad portrait", w: 820, h: 1180 },
  { id: "ipad-landscape", label: "iPad landscape", w: 1180, h: 820 },
  { id: "desktop", label: "Desktop", w: 1440, h: 900 },
];

export const MIN: Size = { w: 320, h: 480 };
export const MAX: Size = { w: 2560, h: 1600 };

const KEY = "rt-size";

export const clampSize = ({ w, h }: Size): Size => ({
  w: Math.round(Math.min(Math.max(w, MIN.w), MAX.w)),
  h: Math.round(Math.min(Math.max(h, MIN.h), MAX.h)),
});

export const presetOf = (size: Size) =>
  PRESETS.find((preset) => preset.w === size.w && preset.h === size.h) ?? null;

/** How a size is written next to a comment */
export const sizeLabel = (size: Size) => presetOf(size)?.label ?? `${size.w} × ${size.h}`;

export function loadSize(): Size {
  try {
    const saved = JSON.parse(memory.get(KEY) ?? "null");
    if (saved && typeof saved.w === "number" && typeof saved.h === "number") return clampSize(saved);
  } catch {
    // ignore a damaged value
  }
  return { w: PRESETS[0].w, h: PRESETS[0].h };
}

export const saveSize = (size: Size) => memory.set(KEY, JSON.stringify(size));

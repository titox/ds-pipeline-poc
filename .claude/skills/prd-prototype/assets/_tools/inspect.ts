// Inspector data: the parts of each screen, taken from the general report's data (report.json),
// so the report and the Inspector always say the same thing.

export type InspectOrigin = "ds" | "composition" | "gap";

export type InspectPart = {
  /** Unique in the prototype: report screen index and part number */
  id: string;
  /** The same number as in the report */
  number: number;
  /** Value of `data-screen` on the screen where the part lives */
  screen: string;
  /** Name of the report screen (one screen can have several states, such as loading and streaming) */
  state: string;
  selector: string;
  hasText?: string;
  nth?: number;
  component: string;
  origin: InspectOrigin;
  detail?: string;
  issue?: string;
  badge?: "left" | "right";
  /** Link to the component's page in Storybook, design system parts only */
  storybook?: string;
};

export const ORIGIN_LABEL: Record<InspectOrigin, { short: string; long: string }> = {
  ds: { short: "DS", long: "Design system component" },
  composition: { short: "Composition", long: "Composition of design system parts" },
  gap: { short: "Gap", long: "Gap in the design system" },
};

type ReportAnnotation = Omit<InspectPart, "id" | "number" | "screen" | "state" | "storybook"> & {
  story?: string;
};
type Report = {
  storybookUrl?: string;
  screens: { name: string; screen: string; annotations: ReportAnnotation[] }[];
};

export function partsFromReport(report: Report): InspectPart[] {
  return report.screens.flatMap((screen, s) =>
    screen.annotations.map(({ story, ...annotation }, a) => ({
      ...annotation,
      id: `${s}-${a + 1}`,
      number: a + 1,
      screen: screen.screen,
      state: screen.name,
      storybook:
        story && report.storybookUrl ? `${report.storybookUrl}?path=/story/${story}` : undefined,
    })),
  );
}

const visible = (element: Element) => {
  const box = element.getBoundingClientRect();
  return box.width > 0 && box.height > 0;
};

/** The element a part points at, found the same way as the report does it (Playwright locator rules) */
export function findPart(part: InspectPart, root: Element): Element | null {
  let found = Array.from(root.querySelectorAll(part.selector));
  if (part.hasText) {
    const text = part.hasText.toLowerCase();
    found = found.filter((element) =>
      (element.textContent ?? "").replace(/\s+/g, " ").toLowerCase().includes(text),
    );
  }
  const element = found[part.nth ?? 0] ?? null;
  return element && visible(element) ? element : null;
}

/**
 * The parts on the screen right now. When a screen has several states in the report
 * (loading, streaming), the state that matches best wins, so the numbers stay those of the report.
 */
export function partsOnScreen(
  parts: InspectPart[],
  root: Element,
): { part: InspectPart; element: Element }[] {
  const screen = (root as HTMLElement).dataset.screen ?? "";
  const states = new Map<string, { part: InspectPart; element: Element }[]>();
  const misses = new Map<string, number>();
  for (const part of parts) {
    if (part.screen !== screen) continue;
    const element = findPart(part, root);
    if (!states.has(part.state)) {
      states.set(part.state, []);
      misses.set(part.state, 0);
    }
    if (element) states.get(part.state)!.push({ part, element });
    else misses.set(part.state, misses.get(part.state)! + 1);
  }
  let best: { part: InspectPart; element: Element }[] = [];
  let bestMisses = Infinity;
  for (const [state, found] of states) {
    const missed = misses.get(state)!;
    if (missed < bestMisses || (missed === bestMisses && found.length > best.length)) {
      best = found;
      bestMisses = missed;
    }
  }
  return best;
}

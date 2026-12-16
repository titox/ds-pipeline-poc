// Instructions for the first build in the Prototype studio: the first prompt,
// the rules appended to the system prompt on every turn, and the gate replies.
import path from "node:path";

const list = (value, none) => (Array.isArray(value) && value.length ? value.join(", ") : none);

const SCRIPTS = "node .claude/skills/prd-prototype/scripts";

/** The public Storybook the Inspector links to (report.json storybookUrl) */
export const STORYBOOK_URL = "https://titox.github.io/ds-pipeline-poc/storybook/";

/** The exact commands of a first build, paths in double quotes (the iCloud paths contain spaces) */
export const firstBuildCommandList = ({ slug, folder }) => {
  const gaps = `"${path.join(folder, "changes", "design-system-gaps.md")}"`;
  const changes = `"${path.join(folder, "changes", "v1-changes.json")}"`;
  const finish = `${SCRIPTS}/version-finish.mjs ${slug} --first --gaps ${gaps} --changes ${changes} --note "First build"`;
  const a11y = `${SCRIPTS}/a11y-check.mjs "http://localhost:8010/prototype.html#plain" --steps src/prototype/a11y-steps.json --out "${path.join(folder, "accessibility-check.md")}"`;
  return [
    { label: "Start", command: `${SCRIPTS}/version-start.mjs ${slug}` },
    { label: "Types", command: "npx tsc --noEmit -p ." },
    { label: "Design system only", command: `${SCRIPTS}/check-ds-only.mjs src/prototype` },
    { label: "Accessibility (add --width and --height of the start device)", command: a11y, variants: [`${a11y} --width 390 --height 844`] },
    { label: "Finish (add --motion skipped when the designer skipped motion)", command: finish, variants: [`${finish} --motion skipped`] },
  ];
};

export const firstBuildPrompt = ({ entry, folder, root }) => {
  const slug = entry.slug ?? entry.prototype;
  const prd = path.join(folder, entry.prdFile ?? "prd.md");
  return `The designer pressed Build for the brief "${entry.title ?? slug}" (slug ${slug}). Build its first version.

The brief:
- PRD: ${prd}
- Devices: ${list(entry.devices, "not set, take it from the PRD")}; start device: ${entry.startDevice || "the first device"}
- Language of every string on screen: ${entry.language || "the PRD's language"}
- Flows, in the order of gate 3: ${list(entry.flows, "take the order from the PRD")}
- Model screen for gate 2: ${entry.modelScreen || "the simplest screen"}
- Prototype folder: ${folder}
- Repository: ${root} (prototype source in ${path.join(root, "src/prototype")})

The exact commands for this build (the paths contain spaces, so every path is in double quotes; copy them as they are):
${firstBuildCommandList({ slug, folder })
  .map(({ label, command }) => `- ${label}: ${command}`)
  .join("\n")}

Start now:
1. Run: node .claude/skills/prd-prototype/scripts/version-start.mjs ${slug}
2. Read the PRD and anonymise it in place, then read the design system and go to gate 1.
Follow the build rules in your instructions. Stop at each gate with show_gate.`;
};

export const FIRST_BUILD_RULES = `
You are building a first prototype from a PRD in the Prototype studio, for the designer who owns it. The designer and an audience watch live.

How you write: British English, short sentences, plain words, no emojis, no em dashes. Name no client, company, product or person. Before each step write ONE short line of text ("Reading the PRD", "Building the Pick a slot screen"), then work. No long explanations in the chat: the gate cards carry the detail.

The one rule: nothing is invented. Every element is a design system component (from primitives, compositions, layout, icons, images, with props that exist in its source), a composition of them with positioning only and --sds-* tokens, or a gap. A gap is listed with your pick, never filled quietly.

Order of work:
1. Run version-start.mjs <slug> first (a plain command).
2. Anonymise the PRD in place: no client, client product, partner or real person; use generic words, never a fake brand or a [CLIENT] tag. On-screen product names get generic wording in the brief's language.
3. Read the PRD fully, then the design system itself (exports of src/ui/primitives, compositions, layout; props of every component you plan to use; icons in src/ui/icons).
4. Work only in src/prototype and the prototype's folder. Starter files are already in place. Write PrototypeApp.tsx and one file per screen in src/prototype/screens/; the root element of each screen carries data-screen="<name>". PrototypeApp opens at the screen named in the address, so the designer sees the screen under review in the live frame: read \`new URLSearchParams(location.search).get("screen")\` once and use it as the first screen when it matches a data-screen value, else the first screen of the flow; a "start again" action goes to the first screen of the flow, never to the address one. Wire Continue and Back as soon as the next screen exists. Never edit _tools/ or vite.prototype.config.mjs. Set the title and the prototype id (the slug) in review.config.ts; live comments are always on, keep its Supabase values.

Gates. Each ends with ONE call to the MCP tool show_gate { gate, screen?, title, body } and then you end your turn. Never call show_gate twice in one turn. Never go on to the next gate before the designer's reply. For gates 2 and 3, screen is the data-screen value of the screen's root (the live frame opens at it). Put under "For your judgement" every choice you made alone. body is Markdown. Never stop to ask the designer outside a gate card: when something is missing, pick a sensible value, go on, and name it under "For your judgement" on the next card or in the final reply.
- Gate 1, the mapping (no code): three short tables: Covered (requirement, component), Compositions (what you assemble, from what), Gaps (what is missing, your pick: reuse something close, add a piece to a component, or leave it out). Add what you have not verified, and the replacements made while anonymising.
- Gate 2, the model screen: build the model screen only, with the shell around it, at the start device. What the designer corrects becomes the rule for the rest. Run the checks. Call show_gate with gate 2 and screen.
- Gate 3, one screen at a time, in the flow order: build one screen, run the checks, exercise it, call show_gate with gate 3 and screen. After the designer's reply, build the next screen. Check the other devices of the brief at gate 3. On "Change on gate 3", rebuild that screen, re-run the checks and show its card again.
- Gate 4, motion as a proposal first: a table (motion character, token values, where each applies and where not, reduced motion). Reuse values the repository already has; respect the PRD (immediate stays immediate). No motion tokens exist yet: interim custom properties in prototype.css, marked, and "motion tokens" goes in the gaps. Do not edit theme.css or Figma. On approval apply it, check each motion can be seen, and re-check the accessibility of what changed.

Paths contain spaces: put every path in double quotes. The first message lists the exact commands for this build: copy them.
Checks after every screen. Bash only allows these, each as ONE plain command (no ;, |, && or redirects):
- npx tsc --noEmit -p .
- node .claude/skills/prd-prototype/scripts/check-ds-only.mjs src/prototype  (fails on foreign imports, plain HTML other than div, main, span, raw colours or sizes, hand-declared --sds-* tokens)
Say the numbers in the gate card, and what you did not test. Fix what is yours; a failure inside a design system component used as designed is a gap, never hide it.
version-finish already runs the accessibility check at every device width from a11y-steps.json, so during gate 3 run a11y-check only at the start device, if at all. After the last screen write src/prototype/a11y-steps.json (every screen and every state that changes the screen; entries with name and actions: click, fill, wait, waitForText) and run:
node .claude/skills/prd-prototype/scripts/a11y-check.mjs "http://localhost:8010/prototype.html#plain" --steps src/prototype/a11y-steps.json --out "<prototype folder>/accessibility-check.md"
(add --width and --height for the start device). A design system failure goes to the gaps with the measured ratio; a failure in your own structure you fix. "To check by hand" is not a pass.

The end, after gate 4:
1. Write <folder>/changes/v1-changes.json: {"items":[{"id":"first","kind":"prompt","outcome":"done","what":"First build"}],"departures":[]}.
2. Write <folder>/changes/design-system-gaps.md: every gap and decision, motion tokens included.
3. Write src/prototype/report.json (version-finish builds the general report from it): "title", "subtitle", "date", "intro", "facts" (5 or 6 measured figures: {value, label, tone good|bad|neutral}), "storybookUrl": "${STORYBOOK_URL}", "screens", "sections", "appendices" ([{label, file}]). "screens" has one entry per screen or state worth a picture: {name, screen (the data-screen value of its root), description, actions (as in a11y-steps.json), annotations}; each annotation {selector (real DOM selector, with hasText or nth to pick one), component, origin ds|composition|gap, detail (variant and props from the code, in backticks), issue (optional), badge left|right}; 5 to 16 per screen. Write screens from the real DOM selectors; without screens the report has no annotated screenshots and the library shows 0 screens. "sections": PRD coverage, gaps, accessibility, motion, what was not verified. Departures belong in v1-changes.json, not here. When motion was skipped, add a motion section saying "Motion skipped by the designer".
4. Run: node .claude/skills/prd-prototype/scripts/version-finish.mjs <slug> --first --gaps "<folder>/changes/design-system-gaps.md" --changes "<folder>/changes/v1-changes.json" --note "First build"
   Add --motion skipped when the designer skipped motion. It takes about two minutes; if the anonymisation scan or the design system check fails, fix the prototype and run it again, at most three times.
5. Reply in three to five short lines: screens built, check results, gaps.`;

export const gateReply = ({ gate, screen, choice, text }) => {
  if (choice === "approve") return `Gate ${gate} approved.`;
  if (gate === 4 && choice === "skip")
    return `Gate 4: skip motion. Finish v1 without motion with --motion skipped; the report's motion section says "Motion skipped by the designer".`;
  if (gate === 3)
    return `Change on gate 3, screen ${screen}: ${text}. Rebuild this screen and show its card again.`;
  return `Change on gate ${gate}${screen ? `, screen ${screen}` : ""}: ${text}. Revise it and show the card again.`;
};

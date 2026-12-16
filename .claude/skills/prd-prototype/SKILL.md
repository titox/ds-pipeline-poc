---
name: prd-prototype
description: Turns a PRD, a list of requirements or a specification into a clickable React prototype built only from this design system (components, compositions, icons and tokens of this repository, nothing invented), through four review gates where the designer judges each step, and ends with an automatic design-system-only check, an accessibility check and one general report with annotated screenshots (which component is which, where it comes from, which issue) and the gaps for the design system team. The prototype comes with review tools (pinned comments like in Figma, shared live through a small service), and can be downloaded as one self-contained HTML file to send to reviewers. Use it whenever the designer sends a PRD or requirements and wants a prototype, a clickable flow, an app mock-up "with our design system", or says things like "run the brief <name>" (a brief saved by the Prototype studio), "prototype this PRD", "haz el prototipo de este PRD", "build the screens from these requirements" or "run the prototype workflow". Also use it to resume a prototype that stopped at a gate. Do not use it to ship or document a single component (that is ship-component).
---

# Prototype from a PRD

The designer sends requirements. This skill returns a prototype that runs in the browser and is made only of what the design system already has, plus a list of what the design system lacked. The two results matter equally: the prototype shows the design system works, the gap list shows where it does not.

Before starting, read `CLAUDE.md` and `src/AGENTS.md`. The repository is the folder that holds `package.json` and `src/` (named `sds` in the designer's workspace); every path and command here is relative to it.

Talk to the designer in the language they write in. Text inside the prototype follows the PRD exactly. Files and comments are in British English.

## The one rule

Nothing invented. Every element on screen is one of these:

- **A design system component**, imported from `primitives`, `compositions`, `layout`, `icons` or `images`, with props that exist in its source.
- **A composition**: design system components arranged in a new way, with positioning only. A composition has no colour, type, radius, shadow or spacing of its own; any value it needs is a `--sds-*` token.
- **A gap**: something the PRD needs and neither of the above can give. A gap is never filled quietly. It is listed, and the designer decides what to do.

Why so strict: the prototype is evidence. One hand-made button makes the claim "built from the design system" false, and nobody can tell which other parts to trust.

## The designer judges every step

The designer said it plainly: nothing is built without their judgement. So the work stops at four gates. At each one, show the result, list every choice you made on your own under "For your judgement", and wait for their own words. Do not move to the next gate, add a token, write to Figma, commit, push or deploy on your own.

If something you proposed turns out not to work as you described it, stop that part and say so. Carry on only with what does not depend on it.

## Starting from a brief (the Prototype studio)

The designer can start a prototype from the studio at `http://localhost:8010/studio.html` (it runs on the `prototype` launch configuration). The studio can also run the build itself through its chat (Where = In the studio); then Claude Code is not involved. For Where = In Claude Code, its form saves `<workspace>/docs/prototypes/<slug>/brief.json` and `prd.md`, and tells the designer to say "run the brief <slug>". Then:

1. Read `brief.json` and `prd.md`. Do not ask again what the brief answers:
   - `title`: the toolbar title (`review.config.ts`).
   - `devices` and `startDevice`: which frame sizes the screens are designed for, and the size used at the gates. Build and check at `startDevice`; check the others at gate 3.
   - `language`: the language of every string on screen.
   - `flows`: the order of gate 3; empty means take it from the PRD. `modelScreen`: the screen for gate 2; empty means the simplest one.
   - `prototype` (the slug): the id for comments in `review.config.ts`.
   Every PRD is anonymised before gate 1 (see below) and live comments are always on.
2. Ask only what is missing or unclear, then go to gate 1 as usual.
3. **Only one prototype lives in `src/prototype/` at a time.** If another one is there, copy its source to its latest version folder, `<its folder>/versions/v<n>/source/prototype/` plus `source/prototype.html`, before replacing it, and say so. Set `"live": true` in this brief (and false on the one that was live, in its `brief.json` or `library.json`), so the studio shows "Open work in progress" on it while it is built.
4. When it is built, it is version 1: write the single file, the general report (HTML and PDF), `report.json`, the check files and a copy of the source into `<folder>/versions/v1/`, with a `changes.json` saying "First build". In `brief.json` set `"status": "built"`, `"screens"`, `"versions"` (one entry: `n`, `date`, `stamp`, `stamps`, `note`, `single`, `pdf`) and `"current": 1`, so the studio's library shows it. See "Changes and versions".

## Before gate 1: where the prototype lives

- **Folder:** `src/prototype/`, entry page `prototype.html` at the repository root. Starter files are in this skill's `assets/` folder; copy them and write `PrototypeApp.tsx` and one file per screen in `src/prototype/screens/`:
  - `prototype.html` and `vite.prototype.config.mjs` go to the repository root.
  - `main.tsx`, `prototype.css`, `review.config.ts` and the whole `_tools/` folder go to `src/prototype/`.
  - Never edit `_tools/` for one prototype: the designer wants the review tools to look and work the same in all of them. Improve them in the skill's `assets/_tools/` and copy again.
  - The root element of every screen carries `data-screen="<name>"` (the shell sets it from the current tab; a full-screen view sets its own). The comment pins need it to know which screen they belong to.
- **Anonymise first, always (designer's rule, 2026-12-02).** Before anything else, edit the PRD in place so it names no client, no client product or service, no partner and no real people: use generic words ("the company", "the customer app", "the company logo"), never a fake brand or a `[CLIENT]` tag. Rename any file whose name carries the client. On-screen labels that are product names get a generic Spanish (or brief language) wording; show the replacements to the designer at gate 1. Then grep the PRD, the source, `report.json`, the built single file and the report for the client and product names; only base64 noise may remain. Pictures and PDFs are rebuilt from the cleaned source, because a text search cannot see them. Supabase comments are checked the same way before any public link.
- **After anonymising**, a prototype may be committed and published on GitHub Pages, but only when the designer asks.
- **Git:** since 16 December 2026 the studio source (`src/studio`, `src/prototype`, `studio.html`, `prototype.html`, the two `vite.*` configs and this skill) is in the repository. `dist-prototype/` stays local (in `.gitignore`). Set `STUDIO_WORKSPACE` to choose where `docs/prototypes` is kept; the default is the folder above the repository.
- **Preview:** a launch configuration named `prototype` (`npm run app:dev -- --config vite.prototype.config.mjs --port 8010 --strictPort`), opened at `/prototype.html`. Use the preview tools, never a shell command, to run the server.
- **An existing prototype:** read it before writing. If it belongs to another PRD, ask before replacing it.

## Three ways to open the page

| Address | What it shows | Use it for |
|---|---|---|
| `/prototype.html` | The review tools. On a wide window: a toolbar, the prototype in a phone-sized frame, the comments beside it. On a phone: the prototype with one small "Comments" button over it. | Reviews |
| `/prototype.html#plain` | The prototype alone | Demos, screenshots, and every automatic check in this skill |
| `/prototype.html#frame` | The prototype with pins, as loaded inside the frame | Nothing by hand; the tools load it |

The frame matters: the design system's components change with the width of the window, so a prototype for a phone only looks right in a phone-sized window. The frame gives reviewers on a laptop that window.

## Gate 1: the mapping table (no code)

Read the PRD completely. Then read the design system, not from memory: list the exports of `src/ui/primitives`, `src/ui/compositions` and `src/ui/layout`, read the props of every component you plan to use, and check that each icon you need exists in `src/ui/icons`.

Send three short tables:

1. **Covered:** PRD requirement, and the component that covers it.
2. **Compositions:** what you would assemble, and from which components.
3. **Gaps:** what is missing, with your pick for each (reuse something close, add a missing piece to a component, or leave it out).

Add what you have not verified. Wait for approval of the mapping and of each gap decision.

## Gate 2: one screen as the model

Build the simplest screen only, with the shell around it (anything that appears on every screen). Open it at phone size if the PRD is for a phone. What the designer corrects here becomes the rule for the other screens, which is why it comes first and alone.

## Gate 3: one screen at a time

Build the remaining screens in the order of the PRD's main flow. After each one, run the checks, exercise the screen in the browser, and report in three parts: what works (with what you measured), where each part comes from, and "For your judgement".

## Gate 4: motion, as a proposal first

Motion comes last and starts as a table, not as code: the motion character for this kind of product, the token values, where each motion applies, where it deliberately does not, and what happens with reduced motion. Use the `ux-motion` skill for the reasoning.

- Look for values the repository already uses before proposing new ones.
- Respect the PRD: if it says a change is immediate, it stays immediate.
- After applying, check that each motion can actually be **seen**, not only that it runs. A fade of 150 ms, a slide of 8 px or a rotation of a symmetric icon runs correctly and shows nothing.
- The design system has no motion tokens yet, and the token pipeline cannot read Figma's timing and easing variable types. Until that changes, motion values are interim custom properties in `prototype.css`, clearly marked, and "motion tokens" goes in the gap report. Do not create Figma variables or edit `theme.css` for this without a separate decision from the designer.

## Checks, after every screen

Run all of these and report the numbers:

```bash
npx tsc --noEmit -p .
npx eslint src/prototype --ext ts,tsx --max-warnings 0
npm run -s lint:tokens
node .claude/skills/prd-prototype/scripts/check-ds-only.mjs src/prototype
```

The last one is this skill's proof. It fails on an import from outside the design system, a plain HTML element other than `div`, `main` and `span`, a component that is neither imported nor defined in the prototype, a raw colour or size, and a hand-declared `--sds-*` token. It lists, without failing, the compositions, the values that are not tokens and the points that need a person's judgement. Add `--out <file>` to save the report. It does not see inline styles passed through a spread object, so do not hide values that way.

In the browser, verify by doing, not by reading the code:

- Walk the PRD's main flow from start to end.
- Check every required string is on screen. Collect the page text across the flow and test each string of the PRD against it.
- Measure timed behaviour (loading sequences, delays) and report the measured times.
- Check for sideways scrolling at the target width.
- Say what you did not test.

Errors in the console that come from your own test script are not the prototype's errors; say which is which.

## Accessibility check, after the last screen and again after motion

```bash
node .claude/skills/prd-prototype/scripts/a11y-check.mjs "http://localhost:8010/prototype.html#plain" --steps src/prototype/a11y-steps.json --out <folder of the PRD>/accessibility-check.md
```

The prototype must be running, and the command needs network access to localhost and permission to start a browser. It uses the repository's Playwright and `@axe-core/playwright`; if either is missing, ask the designer to install it and mark the check Not verified meanwhile.

`a11y-steps.json` is yours to write for each prototype: the list of states to test, in the order one browser session reaches them. Include every screen and every state that changes what is on screen (a loading state, an open banner, a streaming view). Each entry has a `name` and `actions`: `click` by role and name, `fill` by label and value, `wait` in milliseconds, `waitForText`. Run it at each size the brief names (`--width`, `--height`), one report per size. After a `waitForText`, add a short `wait` when the text fades in, or axe measures the contrast mid-fade and reports a failure that is not there.

What it does: runs axe (WCAG 2.0, 2.1 and 2.2, levels A and AA) on every state in the light and in the dark scheme, then walks each state with Tab and checks that every control is reached, has a name and has a focus style.

How to read the result, because it decides who acts:

- **A failure inside a design system component used as designed** (a contrast pair, a missing state) is a design system gap. Do not hide it by swapping the component or the variant. Put it in the gap report with the measured ratio and the colours, and check `docs/contrast.md`: the pair may already be listed there.
- **A failure in the prototype's own structure** (a scroll area nobody can reach by keyboard, a control without a name, a heading order) is yours. Fix it, run the check again, and say what you fixed.
- **"To check by hand"** is not a pass. Report the number and what a person has to look at.
- The keyboard walk reads a control's name from `aria-label`, `aria-labelledby`, its `<label>` or its text, and accepts a focus ring drawn on the label wrapper of a hidden input (checkboxes, switches). Before 1 December 2026 it read only `aria-label` and text, and reported every design system checkbox and switch as nameless.
- The focus test only confirms that a focus style exists. Order, screen reader wording, motion and touch comfort are not tested: say so.

## The end: one general report

The designer asked for one report with everything, not several. When they have approved the last gate, build it next to the PRD:

```bash
node .claude/skills/prd-prototype/scripts/build-report.mjs "http://localhost:8010/prototype.html#plain" --spec src/prototype/report.json --out <folder of the PRD>/general-report.html
```

It writes one self-contained HTML page, and the same report as `general-report.pdf` next to it (A4, one screen per page; the studio offers the PDF). For a report built earlier, run `node .claude/skills/prd-prototype/scripts/report-pdf.mjs <general-report.html>`. The HTML page is: key figures, what was built, every screen as a real screenshot with numbered callouts, then the sections you give it. It takes the screenshots from the running prototype and locates each callout on the live page, so the picture cannot drift from the code. It fails and names the callout when a selector matches nothing.

You write `report.json` for each prototype. Its header comment in the script describes the shape. What goes in it:

- **`facts`:** five or six figures a reader should remember, each one measured (screens, components used, elements from outside the design system, PRD strings found, gaps, accessibility failures).
- **`storybookUrl`:** the address of the public Storybook, ending in `/`.
- **`screens`:** one entry per screen and per state worth a picture, with the same `actions` as `a11y-steps.json`, and `screen`: the `data-screen` value of that screen's root (several states of one screen share it). Each `annotation` has a CSS `selector` (with `hasText` or `nth` to pick one), the `component` name, its `origin`, a `detail` and, when there is one, an `issue`.
  - `origin` is `ds` for a design system component used as it is, `composition` for parts assembled in the prototype, `gap` for anything standing in for something the design system lacks.
  - `detail` names the variant and props actually used, in backticks, and one fact worth knowing. Read them from the code, never from memory.
  - `issue` puts a finding on the exact element: a contrast ratio, a missing state.
  - `story`, for `ds` parts only: the Storybook story id of the component (look it up in `dist/storybook/index.json` or the public `index.json`; never guess).
  - Annotate the parts a reader would ask about, about 5 to 16 per screen. Use `"badge": "right"` when a number would cover the text it marks.
- **`sections`:** PRD coverage per acceptance criterion with how each was checked, the gaps table, accessibility, motion, compositions that could become components, proof that nothing was invented, choices made without a design, and what was not verified.
- **`appendices`:** the raw outputs below and the PRD.

Look at the result before you show it: take a picture of the page (the Browser pane cannot open a local file outside the project) and check that no callout hides what it points at.

The pictures are in light mode unless you pass `--scheme dark`. Say which mode the designer reviewed in.

Keep these as appendices, in the same folder:

- **The check report:** the output of `check-ds-only.mjs --out`.
- **The accessibility report:** the output of `a11y-check.mjs --out`.
- **The gap report, with full detail per gap:** a summary table (gap, kind, effect on the prototype, suggested action), then one short section per gap with what the PRD needed, what exists, what the prototype does and the request. Add the compositions that could become components, the choices you made without a design, and what was not verified.

The gap report has an Accessibility section: failures that come from the design system (numbered with the other gaps), what was found in the prototype and fixed, what was clean, and what the tool could not decide.

If you changed a design system component to close a gap, say which file, and that it is uncommitted.

## The Prototype studio

A local page with a top bar: the title "Prototype studio", which leads back to the library (shown as "‹ Prototype studio" away from it), and a filled "+ New prototype" button on the right, served by the prototype's dev server (`studio.html`, `src/studio/`, server side in `scripts/studio-server.mjs`; starter files in `assets/studio/`). It has the review tools' neutral look.

- **Library:** one card per prototype in `<workspace>/docs/prototypes/` (one folder per prototype with `brief.json`), plus older prototypes listed in `docs/prototypes/library.json` (`slug`, `title`, `prototype`, `folder` relative to that file, `devices`, `screens`, `live`, `prdFile`). Two views, Cards and Table (Name, Updated, Screens, Comments, Devices, Actions). Only a brief is marked, with a "Brief" chip next to its name and the "run the brief" hint; built prototypes carry no status; the browser remembers the choice (`st-layout`). The actions (designer, 2 December 2026): one primary button, Monitor, filled ("Open in viewer"), and on its left a "More actions" kebab menu whose items have an icon and a label: Open in Figma and Send to Figma (again), then the downloads (report PDF, HTML file, PRD; "Open work in progress" only on a brief whose `live` is true), then, below a divider and in red, Remove… (after a confirmation: a prototype's own folder is moved to the macOS Trash; an older one listed in `library.json` only leaves the list). The menu opens below its button and flips above it when there is no room; tooltips stack above the next row. A versioned prototype also shows `v3 ▾` (see "Changes and versions"). Icons are the design system's line icons drawn in the studio's colours (`src/studio/icons.tsx`), plus a PDF icon in the same style. Open comments are read from the comment service.
- **+ New prototype:** the intake form (PRD and title, devices and sizes, language and flows, privacy and review). It saves a brief; it never builds.
- **Viewer:** "Open in viewer" on a card shows the newest single file of that prototype under the top bar, with all its review tools. There is no Viewer tab and no selector row: as the designer asked on 1 December 2026, the prototype's title in its own toolbar is the switch. Inside the studio it gets a down arrow and lists every built prototype (title, and "File of <date>" on a second line); picking one switches at once. The file and the studio talk through `postMessage` (`_tools/studio-link.ts`, `_tools/StudioTitle.tsx`); opened anywhere else, nobody answers and the title stays plain. Single files built before this change have a plain title: rebuild them to get the menu. Next to the title the file shows the version on show ("v1", a menu once there are several versions); the designer asked on 2 December 2026 for no extra bar for the version. Files that say hello without `controls: true` (built before that) get a slim studio bar with the version instead. In the local studio only, a round chat button sits bottom right (see "Changes and versions").
- **Install as app:** the page has a web app manifest, icons and a service worker (`assets/studio/`), so Chrome and Edge offer "Install" in the address bar; the app opens in its own window and in the Dock. It works only while the dev server runs.
- The folders live in the workspace, never in the repository: a PRD can name a client. Files are served only by name from a known prototype folder.

## Review tools: frame size

On a wide window the prototype runs in a frame whose size the reviewer chooses, as the designer asked on 1 December 2026:

- **A size menu** in the toolbar: iPhone 390 × 844, iPad portrait 820 × 1180, iPad landscape 1180 × 820, Desktop 1440 × 900. Next to it the size in pixels and, when the frame is scaled, the zoom.
- **Drag handles** on the right edge, the bottom edge and the corner. The frame stays centred and the edge follows the pointer; the menu shows "Custom". Limits: 320 × 480 to 2560 × 1600.
- **Bigger than the window:** the frame is scaled down to fit, while the prototype lays out at the real size (the iframe has the real size and a CSS scale). Pins and the Inspector are measured inside the frame, so they stay on their parts.
- Each browser remembers its last size (`localStorage`, key `rt-size`). On a phone there is no menu: the screen is the device.
- **Comments save the size** (`viewport`, for example "iPad portrait" or "1024 × 768") and the list shows it.
- A prototype built for phones has no wide-screen layout: on iPad and desktop it stretches. That is what the tool is for; designing those layouts is new work through the gates.

## Review tools: light and dark

Designer's decision, 2 December 2026: a sun/moon button in the toolbar, next to the frame size (no extra bar), switches the prototype between light and dark. It starts with the computer's setting, is remembered in the browser (`rt-theme`), and sets `data-theme` on the prototype's `<html>`; the design system tokens follow it (the token script writes `[data-theme]` blocks, branch `data-theme-switch`). Each new comment saves the mode in the Supabase column `theme`, and opening a comment switches to its mode. Hand-written prototype CSS with a dark-only rule must cover both cases: `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) … }` and `:root[data-theme="dark"] …`.

## Review tools: Inspector

The same data as the report, inside the prototype, as the designer asked on 1 December 2026. It reads `src/prototype/report.json`; until that file exists the Inspect button stays hidden.

- **I or the Inspect button** turns it on; **I again, Esc or Done** turns it off. Comment mode and the Inspector are never on at the same time; C or I switches from one to the other.
- **On the screen:** the report's numbered badges in its colour code (design system, composition, gap; a red ring for an issue). Hovering a described part outlines it and shows its name; a click on the part or its badge selects it. Parts the report does not describe do not respond. While it is on, clicks select and do not work the prototype.
- **The panel:** the parts of the screen shown right now, with their report numbers, origin, props, issue and a Storybook link for design system parts. Choosing a row outlines the part and scrolls it into view.
- **States:** when a screen has several states in the report (loading, streaming), the state whose parts all match wins, so the numbers are the report's.
- **On a phone:** "Inspect" beside "Comment"; in the Inspector, "Parts" and "Done"; a tap on a badge opens the list as a sheet.

## Review tools: comments

The tools live in `src/prototype/_tools/` and have a neutral look of their own (system colours, no design system token), so nobody mistakes them for the product. The design-system-only check skips that folder and says so in its report.

They work like comments in Figma, as the designer asked on 1 December 2026:

- **The toolbar** shows only the PRD title (also the browser tab title), the Comment button with the number of open comments and a `C` hint, the Inspect button with an `I` hint, and, on the designer's own machine only, Download. No mode badges, version or extra links: the designer found they added nothing.
- **C or the Comment button** turns comment mode on: the pins and the comment list appear, and a click on the screen places a pin. **C again, Esc or Done** turns it off and hides them, so the prototype is fully usable. C also works while the prototype screen has the focus.
- **Writing a comment:** name and text, Save. Esc cancels it. Comment mode stays on after saving, as in Figma.
- A pin stays on its element and follows it when the screen scrolls. The list shows author, time, screen and the version of the file; a comment can be resolved and reopened. Resolved pins are hidden.
- **On a phone:** a small "Comment" button over the screen; in comment mode, "List" and "Done" beside it, and the form opens as a sheet.

Set the title in `review.config.ts` (`title`): the title of the PRD.

Where comments are kept is set in `src/prototype/review.config.ts`:

- **Both Supabase values empty:** "This browser only". Each reviewer sees only their own comments. Good for trying the tool; not a review.
- **Supabase address and public key filled in:** "Live". Everyone who opens the prototype sees all comments, refreshed every four seconds.

Setting up the live store (the designer chose Supabase "for testing purposes" on 1 December 2026; it is not a final decision):

1. The designer or their IT team creates the Supabase account and project. Never create an account for them, and never ask for a password.
2. They paste `assets/supabase-comments.sql` into the project's SQL editor. One table serves every prototype; the `prototype` name in `review.config.ts` tells them apart, so keep it free of client names.
3. They paste the project address and the public ("anon") key into `review.config.ts` themselves. The public key is meant to travel inside the file. The service key must never be put there; if they send it by mistake, tell them to rotate it.
4. Rebuild the single file: the values are fixed at build time.

Tell the designer plainly what this means: comment text, author names, screen names and pin positions are stored at a third party; anyone holding the file can read and add comments; and sending client material there is their organisation's decision. The storage is one small interface in `_tools/store.ts`, so another store (a spreadsheet in their own Microsoft 365, for example) can replace it without changing the tool.

Known limits: a pin is tied to an element by its position in the page, so on a list that grows (new rows at the top) an old pin can end up on the neighbouring row; and the live store refreshes every four seconds, it is not instant.

Tested on 1 December 2026 against a real project: a comment made in one browser appeared in a second, separate one after 1.8 seconds, resolving it showed in the first, and the public key was refused when it tried to rewrite a comment's text or to delete. A publishable key (`sb_publishable_…`) must travel on the `apikey` header only: on `Authorization` it is rejected as an invalid JWT. `_tools/store.ts` handles both kinds of key.

The Supabase MCP server, if the designer has added it, can create the table and check it. Ask for a narrow feature set (`database,docs,debugging`) and project scope in the workspace folder, never inside the repository. It cannot read API keys; the designer copies the publishable key from Project Settings, API Keys.

## Changes and versions (iterating a built prototype)

Designer's decisions, 2 December 2026 (designs: `docs/superpowers/specs/2026-12-02-prototype-iteration-design.md`, then `docs/superpowers/specs/2026-12-02-studio-chat-design.md`, which replaced the Changes panel and the pending list with a chat). A built prototype changes only through the changes chat, and each build makes a new version. Nothing is overwritten.

**Files.** `<folder>/versions/v<n>/` holds a version's single file, `general-report.html` and `.pdf`, `report.json`, the check files, `source/prototype/` plus `source/prototype.html`, and `changes.json` (`n`, `date`, `note`, `items` with `outcome` "done" or "declined" and `what` was changed, `departures`). `brief.json` (or the `library.json` entry) has `versions` and `current`. Each version's `stamps` lists every build stamp of its single file: a rebuild within a version appends its stamp, so a comment's `version` maps to its version. The PRD stays at the folder root and is never edited by an iteration. The chat is saved in `<folder>/changes/chat.json` (never published). Shared code: `scripts/versions.mjs`, `scripts/version-lib.mjs`.

**The studio.** On the card and the table row, `v3 ▾` switches the version this card opens and downloads (not saved: a reload shows the latest) and says "Viewing v1 of 3" for an older one. In the viewer, a round button bottom right opens the changes chat (`src/studio/Chat.tsx`, server `scripts/studio-chat.mjs`). **Fix** on a comment inside the file sends it to the chat as a quoted message and the file marks it "In the chat"; the designer can also type a change. Opening the chat closes the file's comment panel and the other way round: one panel at a time. None of this exists in the published gallery or in a file opened outside the local studio. A `changes/pending.json` left from before the chat is moved into the chat once, as the designer's earliest messages, and deleted.

**The chat.** It runs Claude through the Agent SDK on the studio server, with the API key the designer puts in `sds/.env.local` (`ANTHROPIC_API_KEY`; never read aloud, copied or printed; errors are redacted). The designer picks Sonnet 5.5 or Opus 5.5 in the chat. Two kinds of turn:

1. **A message** (read-only: Read, Glob, Grep). Claude restates each request as one concrete change (screen, design system part) and checks it against the PRD: "in the PRD", "not in the PRD" or "against the PRD", quoting the line. A part the design system lacks is a gap. When it is ready it proposes the change table through `propose_build`, and the chat shows it with **Build v<N+1>** and **Not yet**: this is the gate, and only the designer's click passes it.
2. **A build** (after Build v<N+1>). Edit and Write only in `src/prototype` and `<folder>/changes`; Bash only `node .claude/skills/prd-prototype/scripts/version-start.mjs <slug>` and `version-finish.mjs <slug> --note … --changes …`. `version-start` makes the prototype live (saving another live one back to its own latest source first). `version-finish` runs, in order: the anonymisation scan against the terms file (blocking; prints only where and which term number), the design-system-only check (blocking), the accessibility check at the brief's sizes (reported), the general report, the single file, then writes `versions/v<N+1>/` with `source/`, `changes.json`, gaps carried over, and the version entry plus `current`. The report of v<N+1> has **"Changes in this version"** and **"Departures from the PRD"** (change, what the PRD says, why, agreed by and date; departures add up over every version, because the PRD is unchanged).

After a build the chat shows **Open v<N+1>** and, when comments were fixed, **Mark N comments fixed in Supabase**: on the designer's click the studio sets `resolved = true, fixed_in = 'v<N+1>'` with the public key of the file's `review.config.ts`, filtered by prototype (the column, its grant and check are in `assets/supabase-comments.sql`). Each turn has a cost cap and the chat shows the cost in euros. A test build cost about €0.12 and 72 seconds; a message about €0.02.

**"apply the changes to <slug>" in a Claude Code session** still works as a fallback: same gate (the change table, the designer's own words row by row), then the two version scripts as above, then the Supabase write only after the designer's yes.

**Publishing.** `scripts/assemble-gallery.mjs <docs/prototypes> <studio static build> <prototypes-site> --terms docs/prototypes/.anonymise-terms` writes the gallery: every version under `files/<slug>/v<n>/`, version 1 also at `files/<slug>/` so links shared before versions keep working, and never `changes.json`, `pending.json`, `chat.json`, `report.json` or `source/`. It stops when a name from the local terms file appears anywhere, version notes included. Publishing (commit, pull request, merge) still needs the designer's yes.

## Sharing: one self-contained file

```bash
node .claude/skills/prd-prototype/scripts/build-single-file.mjs --out-dir <folder of the PRD> --name <neutral name>
```

It writes one HTML file with the scripts, styles, images and the Inter font inside, the review tools, and a version stamp (date and time of the build, shown in the toolbar and saved with each comment). It prints the path on its last line and says on the line before whether the fonts were embedded; that step needs network access once, and without it the file falls back to a system font. The same file is offered by the "Download single file" button in the toolbar while the prototype runs locally.

After building, open the file from disk and check it: it must make no request to the outside, show the right font, and take a comment that survives a reload.

Three ways to share, in the order to offer them:

1. **Send the file** (Teams, email). Works for every prototype. Each version is a new file; the stamp tells them apart.
2. **A public link** next to the Storybook on GitHub Pages. Only after the anonymisation check passes, and only when the designer asks: it means committing and deploying.
3. **A Claude artifact inside their organisation.** Not verified: nobody has tried whether the file works there or whether their admin allows sharing. Say so.

## Send to Figma

The studio's send button (upload icon, on every built prototype, before the viewer button) copies `send <slug> to Figma` and reminds the designer to open the Prototypes file and run the Desktop Bridge plugin. Only you can drive Figma, so this command is the hand-over. Target file: `https://www.figma.com/design/gwyP2Joc5x7i5ycytaxuqb/Prototypes`, file key `gwyP2Joc5x7i5ycytaxuqb`. Use the `figma-console` tools and read the `figma-console-api` skill before the first `figma_execute`.

1. **Check the connection first, and stop if it fails.** Run `figma_get_status` with `probe: true`, then `figma_list_open_files`. If no open file has key `gwyP2Joc5x7i5ycytaxuqb`, build nothing and tell the designer, in these three steps: open the Prototypes file in Figma Desktop; run Plugins, Development, Figma Desktop Bridge; say when it is running. Never build in another connected file (often the design system file is the only one). When it is connected, `figma_navigate` to it with `lock: true`.
2. **Check the library.** For every component in `src/prototype/report.json` (or the imports of the screens when there is no report), run `figma_search_components` by name. List what was found and what was not before building. A component that is not found becomes a gap frame, never a lookalike.
3. **Build with components, auto layout and the code's structure.**
   - Use the page `Prototypes` (reuse it if it exists), and one section per prototype named `<title>, <date>`. A rerun replaces that section or adds a dated one; never a second page.
   - Inside the section: a `Library` row (one instance of each component the prototype uses), one container frame per state in `a11y-steps.json` (named like the state), and a `Gaps` note.
   - Every screen state is one container frame, with auto layout and no loose shapes. Everything inside it is a component instance or an auto layout frame.
   - The layer tree mirrors the React tree: container > screen component (`ContactForm`) > `Flex` / `Grid` containers > components. Name layers after the code (`ContactForm`, `proto-phone`, `InputField`, `SelectField`). `Flex direction` and `gap` become auto layout direction and spacing; `Grid columns` become auto layout rows with fill-width children; a composition from the prototype CSS (`proto-phone`) is its own auto layout frame.
   - Set instance properties from the props in the code (label, placeholder, error message, state), with `figma_set_instance_properties`. Bind spacing and fills to the design system's variables, never raw numbers.
   - **A gap never changes what the screen looks like.** Build the closest instances exactly as the code renders them, with no outline, note or wrapper inside the state frame (a red box around the phone row or the privacy link made the first build differ from the code). Show gaps in the `Gaps` frame beside the screens, one line each (`G-n`, kind, effect, suggested action, copied from the gap report; if there is no gap report, it says so). When a value exists in code but not in the Figma component set (for example a neutral Button), set it by hand, name the layer to say so, and list it as a gap.
   - **Match the rendered code, not the component defaults.** Read the real values from the running prototype (below) and set: width behaviour (hug or fill), text line heights, number formats (`2000`, not `2.000`), where a text sits (the counter is below the textarea, not in the description above it), text that must wrap (set the text to fill and auto height inside its row), hidden empty slots (an empty Notification title), the light or dark mode of the frame (the prototype starts light), and the button label of each state ("Enviando…").
4. **Fit passes: compare with Playwright, by number, and repeat until it matches.** The designer asked (1 December 2026) for as many passes as it takes until the frames fit almost exactly. "Looks right" is not a result; measured differences are.
   - **Pass 0, measure the code.** `node .claude/skills/prd-prototype/scripts/figma-fit.mjs <single file or url> --steps <a11y-steps.json> --out <scratchpad>/fit` renders each state at the device width (default 390, in a window tall enough that nothing scrolls), saves a screenshot per state and lists every block with y, height, x and width (`--deep '<selector>'` adds blocks inside a block). Use the built single file when there is one, so the numbers are the ones reviewers see. For a block that differs, dump its inside in the browser (computed padding, gap, font size, line height, child boxes).
   - **Pass 1, measure Figma the same way.** One `figma_execute` returns, for each state frame, the `y`, height and width of the same blocks (`absoluteBoundingBox` minus the frame's origin). Compare block by block.
   - **Pass 2 and on.** Fix the largest difference first, measure again, repeat. Then a visual pass: `figma_capture_screenshot` of each frame next to the browser screenshot of the same state (the PNGs are in `--out`), for what numbers do not see (fills, icon colours, alignment, wrapping). Fix, measure again.
   - **Stop** only when every block is within about 1 px in height and position and the pictures differ only in what the library cannot do (a frame border, emoji rendering, a variant it lacks). List those, with the last measured difference per state, and say which fixes are overrides on instances (they live in the file, not in the library).
   - **Causes met so far** (check they still hold):
     - The code's body text has a 25.6 px line height; the library text component 22 px. Override the line height on the text nodes.
     - Library icon buttons are 36 px (small) and 44 px (medium); the code draws 32 and 40. Resize the instances.
     - A library card has a 240 px minimum width, which breaks two-column grids at phone width: set the instance's `minWidth` to null. It also counts its stroke in the layout (inner widths 2 px short): set `strokesIncludedInLayout = false` on cards and on the state frames.
     - A library card with an image asset is full-bleed and its icon box is 32 px; the code pads the image and draws a 24 px icon. Switch the asset off and put the icon or image placeholder inside the card's slot, 24 px above the text, as the code lays it out. Appending to a slot works (`slot.appendChild`).
     - A Notification without an `icon` prop has no icon: switch it off, and hide the empty title row.
     - Styling the library lacks (brand card fill, active tab background): copy the paint from a library instance that has it. A variable fetched by id can resolve to grey in the file.
     - Rows of cards in a grid: let the cards fill the row's height, as a CSS grid does.
     - A word wider than its column overflows in the browser and breaks mid-word in Figma: put a line break in the text.
     - `findAll` can crash on instance parts that no longer exist after overrides: walk the tree and put each node in `try`.
     - Setting a variable on a library instance by `importVariableByKeyAsync` can hang; read the bound variables from the library instances instead.
5. **Verify the structure.** The layer tree is as in step 3, nothing overlaps or clips, and the section has one screenshot. Say what was not built.
6. **Save the link to the section** (on the prototype and on its current version's entry in `versions`, so the version menu keeps each version's link). Read the section's id (`figma_execute`: the section named `<title>, <date>` on the page `Prototypes`) and write `"figmaUrl": "https://www.figma.com/design/gwyP2Joc5x7i5ycytaxuqb/Prototypes?node-id=<id with : replaced by ->"` into the prototype's `brief.json` (or its entry in `docs/prototypes/library.json` for an older prototype without a brief). A rerun that adds a dated section overwrites the link with the new one. The studio then shows "Open in Figma" (Figma icon) on the card and the table row, locally and in the published gallery, and the send button reads "Send to Figma again". If the gallery is published, the link reaches it only when the gallery is rebuilt and published again.
7. **Report in chat** what was built, the differences that remain, which parts are gaps, what was not verified, and the link. Commit nothing.

## Things learnt on the first run

- **File previews are locked down.** Teams (and other previews) show an HTML file in a sandboxed frame with no browser storage and no real address. Reading `localStorage` there throws and stopped the whole page ("Some content didn't load"). The tools use `_tools/memory.ts`, which falls back to memory, and `main.tsx` skips the resizable frame when the page has no http, https or file address. Test a new build in such a frame before sending it: a page with `<iframe sandbox="allow-scripts" srcdoc="…">` holding the file.

Each of these cost a round. They are about this design system as it was on 30 November 2026; check they still hold.

- **Button labels do not wrap.** Two long labels side by side overflow a phone. `ButtonGroup align="stack"` puts them one above the other.
- **A pressable `Card` covers itself.** `interactionProps` lays a control over the whole card, so buttons inside it cannot be pressed. For a card with its own actions, use a header row with a small `IconButton`.
- **`Card` centres its content, not its asset,** and its smallest padding is large for a phone.
- **`Tag` ignores `className`.** Wrap it when it needs one. A `Tag` holding only an icon makes a coloured marker with no new style.
- **`Flex` has no element type.** Use a `role` when list semantics matter, or one `Grid` for rows whose columns must line up.
- **`NavigationButton` with the icon above the label is a tab bar item.** It has no disabled style.
- **`IconLoader` has eight identical spokes.** Rotating it shows nothing.
- **A scroll area with no control inside cannot be scrolled by keyboard.** Give the scrolling `main` a `tabIndex` of 0.
- **Positive `Tag` and danger `Button` fail contrast in light mode** (2.77 and 3.74 to 1). Any screen that uses them inherits the failure until the tokens change.
- **Components that use `useMediaQuery` change at phone width** (`Card` always becomes vertical).
- **Comment mode blocks the prototype, on purpose.** It must be easy to leave: C, Esc and Done all do it. Shortcuts are ignored while typing (except Esc) and with Cmd or Ctrl, so copying still works.
- **Started from the dev server, a build inherits development mode.** The single-file script forces production, or the file carries the development libraries and grows by a fifth.
- **Another session may be working in the same repository.** Read a tracked file right before changing it, and keep prototype files out of other people's commits.

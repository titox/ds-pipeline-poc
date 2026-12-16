# Requirements: the Prototype studio and the PRD-to-prototype workflow

Written on 16 December 2026, the last day of the proof of concept (PoC). It describes what the Prototype studio and the `prd-prototype` workflow do and must do, as the sources show it. Where the sources disagree or are unclear, the point is listed under "Known limits and open items".

Names used in this document:

- **PRD**: a product requirements document, the input.
- **Brief**: the answers of the studio's "New prototype" form, saved with the PRD.
- **Single file**: one self-contained HTML file of a prototype, with its review tools, to send to reviewers.
- **General report**: one HTML page (and PDF) with screenshots, numbered callouts and the gaps.
- **Gap**: something the PRD needs that the design system does not have.
- **Gallery**: the read-only, published copy of the studio's library.

## 1. Purpose

A designer gives a PRD and gets a clickable React prototype built only from the design system, plus a list of what the design system lacked. Both results matter equally: the prototype shows the design system works, the gap list shows where it does not. The Prototype studio is the local page where prototypes are started, viewed, reviewed, changed and shared.

## 2. Users and roles

| Who | Role |
|---|---|
| Designer | Fills in the brief, judges every gate in their own words or with a click, decides on gaps and departures from the PRD, decides what is published. |
| Claude | Builds the prototype. Either in Claude Code ("run the brief <slug>"), or inside the studio's chat through the Claude Agent SDK on the local studio server. |
| Reviewers | Open the single file or the gallery and leave pinned comments. |
| Design system team | Reads the gap report and the accessibility findings. |
| Workshop or video audience | Watches a first build in the studio (demo use). |
| Designer's IT team | Creates and owns the comment store account (Supabase) if live comments are used. |

## 3. Functional requirements

### The one rule: nothing invented

- **FR-1** Every element on screen must be a design system component (from `primitives`, `compositions`, `layout`, `icons` or `images`, with props that exist in its source), a composition of such components with positioning only, or a listed gap.
- **FR-2** A composition must have no colour, type, radius, shadow or spacing of its own; any value it needs must be a `--sds-*` token.
- **FR-3** A gap must never be filled quietly. It must be listed, and the designer decides what to do.
- **FR-4** The design-system-only check (`check-ds-only.mjs`) must fail on an import from outside the design system, a plain HTML element other than `div`, `main` and `span`, an unknown component, a raw colour or size, or a hand-declared `--sds-*` token. It must skip the review tools folder and say so.

### Starting a prototype (the studio form)

- **FR-5** The "New prototype" form must show four things: the PRD (pasted or uploaded), the devices (iPhone, iPad, Desktop), where to build ("In the studio" or "In Claude Code") and the model. Title, language, flows, model screen and start device must sit under "More options".
- **FR-6** The title must default to the PRD's first heading. The start device must default to the first device ticked. Language, flows and model screen must be read from the PRD when left empty.
- **FR-7** The form must save `brief.json` and `prd.md` in a folder per prototype in the workspace, never in the repository.
- **FR-8** With "In Claude Code", the studio must save the brief and tell the designer to say "run the brief <slug>". With "In the studio", it must open the viewer with the chat and start gate 1.
- **FR-9** The model picker must offer Sonnet 5.5, Opus 5.5 and Fable 5.2.

### Building through four gates

- **FR-10** Every PRD must be anonymised before gate 1: the PRD is edited in place to name no client, client product, partner or real person, using generic words.
- **FR-11** Gate 1 must send three tables, with no code: requirements covered (and by which component), compositions, and gaps (with a proposed decision each), plus what was not verified.
- **FR-12** Gate 2 must build only the simplest screen, with the shell around it, at the start device size.
- **FR-13** Gate 3 must build the other screens one at a time, in the order of the PRD's main flow, and report what works (measured), where each part comes from, and "For your judgement".
- **FR-14** Gate 4 must start as a motion proposal table (character, values, where it applies and where not, reduced motion). After applying, each motion must be checked to be visible, not only running.
- **FR-15** At each gate the build must stop and wait for the designer's own words or click. In the studio, gates are chat cards: Approve or Change (gates 1 to 3), Apply or Skip (gate 4). "Change" must open a text box. Change at gate 3 rebuilds that screen and shows its card again. Skip at gate 4 ships version 1 without motion, and the report says so.
- **FR-16** While a studio build runs, the viewer must show the work in progress and open each screen under review.
- **FR-17** Only one prototype may be live in `src/prototype/` at a time. Switching must first save the live one's source to its latest version folder.

### Checks after every screen

- **FR-18** After every screen the workflow must run TypeScript, ESLint (no warnings), the token lint and the design-system-only check, and report the numbers.
- **FR-19** In the browser the workflow must walk the main flow, check that every required PRD string is on screen, measure timed behaviour, check for sideways scrolling at the target width, and say what it did not test.

### Accessibility check

- **FR-20** After the last screen and again after motion, `a11y-check.mjs` must run axe (WCAG 2.0, 2.1 and 2.2, levels A and AA) on every listed state, in light and in dark, and walk each state with Tab to check that every control is reached, has a name and has a focus style.
- **FR-21** It must run at every size the brief names, one report per size.
- **FR-22** A failure inside a design system component used as designed must go to the gap report with its measured values. A failure in the prototype's own structure must be fixed and checked again.

### The general report

- **FR-23** At the end, `build-report.mjs` must write one self-contained HTML report and the same report as a PDF (A4, one screen per page).
- **FR-24** The report must take its screenshots from the running prototype and place each numbered callout on the live element. It must fail and name the callout when a selector matches nothing.
- **FR-25** Each callout must say the component, its origin (design system, composition or gap), the variant and props actually used, an issue when there is one, and a Storybook link for design system parts.
- **FR-26** The report must contain key figures, PRD coverage per acceptance criterion, the gaps, accessibility, motion, possible new components, proof that nothing was invented, choices made without a design and what was not verified. The check report, the accessibility report, the gap report and the PRD must be kept as appendices.

### Review tools (inside every prototype)

- **FR-27** The page must open three ways: `/prototype.html` (review tools), `#plain` (the prototype alone, used by every automatic check) and `#frame` (loaded by the tools).
- **FR-28** On a wide window the prototype must run in a frame the reviewer sizes: presets iPhone 390 × 844, iPad portrait 820 × 1180, iPad landscape 1180 × 820, Desktop 1440 × 900, plus drag handles (320 × 480 to 2560 × 1600). A frame bigger than the window must scale down while laying out at the real size.
- **FR-29** A sun and moon button must switch the prototype between light and dark. It must start from the computer's setting and be remembered.
- **FR-30** Comments must work like comments in Figma: C or the Comment button turns comment mode on; a click places a pin; C, Esc or Done leaves. Pins must stay on their element. Comments can be resolved and reopened.
- **FR-31** Each comment must save the author, time, screen, file version, frame size and light or dark mode.
- **FR-32** The Inspector (I key) must show the report's numbered parts on the screen and in a panel, with origin, props, issue and a Storybook link. It must stay hidden until `report.json` exists.
- **FR-33** The review tools must look and work the same in every prototype. They must be improved in the skill's `assets/_tools/` and copied, never edited for one prototype.
- **FR-34** Comment storage must be "This browser only" when no store is set, and "Live" (all reviewers see all comments) when the Supabase address and public key are filled in.

### Library and viewer

- **FR-35** The library must show one card per prototype, in a Cards view and a Table view (Name, Updated, Screens, Comments, Devices, Actions). A brief that is not built yet must carry a "Brief" chip.
- **FR-36** Each prototype must have one primary action, "Open in viewer", and a "More actions" menu: Open in Figma, Send to Figma, the downloads (report PDF, HTML file, PRD), "Open work in progress" for a live brief, and Remove (after a confirmation; a prototype's own folder goes to the macOS Trash).
- **FR-37** In the viewer, the prototype's title in its own toolbar must be a menu of every built prototype. The version on show must sit next to it.
- **FR-38** The studio should be installable as an app in Chrome or Edge (manifest, icons, service worker).

### Changes and versions

- **FR-39** A built prototype must change only through the changes chat (or, as a fallback, "apply the changes to <slug>" in Claude Code). Each build must make a new version. Nothing may be overwritten.
- **FR-40** "Fix" on a comment must send it into the chat as a quoted message, and the comment must then read "In the chat". The designer can also type a change.
- **FR-41** Only one panel may be open at a time: opening the chat closes the comments, and the other way round.
- **FR-42** A message turn must be read-only. Claude must restate each request as one concrete change and check it against the PRD ("in the PRD", "not in the PRD" or "against the PRD", quoting the line). It must then show the change table with "Build v<N+1>" and "Not yet".
- **FR-43** Nothing may be built until the designer clicks "Build v<N+1>". A change against the PRD must be warned first, and built only if the designer agrees. The PRD file must never be edited.
- **FR-44** A build must run, in order: the anonymisation scan (blocking), the design-system-only check (blocking), the accessibility check at the brief's sizes (reported), the general report, the single file. It must then write `versions/v<N+1>/` and update `brief.json`.
- **FR-45** The report of each new version must have "Changes in this version" and "Departures from the PRD", with departures adding up over every version.
- **FR-46** After a build, the chat must show "Open v<N+1>" and, when comments were fixed, "Mark N comments fixed in Supabase". The comments must be marked only on the designer's click, only for this prototype.
- **FR-47** Each version's card must offer a version menu (`v3 ▾`). Choosing an older version must change only what that card opens and downloads, and must say "Viewing v1 of 3". A reload returns to the latest.
- **FR-48** The chat must show the cost of each turn in euros.

### Sharing

- **FR-49** `build-single-file.mjs` must write one HTML file with scripts, styles, images, the Inter font and the review tools inside, and a version stamp shown in the toolbar and saved with each comment.
- **FR-50** The single file must make no request to the outside (except the comment store when live), and must work inside locked-down previews such as Teams, where browser storage is not allowed.
- **FR-51** `assemble-gallery.mjs` must build the read-only gallery: every version under `files/<slug>/v<n>/`, version 1 also at `files/<slug>/` so older links keep working. It must never copy `changes.json`, `pending.json`, `chat.json`, `report.json` or `source/`. It must stop when a name from the local terms file appears anywhere.
- **FR-52** The gallery must have no chat, no Fix and no build. It must show every version, switchable.
- **FR-53** Publishing (commit, pull request, merge) must need the designer's yes.

### Send to Figma

- **FR-54** "Send to Figma" must copy the command `send <slug> to Figma` for Claude Code. Claude must check that the Prototypes file is open with the bridge plugin and must stop if it is not. It must never build in another file.
- **FR-55** Claude must build one section per prototype on the page `Prototypes`, with a Library row, one auto layout frame per state, and a Gaps note. Everything inside a state frame must be a component instance or an auto layout frame, with layers named after the code.
- **FR-56** A gap must never change what the Figma screen looks like; it goes in the Gaps frame.
- **FR-57** Claude must measure the code (Playwright, `figma-fit.mjs`) and the Figma frames block by block, and repeat fit passes until every block is within about 1 px. It must list what the library cannot match.
- **FR-58** The link to the section must be saved in `brief.json`, so the studio shows "Open in Figma".

## 4. Non-functional requirements

### Performance and cost

- **NFR-1** A first build of the short demo PRD should take roughly 10 to 15 minutes (an estimate in the design, not a measurement).
- **NFR-2** Each chat turn must have a cost cap: 2 dollars for a message, 5 dollars for a changes build, 3 dollars per first-build turn and 15 dollars per first-build run. The sources quote a test changes build at about €0.12 and 72 seconds, and a message at about €0.02.
- **NFR-3** The live comment store refreshes every four seconds; it is not instant. In a test, a comment reached a second browser in 1.8 seconds.
- **NFR-4** Only one build may run at a time.

### Accessibility

- **NFR-5** Every prototype must be checked against WCAG 2.0, 2.1 and 2.2, A and AA, in light and dark, with a keyboard walk. Order, screen reader wording, motion and touch comfort are not tested and must be reported as such.
- **NFR-6** The review tools must work by keyboard (C, I, Esc) and ignore shortcuts while typing or with Cmd or Ctrl held, so copying still works.
- **NFR-7** Files and comments in British English. Text inside the prototype follows the PRD's language exactly.

### Security and secrets

- **NFR-8** The Anthropic API key must live only in `sds/.env.local` (`ANTHROPIC_API_KEY`), filled in by the designer. It must never be sent to the browser, written to the chat file, logged, printed, read aloud or copied. Errors must be redacted.
- **NFR-9** In the chat, Claude must not read `.env` files. In a build it may write only in `src/prototype/`, the prototype's folder and its version folder, and run only the skill's own scripts. No web access, no git, no publishing.
- **NFR-10** The studio server must refuse changing requests that do not come from the studio page ("Only the studio page may do this.").
- **NFR-11** Only the comment store's public key may travel inside a file. The service key must never be put there; if it is sent by mistake, it must be rotated.
- **NFR-12** The comment table's access rules must let the public key read, insert, and update only `resolved` and `fixed_in`, with no delete.
- **NFR-13** The designer must be told plainly that comment text, author names, screen names and pin positions are stored at a third party, and that sending client material there is their organisation's decision.

### Anonymity

- **NFR-14** Every PRD, prototype, version note, report, picture and published file must be free of client, product, partner and personal names. A scan against the local terms file (`docs/prototypes/.anonymise-terms`, never published) must block a build and the gallery when a name appears. Pictures and PDFs must be rebuilt from the cleaned source, because a text search cannot see them.
- **NFR-15** The prototype folders and the PRDs must stay out of the public repository. Any prototype source that goes into it must pass the anonymisation scan first.

### Hosting

- **NFR-16** The studio runs only on the designer's machine, on the Vite dev server (launch configuration `prototype`, port 8010, `http://localhost:8010/studio.html`). The installed app works only while that server runs.
- **NFR-17** The gallery is static and is published next to Storybook at `/ds-pipeline-poc/prototypes/` on GitHub Pages and on the Bitbucket static site.
- **NFR-18** The studio's first build is for a workshop and a video only. It has no resume: a closed tab or a stopped server loses the run.

## 5. Software and accounts needed

| Item | Version or detail | Needed for |
|---|---|---|
| Node.js and npm | Node 26.13.1 and npm 11.20.0 on the machine used | Dev server, scripts |
| Vite, React, TypeScript | From the design system repository (Vite ^6.3.5, React ^18.2.0, TypeScript ^5) | The studio and the prototypes |
| Claude Agent SDK | `@anthropic-ai/claude-agent-sdk` 0.3.334, installed in the skill folder | The studio chat and first build |
| Anthropic API key | The designer's own, billed separately from any Claude subscription | The studio chat |
| Claude Code | 2.1.330 on the machine used | "run the brief", "send to Figma", fallback changes |
| Playwright and axe | `@playwright/test` ^1.65.1, `@axe-core/playwright` ^4.14.1, plus a browser Playwright can start | Accessibility check, report screenshots, fit passes |
| Supabase project | Chosen "for testing purposes"; table from `assets/supabase-comments.sql` | Live comments (optional) |
| Chrome or Edge | Any current version | Installing the studio as an app |
| Figma desktop, the Prototypes file and the local bridge plugin | Version not recorded | Send to Figma |
| macOS | Used in the PoC | Remove moves folders to the macOS Trash |
| Network access once | For the font download | Embedding the Inter font in the single file |

## 6. Inputs and outputs

| Direction | What | Where and format |
|---|---|---|
| In | PRD | `docs/prototypes/<slug>/prd.md`, Markdown (pasted or uploaded) |
| In | Brief | `docs/prototypes/<slug>/brief.json`: title, devices, start device, language, flows, model screen, slug, status, versions, current, live, figmaUrl |
| In | Older prototypes | `docs/prototypes/library.json` |
| In | Accessibility steps | `src/prototype/a11y-steps.json`, written per prototype |
| In | Report content | `src/prototype/report.json`, written per prototype |
| In | Comment store settings | `src/prototype/review.config.ts` (title, prototype id, Supabase address and public key) |
| Out | Prototype source | `src/prototype/` (live one only) and `versions/v<n>/source/` |
| Out | Single file | `<slug>-prototype-<stamp>.html` |
| Out | General report | `general-report.html` and `general-report.pdf` |
| Out | Check files | `design-system-check.md`, `accessibility-check-<width>.md`, `design-system-gaps.md` |
| Out | Version record | `versions/v<n>/changes.json` (date, note, items done or declined, departures) |
| Out | Chat | `changes/chat.json` (local only, never published) |
| Out | Comments | Supabase table `prototype_comments` (one table for every prototype) |
| Out | Gallery | `prototypes-site/` (`index.html`, `assets/`, `library.json`, `files/<slug>/v<n>/`) |
| Out | Figma | A section on the page `Prototypes` of the Prototypes file |

## 7. Known limits and open items

- **Demo only.** The design says a day-to-day tool "would need more work". One build at a time, no resume, no per-user accounts or cost limits, no chat in single files or the gallery, no several designers on one prototype.
- **Comment store is a test choice.** Supabase was chosen "for testing purposes". A store inside the organisation (for example a spreadsheet in Microsoft 365) could replace it through `_tools/store.ts`; nobody has built it.
- **Pins are tied to position.** On a list that grows, an old pin can land on the neighbouring row. Pins of comments made on an older version may not match a newer layout.
- **Sharing as a Claude artifact is not verified.** Nobody has tried it.
- **Phone-only prototypes stretch on iPad and desktop.** Wide layouts are new work through the gates.
- **No motion tokens.** The design system has none and the token pipeline cannot read Figma's timing and easing variables. Motion values are interim custom properties in `prototype.css`.
- **Known design system issues met in prototypes** (30 November 2026, to re-check): button labels do not wrap; a pressable `Card` covers its own buttons; `Tag` ignores `className`; `NavigationButton` has no disabled style; positive `Tag` and danger `Button` fail contrast in light mode.
- **Rehearsal findings.** From the working notes of 3 December 2026: two fixes (the public Storybook address passed to the build, and the viewer opening the screen under review) were made but not yet seen in a real run; the browser pane once closed during a run; a bullet list inside a chat paragraph rendered flat.
- **The skill has no `references/` folder.** All guidance is in `SKILL.md`.
- **The studio source is in the repository since 16 December 2026** (`src/studio/`, `src/prototype/`, `studio.html`, `prototype.html`, both Vite configs and the prd-prototype skill), checked for client names before the commit. Every new PRD must still be anonymised before it is built (FR on anonymity).
- **Builds started from the dev server inherit development mode.** The single-file script forces production.
- **The PoC workspace sits in a cloud-synced folder.** Copying folders there once made duplicate files named "<name> 2.<ext>", which broke TypeScript. Check for them after a version switch.

## 8. Where the code lives

| What | Where |
|---|---|
| Studio front end | PoC workspace folder, `sds/src/studio/` (`Studio.tsx`, `Chat.tsx`, `icons.tsx`, `main.tsx`, `studio.css`), entry page `sds/studio.html`. Git-excluded. |
| Live prototype and review tools | `sds/src/prototype/` (screens, `PrototypeApp.tsx`, `_tools/`), entry page `sds/prototype.html`, Vite config `sds/vite.prototype.config.mjs`. Git-excluded. |
| Static gallery build config | `sds/vite.studio-static.config.mjs` (builds the read-only studio with `VITE_STUDIO_STATIC=1`). Git-excluded. |
| Skill | `sds/.claude/skills/prd-prototype/` (also reached from the workspace's `.claude/skills/`): `SKILL.md`, `assets/` (starter files, `_tools/`, `studio/`, `supabase-comments.sql`), `scripts/` (studio server and chat, first-build rules, checks, report, single file, versions, gallery, Figma fit) with their tests. |
| Prototype folders | PoC workspace folder, `docs/prototypes/<slug>/` and `docs/prototypes/library.json`; older prototype in `docs/app-prototype/`. |
| Designs and plan | PoC workspace folder, `docs/superpowers/specs/2026-12-02-prototype-iteration-design.md`, `2026-12-02-studio-chat-design.md`, `2026-12-03-studio-first-build-design.md`; plan `docs/superpowers/plans/2026-12-03-studio-first-build.md`. |
| Published gallery | `ds-pipeline-poc/prototypes-site/`, copied to `dist/prototypes` by `.github/workflows/main.yml` and `bitbucket-pipelines.yml`. |
| Studio source | `ds-pipeline-poc`: `.claude/skills/prd-prototype/`, `src/studio/`, `src/prototype/`, `studio.html`, `prototype.html`, `vite.prototype.config.mjs`, `vite.studio-static.config.mjs`. Start with `npm run studio` (port 8010). |

# Requirements: the Figma plugin (RubyLint 3 and Ruby DS)

Written on 16 December 2026, the last day of the proof of concept (PoC). It describes what the plugin does and must do, as the sources show it. Where the sources disagree or are unclear, the point is listed under "Known limits and open items".

Names used in this document:

- **RubyLint 3**: the audit plugin, rebuilt on the open-source plugin FigmaLint 3.0. Version 3.0.0.
- **RubyLint Local**: the company edition of RubyLint 3. No AI key, no network.
- **Ruby DS**: one plugin that holds RubyLint Local and the plugin side of the local Figma bridge, with three steps on one screen: Checks, Claude, Hand-off.
- **The bridge**: a local copy of the open-source figma-console MCP server (version 2.5.1), changed so that nothing leaves the machine. Claude Code talks to Figma through it.
- **The contract**: the plugin's JSON export. The code checks compare the code with it.

## 1. Purpose

The plugin checks a design system component in Figma before it is built. It finds hard-coded values, missing states, accessibility problems and naming problems, helps fix them, and exports a specification for developers and for Claude. Ruby DS adds one more thing: the designer and Claude Code work on the same component from one plugin panel, with no copy and paste.

## 2. Users and roles

| Who | What they do with the plugin |
|---|---|
| Component designer (main user) | Selects a component, reads the checks, approves fixes, makes the illustrations, answers Claude's questions in the panel, downloads the hand-off. |
| Any designer, without Claude | Runs a "preflight" check. Step 1 works with no Claude and no connection. |
| Claude Code (in VS Code), running the `ruby-ship` skill | Reads the export, writes the AI text, proposes illustration pairs and asks the designer questions, all through the bridge tools. It never changes Figma before the designer says yes. |
| iOS, Android and product teams | Receive the hand-off zip. |
| Maintainer | Builds the plugin, keeps the tests passing and keeps the bridge security patches in place. |

## 3. Functional requirements

### Selection and analysis

- **FR-1** The plugin must run in Figma Design files only (not FigJam, Slides or Dev Mode).
- **FR-2** The plugin must accept a frame, component, component set, instance or group. An instance must be analysed as its main component, and a variant as its whole component set.
- **FR-3** Ruby DS must run the checks as soon as a component or component set is selected, with no button. RubyLint 3 must start them from the Analyse button or Cmd/Ctrl+Enter.
- **FR-4** Every analysis must read the component again, so an earlier result never hides a later edit.
- **FR-5** While an analysis runs, the Analyse button must become "Stop analysis". A stuck analysis must recover on its own after 90 seconds.
- **FR-6** The plugin should remember the last result per component and show it, marked as restored, when that component is selected again. It must say when the component changed since then.
- **FR-7** Batch mode should analyse several selected components in one pass and should be stoppable between components.
- **FR-8** Layers whose name starts with `.` or `_` must be left out of the token and naming checks, with everything inside them.

### Checks

- **FR-9** The plugin must sort every value into Figma variable, Figma style or hard-coded, in five groups: colours, spacing, typography, effects and borders.
- **FR-10** The plugin must not report hard-coded values inside vector artwork (icons, logos, illustrations), nor on the component set's own wrapper frame.
- **FR-11** The plugin must find the expected interactive states for each kind of control (button, link, text field, checkbox, dropdown, tab, chip, other) and list the ones that are missing.
- **FR-12** The plugin must check touch target size, focus state, minimum font size and text contrast. Touch targets follow WCAG 2.2 (24 × 24 px is the minimum).
- **FR-13** The plugin must offer three platform reviews: Web (WCAG 2.2 and the design system's own rules), iOS (Apple HIG) and Android (Material 3). The designer ticks which ones to show. Each must have its own score.
- **FR-14** The plugin must run the "AI handoff" checks: variables mapped to code, auto layout, property names, usage guidance, annotations and detached copies. They must be listed as checks and must not change the audit score. Code Connect must be listed as "not checked", because plugins cannot see it.
- **FR-15** The plugin must report one score, the audit score: a weighted pass rate over tokens, states, component setup, accessibility and layer naming. The score must be the same with or without an AI key.
- **FR-16** The plugin must offer an adoption sheet: five criteria scored 1 to 3, a total out of 15 and the decision it leads to. The scores must be saved on the component.
- **FR-17** Every check must be listed, passes included, with its measured value and its target. A "Problems only" filter must narrow the list.
- **FR-18** Ruby DS should add two pre-export checks: text in a fixed-width frame that would wrap with a longer value, and a description that names a token that is not bound.

### Fixes that change the Figma file

- **FR-19** Every fix must show what it will change and must wait for the designer's confirmation before writing.
- **FR-20** Token binding must search local and published library variables and must respect Figma's variable scopes. The plugin must never create variables.
- **FR-21** Layer renaming must offer six naming styles and a preview before applying.
- **FR-22** "Set code syntax" must fill in a variable's web code syntax from its path, must never change code syntax that already exists, and must be undone in one step.
- **FR-23** State creation must add the Hover, Focus, Pressed and Disabled variants the ticked reviews report as missing, either styled with state tokens or as plain copies.
- **FR-24** "Fix all & recheck" must apply the token, naming and state fixes in one confirmed step and then analyse again.
- **FR-25** The plugin should write ARIA notes to the layers as Dev Mode annotations, and keep the annotations already there.
- **FR-26** The plugin should build an instance sheet: a grid of live instances next to the component, which replaces its earlier sheet and never touches other frames.

### Illustrations

- **FR-27** The designer must be able to make the do and don't frames and the anatomy frame in the plugin's Illustrations section, edit the pairs, and reorder anatomy parts by dragging or with the arrow keys.
- **FR-28** The illustration frames must be exportable as PNG at 4x, and their pairs, parts and frame ids must travel in the contract under `illustrations`.
- **FR-29** In Ruby DS, Claude must be able to put proposed pairs into the Illustrations draft (bridge tool `propose_pictures`). The plugin must refuse a scene whose property or value the component does not have, and must name the pair, side and property. Only the designer builds the frames.

### Exports and hand-off

- **FR-30** RubyLint 3 must export four files named after the component: `<name>-markdown.md`, `<name>-handoff.html`, `<name>-ai-prompt.md` and `<name>-json.json`.
- **FR-31** "Copy for Jira & Specs" must copy a Markdown hand-off to the clipboard: summary, acceptance criteria, variants and properties, states, tokens, ARIA, AI handoff problems and open issues.
- **FR-32** Every key of the JSON contract must always be present (`null` when empty), except `figmaUrl`, which appears only when the file's link is known.
- **FR-33** RubyLint Local's JSON must carry an `aiRequest` block: the prompt RubyLint 3 would send to the AI, with an empty `answer` for Claude in VS Code to fill.
- **FR-34** Ruby DS must offer one button, "Download hand-off (.zip)". The zip must hold the contract JSON, the Markdown, the Jira text and the PNGs at 4x.
- **FR-35** Ruby DS must keep the hand-off button closed while a check fails, while a fix is not yet "Looks right", or while pictures exist that the designer has not approved. When there are no pictures, the button must not wait for them.
- **FR-36** The export Claude reads (`get_rubyds_export`) must never be blocked by a failing check, and must re-run the checks before it answers.
- **FR-37** Once Claude's AI text is approved, Ruby DS must store it on the component (`set_rubyds_ai_answer`) and include it in every later export and in the Jira text.

### Ruby DS: Claude step, cards and fix review

- **FR-38** Ruby DS must show three steps on one screen, one under the other: 1 Checks, 2 Claude, 3 Hand-off. The open step is the first one not done. Done steps collapse to one line with a tick.
- **FR-39** "Send to Claude" in the panel, or typing in the Claude Code chat, must start the same run on the selected component.
- **FR-40** While Claude works, step 2 must show a feed: one line per thing done or waited for.
- **FR-41** Claude's questions about the design must appear as cards in the panel (kinds: choice, text, description, pictures, fix plan, fix check). The answer must go back only to the Claude session that asked.
- **FR-42** Where a question asks for the designer's own words, the card must have a text box and no button that approves the text.
- **FR-43** Before a Figma fix, Ruby DS must show a fix plan card naming every variant, layer and token that will change. Nothing in Figma may change before "Yes".
- **FR-44** Before a fix starts, Ruby DS must record the component's state. After the fix, a fix check card must list each change with "Show" (selects and zooms on the canvas), "Looks right", "Undo" and "Ask for a change".
- **FR-45** "Undo" must restore the component as it was before the fix and remove nodes the fix added. If a node was deleted, Undo must refuse, restore nothing and name the missing layers. Undo must act on the component the fix began on, never on the current selection.
- **FR-46** If Ruby DS is closed or reloaded while a card is open, the card must be shown again when Ruby DS reconnects, and the waiting Claude call must answer "waiting", not an error.
- **FR-47** A header indicator must always show the connection state: Not connected, Not paired, Connecting, Connected, Claude listening, Claude working, Error. A click must open the details: port, server version, Claude state, the three security switches as read from the server, a log with filters and "Copy log", and "Reconnect".
- **FR-48** When not connected, the details must give three fix-it steps and say that the preflight checks still work without Claude.
- **FR-49** Every `figma_*` tool of the bridge must keep working while Ruby DS is open, as it does with the bridge plugin.
- **FR-50** A "Who codes" setting should exist with one choice today, "Claude".

### Bridge tools for Ruby DS (server side)

- **FR-51** The bridge must offer these tools to Claude: `listen_for_send`, `wait_for_send`, `feed`, `ask_designer`, `get_rubyds_export`, `set_rubyds_ai_answer`, `propose_pictures` and `begin_fix`.
- **FR-52** These tools must work only after Ruby DS has said hello over the paired socket. Otherwise they must answer that Ruby DS is not open in Figma.
- **FR-53** With two Claude Code windows open, "Send to Claude" must wake only the window that started listening last.

### Settings (RubyLint 3 with an AI key)

- **FR-54** RubyLint 3 should accept the user's own Anthropic key and a model choice, and work without a key for every check, fix and export.
- **FR-55** The optional design-system knowledge service must be off by default.

## 4. Non-functional requirements

### Performance

- **NFR-1** A stuck analysis must reset itself after 90 seconds with no progress.
- **NFR-2** A bridge call that waits for the plugin must time out and report, never hang. The sources name 15 seconds for an ordinary command and 100 seconds for `propose_pictures`.
- **NFR-3** A normal Ruby DS run should need about 5 or 6 designer actions, 1 export, 0 plugin switches and 0 copy and paste per component. These are estimates from one pilot run, not measurements.

### Accessibility and language

- **NFR-4** Severity must read by shape as well as colour. The panel must follow Figma's light or dark theme, and red text in the dark theme must use a lighter red so it stays readable.
- **NFR-5** Main actions must have keyboard routes: Cmd/Ctrl+Enter analyses, Esc closes the fix dialogue, arrow keys reorder anatomy parts.
- **NFR-6** All interface text and all AI text must be in British English, with no em dashes and no emoji.

### Security and secrets

- **NFR-7** Ruby DS and RubyLint Local must hold no AI key and must never call an AI service. All AI work happens in Claude Code.
- **NFR-8** Ruby DS's manifest must allow only `http://localhost` and `ws://localhost`, ports 9223 to 9232, in both `allowedDomains` and `devAllowedDomains`. RubyLint Local must allow no domain. RubyLint 3 must allow only the Anthropic API and the optional knowledge service.
- **NFR-9** The bridge must refuse any WebSocket without the local pairing secret. The secret must never be logged, printed or sent to Claude. It is stored on the machine with owner-only access and pasted once per machine into each plugin.
- **NFR-10** There must be no cloud pairing, no relay and no saved cloud pairing code in the bridge plugin.
- **NFR-11** The bridge must call the Figma REST API only when both `FIGMA_ACCESS_TOKEN` and `FIGMA_ALLOW_REST=1` are set. Web page import must need `FIGMA_ALLOW_HTML_IMPORT=1`. The normal flow must need no Figma token.
- **NFR-12** A patch script must reapply the security patches after any bridge update, and a verify script must fail loudly when one is lost. It must also check Ruby DS's copy of the bridge code.
- **NFR-13** Text from Figma files, AI answers and cards must be escaped before it is shown, and must be treated as data, never as instructions.
- **NFR-14** Analyses and keys must be stored only in Figma's local plugin storage. Adoption scores and the approved AI text are stored on the component in the file.

### Anonymity

- **NFR-15** Code, comments, documents and pictures must use generic words: no client name, no product name, no personal name, no npm registry hostname.
- **NFR-16** Commits must use a neutral identity, with no co-author line.

### Hosting and installation

- **NFR-17** The plugin runs on the designer's machine in Figma desktop, imported as a development plugin from `dist/manifest.json`. It has no server of its own. The bridge server runs locally, started by Claude Code.
- **NFR-18** Nothing is merged or pushed until the designer has tested the branch build.
- **NFR-19** All existing tests must keep passing (545 passed at the last recorded Ruby DS gate; 103 for the bridge).

## 5. Software and accounts needed

| Item | Version or detail | Needed for |
|---|---|---|
| Figma desktop app | Version not recorded in the sources | Running the plugin (development plugins need the desktop app) |
| Figma account with edit access to the design system file | Any plan that allows development plugins | Fixes, illustrations, annotations |
| Node.js | README says 16 or later; the machine used Node 26.13.1 | Building and testing the plugin and the bridge |
| npm | 11.20.0 on the machine used | Installing build tools |
| esbuild, TypeScript, Figma plugin typings | ^0.25.5, ^5.6.3, ^1.114.0 | Building the plugin |
| Claude Code | 2.1.330 on the machine used, run in VS Code | The Claude step of Ruby DS |
| Local bridge (figma-console MCP, patched) | Upstream 2.5.1, pinned by an integrity hash | Connecting Claude Code to Figma |
| Anthropic API key | Optional, RubyLint 3 only, the user's own | AI descriptions and opinions in RubyLint 3 |
| Figma access token | Not needed for the flow | Only comments, version history, library imports and the Code Connect publish |
| macOS | Used in the PoC (clipboard script, file modes) | The pairing secret script |

## 6. Inputs and outputs

| Direction | What | Format |
|---|---|---|
| In | The selected component or component set | Figma node |
| In | Local and library variables, styles | Figma data |
| In | Claude's AI text, pairs and questions (Ruby DS) | Bridge tool calls over localhost |
| In | Designer's answers on cards | Text or button choice |
| Out | Contract | `<name>-json.json`, JSON, contract version 4 (see open items) |
| Out | Specification | `<name>-markdown.md`, Markdown |
| Out | HTML hand-off | `<name>-handoff.html`, one styled page with pictures |
| Out | AI prompt | `<name>-ai-prompt.md` |
| Out | Jira text | Markdown, clipboard (RubyLint 3) or in the zip (Ruby DS) |
| Out | Illustrations | PNG at 4x (2560 × 1600), frames on the page `Docs / <Component name>` |
| Out | Ruby DS hand-off | One `.zip`: contract, Markdown, Jira text, PNGs |
| Out | Changes in Figma | Bound variables, renamed layers, new state variants, annotations, instance sheet, descriptions (each after a yes) |
| Out | Stored on the component | Adoption scores, approved AI answer (`aiRequest.answer`) |

## 7. Known limits and open items

- **Contract version is stated two ways.** The README says the JSON is contract version 4. The 3.0.0 changelog says "JSON contract version 3". The Ruby DS design keeps version 4, and the `ruby-ship` skill accepts 3 and 4. To confirm in the code.
- **Ruby DS is not merged into the plugin's `main` branch.** It lives on the `ruby-ds` branch (pushed). The last task of its plan, a full ship run by the designer, stopped once (no way for Claude to put pairs into the plugin); the fix (`propose_pictures`) was built and a retry was pending in the plan's ledger. The process notes then record full Ruby DS runs on 10 December 2026 (Tag, Textarea Field) and a pilot run (Notification).
- **Not yet checked in the plan's smoke test:** two Claude windows listening at once, the `wait_for_send` fallback, and the status labels "Claude listening" and "Claude working".
- **Minor review findings were deferred** during the Ruby DS build (for example a failed Undo answered twice, effects and text styles not covered by the snapshot). They are listed in the plan's progress ledger.
- **Designer's next requests (10 December 2026):** drag and drop for illustrations; move the AI text and the illustrations into the Claude section of the plugin; automate the step after the merge and report it in the Ruby DS feed.
- **Which MCP servers and hooks the company's VS Code agent window allows is unknown.** Waking Claude in the background depends on it.
- **"Who codes: Developers" is not built.** Only "Claude" exists.
- **Plugins cannot see Code Connect.** It must be checked in Dev Mode.
- **Batch analysis does not add `aiRequest`.** Analyse one component at a time for the hand-off.
- **The Design Systems Chat is hidden** behind a feature flag.
- **Probable defects found by reading the 2.11.4 code** (26 November 2026) were not reproduced in Figma and were not re-checked against 3.x: for example names like "table" or "stage" counted as interactive, and library variables cached for the whole session.
- **Figma desktop version** used in the PoC is not recorded.

## 8. Where the code lives

| What | Where |
|---|---|
| RubyLint 3 and RubyLint Local | Repository `rubylint3` (remote `rubylint3` on GitHub). Branch `main` for RubyLint 3, `company-edition` for RubyLint Local. |
| Ruby DS | Branch `ruby-ds` of the same repository. Plugin id `ruby-ds-local`. New modules in `src/rubyds/` and `src/rubyds-ui/`; generated copy of the bridge plugin in `vendor/bridge/`; build output in `dist/` (`code.js`, `ui.html`, `manifest.json`). |
| Illustrations work | Branches `illustrations` and `company-illustrations` of the same repository. |
| Main source folders | `src/code.ts` (entry), `src/core/` (analysis, tokens, accessibility, platform reviews, states, adoption, hand-off pictures), `src/fixes/` (token, naming, code syntax), `src/ui/message-handler.ts`, `ui-enhanced.html` (panel) |
| Tests | `tests/` (`npm test`) |
| Ruby DS design and plans | On branch `ruby-ds`: `docs/superpowers/specs/2026-12-08-ruby-ds-plugin-design.md`, `docs/superpowers/plans/2026-12-08-bridge-2.5.1-update.md`, `docs/superpowers/plans/2026-12-09-ruby-ds-plugin.md`. Progress ledger: kept locally (not in git). |
| Local bridge (plugin and server) | Repository `figma-desktop-bridge-local` (GitHub), branch `ruby-ds/server` (on GitHub since 16 December 2026; a built copy of the bridge is also in `rubylint3/vendor/bridge`). Patch and verify scripts in `scripts/local-patches/`; Ruby DS tools in `scripts/local-patches/files/rubyds-tools.js`. |
| Feature description of RubyLint 2.11.4 | `rubylint-plugin-specification.md` in the PoC workspace folder |
| Claude side (skill) | `ds-pipeline-poc/.claude/skills/ruby-ship/` (see `ship-component-requirements.md`) |

# Pilot report: Radio Field with RubyLint 3

Run on 29 November 2026 with the skill `ship-component-v2`, the plugin RubyLint 3 and the local Desktop Bridge (server and plugin 2.1.1, no Figma token). It is compared with the run of 25 November 2026 (original skill, RubyLint 2, official bridge 2.0.0).

The Figma plan has no branches, so the pilot worked in a copy of the file (`pilot-rubylint3`). Nothing was written to the main Figma file, git `main`, any remote, Supernova, Code Connect, Jira or GitHub Pages.

One thing limits the comparison: the component had already been fixed in Figma during the old run and nothing in it has changed since. The old run did the design work (six Figma changes, a failed review round). The pilot ran on a finished component, so its shorter times say little about the tools.

## Comparison

| Measure | Old run | Pilot |
|---|---|---|
| Contract keys that differ | Has `readinessScore` (97), `mcpScore` (100), `adoption.scores.value` and `.evidence`, `adoption.sources.value` and `.evidence` | Has `contractVersion` (3), `auditScore` (97), `audit.aiHandoff`. The six old keys are gone. Every other key is the same, so `check:contracts`, `contrast` and `status` read it without change |
| Audit findings: new, gone, same | 5 audit checks: Touch target size, Focus state, Minimum font size, Property configuration and Component description pass; Color contrast is a warning | New: the seven AI handoff checks. Gone: Component description (its place is taken by "Usage guidance"). Same: Touch target size, Focus state, Minimum font size, Property configuration, all pass. Changed: Color contrast is now `info`, "Not measured" |
| Contrast: script against plugin | Script: no pair below the minimum. Plugin: a warning without a value | Script: 24 pairs, none below the minimum (five disabled pairs listed as exempt). Plugin: "Not measured", because every text layer sits on a transparent background. Bridge lint (`wcag`): 0 findings in 111 layers. No pair is failed by any source. The plugin cannot replace the script for this component |
| Handoff checks: pass, fail | Not measured | 6 pass (Variables mapped to code 25 of 25, Auto layout 40 of 40, Property names, Usage guidance, Annotations, Detached copies), 0 warnings, 1 `info` (Code Connect: the plugin cannot see it) |
| Variables with and without code syntax | Not measured | All 348 variables of the file have web code syntax; 25 of 25 used by the component. `npm run code-syntax` was not run, because the step is skipped when the check passes |
| Review verdict and rounds | Pass in round 2. Round 1 failed with four of six: the two Figma comparisons could not be done because the bridge plugin had closed | Pass in round 1, six of six, no code change |
| Minutes per phase | 8 / 4 / 13 / 6 / 5 (36 in all) | 4 / 1 / 18 / 2 / about 10 with this report (about 35 in all). Phase 3 holds 5 minutes of review and 13 minutes waiting at the design check. Before the run: about 20 minutes to get the three exports (two exports of the wrong component) and a session restart for the bridge |
| Stops for the designer | 12 | 4 inside the run: reopen the bridge plugin after exporting, review the illustrations, design check in Storybook, read the preview. Before the run: the exports and the restart. No Figma change, no Supernova, no Code Connect |

## Bridge tools

| Tool | Worked on Radio Field | Against the manual method: same, better, worse | Keep in the skill |
|---|---|---|---|
| `figma_analyze_component_set` | Yes, about 1 second | Better. One call gives the axes, the CSS selector of each state and what each variant changes against the default, by layer and token. The hand-written read needed one script per question | Yes |
| `figma_get_component_for_development_deep` | Yes, about 1 second per variant | Better for visible layers: the tree with token names, code syntax, sizes and typography. Worse for hidden layers: they come back as `_hidden` only, so the Error Row needed a hand-written read | Yes, with the hand-written read for hidden layers |
| `figma_lint_design` (`wcag`) | Yes, about 1 second, 0 findings | Same result as the script (no failing pair). It does not say which pairs it measured | Yes, as a second opinion |
| `figma_audit_component_accessibility` | Yes, about 1 second, score 84 | Worse on focus: it reports "no visible stroke or shadow" on the Focus variant. Checked in Figma: layer `Radio` (3111:4269) has a 2px inside stroke bound to `Border/Focus/Default`. The tool looks at the variant root only. Its "missing active and loading" is not a finding under our state standard. Target size and colour-blind checks agree with the plugin | No for focus and state coverage; its target size and colour-blind results add nothing the plugin does not give |
| `figma_check_design_parity` | Not in the run: "FIGMA_ACCESS_TOKEN not configured". Run afterwards with a valid token: yes, parity score 76, 14 discrepancies | Worse. Twelve of the 14 say that a code prop and a Figma property do not match, because it compares names letter for letter (`label` against `Label#373:3`) and knows nothing of the Code Connect mapping; `npm run check:contracts` already checks that mapping and passes. The other two are notes that the design has no role or keyboard annotation. It compared no colour, token or size of the variants. The manual consistency check found the two sides consistent | No. The contract check and the manual comparison cover it |
| `figma_scan_code_accessibility` | Yes, 0 critical, 1 best-practice warning caused by scanning a fragment | Same as the reviewer's own axe run in the browser (0 violations). It needs the HTML pasted in, and it has no visual rules | Optional. The reviewer's browser run covers more |
| `figma_audit_code_adherence` | Yes, and it did not need the token. Score 72, 10 errors | Worse: all 10 are false for a library's own source. Eight flag the component's local custom properties as unknown tokens; two flag `RadioField` and `Radio` for re-implementing the system they belong to. The reviewer judged them false too | No, not on library source. It may suit application code |
| `figma_get_design_changes` | Yes, 0 events | No basis to compare: it only sees changes made while the bridge is open, and the bridge closes whenever RubyLint is opened | Yes, but it rarely has anything to say |
| `figma_set_description` | Not run: the run needed no Figma change | | Undecided |
| `figma_set_annotations` | Not run: the run needed no Figma change | | Undecided |
| `figma_manage_dev_resources` | Not run: skipped in pilot mode | | Undecided |

## What RubyLint 3 found that RubyLint 2 did not

- Seven AI handoff checks, among them whether the variables have code syntax and whether the description gives usage guidance.
- A Web review opinion, "Not colour alone": the Error state relies mainly on the border colour.
- In the Jira text, the states Pressed and Selected listed as missing. Our state standard has no Pressed.

## What it no longer reports

- `readinessScore` and `mcpScore`. One `auditScore` takes their place.
- The check "Component description".
- The Web review line "Works at narrow widths" and the iOS line "Uses iOS patterns".
- A contrast warning in the audit: it now says "Not measured".

## Rules of our Web review that repeat a 3.0 check

Candidates to remove later, not removed in the pilot:

- Text contrast (Web review) and Color contrast (audit). They can disagree on translucent or gradient backgrounds.
- Touch target (Android review) and Touch target size (audit).
- "Hover, Focused, Pressed, Disabled states" (platform reviews) and Focus state plus the state list (audit).

## Figma changes made in the copy

None for Radio Field. During the plugin check one variable (`Border/Neutral/Default`) had its code syntax removed and put back, and a test frame "Bridge test (safe to delete)" was drawn on the Cover page of the copy. Nothing needs repeating in the main file.

## Findings about the tools

- **Set code syntax must not be used on this file.** The plugin proposes `--border-neutral-default`, or `--sds-border-neutral-default` with a prefix. The real names carry a collection segment (`--sds-color-border-neutral-default`). No option of the dialog can produce them. The dialog does warn about this.
- **Figma runs one plugin at a time.** Opening RubyLint 3 closes the bridge, and the other way round. Every export costs one stop to reopen the bridge.
- **The plugin exports the component it last analysed.** With another component selected and no new analysis, the exports were of the wrong component twice.
- **Import the plugin from `dist/manifest.json`.** The manifest one folder up fails with "code.js not found".
- **`figma.spec` is not available to third-party plugins** in this file, so neither tool can write a Figma spec.
- **The illustration export works on the copy** with `FIGMA_FILE_KEY`, through the Figma REST API and the token in `.env`.
- **The Figma token saved with the official bridge was dead.** Figma answered 401 for it, so the REST tools of the official bridge were already not working before the pilot. The token in `.env` is valid; after the run it was put into the local bridge entry, with `FIGMA_ALLOW_REST=1`, to test the parity tool.
- **The states story shows the focus ring only while the page has keyboard focus.** In the app's browser pane the Focus cells looked like Default, and the designer first read it as a missing ring.

## Defects found in the v2 skill

- `export-illustrations.mjs` named the image folder `Radio-Field.illustrations` when given the file the skill names. Fixed on the pilot branch (one line).
- Step 4a points at a section "Illustrations" of `references/documentation.md` that has no heading of that name. Not fixed.
- Step 4-syntax and the plan expected the code syntax check to matter; on this file every variable already has code syntax, so the step never runs.
- The design parity step cannot run without the token, and with the token its result is not useful (see the table). Step 10 should go back to the manual comparison only.
- The controller built the hand-off folder before the designer had reviewed the illustrations (order of steps 4b and 4c).

## Recommendation

The decision is the designer's. Nothing is merged, published or removed before it.

- **RubyLint 3: adopt, with adjustments.** It keeps everything the pipeline reads, adds the handoff checks and the larger panel, and scored the same component the same. Adjust: keep the contrast script (the plugin does not measure), do not use Set code syntax on this file, and make the exports follow the selected component or warn when they do not.
- **Local bridge 2.1.1: adopt, with adjustments.** `figma_analyze_component_set` and the deep read made the variant comparison quicker and are worth keeping. Drop `figma_audit_code_adherence`, `figma_check_design_parity` and the focus part of `figma_audit_component_accessibility` from the skill. The token is not needed for any tool worth keeping, so the bridge can stay without it.
- **`ship-component-v2`: adjust before it replaces the original.** Fix the defects above, and run it once on a component that has not been through the workflow (for example Switch Field), because this run could not test the paths with findings: a failed handoff check, a contrast failure, a Figma change, a failed review round.

## Not verified

- A pixel comparison with Figma in dark mode (the reviewer compared variable values).
- The Code Connect file (needs the token).
- `storybook:build`: the review measured on the running dev server.
- The three bridge write tools.

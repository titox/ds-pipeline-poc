# Pilot report: the Avatar family with RubyLint Local

Run on 8 December 2026 with the skill `ship-component-v2` on the company edition: RubyLint Local (no AI key, no network), the local Desktop Bridge, Docusaurus as the only documentation site. Three components, atom first: Avatar, Avatar Group, Avatar Block. All three share one source file (`src/ui/primitives/Avatar/Avatar.tsx`) and one style sheet, so they ran on one branch, `ship/avatar-family`.

The work was done in a copy of the Figma file (`piloit-spectacular`). Nothing was written to the main Figma file, git `main`, any remote, Code Connect, Jira or a published site. The Docusaurus pages were checked on the local site only. Every commit is on the local branch.

There was no earlier run of the original skill on these components (no contract on `main`), so the comparison below is between the three components, not against an old run.

## Comparison

| Measure | Avatar | Avatar Group | Avatar Block |
|---|---|---|---|
| Contract | Version 4, exported 09:48 | Version 4, exported 13:33 | Version 4, exported 19:07 |
| Readiness audit | 100% | 100% | 93% |
| Handoff checks | 4 pass, 1 warning, 1 info (Code Connect) | 5 pass, 1 info | 5 pass, 1 info |
| Contrast: script against plugin | Script passes | Script failed the count text (4.23:1); the plugin had flagged it as Fail but did not stop the export. After the fix: 15.29:1 | Pre-export check found Description at 2.1:1; fixed before the first export. Script passes (4.61:1 light). The plugin says "not measurable" (no solid fill behind the text) |
| Review verdict and rounds | Pass in round 2. Round 1 failed Properties: Code Connect wrote "placeholder", initials and picture were drawn together | Pass in round 2. Round 1 failed Properties: code `max` had no Figma property | Pass in round 1, six of six |
| Figma changes in the copy | 2 | 4 | 4 (1 to the component's frames only) |
| RubyLint exports | Not counted | 6 | 2, plus one new image zip |
| Time, start to page approved | About 09:30 to 12:10 | About 12:10 to 17:20 | About 17:30 to 19:45 |
| Stops for the designer | Not counted | About 20, of which 6 were exports and 6 were reopening the bridge | About 12 |

## Figma changes made in the copy

Repeat these in the main file. File key of the copy: 28ihPotpwxXSMpDSDmai5v.

**Avatar (component set 9762:1103)**
1. Description replaced with the approved long description (purpose, composition, usage, code notes).
2. Unbound white `#FFFFFF` fill removed from the Image variants 9762:1113, 1115, 1117, 1128, 1130 and 1132.

**Avatar Group (component set 56:15608)**
1. Description set to the approved long description; later one phrase changed so the count text names `Text/Default/Default`.
2. Overflow frames 56:15644 (Overlap) and 56:15633 (Spaced) hug their width; their texts 56:15645 and 56:15634 are auto width. Before, "+2" wrapped onto two lines in a 24 px frame.
3. Count text 56:15645 and 56:15634 bound to `Text/Default/Default` (was `Text/Default/Secondary`, 4.23:1 in light).
4. New TEXT property Max, default "3" (id `Max#7093:0`), linked to no layer. Code Connect reads it as the `max` prop.

**Avatar Block (component 2010:15581)**
1. Description text bound to `Text/Default/Secondary` (was `Text/Default/Tertiary`, 2.1:1 in light).
2. Root and Info frame hug their width; Title and Description are auto width. Before, the root was fixed at 139 px and longer titles wrapped.
3. Info gap bound to `Space/050` (done by the designer).
4. Description set to the approved long description.

**Illustration frames only (page "Docs / Avatar Block")**: sample text in 7102:2082, 7102:2097 and 7102:2118 corrected (a name garbled by the clipboard, and a line shortened to fit its card). Nothing to repeat in the main file unless the frames are rebuilt there.

## What worked

- **Code aligned with Figma in one pass per component.** Each component's live Figma read (layout, bound variables, text styles) gave the values; the browser measurement then matched Figma to within text rounding (for example Avatar Block 138.5 × 46.8 px against 139 × 46).
- **The fresh reviewer caught real disagreements.** Both round-1 failures were real: a Code Connect snippet that wrote a placeholder, and a code prop with no Figma property. Neither was visible in the build.
- **The pre-export check paid off on Avatar Block.** Reading the component through the bridge before asking for an export found the contrast failure, the unbound gap and the fixed width. All three were fixed before the first export, and the review passed in one round.
- **Illustrations from the plugin zip at 4x.** No Figma token was needed. The import stops if a frame of the list is missing from the zip.
- **The Docusaurus sidebar is grouped by Storybook section** (Overview, Avatars, Buttons, Inputs), which the designer asked for during the run.

## What did not work

- **Too many exports for Avatar Group (six).** The designer said this is not acceptable in a production flow. Of the six: one is inherent with no AI key (the description must reach Figma before the plugin can source the pairs); two would be caught by checks RubyLint could run before export (fixed-width text that wraps with a longer value; a description naming a token that is not bound); one the plugin already flagged but did not stop (contrast); one needs the code's props (Figma property against code prop). See "Open".
- **The bridge closes every time RubyLint runs.** Figma runs one plugin at a time, so each export costs the designer one more stop to reopen the bridge.
- **The illustration request has empty usage text in RubyLint Local.** Usage comes from the AI analysis, which needs a key. The work-around is to write the AI text to the Figma description first, run the analysis again, then copy the request.
- **A stale request after a description change.** The plugin kept the old request (empty description) until the component was analysed again.
- **`pbcopy` without a UTF-8 locale garbles accented letters.** "Martín" reached the plugin as "Mart√≠n" and was drawn into two frames. Use `LANG=en_US.UTF-8 pbcopy`.
- **Uncommitted files were deleted once by something outside git** while another session was live. They were rebuilt from the exports. Committing each step straight away prevented a repeat.
- **Storybook has no light and dark switch.** The theme follows the system setting, so changing only the background in the toolbar hides the text of every component. The designer reported this as missing text during the design check.

## Defects found in the tools

- RubyLint's anatomy alt text is ungrammatical ("A Avatar Block with two numbered markers"). Corrected by hand in each page.
- RubyLint lists one anatomy part for Avatar (Shape); the Spectacular specification frame shows three.
- The Jira text from RubyLint says "AI opinions not available", because it is made before the AI text is written.
- `figma_check_design_parity` compares property names letter for letter (`title` against `Title#2010:7`) and reports each as a discrepancy. On Avatar Group it compared the gap of the default variant with the other variant's value. The values it does compare matched.
- The per-page parity test of the scripts failed when only Docusaurus was active; fixed on the branch (it now runs only when both destinations are on).

## Open

1. **Wire the pre-export checks into RubyLint's lint**, so one export is enough. Not started; the designer chose to finish the family first. The open question is what "good" looks like: one export with no exceptions, or one export plus one fix-up after code review.
2. **Reviewer advisories for Avatar Group**: sample photos have no alt text; screen readers hear only "+N"; Figma "Number" is free text but code always writes "+N" (no "99+").
3. **Avatar Block text contrast in light is 4.61:1**, just above the 4.5:1 minimum. Check it again on any tinted background.
4. **A light and dark switch for Storybook.**
5. **Code Connect is not published** for any of the three (pilot mode).
6. **The tokens of the copy**: the copy has `@spectacular`, `@spectacular_layout` and 24 extra styles. They are copy-only and were skipped; the designer did not answer explicitly.

## Not verified

- A screen reader on any of the three.
- `storybook:build` and the published Storybook: the Docusaurus pages embed the published Storybook, which still has the old Avatar Group until a deploy.
- Code Connect in Figma Dev Mode (needs a publish).
- The Figma changes in the main file: they exist in the copy only.

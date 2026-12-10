# Pilot report: Notification with Ruby DS

Run on 9 and 10 December 2026 with the skill `ruby-ship` and the plugin Ruby DS (no AI key, talks to the assistant through the local bridge). First run under the rule "no copy and paste": every export, question, AI text and picture went through MCP tools and cards in the plugin panel. Nothing was copied or pasted by the designer.

The run was asked for Tooltip; the designer switched it to Notification before the first export. The work was done in the copy of the Figma file (`piloit-spectacular`). Nothing was written to the main Figma file, git `main`, any remote, Code Connect, Jira, Supernova or a published site. Every commit is on the local branch `ship/ruby-ds-route`.

There was no earlier run of the original skill on Notification (no contract on `main`), so the old-run column is empty.

## Comparison

| Measure | Old run | Pilot |
|---|---|---|
| Contract keys that differ | No old contract | Version 4, four exports (last 10 December 04:33 UTC) |
| Audit findings: new, gone, same | No old contract | First export: "Text may wrap" fail, Alert button contrast warning, usage guidance warning. Last export: contrast warning gone; the other two remain |
| Contrast: script against plugin | | Both found the Alert button label at 3.74:1 and both pass after the fix. The bridge audit (`figma_audit_component_accessibility`) scored 100 throughout; `figma_lint_design` alone flagged that Alert differs from Message by colour only |
| Handoff checks: pass, fail | | 4 pass, 1 warning (usage guidance), 1 info (Code Connect) |
| Variables with and without code syntax | | 24 of 24 with code syntax |
| Review verdict and rounds | | Pass in round 3. Round 1: 3 of 6 (close button did nothing, body line height, close button sizes). Round 2: 5 of 6 (close button placed in the row instead of absolutely; my error) |
| Minutes per phase | | Phase 1 about 100 (21:05 to 22:46, three exports), Phase 2 about 15, Phase 3 about 55 of work spread over the night (one question waited about 6 hours), design check and Phase 4 about 20 |
| Stops for the designer | | 17 cards and 4 chat answers. Cards: slot, AI text, Figma description, Build, pictures, page change, contrast, 2 plans and checks for the Alert buttons, close-button fix choice, 2 size choices, 2 plans and checks for the size, design check |

## Ruby DS tools

| Tool | Worked | Note |
|---|---|---|
| `listen_for_send` | Yes, after a fix | The first Send went to an older session's bridge server (three were running on ports 9223 to 9225), which raised a stale Spectacular token card. Stopping the two older servers fixed it |
| `get_rubyds_export` | Yes | Fails when Figma shows another page; Build leaves Figma on "Docs / Notification" |
| `feed` | Yes | Fails with "Ruby DS is not open" until the plugin runs |
| `ask_designer` | Yes, with one failure | One call waited 30 minutes and was cut by the client's MCP idle timeout; the card id was lost, so the question was raised again. Waits are now kept short and repeated with the same card id |
| `propose_pictures` | Partly | Accepted the pairs and anatomy. The scene format for each frame is not documented, so the proposal had none and all six do and don't frames were built as the same default notification (six byte-identical PNGs). The designer accepted them |
| `set_rubyds_ai_answer` | Yes | The plugin wrote the answer into the next export, so the contract did not need editing |
| `begin_fix` | Yes | Four fixes; one made no change (see below) |

## Bridge tools

| Tool | Worked on Notification | Against the manual method | Keep in the skill |
|---|---|---|---|
| `figma_analyze_component_set` | Yes | Better: variant diff and the slot in one call | Yes |
| `figma_get_component_for_development_deep` | Not used | | |
| `figma_lint_design` | Yes | Better: the only source that flagged colour-only meaning | Yes |
| `figma_audit_component_accessibility` | Yes | Same: 100, found nothing the others missed | Optional |
| `figma_check_design_parity` | Not run | | |
| `figma_scan_code_accessibility` | Yes | Same as the reviewer's axe run | Yes, as evidence |
| `figma_audit_code_adherence` | Not run | | |
| `figma_get_design_changes` | Not used | | |
| `figma_set_description` | Yes | Better | Yes |
| `figma_set_annotations` | Not used | | |
| `figma_manage_dev_resources` | Skipped (pilot) | | |

## Figma changes made in the copy

Repeat these in the main file. File key of the copy: 28ihPotpwxXSMpDSDmai5v.

**Notification (component set 124:8256)**
1. Description replaced with the approved long description (purpose, behaviour, composition, usage, code notes); the Keywords line kept at the end.
2. Alert action button 129:8312: Button Danger Primary to Subtle (label contrast 3.74:1 to 8.05:1 in light).
3. Alert close button 124:8264: Icon Button Danger Medium to Small; padding rebound from the deleted variable Padding/md to Space/200; width and height overrides (Scale 07) removed.

**Icon Button (component set 11:11508)**
4. In the 12 Small variants (Primary, Neutral, Subtle; Default, Hover, Disabled, Focus) the X icon is 16 px instead of 20 px, so Small is 32 px like the code. Every Icon Button Small in the file is now 4 px smaller.

**Illustration frames (page "Docs / Notification", section 7199:49):** built by the designer with Build.

Still open in Figma: the shared Icon Button Danger binds its padding to the deleted variables Padding/md and Padding/sm in every variant.

## What worked

- **No copy and paste.** Every step the designer took was a button in Ruby DS or an answer in the chat. The AI text went from the session to the plugin and into the next export without the designer touching it.
- **Plan and check cards for Figma changes.** Each change was named variant by variant before it was made, and checked with a screenshot after. One plan that could not be done stopped with no change.
- **Contrast caught before the build.** The script and the plugin agreed on the Alert button; it was fixed before the first review.
- **The fresh reviewer found real problems.** A close button that did nothing, a line height, a size mismatch between Figma and code that reached every Icon Button, and a layout error of mine.

## What did not work

- **Pictures without scenes.** All six do and don't frames show the same default notification. The page shows captions that the pictures do not illustrate. The scene format of `propose_pictures` needs documenting, or the plugin should fill a scene from the pair's property names.
- **Anatomy labels.** The part labels in the export did not match the numbered markers (descriptions shifted by one, a "CLose" typo). The documentation page uses names read from the markers instead.
- **Images zip layout.** Ruby DS puts the images under `images/`; `import-illustrations.mjs` expects `index.json` at the root. Worked around by repacking the zip in a scratch folder on each export.
- **No usage text in the first export.** As in the Avatar pilot, the AI description had to reach Figma before the pairs could quote it.
- **A nested resize Figma refuses.** Resizing the X inside Message's close button (an instance inside an instance inside a slot) made no change and reported no error. The fix moved to the shared Icon Button.
- **Several bridge servers at once.** Each Claude session starts its own server; Ruby DS can connect to the wrong one.
- **Deleted variables still bound.** Padding/md looked like a missing token to the contract check; it was a deleted variable still bound in Icon Button Danger.

## Open

- Pictures with real scenes (designer, in Ruby DS), then a new export.
- Shared Icon Button Danger: rebind Padding/md and Padding/sm to Space/300 and Space/200.
- Whether Alert should be announced to screen readers (`role="alert"`) and give Alert its own icon (colour-only meaning).
- Screen reader test.
- Code Connect publish, the documentation destinations and the lead's review (skipped in pilot mode).

---
name: ship-component-v2
description: The pilot version of ship-component for RubyLint 3 and RubyLint Local exports (contract versions 3 and 4), with illustrations from the export, AI handoff, AI text (RubyLint Local) and code syntax steps and a pilot mode. Use it only when the designer names "v2", "RubyLint 3", "RubyLint Local" or "the pilot". For everything else the original ship-component skill applies.
---

# Ship a component (version 2, pilot)

What differs from version 1: contract version 4, illustrations that arrive with the export (step 3b), an AI handoff step (4-handoff), a code syntax step (4-syntax) and a pilot mode. On the company branch the plugin is `💎 RubyLint Local`, which has no AI key, so the AI text is written in this session (step 3c) and the illustration pairs come from Claude in VS Code, pasted into the plugin.

This skill packages the workflow in `docs/PROCESS.md` ("Workflow: a component is created or updated in Figma") so every component goes through the same steps, in the same order, with the same stops. The designer is not a developer: they judge the result in Storybook and in the documentation preview, not in the code.

Before starting, read `CLAUDE.md` and `src/AGENTS.md`. They hold the project rules (tokens only, never invent a prop, anonymity). This file does not repeat them.

The repository is the folder that holds `package.json`, `src/` and `docs/` (named `sds` inside the designer's workspace). Every path and command in this skill is relative to it, so change into that folder first if the session started one level above.

Talk to the designer in the language they write in. Everything written to the repository, Figma or a documentation destination is in British English.

The documentation goes to one or two destinations, Supernova and Docusaurus. Which ones are active is read from `destinations` in `docs/pages/site.config.json`; during the PoC both are active. A step marked **Supernova only.** or **Docusaurus only.** is skipped, without a word, when that destination is off, so dropping a platform after the comparison is a one-line change.

## Who owns each part

The stakeholders asked for this on 26 November 2026; the full table is in `docs/PROCESS.md` ("Who owns what").

- **Design system side (the designer):** the Figma component, the RubyLint audit, the specification, the documentation text and its illustrations. The do and don't frames and the anatomy diagram belong to the design side, never to the development team. They are made by the designer in the RubyLint plugin, in its section Illustrations, and arrive with the JSON export. This skill checks them (step 3b) and converts them (step 4a). It never draws them.
- **Two parts of the documentation.** In the real process the Usage and Design tabs are drafted before the build and the Code and accessibility tab after the library is released, because it needs the code and Storybook. This skill builds the code first, so it writes the three tabs together.
- **Development team:** the code, Code Connect, the stories and the release (Phase 2, Phase 3 up to the scorecard, and the commit and pull request in Phase 5). In this PoC the skill does that part so the demo shows the whole path. Say so in the first progress note and in the final summary, so nobody reads the run as "design now writes the code".
- **Design system lead:** approves the documentation draft before it is published. In the PoC the designer may stand in for the lead; ask who is reviewing.

## Names used below

- `<Name>`: the Figma component name with hyphens, as used in `docs/components/` (for example `Input-Field`).
- `<Component>`: the folder in `src/ui/primitives/` (for example `Input`). One folder can hold several Figma components; find it from the Code Connect file or the contract, do not guess.
- `<slug>`: the component name in lower case, with hyphens (for example `input-field`). It names the run's branch and the address of the Docusaurus page.

## Rules that hold for the whole run

These exist because each one was a decision the designer made. Breaking one costs trust, credits or work that cannot be undone from here.

- **Figma is changed only after a separate yes.** Say exactly what will change and where, then wait. Reading Figma needs no permission. One yes covers one change. This holds for the related-component preview frames on `Docs / <Component name>` too (`references/documentation.md`, section 2). Every description or annotation write uses `figma_set_description` and `figma_set_annotations` (enable `components`, `docs`) in place of `figma_execute`. The yes per change still applies.
- **Supernova only.** **Writes to Supernova cost credits.** Every `sn_admin_write` costs 3 or 5. State the estimated cost and offer the route through the Supernova app before the first write of a run. Publishing the site stays with the designer.
- **The audit is manual.** The designer runs `💎 RubyLint Local` (or `💎 RubyLint 3`) in the Figma plugin and exports by hand. Exports from RubyLint 2 are not accepted. Do not run `npm run rubylint`.
- **Code syntax is written by the designer.** The skill never calls `apply-code-syntax` or writes `codeSyntax` through the bridge. It only says whether the button is safe.
- **Documentation text has a source.** Every sentence comes from Figma (description, properties, variables), the code, or the review scorecard. No guidance from general knowledge. If something useful has no source, list it for the designer as a suggestion; do not put it in the page.
- **Design problems go back to design.** If the code matches Figma and Figma itself is wrong (low contrast, a missing state), report it. Do not change the look in code.
- **No pass, no documentation.** If the scorecard does not pass, nothing is written to Storybook documentation, to any documentation destination or to the documentation source, and the run does not go on to Phase 4. The designer gets a failure report that says what is failing and the steps to fix it. The run waits until every error is fixed, design errors in Figma included, and a new review round passes. No exceptions. See the gate after step 11.
- **No illustrations, no documentation, no hand-off.** Every component has its do and don't illustrations and its anatomy illustration, as frames on the Figma page `Docs / <Component name>`. They are never skipped, never postponed and never offered as optional (decided on 25 November 2026, after a run published a page without them). The designer makes them in the RubyLint plugin before the export, and they arrive in the JSON export under `illustrations`. Step 3b checks them and stops the run when any is missing. The hand-off folder is not built and no documentation is written until they exist. The assistant does not write to Figma for illustrations. The standing yes of 26 November 2026 for frames on the Docs page has ended.
- **Same data on every destination.** Supernova and Docusaurus show the same data from `docs/pages/<Name>.md`: both read it through the same parser and shared rules, and `scripts/lib/parity.test.mjs` fails when they differ. The designer decided this on 29 November 2026: the two sites are compared, so they must hold the same data. A destination that is behind the source is reported as a defect, with the cost of bringing it up to date (credits for Supernova).
- **No preview seen, no publishing.** Nothing is written to any destination, and no pull request is opened, until the designer has had the editable HTML preview open in front of them and has said the text is right, for the version of the source that is about to be written. The designer decided this on 25 November 2026. The preview is the only place where the text is approved; the local Docusaurus page of step 15 only checks that the approved text renders. See steps 13 to 15.
- **No design check, no documentation.** After the scorecard passes, the designer looks at the built component in Storybook next to Figma and says it is right (step 11a). The automated review does not replace this. In the real process this is the designer's approval on the library pull request.
- **No lead review, no publishing.** A documentation draft is published only after the design system lead has reviewed it (step 15a). Writing an unpublished draft or opening the pull request does not need the lead; publishing does.
- **No push to `main`.** Every commit of a run goes to the run's branch `ship/<slug>` (step 0), and the whole run ends in one pull request (step 17). Everything that writes to the repository happens before it is opened; after the merge nothing is written. The merge is the review and the deploy, so it stays with the designer, standing in for the design system lead.
- **Anonymous repository.** Commit with `git -c user.name="DS PoC" -c user.email="noreply@users.noreply.github.com"` and no co-author line. No personal or client names anywhere.
- **Unknowns stop the run.** If a fact is missing or two sources disagree, ask one question instead of choosing.
- **A bridge tool that fails does not stop the run.** Fall back to the manual method written in the step, and record the tool and the error for the pilot report.

## Progress notes

A run takes a while and the designer cannot see the work. At the start of each phase and whenever something worth knowing happens, send one or two plain sentences: what is being done and what was found ("Hover uses the Secondary border in Figma but the Default one in code; fixing the code"). Do not narrate commands. Keep a task list with the six phases (the sixth, "After the merge", may fall in a later session).

Record the time each phase starts and ends. The run log at the end needs it.

## Reminder at the start and at the end

A run is long, and a session that already holds other work gives worse results: earlier details crowd out the ones that matter and the run gets slower. The designer may not know this, so tell them, once at each end. Use their language; the wording below is a model, not a script.

- **At the start, before Phase 1:** "For the best results, run this in a clean session. If this conversation already has other work in it, type `/clear` and send the link again. Otherwise I will start now." Then start. Do not wait for an answer and do not clear anything yourself: it is their conversation. Skip the reminder only if the session is clearly new (nothing before this request).
- **At the end, as the last line of the final summary:** "Before the next component, type `/clear` to start from a clean conversation. Everything from this run is saved in the repository, so nothing is lost."

On a page of components, give the end reminder after each component's summary as well. The run can be picked up again from the files (see Resuming), so clearing between components is safe.

## Input: one component or a page

The designer sends a Figma link.

- **A component or component set:** run the six phases for it.
- **A page or a frame holding several components:** read the node, list the component sets found, and for each say whether its exports exist in `docs/components/`. Propose an order (highest audit score first, because those need the least design work), give a rough total (time and, with Supernova active, credits from `docs/ship-log.md` averages if there are any) and wait for a yes. Then run the components **one at a time**, each through all six phases, with a short summary between them. They share `src/theme.css`, the Storybook build and the status board, so parallel runs would overwrite each other. Each component has its own branch and pull request. A branch is cut from `main` (step 0), so before the next component starts, the previous pull request should be merged; if it is not, ask the designer to merge it first.

If the Figma Desktop Bridge is not connected (`figma_get_status`), ask the designer to open the plugin in the file. Without it the consistency check and the visual comparison cannot be done.

The designer often has other Figma files open with the plugin running, and the active one may not be the design system. Take the file key from the link and pass it as `fileKey` on every Figma call, so nothing is read from (or written to) the wrong file. The screenshot tool has no `fileKey`: before taking screenshots, pin the design system file with `figma_navigate` (its URL, `lock: true`). That only changes which file the tools talk to, not what the designer sees.

The bridge is the local copy. Variables and annotations need `figma_enable_toolsets` first. A pilot copy of the Figma file has its own file key (the part after `/design/` in its link): use that key on every call and pin it with `figma_navigate`. A Figma branch, where the plan has branches, also has its own key (`/branch/<key>/` in the link).

## Pilot mode

Pilot mode is on when the designer says "pilot", or when the Figma link is a link to the pilot copy of the file or to a branch. Say in the first progress note that the run is a pilot run.

Until a pilot report exists in `docs/pilot/`, every run of this skill is a pilot run, whatever the wording of the request. If the designer asks for a full run before that, stop and ask.

In pilot mode:

- Check the git branch first. If it is `main`, stop and ask for the pilot branch. Never create a commit on `main`.
- Pilot mode pushes nothing and opens no pull request: step 0 is replaced by the check above, the commits stay on the local pilot branch, and the branch is not pushed, because a pilot run publishes nothing.
- The pilot works in a copy of the Figma file that the designer makes (the Figma plan has no branches). Read the file key from the link and compare it with `figmaFileKey` in `docs/pages/site.config.json`. If they are the same, the link is the main file: stop and ask for the link to the copy.
- Steps 1 to 14 run as written, except step 11b. Figma changes still need a yes each, and they are made in the pilot copy only. Nothing merges back: list every Figma change of the run in the pilot report, so the designer can repeat it in the main file.
- Run the image export of step 4a (illustrations from the export) with `FIGMA_FILE_KEY=<key of the pilot copy>` in front of `node`, after the `unset`, so the script reads the pilot copy. Never edit `site.config.json` for this.
- Step 11b and step 16 (Code Connect publish), step 15 (every destination), step 15a (lead review), step 18 (run log), the pull request in step 17, and Phase 6 except step 20 (deploy, dev resources, status values) are skipped. Say so once, do not ask.
- Step 17 commits locally, naming the files of the run.
- Instead of the run log, write `docs/pilot/<yyyy-mm>-<name>.md` from the template in `docs/pilot/README.md`.
- The final summary gives the path of that file and no published links.

## Phase 1: Inputs

0. **The run's branch.** Every commit of the run goes to one branch, so the run ends with one pull request that holds all of it (step 17). First check whether the branch exists: `git branch --list ship/<slug>` (and `git ls-remote --heads origin ship/<slug>` for a branch pushed from another machine). If it exists, the run is being resumed: `git switch ship/<slug>` and see Resuming. If not, cut it from an up-to-date `main`: `git switch main`, `git pull --ff-only`, then `git switch -c ship/<slug>`. Uncommitted changes that are not of this run travel with the switch; never stash, commit or discard them. If git refuses to switch, stop and ask. Skipped in pilot mode (see Pilot mode).
5. **Tokens, at the start of every run.** It keeps its number from earlier versions of the skill but runs here, right after step 0, because step 4-contrast reads `src/theme.css` and would otherwise measure old values. Follow `scripts/tokens/bridge/README.md`; it runs every time, not only when someone says a variable changed, because finding out costs one small read. First the hash check: run `export-hashes.js` through `figma_execute`, save the result in a scratch folder outside the repository and run `node scripts/tokens/bridge/check.mjs <hashes.json>`. If everything is `same`, write one line in the progress notes ("Figma variables: no change") and go on to step 1. Otherwise export only the collections marked `changed` or `new` (and the styles, if they changed), run `node scripts/tokens/bridge/assemble.mjs <folder>`, then `npm run script:tokens`. Show the designer the `src/theme.css` difference and wait until they have looked at it before the run continues: a token change reaches every component, not only this one. Never edit `theme.css` by hand. Then run `npm run contrast` so `docs/contrast.md` shows the new values. If the bridge fails, use the plugin export in `scripts/tokens/README.md` and record the error (see "A bridge tool that fails").
1. Read the node from the link: name, type, properties, variants, description.
2. Ask for the three manual exports of this component from RubyLint Local (or RubyLint 3): `<name>-json.json`, `<name>-markdown.md`, and the Jira specification from "Copy for Jira & Specs". If `docs/components/<Name>.contract.json` already exists, say when it was exported (`exportedAt`) and ask whether it is still current or a new export is coming. An existing contract of version 2 always needs a new export from RubyLint 3. An existing contract of version 3 needs one too, because it has no illustrations and fails step 3b. Before asking, enable `inspect` first, then call `figma_get_design_changes`. If it lists changes inside the component, say so in the question. It only sees changes of this session, so no result is not proof. A stale contract makes every later check compare against the wrong design.
3. Do the checks of steps 3a and 3b on the new JSON export first. Only when both pass, copy the new exports into `docs/components/` as `<Name>.contract.json`, `<Name>.md` and `<Name>.jira.md`. When no new export comes, both checks run on `docs/components/<Name>.contract.json`. Every new export, whenever it arrives in the run, starts again from this step: the checks of steps 3a and 3b on the new export, the copy into `docs/components/`, then step 4a. Never convert or build from a new export without the copy.

3a. **Contract version.** Read `contractVersion` in the JSON export file, before anything is copied (or in the existing contract when no new export comes). If it is `2`, copy nothing and stop: "This contract was exported with RubyLint 2. Export it again with RubyLint Local, or use the ship-component skill." If it is anything other than `2`, `3` or `4`, or missing, copy nothing and stop: "This contract has no version the run can read. Export it again with RubyLint Local." If it is `3` or `4`, go on to step 3b.

3b. **Illustrations in the export.** Run `node .claude/skills/ship-component-v2/scripts/illustrations-from-contract.mjs <the JSON export> --check` (or on `docs/components/<Name>.contract.json` when no new export comes). A contract of version 3 fails this check. A line `Cannot read <file>` is the run's own error, not an illustration gap: fix the path and run the command again; do not send it to the designer. If it exits with 1 for any other reason, stop. Copy nothing and commit nothing. The branch of step 0 stays as it is. Send the designer the lines it printed, as a short list, with one sentence: "The illustrations are made in the RubyLint plugin, in the section Illustrations. Export again when the list is empty." After the new export, the run starts again from step 3 on that branch: the checks of steps 3a and 3b on the new export, the copy into `docs/components/`, then step 4a. The run never draws a frame and never writes a pair, whatever is missing, except as the answer to RubyLint Local's request below.

   **RubyLint Local (no AI key).** The plugin cannot propose pairs, so the designer uses this route, and the run waits for it: (1) in the Illustrations section the designer presses "Copy request for Claude" and pastes the request here; (2) answer it in this session, following its rules exactly (JSON only, in its shape; every `source` copied word for word from its usage text; only its properties and values; no pair from general knowledge); (3) show the designer the pairs as a short list, Do, Don't and the source sentence of each, plus the anatomy part sentences, and ask one question, "Are these pairs right?", with no reply button that approves them; (4) only after their own words, give the JSON in one code block to paste into "Claude's answer"; (5) the designer presses "Use Claude's answer", edits the pairs in the panel if needed, builds the frames and exports again. Then the run starts again from step 3 as above.

3c. **AI text (RubyLint Local).** Runs on `docs/components/<Name>.contract.json` right after step 3 copies it. RubyLint Local has no AI key, so its JSON export carries `aiRequest`: the exact prompt RubyLint 3 would send to Claude, and an empty `answer`. If there is no `aiRequest` (a RubyLint 3 export), skip this step without a word. If `answer` is already filled, say when and by whom (`answeredAt`, `answeredBy`) and go on.
   1. Answer `aiRequest.prompt` in this session, following its rules: JSON only, in the format the prompt gives, using only the component data in the prompt. Token names come only from the lists in the prompt; nothing is described that the component does not have.
   2. Check the answer against the contract: `component` is the contract's `component`; every name in `props` and `variants` is a property in `properties`; every token name is in `tokens`; `platformGuidelines` holds the 12 opinions the prompt asks for (4 each for iOS, Android Material 3 and web). Drop what fails and list it.
   3. Show the designer, in the conversation: the long description, the property descriptions, the recommended properties (name, type, why), the complexity, and the 12 platform opinions as one table (rule, status, reason). Say these are AI opinions written by Claude in VS Code, not by the plugin, and that platform opinions are never scored. Ask one question, "Is this AI text right?", with no reply button that approves it. Change what they ask for and show it again. The run waits here.
   4. After the designer's own words, write the parsed JSON to `aiRequest.answer`, set `aiRequest.answeredBy` to `"Claude in VS Code"` and `aiRequest.answeredAt` to the current ISO date, and set `aiOpinions` to `{ "available": true, "source": "aiRequest.answer" }`. Change nothing else in the contract; the top-level `description` stays the plugin's.
   5. Offer to write the long description to the Figma component description (`figma_set_description`, one yes, see "Figma is changed only after a separate yes"). Only text that reaches Figma counts as a source for the documentation (see "Documentation text has a source"); until then, the AI text is a suggestion and is listed as one, never put in the page.

4. Compare the contract with what Figma says now (property names, options, defaults, state list). If they differ, the export is stale: stop and ask for a new one.

4-handoff. **AI handoff.** Read `audit.aiHandoff`. If it is missing, say "AI handoff was not measured in this export" and go on. Otherwise send the designer one line per `fail` and `warning` (check, measured value, the fix), and say that Code Connect is not checked by the plugin. Handoff problems do not stop the run.

4-syntax. **Code syntax of the variables.** Only when "Variables mapped to code" is not `pass`. Skip this step when `audit.aiHandoff` or the check "Variables mapped to code" is absent. Dump the file's local variables through the bridge to a scratch file. The dump is a JSON array with one object per local variable of the file, local variables only: `{ "name": "<variable name>", "collection": "<collection name>", "codeSyntax": { "WEB": "<value or absent>" } }`. Then run `npm run code-syntax -- <file> --prefix sds`. The exit code is the verdict:

- Exit 0: safe. Tell the designer the Set code syntax button is safe with prefix `sds`. Exit 0 covers the whole-file scope. In pilot mode the button is pressed in the pilot copy. After the button, ask for a new export.
- Exit 1: names missing or ambiguous. List both: the names that do not exist in `theme.css`, and the names the plugin would rename because they clash. Say the button must not be pressed with these options, and ask one question about the naming. Never give both answers.
- Exit 2: an error in the call or the dump (wrong arguments, an empty array, an entry without a string name). Fix it and run again. Never read it as a verdict.

4-contrast. **Contrast of the component's colours, before anything is built.** Run `npm run contrast -- <Name>`. It measures, in light and dark, the text, icon and border tokens the contract names against the backgrounds it names (text 4.5:1, icons and borders 3:1; disabled is exempt and only listed). It exists because design contrast was the reason most review rounds failed, and each of those cost a review round, a Figma fix, a new export and another round. The pairs are built from token names, so for each line marked `fail` check in Figma that the two tokens really sit on each other in a variant (which layer, which state) before reporting it; drop the ones that do not. Send the designer what is left as a short list (variant and layer, measured value, minimum), say that the review will fail on each of them (criteria 5 and 6) and that nothing can be documented until they pass, and ask one question: fix them in Figma now, or go on and fix them after the review. Recommend fixing now. A fix is a Figma change (one yes each) and needs a new export. No `fail` lines: say so in one sentence and go on.

4-contrast-sources. **Contrast from three sources.** Runs directly after 4-contrast, whether or not the script has `fail` lines. Enable `parity`. Run `figma_lint_design` with `rules: ["wcag"]` on the component set and `figma_audit_component_accessibility` on it. Compare in both directions: every text and background pair that any of the three sources fails (the script, the plugin's contrast result in `audit.accessibility`, the bridge tools) goes into one table, with the three results side by side. Add the bridge tools' focus and target-size findings below it. The script still decides until the pilot report names another.

4a. **Illustrations from the export.** Read `references/documentation.md`, "Illustrations". Write the list from the contract: `node .claude/skills/ship-component-v2/scripts/illustrations-from-contract.mjs docs/components/<Name>.contract.json`. It writes `docs/pages/<Name>.illustrations.md` (the `do-dont` table with the node ids and the source of each pair, the anatomy `image` line with its numbered parts, and the `## Images` table of alternative texts) and prints the path. Then get every frame as PNG at 4x. **RubyLint Local (no Figma token):** ask the designer for the zip from "Download images (PNG, 4x)" in the plugin's Illustrations section, then run `node .claude/skills/ship-component-v2/scripts/import-illustrations.mjs <the zip> docs/pages/<Name>.illustrations.md`. It stops, writing nothing, if a frame of the list is not in the zip: send the designer the ids it names and ask for the frames to be built and the zip downloaded again. **Where a Figma access token is allowed,** the export from the file still works: `set -a; . ./.env; set +a; unset FIGMA_FILE_KEY; node .claude/skills/ship-component-v2/scripts/export-illustrations.mjs docs/pages/<Name>.illustrations.md`. The script takes the file key from `docs/pages/site.config.json` unless `FIGMA_FILE_KEY` is set, and the `FIGMA_FILE_KEY` in `.env` names another file, hence the `unset` (files in `docs/pages/img/<Name>/`, 2560 by 1600; never at 1x). Open one file at full size and check that text and edges are sharp.
4b. **The illustrations, shown.** Show the exported images in the conversation, do not only link them, with the list of pairs and the source of each. The designer made them in the RubyLint plugin, so there is no question here: the run goes on to step 4c.
4c. **Hand-off folder for Jira.** The specification goes to the development team as a Jira story that carries three things: the JSON contract, the Markdown and the images. Build the folder with `node .claude/skills/ship-component-v2/scripts/build-handoff.mjs <Name>` (it writes `docs/handoff/<Name>/`, which is not committed, and stops if a part is missing). Tell the designer where it is and that every file in it is attached to the story. There is no Jira connection in the PoC: do not create or edit any Jira story. If a later step changes the design (a Figma fix after a failed review, a new export), the run starts again from step 3 with the new export: the checks of steps 3a and 3b on the new export, the copy into `docs/components/`, then step 4a. Then build the folder again and say that the story needs the new files.

## Phase 2: Build

Step 5 (tokens) has already run, at the start of Phase 1.

6. **React component** in `src/ui/primitives/<Component>/`. Props match the Figma properties. States map to pseudo-classes, `disabled` and `aria-*`, not to extra components. State standard: Default, Hover, Focus, Disabled, plus Error for fields and Loading for buttons; there is no Pressed. Read every variant live from Figma, hidden layers included: layer order, bound variables for fill, border, text, padding, gap and radius, border width, text style and its line height. To read the variants, first enable `inspect`. Call `figma_analyze_component_set` on the component set, then `figma_get_component_for_development_deep` on each variant the analysis marks as different. Use the hand-written `figma_execute` reads only for what these two do not return, and say which values those were. Compare them with the CSS and with what the browser computes in the story (`getComputedStyle`), in light and dark, and change only what differs. The contract lists token names but not which state uses them or the order of the layers, and a token that resolves to the same grey in light can differ in dark.
7. **Code Connect** in `src/figma/primitives/`. Update the property mappings to the current Figma properties. A new component also needs its entry in `figma.config.json`.
8. **Stories** in `src/stories/primitives/<Component>.stories.tsx`. One story per variant and state, starting from the Figma defaults. Before writing or editing stories call the Storybook tool `get-storybook-story-instructions`, and afterwards `stories-preview`.

If a component is already aligned, this phase can be short. Say so rather than inventing changes.

## Phase 3: Check

9. **Automated checks:** `npm run lint` (ESLint, token lint, contract check). Errors must be fixed. For warnings, say which belong to this component and whether they can be fixed now.
10. **Storybook against Figma.** Run `figma_check_design_parity` for the component first. Then do the comparison of `references/consistency-check.md` only for what it did not cover, and note every point where the two disagree. Compare properties, options, defaults and states on both sides. Fix what a story can fix, in story files only. List what needs a design or code decision. Method and report format: `references/consistency-check.md`.
11. **Rubric review.** Start a fresh general-purpose subagent for each round, with no build context, told to follow `eval/reviewer-brief.md` for `<Name>` and `<Component>`, and not to read the previous scorecard before measuring. Give it what it cannot know: the story ids, the address of the running Storybook (it may measure there instead of building), a scratch folder outside the repository for its scripts, the Figma node and file key (with the reminder to pass `fileKey`), and that the live Figma file wins over the contract where they differ. Add to that the output of `figma_scan_code_accessibility` on the HTML of the states story, and of `figma_audit_code_adherence` on the component's source, and say they are evidence, not a verdict. `figma_audit_code_adherence` may need the Figma token; if it refuses, leave it out and say so. Do not tell it what you changed or what you expect. It writes `eval/scorecards/<Name>.md`. A round takes about six minutes; use the time to draft the documentation source. Sort its findings before fixing: (a) plain code errors, fix them; (b) code and Figma disagree, or Figma disagrees with itself (layer data against the written description), ask the designer which side is right, all such questions together in one go, with a recommendation each; (c) the design itself fails a criterion, report it. Starting another round while (b) is open wastes it, because the same findings come back. Then run the next round. Three rounds in a row is the limit for code fixes: if code errors are still there after three, stop and report.

**Gate: the scorecard must pass before Phase 4.** The designer decided this on 25 November 2026, after a run went on to documentation, Supernova and Code Connect with a failing scorecard and all three had to be redone when the design changed. There is no exception and no waiver: if the designer asks to go on anyway, remind them of this rule and offer the fix steps instead.

While the verdict is not Pass, never write documentation anywhere:

- not in Storybook (no documentation pages, no descriptive text written for readers; the stories the reviewer measures are part of the build and stay),
- not in any documentation destination, whichever are active (no Supernova page, draft or status values; no Docusaurus page),
- and not the neutral source `docs/pages/<Name>.md` or its preview either, because every destination is produced from it.

The illustrations, their list (`docs/pages/<Name>.illustrations.md`) and the hand-off folder are part of the specification, not of the documentation: they exist before the build and are not held back by this gate.

Code Connect is not published, no pull request is opened and the run log is not written. Code and stories that already match Figma may be committed to the run's branch, so work is not lost.

**Failure report.** Each time a round does not pass, send the designer this, in their language, before anything else. One block per failing criterion, worst first:

```markdown
## Scorecard: <n> of 6 pass. The run stops here until these are fixed.

### <Criterion name>: Fail
- **What is failing:** one plain sentence, no jargon.
- **Where:** the Figma variant and layer, with its node id (or the file and line, for code).
- **Measured:** the value now, and the minimum or rule it misses.
- **Who fixes it:** design (in Figma) or code (I fix it now).
- **Steps to fix:**
  1. The exact change, naming variables that exist in the file (check before naming one).
  2. A second way, if there is one.
- **After the fix:** new RubyLint export needed, yes or no; then a new review round.
```

Close the report with one line saying what happens next and what is needed from the designer (a yes for a named Figma change, or "tell me when you have changed it"). Give a recommendation when there are two ways. Do not bury the report in a longer summary, and do not list passing criteria in detail.

Then:

- Code errors: fix them and run the next round, without asking.
- Design errors: the fix is made in Figma, by the designer or by you after their yes (one yes, one change). Do not make a failing criterion pass by changing the look in code, by editing the rubric or by asking the reviewer to ignore it.
- After a Figma fix: if a property, a variant or a token binding changed, ask for a new RubyLint export first (the contract check fails on an old one). The new export comes from RubyLint 3, and it goes through step 3 again: the checks of steps 3a and 3b on the new export, the copy into `docs/components/`, then step 4a. Before asking, call `figma_get_design_changes`. If it lists changes inside the component, say so in the question. It only sees changes of this session, so no result is not proof. Then bring the code in line and run a new review round with a fresh reviewer. Rounds after a Figma fix do not count towards the limit of three.
- Repeat until the verdict is Pass. Only then start Phase 4.

The reviewer is separate on purpose: whoever built the component should not mark it.

11a. **Design check by the designer.** Once the verdict is Pass, open the component's states story in the app's browser pane and bring it into view, give the Figma link of the component beside it, and ask the designer to compare the two. Ask one question, "Does the built component match your design?", with no reply button that approves it. If they report a difference, sort it as in step 11 (code error, disagreement, design problem), fix it and show it again; a change to the code after a Pass needs a new review round. The run waits here. Record the date of the check in the run log, without a name.

11b. **Code Connect publish, decided before the page is written.** After the design check, and only with a Pass. The page's `status` block has a Code Connect row, so the answer is needed before step 12: then the page is written with the true value and previewed once. Ask first, because publishing changes what developers see in Figma Dev Mode. Publish only this component's file, never the whole project: load the token from `.env` without printing it (`set -a; . ./.env; set +a`), run `npx --no-install figma connect publish --dry-run -f <file>` and check that the list names only this component, then run it again without `--dry-run`. Commit the Code Connect file to the run's branch just before the publish, so step 16 can see whether it changed afterwards. It is published from the run's branch: the snippet's source link points at `main`, so it works from the merge on. If the designer says no, the Code Connect row says "Pending" with the reason, and the final summary lists the publish as open. Skipped in pilot mode.

## Phase 4: Documentation

Read `references/documentation.md` before this phase. It defines the neutral source file, the page template, the editable preview and how each block is written to each destination.

Before any step of this phase, read the verdict line of `eval/scorecards/<Name>.md`. If it is not Pass, stop: go back to the gate after step 11.

12. **Write the neutral source** `docs/pages/<Name>.md` from Figma, the code and the scorecard, following the template. Write it with `draft: true` in the front matter: a source with that flag is never published by the site build, whatever else happens to it.
12a. **Illustrations, second look.** They came with the export and were converted in step 4a. Check that every frame still shows the design as it is now (they are built from instances, so most changes follow by themselves; after a new state or a renamed property, a frame may be out of date). If one no longer shows the design, name the frame, stop, and send it back to the designer. After their new export, start again from step 3: the checks of steps 3a and 3b on the new export, the copy into `docs/components/`, then step 4a. Copy the `do-dont` table, the anatomy `image` block and the `## Images` table from `docs/pages/<Name>.illustrations.md` into the source file. A source file that still says `none yet`, has no anatomy `image` block, or whose frames are missing from `docs/pages/img/index.json`, is not finished: do not start step 13.
13. **Preview (mandatory, shown, never only linked).** Build `docs/pages/<Name>.preview.html` and start the `docs-preview` server. Then put the page in front of the designer: open it in the app's browser pane and bring that pane into view (navigate the browser tab to `http://localhost:6100/pages/<Name>.preview.html`, then show the preview pane), check that the tabs open and the illustrations load, and say in one line that the editable page is open beside the conversation and how to use it (click any outlined text, then "Save edits"). A link in a message is not enough: on 25 November 2026 a run gave only the link, the designer answered from a button without having seen the page, and the text went to Supernova unreviewed. Ask one question, "Have you read the three tabs in the preview?", and do not offer a reply button that approves the text; the designer answers in their own words or after saving edits. The run waits here.
14. **Apply the edits** from `docs/pages/<Name>.edits.json` to the neutral source, show the designer the list of changes, and delete the edits file. The source file is now the agreed text. **Stop here until the designer says, after seeing the preview, that the text is right.** If the source changes after that (new illustrations, a changed status, new changelog lines, any reworded sentence), the agreement no longer covers it: rebuild the preview, show it again as in step 13, say what changed, and wait again before writing to any destination. Only after the designer has said the text is right, remove `draft: true` from the front matter, before step 15; a source that still has it is left off the Docusaurus site.
15. **Publish to the destinations** from the neutral source, never from memory of the conversation. Before the first write, check the source once more: no `none yet` in a `do-dont` table and an anatomy `image` block with a node id. If either is missing, stop and send the component back to the designer. After their new export, the run starts again from step 3: the checks of steps 3a and 3b on the new export, the copy into `docs/components/`, then step 4a. Check too that the designer has seen the preview of exactly this version of the source (step 13 and 14); if not, show it first. This holds for every later write of the run as well, not only the first.

    Then read `destinations` in `docs/pages/site.config.json` and run the block of each active destination, in the order below. A destination that is off is skipped without a word, in the conversation and in the summary.

    - **Supernova only.** Read section 5 of `references/documentation.md`. State the credit cost and offer the route through the Supernova app. The cost includes the 5 credits of the Documentation status set in step 15a: that is the one status write made before the merge; the other status values wait until after it (step 16b). Then write the page as an unpublished draft from the output of `to-supernova.mjs`, and read it back. The draft is written before the pull request because it is unpublished: nothing in it is public yet.
    - **Docusaurus only.** Read section 6 of `references/documentation.md`. Run `npm run docs:pages`, which builds the page from the same source. Start the `docusaurus` launch configuration if it is not running (port 3000), open `http://localhost:3000/ds-pipeline-poc/docs/<slug>` in the app's browser pane and bring the pane into view. Check that the three tabs open (`?tab=usage`, `?tab=design`, `?tab=code`), the illustrations load, the story shows, and the Overview page (`http://localhost:3000/ds-pipeline-poc/docs/`) has the component's row on the status board. There is no question and no credit cost: the text was approved in the preview, and this only checks that it renders. If something does not render, do not change the text to make it fit; report it, because the converter or the site needs the fix.

15a. **Review by the design system lead.** Ask who is reviewing: the lead, or the designer standing in. Name that reviewer in the pull request (step 17). Changes the reviewer asks for follow step 17-changes. The run does not wait for this review here: go on to Phase 5.
    - **Docusaurus only.** The review is the pull request of step 17: the reviewer reads the page on the local site, started with `npm run docs:dev` (the `docusaurus` launch configuration), and the merge publishes it. Nothing else is set.
    - **Supernova only.** Set the component's Documentation status to "Ready for review" on the status board, in one `SET_COMPONENT_PROPERTY_VALUES` call (5 credits, stated in step 15). The approval workflow of Supernova itself needs a plan the PoC does not have, so the status board stands in for it; if the board has no such value, use "Draft" and say so. Give the designer the link to the draft (`sn_admin_get_entity_url`) to pass to the lead. The Supernova site is published only after the lead's yes, by the designer, and in the real process together with the library release. List "Supernova draft waiting for the design system lead" as open in the final summary.

## Phase 5: Records and pull request

Everything still to be written to the repository is written in this phase, so the one pull request holds the whole run and nothing is written after the merge. The steps keep the numbers of earlier versions of the skill; run them in the order written: 16, 18, 19, then 17.

16. **Code Connect, last check.** The publish was decided in step 11b. Run `git diff <commit of step 11b> -- <Code Connect file>`. If it shows a change (for example a mapping corrected while the page was written), publish again, asked first, as in step 11b. If the Code Connect row of `docs/pages/<Name>.md` then changes, the source is no longer the agreed text: show the preview again as in step 13, wait for the designer's own words, and write the source again to the active destinations as in step 15 (**Supernova only.** rewrite the changed tab of the draft, stating its cost first; **Docusaurus only.** `npm run docs:pages` and look at the local page again). If the designer said no in step 11b, do not ask again; the row already says "Pending".
18. **Run log.** Add one row to `docs/ship-log.md` (create it with the header below if missing). The PoC compares documentation platforms on time, effort, automation and maintenance, and this is where those numbers come from. Each destination has its own minutes and its own "done by hand" (anything a person had to do on that platform: a click in the app, a refresh, a status set by hand). A destination that is off gets a dash in its columns. The row covers the run up to the pull request: Phases 1 to 4 in full, and Phase 5 up to the moment the pull request is opened (estimate the last minutes of step 17). The minutes after the merge are not logged, because nothing is written to the repository then.

    ```markdown
    | Date | Component | Phase minutes (1/2/3/4/5) | Review rounds | Supernova minutes | Supernova credits | Supernova done by hand | Docusaurus minutes | Docusaurus done by hand | Stops (designer actions) | Done by hand (other) |
    ```

    If the file still has the older header (one "Done by hand" column), replace it with this one, add the new columns to the older rows with a dash, and say so in the summary. That is the only change made to older rows.
19. **Update `docs/PROCESS.md`**: anything new under "Next session". The status of the component is not typed there: it is in `docs/components.md` (step 17).
17. **Commit and open the pull request.** Commit with the neutral identity, to the run's branch `ship/<slug>` (step 0), never to `main`. Before any commit of a run, this one or an earlier one, run `npm run status` and include `docs/components.md`: it is calculated from the contract, the Code Connect file, the story, the scorecard, the illustrations and the documentation source, and the deploy fails if it is out of date. Read the component's row and its Notes column: the status there is what the final summary reports. Then run `npm run docs:build`, as the deploy will: a build that fails there stops the Storybook deploy too. With Docusaurus off it prints one line saying it was skipped, which is the expected result. Commit only the files of this run (code, stories, Code Connect, the documentation source, the illustrations and their list, `docs/components.md`, `docs/ship-log.md`, `docs/PROCESS.md`); leave unrelated changes alone. Push the branch (`git push -u origin ship/<slug>`). Write the pull request body to a file in the scratch folder, then open one pull request with `gh pr create -R titox/ds-pipeline-poc --base main --head ship/<slug> --title "<Component name>: <what changed, in a few words>" --body-file <scratch>/pr-body.md`. The body lists:
    - the reviewer named in step 15a;
    - what changed, grouped as Design, Code, Stories, Documentation;
    - the review verdict and round, with the path of the scorecard;
    - the local pages being reviewed: the preview (`http://localhost:6100/pages/<Name>.preview.html`), the Storybook story and, with Docusaurus active, the local page (`http://localhost:3000/ds-pipeline-poc/docs/<slug>`), since GitHub Pages cannot show a pull request before the merge;
    - what is still open, and who it waits for.

    Then stop and tell the designer the run waits for the merge: the reviewer named in step 15a (the lead, or the designer standing in) reviews the pull request, and the designer merges it. The merge deploys Storybook and, with Docusaurus active, the documentation site. If they do not merge in this session, go to step 20 and give the final summary with the run "waiting for the merge" and every step of Phase 6 listed as open.

17-changes. **Changes asked for on the pull request.** Make them in `docs/pages/<Name>.md` (or in the code or stories, if that is what was asked; a code change after a Pass needs a new review round, step 11). A change to the source is shown again in the preview as in step 13, and the run waits for the designer's own words that it is right. Then write the source again to the active destinations as in step 15 (**Supernova only.** the changed tabs, stating the cost first; **Docusaurus only.** `npm run docs:pages` and look at the local page again), run `npm run status` and, when Docusaurus is active, `npm run docs:build`, commit the changed files with `docs/components.md` among them to the same branch `ship/<slug>` and push it (`git push`). The pull request picks up the new commits; do not open another one. Then wait for the merge again.

## Phase 6: After the merge

Nothing is written to the repository in this phase: no commit, no branch, no file. These steps wait for the merge because they point at what the merge publishes (the deployed story and page).

17a. **Deploy.** `git switch main` and `git pull --ff-only`, so the checkout matches what was merged. Find the deploy of the merge commit, not simply the latest run: take the commit with `git rev-parse HEAD`, then `gh run list -R titox/ds-pipeline-poc --commit <sha> --json databaseId,status --jq '.[0]'`. If the list is empty, the run has not started yet: wait a few seconds and ask again. Watch it to the end with `gh run watch <databaseId> -R titox/ds-pipeline-poc --exit-status` and confirm it succeeded. Open the published Storybook story and check it shows.
    - **Docusaurus only.** Open `https://titox.github.io/ds-pipeline-poc/docs/<slug>` and check that the page is there with its three tabs.
16a. **Dev resources.** Offer to add published pages as dev resources in Figma with `figma_manage_dev_resources`, so developers reach them from Dev Mode. One yes. Skipped in pilot mode. Offer only what a developer can open:
    - the published Storybook story, always;
    - **Docusaurus only.** the public page `https://titox.github.io/ds-pipeline-poc/docs/<slug>`;
    - **Supernova only.** the Supernova page, only once the designer has published the site; an unpublished draft is not offered.
16b. **Supernova only.** **Status values.** Set the component's status properties in one `SET_COMPONENT_PROPERTY_VALUES` call (React, Review, Code Connect, Design audit %), so the Supernova board and page agree with `docs/components.md`. State the cost first (5 credits). Documentation keeps the value set in step 15a ("Ready for review" or "Draft") until the lead's yes: do not write it here.
20. **Final summary** for the designer, short:
    - What changed, grouped as Design, Code, Stories, Documentation.
    - What is still open and who it waits for (designer, development team or design system lead). If the pull request is not merged yet, say the run is "waiting for the merge" and list the steps of Phase 6 as open.
    - One line on ownership: the code in this run was written for the demo; in the real process it belongs to the development team.
    - Links: the Storybook story (local and published), the pull request on GitHub, the scorecard and the neutral source file. **Supernova only.** The Supernova page (`sn_admin_get_entity_url`). **Docusaurus only.** The page on the local site and, after the merge, at `https://titox.github.io/ds-pipeline-poc/docs/<slug>`.
    - Last line: the reminder to clear the conversation before the next component (see "Reminder at the start and at the end").

## Where the run stops for the designer

| Stop | Why |
|---|---|
| Exports current? (Phase 1) | Only the designer knows if the design changed since the export. |
| Contract exported with RubyLint 2 (step 3a) | The run cannot use it. A new export from RubyLint Local (or RubyLint 3) is needed; the run starts again from step 3 with it. |
| Contract version missing or not readable (step 3a) | The run cannot tell which plugin made the export. A new export is needed; the run starts again from step 3 with it. |
| Illustrations missing or incomplete (step 3b) | The run stops and lists the gaps. They are made in the RubyLint plugin, before the export. A new export is needed; the run starts again from step 3 with it. |
| AI text reviewed (step 3c, RubyLint Local only) | Claude in VS Code wrote it, not the plugin. The designer reads it before it is saved in the contract. |
| Code syntax names do not match the code (step 4-syntax) | Only the designer decides the naming. The Set code syntax button must not be pressed until the names match. |
| Contrast below the minimum (Phase 1, step 4-contrast) | Only when the check finds a real pair. Fixing it in Figma before the build saves a failed review round. |
| Token change (step 5, start of Phase 1) | Only when the hash check finds a change. A token change reaches every component, so the designer sees the `theme.css` difference first. |
| Any change in Figma | Their file. |
| Scorecard not Pass (after any round) | The run does not go on until the errors are fixed in Figma and a new round passes. |
| Design check in Storybook (step 11a) | Only the designer can say the build matches their design. |
| A frame no longer shows the design (step 12a) | The run names the frame and sends it back to the designer. A new export is needed; the run starts again from step 3 with it. |
| Text agreed in the preview (Phase 4) | They own the wording. The preview is opened in front of them, and shown again after any later change to the source, before anything is written to a destination. |
| **Supernova only.** Before the first Supernova write | It spends credits. |
| Merge of the pull request (step 17) | The merge is the review, and it publishes Storybook, and the documentation site when Docusaurus is active. The run waits for it; if it does not come in the session, the run ends "waiting for the merge". |
| Code Connect publish (step 11b) | It is visible to developers. It is asked before the page is written, so the page shows the true value and the preview is shown once. |
| Publishing the documentation | Needs the design system lead's yes (step 15a): the merge of the pull request, and with Supernova active the publish in the Supernova app. The Supernova publish is not waited for; it is listed as open. |

Between stops, keep going. Do not ask for permission for things the workflow already covers (editing code, stories, running checks, committing).

## Resuming

A run can stop for hours at a designer step. When asked to continue, work out where it is from the files, not from memory: the branch (`ship/<slug>` exists, or the run has not passed step 0), exports present, `git status`, the pull request (`gh pr list -R titox/ds-pipeline-poc --head ship/<slug> --state all`: open means the run waits for the merge, unless the review asks for changes: read them with `gh pr view <number> -R titox/ds-pipeline-poc --json reviewDecision,reviews,comments` and go to step 17-changes; merged means Phase 6 is next), scorecard date and verdict (if it is not Pass, the run is at the gate after step 11, whatever else exists), whether the designer has done the design check of step 11a (if the conversation does not show it, ask), `docs/pages/<Name>.md` (if it still says `none yet` or has no anatomy image, the run is at step 12a), `docs/pages/<Name>.illustrations.md` and `docs/handoff/<Name>/` (if either is missing, the run is at step 4a or 4c; a contract that fails `--check` of step 3b means the run waits at step 3b for a new export; a new export the run has not copied yet, or one newer (`exportedAt`) than `docs/components/<Name>.contract.json`, means the run starts again from step 3: the checks of steps 3a and 3b on the new export, the copy into `docs/components/`, then step 4a), a pending `.edits.json`, the row in `docs/ship-log.md`. `npm run status` prints the same facts in one row per component: run it first. A file in `docs/pilot/` for this component means the run was a pilot run. Say which step is next and carry on.

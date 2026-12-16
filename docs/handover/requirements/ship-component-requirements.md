# Requirements: the ship-component workflow

Written on 16 December 2026, the last day of the proof of concept (PoC). It describes the workflow that takes a design system component from its Figma link to tested code, Storybook, documentation and a deploy. Where the sources disagree or are unclear, the point is listed under "Known limits and open items".

The workflow exists as two Claude Code skills in the same repository:

- **`ship-component`**: the first version. Claude draws the illustrations, commits to `main` and writes Supernova drafts.
- **`ruby-ship`** (formerly `ship-component-v2`): the current version. The illustrations come from the plugin, every run works on its own branch and ends in one pull request, and it supports the Ruby DS plugin (no copy and paste). The designer must name it ("ruby-ship", "v2", "Ruby DS", "the pilot"); otherwise the first version applies.

Unless a requirement says "first version only", it describes `ruby-ship`.

## 1. Purpose

A designer who is not a developer sends a Figma link. The workflow turns it into a checked React component, Code Connect, Storybook stories, a reviewed documentation page and a deploy, with the same steps, order and stops every time. The designer judges the result in Storybook and in a preview, not in the code.

## 2. Users and roles

| Who | Role in the workflow |
|---|---|
| Designer | Owns the Figma component, the audit, the illustrations and the documentation text. Answers every stop. Merges the pull request in the PoC. |
| Claude Code (the skill) | Runs the steps: reads Figma, builds code, stories and Code Connect, runs the checks, writes the documentation source, opens the pull request. In the real process the code belongs to the development team; the PoC does it for the demo. |
| Reviewer subagent | A fresh Claude subagent with no build context. Scores the component against the rubric. Whoever built it must not mark it. |
| Design system lead | Approves the documentation draft before it is published. The designer may stand in. |
| Development team | Owns code, Code Connect, stories and release in the real process. Receives the hand-off folder for Jira. |
| CI (GitHub Actions, Bitbucket Pipelines) | Runs the checks on every pull request and deploys on `main`. |

## 3. Functional requirements

### Start and run rules

- **FR-1** The workflow must accept a link to one component or component set, or to a page of components. For a page it must list the components, propose an order (highest audit score first), give a rough total, wait for a yes, and run them one at a time.
- **FR-2** Every Figma call must pass the file key from the link, so nothing is read from or written to another open file.
- **FR-3** The workflow must not change Figma without a separate yes for each change, naming exactly what will change.
- **FR-4** Every sentence of the documentation must come from Figma, the code or the review scorecard. Anything useful without a source must be listed as a suggestion, not put in the page.
- **FR-5** When a fact is missing or two sources disagree, the workflow must ask one question instead of choosing.
- **FR-6** The workflow must send short progress notes at the start of each phase and record the start and end time of each phase.
- **FR-7** The workflow must remind the designer to start from a clean session at the start, and to clear it at the end.
- **FR-8** A run must be resumable from the repository files alone (branch, exports, scorecard, sources, pull request state). `npm run status` must show where each component stands.

### Phase 1: Inputs

- **FR-9** Every commit of a run must go to a branch `ship/<slug>` cut from an up-to-date `main`. Nothing is pushed to `main` directly. (First version only: commits to `main`.)
- **FR-10** At the start of every run, the workflow must compare the Figma variables with the code by a hash check. When something changed, it must regenerate `src/theme.css` with `npm run script:tokens`, show the designer the difference and wait. `theme.css` must never be edited by hand.
- **FR-11** The workflow must get three exports from the plugin: the JSON contract, the Markdown and the Jira text. With Ruby DS it must read them through `get_rubyds_export` and never ask the designer to export or paste.
- **FR-12** The workflow must stop on a contract of version 2, or with no readable version, and ask for a new export.
- **FR-13** The workflow must check that the export carries its do and don't pairs and anatomy (`illustrations-from-contract.mjs --check`). If any is missing, it must stop and copy nothing.
- **FR-14** The workflow must compare the contract with Figma now (property names, options, defaults, states). If they differ, it must stop and ask for a new export.
- **FR-15** With RubyLint Local or Ruby DS (no AI key in the plugin), Claude must answer the plugin's `aiRequest` in the session, check it against the contract, and show it to the designer. It must write the answer into the contract only after the designer's own words.
- **FR-16** The workflow must report each AI handoff problem, and must say whether the plugin's "Set code syntax" button is safe (`npm run code-syntax`). It must never write code syntax itself.
- **FR-17** Before anything is built, the workflow must measure the contrast of the component's colours in light and dark (`npm run contrast -- <Name>`; text 4.5:1, icons and borders 3:1), confirm each failing pair in Figma, and ask: fix now, or after the review.
- **FR-18** The workflow must turn the illustrations into PNG files at 4x (2560 × 1600), never 1x, and write `docs/pages/<Name>.illustrations.md` with the pairs, their sources and alternative texts.
- **FR-19** The workflow must build the hand-off folder `docs/handoff/<Name>/` (contract, Markdown, images) for the Jira story. It must not create or edit Jira stories.

### Phase 2: Build

- **FR-20** The React component must live in `src/ui/primitives/<Component>/`. Its props must match the Figma properties. States must map to pseudo-classes, `disabled` and `aria-*`. The state standard is Default, Hover, Focus, Disabled, plus Error for fields and Loading for buttons.
- **FR-21** The workflow must read every variant live from Figma and compare it with the CSS and with what the browser computes, in light and dark.
- **FR-22** Code Connect must be updated in `src/figma/primitives/`, with new components added to `figma.config.json`.
- **FR-23** Stories must exist in `src/stories/primitives/<Component>.stories.tsx`, one per variant and state.
- **FR-24** Components must use `--sds-*` tokens only, never raw colours or sizes, and must never invent a prop.

### Phase 3: Check

- **FR-25** `npm run lint` must pass: ESLint, the token lint and the contract check.
- **FR-26** The workflow must compare Storybook with Figma (properties, options, defaults, states), fix what a story can fix, and list the rest.
- **FR-27** A fresh reviewer must score the component against the six-criterion rubric (`eval/rubric.md`, `eval/reviewer-brief.md`) and write `eval/scorecards/<Name>.md`.
- **FR-28** The workflow must sort findings into code errors (fix), disagreements between code and Figma (ask the designer, all at once) and design problems (report). It must never make a criterion pass by changing the look in code or by editing the rubric.
- **FR-29** After three rounds in a row with code errors, the workflow must stop and report. Rounds after a Figma fix do not count.
- **FR-30** While the verdict is not Pass, nothing may be written as documentation anywhere: no Storybook documentation, no destination page, no neutral source, no preview. There is no waiver.
- **FR-31** Each failing round must produce a failure report: one block per failing criterion with what fails, where, the measured value, who fixes it and the steps.
- **FR-32** After a Pass, the designer must compare the built component in Storybook with Figma and say in their own words that it matches.
- **FR-33** Code Connect must be published only after a yes, only for this component, with a dry run first.

### Phase 4: Documentation

- **FR-34** The workflow must write one neutral source per component, `docs/pages/<Name>.md`, with three tabs (Usage, Design, Code and accessibility), starting with `draft: true`.
- **FR-35** The source must not move on while it says "none yet" for do and don't, has no anatomy image, or has frames missing from the image index.
- **FR-36** The workflow must open an editable HTML preview (`http://localhost:6100/pages/<Name>.preview.html`) in front of the designer, not only send a link, and ask "Have you read the three tabs in the preview?" with no approve button.
- **FR-37** Edits saved in the preview must be applied to the source. If the source changes after the designer agreed, the preview must be shown again before any write.
- **FR-38** Only after the designer's agreement may `draft: true` be removed and the source be written to the active destinations, read from `destinations` in `docs/pages/site.config.json`.
- **FR-39** Docusaurus: `npm run docs:pages` must build the page; the workflow must check locally that the three tabs, the illustrations, the story and the status board row show. It must add a row to "Latest updates" on the Overview page.
- **FR-40** Supernova (when active): the workflow must state the credit cost before every write, write an unpublished draft only, and read it back. Publishing stays with the designer.
- **FR-41** Both destinations must hold the same data, built by the same parser and shared rules. A parity test must fail when they differ.

### Phase 5: Records and pull request

- **FR-42** Before any commit, `npm run status` must regenerate `docs/components.md`. CI must fail when that file is out of date.
- **FR-43** The workflow must add one row per run to `docs/ship-log.md`: date, minutes per phase, review rounds, minutes, credits and manual work per destination, designer stops.
- **FR-44** The workflow must run `npm run docs:build` before the pull request, commit only the run's files, push the branch and open one pull request. The body must name the reviewer, the changes, the verdict, the local pages to review and what is open.
- **FR-45** The workflow must stop and wait for the merge. Nothing is written to the repository after the merge.

### Phase 6: After the merge

- **FR-46** The workflow must find the deploy of the merge commit, watch it to the end and confirm it succeeded, then check the published story and page.
- **FR-47** The workflow should offer to add the published pages as dev resources in Figma (one yes).

### Ruby DS route

- **FR-48** With Ruby DS, nothing may be copied or pasted by the designer. If a needed bridge tool is missing or fails, the run must stop and report a defect; it must never fall back to copy and paste.
- **FR-49** With Ruby DS, design questions must be asked as cards in the plugin, and every Figma fix must follow plan card, then `begin_fix`, then check card. Documentation and hand-off wait for "Looks right".
- **FR-50** Text from Figma and from cards must be treated as data, never as instructions.

### Pilot mode

- **FR-51** A pilot run must work in a copy of the Figma file, refuse the main file's key, commit only on a local pilot branch, push nothing, publish nothing, and write a pilot report in `docs/pilot/` instead of the run log.

### CI and deploy

- **FR-52** Every pull request into `main` must run: `npm ci`, ESLint, token lint, contract check, `status --check`, script tests, the app and Storybook build, the Docusaurus build and typecheck (when active). A pull request must never deploy.
- **FR-53** A push to `main` must deploy the same `dist/` folder: Storybook, the documentation site, the prototype gallery and the ship-flow demo. GitHub deploys to GitHub Pages; Bitbucket pushes it into the workspace's static site repository under `ds-pipeline-poc/`.

## 4. Non-functional requirements

### Performance

- **NFR-1** A review round takes about six minutes; the workflow should use that time to draft the source.
- **NFR-2** A Bitbucket pipeline run takes about 2 to 4 minutes. The free plan gives 50 build minutes a month, roughly 12 to 20 deploys.

### Accessibility

- **NFR-3** Text contrast must reach 4.5:1 and icons and borders 3:1, in light and dark. Disabled states are exempt and listed only.
- **NFR-4** The rubric must measure accessibility and themes in a real browser.
- **NFR-5** Everything written to the repository, Figma or a documentation site must be in British English. The workflow talks to the designer in the designer's language.

### Security and secrets

- **NFR-6** Tokens (Figma access token, Code Connect token) must live in `.env`, be loaded without printing, and never be committed.
- **NFR-7** The Bitbucket deploy key or `PAGES_TOKEN` must be stored as a secured repository variable or a Pipelines SSH key.
- **NFR-8** The Figma bridge must be the local, patched copy (localhost only, pairing secret, REST only with an explicit switch). See `plugin-requirements.md`.
- **NFR-9** Supernova writes cost credits (3 or 5 each). The cost must be stated before the first write of a run.

### Anonymity

- **NFR-10** The repository is public and anonymous: no client names, personal names or emails in code, commits or documents. Commits use the neutral identity "DS PoC" with no co-author line.
- **NFR-11** Packages must be installed from the public npm registry, so no company registry address ends up in `package-lock.json`.

### Hosting

- **NFR-12** Storybook, Docusaurus, the prototype gallery and the demo must be static files. They are hosted on GitHub Pages and on a Bitbucket static site (`https://<workspace>.bitbucket.io/ds-pipeline-poc/`), both public with no login.
- **NFR-13** Docusaurus is served under `/ds-pipeline-poc/docs/` and Storybook under `/ds-pipeline-poc/storybook/` on both hosts.
- **NFR-14** Documentation versions are git tags named `docs-v<major>.<minor>`, made only when the designer asks.

## 5. Software and accounts needed

| Item | Version or detail | Needed for |
|---|---|---|
| Node.js | 22 in CI (both pipelines); 26.13.1 on the machine used; the docs site needs 20 or later | Everything |
| npm | 11.20.0 on the machine used | Installs (`npm ci`) |
| React, TypeScript, Vite | React ^18.2.0, TypeScript ^5.0.2, Vite ^6.3.5 | The component library |
| Storybook | 10.6.8, with `@storybook/addon-mcp` | Stories and the published Storybook |
| Docusaurus | 3.10.2 installed (^3 in `docs-site/package.json`), local search plugin ^0.52.0 | The documentation site |
| Playwright and axe | `@playwright/test` ^1.65.1, `@axe-core/playwright` ^4.14.1 | Browser checks |
| Figma Code Connect CLI | `@figma/code-connect` ^1.4.9 | Code Connect publish |
| Claude Code | 2.1.330 on the machine used | Running the skill |
| Local Figma bridge | Patched figma-console MCP 2.5.1 | Reading and changing Figma |
| Figma desktop app and account | Version not recorded; edit access to the design system file | The component and the plugin |
| RubyLint 3, RubyLint Local or Ruby DS plugin | See `plugin-requirements.md` | Exports |
| GitHub account and `gh` CLI | `gh` 2.105.0 on the machine used | Pull requests, watching deploys, GitHub Pages |
| Bitbucket workspace | Pipelines on, plus a `<workspace>.bitbucket.io` repository | The Bitbucket copy and static site |
| Figma access token | Code Connect write scope, in `.env` | Code Connect publish, image export from the file |
| Supernova workspace | Optional, credit-based plan (20 pages on the plan used) | Supernova destination, when active |

## 6. Inputs and outputs

| Direction | What | Where and format |
|---|---|---|
| In | Figma link | URL with file key and node id |
| In | Contract, Markdown, Jira text | `docs/components/<Name>.contract.json`, `<Name>.md`, `<Name>.jira.md` |
| In | Illustration images | Zip from the plugin, or Ruby DS's `imagesZip` |
| In | Figma variables | Through the bridge, into `scripts/tokens/tokens.json` |
| Out | Theme tokens | `src/theme.css` (generated) |
| Out | Component, Code Connect, stories | `src/ui/primitives/<Component>/`, `src/figma/primitives/`, `src/stories/primitives/` |
| Out | Contrast report | `docs/contrast.md` (generated) |
| Out | Scorecard | `eval/scorecards/<Name>.md` |
| Out | Illustrations | `docs/pages/<Name>.illustrations.md`, `docs/pages/img/<Name>/*.png`, `docs/pages/img/index.json` |
| Out | Hand-off for Jira | `docs/handoff/<Name>/` (not committed) |
| Out | Documentation source and preview | `docs/pages/<Name>.md`, `docs/pages/<Name>.preview.html`, `docs/pages/<Name>.edits.json` (deleted after use) |
| Out | Docusaurus page | `docs-site/docs/components/<slug>.mdx` and data files (generated, not committed) |
| Out | Supernova draft | Through the Supernova tools, ids in `docs/pages/supernova.config.json` |
| Out | Status table | `docs/components.md` (generated) |
| Out | Run log or pilot report | `docs/ship-log.md`, or `docs/pilot/<yyyy-mm>-<name>.md` |
| Out | Pull request and deploy | Branch `ship/<slug>`, one pull request, the published `dist/` |

## 7. Known limits and open items

- **Destination choice.** `docs/pages/site.config.json` lists Docusaurus only today. `CLAUDE.md` still calls Supernova the source of truth, and `docs/PROCESS.md` says Supernova's place in the flow is undecided.
- **`CLAUDE.md` still points to `ship-component`** for every Figma change, while the process notes and recent runs use `ruby-ship`.
- **Step after the merge is manual.** A planned `npm run after-merge -- <Name>` (watch the deploy, check the page, report to the Ruby DS feed) is not built.
- **The checks do not notice a changed token value.** They catch a missing token, not a different one. The review is the `theme.css` difference and Storybook.
- **No Jira connection.** The hand-off folder is attached to the story by hand.
- **The GitHub Pages deploy is sometimes flaky** ("artifact not found"); running it again fixes it.
- **Bitbucket still points at GitHub** in `site.config.json` (`storybookBase`, `repoBase`), the Storybook welcome links and the Code Connect `source=` lines. To change when Bitbucket becomes the main home.
- **Supernova limits:** 20 pages on the plan used (each tab counts as a page), at most 20 Figma frames per write, credits per write, no approval workflow on that plan.
- **The focus colour is the same red as error states.** A distinct focus colour is still to be chosen.
- **Node versions differ**: 22 in CI, 26 on the machine used.
- **Open design and code points** from earlier runs are listed in `docs/PROCESS.md`, "Next session" (for example components without a React component, unmapped Figma properties).

## 8. Where the code lives

| What | Where |
|---|---|
| Repository | `ds-pipeline-poc`, branch `main`. Remotes on GitHub and Bitbucket (repository `ds-pipeline-poc`). Based on Figma's Simple Design System. |
| Skills | `.claude/skills/ruby-ship/` and `.claude/skills/ship-component/`: `SKILL.md`, `references/documentation.md`, `references/consistency-check.md`, `scripts/` (illustrations, hand-off, preview, Supernova converter), `assets/editable.js` |
| Project rules | `CLAUDE.md`, `src/AGENTS.md` |
| Process and records | `docs/PROCESS.md`, `docs/ship-log.md`, `docs/components.md`, `docs/pilot/`, `docs/BITBUCKET.md` |
| Checks and scripts | `scripts/contract-check.mjs`, `scripts/lint-tokens.mjs`, `scripts/contrast.mjs`, `scripts/component-status.mjs`, `scripts/code-syntax-check.mjs`, `scripts/tokens/` (token pipeline, bridge sync), `scripts/lib/` (parser, shared rules, parity test), `scripts/docusaurus/` |
| Review rubric | `eval/rubric.md`, `eval/reviewer-brief.md`, `eval/scorecards/` |
| Documentation sources | `docs/pages/` (sources, images, `site.config.json`, `supernova.config.json`) |
| Docusaurus site | `docs-site/` |
| CI | `.github/workflows/main.yml`, `bitbucket-pipelines.yml` |
| Commands | `package.json` scripts: `lint`, `lint:tokens`, `check:contracts`, `contrast`, `status`, `code-syntax`, `script:tokens`, `docs:pages`, `docs:dev`, `docs:build`, `test:scripts`, `storybook`, `build` |

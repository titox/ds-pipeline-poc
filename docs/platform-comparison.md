# Supernova and Docusaurus: comparison of the two documentation platforms

Written on 29 November 2026 and brought up to date on 30 November 2026.

## What was compared

This proof of concept (PoC) publishes design system documentation to two platforms: Supernova, a documentation service with free and paid plans, used since 24 November 2026, and Docusaurus, a free site generator, built on 29 November 2026. Both are filled from the same source file per component, `docs/pages/<Name>.md`, by the same process run by an AI assistant, so the pages carry the same text, tabs and illustrations. Supernova's features and plans are taken from its own pricing and help pages, read on 29 November 2026; each plan claim below links to the page it comes from. Docusaurus is described as it now stands in this repository (the project's shared store of files and their history), and the effort figures come from the times the changes were saved (commit times) and from the estimates in the design of the Docusaurus set-up. Anything that could not be checked is marked "not examined", "not measured" or "unconfirmed".

**Which Supernova plan.** The comparison is between Docusaurus and Supernova on its paid Pro plan (399 US dollars a month on the [pricing page][P], read again on 30 November 2026), the plan an implementation would start on. The PoC itself ran on the free Starter plan. What the PoC met because of Starter (the limit of 20 pages, 1,000 credits a month) is reported as what happened, and marked as a Starter condition that Pro removes.

**Summary.** Supernova Pro costs 399 US dollars a month, about 4,790 a year. It gives editing in the browser with co-editing and comments, an AI assistant, unlimited documentation pages, 10,000 credits a month, publishing of single pages, a custom domain, 10 versions, six months of site analytics, automatic updates of the data sources, 10 editor seats and a site that can be private for up to 200 readers. It does not give approval workflows, a contributor role, granular permissions, an activity log, adoption tracking, or single sign-on with SAML and SCIM: those are Enterprise features, priced on request. The two limits the PoC met on Starter, the 20 pages and the 1,000 credits, do not apply on Pro. What stays on Pro is that Supernova holds a second copy of text that lives in the repository, that the status values are written in every run, and that the review by the lead has no approval step in the tool. On Docusaurus the PoC built the features the designer picked (three-tab component pages, a Tokens page, a status board, live Storybook examples, search, versions and a review step), at no licence cost; the look has not yet been compared with Supernova, although the data the two sites show was compared and brought in line. One pull request has been merged, the one that added the site, with no reviewer named; no component run has gone through the review step yet. In exchange the team owns and maintains the site, about 2,700 lines of scripts and site code, and the packages it is built with; that upkeep has not been measured in hours, so it cannot yet be set against the price of Pro. Docusaurus has no match for browser editing, co-editing, inline comments or Ask AI; four Supernova features (an MCP server, code adoption, site analytics, reader feedback) were not built and are estimated below. The PoC site is public on free GitHub Pages. The final version is to be deployed to GitHub Enterprise (the designer's decision of 30 November 2026); access to pages there was not examined. This document does not recommend a platform: that decision belongs to the stakeholders.

### Terms used

- **Repository:** the project's files and their full history, kept on GitHub. **Commit:** one saved change in it.
- **Branch:** a separate line of work in the repository. **Pull request:** a proposal to bring a branch into the main version (`main`); someone reviews it, and accepting it (the **merge**) publishes the change.
- **Storybook:** the published catalogue of the coded components, shown live.
- **Tokens:** the named colours, sizes and type values of the design system.
- **MCP** (Model Context Protocol): the standard way an AI assistant connects to a tool. **`llms.txt`:** a plain-text summary of a site for AI assistants.
- **Credits:** Supernova's monthly allowance for changes made by an assistant.
- **Figma bridge plugin** (Desktop Bridge): a Figma plugin that lets the assistant read the Figma file.

## Supernova Pro against Docusaurus, in short

Plan values are from the [pricing page][P], read on 30 November 2026.

| Point | Supernova Pro | Docusaurus as built in the PoC |
|---|---|---|
| Price | 399 US dollars a month | No licence cost |
| Documentation pages | Unlimited | No limit |
| Changes made by the assistant | 10,000 credits a month; a change costs 3 or 5 | No cost |
| Editing | In the browser, with co-editing and comments | In files in the repository, through the assistant and the editable preview |
| Review by the lead | No approval workflow (Enterprise); a status value stands in for it | The pull request, with the review recorded |
| Publishing | Single pages can be published; done in the Supernova app | The merge publishes |
| Who can read the site | Public or private, with up to 200 private readers | Public on free GitHub Pages; GitHub Enterprise not examined |
| Versions | 10 | A git tag per version, no limit; none made yet |
| Site analytics | 6 months of data | Not built (about 1 hour, plus an external service) |
| Data sources (Figma, Storybook) | Updated automatically | Read at each run and rebuilt at each publish |
| Upkeep | Supernova maintains the platform; the team keeps the converter script, the page ids and the status values | The team maintains the site: about 2,700 lines of code and its packages |
| Only on Enterprise | Approval workflows, contributor role, granular permissions, activity log, adoption tracking, SAML and SCIM, custom documentation exporter | Activity log through the repository's history; the others not built or not examined |

## Feature table

Plans are Starter (free), Pro (399 US dollars a month) and Enterprise (price on request), as on the [pricing page][P]. Pro is the plan this comparison is made against: a feature marked "Pro and Enterprise" or "All plans" is part of it, and a feature marked "Enterprise" is not. Effort for built features is in [Measured figures](#measured-figures-of-the-build-and-what-is-still-open), by part of the build.

Values in the column "Built in the PoC":

| Value | Meaning |
|---|---|
| Yes | Built on Docusaurus in this PoC |
| Yes, before this plan | Already in the repository before the Docusaurus work |
| Partly | Some of the feature is built; the note says which part |
| Built, not yet run | The process is in place but has not been used on a real change |
| No | Possible on Docusaurus, not built |
| No match | Docusaurus has no real equivalent |
| Not applicable | The need the feature answers does not arise on Docusaurus |
| Not examined | The PoC did not look into it |

### Editor

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Rich text, code blocks, images | All plans ([pricing][P], [documentation][D]) | Written in the source file and turned into pages by a script. | Yes | Built: parts 2 to 4 |
| Real-time co-editing in the browser | All plans ([pricing][P], [documentation][D]) | None: changes are made to files in the repository. | No match | None |
| Figma frame, component and image blocks | Not stated ([documentation][D]) | Figma frames exported as image files into `docs/pages/img/`, shown with their alternative text. No live Figma frames. | Partly: exported images only | Built: part 4 |
| Token, colour ramp, accessibility, checklist and health blocks | Not stated ([documentation][D]) | Tokens page with colours in SDS Light and SDS Dark, one ramp per hue and tabs per token type; status chips on each page. No accessibility or checklist block. | Partly: tokens, ramps and health | Built: parts 4 and 7 |
| Storybook sandbox and URL embeds | Not stated ([documentation][D]) | The published Storybook example in a frame, with its controls panel, so the reader can change the component's properties on the page. No other embeds. | Partly: Storybook only | Built: parts 4 and 4b |
| Comments | Not stated ([documentation][D]) | None on the site. | No match | None |
| Page drafts | Pro ([pricing][P], [plans article][L]) | Unpublished work stays on the run's branch and is read on a local copy of the site until the merge. A source marked as a draft (see Selective publishing) stays off the site even after a merge. | Partly: the branch route was used once, for the pull request that added the site; no source carries the draft mark now | Built: part 11 and the review fixes |
| Page history | 7 days on Starter, 30 days on Pro, unlimited on Enterprise ([pricing][P]) | Each change to a source file is a commit in the repository. | Yes | None beyond the repository |
| Custom templates, custom CSS and JavaScript | Pro and Enterprise ([pricing][P], [documentation][D]) | The site has its own style sheet and its own page components in `docs-site/src/`. | Yes | Built: part 4 |

### Publishing

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Selective publishing (single pages) | Pro and Enterprise ([pricing][P]) | The merge publishes every page in `docs/pages/` except those whose source carries the line `draft: true`, which marks text the designer has not yet approved. A draft gets no page, none of its illustrations, no search entry and no place in any version; on the status board its row has no link and shows Documentation as Pending. The line is written with the source and removed once the designer has approved the text in the preview. The Button page was marked this way until the designer approved its text on 30 November 2026; no source carries the mark now. A draft can still be previewed and written to Supernova as an unpublished draft. | Yes | Built: review fixes |
| Approval workflows and page statuses (review gate) | Enterprise ([pricing][P], [documentation][D]) | The pull request is the review; the merge publishes. A GitHub rule that requires a named reviewer is off in the PoC, because GitHub does not let authors approve their own pull request. One pull request has been merged, on 30 November 2026: the one that added the site, with no reviewer named. No component run has gone through it yet. | Partly: one pull request merged, no reviewer named | Built: parts 9 and 11 |
| Contributor role | Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Page redirects | Pro and Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Custom domain | Pro and Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Private documentation | Public on Starter; public or private on Pro and Enterprise, with 200 private readers on Pro; single private pages on Enterprise (see [Unconfirmed points](#unconfirmed-points)) ([pricing][P]) | GitHub Pages on the free plan, used by the PoC, has no private pages. The final version is to be deployed to GitHub Enterprise (the designer's decision of 30 November 2026); access to pages there was not examined. | Not examined | Not estimated |
| Versions | 1 on Starter, 10 on Pro, unlimited on Enterprise ([pricing][P]) | A version is a named point in the repository's history (a git tag such as `docs-v1.0`); the build makes the pages as they were then, and a version menu appears. No version has been made yet. | Yes | Built: part 8 |
| Token themes | 1 on Starter, unlimited on Pro and Enterprise ([pricing][P]) | The Tokens page shows SDS Light and SDS Dark side by side. | Yes | Built: part 7 |

### Analytics and adoption

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Documentation site analytics (usage statistics) | Data kept: none on Starter, 6 months on Pro, unlimited on Enterprise ([pricing][P], [plans article][L]) | Would need an external analytics service. | No | About 1 hour, plus the external service |
| Advanced analytics | Enterprise ([pricing][P]) | Not built | No | Not estimated |
| Adoption tracking and dashboard (code adoption) | Enterprise ([pricing][P], [plans article][L]) | A script that counts where the library is used in code. Only demonstrative: the only code to scan is this repository's own example app. | No | About 3 hours |
| MCP analytics | Enterprise ([pricing][P]) | No MCP server was built, so there is nothing to count. | No | Not estimated |

### Components and tokens

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Component health, properties, checklists | Not stated ([documentation][D], [design systems][DS]) | A status board on the Components overview, calculated from the repository at each build. No custom properties or checklists. | Partly: health and status board | Built: part 6 |
| Figma variables import (variables sync) | All plans, through a Figma plugin ([pricing][P]) | The assistant reads the variables through the Figma bridge plugin at the start of every component run. A fingerprint check (hash) comes first, and only what changed is read in full. | Yes | Built: part 10 |
| Variables import configuration (modes) | Pro and Enterprise ([pricing][P]) | No setting: every variable collection is read. | Not applicable | None |
| Automatic data source updates | Pro and Enterprise ([pricing][P]) | Variables are checked at the start of every component run, not on a timer. The Tokens page and the status board are rebuilt on every publish. | Partly: no timed refresh | Built: parts 7 and 10 |
| Figma data sources | 3 on Starter, 10 on Pro, unlimited on Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Storybook data sources | 1 on Starter, 2 on Pro, unlimited on Enterprise ([pricing][P]) | Examples point at the published Storybook address set in `docs/pages/site.config.json`. | Yes | Built: part 4 |
| Automation pipelines (code export) | 1 on Starter, 5 on Pro, unlimited on Enterprise ([pricing][P]) | `npm run script:tokens` turns the token file into the style sheet the code uses. | Yes, before this plan | None |
| Datasets (brands) | 1 on Starter, 3 on Pro, unlimited on Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |

### AI

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| MCP server with write access | All plans ([pricing][P], [AI overview][AI], [MCP page][M]) | An MCP server and an `llms.txt` file. In the PoC the assistant already writes the source files directly in the repository. | No | About half a day, MCP and `llms.txt` together |
| Consumer MCP servers | 1 on Starter, 2 on Pro, unlimited on Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Supernova Agent (assistant in the workspace) | All plans; 1,000 credits a month on Starter, 10,000 on Pro, custom on Enterprise ([pricing][P]) | No assistant inside the site. | No match | None |
| Skills | Up to 10 on Starter, unlimited on Pro and Enterprise ([pricing][P]) | No equivalent inside the site. The PoC's own process is written as a skill kept in the repository (`.claude/skills/ship-component-v2/`), used by the assistant outside the site. | No match | None |
| Contexts (scoped knowledge sets) | Composition on Enterprise, dynamic filters on Pro and Enterprise ([pricing][P], [AI overview][AI]) | Not examined | Not examined | Not estimated |
| Unified search | All plans ([pricing][P]) | Search runs in the reader's browser from an index built with the site, with no external service. | Yes | Built: part 8 |
| Ask AI | All plans ([pricing][P]) | None | No match | None |
| Feedback collection (reader feedback) | Up to 100 on Starter, unlimited on Pro and Enterprise ([pricing][P]) | Not built | No | About 1 hour |

### Governance

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Editor seats | 3 on Starter, 10 on Pro, unlimited on Enterprise ([pricing][P]) | Editing happens in the repository; limits not examined. | Not examined | Not estimated |
| Granular permissions | Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Activity log | Enterprise ([pricing][P], [design systems][DS]) | The repository's history records every change to a source file. | Yes | None beyond the repository |
| Single sign-on and user provisioning (SSO, SCIM) | Google sign-in on Starter and Pro, SAML and SCIM on Enterprise; Pro unconfirmed ([pricing][P], [plans article][L]) | No private pages with sign-in on free GitHub Pages, used by the PoC. Sign-in on GitHub Enterprise was not examined. | Not examined | Not estimated |

### Developer kit and exporters

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| SDK access (developer kit) | All plans ([pricing][P]) | The sources and scripts are plain files in the repository. | Not applicable | None |
| Custom code exporters | Pro and Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Custom documentation exporter | Enterprise ([pricing][P]) | One script reads the source file for both platforms (the parser), one set of shared rules decides what each block means, and a converter per platform writes the page. An automated comparison (the parity test) checks on every page that the Supernova and the Docusaurus output carry the same data. The editable preview still reads the source in its own way; moving it onto the shared parser is an open point. | Yes | Built: parts 2, 3 and 5b |

## What Docusaurus cannot match

- **Editing in the browser and live co-editing.** Every change is a change to a file in the repository, made by the assistant or by someone who works with the repository.
- **Inline comments on a page.** The site has no comments.
- **Ask AI.** The site has search, but no assistant that answers questions.
- **Private pages with sign-in.** GitHub Pages on the free plan publishes every page publicly. This holds for the PoC site. The final version is to be deployed to GitHub Enterprise (the designer's decision of 30 November 2026); access to pages there was not examined.
- **A preview of a pull request.** GitHub Pages cannot show a pull request before the merge, so the reviewer reads the page on a local copy of the site.
- **Search across versions.** The site's search covers only the latest version, and the Overview and Tokens pages of an older version show the current content.

## What Supernova Pro does not include, and what it costs

- **Price.** 399 US dollars a month, about 4,790 a year ([pricing][P]). Docusaurus has no licence cost; its cost is the upkeep of the site, which has not been measured.
- **The review gate is an Enterprise feature** ([pricing][P]). On Pro, as on the PoC's Starter plan, a status value stands in for it. On Docusaurus the review is a pull request, which costs nothing extra.
- **Other Enterprise-only features.** Contributor role, granular permissions, activity log, adoption tracking, advanced analytics, SAML and SCIM, and a custom documentation exporter ([pricing][P]).
- **Credits.** Every change made by the assistant costs 3 or 5 credits. Pro gives 10,000 a month ([pricing][P]). The PoC spent 274 credits on five component pages, the Button page and the status board (see the table of work done by hand), so credits are not a limit on Pro. Changes on Docusaurus cost nothing.

Two limits the PoC met belong to the free Starter plan and do not apply on Pro:

- **Page limit.** Starter allows 20 pages, and each tab counts as a page. Creating the Input Field page on 25 November 2026 was refused at the limit, and three older pages were removed in the Supernova app before it could be created. After Radio Field all 20 pages were used. Pro has unlimited pages ([pricing][P]).
- **1,000 credits a month, no analytics data and one version.** Pro gives 10,000 credits, six months of analytics data and 10 versions ([pricing][P]).

## Differences in how they work

- **Where the page text lives.** On Docusaurus the page text lives in the repository with the code and Storybook examples it describes, and one pull request carries all of them. Supernova keeps its own copy of the page, written from the same source.
- **Status block on a page.** Both sites show the status chips and, under them, the status table with its detail text, from the same rows of the source. On Supernova the chips read the component's status values, which can word a value differently from the row (for example "Published" where the row says "Ready").
- **Status values.** The Docusaurus status board is calculated from the repository at each build. On Supernova the assistant sets the status values in each run (5 credits a call), and they must be kept in step with the repository.
- **Figma variables.** On Supernova the designer runs the "Supernova Figma Variables Sync" plugin in Figma; Supernova's normal Figma import reads styles only. On Docusaurus the assistant reads the variables through the Figma bridge plugin, which the designer must have open in Figma.
- **Illustrations from Figma.** Supernova takes a linked Figma frame and stores it as an image itself, with no upload ([ship log](ship-log.md), notes of 25 November 2026). Docusaurus shows image files exported from Figma into the repository. After a frame changes, both need work: Supernova needs the page written again, the site needs the export run again.

## Creating and updating a page, step by step

![Creating and updating a documentation page on Supernova and on Docusaurus, with the review steps marked](documentation-flows.svg)

The steps down to the text agreed in the preview are the same on both platforms, and three of them are reviews by the designer. The platforms differ after that. On Supernova the lead reads an unpublished draft by link or screen share, a status value stands in for the approval step, and the designer publishes the site by hand. On Docusaurus the lead reviews a pull request, which records the review and, on an update, shows which lines changed; the merge publishes the site.

## What was done by hand on each platform

Supernova figures come from [the ship log](ship-log.md) (one row per run, 25 and 29 November 2026) and from [the process notes](PROCESS.md). No component run has yet gone through the full Docusaurus path to a merge, so the Docusaurus column describes the process as built and the steps taken while building it. The Supernova column is what happened on the Starter plan. On Pro the row "Space for new pages" would not arise (unlimited pages), and the row "Data refresh" should not either (automatic data source updates); neither was tried, because the PoC has no Pro plan.

| Task | Supernova | Docusaurus |
|---|---|---|
| Figma variables | The designer runs the Variables Sync plugin in Figma after a change. | The assistant reads them. The designer keeps the Figma bridge plugin open, and switches between it and the audit plugin, because Figma runs one plugin at a time. |
| Publishing | The designer publishes the site in the Supernova app, in every run. | The merge of the pull request publishes; the merge is also the review. Done once, on 30 November 2026, for the pull request that added the site; not yet for a component run. |
| Space for new pages | Three older pages removed in the Supernova app on 25 November 2026 to make room for Input Field. | Nothing |
| Status values | Set by the assistant in every run, at a cost in credits. | Nothing: calculated at each build. |
| Data refresh | The Figma source was re-imported by the designer on 24 November 2026; the Storybook source refreshes hourly or by hand in the app. | Nothing: rebuilt on each publish. |
| Credits | 84 credits across the five rows of the ship log (13, 10, 20, 28 and 13), which cover four components, Checkbox Field twice. The Button page and the status board took a separate 160 credits on 25 November 2026. On 29 and 30 November 2026 the four field pages were rewritten so that Supernova shows the same data as the site, as unpublished drafts: 30 credits (10 for Radio Field, 15 for the Usage tabs of Input Field, Checkbox Field and Switch Field, 5 for one changelog row of Input Field), from [the ship log](ship-log.md). | None |
| Package installs | None | The designer ran two package installs for the site while it was built, because the assistant does not run installs. |
| Versions | Not used | A version is made when the designer asks for one; none made yet. |

## Cost and upkeep

Neither platform's upkeep has been measured in hours. No money figures were measured for Docusaurus.

**Supernova.** Pro is 399 US dollars a month, about 4,790 a year, with 10,000 credits a month and unlimited pages; Enterprise is priced on request ([pricing][P]). The PoC ran on Starter, which is free. On Pro the team would still keep:

- The script that writes Supernova pages from the source file (`to-supernova.mjs`, in the skill).
- The Supernova ids of each component and page, in [`docs/pages/supernova.config.json`](pages/supernova.config.json); later updates need them.
- The credits: 3 or 5 per change, stated before each change.
- The variables: on Starter the designer runs the Variables Sync plugin in Figma after a change. Whether the automatic data source updates of Pro cover the variables was not tried.
- Publishing: done by hand by the designer in the Supernova app.
- The status values: set in each run and kept in step with the repository.

The count of pages before each write, and the removal of older pages by hand, were needed on Starter only.

**Docusaurus.** There is no licence cost, and the site is set up to be published on GitHub Pages next to Storybook, where it has been live since 30 November 2026. The final version is to be deployed to GitHub Enterprise (the designer's decision of 30 November 2026); access to pages there was not examined. The team owns:

- The site itself, in [`docs-site/`](../docs-site/): settings, page components, the style sheet, and the hand-written Overview and Tokens pages (784 lines, the package lock file not counted).
- The scripts that build the pages, versions and data, in [`scripts/docusaurus/`](../scripts/docusaurus/) (241 lines), and the shared code they use in [`scripts/lib/`](../scripts/lib/): the parser, the shared rules, the two converters, the draft rule, the status board, the token data, versions, the rule for safe link addresses, the site settings and the variables sync helpers (1,057 lines).
- The variables sync through the Figma bridge plugin, in [`scripts/tokens/bridge/`](../scripts/tokens/bridge/) (620 lines, the procedure not counted), with its [procedure](../scripts/tokens/bridge/README.md).
- The site's steps in the publishing workflow, [`.github/workflows/main.yml`](../.github/workflows/main.yml): the build and a type check of the site code. A pull request into `main` runs the same build and checks without publishing.
- The packages the site is built with. On 29 November 2026 the security check for these packages (`npm audit`) reported 22 warnings: 15 critical, 1 high and 6 moderate. They have not been dealt with.
- Each new kind of block in a page needs changes in several places at once: the parser, the shared rules, both converters, a site component and the parity test ([skill reference, section 6](../.claude/skills/ship-component-v2/references/documentation.md)). The editable preview reads the source in its own way and needs it as well until it moves onto the shared parser.

The line counts add up to 2,702 lines of code, counted with `wc -l` on 30 November 2026 in four groups: the site (784), the build scripts (241), the shared code (1,057) and the variables sync (620). The 1,396 lines of automated tests for the shared code are not included, nor is the Supernova script in the skill. A reading through the Figma bridge plugin reaches the disk only through the assistant: a full read of the variables is about 100 kB of the assistant's working memory. The sync therefore starts with the fingerprint check, which costs about 0.6 kB when nothing changed.

## Measured figures of the build, and what is still open

The times below are commit times on this branch on 29 and 30 November 2026, from `git log`. They are elapsed times of a build driven by the assistant, including review rounds and time spent waiting for the designer; they are not person-hours. Several parts ran in parallel and start times are not recorded, so the time one part took on its own cannot be read from them. Eight commits by another session that shares the repository are interleaved and are not part of this work (image cards for related components, preview frames and a ship log row).

| Part | Commit times | Notes |
|---|---|---|
| 1. Shared site settings and active destinations | 13:46 | First commit of this work |
| 2. Script that reads the source file | 13:49 | |
| 3. Script that writes the Docusaurus page | 13:53 | |
| 4. Site and component page | 13:59, 14:02, 14:03 | Two fix rounds after review (unsafe link addresses). Package install by the designer. |
| 6. Status board | 14:05 | |
| 7. Tokens page | 14:10 | |
| 8. Versions and search | 14:14 (versions), 15:14 (search) | Search waited for the designer's package install. |
| 10. Figma variables through the bridge plugin | 14:16, 14:20, 14:23, 14:25 | Fingerprint check added after a live check; one fix round after review. |
| 12. Button page source, first step | 14:30 | Waiting for the designer's approval of the text. |
| 9. Publishing next to Storybook | 15:16 | |
| 11. Changes to the assistant's process (skill) | 15:24, 15:28, 15:34 | Reworked once so that a run ends in a single pull request. |
| This comparison document | 15:33, 15:37 | One round of fact-check fixes. |
| 4b. Interactive Storybook embed | 15:44 | Added after the designer missed the live example: the frame now shows the Storybook controls panel, and local pages use the local Storybook. |
| 5a. Same data on both sites: contact card | 15:53 | Found by comparing the data of the Radio Field page on the two sites. |
| 5b. Same data on both sites: shared parser and parity test | 16:01, 16:08 | Both sites read the source through one parser and shared rules; one fix round after review. Supernova pages then rewritten (credits above). |
| Link to the site from the Storybook start page | 30 Nov 11:16 | |
| Fixes after the final review of the whole branch | 30 Nov 11:25 (three commits), and this update | Draft mark, pull request build without publishing, shared status reading, corrected notes. |

From the first commit at 13:46 to the last before this document at 15:28 is 1 hour 42 minutes. Between 14:30 and 15:14, 44 minutes, there was no commit of this work while the search package install was awaited. Work before the first commit (the design and the plan) and the designer's own time are not measured, so this is not the full cost of the Docusaurus route. The design had estimated about two working days. The follow-up work after the designer's feedback ran from 15:44 to 16:08 on 29 November 2026 and from 11:16 on 30 November 2026; the Supernova rewrites and the time spent waiting for the designer between them are not in the commit times. The shared code has 132 automated tests, all passing on 30 November 2026.

These times are not compared with Supernova's. The ship log records minutes per run for the documentation phase of each component (45 minutes for Input Field, including building the first scripts; 8 for Checkbox Field, 6 for Radio Field and 8 for Switch Field, the last one clock time rather than working time), which is the per-component cost of an existing set-up. The figures above are the one-off cost of setting Docusaurus up. No component run has yet been timed on Docusaurus.

Still open at the time of writing:

- **The look compared with Supernova (part 5).** The browser could not open the Supernova site, so the two sites have not been compared side by side. The data the two sites show was compared through Supernova's own interface for assistants, and the Supernova pages were rewritten to match the source (credits above).
- **Search in a browser.** The search index is built with the site, but searching has not yet been tried in a browser.
- **The editable preview** still reads the source in its own way, not through the shared parser.
- **Deployment to GitHub Enterprise.** The final version is to be deployed there. How the site is built and published there, and who can open its pages, has not been examined.
- **A component run through the pull request.** No component has yet gone from Figma to a merged pull request on the Docusaurus path, and no pull request has had a named reviewer.

Closed on 30 November 2026:

- **Button's page (part 12).** The designer approved the text and the page is published on the site. The ids of the Supernova Button page are recorded in [`docs/pages/supernova.config.json`](pages/supernova.config.json); whether that draft matches the approved source was not checked again for this update.
- **Push, pull request and live check (part 14).** The pull request was merged, and the site answers at its address with five component pages and the Tokens page.

## Unconfirmed points

Supernova's own pages disagree on these points. They are stated here as unconfirmed.

- **Starter limits.** The [pricing page][P] says 3 editors; the [plans article][L] says 5 seats and 20 pages. The PoC workspace has a 20-page limit.
- **Design systems on Pro.** The [pricing page][P] says 2; the [plans article][L] says "up to 10".
- **Private pages on Pro.** The [pricing page][P], read again on 30 November 2026, gives Pro a documentation site that is "Public or Private" with 200 private consumers, while its compare table gives "Private pages" to Enterprise only. The reading taken here is that Pro can make the whole site private and Enterprise can make single pages private; the page does not say so in those words.
- **SSO on Pro.** The compare table on the [pricing page][P] gives Google sign-in to Starter and Pro; the Pro plan card shows no SSO.
- **How adoption is measured.** Supernova's adoption tracking is listed on the [pricing page][P] and the [plans article][L], but how it measures use in code was not found on the pages read.

[P]: https://supernova.io/pricing
[L]: https://learn.supernova.io/latest/releases/september-2025/new-plans-free-pro-and-enterprise-mVg38QOn
[D]: https://learn.supernova.io/latest/documentation/documentation-101-cMuyG3Mh
[DS]: https://learn.supernova.io/latest/design-systems/design-systems-101-udW7KfEC
[AI]: https://learn.supernova.io/latest/ai/overview-zFWEqtUy
[M]: https://learn.supernova.io/latest/design-systems/features/mcp-for-design-system-LIHAMhjr-LIHAMhjr

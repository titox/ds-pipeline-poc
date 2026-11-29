# Supernova and Docusaurus: comparison of the two documentation platforms

Written on 29 November 2026.

## What was compared

The proof of concept publishes design system documentation to two platforms: Supernova, used since 24 November 2026, and Docusaurus, built on 29 November 2026 on the branch `docusaurus-destination`. Both are filled from the same source file per component, `docs/pages/<Name>.md`, by the same assistant-run process (the `ship-component-v2` skill), so the pages carry the same text, tabs and illustrations. Supernova's features and plans are taken from its own pricing and help pages, read on 29 November 2026; each plan claim below links to the page it comes from. Docusaurus is described as it now stands in this repository, and the effort figures come from the commit times of this branch and from the estimates in the design of the Docusaurus destination. Anything that could not be checked is marked "not examined" or "unconfirmed".

**Summary.** Supernova gives editing in the browser, comments, an AI assistant and, on paid plans, analytics, adoption tracking and a review gate; the PoC uses the free Starter plan, which allows 20 pages and 1,000 credits a month, and the PoC reached the page limit. Docusaurus reproduced the features the designer picked (three-tab component pages, Tokens page, status board, Storybook embeds, search, versions, and a review step through a pull request) at no licence cost, with nothing per page and no credits, but the team now owns and maintains the site, about 2,300 lines of scripts and site code, and the packages it is built with. Docusaurus has no match for browser editing, co-editing, inline comments, Ask AI or private pages on the free GitHub Pages; four Supernova features (MCP, code adoption, site analytics, reader feedback) were not built and are estimated below. This document does not recommend a platform: that decision belongs to the stakeholders.

## Feature table

Plans are Starter (free), Pro (399 US dollars a month) and Enterprise (price on request), as on the [pricing page][P]. "Built in the PoC" means built on Docusaurus during this proof of concept: Yes, No (possible but not built), or No match (Docusaurus has no real equivalent). "Not examined" means the PoC did not look into it. Effort for built features is in [Measured figures](#measured-figures-of-the-build-and-what-is-still-open), by part of the build.

### Editor

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Rich text, code blocks, images, real-time co-editing | All plans ([pricing][P], [documentation][D]) | Text, code samples and images are written in the source file in the repository and turned into pages by a script. No editing in the browser and no co-editing. | Yes (text, code, images); No match (browser editing, co-editing) | Built: parts 2 to 4 |
| Figma frame, component and image blocks | Not stated ([documentation][D]) | Illustrations are Figma frames exported as PNG files into `docs/pages/img/` and shown with their alternative text. No live Figma frames. | Yes, as exported images | Built: part 4 |
| Token, colour ramp, accessibility, checklist and health blocks | Not stated ([documentation][D]) | Tokens page with colour swatches in SDS Light and SDS Dark, one ramp per hue and tabs per token type; status chips on each page. No accessibility or checklist block. | Yes (tokens, ramps, health); No (accessibility, checklist) | Built: parts 4 and 7; the rest not estimated |
| Storybook sandbox and URL embeds | Not stated ([documentation][D]) | The published Storybook story in a frame, with controls. No other embeds. | Yes (Storybook); No (other embeds) | Built: part 4 |
| Comments, page drafts | Comments not stated; drafts Pro ([pricing][P], [documentation][D], [plans article][L]) | No inline comments. Unpublished work stays on the run's branch and is read on the local site until the pull request is merged. | No match (comments); Yes (drafts, as a branch) | Built: part 11 |
| Page history | 7 days on Starter, 30 days on Pro, unlimited on Enterprise ([pricing][P]) | Each change to a source file is a git commit in the repository. | Yes, through git | None beyond the repository |
| Custom templates, custom CSS and JavaScript | Pro and Enterprise ([pricing][P], [documentation][D]) | The site has its own style sheet and its own page components in `docs-site/src/`. | Yes | Built: part 4 |

### Publishing

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Selective publishing (single pages) | Pro and Enterprise ([pricing][P]) | The merge publishes every page in `docs/pages/`; a page that is not ready stays off `main`. | No | Not estimated |
| Approval workflows and page statuses (review gate) | Enterprise ([pricing][P], [documentation][D]) | The pull request is the review; the merge publishes. A rule that requires a named reviewer is switched off in the PoC, because GitHub does not let authors approve their own pull request. | Yes (rule off in the PoC) | Built: parts 9 and 11 |
| Contributor role | Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Page redirects | Pro and Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Custom domain | Pro and Enterprise ([pricing][P]) | Not examined. The PoC site is set up under the repository's GitHub Pages address. | Not examined | Not estimated |
| Private documentation | Public on all plans; private on Pro and Enterprise, unconfirmed (see [Unconfirmed points](#unconfirmed-points)) ([pricing][P]) | GitHub Pages on the free plan has no private pages. | No match | None |
| Versions | 1 on Starter, 10 on Pro, unlimited on Enterprise ([pricing][P]) | A version is a git tag named `docs-v<major>.<minor>`; the build converts the sources as they were at the tag, and a version menu appears. No tag exists yet. | Yes | Built: part 8 |
| Token themes | 1 on Starter, unlimited on Pro and Enterprise ([pricing][P]) | The Tokens page shows SDS Light and SDS Dark side by side. | Yes | Built: part 7 |

### Analytics and adoption

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Documentation site analytics (usage statistics) | Data kept: none on Starter, 6 months on Pro, unlimited on Enterprise ([pricing][P], [plans article][L]) | Not built. Needs an external analytics service, which receives visitor data. | No | About 1 hour, plus the external service |
| Advanced analytics | Enterprise ([pricing][P]) | Not built | No | Not estimated |
| Adoption tracking and dashboard (code adoption) | Enterprise ([pricing][P], [plans article][L]); how Supernova measures it was not found on the pages read | Not built. A script that counts imports of the library in code. It would only be demonstrative: the only code to scan is this repository's own example app. | No | About 3 hours |
| MCP analytics | Enterprise ([pricing][P]) | No MCP server was built, so there is nothing to count. | No | Not estimated |

### Components and tokens

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Component health, properties, checklists | Not stated ([documentation][D], [design systems][DS]) | Status board on the Components overview, calculated from the repository by `npm run status` and each page's status block. No custom properties or checklists. | Yes (health and status board); No (checklists, custom properties) | Built: part 6 |
| Figma variables import (variables sync) | All plans, through a Figma plugin ([pricing][P]) | The assistant reads the variables and styles through the Figma Desktop Bridge at the start of every component run, checks a small set of hashes first, and exports only what changed. | Yes | Built: part 10 |
| Variables import configuration (modes) | Pro and Enterprise ([pricing][P]) | No setting; the bridge export reads every variable collection. | No (no setting needed so far) | None |
| Automatic data source updates | Pro and Enterprise ([pricing][P]) | Variables are checked at the start of every component run, not on a timer. The Tokens page and the status board are rebuilt on every deploy. | Partly | Built: parts 7 and 10 |
| Figma data sources | 3 on Starter, 10 on Pro, unlimited on Enterprise ([pricing][P]) | No plan limit applies; the PoC reads one Figma file. | Not applicable | None |
| Storybook data sources | 1 on Starter, 2 on Pro, unlimited on Enterprise ([pricing][P]) | Embeds point at the published Storybook address set in `docs/pages/site.config.json`. | Yes | Built: part 4 |
| Automation pipelines (code export) | 1 on Starter, 5 on Pro, unlimited on Enterprise ([pricing][P]) | `npm run script:tokens` turns the token file into the CSS the code uses. It existed before this plan. | Yes, before this plan | None |
| Datasets (brands) | 1 on Starter, 3 on Pro, unlimited on Enterprise ([pricing][P]) | Not examined; the PoC has one brand. | Not examined | Not estimated |

### AI

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| MCP server with write access | All plans ([pricing][P], [AI overview][AI], [MCP page][M]) | Not built: an MCP server and an `llms.txt` file would let assistants read the documentation. In the PoC the assistant already writes the source files directly in the repository. | No | About half a day, together with `llms.txt` |
| Consumer MCP servers | 1 on Starter, 2 on Pro, unlimited on Enterprise ([pricing][P]) | Covered by the MCP estimate above | No | Included in the MCP estimate |
| Supernova Agent (assistant in the workspace, credits) | All plans; 1,000 credits a month on Starter, 10,000 on Pro, custom on Enterprise ([pricing][P]) | No assistant inside the site. | No match | None |
| Skills | Up to 10 on Starter, unlimited on Pro and Enterprise ([pricing][P]) | No equivalent inside the site. The PoC's own process is a skill kept in the repository, `.claude/skills/ship-component-v2/`, used by the assistant outside the site. | No match | None |
| Contexts (scoped knowledge sets) | Composition on Enterprise, dynamic filters on Pro and Enterprise ([pricing][P], [AI overview][AI]) | Not examined | Not examined | Not estimated |
| Ask AI and unified search | All plans ([pricing][P]) | Search runs in the reader's browser from an index built with the site, with no external service. No Ask AI. | Yes (search); No match (Ask AI) | Built: part 8 |
| Feedback collection (reader feedback) | Up to 100 on Starter, unlimited on Pro and Enterprise ([pricing][P]) | Not built | No | About 1 hour |

### Governance

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| Editor seats | 3 on Starter, 10 on Pro, unlimited on Enterprise ([pricing][P]) | Editing happens in the repository; seat limits were not examined. | Not examined | Not estimated |
| Granular permissions | Enterprise ([pricing][P]) | Not examined | Not examined | Not estimated |
| Activity log | Enterprise ([pricing][P], [design systems][DS]) | The git history and the pull requests record every change to a source. | Yes, through git | None |
| SSO, SCIM | Google sign-in on Starter and Pro, SAML and SCIM on Enterprise, unconfirmed for Pro ([pricing][P], [plans article][L]) | No private pages with sign-in on the free GitHub Pages. | No match | None |

### SDK and exporters

| Feature | Supernova plan | Docusaurus equivalent | Built in the PoC | Effort |
|---|---|---|---|---|
| SDK access | All plans ([pricing][P]) | Not needed: the sources and scripts are plain files in the repository. | Not applicable | None |
| Custom code exporters; custom documentation exporter | Code exporters on Pro and Enterprise, documentation exporter on Enterprise ([pricing][P]) | The converter scripts are the documentation exporters: one for Supernova and one for Docusaurus, both reading the same source. | Yes | Built: parts 2 and 3 |

## What Docusaurus cannot match

- **Editing in the browser and live co-editing.** Every change is a change to a file in the repository, made by the assistant or by someone who works with the repository.
- **Inline comments on a page.** The site has no comments.
- **Ask AI.** The site has search, but no assistant that answers questions.
- **Private pages with sign-in.** GitHub Pages on the free plan publishes every page publicly.
- **A preview of a pull request.** GitHub Pages cannot show a pull request before the merge, so the reviewer reads the page on a local copy of the site.
- **Linked Figma frames.** Supernova links to a Figma frame and stores its image itself; the static site needs the frame exported again as a file after each change.
- **Search across versions.** The site's search covers only the latest version, and the Overview and Tokens pages of an older version are the current ones.

## What Supernova cannot match or charges for

- **The review gate is an Enterprise feature** ([pricing][P]). In the PoC's Starter plan, a status value stands in for it. On Docusaurus the review is a pull request, which costs nothing extra.
- **Page limit.** The PoC's plan allows 20 pages, and each tab counts as a page. Creating the Input Field page on 25 November 2026 was refused at the limit, and three older pages were removed in the Supernova app before it could be created. After Radio Field all 20 pages were used. Docusaurus has no page limit.
- **Credits.** Every write by the assistant costs 3 or 5 credits of the 1,000 a month on Starter ([pricing][P]). Docusaurus writes cost nothing.
- **Analytics, adoption tracking and the review gate are not part of the plan the PoC uses** ([pricing][P]). On Starter, analytics data is not kept at all, and there is one version.
- **Documentation text next to the code.** On Docusaurus the page text lives in the repository with the code and stories it describes, and one pull request carries all of them. Supernova keeps its own copy of the page, written from the same source.
- **Calculated status values.** The Docusaurus status board is calculated from the repository at each build. On Supernova the status values are set by the assistant through the MCP in each run (5 credits a call) and must be kept in step with the repository.
- **Variables without a plugin click.** Supernova's normal Figma import reads styles only; the variables need the "Supernova Figma Variables Sync" plugin, run from inside Figma by the designer. On Docusaurus the assistant reads them through the bridge.

## What was done by hand on each platform

Supernova figures come from the five component runs in [the ship log](ship-log.md) (25 and 29 November 2026) and from [the process notes](PROCESS.md). No component run has yet gone through the full Docusaurus path to a merge, so the Docusaurus column describes the process as built and the steps taken while building it.

| Task | Supernova | Docusaurus |
|---|---|---|
| Figma variables | The designer runs the Variables Sync plugin in Figma. | The assistant reads them through the bridge. The designer keeps the bridge plugin open in Figma, and switches between it and the audit plugin, because Figma runs one plugin at a time. |
| Publishing | The designer publishes the site in the Supernova app, in every run. | The merge of the pull request publishes; the merge is also the review. |
| Space for new pages | Three older pages removed in the Supernova app on 25 November 2026 to make room for Input Field. | Nothing |
| Status values | Set through the MCP in every run, by the assistant, at a cost in credits. | Nothing: calculated at each build. |
| Data refresh | The Figma source was re-imported by the designer on 24 November 2026; the Storybook source refreshes hourly or by hand in the app. | Nothing: rebuilt on each deploy. |
| Credits | 84 credits in the five component runs (13, 10, 20, 28 and 13). The Button page and the status board took 160 more on 25 November 2026. | None |
| Package installs | None | The designer ran two package installs for the site while it was built, because the assistant does not run installs. |
| Versions | Not used | A version is made when the designer asks for one; none made yet. |

## Cost and upkeep

**Supernova.** Starter is free, Pro is 399 US dollars a month, and Enterprise is priced on request ([pricing][P]). The PoC runs on Starter, which gives 1,000 credits a month and, in this workspace, 20 pages. On Supernova the platform is maintained by its vendor; the team maintains the converter script that writes pages from the source (`to-supernova.mjs` in the skill), the page and component ids it needs, and the status values.

**Docusaurus.** There is no licence cost, and the site is set up to be published on GitHub Pages next to Storybook (not yet live). No money figures were measured. In exchange, the team now owns:

- The site itself, in [`docs-site/`](../docs-site/): configuration, 15 page components, the style sheet, and the hand-written Overview and Tokens pages (about 700 lines).
- The scripts that build pages, versions and data, in [`scripts/docusaurus/`](../scripts/docusaurus/) (about 230 lines), and the shared code they use in [`scripts/lib/`](../scripts/lib/): the source parser, the page converter, the status board, the token data, versions, the safe-address rule and the token sync helpers (about 780 lines, with about 770 lines of tests).
- The Figma variables sync through the bridge, in [`scripts/tokens/bridge/`](../scripts/tokens/bridge/) (about 620 lines), with its [procedure](../scripts/tokens/bridge/README.md).
- One added build step in the deploy workflow, [`.github/workflows/main.yml`](../.github/workflows/main.yml).
- The packages the site is built with. On 29 November 2026, `npm audit` in `docs-site` reported 22 advisories: 15 critical, 1 high and 6 moderate. They have not been dealt with.
- Each new kind of block in a page needs a change in three places at once: the parser, the converter and a site component ([skill reference, section 6](../.claude/skills/ship-component-v2/references/documentation.md)). With Supernova active, its converter needs it too.

A Figma bridge result reaches the disk only through the assistant: a full variables export is about 100 kB of the assistant's context. The sync therefore checks hashes first, which costs about 0.6 kB when nothing changed.

## Measured figures of the build, and what is still open

The times below are commit times on this branch on 29 November 2026. They are elapsed times of a build driven by the assistant, including review rounds and time spent waiting for the designer; they are not person-hours. Several parts ran in parallel and start times are not recorded, so the time one part took on its own cannot be read from them. Eight commits by another session that shares the checkout are interleaved and are not part of this plan (image cards for related components, preview frames and a ship log row).

| Part | Commit times | Notes |
|---|---|---|
| 1. Shared site settings and active destinations | 13:46 | First commit of the plan |
| 2. Parser for the source file | 13:49 | |
| 3. Converter to Docusaurus pages | 13:53 | |
| 4. Site and component page | 13:59, 14:02, 14:03 | Two fix rounds after review (unsafe link addresses). Package install by the designer. |
| 6. Status board | 14:05 | |
| 7. Tokens page | 14:10 | |
| 8. Versions and search | 14:14 (versions), 15:14 (search) | Search waited for the designer's package install. |
| 10. Figma variables through the bridge | 14:16, 14:20, 14:23, 14:25 | Hash check added after a live check; one fix round after review. |
| 12. Button page source, first step | 14:30 | Waiting for the designer's approval of the text. |
| 9. Deploy next to Storybook | 15:16 | |
| 11. Skill changes | 15:24, 15:28 | Reworked once so that a run ends in a single pull request. |

From the first commit at 13:46 to the last before this document at 15:28 is 1 hour 42 minutes. Between 14:30 and 15:14, 44 minutes, there was no commit of this plan while the search package install was awaited. The design of the destination had estimated about two working days. The scripts behind the site have 87 automated tests, all passing on 29 November 2026.

Still open at the time of writing:

- **The look compared with Supernova (part 5).** The browser could not open the Supernova site, so the two sites have not been compared side by side.
- **Button's page (part 12).** The new source waits for the designer's approval in the editable preview, and then the Supernova Button page is to be rewritten from it (about 15 credits).
- **Push, pull request and live check (part 14).** The branch has not been pushed; the site is not live yet.

## Unconfirmed points

Supernova's own pages disagree on these points. They are stated here as unconfirmed.

- **Starter limits.** The [pricing page][P] says 3 editors; the [plans article][L] says 5 seats and 20 pages. The PoC workspace has a 20-page limit.
- **Design systems on Pro.** The [pricing page][P] says 2; the [plans article][L] says "up to 10".
- **Private pages on Pro.** The [pricing page][P] makes documentation private on Pro and Enterprise, but its compare table gives "Private pages" to Enterprise only.
- **SSO on Pro.** The compare table on the [pricing page][P] gives Google sign-in to Starter and Pro; the Pro plan card shows no SSO.
- **How adoption is measured.** Supernova's adoption tracking is listed on the [pricing page][P] and the [plans article][L], but how it measures use in code was not found on the pages read.

[P]: https://supernova.io/pricing
[L]: https://learn.supernova.io/latest/releases/september-2025/new-plans-free-pro-and-enterprise-mVg38QOn
[D]: https://learn.supernova.io/latest/documentation/documentation-101-cMuyG3Mh
[DS]: https://learn.supernova.io/latest/design-systems/design-systems-101-udW7KfEC
[AI]: https://learn.supernova.io/latest/ai/overview-zFWEqtUy
[M]: https://learn.supernova.io/latest/design-systems/features/mcp-for-design-system-LIHAMhjr-LIHAMhjr

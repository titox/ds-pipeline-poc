# Documentation: one source, several destinations

The PoC compares two documentation platforms, Supernova and Docusaurus. The designer's requirement: what a reader sees must be as close as possible on every platform. So the page is written once, in a neutral file in the repository, and each destination is produced from that file. Nothing is written straight into a platform.

Which destinations are active is read from `destinations` in `docs/pages/site.config.json` (`"supernova"`, `"docusaurus"`, or both; both during the PoC). The same file holds the values every destination shares: `figmaFileKey`, `storybookBase` and `repoBase`. Sections 1 to 4 and 7 hold for every destination. Section 5 applies only when Supernova is active, section 6 only when Docusaurus is.

Contents: 1. The neutral source file. 2. Page template. 3. Blocks. 4. Editable preview. 5. Destination: Supernova. 6. Destination: Docusaurus. 7. Status values.

## 1. The neutral source file

`docs/pages/<Name>.md`. Markdown, with a small header and block markers.

```markdown
---
component: Input Field
figmaNode: "2136:2263"
storybook: sds-primitives-inputs--input-field
source: src/ui/primitives/Input/Input.tsx
summary: One sentence shown under the page title.
updated: 2026-11-25
draft: true
---

## Tab: Usage

### What it is

<!-- block: text -->
Paragraph text.
```

- `draft: true` (optional, `true` or `false`) marks text the designer has not yet approved. The source is written with it in step 12 and the line is removed after the designer's yes in the preview, before step 15. The site build never publishes a draft (section 6).
- `## Tab: <title>` starts a tab. Three tabs, always: Usage, Design, Code and accessibility. (The Supernova plan in use allows three tabs per page, and Docusaurus follows the same split so the pages match.)
- `### <title>` starts a section inside a tab.
- `<!-- block: <type> -->` on the line before a piece of content says how it must be shown. Plain paragraphs and lists need no marker.

The Button page was first written before this format existed (`docs/supernova/Button.md`, looser notation). It has been rewritten in the current template as `docs/pages/Button.md`, which is the one every destination reads; the older file is kept for reference only.

## 2. Page template

Keep the section order. Leave a section out only if there is nothing true to say; do not fill it from general knowledge.

**Tab: Usage**
1. Status (`status` block)
2. What it is: two or three sentences from the Figma description
3. Links (`cards`): Figma component, Storybook story, source file
4. When to use it: "Use it for" and "Not for this" lists, from the Figma description's PURPOSE and USAGE parts
5. Comparison with the nearest component, as a table, if the description supports one
6. Do and don't (`do-dont`), illustrated with Figma frames
7. Related components (`cards` with a `Preview` column): each row names a Figma frame `Preview / <Related component>` (240 by 160, the related component centred on the surface fill) on the page "Docs / <Component name>"; the outputs show it as the image on top of the card. These preview frames are not part of the plugin's Illustrations section. The assistant builds or changes one only after a separate yes for that frame, like any other change in Figma. The Target of every row is `Page <Component name>`, never a story: the card then links to that component's documentation page on the site it is shown on (Supernova to Supernova, Docusaurus to Docusaurus), and a component with no page on that site is left out of the cards (Supernova does not publish a card without a link, and both sites list the same components); a section left with no card is left out with its heading. Keep the row in the source: when the component gets its page, rebuild the pages that list it as related and its card appears
8. Related reading: only links a person has verified; otherwise leave the section out and tell the designer
9. Need help? (`callout` and `contact`)

**Tab: Design**
1. Anatomy (`image` plus a numbered list of parts)
2. Variants (table)
3. Sizes (table), if the component has sizes
4. States (table: state, what changes), from the Figma variants and the CSS
5. Tokens (`tabs-in-page`: Colour, All variants), from the contract's token list

**Tab: Code and accessibility**
1. Import and example (`code`)
2. Storybook playground (`storybook`)
3. Props (table), read from the `.tsx`, never from memory
4. From Figma to code (table), read from the Code Connect file
5. Notes
6. Accessibility: "The component handles" and "You must do", from the code and the scorecard
7. Accessibility test results (table), copied from the scorecard with its date
8. Known accessibility issues, from the scorecard's design issues
9. Changelog (`changelog`): date, version, notes

Where each fact comes from: properties, variants and description from Figma; props, defaults and behaviour from the component source; mappings from the Code Connect file; measured values (contrast, sizes, axe result) from `eval/scorecards/<Name>.md`; token names from `docs/components/<Name>.contract.json`.

Illustrations for do and don't and anatomy are frames in Figma on a page `Docs / <Component name>`, built from instances of the real component so they follow design changes. They are mandatory: a page never ships without them (SKILL.md, rule "No illustrations, no documentation, no hand-off" and steps 3b, 4a, 4b and 12a).

Who makes them: the designer, in the RubyLint plugin, in its section Illustrations, before the export. The plugin proposes the do and don't pairs from the component description and the Usage, Behaviour and Accessibility text it has generated, each with the sentence it comes from. The designer edits them, lists the anatomy parts and presses "Build frames". A frame the designer draws by hand can take the place of any built frame. The assistant does not write to Figma for illustrations.

What the export carries: the JSON export of contract version 4 has the key `illustrations`, with the pairs, the anatomy parts, an alternative text and a node id for each frame, and whether the set is complete:

```json
"illustrations": { "page": "Docs / Switch Field", "sectionId": "3219:723",
  "pairs": [{ "source": "<sentence>", "do": { "text": "...", "nodeId": "3219:724", "alt": "...", "madeBy": "plugin" }, "dont": { "text": "...", "nodeId": "3219:743", "alt": "...", "madeBy": "designer" } }],
  "anatomy": { "nodeId": "3219:855", "alt": "...", "parts": [{ "number": 1, "name": "Label", "optional": true, "description": "..." }] },
  "complete": true, "missing": [] }
```

The two commands, both in SKILL.md:

- Step 3b checks the export: `node .claude/skills/ruby-ship/scripts/illustrations-from-contract.mjs <the JSON export> --check`. It prints `Illustrations complete: N pairs, anatomy with M parts` and exits with 0, or prints one line per gap and exits with 1. It writes nothing. A contract of version 3, an `illustrations` of `null` or a `complete` of false stops the run.
- Step 4a converts it: the same command on `docs/components/<Name>.contract.json`, without `--check`, writes `docs/pages/<Name>.illustrations.md` in the format the source file uses (the `do-dont` table with the source of each pair, the anatomy `image` block with its parts, the `## Images` table).

Export: `scripts/export-illustrations.mjs docs/pages/<Name>.illustrations.md` (command in SKILL.md step 4a) writes one PNG per frame at 4x (2560 by 1600) to `docs/pages/img/<Name>/`. It exports every frame id the list names (the last column of the `do-dont` table, the id after `Figma frame` on the anatomy line, the first column of the `## Images` table), whatever the frame is called, so a frame the designer drew by hand and linked in the plugin is exported too. It records each file in `docs/pages/img/index.json`. It uses the Figma REST API with `FIGMA_ACCESS_TOKEN` from `.env` and the file key from `site.config.json`; a `FIGMA_FILE_KEY` set in the environment wins over it (pilot mode uses that for the pilot copy). The `FIGMA_FILE_KEY` in `.env` names another file, so the command in SKILL.md step 4a runs `unset FIGMA_FILE_KEY` after loading `.env`; in pilot mode the pilot copy's key is then given in front of `node`. The preview shows these files, and so does Docusaurus: `npm run docs:pages` copies `docs/pages/img/<Name>/` into the site. Supernova links to the Figma frames instead, so it needs no upload. After any new export from the plugin, the run starts again from SKILL.md step 3 (the checks of 3a and 3b, the copy into `docs/components/`, then step 4a), so the list and the images are made again from the copied contract.

What the plugin builds (model: the pages `Docs / Checkbox Field` and `Docs / Radio Field`). These values describe the frames; they are not instructions for the run:

- One section named `<Component name>: do and don't illustrations`, 1400 wide, white fill, at 0,0 on the page.
- One frame per do and one per don't, 640 by 400, fill `Background/Default/Secondary`, content centred, in two columns (x 40 and 720, rows 440 apart from y 40). They are named `Do / <what it shows>` and `Don't / <what it shows>`.
- Inside each, a "Card" frame 360 wide: vertical auto layout, gap 12, padding 24, fill `Background/Default/Default`, 1px stroke `Border/Default/Default`, radius 12. It holds up to four instances of the real component with realistic labels set through the instance properties. All fills and strokes are bound to variables.
- One frame `Anatomy / <Component name>`, same size and fill: one instance with every optional part switched on, and numbered markers joined to each part.
- Each example shows only what its do or don't sentence says. The example labels are neutral placeholders (delivery options, sizes, notification channels).

## 3. Blocks

| Marker | Content that follows | Meaning |
|---|---|---|
| `status` | Table: Area, Status, Detail | Health of the component. Statuses use the fixed values in section 7. |
| `cards` | Table: Logo, Title, Subtitle, Target, and an optional Preview (`Node <frame id>`) | Link cards shown in a row, with a logo, or with the preview image on top when the row has one. Target: `Node <id>` (Figma), `Story <id>` (Storybook), a path on a `code` card (repository), an address, or `Page <Component name>` (that component's page on the same site; the card is left out while it has none). |
| `do-dont` | Table: Do, Don't, plus a `Figma frame` column with node ids | Paired guidance with illustrations. |
| `image` | One line: alt text, Figma node id, optional exported file path | An illustration that lives in Figma. |
| `tabs-in-page` | `#### <tab title>` subsections | Tabs inside a section. |
| `code` | Fenced code | A code sample. |
| `storybook` | One line: story id | An embedded live story with controls. |
| `callout` | One paragraph | A highlighted tip. |
| `contact` | One line: title, subtitle, link | The team contact card. |
| `changelog` | Table: Date, Version, Notes | Newest first. |

Tables without a marker are plain tables.

## 4. Editable preview

The designer reviews and edits the text before it goes anywhere. The preview is a mock-up of content and structure, not of any platform's exact look.

1. Build the preview from the source file with the bundled script. It renders the tabs, sections and blocks, embeds the live Storybook story, and marks the text that can be edited:

   ```bash
   node .claude/skills/ruby-ship/scripts/build-preview.mjs docs/pages/<Name>.md
   ```

   It writes `docs/pages/<Name>.preview.html`. Do not write this file by hand: it is regenerated after every change to the source. Plain text is editable; code, token names and bold labels are not, because those come from the code and Figma.
2. Start the server with the `docs-preview` launch configuration. It must run `scripts/preview-server.mjs` from this skill with the repository's `docs` folder as root, on port 6100. If the configuration still points at a plain static server, change it in `.claude/launch.json` of the workspace. The page is then at `http://localhost:6100/pages/<Name>.preview.html`. Storybook must be running too, for the embedded story.
3. Check the page yourself first: every tab opens, no console errors, text is readable in light and dark.
4. Show it, do not only link it: navigate the app's browser tab to the page and bring the browser pane into view, so the designer sees the page beside the conversation. Then tell them: click any text to change it, then press "Save edits". Saving writes `docs/pages/<Name>.edits.json`, a list of `{ key, before, after }`.
5. When they say they are done, apply each edit to `docs/pages/<Name>.md` by finding the `before` text and replacing it with `after`. If a `before` text is not found, or appears twice, ask rather than guess. Rebuild the preview from the updated source, show the list of changes, delete the edits file.

The designer's edits are their wording and need no source. If an edit changes a fact (a value, a prop name, a test result), say so and ask, because the page would then disagree with the code.

## 5. Destination: Supernova

**Supernova only.** Skip this section when `destinations` in `site.config.json` does not list `"supernova"`.

Before any write, read `supernova://skills/use-supernova/SKILL.md` and `references/writing.md` through the Supernova tools, state the credit cost, and offer the app route. Writes are drafts; the designer publishes.

Build the page bodies with the bundled converter, never by hand, so the page is exactly the agreed source:

```bash
node .claude/skills/ruby-ship/scripts/to-supernova.mjs docs/pages/<Name>.md docs/pages/supernova.config.json <scratch>/<Name>.supernova.json
```

The script is a thin wrapper: it reads the source with the parser the Docusaurus site uses (`scripts/lib/doc-source.mjs`) and converts it with `scripts/lib/doc-to-supernova.mjs`, which takes the rules for cards, contact, do and don't, status and changelog rows from `scripts/lib/doc-rules.mjs`, shared with the Docusaurus converter. So both destinations hold the same data by construction, and `scripts/lib/parity.test.mjs` (part of `npm run test:scripts`) checks it on every page: it reads the data back from both outputs and fails on any difference. The status block shows the health chips (`SNComponentHealth`) and, below them, every row with its Detail text as a table, in source order under its "Status" heading, like every other section.

It reads the Figma file key, the Storybook address and the repository address from `docs/pages/site.config.json` in the same folder, and the Supernova ids from `supernova.config.json` (that file also keeps a copy of the three shared values, for the original skill only; this skill never reads them there). It needs the component's ids under `components` in `docs/pages/supernova.config.json`: `componentId` from `sn_get_component_list`, `storybookEntityId` (the `entityId`) from `sn_get_storybook_story_list` with a `query`. A new component page is one `CREATE_DOC_TABBED_PAGE` call with the three tabs (5 credits); an existing one is one `WRITE_DOC_PAGE_CONTENT` per changed tab (5 each). The status values are one `SET_COMPONENT_PROPERTY_VALUES` call (5).

Check these before stating the cost, because they stop a write:

- **Page limit.** The plan in use allows 20 pages, and each tab counts as a page. Count the pages in `sn_get_documentation_page_list` first. If the new page does not fit, say so and ask the designer what to do (remove older pages, which needs their explicit yes, or change the plan). A refused write costs nothing, but do not retry it.
- **Figma images.** A write can resolve at most 20 Figma frames. The frames must already exist in the Figma file.
- **Do not list Figma components** (`sn_get_figma_component_list`): there are more than two thousand, mostly icons, in pages of 318, and the answer floods the conversation. The generated page has no live Figma preview blocks for that reason; the designer can add them in the app.
- After creating a page, save its `tabGroupId` and tab page ids under the component in `supernova.config.json`; later updates need them.
- `DELETE_DOC_TAB_GROUP` refused a three-tab page ("must contain exactly one child"). To remove a whole tabbed page, after the designer's explicit yes, `DELETE_DOC_GROUP` with `deleteSubtree: true` is the action to try.
- Re-read the page list immediately before any delete: the designer may have changed pages in the app since the last read.
- The Review status only has "Passed" and "Not reviewed". A review that fails on design issues is shown through Status = "Known issues".

Facts learned on the Button page:

- Workspace has one design system and one brand. `sn_admin_get_entity_url` needs the brand id; read it with `sn_get_brand_list`.
- One page per component under Components, with three tabs. A typical first write is three page writes plus any tab rename.
- Block mapping: `cards` to SNShortcuts (set `columns` explicitly, or it stores 1); `image` and `do-dont` illustrations to SNImage with `figmaUrl` (no upload, no extra credits); `do-dont` text to SNGuidelines; tables to SNTable in multi-line cell form; `tabs-in-page` to a Tabs section inside SNColumn; `status` to SNComponentHealth reading the component record, followed by the rows as an SNTable; `storybook` to the Storybook embed block already on the generated page; the status board to SNComponentTable on "Components / Overview".
- Keep the live blocks Supernova generated (Figma previews, property table, Storybook playground) unless the designer asks to remove them.
- Patch writes need two or more lines of unique context on both sides, and a patch that removes lines up to the very end of a page fails: keep trailing context or split it.
- Never read the component property list with values included; the response is huge. Read ids only.
- After the page, set the component's status properties (after the merge, SKILL.md step 16b) so the board and the page agree: React, Review, Code Connect and Design audit %. Documentation is the one value set before the merge ("Ready for review", or "Draft" if the board has no such value; SKILL.md step 15a) and keeps it until the lead's yes.
- After a deploy that added or renamed stories, the Storybook source in Supernova needs a refresh; it imports hourly, or the designer can trigger it in the app.

After writing, read the page back and confirm every section is stored. Report credits spent and credits left.

Note for the comparison in `docs/ship-log.md`: anything Supernova needs done by hand (running the variables plugin, refreshing the Storybook source, publishing the site) goes in the "Supernova done by hand" column.

## 6. Destination: Docusaurus

**Docusaurus only.** Skip this section when `destinations` in `site.config.json` does not list `"docusaurus"`.

The site lives in `docs-site/` and is published at `https://titox.github.io/ds-pipeline-poc/docs/`, next to Storybook. It reads the same `docs/pages/<Name>.md` and shows each block with a matching site component, so the two platforms show the same structure and text. It costs no credits and needs no question before a build.

**What is generated from what.** `npm run docs:pages` (`scripts/docusaurus/build-pages.mjs`) writes:

- one page per source: `docs/pages/<Name>.md` to `docs-site/docs/components/<slug>.mdx`, with the three tabs, opened by address with `?tab=usage`, `?tab=design` or `?tab=code`;
- the illustrations: `docs/pages/img/<Name>/` copied to `docs-site/static/img/<Name>/`;
- the status board on the Overview page: `docs-site/src/data/board.json`, built from the rows of `npm run status` and the `status` block of each page;
- the Tokens page data: `docs-site/src/data/tokens.json`, from `scripts/tokens/tokens.json` and `scripts/tokens/styles.json` (`tokenPage` in `scripts/lib/token-data.mjs`). The page has the sections, tabs, groups and tokens of the Tokens page in Supernova, in the same order: when a tab or a section is added to one site, add it to the other.

The converter (`scripts/lib/doc-to-mdx.mjs`) reads the source through the same parser and the same shared rules (`scripts/lib/doc-rules.mjs`) as the Supernova converter, so the two sites hold the same data; `scripts/lib/parity.test.mjs` compares the data of both outputs on every page. The status block shows the chips and every row with its Detail text, on both.

Search is built with the site, in the browser, with no outside service.

**Drafts are not published.** A source with `draft: true` in its front matter gets no page, none of its illustrations, no search entry and no place in any version; `npm run docs:pages` prints `docs: <Name> is a draft, not published`, and its row on the status board has no link and shows Documentation as Pending. The decision is made in one place, `scripts/lib/drafts.mjs`. The flag is written in step 12 and removed only after the designer has approved the text in the preview (steps 13 and 14), before step 15; this is how "No preview seen, no publishing" holds for the site, which a merge publishes. The flag does not affect the editable preview or Supernova: a draft can still be previewed and written to Supernova as an unpublished draft.

**Nothing generated is committed.** All the files above are ignored by git, and so is everything under `dist/`. A pull request carries the source and the images in `docs/pages/`, never the generated pages. Do not edit a generated `.mdx` by hand: it is overwritten on the next build. The page "Overview and Tokens" (`docs-site/docs/components/index.mdx`) is written by hand and is not touched by the build. The menu on the left follows Supernova's (`docs-site/sidebars.ts`): the first page, then a Components group in Supernova's order, and under every page its tabs as links. It has three tabs, Overview, Components and Tokens (`?tab=overview|components|tokens`), and the same three tabs exist as one tabbed page in Supernova: a change to one is made in the other.

**The three commands.**

| Command | What it does |
|---|---|
| `npm run docs:pages` | Builds the pages and data above from `docs/pages/*.md`. Run it after any change to a source. |
| `npm run docs:dev` | The local site, with `docs:pages` and the versions first. Start it with the `docusaurus` launch configuration (port 3000). It follows later runs of `docs:pages` by itself. |
| `npm run docs:build` | The published build, into `dist/docs`. When Docusaurus is not an active destination it prints one line saying it was skipped and exits without error, so CI behaves as a local run does. |

**Checking a page locally.** With the local site running (`npm run docs:dev`, through the `docusaurus` launch configuration; it uses the local Storybook when that is running, started with `npm run storybook`), run `npm run docs:pages`, then open `http://localhost:3000/ds-pipeline-poc/docs/<slug>` (`<slug>` is the component name in lower case with hyphens, for example `radio-field`) in the app's browser pane. Check that the three tabs open, every illustration loads, the Storybook story shows, and the Overview page (`http://localhost:3000/ds-pipeline-poc/docs/`) has the component's row on the status board. This checks that the agreed text renders; it is not a second approval of the text, which happens only in the editable preview (section 4).

**A new block type.** A block that the site does not know yet needs these changes made together, because each one alone breaks the build, drops content or lets the two sites drift apart: the parser (`scripts/lib/doc-source.mjs`); the shared reading rule in `scripts/lib/doc-rules.mjs`; both converters (`scripts/lib/doc-to-mdx.mjs` and `scripts/lib/doc-to-supernova.mjs`); a site component in `docs-site/src/components/`, registered in `docs-site/src/theme/MDXComponents.tsx`; and the parity test (`scripts/lib/parity.test.mjs`), which must learn to read the block from both outputs. Add it to the table in section 3. That is its own task, not part of a component run: during a run, report the missing block instead.

**Review.** The review is the run's pull request (SKILL.md, step 17). GitHub Pages cannot show a pull request before the merge, so the reviewer reads the local pages named in the pull request, with the site started by `npm run docs:dev`. The merge runs `.github/workflows/main.yml`, which builds Storybook and the site and deploys both. In the PoC there is no rule that requires a reviewer on `main`, because the pull request is opened from the designer's own account and GitHub does not let an author approve their own pull request; in the real process the rule is on and the design system lead is the reviewer.

**Versions.** A version is a git tag named `docs-v<major>.<minor>`. The build converts the sources as they were at each tag (`scripts/docusaurus/build-versions.mjs`), and the newest work is shown as the current version. Tags are made only when the designer asks for a version; a component run does not make one.

**Done by hand: nothing.** The pages, images, status board and tokens are all built from the repository, and the merge deploys them. In the run log, the "Docusaurus done by hand" column is normally "nothing"; anything that did need a person goes there.

## 7. Status values

Use only these, so chips have the same colour everywhere, on both sites (the Supernova component properties React, Review, Code Connect and Documentation have exactly these options since 30 November 2026, and the status table has the same columns in the same order on both): Ready and Passed (green), Pending (amber), Not tested (grey), Missing (red), Failed (red), Known issues (amber, for the health bar when the page lists open accessibility issues).

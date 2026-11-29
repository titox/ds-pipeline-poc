# Task 5a report: contact card carries the same data on both destinations

## Implemented
- `docs/pages/site.config.json`: added `contactHref` (`https://teams.microsoft.com/`, same as `supernova.config.json`, which keeps its own copy for the original skill).
- `scripts/lib/site-config.mjs`: `readSiteConfig` returns `contactHref` when present; the key is left out when absent (so the existing deepEqual test still holds).
- `to-supernova.mjs`: no edit needed. It already builds `cfg = { ...supernova.config, ...readSiteConfig() }`, so the site config's `contactHref` wins and the skill config is the fallback now that `readSiteConfig` returns the key. Output for Radio Field is byte-identical (diff empty, before saved in the scratchpad).
- `scripts/lib/doc-to-mdx.mjs`: contact block copies the Supernova rule: `/placeholder/i` on the source link gives subtitle plus " (placeholder link)" and the link `site.contactHref`; a real address (http, https, mailto, /, #) is used as is; any other non-address also falls back to `contactHref`; with none, the `href` attribute is omitted.
- `docs-site/src/components/ContactCard.tsx`: `href` is now optional; the safe-address check is kept.

## Tests
- Updated "callout and contact"; added three contact tests in `doc-to-mdx.test.mjs` (real address wins; placeholder plus contactHref; neither gives no link) and two in `site-config.test.mjs` (present, absent).
- RED: before the front matter fix of my own test helper the three new tests failed (setup error); the implementation tests were written alongside the code, so no separate failing run of the behaviour was captured.
- GREEN: `npm run test:scripts`: 108 tests, 108 pass. `npm --prefix docs-site run typecheck` clean. `npm run lint`: 0 errors (42 + 11 existing warnings). `npm run docs:build` succeeds; `dist/docs/radio-field/index.html` contains `teams.microsoft.com/` and "(placeholder link)" once. `to-supernova.mjs` diff empty.

## Other places where the two converters derive different data (not fixed)
1. Contact link with extra commas: Supernova takes only the third comma field as the link; `doc-source.mjs` joins everything after the second comma. Differs only for sources with more than two commas.
2. A source link that is not an address and not "placeholder" (e.g. "n/a"): Supernova passes it through as the href; Docusaurus now uses `contactHref`. A real address that contains the word "placeholder" is treated as a placeholder by both.
3. Table cells with an escaped pipe (`\|`): Supernova's `cells()` splits on every `|`, so the cell breaks into two; Docusaurus keeps one cell.
4. Status block: Supernova shows only the "review" and "react" rows' details (joined as text); other rows' details are dropped. Docusaurus shows all rows (part of the already-known Detail column gap).
5. Cards outside "Related components": Supernova ignores the Preview column; Docusaurus adds the preview image whenever a node id is given.
6. Image block without a "Figma frame N:N" in the text: Supernova silently drops it; Docusaurus throws if the node has no exported image, or shows it if a file is named.
7. Multi-line paragraphs: Supernova pushes each source line as its own paragraph; Docusaurus joins the lines of a paragraph.
8. Order: Supernova moves the "What it is" paragraphs to the very top of the first tab, before the component health block; Docusaurus keeps source order (Status first).

## Concerns
None. Pages regenerated with `DOCS_STORYBOOK_BASE=http://localhost:6006 npm run docs:pages` as the last command.

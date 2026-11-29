# Reading Figma variables through the bridge

This replaces the manual export with the two Figma plugins in `scripts/tokens/`. An assistant that has the Figma bridge reads the variables and styles with `figma_execute` and writes `tokens.json` and `styles.json`. Nothing changes in how `npm run script:tokens` works.

Before you start: the bridge plugin must be open in the main Figma file, and Figma runs one plugin at a time, so close any other plugin first.

One call per collection, because one call for every variable may return more than the tool result allows.

## Procedure

1. **List the collections.** Run `figma_execute` with the text of `export-collection.js` after changing the constant at the top to `const COLLECTION = null;`. The result is `{ "collections": ["@typography_primitives", ...] }`. Save the list, in that order, as `collections.json` in a scratch folder.
2. **Export each collection.** For every key in the list, run `figma_execute` with the whole text of `export-collection.js` and `const COLLECTION = "<key>";`. Save each result as `<key>.json` in the same folder (for example `@color.json`). Each result is `{ "<key>": <collection> }`, exactly as the plugin writes it.
3. **Export the styles.** Run `figma_execute` with the whole text of `export-styles.js` and save the result as `styles.json` in the same folder. It is one call (about 26 kB).
4. **Assemble.** Run `node scripts/tokens/bridge/assemble.mjs <folder>`. It writes `scripts/tokens/tokens.json` and `scripts/tokens/styles.json`, keeps the order of the current files (Figma lists items in the order of its panels, so a diff then shows only real changes; new items come last), and stops with the name of the missing collection if a file is absent. `git diff scripts/tokens` shows what changed in Figma.
5. **Generate the CSS.** Run `npm run script:tokens` (it uses `--skip-rest-api`) and read the difference in `src/theme.css`. If no variable changed in Figma, both diffs are empty.

## Files

- `export-collection.js`: body for one `figma_execute` call; functions copied from `figma-plugin-token-json/code.js`.
- `export-styles.js`: body for one `figma_execute` call; returns the shape of `styles.json`.
- `assemble.mjs`: joins the saved files (uses `scripts/lib/token-assemble.mjs`).

## Notes from the live check

- The bridge cannot hand a result to the shell by itself (the Figma sandbox cannot reach localhost), so the assistant saves each result into the folder.
- The styles export leaves out `blurType` and a bound `spread` of 0 on purpose: the committed `styles.json` (built from the REST API) does not have them and the generator does not read them.
- Style `key` values come straight from Figma; they are not used by the generator.

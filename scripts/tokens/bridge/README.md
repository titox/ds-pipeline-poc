# Reading Figma variables through the bridge

This replaces the manual export with the two Figma plugins in `scripts/tokens/`. An assistant that has the Figma bridge reads the variables and styles with `figma_execute`, checks cheaply whether anything changed, and only then writes `tokens.json` and `styles.json`. Nothing changes in how `npm run script:tokens` works.

Before you start: the bridge plugin must be open in the main Figma file, and Figma runs one plugin at a time, so close any other plugin first.

## Procedure

1. **Check for changes.** Run `figma_execute` with the whole text of `export-hashes.js`. The result is small (about 600 bytes): a hash and a token count per collection, and for the styles. Save it as a file (for example `hashes.json` in a scratch folder) and run `node scripts/tokens/bridge/check.mjs <hashes.json>`. It prints `same`, `changed`, `new` or `removed` per collection and for the styles. The hashes ignore the order Figma lists things in, and the per-file `key` of the styles. If everything is `same` (exit code 0), stop: there is nothing to sync.
2. **Export only what changed.** For every collection that is `changed` or `new`, run `figma_execute` with the whole text of `export-collection.js` and `const COLLECTION = "<key>";` (the constant at the top; `null` lists the keys). If the styles changed, run `export-styles.js`. Save each result as `<key>.json` (for example `@color.json`) and `styles.json` in a scratch folder. A `new` collection is exported the same way and is added last. A `removed` collection (in the committed file, no longer in Figma) is dropped only on request: `check.mjs` prints the exact line, and the assistant writes it as `removed.json` in the folder, an array of keys such as `["@old_collection"]`. Without that file nothing is ever dropped.
3. **Assemble.** Run `node scripts/tokens/bridge/assemble.mjs <folder>`. A collection that is not in the folder keeps its committed content, and so do the styles; a collection listed in `removed.json` is dropped and reported on one line; the order of the current files is kept, so `git diff scripts/tokens` shows only real changes.
4. **Generate the CSS.** Run `npm run script:tokens` (it uses `--skip-rest-api`).
5. **Show the difference.** Read the `src/theme.css` difference and show it to the designer before anything is committed.

## Saving results: the assistant does it

A `figma_execute` result arrives in the assistant's context; it is not written to disk by the bridge (the Figma sandbox cannot reach the local machine). The assistant has to save each result into the folder itself, so every exported collection passes through its context. Sizes today, as compact JSON:

| Export | Size |
| --- | --- |
| `export-hashes.js` (all collections and styles) | about 0.6 kB |
| `@color` | about 36 kB |
| `@color_primitives` | about 16 kB |
| `@typography` | about 8 kB |
| `@size` | about 6 kB |
| `@typography_primitives` | about 5 kB |
| `@responsive` | about 1 kB |
| styles (`export-styles.js`) | about 26 kB |

That is why step 1 exists: a normal run with no change costs 0.6 kB instead of about 100 kB.

## Notes

- A text style carries its `description` and, when it has one, its `textDecoration` (`UNDERLINE` or `STRIKETHROUGH`). The Tokens page of the documentation shows both; the CSS generator does not read them.
- The styles export leaves out `blurType` and a bound `spread` of 0 on purpose: the committed `styles.json` (built from the REST API) does not have them and the generator does not read them.
- Style `key` values come straight from Figma; they differ from the committed ones and the generator does not use them, so the hash check ignores them.

## Files

- `export-hashes.js`: body for one `figma_execute` call; hashes of every collection and of the styles.
- `check.mjs`: compares that result with the committed files.
- `export-collection.js`: body for one `figma_execute` call; functions copied from `figma-plugin-token-json/code.js`.
- `export-styles.js`: body for one `figma_execute` call; returns the shape of `styles.json`.
- `assemble.mjs`: joins the saved files with the committed ones (uses `scripts/lib/token-assemble.mjs`).
- `scripts/lib/token-hash.mjs`: the hash functions; the same code sits between markers in `export-hashes.js`, and a test keeps both identical. The export code shared between `export-hashes.js` and the two export files is checked the same way.

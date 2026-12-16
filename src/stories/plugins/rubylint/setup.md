# Set up and run

Time: about 5 minutes. Needs Node 20 or later and Figma desktop (the browser version cannot load development plugins).

## Install

1. Get the code. The repository is private, so you need access to it first:

   ```bash
   git clone https://github.com/<account>/rubylint.git ~/RubyLint
   ```

2. Install and build:

   ```bash
   npm --prefix ~/RubyLint install
   ```

   ```bash
   npm --prefix ~/RubyLint run build
   ```

   The build writes `dist/code.js` and copies the interface file next to it.

3. In Figma desktop choose Plugins, Development, Import plugin from manifest, and pick `manifest.json` from `~/RubyLint/dist`.
4. Open the Figma file and run the plugin: Plugins, Development, RubyLint.

No API key is needed. Leave the key field empty and keep "Use design-system knowledge" off.

## Audit a component

1. Select the component in Figma. An instance, a variant or a layer inside it also works: the plugin moves to the component or the component set.
2. Press "Analyze Component", or Cmd/Ctrl+Enter.
3. Read the results. "Fix" and "Fix All" change the file after a confirmation.
4. Tick the platforms to review under "Review against". Web is ticked by default.

Analysing an unchanged component a second time returns the saved result. "Re-analyze" forces a fresh run.

## Export

| You want | Do this |
| --- | --- |
| Markdown, JSON, HTML or the AI prompt | Pick the format, then "Export for Jira & Specs" |
| The Jira specification | "Copy for Jira & Specs". It goes to the clipboard |

For this repository, save the files in `docs/components/` with these names:

| File | From |
| --- | --- |
| `<Name>.md` | Markdown export |
| `<Name>.contract.json` | JSON export |
| `<Name>.jira.md` | Jira specification |

The plugin uses other file names, so rename them when you save.

## Run it from the terminal

The runner gives the same three files without opening the plugin window. Use it only when asked.

```bash
npm run rubylint -- "<figma link to the component>"
```

It needs:

- Figma desktop with the Figma Desktop Bridge plugin open in the file.
- The checkout at `~/RubyLint`, or its path in `RUBYLINT_DIR`.
- A free port between 9223 and 9232.

A page link audits every component on the page. `--out <dir>` changes the output folder.

## Work on the plugin

| Command | What it does |
| --- | --- |
| `npm run dev` | Rebuilds `dist/code.js` on every change |
| `npm run build` | Clean build of `dist/` |
| `npm test` | Runs the tests in `tests/platform/` |
| `npm run lint` | Type check, no output files |

After a rebuild, close and reopen the plugin in Figma. It loads `code.js` and `ui-enhanced.html` from `dist/`, next to the manifest you imported.

## Problems

| Problem | Cause and fix |
| --- | --- |
| "Please select a Frame, Component, Component Set, or Instance to analyze" | Nothing analysable is selected. Select the component |
| The result is marked "outdated" | The component changed since the saved analysis. Press "Re-analyze" |
| "No matching token found" | No variable has that value. Add the variable to the tokens, then run the fix again |
| A variable published after the plugin opened is not found | Library variables are cached for the session. Reopen the plugin |
| The terminal runner cannot connect | The Figma Desktop Bridge is not open in the file, or all ports from 9223 to 9232 are taken |

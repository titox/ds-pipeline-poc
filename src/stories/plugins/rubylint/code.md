# How the code works

About 16,000 lines of TypeScript and one 8,500-line HTML file. This page is a map for anyone who needs to change the plugin.

## Two halves

The plugin has two parts that talk only through messages.

| Half | File | Runs in | Does |
| --- | --- | --- | --- |
| Plugin code | `src/code.ts`, bundled to `dist/code.js` | Figma's sandbox | Reads nodes, variables and styles. Applies the fixes |
| Interface | `ui-enhanced.html` | A 400 × 700 px window | Draws the results, works out the readiness score, builds every export |

`src/code.ts` is 22 lines. It opens the window, connects incoming messages to `handleUIMessage` and calls `initializePlugin`.

`src/ui/message-handler.ts` is the router. One `switch` maps about 35 message types, such as `analyze-enhanced`, `apply-token-fix` or `add-component-property`, to a handler. Each handler answers with `sendMessageToUI`.

## What happens on Analyse

1. **Find the target.** `handleEnhancedAnalyze` moves from the selection to the node to audit: instance to main component, variant to component set, child layer to the nearest component.
2. **Read Figma.** `core/component-analyzer.ts` collects properties, states, description and layer tree. `core/token-analyzer.ts` collects every colour, spacing, typography, effect and border value and marks it as variable, style or hard-coded.
3. **Check the cache.** `core/consistency-engine.ts` hashes the component. An unchanged component returns the earlier result.
4. **Optional AI.** With an API key, a prompt goes to Anthropic through `src/api/`. With no key this step is skipped and local values fill the same fields.
5. **Build the audit.** `createAuditResults` runs local code only: accessibility checks, detached instances, interactive items and the platform rules.
6. **Send and save.** The result goes to the interface and to Figma's local storage, once as the last analysis and once per component (`core/analysis-memory.ts`).

## Folders

| Path | Contents |
| --- | --- |
| `src/core/component-analyzer.ts` | Extraction, audit assembly, accessibility checks, AI readiness score. The largest file, 3,187 lines |
| `src/core/token-analyzer.ts` | Token detection |
| `src/core/platform/` | The three guideline reviews |
| `src/core/states/` | Expected states per kind of control, and creation of missing ones |
| `src/core/a11y/` | ARIA guidance and Dev Mode annotations |
| `src/core/adoption/` | The adoption rubric |
| `src/core/handoff/` | Anatomy, examples and code snippets for the HTML hand-off |
| `src/fixes/token-fixer.ts` | Finds the closest variable and binds it |
| `src/fixes/naming-fixer.ts` | Detects generic names, suggests and applies new ones |
| `src/api/` | The Anthropic provider and prompt building |
| `src/ui/` | The message router and its helpers |
| `src/utils/figma-helpers.ts` | Variable resolution, colour conversion, `sendMessageToUI` |
| `tests/platform/` | 36 test files |

## Platform rules

`core/platform/context.ts` turns the Figma node into plain data: texts, boxes, paints, layouts, radii and states. A rule is an object with two functions.

```ts
{
  id: 'web.target-size',
  title: 'Target size ≥ 24×24px (44 preferred)',
  applies: ctx => ctx.isInteractive && !!ctx.hitArea,
  check: ctx => ({ status: 'pass', suggestion: 'Target 44×44px' }),
}
```

`engine.ts` runs a list of rules and scores it: pass 1, warning 0.5, fail 0. Rules that do not apply are left out of the score.

| File | Review | Rules |
| --- | --- | --- |
| `web-rules.ts` | Web: WCAG 2.2 and the design system's scales | 14 |
| `hig-rules.ts` | iOS: Apple HIG | 12 |
| `m3-rules.ts` | Android: Material 3 | 12 |

The type, spacing, radius and size scales of the design system are constants at the top of `web-rules.ts`. Change them there when the foundations change.

Rules see plain data only, so the tests run without Figma.

## Add a rule

1. Add the object to the rule list of the platform.
2. If the rule needs data the context does not have, add the field to `PlatformContext` in `types.ts` and fill it in `context.ts`.
3. Add a test in `tests/platform/`.
4. Run `npm test`, then `npm run build`.

## Things to know before changing it

- The export functions live in `ui-enhanced.html`, not in `src/`. The terminal runner in this repository loads that page in a headless browser to produce the same files. If `generateMarkdownDocumentation`, `buildJsonExport` or `generateHandoffSpec` is renamed, update `scripts/rubylint/run.mjs`.
- The readiness score is worked out in the interface. The AI readiness score is worked out in `component-analyzer.ts`.
- Some function names still say "MCP" or "Claude" for what is now the knowledge service and the provider layer.
- The tests cover the pure logic: rules, state planning, rubric and export formatting. The calls to the Figma API are not tested.

## Build

| Command | Result |
| --- | --- |
| `npm run build` | esbuild bundles `src/code.ts` into one `dist/code.js`, then copies the interface file and the manifest |
| `npm test` | Bundles the tests and runs them with Node's test runner |
| `npm run lint` | TypeScript type check |

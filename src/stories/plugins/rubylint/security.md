# Security

RubyLint was changed so that an audit sends nothing outside the computer. With no API key and the knowledge service off, which is how we run it, the plugin makes no network call at all.

## Where data can go

| To | What is sent | When |
| --- | --- | --- |
| `api.anthropic.com` | A prompt with layer names, properties, tokens and hard-coded values of the selected component, plus your API key | Only if you save an API key |
| `design-systems-mcp.southleft-llc.workers.dev` | The component family and names | Only if you switch on "Use design-system knowledge". Off by default |
| Any other address | Nothing | Never. Figma blocks it |

There is no telemetry, no analytics and no crash reporting. The plugin has no server of its own.

## What we changed

The original is FigmaLint. It supported several AI providers, loaded its font from Google and queried the knowledge service on every analysis.

| Area | Change | Why |
| --- | --- | --- |
| AI providers | Removed OpenAI, Google, OpenRouter, Azure and Langdock. Anthropic is the only provider left | Fewer places a component can be sent to |
| `manifest.json` | The allowlist went down to two addresses. The provider and Google Fonts addresses were removed | Figma blocks every address that is not on the list |
| Font | Fira Sans is embedded in the plugin as data, in weights 400, 500 and 600 | Opening the plugin no longer contacts Google |
| Knowledge service | Now a switch in the settings, off by default. Analysis, the knowledge loader and the chat all read the same switch | Component names stay local unless someone decides otherwise |
| Chat | Hidden behind a feature flag (`FEATURES.chat = false`) | The chat sent every question to the knowledge service |
| Interface | The other providers are gone from the provider list, with their links | Nobody can pick a provider the manifest would block |

Two things came with the original and matter here:

- **The API key is optional** (since 2.11.0). The audit, both scores, the fixes and every export run locally.
- **Text from the file is escaped before it is shown** (since 2.11.1). A layer named with HTML or script can no longer run in the plugin window.

## The knowledge service option

The plugin has a setting to switch the knowledge service on or off. It is in the configuration panel, under the model list.

| Item | Value |
| --- | --- |
| Label | "Use design-system knowledge (Southleft)" |
| Default | Off |
| Text under it | Says that component names and structure are sent to the service when on |
| Stored in | Figma's local storage for the plugin, per user (`rubylint-design-knowledge`) |
| Counts as on | Only when the stored value is exactly `true`. A missing or damaged value means off |

The plugin code reads the setting, not the interface, so the three paths to the service are all closed when it is off:

| Path | What happens when off |
| --- | --- |
| Analysis | The setting overrides any option sent with the request. No best-practice lookup is made |
| Knowledge loader | It uses the built-in fallback text and makes no call |
| Chat | The lookup returns empty before any call. The chat is also hidden |

The setting takes effect straight away. Switching it also empties any knowledge loaded earlier.

## How it is kept that way

These rules are tests in the repository. `npm test` fails if one of them breaks.

| Test file | What it locks |
| --- | --- |
| `anthropic-only.test.ts` | Anthropic is the only provider. The manifest allows exactly the two addresses. The interface loads nothing from Google and offers no other provider. Fira Sans is embedded |
| `knowledge-pref.test.ts` | The knowledge service is off unless the stored setting is exactly `true`. With it off, the knowledge loader makes 0 network calls (checked with a stubbed `fetch`). Analysis and chat read the switch. The chat flag is off |

Run on 2026-11-28: 214 tests, all passing.

## What we checked

We read the code on 2026-11-28 and looked for every place that makes a network call.

| Place | Calls | Guard |
| --- | --- | --- |
| `src/api/providers/index.ts` | Anthropic | Runs only when a key is saved |
| `src/core/component-analyzer.ts` | Knowledge service, during analysis | The settings switch |
| `src/core/consistency-engine.ts` (two calls) | Knowledge service, loading | The settings switch |
| `src/ui/message-handler.ts` | Knowledge service, from the chat | The settings switch, and the chat is hidden |
| `ui-enhanced.html` | None | The interface makes no network call |

Batch mode does not use the knowledge service. Other addresses in the code (W3C, Apple, Material, Figma, the Anthropic console) are links for the reader to click. The plugin does not call them.

Not checked by us: we did not watch the network traffic of the plugin running in Figma.

## What stays on the computer

| Data | Where |
| --- | --- |
| API key and model | Figma's local storage for the plugin. Sent only to Anthropic |
| Last analysis and up to 50 saved analyses | Figma's local storage |
| Settings: platforms, knowledge switch, file link | Figma's local storage |
| Adoption scores | On the component, inside the Figma file. They travel with the file |

"Clear saved API key" and "Clear saved analyses" in the footer delete the first two.

## Permissions

| Permission | Used for |
| --- | --- |
| `currentuser` | Identify the current user |
| `teamlibrary` | Read published library variables, so tokens can live in another file |
| `documentAccess: dynamic-page` | Load pages as needed |
| `enablePrivatePluginApi` | Same as the original |

The plugin works on the open file only. Every change to the file asks for confirmation first.

## How we run it

1. No API key. Anthropic is never contacted.
2. "Use design-system knowledge" stays off.
3. The terminal runner (`npm run rubylint`) is built with the AI step and the knowledge service switched off. It reaches Figma through the Figma Desktop Bridge on `localhost`.

## What is left to watch

- The knowledge service address stays on the manifest allowlist so the option can work when someone switches it on. Before an audit of sensitive work, open the configuration panel and check the box is not ticked.
- The source repository is private. The code still has a few comments that name people or organisations, so clean those before making it public.
- `SECURITY.md` in the repository is the original text. It mentions the chat and points to the original project's issue tracker.
- A key saved in Figma's local storage stays there until cleared. Clear it before handing the computer to someone else.

## Review it yourself

1. Open `manifest.json` and read `allowedDomains`. Two entries.
2. List every network call in the source:

   ```bash
   grep -rn "fetch(" ~/RubyLint/src
   ```

   Five hits, the ones in the table above.

3. Run the tests:

   ```bash
   npm --prefix ~/RubyLint test
   ```

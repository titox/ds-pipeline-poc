# Figma Desktop Bridge (local only)

The Figma Desktop Bridge is the plugin that lets an AI assistant read and change the open Figma file. It runs inside Figma desktop and talks to a small server on the same computer. This copy only talks to `localhost`.

Source: the `figma-desktop-bridge-local` repository on GitHub (`<account>/figma-desktop-bridge-local`). It is a copy of figma-console-mcp 2.1.1 (MIT licence) with Cloud Mode removed.

## Status

| Item | State on 2026-11-29 |
| --- | --- |
| Repository read and checked | Done |
| Cloned to `~/figma-desktop-bridge-local` | Done |
| Server installed (`npm install`) | Done, 2026-11-28 |
| Claude pointed at the local server | Done, 2026-11-29. The old entry is kept outside the repository for the way back |
| Plugin re-imported in Figma from the local manifest | Done, 2026-11-28, as "Figma Desktop Bridge (local 2.1.1)" |
| Tested against the Figma file | Done, 2026-11-29, on a copy of the file: server 2.1.1, no token, plugin connected |

## The two parts

| Part | Where | What it does |
| --- | --- | --- |
| Plugin | `manifest.json`, `code.js`, `ui.html` at the repository root | Runs in Figma. Carries out each command with the Figma Plugin API and sends the result back |
| Server | `server/` | Runs on the computer. Gives the assistant its tools and passes each call to the plugin |

## How it connects

```
Assistant  →  MCP server  →  WebSocket on localhost (ports 9223 to 9232)  →  Plugin window  →  Plugin worker  →  Figma
```

1. The server opens a WebSocket on port 9223. If the port is taken it tries the next one, up to 9232.
2. The plugin scans the ten ports and connects to every server it finds.
3. The server sends a command as JSON. The plugin runs it and returns the result or an error.
4. Several servers can be connected at once, for example the Chat and Code tabs of the Claude app.

## Security

This copy can only reach `localhost`. What was removed from the original, what we checked and what is left to watch are on the Security page of this section.

## Known gaps

- This copy gets no updates from the original. Compare the two when the original changes.
- The plugin keeps the same id as the official one. An old pairing code may remain in Figma's storage for that id. This version never reads it.
- `server/figma-desktop-bridge/README.md` is the original text and still describes Cloud Mode. That part does not apply to this copy.
- `figma_pair_plugin` is still named in the `debug` toolset list, but the local build does not register it.

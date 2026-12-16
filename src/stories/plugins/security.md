# Security

This copy of the bridge was changed so that nothing leaves the computer unless you ask for it. The plugin can only reach `localhost`. The server only calls Figma's own API, and only when two settings are on.

## Where data can go

| From | To | When |
| --- | --- | --- |
| Plugin | `localhost`, ports 9223 to 9232 | Always. This is how the plugin and the server talk |
| Server | `api.figma.com` | Only with `FIGMA_ACCESS_TOKEN` and `FIGMA_ALLOW_REST=1` both set |
| Server | Figma's image host | Only inside an image tool that already passed the check above |
| Anything | Any other address | Never |

In this test neither variable is set, so everything stays on the computer.

## What we changed

The original is figma-console-mcp 2.1.1. It has a Cloud Mode that pairs the plugin with a relay on the internet, so an assistant running elsewhere can reach your Figma file. We removed it.

| File | Change | Why |
| --- | --- | --- |
| `manifest.json` | Removed `figma-console-mcp.southleft.com` (HTTPS and WSS) from `allowedDomains` and `devAllowedDomains` | Figma blocks every address that is not on the list. With the relay gone from the list, the plugin cannot reach it even if code tried |
| `ui.html` | Removed the cloud pairing panel, its styles, the relay WebSocket, the retry logic and the hooks into the connection pool | No code is left that opens a connection outside `localhost` |
| `code.js` | Removed the saved pairing code and the message that restored it | An old pairing cannot come back by itself |
| Server | `FIGMA_ALLOW_REST=1` is required as well as the token before any call to `api.figma.com` | A token left in the environment by mistake does nothing |
| Server | Removed the Southleft links, the source maps and the `southleft.com` schema addresses in generated token files | Generated files carry no outside address |
| Server | `package.json` renamed to `figma-console-mcp-local`, marked private, repository link removed | It cannot be published or mistaken for the original |

The exact differences are in `patches/` in the repository, 624 lines across three files.

## What we checked

| Check | Date | Result |
| --- | --- | --- |
| Every file scanned for outside addresses | 2026-11-27 | The relay address appears only in `patches/`, as removed lines |
| Manifest read | 2026-11-28 | `localhost` only, in both lists |
| Server code read for outside calls | 2026-11-28 | One caller of `api.figma.com` (`server/dist/core/figma-api.js`), reached only through a function that stops without the token and the switch |
| Token check function (`figma-pat.js`) | 2026-11-28 | It names `api.figma.com` but no other file uses it |

Not checked by us: the repository README says a test with a stubbed `fetch` gave 0 requests with no token, 0 with a token alone and 1 with the token and the switch. We read the code and did not run that test.

## How Figma enforces this

A Figma plugin can only contact the addresses in `networkAccess.allowedDomains` of its manifest. Figma blocks the rest. The manifest is the first thing to read when reviewing a plugin, and it is the reason the first row of the table above matters most.

The server is a normal Node program and has no such limit. The control there is the code itself, which is why the switch exists.

## What is left to watch

- The WebSocket has no sign-in. It relies on being bound to `localhost`. Do not forward the ports to another machine, and leave `FIGMA_WS_HOST` at its default.
- The plugin runs any command the server sends, with the rights of the person who opened the file. Run it only in files you are happy for the assistant to change.
- The manifest asks for the `teamlibrary` permission and for `enablePrivatePluginApi`, the same as the original.
- If you install the official npm server, it rewrites `~/.figma-console-mcp/plugin/` with the official plugin, Cloud Mode included, each time it starts. Import the plugin from the repository, never from that folder.
- Figma keeps its own copy of plugin files. After any change, import the manifest again.
- The plugin keeps the same id as the official one. An old pairing code may remain in Figma's storage for that id. This version never reads it.
- This copy gets no updates from the original, security fixes included. Compare the two when the original changes.

## Review it yourself

1. Open `manifest.json` and read `allowedDomains`. Every entry starts with `http://localhost` or `ws://localhost`.
2. Search the plugin files for the relay:

   ```bash
   grep -rn "southleft" ~/figma-desktop-bridge-local --include="*.js" --include="*.html" --include="*.json" --exclude-dir=node_modules
   ```

   Hits should be in `patches/` only.

3. Search the server for the switch:

   ```bash
   grep -rn "FIGMA_ALLOW_REST" ~/figma-desktop-bridge-local/server/dist
   ```

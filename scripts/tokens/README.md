# SDS Token Generator (REST or Plugin)

[Instructions](/README.md#scriptstokens)

The manual route exports the variables and styles with the two Figma plugins in this folder (`figma-plugin-token-json`, `figma-plugin-styles-json`).
The assistant-run route reads them through the Figma bridge instead: see [bridge/README.md](bridge/README.md).

## Light and dark

`theme.css` follows the computer's setting (`prefers-color-scheme`). A page can choose instead by
setting `data-theme="light"` or `data-theme="dark"` on `<html>`; the token script writes both cases.

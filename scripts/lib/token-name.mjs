// How a token becomes a CSS custom property name. Shared by the token script
// (scripts/tokens/app.mjs, which writes src/theme.css) and the Tokens page of
// the Docusaurus site, so the two can never disagree.

// Prefix for CSS custom properties.
export const TOKEN_PREFIX = "sds-";

// `keys` is the collection prefix followed by the path segments of the token,
// for example ["sds-color", "background", "default", "default"].
export const cssProperty = (keys) => `--${keys.join("-")}`;

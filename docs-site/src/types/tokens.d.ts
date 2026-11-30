// tokens.json is written by `npm run docs:pages` and git-ignored, so it does
// not exist on a fresh checkout. This declaration lets the type check pass.
declare module "@site/src/data/tokens.json" {
  const data: {
    semanticColours: Array<{ name: string; cssVar: string; light: string; dark: string }>;
    ramps: Array<{ hue: string; steps: Array<{ name: string; cssVar: string; value: string }> }>;
    sizes: Array<{ group: string; name: string; cssVar: string; value: string }>;
    typography: Array<{ name: string; cssVar: string; value: string }>;
  };
  export default data;
}

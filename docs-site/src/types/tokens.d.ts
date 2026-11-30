// tokens.json is written by `npm run docs:pages` and git-ignored, so it does
// not exist on a fresh checkout. This declaration lets the type check pass.
declare module "@site/src/data/tokens.json" {
  export type Colour = { hex: string; alpha: number; css: string; label: string };
  export type Token = {
    kind: "colour" | "step" | "text-style" | "font-family" | "font-size" | "font-style" | "space" | "radius" | "dimension" | "size" | "shadow" | "blur" | "string";
    name: string;
    description: string;
    cssVar: string;
    value?: string;
    number?: number;
    light?: Colour;
    dark?: Colour;
    colour?: Colour;
    family?: string;
    font?: { family: string; size: number; weight: number; italic: boolean; lineHeight: number; decoration: string | null };
    shadow?: string;
    blur?: { radius: number; layer: boolean };
  };
  export type TokenGroup = { name: string; tokens: Token[] };
  export type TokenTab = { title: string; grid?: boolean; groups: TokenGroup[] };
  export type TokenSectionName = "semantic" | "primitives" | "typography" | "size" | "effects" | "strings";
  const data: {
    semanticColours: Array<{ name: string; cssVar: string; light: string; dark: string }>;
    ramps: Array<{ hue: string; steps: Array<{ name: string; cssVar: string; value: string }> }>;
    sizes: Array<{ group: string; name: string; cssVar: string; value: string }>;
    typography: Array<{ name: string; cssVar: string; value: string }>;
    page: Record<TokenSectionName, { tabs: TokenTab[] }>;
  };
  export default data;
}

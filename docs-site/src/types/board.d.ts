// board.json is written by `npm run docs:pages` and git-ignored, so it does
// not exist on a fresh checkout. This declaration lets the type check pass.
declare module "@site/src/data/board.json" {
  const rows: Array<{
    name: string;
    slug: string | null;
    react: string;
    review: string;
    codeConnect: string;
    documentation: string;
    audit: string;
  }>;
  export default rows;
}

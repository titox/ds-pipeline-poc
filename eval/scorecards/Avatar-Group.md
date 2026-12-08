# Avatar-Group scorecard

Round: 2  |  Date: 2026-12-08  |  Verdict: Pass

Measured on branch `ship/avatar-family` against the Storybook already running at http://localhost:6016 (not rebuilt), with `playwright-core` headless Chromium, `@axe-core/playwright` 4.14.1, and the live Figma file through the Desktop Bridge (read only, component set 56:15608). The live Figma file and the contract agree on every value checked. Screenshots of this round: `eval/scorecards/Avatar-Group/figma-overlap.png`, `figma-spaced.png`, `story-{variants,default,overlap,no-overflow,max2}-{light,dark}.png` (files named `story-control-*` are from round 1).

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Checks | Pass | `npm run lint`: exit 0. Token lint "154 files, 0 errors, 42 warnings" (none in Avatar files). Contract check "18 contracts, 0 errors, 14 warnings"; Avatar-Group warnings only: "Number", "Avatars", "Avatars2" not mapped in `AvatarGroup.figma.ts` (reasons in row 2). |
| 2 | Properties | Pass | Live Figma properties: Spacing (Overlap/Spaced, default Spaced) -> `spacing` ("overlap"/"spaced", default "spaced"), `getEnum` in Code Connect. Show Overflow (default true) -> `showOverflow` (default true), `getBoolean`. Max (TEXT "3") -> `max` (number, default 3), `parseInt(getString("Max"))`. Avatars / Avatars2 (SLOT, one per variant) -> `children`, `figma.properties.children(["Avatar"])`; reason: the two slots exist only because each variant has its own slot, React has one children list. Number (TEXT "+1") -> no prop; reason: the code works out "+N" from the number of children minus `max` (measured: 5 children, max 3 -> "+2"; max 2 -> "+3"; 15 children -> "+12"), written in the Code Connect comment. No extra props: the rest are standard `div` attributes. |
| 3 | States | Pass | Contract and Figma list only `default`; no Hover, Focus, Disabled, loading or error state exists for this non-interactive component. Default renders in every story: `story-default-light.png`, `story-variants-light.png`. Property states triggered through story args: Overlap (`story-overlap-*.png`), Show Overflow off (`story-no-overflow-*.png`, no `.avatar-group-overflow` element), Max 2 (`story-max2-*.png`, 2 avatars + "+3"). |
| 4 | Visual match | Pass | Computed (light). Overlap: avatars 40x40 (Icon/Large 2.5rem), radius 9999px (Radius/Full), margin-left -8px between avatars (Space/Negative 200), box-shadow `rgba(12,12,13,.05) 0 1px 4px 0, rgba(12,12,13,.1) 0 1px 4px 0` = Drop Shadow/200 (Depth/0, Depth/025, Depth/100, Black/100, Black/200); gap to overflow 8px (Space/200). Spaced: margin-left 4px, gap to overflow 4px (Space/100), no shadow (Figma Spaced avatars have no effect either). Overflow: bg rgb(245,245,245) = Background/Default/Secondary #f5f5f5, colour rgb(30,30,30) = Text/Default/Default #1e1e1e, radius 8px (Radius/200), padding 4px (Space/100), Inter 14px/19.6px weight 400 (Body Small). Size: group Overlap 135x40 vs Figma 136x40, Spaced 155x40 vs 156x40, overflow 23x27.6 vs 24x28 (text rendering only). Side by side: `figma-overlap.png` / `figma-spaced.png` vs `story-variants-light.png`: same order, spacing, shadow and chip placement; sample photos differ (content). |
| 5 | Accessibility | Pass | axe (`@axe-core/playwright`, scoped to `#storybook-root`) on the Avatar Group and Avatar Group variants stories, light and dark: 0 violations. Keyboard: the component has no interactive element; the first Tab press leaves focus on `BODY` (nothing to reach or activate), which is correct for a presentational group. Overflow text contrast 15.29:1 (#1e1e1e on #f5f5f5). Story images have `alt=""` (decorative). Tool evidence from the caller, not a verdict: figma_scan_code_accessibility 0 critical, 1 best-practice warning (axe "region", JSDOM structural mode). |
| 6 | Themes | Pass | Dark (`colorScheme: "dark"`): overflow bg rgb(44,44,44) = Background/Default/Secondary dark #2c2c2c, text rgb(255,255,255) = Text/Default/Default dark #ffffff; the live Figma "SDS Dark" mode has the same values. Contrast 13.97:1. Spacing, radius, shadow and sizes identical to light. axe dark: 0 violations. Screenshots `story-*-dark.png`. Second brand not applicable. |

## To fix in code
- None.

## Design issues (for the designer)
- Figma lint (wcag, from the caller): 6 warnings for missing alt text on the sample photos inside the Avatar slots of 56:15608. Sample content only, not a component defect.
- Advisory, not a failure: in code the "+N" chip is read on its own with no group label, and the story avatars are decorative (`alt=""`). The documentation could say that consumers give each Avatar an `alt` (or the group an `aria-label`) when the people matter.
- Advisory: Figma "Number" is free text ("+1"), while code always derives "+N" from the children, so formats such as "99+" cannot be expressed in code.

## Not verified
- figma_audit_code_adherence: not run (needs a design-system argument not available here).
- Storybook was measured from the running dev server on port 6016, not from a fresh `npm run storybook:build`, as instructed for this review.

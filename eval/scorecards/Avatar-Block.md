# Avatar-Block scorecard

Round: 1  |  Date: 2026-12-08  |  Verdict: Pass

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Checks | Pass | `npm run lint` exit 0. Contract check: "19 contracts, 0 errors, 14 warnings", none for Avatar-Block (the Avatar warnings are all Avatar-Group). |
| 2 | Properties | Pass | Figma (live node 2010:15581) has two TEXT properties, `Title#2010:7` and `Description#2010:8`, no variants. React `AvatarBlockProps`: `title`, `description`, `children` (the nested Avatar instance) plus standard `div` attributes. Code Connect `AvatarBlock.figma.ts` maps `getString("Title")`, `getString("Description")` and `children(["Avatar"])`. No extra props. Note: `description` is optional in code (omitted line collapses the grid); Figma always shows it, which is a superset, not a conflict. |
| 3 | States | Pass | The contract lists only `default` (non-interactive component). Default renders in both stories: `eval/scorecards/Avatar-Block/story-avatar-block-light.png`, `story-avatar-block-list-light.png`. No Hover, Focus, Disabled, Loading or Error in Figma or contract. |
| 4 | Visual match | Pass | Computed (Playwright, headless Chromium, story `story-avatar-block`): block row gap avatar–text 12px (`--sds-size-space-300` 0.75rem = Space/300); title–description 2px (`--sds-size-space-050` = Space/050); align start (Figma counterAxisAlign MIN); padding 0; avatar 40×40 (`--sds-size-icon-large` = Icon/Large), radius 9999px (Radius/Full). Title: Inter 16px / 600 / 22.4px (Body Strong, 140%). Description: Inter 16px / 400 / 22.4px (Body Base, 140%). Both colour rgb(117,117,117) = `--sds-color-text-default-secondary` → gray-500 #757575 = Text/Default/Secondary (Figma fill r=g=b=0.4588). Block 138×47 vs Figma 139×46 (sub-pixel text rounding). Side by side: `figma-avatar-block.png` vs `story-avatar-block-light.png`, no visible difference in layout, colour or placement. |
| 5 | Accessibility | Pass | axe-core 4 (injected from `node_modules/axe-core`, `@axe-core/playwright` is not installed) on both stories, light and dark: 0 critical, 0 serious; only moderate `region`, `landmark-one-main`, `page-has-heading-one`, which come from the bare story page, not the component. `figma_scan_code_accessibility` (given by caller): 0 critical, 1 best-practice warning `region`. Keyboard: component is not interactive and has no focusable element; Tab moves straight to `BODY` (nothing trapped, nothing to activate). Text contrast light: 4.61:1 (#757575 on #ffffff) for Title and Description, passes 4.5:1. Name is exposed as visible text; image avatar uses `alt=""` (decorative, name is in Title). |
| 6 | Themes | Pass | Context `colorScheme: "dark"`: Title and Description colour rgba(255,255,255,0.698) = `--sds-color-text-default-secondary` dark → white-500 #ffffffb2; contrast 8.69:1 on #1e1e1e (background-default-default dark). Spacing, size and type identical to light. Screenshots `story-avatar-block-dark.png`, `story-avatar-block-list-dark.png`. Second brand not applicable. |

## To fix in code
- None.

## Design issues (for the designer)
- Light-mode text contrast is close to the limit: Text/Default/Secondary #757575 on white measures 4.61:1. It passes, but the block cannot sit on a tinted background (for example Background/Default/Secondary) without being rechecked. Figma's own audit marks contrast "not measurable" because the component has no fill.

## Not verified
- Figma dark-mode screenshot: the Figma side by side was taken in the light mode only; dark mode was checked through the token values.
- Initials avatars inside the list story belong to the Avatar component and were not re-scored here.

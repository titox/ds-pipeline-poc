# Notification scorecard

Round: not given to reviewer  |  Date: 2026-12-10  |  Verdict: Pass

Measured on the running Storybook (http://localhost:6006, current code) with `playwright-core` headless Chromium and `@axe-core/playwright`. Figma read only, pilot file `28ihPotpwxXSMpDSDmai5v`, set `124:8256` (Message `56:11759`, Alert `124:8257`), through the Desktop Bridge.

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Checks | Pass | `npm run lint` exit 0. Token lint: 0 errors (42 warnings, none in Notification files). Contract check: 0 errors; one Notification warning: `Figma property "Title2" is not mapped` (reason under 2). |
| 2 | Properties | Pass | Variant → `variant` (message/alert); Dismissible → `isDismissible`; Has Icon + Icon (instance swap) → `icon` (ReactNode, Code Connect uses `getInstanceSwap`); Has Button, Title, Body → children (`TextStrong`, `Text`, `Button`), mapped in `src/figma/primitives/Notification.figma.ts`. Title2 is the Figma SLOT that wraps the whole content; in code that is the Notification and its children, reason written in the Code Connect file. Extra prop `onDismiss`: not a Figma property, but it is the press handler of the Dismissible close button (Figma cannot model callbacks); accepted on that reason. Other props are standard `div` attributes. |
| 3 | States | Pass | Contract states: `["default"]` only. Default renders for both variants and all toggles (8 combinations in `variants-light.png`: icon/button/close present or absent as set; heights 128.8 px with button, 80.8 px without). Close button hover and focus captured for reference: `<variant>-hover-close-<scheme>.png`, `<variant>-focus-close-<scheme>.png`. |
| 4 | Visual match | Pass | Computed = token, light: padding 16px (Space/400), gap 12px (Space/300), radius 8px (Radius/200), border inset 1px (Stroke/Border). Message: bg rgb(255,255,255) Background/Default/Default, border rgb(117,117,117) Border/Default/Secondary, title/body rgb(30,30,30) Text/Default/Default, info icon stroke rgb(30,30,30) Icon/Default/Default, close X stroke rgb(44,44,44) Icon/Brand/Default, action button Primary small. Alert: bg rgb(254,233,231) Background/Danger/Tertiary, border rgb(236,34,31) Border/Danger/Tertiary, title/body/icon rgb(144,11,9) …/On Danger Tertiary, close X rgb(144,11,9) Icon/Danger/Default, action button Danger Subtle small text rgb(144,11,9) Text/Danger/Default. Title 600 16px/22.4 Inter (Body Strong), body 400 16px/22.4 (Body Base), title→body 4px (Space/100), text→button 16px (Space/400). Geometry vs Figma: icon 20×20 at (16,16), text column x 48 w 236, close 32×32 at x 260 y 8 (Space/200 from top/right), button y 80.8 vs 80 (line height 22.4 vs Figma's rounded 22; font rendering). Side by side: `figma-set-124-8256.png` vs `message-light.png`, `alert-light.png`, `variants-light.png`: no visible difference. |
| 5 | Accessibility | Pass | axe on `.notification`: 0 violations in all 4 runs (Message/Alert × light/dark). Full page: only moderate `landmark-one-main`, `page-has-heading-one`, `region` (story page has no landmark; not the component). Keyboard: Tab reaches action button then close button, both `:focus-visible` with 2px solid ring rgb(236,34,31) (Border/Focus/Default) (`*-focus-action-*.png`, `*-focus-close-*.png`). Close activates on Enter, Space and click: 3 `dismissed` action events per run. Close has accessible name "Dismiss notification". Contrast light: Message text/icon 16.67:1, close X 13.2:1, border 4.61:1; Alert text/icon/close 8.05:1, border 3.74:1. |
| 6 | Themes | Pass | Dark (`colorScheme: "dark"`), every value equals the dark token: Message bg rgb(30,30,30), text/icon rgb(255,255,255), close X rgb(245,245,245), border rgb(117,117,117); Alert bg rgb(77,11,10), text/icon rgb(254,233,231), close X and button text rgb(253,211,208). Contrast: Message text 16.67:1, close 12.99:1, border 3.62:1; Alert text 13.18:1, close 11.26:1, border 3.52:1. axe 0 violations. Screenshots `message-dark.png`, `alert-dark.png`, `variants-dark.png`. Second brand: not applicable. |

## To fix in code
- None.

## Design issues (for the designer)
- Contract audit flags "Text may wrap": Title and Body text layers have a fixed width (236 px) in Figma (layers 280:16147, 280:16179, 280:16145, 280:16177). Not a code defect; code wraps the same way.
- Focus ring is Border/Focus/Default (red, rgb(236,34,31)), the same colour as the Alert border; it passes 3:1 (3.74:1 light, 3.52:1 dark) but is visually close to the Alert border. System-wide token choice, not Notification-specific.

## Not verified
- Figma dark-mode screenshot: only the light component set was captured; dark was checked against `src/theme.css` dark tokens, not against a Figma render.
- Close button hover look: in Message the hover leaves background transparent and the X stroke at rgb(44,44,44) (the Notification pins `--icon-color`), so no visible change. Hover is an Icon Button state, not in the Notification contract; whether Figma's Icon Button Subtle hover should change the X colour was not checked.
- `figma_audit_code_adherence` not run. Storybook measured on the running dev server, not on `npm run storybook:build` output.
- Older screenshots without a `-light`/`-dark` suffix in `eval/scorecards/Notification/` are from an earlier round and were not produced by this review.

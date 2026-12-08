# Avatar scorecard

Round: 2  |  Date: 2026-12-08  |  Verdict: Pass

Scope: the `Avatar` component only (`src/ui/primitives/Avatar/`). AvatarButton, AvatarBlock and AvatarGroup were not scored. Branch `ship/avatar-family`, uncommitted working tree. Design source: Figma file `28ihPotpwxXSMpDSDmai5v` (pilot copy), component set `9762:1103`, read live through the Desktop Bridge (read only). Storybook: the running dev server at `http://localhost:6016` (not rebuilt), headless Chromium from `node_modules/playwright-core`, axe from `@axe-core/playwright`.

| # | Criterion | Result | Evidence |
|---|---|---|---|
| 1 | Checks | Pass | `npm run lint` exit 0. ESLint clean; `token lint: 154 files, 0 errors, 42 warnings` (none in Avatar files); `contract check: 17 contracts, 0 errors, 11 warnings` (none for Avatar). |
| 2 | Properties | Pass | Figma (live): Initials (TEXT, "F"), Type (Initial/Image, default Image), Size (Large/Small/Medium, default Large), Shape (Circle/Square, default Circle). Code: Initials → `initials`; Size → `size` (default `"large"`, `Avatar.tsx:49`); Shape → `square` (Circle = false); Type → derived (Image = `src` set, Initial = no `src`). `src` and `alt` are standard image attributes. Type is now exclusive: `Avatar.tsx:26` renders the initials only when there is no `src` (measured: the args story with `initials="F"` and `src` renders one `<img>` only). Code Connect `Avatar.figma.ts:27-30` maps all four properties; `src` uses `figma.helpers.react.identifier("placeholder")`, which `renderProp` emits as `src={placeholder}` (checked in `node_modules/@figma/code-connect/dist/react/parser_template_helpers.js`, identifier branch). Written reason: Figma default Type = Image cannot be a code default, because an image needs a `src`; without one the code shows the Initial type. |
| 3 | States | Pass | Contract lists only `default`; Figma has no state variants. Default renders for all 12 variants (`story-variants-light.png`, `story-variants-dark.png`). Avatar is not interactive: Tab from the page leaves focus on `BODY` (measured, light and dark). |
| 4 | Visual match | Pass | Computed styles, all 12 variants (light): width/height 40/32/24px = Icon/Large/Medium/Small (`--sds-size-icon-*` 2.5/2/1.5rem); radius Circle 9999px = Radius/Full; Square 8px at Large and Medium = Radius/200, 4px at Small = Radius/100; Initial background rgb(44,44,44) = Background/Brand/Default #2c2c2c; text rgb(245,245,245) = Text/Brand/On Brand #f5f5f5; Inter 400, 20px/24px (Subheading), 16px/22.4px (Body Base), 14px/19.6px (Body Small), matching Figma (sizes 20/16/14, line height 120%/140%); initial centred (offset ≤ 0.01px). Image: `object-fit: cover`, fills the frame, same radius, clipped. Figma variables read live: values and WEB code syntax of all 8 variables match the CSS variables used. Side by side `figma-avatar-set.png` vs `story-variants-light.png`: no layout, colour or shape difference. Story picture is the repository placeholder, Figma uses a photo (content only). |
| 5 | Accessibility | Pass | Axe (`@axe-core/playwright`) on both stories, light and dark: 0 critical, 0 serious; only moderate page-level best-practice rules from the isolated story (`landmark-one-main`, `page-has-heading-one`, and `region` on the args story with `alt`). Caller's structural scan agrees (0 critical, 1 `region`). Not interactive, so no Tab stop is correct. Contrast initial on background 12.81:1 (light). Name: decorative by default (`alt=""`, initials `aria-hidden="true"`); with `alt="Fiona"` and no `src` the initials render as `<span role="img" aria-label="Fiona">F</span>`; with `src` the `<img alt>` carries the name, and no duplicate name is produced. |
| 6 | Themes | Pass | `colorScheme: "dark"`: same sizes and radii; Initial background rgb(245,245,245) = Brand/100, text rgb(30,30,30) = Brand/900, which matches the SDS Dark mode values of Background/Brand/Default and Text/Brand/On Brand read live in Figma. Contrast 15.29:1. Screenshot `story-variants-dark.png`. Figma dark screenshot not taken (switching the mode would change the file); token comparison done. Second brand not applicable. |

Screenshots and scripts are in the reviewer's scratch folder, not in the repository (only this file may change): `/private/tmp/claude-501/s/339875649079/scratchpad/avatar/review2/` (`figma-avatar-set.png`, `story-variants-light.png`, `story-variants-dark.png`, `story-avatar-light.png`, `story-avatar-dark.png`, `measure.mjs`, `out.json`).

Round 1 items re-checked: Code Connect `src` now emits the identifier; initials and image no longer render together; default size is now `large`.

## To fix in code
- None.

## Design issues (for the designer)
- Figma disagrees with itself, Initials text layer not exactly centred (no auto layout, fixed x/y): Large and Medium sit 0.5px left of centre, Medium 0.5px above, Small 0.5px right and 0.5px above (nodes 9762:1104/1119, 9762:1107/1122, 9762:1110/1125). Code centres exactly. Fix: auto layout or exact centring.
- Figma disagrees with itself, the image layer "Shape" has constraints SCALE/SCALE in Type=Image Large Square (9762:1128) and Medium Square (9762:1130), CENTER/CENTER in the other four Image variants.
- No auto layout in any of the 12 variants (RubyLint AI handoff warning "Auto layout 0 of 6").
- The usage rule "Initials should be single" is guidance only; neither Figma nor code limits the text to one letter.

## Not verified
- Figma side by side in dark mode: no screenshot, because changing the Figma mode would edit the file. The dark token values were compared instead.
- `figma_audit_code_adherence` was not run.

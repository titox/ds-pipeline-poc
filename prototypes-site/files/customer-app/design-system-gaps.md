# Design system gaps found by the app prototype

| | |
|---|---|
| Date | 2026-11-30 |
| Source | Prototype built from the PRD in this folder, using only the design system (`sds`) |
| Proof | `design-system-check.md` in this folder: 0 errors, 46 design system components used |
| Accessibility | `accessibility-check.md` in this folder: 2 colour contrast failures, both from design system tokens; keyboard walk clean |

The prototype covers four tab screens and a live camera view. It was built with one rule: no component, colour, size or style that the design system does not already have. Where the PRD needed something the design system lacks, the prototype either composed it from existing parts or worked around it. This document lists both, as requests for the design system team.

## Summary

| # | Gap | Kind | Effect on the prototype | Suggested action |
|---|---|---|---|---|
| 1 | No Spinner or progress indicator | Missing component | The loader icon of `Button` is reused, and it pulses instead of rotating | Add a Spinner component |
| 2 | No motion tokens | Missing tokens | Five values live in the prototype stylesheet as interim values | Add duration and easing tokens, and teach the token pipeline the two new Figma variable types |
| 3 | `NavigationButton` has no disabled style | Missing state | The inactive "Más" tab looks the same as the active ones | Add a Disabled state in Figma and in code |
| 4 | `Notification` had no close handler | Missing behaviour | Fixed during the prototype (see below) | Review and keep the change |
| 5 | `Card` is tuned for wide screens | Component limits | Tall tiles and an off-centre icon at phone width | Add a compact padding and let the asset follow the alignment |
| 6 | `Button` labels do not wrap | Component limit | Two long actions could not sit side by side on a phone | Decide whether labels may wrap or truncate |
| 7 | No image assets | Missing assets | Grey placeholder for the illustration, product photo, camera and stream | Supply neutral assets |
| 8 | Loader icon is radially symmetric | Asset detail | A rotation of it cannot be seen | Covered by gap 1 |
| 9 | Positive `Tag` fails colour contrast in light mode | Token values | "TODO CORRECTO" and "En directo" are hard to read | Change the token pair or the Tag's use of it |
| 10 | Danger `Button` fails colour contrast in light mode | Token values | The "SOS" label is below the minimum | Change the token pair |

## Detail

### 1. No Spinner or progress indicator

- **PRD need:** a loading state on each camera card (C-3) and a progress indicator during the live view loading sequence (L-2).
- **What exists:** only `Button` has a loading state, which shows `IconLoader` in the icon slot. The icon is static there too.
- **What the prototype does:** shows `IconLoader` with a `role="status"` label, pulsing between full and 25% opacity once per second.
- **Request:** a Spinner component with sizes, an accessible label and a defined motion.

### 2. No motion tokens

- **What exists:** `theme.css` has no duration or easing token. The Storybook welcome pages already use 150 ms, 250 ms and `cubic-bezier(0.22, 1, 0.36, 1)` as local variables.
- **What the prototype does:** declares five interim values in its own stylesheet.

| Interim name | Value | Used for |
|---|---|---|
| `duration-fast` | 150 ms | Press feedback, small state changes |
| `duration-base` | 250 ms | Elements entering or leaving |
| `duration-loop` | 1000 ms | One cycle of the loader |
| `easing-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Everything that enters or settles |
| `easing-linear` | linear | Fades and the loader |

- **Blocker found:** Figma now has timing and easing variable types (Motion beta), but the token pipeline of this repository reads only colour, number and text variables. Adding the tokens means extending the export scripts, the generator, their tests and the Tokens documentation page.
- **Also needed:** a distance for slides. The prototype uses the spacing token `space-600` (24 px); 8 px was too short to be seen.

### 3. `NavigationButton` has no disabled style

- **PRD need:** the "Más" tab is present but inactive (G-4).
- **What the prototype does:** sets the item as disabled. It cannot be pressed, but it looks like the other items.
- **Request:** a Disabled state, following the state standard of the design system.

### 4. `Notification` had no close handler

- **PRD need:** a banner that can be closed (H-9).
- **What existed:** `Notification` drew a close control when `isDismissible` was set, with no way to react to it. The source carried a note saying the handler was still missing.
- **Change made:** an `onDismiss` prop, passed to the close control of both variants. File `src/ui/primitives/Notification/Notification.tsx`, uncommitted at the time of writing.
- **Request:** review the change, add it to the story and to the Figma description.

### 5. `Card` is tuned for wide screens

- **Padding:** the smallest padding is `600` (24 px). On a phone, a two-column grid of cards leaves little room for text.
- **Gap:** the space between the asset and the content is fixed at `600`.
- **Alignment:** `align="center"` centres the content but not the asset, so an icon stays on the left above centred text.
- **Pressable card:** `interactionProps` covers the whole card, so a card that contains its own buttons cannot use it. The prototype uses a header with a small chevron button for those sections.

### 6. `Button` labels do not wrap

- **PRD need:** two mode actions with long labels (H-2).
- **What happened:** side by side, the two buttons were 401 px wide in a 343 px column.
- **What the prototype does:** stacks them with `ButtonGroup align="stack"`.

### 7. No image assets

The design system has one grey placeholder image. The prototype uses it in four places: the alarm status illustration, the promotional card, the camera cards and the live stream. The PRD requires neutral images, never a real home.

## Accessibility

Checked on 2026-12-01 with axe-core (WCAG 2.0, 2.1 and 2.2, levels A and AA) on seven states of the prototype, each in light and dark, at 375 × 812, plus a keyboard walk with Tab. Full output: `accessibility-check.md`.

### 9 and 10. Colour contrast failures that come from the design system

Both appear in light mode only, and both are a component used as designed, with its own tokens. The prototype adds no colour.

| Where | Component | Measured | Minimum | Colours |
|---|---|---|---|---|
| "TODO CORRECTO" (Inicio), "En directo" (live view) | `Tag`, positive scheme, primary variant | 2.77 : 1 | 4.5 : 1 | Text `#ebffee` on `#14ae5c` |
| "SOS" (Inicio) | `ButtonDanger`, primary variant | 3.74 : 1 | 4.5 : 1 | Text `#fee9e7` on `#ec221f` |

- **Request:** fix the token pairs in Figma, so every product gets the fix. The prototype was not changed to hide them.
- **Already known:** the repository's own contrast table (`docs/contrast.md`) lists the same two pairs with the same ratios. The prototype shows where they reach a real screen.
- **Possible workaround, not applied:** the secondary variant of `Tag`. It was not measured.

### Found in the prototype and fixed

- **Scroll area without keyboard access.** On Actividad the scrolling area held no control, so a keyboard user could not scroll it. The area can now take focus. This was a fault of the prototype's shell, not of the design system.

### Clean

- **Keyboard walk:** in all seven states every control was reached with Tab and had a name (70 stops in total). The focus indicator test is a simple one: it confirms an outline or ring style exists, not that it is easy to see.
- **Target size, names, roles and structure:** no failure reported by axe.

### Not decided by the tool

- axe could not judge the contrast of 60 elements, mostly text over images or layered backgrounds. A person has to look at them.
- Not tested: whether the Tab order makes sense, screen reader wording, motion, and touch comfort on a real phone.

## Compositions that could become components

These were built from existing components and tokens. Each one is a candidate for the design system if it appears in more products.

| Composition | Built from | Used for |
|---|---|---|
| Screen title with back control | `IconButton`, `TextHeading` | Cámaras, Actividad, Ayuda, live view |
| Section card that opens a detail | `Card`, `TextStrong`, `IconButton` | Five sections of Inicio |
| Camera card | `Card`, `Image`, `Tag`, four `IconButton` | Cámaras |
| Timeline event | `TextSmall`, `Tag` with an icon, `Card` | Actividad |
| Bottom tab bar | `Navigation`, `NavigationButton`, positioning | All tab screens |
| Fixed areas over scrolling content | Positioning only | Notice, banner, gallery action, date row |

## Choices made without a design, for the designer to confirm

- Icons for the six help topics, the five tabs and the event markers.
- Event markers are `Tag` components coloured by scheme: brand, neutral, warning, danger.
- Card actions sit under the camera image, not on top of it.
- The weather condition is shown as an icon only.
- The prototype follows the light and dark modes of the design system; the screenshots during review were in dark mode.

## Not verified

- Reduced motion: the accessibility check runs with reduced motion on and found no failure, but nobody watched the screens in that mode.
- The second camera ("Comedor") was not played.
- Section order was checked by eye for Inicio, not by script.

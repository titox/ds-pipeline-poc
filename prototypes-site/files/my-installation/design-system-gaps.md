# Design system gaps found by the "My installation" prototype

| | |
|---|---|
| Date | 2026-12-01 |
| Source | Prototype built from the PRD in this folder (`prd.md`), using only the design system (`sds`) |
| Proof | `design-system-check.md` in this folder: 0 errors, 45 design system components used |
| Accessibility | `accessibility-check-375.md` and `accessibility-check-1440.md`: 0 violations, keyboard walk clean at both sizes |

The prototype covers "My installation" and the two-step Pet Mode set-up, on mobile and on desktop. It was built with one rule: no component, colour, size or style that the design system does not already have. Where the PRD needed something the design system lacks, the prototype either composed it from existing parts or worked around it. This document lists both, as requests for the design system team.

## Summary

| # | Gap | Kind | Effect on the prototype | Suggested action |
|---|---|---|---|---|
| 1 | No brand logo | Missing asset | The generic design system mark stands in | Add the brand logo, or a logo slot per brand |
| 2 | No progress or step indicator | Missing component | Progress is the text "Step 1 of 2", wording not in the PRD | Add a Stepper or Progress component |
| 3 | No expandable navigation item | Missing variant | A chevron sits after the label; nothing expands | Add an expandable state to `NavigationButton` |
| 4 | `NavigationButton` has no disabled style | Missing state | Inactive menu and tab items look like active ones | Add a Disabled state (already reported by the customer app prototype) |
| 5 | `TextLink` has no disabled state | Missing state | Inactive links look exactly like working ones | Add a disabled style, or guidance to use a button |
| 6 | No illustrations | Missing assets | Grey placeholder image for the pets illustration | Supply neutral illustrations |
| 7 | No app shell for desktop | Missing composition | Top bar and side menu composed in the prototype | Consider an App shell composition |
| 8 | No content-width token | Missing token | On desktop the flow is held in by the largest spacing token; fields are about 1,100 px wide | Add container or content-width tokens |
| 9 | No motion tokens | Missing tokens | Four interim values in the prototype stylesheet | Add duration and easing tokens (also reported by the customer app prototype) |
| 10 | `MenuButton` cannot be made inactive | Component limit | The installation selector opens a menu with one entry | Pass `isDisabled` and trigger props through to the button |

## Detail

### 1. No brand logo

- **PRD need:** the brand logo in the desktop top bar (G-4).
- **What exists:** `Logo`, a generic mark with the label "Company logo".
- **What the prototype does:** uses `Logo` as it is.
- **Request:** the brand's logo, or a way for each brand of the multi-brand set-up to supply its own.

### 2. No progress or step indicator

- **PRD need:** "a progress indicator that advances with each step" (G-8, P-1, D-1).
- **What exists:** nothing for steps. `Pagination` is for pages of results.
- **What the prototype does:** `TextSmall` with "Step 1 of 2" and "Step 2 of 2". The designer approved this at gate 1; the words are not in the PRD.
- **Request:** a Stepper (or Progress) component with an accessible label and a defined motion.

### 3. No expandable navigation item

- **PRD need:** five side-menu items are expandable (G-5).
- **What the prototype does:** `IconChevronDown` placed after the label inside `NavigationButton`; the items are inactive (PRD section 8), so nothing expands.
- **Request:** an expandable state with its chevron position and open and closed looks.

### 4 and 5. Inactive controls that look active

- **`NavigationButton`:** `isDisabled` blocks the press but the item looks like the others. Seen on the tab bar and on the side menu.
- **`TextLink`:** has no disabled state at all. "Alarm system move" and "Change account owner" are marked `aria-disabled` and do nothing, but look like "Set up now", which works.
- **`IconButton`:** has a disabled look. The inactive edit, chevron, back, help and notification controls use it.
- **Request:** one consistent disabled state across these components.

### 6. No illustrations

The pets illustration (P-3) is the design system's grey placeholder, as the PRD allows (section 9). On desktop it uses the small image height, so the form stays in view.

### 7. No app shell for desktop

The `Header` composition is a marketing header with log-in buttons. The prototype composes its own top bar (logo, installation selector, help, notifications, user) and side menu, with tokens for lines and spacing only.

### 8. No content-width token

- **What exists:** spacing tokens up to `space-4000` (10 rem) and the container width of `Flex container`.
- **What the prototype does:** on desktop the flow content is held in from both sides by `space-4000`. At 1440 px the "Pet name" field is about 1,100 px wide.
- **Request:** tokens for readable content and form widths.

### 9. No motion tokens

| Interim name | Value | Used for |
|---|---|---|
| `duration-fast` | 150 ms | Leaving the flow, "Continue" changing colour |
| `duration-base` | 250 ms | Entering the flow, moving between steps, the Pet Mode row |
| `easing-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Everything that enters |
| `easing-linear` | linear | Fades and colour changes |

Slides use the spacing token `space-600` (24 px). The same values were approved for the customer app prototype.

### 10. `MenuButton` cannot be made inactive

`MenuButton` passes its props to the menu, not to the trigger button. The installation selector therefore opens a menu whose only entry is "Main home". It is harmless, but it is not "inactive".

## Accessibility

Checked on 2026-12-01 with axe-core (WCAG 2.0, 2.1 and 2.2, levels A and AA) on five states, each in light and dark, at 375 × 812 and at 1440 × 900, plus a keyboard walk with Tab.

- **Violations:** none at either size.
- **Keyboard walk:** every control reached with Tab, named, with a focus indicator (32 stops on mobile, 39 on desktop).
- **Not decided by the tool:** the contrast of 18 elements on "My installation", most likely the greyed inactive buttons. A person has to look; if they fail, the disabled style is a design system issue (gaps 4 and 5).
- **Fixed in the check, not in the prototype:** the first run reported 26 keyboard problems. They came from the check script, which read names only from `aria-label` and visible text and looked for the focus ring on the hidden input of checkboxes and switches. The script now reads names and rings the way these components provide them.
- **Not tested:** whether the Tab order makes sense, screen reader wording, touch comfort on a real phone.

## Compositions that could become components

| Composition | Built from | Used for |
|---|---|---|
| Data row: label, value, action | `TextSmall`, `Text`, `IconButton` or `TextLink` | The six installation data items |
| Entry row: title, description, chevron | `TextStrong`, `TextSmall`, `IconButton` | The five "Your role" entries |
| Flow header | `IconButton`, `TextSmallStrong`, `TextHeading`, `TextSmall` | Both Pet Mode steps |
| Fixed action area | `ButtonGroup`, `Button`, positioning | "Continue" on both steps |
| Bottom tab bar | `Navigation`, `NavigationButton` | Mobile (also in the customer app) |
| Desktop app shell | `Logo`, `MenuButton`, `IconButton`, `AvatarBlock`, `Navigation` | Desktop |

## Choices made without a design, for the designer to confirm

- Icons for the five tabs, the twelve side-menu items, edit, the chevrons and the note.
- Inactive buttons use the design system's disabled look; inactive links look active (gap 5).
- No heading above the installation data: the PRD gives none.
- Desktop shows the installation data and "Your role" side by side.
- The illustration's text alternative "Pets at home".
- The switches sit right after the room name, as `SwitchField` lays them out.
- Reopening the flow after set-up keeps the detectors as saved.

## Not verified

- The language: the brief said Español, the PRD says English; the designer chose English at gate 1.
- Reduced motion: measured by script (slides become fades), not watched by a person.
- Tablet layout is out of the PRD's scope: iPad portrait shows the mobile layout and iPad landscape the desktop one, both without sideways scrolling.

---
component: Button
draft: true
figmaNode: "4185:3778"
storybook: sds-primitives-buttons--story-button
source: src/ui/primitives/Button/Button.tsx
summary: Button triggers an action or submits a form.
updated: 2026-11-29
---

<!--
Neutral source for the Button documentation page. Every destination
(Supernova, Docusaurus) is produced from this file.
Sources: the Figma description, properties, variants and bound variables of node 4185:3778,
Button.tsx, button.css, Button.figma.ts, the contract in docs/components/ and eval/scorecards/Button.md.
-->

## Images

Alternative text for the illustrations. They are frames on the Figma page "Docs / Button".

| Node | Alt |
|---|---|
| 3126:12407 | An Edit profile form with Name and Email fields, a Neutral Cancel button and a Primary Save changes button |
| 3126:12427 | The same Edit profile form with Cancel and Save changes both as Primary buttons |
| 3126:12447 | An Edit profile form whose Primary button is in the Loading state, with a spinner and the label Saving |
| 3126:12461 | A Small Primary button labelled Pay now as the only action in a card, inside a dashed outline that marks a 44px target height |

## Tab: Usage

### Status

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | 30 variants in Figma. Audit score: 94% (RubyLint, 24 November 2026). |
| React | Ready | Matches all 30 Figma variants in light and dark. |
| Review | Passed | All six criteria pass, 24 November 2026, round 3. |
| Code Connect | Pending | The mapping is written. Whether it is published is not recorded. |
| Screen reader | Not tested | See Code and accessibility. |

### What it is

Button is the standard way to trigger an action. It has three levels of emphasis, two sizes and five states. It holds a text label and can show one icon before the label and one after it.

Primary carries the brand fill for the main action. Neutral uses a grey surface with a visible border. Subtle is the lowest-emphasis option, for secondary or inline actions.

### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Button | Figma component set | Node 4185:3778 in the Figma file |
| Storybook | Button | Storybook | Story `sds-primitives-buttons--story-button` |
| Code | Button.tsx | Source code | `src/ui/primitives/Button/Button.tsx` |

### When to use it

Use it for

- Triggering an action.
- Submitting a form.

Not for this

- Going to another page. Use a link.
- Destructive actions. Use Button Danger.
- An action where an icon alone carries the meaning. Use Icon Button.

### Button or link

| | Button | Link |
|---|---|---|
| Purpose | Does something | Goes somewhere |
| Keyboard | Enter and Space | Enter |

### Do and don't

<!-- block: do-dont -->
<!-- Sources: pair 1 from USAGE in the Figma description; pair 2 from the State=Loading variant and isLoading in Button.tsx, and the target size finding in eval/scorecards/Button.md. -->
| Do | Don't | Figma frame |
|---|---|---|
| Use one Primary button for the main action in a view. | Place two Primary buttons side by side. | 3126:12407, 3126:12427 |
| Use Loading while an action is in progress. | Use Small as the only action on a touch screen. | 3126:12447, 3126:12461 |

### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target | Preview |
|---|---|---|---|---|
| Storybook | Button Danger | For destructive actions, such as delete. | Story `sds-primitives-buttons--story-button-danger` | |
| Storybook | Icon Button | For an action shown by an icon alone. | Story `sds-primitives-buttons--story-icon-button` | |
| Storybook | Button Group | To lay out two or more buttons together. | Story `sds-primitives-buttons--story-button-group` | |

### Need help?

<!-- block: callout -->
Not sure which variant or size to use? Ask the design system team.

<!-- block: contact -->
Contact the design system team, Microsoft Teams channel, placeholder link

## Tab: Design

### Anatomy

<!-- block: image -->
A Primary Button with four numbered markers: 1 container, 2 start icon, 3 label, 4 end icon. Figma frame 3145:12896

1. **Container:** carries the fill, the border and the padding.
2. **Start icon (optional):** shown before the label. The spinner takes this place while loading.
3. **Label:** the text of the button.
4. **End icon (optional):** shown after the label. Hidden while loading.

Add an icon to add meaning, not decoration.

### Variants

| Variant | Look | Use it for |
|---|---|---|
| Primary | Brand fill | The single most important action in a view. |
| Neutral | Grey surface with a visible border | Supporting actions beside the primary one. |
| Subtle | No fill, no border | A quiet action inside dense content. |

### Sizes

| Size | Height | Padding | Text and icon |
|---|---|---|---|
| Medium (default) | 40px | 12px (`Space/300`) | 16px |
| Small | 32px | 8px (`Space/200`) | 16px |

Small is 32px high. That meets the 24px minimum target size but is below the recommended 44px. Avoid Small as the main action on touch screens.

### States

| State | What changes |
|---|---|
| Default | Resting look. |
| Hover | Primary and Neutral get a darker fill. Subtle gains a 1px border and darker text. |
| Focus | A 2px ring on the edge of the button. It shows for keyboard users only. |
| Disabled | Grey fill, border, text and icon. The button cannot be pressed or focused. |
| Loading | A spinner shows before the label. The end icon is hidden. Presses are blocked. |

There is no Pressed state.

In Figma the Loading variants do not say whether the end icon hides. The code hides it.

### Tokens

<!-- block: tabs-in-page -->

#### Colour

| Part | Primary | Neutral | Subtle |
|---|---|---|---|
| Fill | `Background/Brand/Default` | `Background/Neutral/Tertiary` | none |
| Fill on hover | `Background/Brand/Hover` | `Background/Neutral/Tertiary Hover` | none |
| Border | `Border/Brand/Default` | `Border/Neutral/Secondary` | none, `Border/Default/Default` on hover |
| Label | `Text/Brand/On Brand` | `Text/Default/Default` | `Text/Neutral/Default`, `Text/Default/Default` on hover |
| Icon | `Icon/Brand/On Brand` | `Icon/Default/Default` | `Icon/Default/Default` |

#### All variants

| Part | Token |
|---|---|
| Disabled fill | `Background/Disabled/Default` |
| Disabled border | `Border/Disabled/default` |
| Disabled label and icon | `Text/Disabled/On Disabled`, `Icon/Disabled/On Disabled` |
| Focus ring | `Border/Focus/Default`, `Stroke/Focus Ring` (2px) |
| Border width | `Stroke/Border` (1px) |
| Corner radius | `Radius/200` (8px) |
| Gap between icon and label | `Space/200` (8px) |
| Label | `Single Line/Body Base` (Inter, 16px, regular) |

The component uses 26 tokens and no hard-coded values. Each token has a light and a dark value, so the button follows the theme with no extra work.

## Tab: Code and accessibility

### Import

<!-- block: code -->
```tsx
import { Button } from "primitives";
```

### Example

<!-- block: code -->
```tsx
import { IconArrowLeft } from "icons";

<Button variant="primary" size="medium" onPress={save}>
  <IconArrowLeft />
  Save changes
</Button>
```

<!-- block: storybook -->
sds-primitives-buttons--story-button

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `"primary"`, `"neutral"`, `"subtle"` | `"primary"` | Level of emphasis. |
| `size` | `"medium"`, `"small"` | `"medium"` | Height and padding. |
| `isDisabled` | boolean | `false` | Blocks presses and removes the button from the Tab order. |
| `isLoading` | boolean | `false` | Shows a spinner before the label and blocks presses. |
| `type` | `"button"`, `"submit"`, `"reset"` | `"button"` | Standard HTML button type. |
| `onPress` | function | | Called on click, Enter or Space. |
| `children` | node | | The label. Icons are passed here too, before or after the text. |
| `href` | string | | Renders the button as a link. See the note below. |

Button also accepts the press, focus and ARIA props of react-aria-components.

### From Figma to code

| Figma property | Code |
|---|---|
| Variant | `variant` |
| Size | `size` |
| Label | `children` |
| Has Icon Start, Icon Start | An icon element before the label |
| Has Icon End, Icon End | An icon element after the label |
| State = Disabled | `isDisabled` |
| State = Loading | `isLoading` |
| State = Hover, Focus | Handled by the browser. No prop. |

### Notes

- Icons are children, not props. Leave the icon out to hide it.
- A loading submit button does not submit the form.
- `href` works, but the design guidance is to use a link for navigation. Whether Button keeps `href` is an open decision.

### Accessibility

The component handles

- It is built on React Aria Components. It renders a real `<button>`, so the role and keyboard behaviour are native.
- Enter and Space activate it.
- The focus ring shows for keyboard users only.
- Disabled sets the `disabled` attribute. The button leaves the Tab order.
- Loading keeps the button focusable, sets `aria-disabled="true"` and blocks presses.

You must do

- Do not rely on an icon alone to carry the meaning.
- When you use Loading, tell screen reader users that work is in progress. The component does not do this yet.

### Accessibility test results

Tested on 24 November 2026, in light and dark.

| Check | Result |
|---|---|
| Automated scan (axe-core 4.14) | 0 serious or critical issues |
| Keyboard | Pass. Tab order, Enter, Space, Disabled and Loading behave as described. |
| Label contrast | 10.49:1 or higher in every variant, at rest and on hover |
| Focus ring contrast | 3.0:1 or higher against every surface |
| Target size | Medium 40px, Small 32px. Both above the 24px minimum, both below the recommended 44px. |
| Screen reader | Not tested |
| Forced colours mode | Not tested |

### Known accessibility issues

- Loading is not announced to screen readers, and the spinner does not move.
- Disabled text has a contrast of 1.49:1 in light mode. Disabled controls are exempt from the contrast rule, but the label is hard to read.
- The hover border of Subtle is faint (1.4:1 in light).
- The focus ring is red, the same colour as errors.
- A Button with `href` renders a link. Enter activates it, Space does not.

### Changelog

<!-- block: changelog -->
| Date | Version | Notes |
|---|---|---|
| 29 November 2026 | Unreleased | Documentation page moved to the current template, with the do and don't and anatomy illustrations. |
| 25 November 2026 | Unreleased | Documentation page written: usage, design, code and accessibility. |
| 24 November 2026 | Unreleased | Loading hides the end icon. A Button used as a link can no longer be activated while loading. |
| 24 November 2026 | Unreleased | Subtle uses `Text/Neutral/Default` for its label in both sizes. |
| 24 November 2026 | Unreleased | Neutral, Disabled and Focus aligned with the Figma tokens. Small uses 16px text and icons. |

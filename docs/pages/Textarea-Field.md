---
component: Textarea Field
figmaNode: "9762:3088"
storybook: sds-primitives-inputs--story-textarea-field
source: src/ui/primitives/Textarea/Textarea.tsx
summary: Textarea Field lets people type text that runs over several lines.
updated: 2026-12-10
---

<!--
Neutral source for the Textarea Field documentation page. Every destination is produced
from this file.
Sources: the Figma description, properties and variants of node 9762:3088, Textarea.tsx,
textarea.css, fieldset.css, TextareaField.figma.ts, the contract in docs/components/ and
eval/scorecards/Textarea-Field.md (round 3, 10 December 2026).
-->

## Images

Alternative text for the illustrations. They are frames on the Figma page "Docs / Textarea Field".

| Node | Alt |
|---|---|
| 3283:1260 | One Textarea Field: Has Label on, Label Message, Value The side gate is locked after 6 pm. |
| 3283:1270 | One Textarea Field: Has Label off, Value The side gate is locked after 6 pm. |
| 3283:1280 | One Textarea Field: Has Label on, Label Message, Value Type Placeholder, Value For example, ring twice |
| 3283:1296 | One Textarea Field: Has Label off, Value Type Placeholder, Value Message |
| 3283:1312 | One Textarea Field: Has Label on, Label Message, Has Description on, Description Keep it under 200 characters., Value Type Placeholder, Value For example, ring twice |
| 3283:1328 | One Textarea Field: Has Label on, Label Message, Has Description off, Value Type Placeholder, Value Keep it under 200 characters. |
| 3283:1344 | One Textarea Field: State Error, Has Label on, Label Message, Has Error on, Error Message is too long. Use 200 characters or fewer., Value The side gate is locked after 6 pm. |
| 3283:1360 | One Textarea Field: State Error, Has Label on, Label Message, Has Error on, Error Invalid, Value The side gate is locked after 6 pm. |

## Tab: Usage

### Status

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | 10 variants in Figma. Readiness audit: 97%. |
| React | Ready | Matches the 10 Figma variants in light and dark. |
| Review | Passed | Six of six criteria pass, 10 December 2026 (round 3). |
| Code Connect | Pending | Mapping ready in the repository. Not published yet: no Figma token in the checkout used for this run. |
| Screen reader | Not tested | See Code and accessibility. |

### What it is

Textarea Field lets people type text that runs over several lines. It has an optional label, description and hint, five states (Default, Hover, Focus, Error, Disabled) and shows either a value or a placeholder.

It is a form field for longer text, such as a message or a note. The text box has a drag handle, so the box can be made taller.

### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Textarea Field | Figma component set | Node 9762:3088 in the Figma file |
| Storybook | Textarea Field | Storybook | Story `sds-primitives-inputs--story-textarea-field` |
| Code | Textarea.tsx | Source code | `src/ui/primitives/Textarea/Textarea.tsx` |

### When to use it

Use it for

- Longer text that runs over several lines, such as a message or a note.

Not for this

- One line of free text. Use Input Field.

### Do and don't

<!-- block: do-dont -->
<!-- Sources: the designer's pairs in the RubyLint export. Pair 1: "Always give the field a label, so people know what to write". Pair 2: "Use the placeholder for an example of the text, never in place of the label". Pair 3: "Use the description for extra help that people need before they start typing". Pair 4: "In the Error state, write a hint that says what went wrong and how to fix it". -->
| Do | Don't | Figma frame |
|---|---|---|
| Give the field a label that says what to write | Leave the field without a label | 3283:1260, 3283:1270 |
| Use the placeholder for an example, with a label above | Put the label in the placeholder | 3283:1280, 3283:1296 |
| Put help people need before typing in the description | Hide that help in the placeholder, where it disappears on typing | 3283:1312, 3283:1328 |
| Say what went wrong and how to fix it | Give a hint that does not say how to fix it | 3283:1344, 3283:1360 |

### Need help?

<!-- block: callout -->
Not sure which field to use? Ask the design system team.

<!-- block: contact -->
Contact the design system team, Microsoft Teams channel, placeholder link

## Tab: Design

### Anatomy

<!-- block: image -->
A Textarea Field with four numbered markers: 1 label, 2 description, 3 textarea, 4 hint. Figma frame 3283:1376

1. **Label (optional):** Says what to write in the field.
2. **Description (optional):** Optional help shown before people start typing.
3. **Textarea:** The text box people type in.
4. **Hint (optional):** Optional text below the box; in the Error state it says what went wrong.

### Variants

| Value Type | What it shows |
|---|---|
| Default | A typed value, in the default text colour. |
| Placeholder | A placeholder, in the secondary text colour. |

| Is Resizable | What it shows |
|---|---|
| true (default) | The drag handle, so the box can be made taller. |
| false | No drag handle. |

### Size

Textarea Field has one size.

| Part | Value |
|---|---|
| Text box minimum height | 80px |
| Padding | 12px above and below (`Space/300`), 16px left and right (`Space/400`) |
| Gap between label, description, text box and hint | 8px (`Space/200`) |
| Text | 16px, line height 140% |

### States

| State | What changes |
|---|---|
| Default | Resting look. |
| Hover | The border changes to `Border/Default/Tertiary`, which stands out more than Default (darker in light, lighter in dark). |
| Focus | A 2px border in `Border/Focus/Default`. It takes priority over Hover and Error. |
| Error | The border changes to `Border/Danger/Default` and the hint is shown in `Text/Danger/Default`. |
| Disabled | Disabled background, text and border colours, and no drag handle. It does not react to Hover or Focus. |

There is no Pressed state.

### Tokens

<!-- block: tabs-in-page -->

#### Colour

| Part | Default | Hover | Focus | Error | Disabled |
|---|---|---|---|---|---|
| Fill | `Background/Default/Default` | same | same | same | `Background/Disabled/Default` |
| Border | `Border/Default/Secondary` | `Border/Default/Tertiary` | `Border/Focus/Default` | `Border/Danger/Default` | `Border/Disabled/Default` |
| Value | `Text/Default/Default` | same | same | same | `Text/Disabled/Default` |
| Placeholder | `Text/Default/Secondary` | same | same | same | `Text/Disabled/Default` |
| Label | `Text/Default/Default` | same | same | same | `Text/Disabled/Default` |
| Description | `Text/Default/Secondary` | same | same | same | same |
| Drag handle | `Icon/Default/Secondary` | same | same | same | hidden |

#### All states

| Part | Token |
|---|---|
| Hint (Error) | `Text/Danger/Default` |
| Border width | `Stroke/Border` (1px) |
| Focus border width | `Stroke/Focus Ring` (2px) |
| Corner radius | `Radius/200` (8px) |
| All text | `Body Base` (16px, regular, line height 140%) |

## Tab: Code and accessibility

### Import

<!-- block: code -->
```tsx
import { TextareaField } from "primitives";
```

### Example

<!-- block: code -->
```tsx
<TextareaField
  label="Message"
  description="Keep it under 200 characters."
  placeholder="For example, ring twice"
/>
```

<!-- block: storybook -->
sds-primitives-inputs--story-textarea-field

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | string | | Text of the label. Leave it out to hide the label. |
| `description` | string | | Help text between the label and the text box. Leave it out to hide it. |
| `placeholder` | string | | Shown while the field is empty. |
| `errorMessage` | string or function | | The hint, shown under the text box while the field is invalid. |
| `isResizable` | boolean | `true` | Shows the drag handle, so the box can be made taller. |
| `isInvalid` | boolean | `false` | Shows the danger border and the hint. |
| `isDisabled` | boolean | `false` | Blocks typing and focus. |
| `isRequired` | boolean | `false` | Marks the field as required. |
| `value`, `defaultValue` | string | | The text, controlled or uncontrolled. |
| `onChange` | function | | Called with the new text. |

TextareaField also accepts the other props of the react-aria-components TextField.

### From Figma to code

| Figma property | Code |
|---|---|
| Has Label = true | `<TextareaField label="…">` |
| Has Label = false | `<TextareaField aria-label="…">`, so the field still has a name |
| Label | `label` |
| Has Description, Description | `description` |
| Value, Value Type = Default | `defaultValue` |
| Value, Value Type = Placeholder | `placeholder` |
| State = Error | `isInvalid` |
| Has Error, Error | `errorMessage` |
| Is Resizable = false | `isResizable={false}` |
| State = Disabled | `isDisabled` |
| State = Hover, Focus | Handled by the browser. No prop. |

### Notes

- Label, description and hint are shown by passing their text. Leave the prop out to hide the part.
- The hint only appears while the field is invalid, as in Figma, where Has Error works in the Error state.
- The drag handle is the browser's own resize grip. Its look comes from the browser, so it differs a little from the Figma icon.
- TextareaField is built from Label, Description, Textarea and FieldError. Reuse them; do not create new ones.

### Accessibility

The component handles

- It is built on a native textarea element with React Aria Components, which link the label, the description and the hint to it.
- The field is marked invalid (`aria-invalid`) in the Error state.
- Disabled sets the `disabled` attribute, and the field is skipped by Tab.

You must do

- Keep a visible label. A placeholder alone is not a label.
- In the Error state, write a hint that says what went wrong and how to fix it.

### Accessibility test results

Tested on 10 December 2026, in light and dark.

| Check | Result |
|---|---|
| Automated scan (axe-core, WCAG 2.2 AA) | 0 issues |
| Keyboard | Pass. Tab reaches the text box, typing and Enter work, a disabled field is skipped and cannot be edited. |
| Name and description | The label names the text box. The description and the hint are linked to it. Without a label, `aria-label` names it. |
| Value and label contrast | 16.67:1 in light and in dark |
| Placeholder and description contrast | 4.61:1 in light, 8.69:1 in dark |
| Hint contrast (Error) | 9.38:1 in light, 12.23:1 in dark |
| Border contrast | 4.61:1 in light, 3.62:1 in dark |
| Focus border contrast | 4.36:1 in light, 3.82:1 in dark |
| Screen reader | Not tested |

### Known accessibility issues

- The focus border has a contrast of only 1.06:1 against the default border it replaces. It passes against the page (4.36:1 in light, 3.82:1 in dark), which is what WCAG AA asks. TBD

### Changelog

<!-- block: changelog -->
| Date | Version | Notes |
|---|---|---|
| 10 December 2026 | Unreleased | Documentation page written: usage, design, code and accessibility. |
| 10 December 2026 | Unreleased | Figma: the default border, placeholder and drag handle use darker tokens that pass contrast; Hover changes the border to `Border/Default/Tertiary`; Focus uses `Border/Focus/Default` only; the hint shows in the Error state; the drag handle is hidden when disabled; new property Is Resizable. |
| 10 December 2026 | Unreleased | Code: Hover state and a 2px focus border added; the description sits above the text box, as in Figma; minimum height 80px; `isResizable` reaches the text box; a transparent outline keeps the border in forced colours mode. |
| 10 December 2026 | Unreleased | Code Connect mapping updated: Has Error maps to `errorMessage`, Is Resizable to `isResizable`, and a field without a label keeps `TextareaField` with `aria-label`. Not published yet. |

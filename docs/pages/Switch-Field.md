---
component: Switch Field
figmaNode: "9762:1902"
storybook: sds-primitives-inputs--story-switch-field
source: src/ui/primitives/Switch/Switch.tsx
summary: Switch Field turns a single setting on or off, and the change applies straight away.
updated: 2026-11-29
---

<!--
Neutral source for the Switch Field documentation page. Every destination
(Supernova, Docusaurus) is produced from this file.
Sources: the Figma description and variants of node 9762:1902, Switch.tsx, switch.css,
SwitchField.figma.ts, the contract in docs/components/ and eval/scorecards/Switch-Field.md.
-->

## Images

Alternative text for the illustrations. They are frames on the Figma page "Docs / Switch Field".

| Node | Alt |
|---|---|
| 3219:724 | Two switches for Email notifications, switched on, and Show my profile to others, switched off |
| 3219:743 | A form with two switches, I accept the terms and Send me the newsletter, above a Create account button |
| 3219:762 | Three switches for Email updates, Text message updates and Updates by post, with the first and the third switched on |
| 3219:787 | Three switches for Standard delivery, Express delivery and Collect in store, with only Standard delivery switched on |
| 3219:817 | Two switches for Dark mode and Sound effects, without descriptions |
| 3219:836 | Two switches for Dark mode and Sound effects, each with a description that repeats its label |

## Tab: Usage

### Status

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | 8 variants in Figma. Audit score: 97% (RubyLint 3, 29 November 2026). |
| React | Ready | Matches the 8 Figma variants in light and dark. |
| Review | Passed | All six criteria pass, 29 November 2026, round 2. |
| Code Connect | Ready | Published on 29 November 2026. |
| Screen reader | Not tested | See Code and accessibility. |

### What it is

Switch Field is a labelled on/off switch with an optional description line. It has four states and two value types: unchecked and checked.

It lets a person turn a single setting on or off. The switch sits in a row with its label, and a description can sit below to explain what the setting does. The change is immediate, with no submit step.

### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Switch Field | Figma component set | Node 9762:1902 in the Figma file |
| Storybook | Switch Field | Storybook | Story `sds-primitives-inputs--story-switch-field` |
| Code | Switch.tsx | Source code | `src/ui/primitives/Switch/Switch.tsx` |

### When to use it

Use it for

- Settings that apply straight away, such as notifications or visibility.

Not for this

- A choice that is part of a form that gets submitted. Use Checkbox Field.
- Picking several options from a list. Use Checkbox Field.
- Mutually exclusive choices. Use Radio Field.

### Do and don't

<!-- block: do-dont -->
<!-- Sources: Usage in docs/components/Switch-Field.md (RubyLint 3 export) and USAGE in the Figma description. -->
| Do | Don't | Figma frame |
|---|---|---|
| Use it for settings that apply straight away, such as notifications or visibility. | Use it for a choice that is sent with a form. Use Checkbox Field. | 3219:724, 3219:743 |
| Use one switch for each setting that is on or off on its own. | Use it for mutually exclusive choices. Use Radio Field. | 3219:762, 3219:787 |
| Turn the description off when the label is self-explanatory. | Keep a description that adds nothing to the label. | 3219:817, 3219:836 |

### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target | Preview |
|---|---|---|---|---|
| Figma preview | Switch Group | Stacks several Switch Fields. | Story `sds-primitives-inputs--story-switch-group` | Node 3228:14240 |
| Figma preview | Checkbox Field | For a choice that is sent with a form, or several options from a list. | Story `sds-primitives-inputs--story-checkbox-field` | Node 3228:14260 |
| Figma preview | Radio Field | For mutually exclusive choices. | Story `sds-primitives-inputs--story-radio-field` | Node 3228:14273 |

### Need help?

<!-- block: callout -->
Not sure which control to use? Ask the design system team.

<!-- block: contact -->
Contact the design system team, Microsoft Teams channel, placeholder link

## Tab: Design

### Anatomy

<!-- block: image -->
A Switch Field with four numbered markers: 1 label, 2 track, 3 knob, 4 description. Figma frame 3219:855

1. **Label (optional):** the text that names the setting.
2. **Track:** the pill. Its fill and border show whether the switch is on or off.
3. **Knob:** the circle. It sits on the right when the switch is on and on the left when it is off.
4. **Description (optional):** supporting text under the label.

### Variants

| Value Type | What it shows |
|---|---|
| Unchecked | A track with the page fill and a border, with the knob on the left. |
| Checked | A track with the brand fill, with the knob on the right. This is the default in Figma. |

### Size

Switch Field has one size.

| Part | Value |
|---|---|
| Track | 40px by 24px |
| Knob | 18px by 18px, 3px from the edge of the track |
| Gap between label and track | 12px (`Space/300`) |
| Gap between label and description | None |
| Text | 16px |

The label fills the row and the track sits at its end. The description spans the whole width, under the label and the track.

### States

| State | What changes |
|---|---|
| Default | Resting look. |
| Hover | The track fill changes: `Background/Default/Default Hover` when unchecked, `Background/Brand/Hover` when checked. |
| Focus | The border becomes a 2px ring in `Border/Focus/Default`, inside the track. It shows on keyboard focus. |
| Disabled | Disabled fill, border and knob colours on the track. The label and the description use the disabled text colour. |

There is no Pressed state and no Error state.

### Tokens

<!-- block: tabs-in-page -->

#### Colour

| Part | Default | Hover | Focus | Disabled |
|---|---|---|---|---|
| Track fill, unchecked | `Background/Default/Default` | `Background/Default/Default Hover` | same | `Background/Disabled/Default` |
| Track fill, checked | `Background/Brand/Default` | `Background/Brand/Hover` | same | `Background/Disabled/Default` |
| Track border, unchecked | `Border/Brand/Tertiary` | same | `Border/Focus/Default` | `Border/Disabled/default` |
| Track border, checked | `Border/Brand/Default` | same | `Border/Focus/Default` | `Border/Disabled/default` |
| Knob, unchecked | `Icon/Brand/Tertiary` | same | same | `Icon/Disabled/Default` |
| Knob, checked | `Icon/Brand/On Brand` | same | same | `Icon/Disabled/Default` |
| Label | `Text/Default/Default` | same | same | `Text/Disabled/Default` |
| Description | `Text/Default/Secondary` | same | same | `Text/Disabled/Default` |

#### All states

| Part | Token |
|---|---|
| Border width | `Stroke/Border` (1px) |
| Focus ring width | `Stroke/Focus Ring` (2px) |
| Corner radius | `Radius/Full` |
| Gap between label and track | `Space/300` (12px) |
| Label and description text | `Body Base` (16px, regular, line height 140%) |

## Tab: Code and accessibility

### Import

<!-- block: code -->
```tsx
import { SwitchField } from "primitives";
```

### Example

<!-- block: code -->
```tsx
<SwitchField label="Label" description="Description" defaultSelected />
```

<!-- block: storybook -->
sds-primitives-inputs--story-switch-field

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `label` | string | | Text of the label. Leave it out to hide it, and pass `aria-label`. |
| `description` | string | | Supporting text under the label. Leave it out to hide it. |
| `isSelected` | boolean | | Whether the switch is on, when you control it. Use with `onChange`. |
| `defaultSelected` | boolean | `false` | Whether the switch starts on, when you do not control it. |
| `isDisabled` | boolean | `false` | Blocks clicks and focus. |
| `onChange` | function | | Called with the new value when the switch is toggled. |
| `children` | text | | Used as the label when `label` is not set. |

SwitchField also accepts the other props of the react-aria-components Switch, such as `name`, `value`, `isReadOnly` and `aria-label`.

### From Figma to code

| Figma property | Code |
|---|---|
| Has Label, Label | `label`. When Has Label is off, the label text goes to `aria-label`. |
| Has Description, Description | `description` |
| Value Type = Checked | `defaultSelected` |
| State = Disabled | `isDisabled` |
| State = Hover, Focus | Handled by the browser. No prop. |

### Notes

- The label and the description are shown by passing their text. Leave the prop out to hide the part.
- A switch without a visible label needs an `aria-label`.
- Switch Group stacks several Switch Fields with a 12px gap.

### Accessibility

The component handles

- It is built on React Aria Components. It renders an input of type checkbox with the switch role inside a real label, so the whole field is clickable.
- The label names the switch. The description is linked to it with `aria-describedby`.
- Tab reaches the switch. Space and Enter toggle it.
- Disabled sets the `disabled` attribute, so clicks and focus are blocked.
- The knob is hidden from assistive technology.
- The focus ring shows on keyboard focus only, not after a mouse click.

You must do

- Give every switch a label, visible or with `aria-label`.

### Accessibility test results

Tested on 29 November 2026, in light and dark.

| Check | Result |
|---|---|
| Automated scan (axe-core) | 0 serious or critical issues |
| Keyboard | Pass. Tab reaches the switch, Space and Enter toggle it, a disabled switch is skipped and cannot be toggled. |
| Name and description | The label names the switch, or `aria-label` when there is no visible label. The description is linked to it. |
| Label contrast | 16.67:1 in light and in dark |
| Description contrast | 4.61:1 in light, 8.69:1 in dark |
| Unchecked border and knob contrast | 4.61:1 in light, 7.95:1 in dark |
| Checked track contrast against the page | 13.97:1 in light, 15.29:1 in dark |
| Knob contrast on the checked track | 12.81:1 in light, 15.29:1 in dark |
| Focus ring contrast | 4.36:1 in light, 3.82:1 in dark against the page |
| Screen reader | Not tested |

### Known accessibility issues

- Hover is a faint change: the track fill differs from Default by 1.09:1 (unchecked) and 1.19:1 (checked) in light, and 1.29:1 (checked) in dark.
- The focus ring on the checked track is 3.2:1 against the track fill in light and 4.0:1 in dark.
- Disabled is exempt from the contrast minimum. In light the text is 2.1:1 and the knob on the track 1.49:1; in dark 3.62:1 and 2.54:1.

### Changelog

<!-- block: changelog -->
| Date | Version | Notes |
|---|---|---|
| 29 November 2026 | Unreleased | Documentation page written: usage, design, code and accessibility. |
| 29 November 2026 | Unreleased | Illustrations added: six do and don't frames and an anatomy frame on the Figma page "Docs / Switch Field". |
| 29 November 2026 | Unreleased | Figma: Hover has a look of its own, the track fill changes. The Hover and Focus variants are connected to the Label, Description, Has Label and Has Description properties. The description says how Hover looks. |
| 29 November 2026 | Unreleased | Aligned with Figma: unchecked fill, border and knob colours; the checked border uses `Border/Brand/Default`; 18px knob; the focus ring replaces the border inside the track; new Hover look; no gap between label and description; the description spans the whole width. |
| 29 November 2026 | Unreleased | Accessibility: the switch has one label instead of a label inside a label, and the description is linked to it with `aria-describedby`. |
| 29 November 2026 | Unreleased | The `errorMessage` and `placeholder` props were removed: Figma does not have them and they rendered nothing. |
| 29 November 2026 | Unreleased | New story "Switch States" with the eight Figma variants. Audited with RubyLint 3 (audit score 97%). |

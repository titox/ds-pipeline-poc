---
component: Tag
figmaNode: "56:8830"
storybook: sds-primitives-tags--story-tag
source: src/ui/primitives/Tag/Tag.tsx
summary: Tag is a small label that names a category, keyword or status.
updated: 2026-12-10
---

<!--
Neutral source for the Tag documentation page. Every destination is produced from this file.
Sources: the Figma description, properties and variants of node 56:8830, Tag.tsx, tag.css,
Tag.figma.ts, the contract in docs/components/ and eval/scorecards/Tag.md (round 1,
10 December 2026).
-->

## Images

Alternative text for the illustrations. They are frames on the Figma page "Docs / Tag".

| Node | Alt |
|---|---|
| 3285:14712 | A Brand tag with the label Design |
| 3285:14719 | A Brand tag with a long label that reads like a sentence |
| 3285:14726 | A Positive tag with the label Approved |
| 3285:14736 | A Danger tag with the label Approved |
| 3285:14746 | Three Primary tags in a row: Design, Code, Docs |
| 3285:14762 | A row of tags mixing Primary and Secondary: Design, Code, Docs |

## Tab: Usage

### Status

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | 20 variants in Figma. Readiness audit: 98%. |
| React | Ready | Matches the 20 Figma variants in light and dark. |
| Review | Passed | Six of six criteria pass, 10 December 2026 (round 1). |
| Code Connect | Pending | Mapping ready in the repository. Not published yet: the designer chose to publish later. |
| Screen reader | Not tested | See Code and accessibility. |

### What it is

Tag is a small label that names a category, keyword or status. It comes in five Schemes (Brand, Neutral, Positive, Danger, Warning), two Variants (Primary and Secondary) and can show a remove icon.

It shows a short label, such as a keyword, a filter that is on or a status, inside a coloured container. When Removable is on, a remove icon sits after the label and lets the person take the tag away.

### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Tag | Figma component set | Node 56:8830 in the Figma file |
| Storybook | Tag | Storybook | Story `sds-primitives-tags--story-tag` |
| Code | Tag.tsx | Source code | `src/ui/primitives/Tag/Tag.tsx` |

### When to use it

Use it for

- A short label of one or two words: a keyword, a filter that is on or a status.
- A status with a meaning: Positive for a good result, Danger for a problem, Warning for something that needs attention.
- A plain category: Brand or Neutral.

Not for this

- A remove icon on a tag people cannot remove. Set Removable to false.
- An action people click. The tag itself does nothing when clicked; only the remove icon is a control.

### Do and don't

<!-- block: do-dont -->
<!-- Sources: the designer's pairs in the RubyLint export. Pair 1: "Keep the label short, one or two words". Pair 2: "Choose the Scheme from the meaning of the label: Positive for a good result, Danger for a problem, Warning for something that needs attention, Brand or Neutral for plain categories". Pair 3: "Use the same Variant for every tag in a group". -->
| Do | Don't | Figma frame |
|---|---|---|
| Use a short label of one or two words | Don't write a sentence in a tag | 3285:14712, 3285:14719 |
| Match the Scheme to the meaning of the label | Don't use a Scheme that contradicts the label | 3285:14726, 3285:14736 |
| Use one Variant across a group of tags | Don't mix Primary and Secondary in one group | 3285:14746, 3285:14762 |

### Need help?

<!-- block: callout -->
Not sure which Scheme to use? Ask the design system team.

<!-- block: contact -->
Contact the design system team, Microsoft Teams channel, placeholder link

## Tab: Design

### Anatomy

<!-- block: image -->
A Tag with two numbered markers: 1 tag, 2 container. Figma frame 3285:14781

1. **Tag:** The label: one or two words that name the category, keyword or status.
2. **container (optional):** The remove icon, an instance of the X icon. Shown when Removable is true.

### Variants

| Scheme | Use it for |
|---|---|
| Brand (default) | A plain category. |
| Neutral | A plain category. |
| Positive | A good result. |
| Danger | A problem. |
| Warning | Something that needs attention. |

| Variant | What it shows |
|---|---|
| Primary (default) | The filled background of the Scheme. |
| Secondary | The lighter background of the Scheme. |

| Removable | What it shows |
|---|---|
| true (default) | The remove icon after the label. |
| false | The label only. The tag is 24px narrower. |

### Size

Tag has one size.

| Part | Value |
|---|---|
| Height | 32px |
| Padding | 8px on every side (`Space/200`) |
| Gap between label and remove icon | 8px (`Space/200`) |
| Remove icon | 16px |
| Text | 16px, line height 100% (`Single Line/Body Base`) |

### States

| State | What changes |
|---|---|
| Default | Resting look. |
| Hover | The background darkens to the Hover token of the Scheme. In code this happens while the pointer is on the remove icon. |

There is no Focus, Disabled or Pressed state in Figma. In code, the remove icon shows a focus ring when it is reached with the keyboard.

### Tokens

<!-- block: tabs-in-page -->

#### Colour

Primary

| Scheme | Background | Background on Hover | Text | Icon |
|---|---|---|---|---|
| Brand | `Background/Brand/Default` | `Background/Brand/Hover` | `Text/Brand/On Brand` | `Icon/Brand/On Brand` |
| Neutral | `Background/Default/Tertiary` | `Background/Default/Tertiary Hover` | `Text/Default/Default` | `Icon/Default/Default` |
| Positive | `Background/Positive/Default` | `Background/Positive/Hover` | `Text/Positive/On Positive` | `Icon/Positive/On Positive` |
| Danger | `Background/Danger/Default` | `Background/Danger/Hover` | `Text/Danger/On Danger` | `Icon/Danger/On Danger` |
| Warning | `Background/Warning/Default` | `Background/Warning/Hover` | `Text/Warning/On Warning` | `Icon/Warning/On Warning` |

Secondary

| Scheme | Background | Background on Hover | Text | Icon |
|---|---|---|---|---|
| Brand | `Background/Brand/Tertiary` | `Background/Brand/Tertiary Hover` | `Text/Brand/On Brand Tertiary` | `Icon/Brand/On Brand Tertiary` |
| Neutral | `Background/Default/Secondary` | `Background/Default/Secondary Hover` | `Text/Default/Default` | `Icon/Default/Default` |
| Positive | `Background/Positive/Secondary` | `Background/Positive/Secondary Hover` | `Text/Positive/On Positive Secondary` | `Icon/Positive/On Positive Secondary` |
| Danger | `Background/Danger/Secondary` | `Background/Danger/Secondary Hover` | `Text/Danger/On Danger Secondary` | `Icon/Danger/On Danger Secondary` |
| Warning | `Background/Warning/Secondary` | `Background/Warning/Secondary Hover` | `Text/Warning/On Warning Secondary` | `Icon/Warning/On Warning Secondary` |

#### All variants

| Part | Token |
|---|---|
| Padding and gap | `Space/200` (8px) |
| Corner radius | `Radius/200` (8px) |
| Label | `Single Line/Body Base` (16px, regular, line height 100%) |

## Tab: Code and accessibility

### Import

<!-- block: code -->
```tsx
import { Tag } from "primitives";
```

### Example

<!-- block: code -->
```tsx
<Tag scheme="positive" onRemove={() => {}}>
  Approved
</Tag>
```

<!-- block: storybook -->
sds-primitives-tags--story-tag

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | ReactNode | | The label. |
| `scheme` | `"brand"`, `"neutral"`, `"positive"`, `"danger"`, `"warning"` | `"brand"` | The colour set. |
| `variant` | `"primary"`, `"secondary"` | `"primary"` | The emphasis. |
| `onRemove` | function | | Called when the remove icon is pressed. Leave it out to hide the remove icon. |

Tag also accepts the attributes of a `span` element.

### From Figma to code

| Figma property | Code |
|---|---|
| Label | `children` |
| Scheme | `scheme` |
| Variant = Secondary | `variant="secondary"` |
| Removable = true | `onRemove` |
| Removable = false | No `onRemove` |
| State = Hover | Handled by the browser. No prop. |

### Notes

- The remove icon only appears when `onRemove` is set, so a tag is not removable by default in code, while Removable is on by default in Figma.
- The remove icon uses the existing `IconX` icon. Reuse it; do not create a new one.

### Accessibility

The component handles

- The remove icon is a button built with React Aria Components. Tab reaches it, and Enter and Space press it.
- The remove button is named "Remove" followed by the label, for example "Remove Design", when the label is text.
- A focus ring around the tag shows which remove icon has keyboard focus.

You must do

- Say the status in the label text. The colour of the Scheme alone does not tell everyone what the tag means.
- Keep 24px between remove icons, or give them a larger hit area on touch screens. The icon is 16 × 16.

### Accessibility test results

Tested on 10 December 2026, in light and dark.

| Check | Result |
|---|---|
| Automated scan (axe-core, WCAG 2.2 AA) | No serious or critical issues |
| Keyboard | Pass. Tab reaches each remove icon in order; Enter and Space press it. |
| Name | Each remove button is named "Remove" followed by the label. |
| Label and icon contrast | At least 4.81:1 in light and in dark |
| Focus ring contrast | 4.36:1 in light, 3.82:1 in dark |
| Screen reader | Not tested |

### Known accessibility issues

- Tag has no Focus state in Figma. The code draws a focus ring when the remove icon has keyboard focus, so design and code do not show the same thing yet.
- The remove icon is a 16 × 16 target. It meets WCAG 2.2 target size only when no other target is within 24px.

### Changelog

<!-- block: changelog -->
| Date | Version | Notes |
|---|---|---|
| 10 December 2026 | Unreleased | Documentation page written: usage, design, code and accessibility. |
| 10 December 2026 | Unreleased | Figma: the Tag description now says what it is and when to use it. In light mode, the Positive and Danger backgrounds are darker so the label passes contrast; this also changes Button with Variant Danger. |
| 10 December 2026 | Unreleased | Code: the gap between label and remove icon is 8px, as in Figma; Brand Secondary uses the Brand Tertiary colours, including on Hover; the remove button has a name. |
| 10 December 2026 | Unreleased | Code Connect mapping checked. Not published yet. |

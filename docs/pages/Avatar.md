---
component: Avatar
figmaNode: "9762:1103"
storybook: sds-primitives-avatars--story-avatar
source: src/ui/primitives/Avatar/Avatar.tsx
summary: Avatar shows a person as a picture or as one initial letter.
updated: 2026-12-08
---

<!--
Neutral source for the Avatar documentation page. Every destination is produced from this file.
Sources: the Figma description and variants of node 9762:1103 (pilot copy 28ihPotpwxXSMpDSDmai5v),
Avatar.tsx, avatar.css, Avatar.figma.ts, the contract in docs/components/ and eval/scorecards/Avatar.md.
-->

## Images

Alternative text for the illustrations. They are frames on the Figma page "Docs / Avatar".

| Node | Alt |
|---|---|
| 7068:101 | A circular avatar filled with a photo of a person |
| 7068:107 | A circular avatar showing the letter A on a brand coloured background |
| 7068:114 | A circular avatar showing the letter B on a brand coloured background |
| 7068:121 | A circular avatar with an empty picture area |
| 7068:127 | A medium circular avatar showing the letter C |
| 7068:134 | A medium circular avatar showing the letters CC squeezed into the circle |
| 7068:141 | Three circular avatars in a row, one with a photo and two with initials |
| 7068:154 | A row of avatars where the first and third are circles and the second is a square |

## Tab: Usage

### Status

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | 12 variants in Figma. Readiness audit: 100%. |
| React | Ready | Matches the 12 Figma variants in light and dark. |
| Review | Passed | All six criteria pass, 8 December 2026, round 2. |
| Code Connect | Pending | Not published: this was a pilot run in a copy of the Figma file. |
| Screen reader | Not tested | See Code and accessibility. |

### What it is

Avatar shows a person as a picture or as one initial letter. It comes in three sizes, Large, Medium and Small, and two shapes, Circle and Square.

It stands for a person with their picture or, when there is no picture, with the first letter of their name.

### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Avatar | Figma component set | Node 9762:1103 in the Figma file |
| Storybook | Avatar | Storybook | Story `sds-primitives-avatars--story-avatar` |
| Code | Avatar.tsx | Source code | `src/ui/primitives/Avatar/Avatar.tsx` |

### When to use it

Use it for

- A person who has a picture: use the Image type.
- A person with no picture: use the Initial type.

Not for this

- More than one letter. Initials should be single e.g. A, B, or C, and not multiple e.g. AA, BB, or CC, because the text would overflow the avatar.

### Do and don't

<!-- block: do-dont -->
<!-- Sources: the designer's pairs in the RubyLint export, all from USAGE in the Figma description. Pair 1: "Use the Image type when there is a picture of the person". Pair 2: "Use the Initial type when there is no picture". Pair 3: "Initials should be single e.g. A, B, or C, and not multiple e.g. AA, BB, or CC". Pair 4: "Use the same shape for every avatar in one list". -->
| Do | Don't | Figma frame |
|---|---|---|
| Show the picture when you have one. | Do not fall back to an initial when a picture exists. | 7068:101, 7068:107 |
| Show one initial when there is no picture. | Do not use the Image type when there is no picture to show. | 7068:114, 7068:121 |
| Use a single letter. | Do not use two or more letters. | 7068:127, 7068:134 |
| Keep one shape across the whole list. | Do not mix circles and squares in one list. | 7068:141, 7068:154 |

### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Avatar Group | Several avatars in one row. | Page Avatar Group |
| Figma | Avatar Block | An avatar with a title and a description. | Page Avatar Block |

### Need help?

<!-- block: callout -->
Not sure which avatar to use? Ask the design system team.

<!-- block: contact -->
Contact the design system team, Microsoft Teams channel, placeholder link

## Tab: Design

### Anatomy

<!-- block: image -->
An Avatar with one numbered marker: 1 shape. Figma frame 7068:167

1. **Shape:** Holds the picture and sets the circle or square outline that clips it.

The Initial type has no Shape layer. It shows one text layer, Initials, on the brand background.

### Variants

| Type | What it shows |
|---|---|
| Image | A picture of the person, cut to the shape. This is the default in Figma. |
| Initial | One letter on the brand background. |

| Shape | What it shows |
|---|---|
| Circle | A full circle. This is the default. |
| Square | A square with rounded corners. |

### Sizes

| Size | Width and height | Square corners | Initial text |
|---|---|---|---|
| Large | 40px (`Icon/Large`) | `Radius/200` (8px) | `Subheading` (20px) |
| Medium | 32px (`Icon/Medium`) | `Radius/200` (8px) | `Body Base` (16px) |
| Small | 24px (`Icon/Small`) | `Radius/100` (4px) | `Body Small` (14px) |

Large is the default.

### States

Avatar has one state, Default. It is not interactive.

### Tokens

<!-- block: tabs-in-page -->

#### Colour

| Part | Token |
|---|---|
| Initial background | `Background/Brand/Default` |
| Initial letter | `Text/Brand/On Brand` |

#### All variants

| Part | Token |
|---|---|
| Size | `Icon/Large` (40px), `Icon/Medium` (32px), `Icon/Small` (24px) |
| Circle corners | `Radius/Full` |
| Square corners | `Radius/200` (8px) at Large and Medium, `Radius/100` (4px) at Small |
| Initial text | `Subheading` at Large, `Body Base` at Medium, `Body Small` at Small |

## Tab: Code and accessibility

### Import

<!-- block: code -->
```tsx
import { Avatar } from "primitives";
```

### Example

<!-- block: code -->
```tsx
<Avatar src={picture} alt="Full name" />
<Avatar initials="F" size="medium" square />
```

<!-- block: storybook -->
sds-primitives-avatars--story-avatar

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `src` | string or null | `null` | The picture. When it is set, the Image type is shown. |
| `initials` | string | | The letter shown when there is no `src`. Use one letter. |
| `size` | `"large"`, `"medium"`, `"small"` | `"large"` | Width and height of the avatar. |
| `square` | boolean | `false` | Square with rounded corners instead of a circle. |
| `alt` | string | `""` | Name of the person for assistive technology. Leave it empty when the name is shown next to the avatar. |

Avatar also accepts the props of a `span`.

### From Figma to code

| Figma property | Code |
|---|---|
| Type = Image | `src` |
| Type = Initial | `initials`, with no `src` |
| Initials | `initials` |
| Size | `size` |
| Shape = Square | `square` |
| Shape = Circle | No prop. |

### Notes

- Type has no prop of its own. Pass `src` for the Image type; without it the Initial type is shown.
- When both `src` and `initials` are passed, only the picture is shown.
- The avatar clips its content to its shape, like the root frame in Figma.
- In Figma the variants have no auto layout. The code centres the initial.

### Accessibility

The component handles

- With `alt` empty, the avatar is hidden from assistive technology, as decoration.
- With `alt` set, the picture or the initial gets that name, once.

You must do

- Set `alt` to the person's name when the name is not written next to the avatar.

### Accessibility test results

Tested on 8 December 2026, in light and dark.

| Check | Result |
|---|---|
| Automated scan (axe-core) | 0 serious or critical issues |
| Keyboard | Not interactive. No Tab stop, which is correct. |
| Name | With `alt` set, the avatar is named once. |
| Initial contrast | 12.81:1 in light, 15.29:1 in dark |
| Screen reader | Not tested |

### Known accessibility issues

- Neither Figma nor the code limits the initial to one letter. The rule is guidance only.

### Changelog

<!-- block: changelog -->
| Date | Version | Notes |
|---|---|---|
| 8 December 2026 | Unreleased | Documentation page written: usage, design, code and accessibility. |
| 8 December 2026 | Unreleased | Aligned with Figma: Square at Small uses `Radius/100`; the initial uses `Subheading`, `Body Base` or `Body Small` by size; the avatar clips its content; the default size is Large. |
| 8 December 2026 | Unreleased | The initial is shown only when there is no picture, so the name is announced once. |
| 8 December 2026 | Unreleased | Figma: new description with purpose, composition, usage and code notes. The white fill of the Image variants is removed. |
| 8 December 2026 | Unreleased | Code Connect maps Size Medium and outputs the picture as a variable. |

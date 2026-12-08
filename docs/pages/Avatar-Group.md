---
component: Avatar Group
figmaNode: "56:15608"
storybook: sds-primitives-avatars--story-avatar-group
source: src/ui/primitives/Avatar/Avatar.tsx
summary: Avatar Group shows several avatars in one row, with an optional count of the people not shown.
updated: 2026-12-08
---

<!--
Neutral source for the Avatar Group documentation page. Every destination is produced from this file.
Sources: the Figma description and properties of node 56:15608 (pilot copy 28ihPotpwxXSMpDSDmai5v),
Avatar.tsx, avatar.css, AvatarGroup.figma.ts, the contract in docs/components/ and eval/scorecards/Avatar-Group.md.
-->

## Images

Alternative text for the illustrations. They are frames on the Figma page "Docs / Avatar Group".

| Node | Alt |
|---|---|
| 7086:1894 | An avatar group of three avatars followed by the count +2 |
| 7086:1917 | An avatar group of three avatars with no count after them |
| 7086:1940 | An avatar group with three overlapping avatars and the count +2 |
| 7086:1963 | An avatar group with three avatars spaced apart and the count +2, taking more width |
| 7086:1977 | An avatar group with three avatars spaced apart and the count +2 |
| 7086:1991 | An avatar group with three overlapping avatars and the count +2 |

## Tab: Usage

### Status

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | 2 variants in Figma. Readiness audit: 100%. |
| React | Ready | Matches both Figma variants in light and dark. |
| Review | Passed | All six criteria pass, 8 December 2026, round 2. |
| Code Connect | Pending | Not published: this was a pilot run in a copy of the Figma file. |
| Screen reader | Not tested | See Code and accessibility. |

### What it is

Avatar Group shows several avatars in one row, with an optional count of the people not shown. It has two spacings, Overlap and Spaced.

It shows that several people belong to one thing, in little space.

### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Avatar Group | Figma component set | Node 56:15608 in the Figma file |
| Storybook | Avatar Group | Storybook | Story `sds-primitives-avatars--story-avatar-group` |
| Code | Avatar.tsx | Source code | `src/ui/primitives/Avatar/Avatar.tsx` |

### When to use it

Use it for

- Several people together in one row.
- More people than avatars shown: turn on Show Overflow.
- A short row: use Overlap.
- A row where each person must be easy to tell apart: use Spaced.

Not for this

- Avatars of different sizes or shapes in one group. Keep the same size and shape for every avatar in the group.

### Do and don't

<!-- block: do-dont -->
<!-- Sources: the designer's pairs in the RubyLint export, all from USAGE in the Figma description. Pair 1: "Turn on Show Overflow when there are more people than avatars shown". Pair 2: "Use Overlap when the row must be short". Pair 3: "Use Spaced when each person must be easy to tell apart". -->
| Do | Don't | Figma frame |
|---|---|---|
| Show the count of people who are not shown. | Don't hide the count when some people are not shown. | 7086:1894, 7086:1917 |
| Use Overlap to keep the row short. | Don't use Spaced when the row must be short. | 7086:1940, 7086:1963 |
| Use Spaced when each person must be easy to tell apart. | Don't overlap the avatars when each person must be easy to tell apart. | 7086:1977, 7086:1991 |

### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Avatar | One person, as a picture or one initial letter. | Page Avatar |
| Figma | Avatar Block | An avatar with a title and a description. | Page Avatar Block |

### Need help?

<!-- block: callout -->
Not sure which spacing to use? Ask the design system team.

<!-- block: contact -->
Contact the design system team, Microsoft Teams channel, placeholder link

## Tab: Design

### Anatomy

<!-- block: image -->
An Avatar Group with two numbered markers: 1 avatars, 2 overflow. Figma frame 7086:2014

1. **Avatars:** The slot that holds the avatars of the group. In Figma it is the slot Avatars in Overlap and Avatars2 in Spaced, with three Avatar instances.
2. **Overflow (optional):** The count of people who are not shown, such as +1: a text layer on a grey background.

### Variants

| Spacing | What it does |
|---|---|
| Overlap | Pulls the avatars together by 8px (`Space/Negative 200`) and gives each avatar the `Drop Shadow/200` effect. The count follows after 8px (`Space/200`). |
| Spaced | Puts 4px (`Space/100`) between the avatars and before the count. This is the default. |

### States

Avatar Group has one state, Default. It is not interactive.

### Tokens

<!-- block: tabs-in-page -->

#### Colour

| Part | Token |
|---|---|
| Count background | `Background/Default/Secondary` |
| Count text | `Text/Default/Default` |

#### All variants

| Part | Token |
|---|---|
| Avatar size | `Icon/Large` (40px) |
| Avatar shape | `Radius/Full` |
| Overlap between avatars | `Space/Negative 200` (-8px) |
| Space between avatars, Spaced | `Space/100` (4px) |
| Space before the count | `Space/200` (8px) in Overlap, `Space/100` (4px) in Spaced |
| Avatar shadow, Overlap | `Drop Shadow/200` |
| Count padding | `Space/100` (4px) |
| Count corners | `Radius/200` (8px) |
| Count text | `Body Small` |

## Tab: Code and accessibility

### Import

<!-- block: code -->
```tsx
import { Avatar, AvatarGroup } from "primitives";
```

### Example

<!-- block: code -->
```tsx
<AvatarGroup spacing="overlap" max={3}>
  <Avatar src={picture1} alt="Full name 1" />
  <Avatar src={picture2} alt="Full name 2" />
  <Avatar src={picture3} alt="Full name 3" />
  <Avatar src={picture4} alt="Full name 4" />
</AvatarGroup>
```

<!-- block: storybook -->
sds-primitives-avatars--story-avatar-group

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `spacing` | `"overlap"`, `"spaced"` | `"spaced"` | Overlap keeps the row short, Spaced keeps each person easy to tell apart. |
| `max` | number | `3` | How many avatars are shown; the rest are counted in the overflow. |
| `showOverflow` | boolean | `true` | Shows the count of people who are not shown. |
| `children` | Avatar elements | | The avatars of the group. |

AvatarGroup also accepts the props of a `div`.

### From Figma to code

| Figma property | Code |
|---|---|
| Spacing | `spacing` |
| Show Overflow | `showOverflow` |
| Max | `max` |
| Avatars, Avatars2 | `children` |
| Number | No prop. The code works out the count from the avatars passed and `max`. |

### Notes

- The count is "+" and the number of avatars passed minus `max`. With five avatars and `max={3}`, the group shows three avatars and "+2".
- When every avatar is shown, there is no count, even with `showOverflow`.
- Max is a text property in Figma, because Figma has no number property. Code Connect reads it as a number.
- In Figma, Number is free text. The code always writes "+" and a number, so a format such as "99+" is not possible in code.

### Accessibility

The component handles

- The count has text contrast of 15.29:1 in light and 13.97:1 in dark.
- The group is not interactive and has no Tab stop.

You must do

- Give each avatar an `alt` with the person's name when the names are not written next to the group.
- Screen readers read the count only as "+2". When the number of people matters, say it in text next to the group or in an `aria-label` on the group.

### Accessibility test results

Tested on 8 December 2026, in light and dark.

| Check | Result |
|---|---|
| Automated scan (axe-core) | 0 violations |
| Keyboard | Not interactive. No Tab stop, which is correct. |
| Count contrast | 15.29:1 in light, 13.97:1 in dark |
| Screen reader | Not tested |

### Known accessibility issues

- The count has no label for screen readers beyond its text, such as "+2".
- The sample photos in the Figma component have no alternative text.

### Changelog

<!-- block: changelog -->
| Date | Version | Notes |
|---|---|---|
| 8 December 2026 | Unreleased | Documentation page written: usage, design, code and accessibility. |
| 8 December 2026 | Unreleased | Aligned with Figma: `spacing` is `"overlap"` or `"spaced"` (was six values), new `showOverflow`, the count uses `Body Small` regular and fits its text. |
| 8 December 2026 | Unreleased | Figma: new description with purpose, composition, usage and code notes; the count hugs its text, uses `Text/Default/Default`, and the new property Max. |
| 8 December 2026 | Unreleased | Code Connect maps Spacing, Show Overflow and Max. |

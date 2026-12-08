---
component: Avatar Block
figmaNode: "2010:15581"
storybook: sds-primitives-avatars--story-avatar-block
source: src/ui/primitives/Avatar/Avatar.tsx
summary: Avatar Block shows an avatar next to a title and a description.
updated: 2026-12-08
---

<!--
Neutral source for the Avatar Block documentation page. Every destination is produced from this file.
Sources: the Figma description and properties of node 2010:15581 (pilot copy 28ihPotpwxXSMpDSDmai5v),
Avatar.tsx, avatar.css, AvatarBlock.figma.ts, the contract in docs/components/ and eval/scorecards/Avatar-Block.md.
-->

## Images

Alternative text for the illustrations. They are frames on the Figma page "Docs / Avatar Block".

| Node | Alt |
|---|---|
| 7102:2053 | An Avatar Block with Ana Torres as the title and Product designer below it |
| 7102:2062 | An Avatar Block with Product designer as the title and Ana Torres below it |
| 7102:2071 | An Avatar Block with Ana Torres as the title and the short role Product designer below it |
| 7102:2080 | An Avatar Block with Ana Torres as the title and a long line of role, team, city and start year below it |
| 7102:2089 | A column of three Avatar Blocks, each with the name on top and the role below |
| 7102:2110 | A column of three Avatar Blocks where the middle one shows the role on top and the name below |

## Tab: Usage

### Status

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | 1 component in Figma, no variants. Readiness audit: 93%. |
| React | Ready | Matches Figma in light and dark. |
| Review | Passed | All six criteria pass, 8 December 2026, round 1. |
| Code Connect | Pending | Not published: this was a pilot run in a copy of the Figma file. |
| Screen reader | Not tested | See Code and accessibility. |

### What it is

Avatar Block shows an avatar next to a title and a description. It has two text properties, Title and Description.

It shows who a person is, with their avatar and their name together.

### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Avatar Block | Figma component | Node 2010:15581 in the Figma file |
| Storybook | Avatar Block | Storybook | Story `sds-primitives-avatars--story-avatar-block` |
| Code | Avatar.tsx | Source code | `src/ui/primitives/Avatar/Avatar.tsx` |

### When to use it

Use it for

- A person shown with their avatar and their name together.
- The person's name in Title.
- One short line about the person in Description, such as their role.
- Lists of people, with the same order of name and detail in every block.

Not for this

- Several details in Description. The line grows long and the block gets wide.

### Do and don't

<!-- block: do-dont -->
<!-- Sources: the designer's pairs in the RubyLint export, all from USAGE in the Figma description. Pair 1: "Put the person's name in Title". Pair 2: "Put one short line about the person in Description, such as their role". Pair 3: "Use the same order of name and detail in every block of a list". -->
| Do | Don't | Figma frame |
|---|---|---|
| Put the person's name in Title, so it is the first thing people read. | Don't swap them. The role in bold hides who the person is. | 7102:2053, 7102:2062 |
| Keep Description to one short detail, such as the person's role. | Don't pack several details into Description. The line grows long and the block gets wide. | 7102:2071, 7102:2080 |
| Keep the name on top and the role below in every block. | Don't change the order inside a list. People lose track of which line is the name. | 7102:2089, 7102:2110 |

### Related components

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Avatar | One person, as a picture or one initial letter. | Page Avatar |
| Figma | Avatar Group | Several avatars in one row, with a count of the people not shown. | Page Avatar Group |

### Need help?

<!-- block: callout -->
Not sure what to put in Description? Ask the design system team.

<!-- block: contact -->
Contact the design system team, Microsoft Teams channel, placeholder link

## Tab: Design

### Anatomy

<!-- block: image -->
An Avatar Block with two numbered markers: 1 avatar, 2 info. Figma frame 7102:2131

1. **Avatar:** Shows the person's picture or initials, so people can spot them quickly. In Figma it is one Avatar instance (Image, Large, Circle).
2. **Info:** Holds the Title and Description, the person's name and one short line about them.

### Layout

The avatar and Info sit in a row, 12px apart (`Space/300`), aligned to the top. Title and Description sit one above the other, 2px apart (`Space/050`). The block takes the width of its text, so Title and Description each stay on one line.

### States

Avatar Block has one state, Default. It is not interactive.

### Tokens

<!-- block: tabs-in-page -->

#### Colour

| Part | Token |
|---|---|
| Title text | `Text/Default/Secondary` |
| Description text | `Text/Default/Secondary` |

#### Size and space

| Part | Token |
|---|---|
| Avatar size | `Icon/Large` (40px) |
| Avatar shape | `Radius/Full` |
| Space between avatar and Info | `Space/300` (12px) |
| Space between Title and Description | `Space/050` (2px) |
| Title text | `Body Strong` |
| Description text | `Body Base` |

## Tab: Code and accessibility

### Import

<!-- block: code -->
```tsx
import { Avatar, AvatarBlock } from "primitives";
```

### Example

<!-- block: code -->
```tsx
<AvatarBlock title="Full name" description="Role">
  <Avatar size="large" src={picture} initials="F" />
</AvatarBlock>
```

<!-- block: storybook -->
sds-primitives-avatars--story-avatar-block

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `title` | string | | The person's name. Required. |
| `description` | string | | One short line about the person, such as their role. |
| `children` | Avatar element | | The person's avatar. |

AvatarBlock also accepts the props of a `div`.

### From Figma to code

| Figma property | Code |
|---|---|
| Title | `title` |
| Description | `description` |
| Avatar (nested instance) | `children` |

### Notes

- Pass a large Avatar as the child, as in Figma.
- Description is optional in code. Without it, the block shows the title only. In Figma, Description is always shown.

### Accessibility

The component handles

- Title and Description have text contrast of 4.61:1 in light and 8.69:1 in dark.
- The block is not interactive and has no Tab stop.

You must do

- The name is written in Title, so the avatar picture can have an empty `alt`. Give it the person's name only when Title says something else.
- On a tinted background, check the contrast again: in light it is just above the minimum of 4.5:1.

### Accessibility test results

Tested on 8 December 2026, in light and dark.

| Check | Result |
|---|---|
| Automated scan (axe-core) | 0 serious or critical issues |
| Keyboard | Not interactive. No Tab stop, which is correct. |
| Text contrast | 4.61:1 in light, 8.69:1 in dark |
| Screen reader | Not tested |

### Known accessibility issues

- Text contrast in light is 4.61:1, close to the minimum of 4.5:1.

### Changelog

<!-- block: changelog -->
| Date | Version | Notes |
|---|---|---|
| 8 December 2026 | Unreleased | Documentation page written: usage, design, code and accessibility. |
| 8 December 2026 | Unreleased | Aligned with Figma: 12px between avatar and text (`Space/300`), the block takes the width of its text, Description uses the `Body Base` line height. |
| 8 December 2026 | Unreleased | Figma: new description with purpose, composition, usage and code notes; Description uses `Text/Default/Secondary`; the block takes the width of its text. |

# Avatar Group hand-off

Open in Figma: https://www.figma.com/design/28ihPotpwxXSMpDSDmai5v/?node-id=56-15608

**Audit score:** 100%

## Summary

Avatar Group shows several avatars in one row, with an optional count of the people not shown. It has two spacings, Overlap and Spaced.

### Purpose

Avatar Group shows that several people belong to one thing, in little space.

### Composition

Nested components: Avatar, three instances in a slot (Avatars in Overlap, Avatars2 in Spaced). AI code generators should reuse the existing Avatar component. After the slot comes the Overflow frame, a text layer on a grey background that shows the Number text, such as +1.

### Usage

Use Avatar Group to show several people together in one row.
Turn on Show Overflow when there are more people than avatars shown.
Use Overlap when the row must be short.
Use Spaced when each person must be easy to tell apart.
Keep the same size and shape for every avatar in the group.

### Code Generation Notes

Overlap pulls the avatars together with Space/Negative 200 (-8px) and gives each avatar the Drop Shadow/200 effect. Spaced puts Space/100 (4px) between the avatars. The gap before the overflow count is Space/200 (8px) in Overlap and Space/100 (4px) in Spaced. The overflow count uses Body Small in Text/Default/Default on Background/Default/Secondary, with Radius/200 corners. Show Overflow shows or hides the count, and Number sets its text.

## Acceptance criteria

- [ ] Variants: Spacing (Overlap, Spaced)
- [ ] Properties: Show Overflow, Number, Avatars, Avatars2, Max, Spacing with the defaults below
- [ ] Lowest contrast 15.3:1, WCAG 2.2 AA needs 4.5:1
- [ ] Uses design tokens only, no hard-coded values

## Variants & properties

| Property | Values | Default |
|---|---|---|
| Show Overflow | true, false | true |
| Number | +1 | +1 |
| Avatars | Property value | Default |
| Avatars2 | Property value | Default |
| Max | 3 | 3 |
| Spacing | Overlap, Spaced | Spaced |

## Tokens

**18 tokens in use · 0 hard-coded values to map**

### Tokens in use

| Category | Token | Value | Property | Source |
|---|---|---|---|---|
| Colours | `Background/Default/Secondary` | #f5f5f5 | fills | Variable |
| Colours | `Text/Default/Default` | #1e1e1e | fills | Variable |
| Spacing | `Space/200` | 8px | item spacing | Variable |
| Spacing | `Space/Negative 200` | -8px | item spacing | Variable |
| Spacing | `Icon/Large` | 40px | width | Variable |
| Spacing | `Space/100` | 4px | padding top | Variable |
| Typography | `Body Small` | unresolved | text | Style |
| Typography | `Body/Font Family` | Inter | font family | Variable |
| Typography | `Body/Font Weight Regular` | 400 | font weight | Variable |
| Typography | `Body/Size Small` | 14px | font size | Variable |
| Effects | `Drop Shadow/200` | unresolved | effect | Style |
| Effects | `Black/100` | #0c0c0d | effects | Variable |
| Effects | `Black/200` | #0c0c0d | effects | Variable |
| Effects | `Depth/0` | 0 | effects | Variable |
| Effects | `Depth/025` | 1 | effects | Variable |
| Effects | `Depth/100` | 4 | effects | Variable |
| Borders | `Radius/Full` | 9999px | top left radius | Variable |
| Borders | `Radius/200` | 8px | top left radius | Variable |

## AI handoff

- Code Connect: Not checked. Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode.

## Open issues

| Platform | Check | Status | Details |
|---|---|---|---|
| Web · WCAG 2.2 + Ruby DS | Body ≥ 16px, nothing < 12px | Warning | Largest text is 14px; web body text should be 16px |
| Web · WCAG 2.2 + Ruby DS | Ruby font (Fira Sans) | Warning | 2 text layers not using Fira Sans: 'Initials' Inter, 'Initials' Inter |
| Web · WCAG 2.2 + Ruby DS | Spacing on Ruby spacing scale | Warning | 3 layers off the Ruby spacing scale: 'Avatars' padding 0/0/0/0, gap -8, 'Overflow' padding 4/4/4/4, gap 10, 'Overflow' padding 4/4/4/4, gap 10 |

> AI opinions not available: RubyLint Local has no AI key; Claude in VS Code writes the AI text from aiRequest in the JSON export

## Illustrations

### Do and don't

| Do | Don't | Source |
|----|-------|--------|
| Show the count of people who are not shown. | Don't hide the count when some people are not shown. | Turn on Show Overflow when there are more people than avatars shown. |
| Use Overlap to keep the row short. | Don't use Spaced when the row must be short. | Use Overlap when the row must be short. |
| Use Spaced when each person must be easy to tell apart. | Don't overlap the avatars when each person must be easy to tell apart. | Use Spaced when each person must be easy to tell apart. |

### Anatomy

1. **Avatars2:** The slot that holds the avatars of the group.
2. **Overflow (optional):** The count of people who are not shown, such as +1.

Every pair and the anatomy have a frame and an alternative text.

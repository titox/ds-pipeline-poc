# Avatar Block hand-off

Open in Figma: https://www.figma.com/design/28ihPotpwxXSMpDSDmai5v/?node-id=2010-15581

**Audit score:** 93%

## Summary

Avatar Block shows an avatar next to a title and a description. It has two text properties, Title and Description.

### Purpose

Avatar Block shows who a person is, with their avatar and their name together.

### Composition

Nested components: Avatar, one instance on the left (Image, Large, Circle). AI code generators should reuse the existing Avatar component. Next to it, the Info frame holds two text layers, Title and Description, one above the other.

### Usage

Use Avatar Block to show a person with their avatar and their name together.
Put the person's name in Title.
Put one short line about the person in Description, such as their role.
Use the same order of name and detail in every block of a list.

### Code Generation Notes

The avatar and the Info frame sit in a row with Space/300 (12px) between them, aligned to the top. Title uses Body Strong in Text/Default/Secondary. Description uses Body Base in Text/Default/Secondary. Space/050 (2px) separates the two lines. The block takes the width of its text, so Title and Description each stay on one line.

## Acceptance criteria

- [ ] Properties: Title, Description with the defaults below
- [ ] Uses design tokens only, no hard-coded values

## Variants & properties

| Property | Values | Default |
|---|---|---|
| Title | Title | Title |
| Description | Description | Description |

## Tokens

**11 tokens in use · 0 hard-coded values to map**

### Tokens in use

| Category | Token | Value | Property | Source |
|---|---|---|---|---|
| Colours | `Text/Default/Secondary` | #757575 | fills | Variable |
| Spacing | `Space/300` | 12px | item spacing | Variable |
| Spacing | `Icon/Large` | 40px | width | Variable |
| Spacing | `Space/050` | 2px | item spacing | Variable |
| Typography | `Body Strong` | unresolved | text | Style |
| Typography | `Body/Font Family` | Inter | font family | Variable |
| Typography | `Body/Font Weight Strong` | 600 | font weight | Variable |
| Typography | `Body/Size Medium` | 16px | font size | Variable |
| Typography | `Body Base` | unresolved | text | Style |
| Typography | `Body/Font Weight Regular` | 400 | font weight | Variable |
| Borders | `Radius/Full` | 9999px | top left radius | Variable |

## AI handoff

- Code Connect: Not checked. Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode.

## Open issues

| Platform | Check | Status | Details |
|---|---|---|---|
| Web · WCAG 2.2 + Ruby DS | Text contrast ≥ 4.5:1 (3:1 large) | Warning | 2 text layers with unmeasurable contrast: 'Title' (no solid fill behind the text), 'Description' (no solid fill behind the text) (not measurable, check manually) |
| Web · WCAG 2.2 + Ruby DS | Ruby font (Fira Sans) | Warning | 2 text layers not using Fira Sans: 'Title' Inter, 'Description' Inter |
| Web · WCAG 2.2 + Ruby DS | Real copy, not placeholders | Warning | 1 text layer uses placeholder copy ('Title'). Use real words such as "Save profile" so examples read like the product |

> AI opinions not available: RubyLint Local has no AI key; Claude in VS Code writes the AI text from aiRequest in the JSON export

## Illustrations

### Do and don't

| Do | Don't | Source |
|----|-------|--------|
| Put the person's name in Title, so it is the first thing people read. | Don't swap them. The role in bold hides who the person is. | Put the person's name in Title. |
| Keep Description to one short detail, such as the person's role. | Don't pack several details into Description. The line grows long and the block gets wide. | Put one short line about the person in Description, such as their role. |
| Keep the name on top and the role below in every block. | Don't change the order inside a list. People lose track of which line is the name. | Use the same order of name and detail in every block of a list. |

### Anatomy

1. **Avatar:** Shows the person's picture or initials, so people can spot them quickly.
2. **Info:** Holds the Title and Description, the person's name and one short line about them.

Every pair and the anatomy have a frame and an alternative text.

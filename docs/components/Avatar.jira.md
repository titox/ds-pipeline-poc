# Avatar hand-off

Open in Figma: https://www.figma.com/design/28ihPotpwxXSMpDSDmai5v/?node-id=9762-1103

**Audit score:** 100%

## Summary

Avatar shows a person as a picture or as one initial letter. It comes in three sizes, Large, Medium and Small, and two shapes, Circle and Square.

### Purpose

Avatar stands for a person with their picture or, when there is no picture, with the first letter of their name.

### Composition

No nested components. The root frame sets the size and the corners and clips its content. The Image type has one layer, Shape, which holds the picture. The Initial type has one text layer, Initials, on the brand background.

### Usage

Use the Image type when there is a picture of the person.
Use the Initial type when there is no picture.
Initials should be single e.g. A, B, or C, and not multiple e.g. AA, BB, or CC.
Use the same shape for every avatar in one list.

### Code Generation Notes

Size sets the width and height: Icon/Large (40px), Icon/Medium (32px) and Icon/Small (24px). Circle uses Radius/Full. Square uses Radius/200 at Large and Medium, and Radius/100 at Small. The Initial type uses Background/Brand/Default with Text/Brand/On Brand. The initial uses Subheading at Large, Body Base at Medium and Body Small at Small. The variants have no auto layout, so centre the initial in code.

## Acceptance criteria

- [ ] Variants: Type (Initial, Image) ? Size (Large, Small, Medium) ? Shape (Circle, Square)
- [ ] Properties: Initials, Type, Size, Shape with the defaults below
- [ ] Lowest contrast 12.8:1, WCAG 2.2 AA needs 4.5:1
- [ ] Uses design tokens only, no hard-coded values

## Variants & properties

| Property | Values | Default |
|---|---|---|
| Initials | F | F |
| Type | Initial, Image | Image |
| Size | Large, Small, Medium | Large |
| Shape | Circle, Square | Circle |

## Tokens

**18 tokens in use á 0 hard-coded values to map**

### Tokens in use

| Category | Token | Value | Property | Source |
|---|---|---|---|---|
| Colours | `Background/Brand/Default` | #2c2c2c | fills | Variable |
| Colours | `Text/Brand/On Brand` | #f5f5f5 | fills | Variable |
| Spacing | `Icon/Large` | 40px | width | Variable |
| Spacing | `Icon/Medium` | 32px | width | Variable |
| Spacing | `Icon/Small` | 24px | width | Variable |
| Typography | `Subheading` | unresolved | text | Style |
| Typography | `Subheading/Font Family` | Inter | font family | Variable |
| Typography | `Subheading/Font Weight` | 400 | font weight | Variable |
| Typography | `Subheading/Size Medium` | 20px | font size | Variable |
| Typography | `Body Base` | unresolved | text | Style |
| Typography | `Body/Font Family` | Inter | font family | Variable |
| Typography | `Body/Font Weight Regular` | 400 | font weight | Variable |
| Typography | `Body/Size Medium` | 16px | font size | Variable |
| Typography | `Body Small` | unresolved | text | Style |
| Typography | `Body/Size Small` | 14px | font size | Variable |
| Borders | `Radius/200` | 8px | top left radius | Variable |
| Borders | `Radius/100` | 4px | top left radius | Variable |
| Borders | `Radius/Full` | 9999px | top left radius | Variable |

## AI handoff

- Auto layout: 0 of 6. 6 containers without auto layout ("Type=Initial, Size=Large, Shape=Square", "Type=Initial, Size=Medium, Shape=Square", "Type=Initial, Size=Small, Shape=Square", É). AI tools position these absolutely, which breaks when content or width changes.
- Code Connect: Not checked. Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode.

## Open issues

| Platform | Check | Status | Details |
|---|---|---|---|
| Web á WCAG 2.2 + Ruby DS | Ruby font (Fira Sans) | Warning | 6 text layers not using Fira Sans: 'Initials' Inter, 'Initials' Inter, 'Initials' Inter, É |

> AI opinions not available: RubyLint Local has no AI key; Claude in VS Code writes the AI text from aiRequest in the JSON export

## Illustrations

### Do and don't

| Do | Don't | Source |
|----|-------|--------|
| Show the picture when you have one. | Do not fall back to an initial when a picture exists. | Use the Image type when there is a picture of the person. |
| Show one initial when there is no picture. | Do not use the Image type when there is no picture to show. | Use the Initial type when there is no picture. |
| Use a single letter. | Do not use two or more letters. | Initials should be single e.g. A, B, or C, and not multiple e.g. AA, BB, or CC. |
| Keep one shape across the whole list. | Do not mix circles and squares in one list. | Use the same shape for every avatar in one list. |

### Anatomy

1. **Shape:** Holds the picture and sets the circle or square outline that clips it.

Every pair and the anatomy have a frame and an alternative text.


# Avatar

> **Audit score: 100/100**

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

## Design System Adoption

| Criterion | Score | Basis |
|-----------|-------|-------|
| Reuse | 2/3: Used in a few places | suggested: 24 instances on this page. Cross-team reuse can't be seen from the file, so confirm 3 yourself. |
| Pattern Strength | 3/3: Clear, reusable pattern with variants | suggested: 3 variant axes and 1 component property. |
| System Fit | 2/3: Could fit with some adjustments | suggested: Similar to "Avatar Block", "Avatar Group". |
| Value | - | not scored |
| Evidence | - | not scored |

**Total: incomplete**. Still to score: Value, Evidence

## Variants

<table>
<thead><tr><th>Variant group</th><th>Options</th></tr></thead>
<tbody>
<tr><td>Type</td><td><code>Initial</code> <code>Image</code></td></tr>
<tr><td>Size</td><td><code>Large</code> <code>Small</code> <code>Medium</code></td></tr>
<tr><td>Shape</td><td><code>Circle</code> <code>Square</code></td></tr>
</tbody>
</table>

## Properties

<table>
<thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Required</th><th>Description</th></tr></thead>
<tbody>
<tr><td>Initials</td><td><code>TEXT</code></td><td><code>F</code></td><td>No</td><td>-</td></tr>
<tr><td>Type</td><td><code>VARIANT</code></td><td><code>Image</code></td><td>No</td><td>-</td></tr>
<tr><td>Shape</td><td><code>VARIANT</code></td><td><code>Circle</code></td><td>No</td><td>-</td></tr>
<tr><td>Size</td><td><code>VARIANT</code></td><td><code>Large</code></td><td>No</td><td>-</td></tr>
</tbody>
</table>

## Property Quick Reference

<table>
<thead><tr><th>Property</th><th>Values</th><th>Default</th></tr></thead>
<tbody>
<tr><td>Initials</td><td><code>F</code></td><td><code>F</code></td></tr>
<tr><td>Type</td><td><code>Initial</code> <code>Image</code></td><td><code>Image</code></td></tr>
<tr><td>Shape</td><td><code>Circle</code> <code>Square</code></td><td><code>Circle</code></td></tr>
<tr><td>Size</td><td><code>Large</code> <code>Small</code> <code>Medium</code></td><td><code>Large</code></td></tr>
</tbody>
</table>

## States

- `default`

## Design Tokens

| Metric | Count |
|--------|-------|
| Total items | 18 |
| Design tokens | 18 |
| Hard-coded values | 0 |

### Colours

**Tokens in use:**
- <span class="swatch" style="background:#2c2c2c"></span>`Background/Brand/Default` → #2c2c2c (Using Background/Brand/Default token)
- <span class="swatch" style="background:#f5f5f5"></span>`Text/Brand/On Brand` → #f5f5f5 (Using Text/Brand/On Brand token)

### Spacing

**Tokens in use:**
- `Icon/Large` → 40px (Using Icon/Large token)
- `Icon/Medium` → 32px (Using Icon/Medium token)
- `Icon/Small` → 24px (Using Icon/Small token)

### Typography

**Tokens in use:**
- `Subheading` → unresolved (Using Subheading token)
- `Subheading/Font Family` → Inter (Using Subheading/Font Family token)
- `Subheading/Font Weight` → 400 (Using Subheading/Font Weight token)
- `Subheading/Size Medium` → 20px (Using Subheading/Size Medium token)
- `Body Base` → unresolved (Using Body Base token)
- `Body/Font Family` → Inter (Using Body/Font Family token)
- `Body/Font Weight Regular` → 400 (Using Body/Font Weight Regular token)
- `Body/Size Medium` → 16px (Using Body/Size Medium token)
- `Body Small` → unresolved (Using Body Small token)
- `Body/Size Small` → 14px (Using Body/Size Small token)

### Borders

**Tokens in use:**
- `Radius/200` → 8px (Using Radius/200 token)
- `Radius/100` → 4px (Using Radius/100 token)
- `Radius/Full` → 9999px (Using Radius/Full token)

## Accessibility

### Accessibility Audit

| Check | Status | Details |
|-------|--------|---------|
| Minimum font size | ✅ Pass | Smallest text is 14px, meets readability guidelines |
| Color contrast | ✅ Pass | Lowest contrast ratio is 12.8:1, meets WCAG AA (4.5:1). 6 text layers measured, disabled variants excluded. |

## Web · WCAG 2.2 + Ruby DS review

**Score:** 9.5/10 (95%)

| Rule | Status | Details |
|------|--------|---------|
| Ruby font (Fira Sans) | ⚠️ Warning | 6 text layers not using Fira Sans: 'Initials' Inter, 'Initials' Inter, 'Initials' Inter, … |

> AI opinions not available: RubyLint Local has no AI key; Claude in VS Code writes the AI text from aiRequest in the JSON export

## Component Readiness

| Check | Status | Details |
|-------|--------|---------|
| Property configuration | ✅ Pass | Component has configurable properties |

## AI handoff

What reaches AI coding tools through Figma's MCP server. Not part of the audit score.

| Check | Status | Result | Details |
|-------|--------|--------|---------|
| Variables mapped to code | ✅ Pass | 16 of 16 | Every variable has code syntax, so AI tools get your real token names |
| Auto layout | ⚠️ Warning | 0 of 6 | 6 containers without auto layout ("Type=Initial, Size=Large, Shape=Square", "Type=Initial, Size=Medium, Shape=Square", "Type=Initial, Size=Small, Shape=Square", …). AI tools position these absolutely, which breaks when content or width changes. |
| Property names | ✅ Pass | Clean | Property and value names carry cleanly into the generated props |
| Usage guidance | ✅ Pass | 1180 chars | The description says when and how to use it, and AI tools receive it as instructions |
| Detached copies | ✅ Pass | None | No detached copies on this page |
| Code Connect | ℹ️ Not checked | Not checked | Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode. |

## AI Review

_The AI model's read of this component: an opinion, not a measurement._

**What AI reads well:**
- Has component description for better MCP/AI context
- Has 4 configurable properties
- Uses design tokens for consistency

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

---

*Generated by RubyLint Local on 08/12/2026*

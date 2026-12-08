# Avatar Block

> **Audit score: 93/100**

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

## Design System Adoption

| Criterion | Score | Basis |
|-----------|-------|-------|
| Reuse | 2/3: Used in a few places | suggested: 2 instances on this page. Cross-team reuse can't be seen from the file, so confirm 3 yourself. |
| Pattern Strength | 2/3: Some flexibility | suggested: 0 variant axes and 2 component properties. |
| System Fit | 2/3: Could fit with some adjustments | suggested: Similar to "Avatar". |
| Value | 2/3: Moderate benefit | set manually |
| Evidence | 2/3: Some examples | set manually |

**Total: 10/15** (10–12): Refine or extend an existing component

## Properties

<table>
<thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Required</th><th>Description</th></tr></thead>
<tbody>
<tr><td>Title</td><td><code>TEXT</code></td><td><code>Title</code></td><td>No</td><td>-</td></tr>
<tr><td>Description</td><td><code>TEXT</code></td><td><code>Description</code></td><td>No</td><td>-</td></tr>
</tbody>
</table>

## Property Quick Reference

<table>
<thead><tr><th>Property</th><th>Values</th><th>Default</th></tr></thead>
<tbody>
<tr><td>Title</td><td><code>Title</code></td><td><code>Title</code></td></tr>
<tr><td>Description</td><td><code>Description</code></td><td><code>Description</code></td></tr>
</tbody>
</table>

## States

- `default`

## Design Tokens

| Metric | Count |
|--------|-------|
| Total items | 11 |
| Design tokens | 11 |
| Hard-coded values | 0 |

### Colours

**Tokens in use:**
- <span class="swatch" style="background:#757575"></span>`Text/Default/Secondary` → #757575 (Using Text/Default/Secondary token)

### Spacing

**Tokens in use:**
- `Space/300` → 12px (Using Space/300 token)
- `Icon/Large` → 40px (Using Icon/Large token)
- `Space/050` → 2px (Using Space/050 token)

### Typography

**Tokens in use:**
- `Body Strong` → unresolved (Using Body Strong token)
- `Body/Font Family` → Inter (Using Body/Font Family token)
- `Body/Font Weight Strong` → 600 (Using Body/Font Weight Strong token)
- `Body/Size Medium` → 16px (Using Body/Size Medium token)
- `Body Base` → unresolved (Using Body Base token)
- `Body/Font Weight Regular` → 400 (Using Body/Font Weight Regular token)

### Borders

**Tokens in use:**
- `Radius/Full` → 9999px (Using Radius/Full token)

## Accessibility

### Accessibility Audit

| Check | Status | Details |
|-------|--------|---------|
| Minimum font size | ✅ Pass | Smallest text is 16px, meets readability guidelines |
| Color contrast | ⚠️ Warning | Every text layer sits on a transparent background, so contrast depends on where the component is placed. Check it in context. |

## Web · WCAG 2.2 + Ruby DS review

**Score:** 9.5/11 (86%)

| Rule | Status | Details |
|------|--------|---------|
| Text contrast ≥ 4.5:1 (3:1 large) | ⚠️ Warning | 2 text layers with unmeasurable contrast: 'Title' (no solid fill behind the text), 'Description' (no solid fill behind the text) (not measurable, check manually) |
| Ruby font (Fira Sans) | ⚠️ Warning | 2 text layers not using Fira Sans: 'Title' Inter, 'Description' Inter |
| Real copy, not placeholders | ⚠️ Warning | 1 text layer uses placeholder copy ('Title'). Use real words such as "Save profile" so examples read like the product |

> AI opinions not available: RubyLint Local has no AI key; Claude in VS Code writes the AI text from aiRequest in the JSON export

## Component Readiness

| Check | Status | Details |
|-------|--------|---------|
| Property configuration | ✅ Pass | Component has configurable properties |

## AI handoff

What reaches AI coding tools through Figma's MCP server. Not part of the audit score.

| Check | Status | Result | Details |
|-------|--------|--------|---------|
| Variables mapped to code | ✅ Pass | 9 of 9 | Every variable has code syntax, so AI tools get your real token names |
| Auto layout | ✅ Pass | 2 of 2 | Every container uses auto layout, which AI tools turn into flexbox |
| Property names | ✅ Pass | Clean | Property and value names carry cleanly into the generated props |
| Usage guidance | ✅ Pass | 1058 chars | The description says when and how to use it, and AI tools receive it as instructions |
| Detached copies | ✅ Pass | None | No detached copies on this page |
| Code Connect | ℹ️ Not checked | Not checked | Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode. |

## AI Review

_The AI model's read of this component: an opinion, not a measurement._

**What AI reads well:**
- Has component description for better MCP/AI context
- Has 2 configurable properties
- Uses design tokens for consistency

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

---

*Generated by RubyLint Local on 08/12/2026*

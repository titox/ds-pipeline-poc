# Avatar Group

> **Audit score: 100/100**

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

## Design System Adoption

| Criterion | Score | Basis |
|-----------|-------|-------|
| Reuse | 1/3: One-off use | suggested: No instances on this page. |
| Pattern Strength | 3/3: Clear, reusable pattern with variants | suggested: 1 variant axis and 5 component properties. |
| System Fit | 2/3: Could fit with some adjustments | suggested: Similar to "Avatar". |
| Value | - | not scored |
| Evidence | - | not scored |

**Total: incomplete**. Still to score: Value, Evidence

## Variants

<table>
<thead><tr><th>Variant group</th><th>Options</th></tr></thead>
<tbody>
<tr><td>Spacing</td><td><code>Overlap</code> <code>Spaced</code></td></tr>
</tbody>
</table>

## Properties

<table>
<thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Required</th><th>Description</th></tr></thead>
<tbody>
<tr><td>Show Overflow</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>-</td></tr>
<tr><td>Number</td><td><code>TEXT</code></td><td><code>+1</code></td><td>No</td><td>-</td></tr>
<tr><td>Avatars</td><td><code>SLOT</code></td><td><code>Default</code></td><td>No</td><td>-</td></tr>
<tr><td>Avatars2</td><td><code>SLOT</code></td><td><code>Default</code></td><td>No</td><td>-</td></tr>
<tr><td>Max</td><td><code>TEXT</code></td><td><code>3</code></td><td>No</td><td>-</td></tr>
<tr><td>Spacing</td><td><code>VARIANT</code></td><td><code>Spaced</code></td><td>No</td><td>-</td></tr>
</tbody>
</table>

## Property Quick Reference

<table>
<thead><tr><th>Property</th><th>Values</th><th>Default</th></tr></thead>
<tbody>
<tr><td>Show Overflow</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>Number</td><td><code>+1</code></td><td><code>+1</code></td></tr>
<tr><td>Avatars</td><td><code>Property value</code></td><td><code>Default</code></td></tr>
<tr><td>Avatars2</td><td><code>Property value</code></td><td><code>Default</code></td></tr>
<tr><td>Max</td><td><code>3</code></td><td><code>3</code></td></tr>
<tr><td>Spacing</td><td><code>Overlap</code> <code>Spaced</code></td><td><code>Spaced</code></td></tr>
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
- <span class="swatch" style="background:#f5f5f5"></span>`Background/Default/Secondary` → #f5f5f5 (Using Background/Default/Secondary token)
- <span class="swatch" style="background:#1e1e1e"></span>`Text/Default/Default` → #1e1e1e (Using Text/Default/Default token)

### Spacing

**Tokens in use:**
- `Space/200` → 8px (Using Space/200 token)
- `Space/Negative 200` → -8px (Using Space/Negative 200 token)
- `Icon/Large` → 40px (Using Icon/Large token)
- `Space/100` → 4px (Using Space/100 token)

### Typography

**Tokens in use:**
- `Body Small` → unresolved (Using Body Small token)
- `Body/Font Family` → Inter (Using Body/Font Family token)
- `Body/Font Weight Regular` → 400 (Using Body/Font Weight Regular token)
- `Body/Size Small` → 14px (Using Body/Size Small token)

### Effects

**Tokens in use:**
- `Drop Shadow/200` → unresolved (Using Drop Shadow/200 token)
- <span class="swatch" style="background:#0c0c0d"></span>`Black/100` → #0c0c0d (Using Black/100 token)
- <span class="swatch" style="background:#0c0c0d"></span>`Black/200` → #0c0c0d (Using Black/200 token)
- `Depth/0` → 0 (Using Depth/0 token)
- `Depth/025` → 1 (Using Depth/025 token)
- `Depth/100` → 4 (Using Depth/100 token)

### Borders

**Tokens in use:**
- `Radius/Full` → 9999px (Using Radius/Full token)
- `Radius/200` → 8px (Using Radius/200 token)

## Accessibility

### Accessibility Audit

| Check | Status | Details |
|-------|--------|---------|
| Minimum font size | ✅ Pass | Smallest text is 14px, meets readability guidelines |
| Color contrast | ✅ Pass | Lowest contrast ratio is 15.3:1, meets WCAG AA (4.5:1). 2 text layers measured, disabled variants excluded. |

## Web · WCAG 2.2 + Ruby DS review

**Score:** 9.5/11 (86%)

| Rule | Status | Details |
|------|--------|---------|
| Body ≥ 16px, nothing < 12px | ⚠️ Warning | Largest text is 14px; web body text should be 16px |
| Ruby font (Fira Sans) | ⚠️ Warning | 2 text layers not using Fira Sans: 'Initials' Inter, 'Initials' Inter |
| Spacing on Ruby spacing scale | ⚠️ Warning | 3 layers off the Ruby spacing scale: 'Avatars' padding 0/0/0/0, gap -8, 'Overflow' padding 4/4/4/4, gap 10, 'Overflow' padding 4/4/4/4, gap 10 |

> AI opinions not available: RubyLint Local has no AI key; Claude in VS Code writes the AI text from aiRequest in the JSON export

## Component Readiness

| Check | Status | Details |
|-------|--------|---------|
| Property configuration | ✅ Pass | Component has configurable properties |

## AI handoff

What reaches AI coding tools through Figma's MCP server. Not part of the audit score.

| Check | Status | Result | Details |
|-------|--------|--------|---------|
| Variables mapped to code | ✅ Pass | 17 of 17 | Every variable has code syntax, so AI tools get your real token names |
| Auto layout | ✅ Pass | 4 of 4 | Every container uses auto layout, which AI tools turn into flexbox |
| Property names | ✅ Pass | Clean | Property and value names carry cleanly into the generated props |
| Usage guidance | ✅ Pass | 1270 chars | The description says when and how to use it, and AI tools receive it as instructions |
| Detached copies | ✅ Pass | None | No detached copies on this page |
| Code Connect | ℹ️ Not checked | Not checked | Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode. |

## AI Review

_The AI model's read of this component: an opinion, not a measurement._

**What AI reads well:**
- Has component description for better MCP/AI context
- Has 6 configurable properties
- Uses design tokens for consistency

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

---

*Generated by RubyLint Local on 08/12/2026*

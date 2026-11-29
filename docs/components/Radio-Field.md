# Radio Field

> **Audit score: 97/100**

A single radio choice with a label, an optional description line and an optional error line, drawn as ten variants across five states and two value types.

### Purpose

Lets a person pick one option from a set of mutually exclusive choices, with each instance representing one option in that set and supporting text available when the label alone is not enough.

### Behaviour

Default, Hover, Focus, Disabled and Error states are drawn. Hover changes the radio fill, using Background/Brand/Secondary Hover when checked and Background/Default/Default Hover when unchecked. Focus adds a ring built from Stroke/Focus Ring and Border/Focus/Default. Disabled swaps fill, border, icon and text to their disabled tokens. Error recolours the radio border with Border/Danger/Default and shows the error line in Text/Danger/Default. Checked and Unchecked are a design-file property only, the component does not toggle its own selection.

### Composition

No nested component instances were detected. Each variant is built from plain frames and text, a Checkbox and Label row holding the Radio frame and Label text, a Description Row holding a Space spacer and Description text, and an Error Row, hidden by default, holding a Space spacer and Error text. AI code generators should still check the development codebase for an existing radio input, label and helper text primitive before writing new ones.

### Usage

Use for one-of-many selection where every option stays visible on screen. Use a checkbox field when more than one answer can be picked, and a select when the list runs long. Turn Has Description off when the label is clear on its own, so the spacer row does not leave dead space.

### Code Generation Notes

Render a native input of type radio with a shared name attribute per group, and bind the label with a for attribute or a wrapping label. Attach the description with aria-describedby. Do not model Checked as a prop on the field, derive it from the group value. Hover and Focus should come from CSS pseudo-classes, with :focus-visible so the ring only appears for keyboard users. Disabled must set the disabled attribute, not only the disabled colour tokens. Error sets aria-invalid and reveals the Error text when Has Error is on. Arrow key roving focus inside the group is standard radio behaviour and is not drawn in the file.

## Design System Adoption

| Criterion | Score | Basis |
|-----------|-------|-------|
| Reuse | 2/3: Used in a few places | suggested: 10 instances on this page. Cross-team reuse can't be seen from the file, so confirm 3 yourself. |
| Pattern Strength | 3/3: Clear, reusable pattern with variants | suggested: 2 variant axes and 5 component properties. |
| System Fit | 3/3: Clearly extends and improves the system | suggested: No overlap with the 11 other local components. Library components aren't checked. |
| Value | - | not scored |
| Evidence | - | not scored |

**Total: incomplete**. Still to score: Value, Evidence

## Variants

<table>
<thead><tr><th>Variant group</th><th>Options</th></tr></thead>
<tbody>
<tr><td>State</td><td><code>Default</code> <code>Disabled</code> <code>Hover</code> <code>Focus</code> <code>Error</code></td></tr>
<tr><td>Value Type</td><td><code>Unchecked</code> <code>Checked</code></td></tr>
</tbody>
</table>

## Properties

<table>
<thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Required</th><th>Description</th></tr></thead>
<tbody>
<tr><td>Has Description</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>Shows or hides the description row under the label</td></tr>
<tr><td>Description</td><td><code>TEXT</code></td><td><code>Description</code></td><td>No</td><td>Supporting text shown under the label when needed</td></tr>
<tr><td>Label</td><td><code>TEXT</code></td><td><code>Label</code></td><td>No</td><td>The main text naming the radio option</td></tr>
<tr><td>Has Error</td><td><code>BOOLEAN</code></td><td><code>false</code></td><td>No</td><td>Shows or hides the error row and triggers error colouring</td></tr>
<tr><td>Error</td><td><code>TEXT</code></td><td><code>Error</code></td><td>No</td><td>Error message shown under the description when Has Error is on</td></tr>
<tr><td>State</td><td><code>VARIANT</code></td><td><code>Default</code></td><td>No</td><td>Visual state of the radio field</td></tr>
<tr><td>Value Type</td><td><code>VARIANT</code></td><td><code>Checked</code></td><td>No</td><td>Design-file representation of checked or unchecked, not bound to real selection logic</td></tr>
</tbody>
</table>

## Property Quick Reference

<table>
<thead><tr><th>Property</th><th>Values</th><th>Default</th></tr></thead>
<tbody>
<tr><td>Has Description</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>Description</td><td><code>Description</code></td><td><code>Description</code></td></tr>
<tr><td>Label</td><td><code>Label</code></td><td><code>Label</code></td></tr>
<tr><td>Has Error</td><td><code>true</code> <code>false</code></td><td><code>false</code></td></tr>
<tr><td>Error</td><td><code>Error</code></td><td><code>Error</code></td></tr>
<tr><td>State</td><td><code>Default</code> <code>Disabled</code> <code>Hover</code> <code>Focus</code> <code>Error</code></td><td><code>Default</code></td></tr>
<tr><td>Value Type</td><td><code>Unchecked</code> <code>Checked</code></td><td><code>Checked</code></td></tr>
</tbody>
</table>

## States

- ✅ `Default`
- ✅ `Disabled`
- ✅ `Hover`
- ✅ `Focus`
- ✅ `Error`

## Design Tokens

| Metric | Count |
|--------|-------|
| Total items | 25 |
| Design tokens | 25 |
| Hard-coded values | 0 |

### Colours

**Tokens in use:**
- <span class="swatch" style="background:#e6e6e6"></span>`Background/Brand/Secondary` → #e6e6e6 (Using Background/Brand/Secondary token)
- <span class="swatch" style="background:#2c2c2c"></span>`Border/Brand/Default` → #2c2c2c (Using Border/Brand/Default token)
- <span class="swatch" style="background:#1e1e1e"></span>`Icon/Brand/On Brand Secondary` → #1e1e1e (Using Icon/Brand/On Brand Secondary token)
- <span class="swatch" style="background:#1e1e1e"></span>`Text/Default/Default` → #1e1e1e (Using Text/Default/Default token)
- <span class="swatch" style="background:#757575"></span>`Text/Default/Secondary` → #757575 (Using Text/Default/Secondary token)
- <span class="swatch" style="background:#900b09"></span>`Text/Danger/Default` → #900b09 (Using Text/Danger/Default token)
- <span class="swatch" style="background:#ffffff"></span>`Background/Default/Default` → #ffffff (Using Background/Default/Default token)
- <span class="swatch" style="background:#757575"></span>`Border/Brand/Tertiary` → #757575 (Using Border/Brand/Tertiary token)
- <span class="swatch" style="background:#f5f5f5"></span>`Icon/Brand/On Brand` → #f5f5f5 (Using Icon/Brand/On Brand token)
- <span class="swatch" style="background:#d9d9d9"></span>`Background/Disabled/Default` → #d9d9d9 (Using Background/Disabled/Default token)
- <span class="swatch" style="background:#b3b3b3"></span>`Border/Disabled/default` → #b3b3b3 (Using Border/Disabled/default token)
- <span class="swatch" style="background:#b3b3b3"></span>`Icon/Disabled/Default` → #b3b3b3 (Using Icon/Disabled/Default token)
- <span class="swatch" style="background:#b3b3b3"></span>`Text/Disabled/Default` → #b3b3b3 (Using Text/Disabled/Default token)
- <span class="swatch" style="background:#d9d9d9"></span>`Background/Brand/Secondary Hover` → #d9d9d9 (Using Background/Brand/Secondary Hover token)
- <span class="swatch" style="background:#f5f5f5"></span>`Background/Default/Default Hover` → #f5f5f5 (Using Background/Default/Default Hover token)
- <span class="swatch" style="background:#ec221f"></span>`Border/Focus/Default` → #ec221f (Using Border/Focus/Default token)
- <span class="swatch" style="background:#900b09"></span>`Border/Danger/Default` → #900b09 (Using Border/Danger/Default token)

### Spacing

**Tokens in use:**
- `Space/300` → 12px (Using Space/300 token)

### Typography

**Tokens in use:**
- `Body Base` → unresolved (Using Body Base token)
- `Body/Font Family` → Inter (Using Body/Font Family token)
- `Body/Font Weight Regular` → 400 (Using Body/Font Weight Regular token)
- `Body/Size Medium` → 16px (Using Body/Size Medium token)

### Borders

**Tokens in use:**
- `Stroke/Border` → 1px (Using Stroke/Border token)
- `Radius/Full` → 9999px (Using Radius/Full token)
- `Stroke/Focus Ring` → 2px (Using Stroke/Focus Ring token)

## Accessibility · ARIA

<table>
<thead><tr><th>Item</th><th>Element</th><th>Role</th><th>States → ARIA</th><th>Keyboard</th><th>Accessible name</th></tr></thead>
<tbody>
<tr><td>Radio Field</td><td><code>&lt;input type=&quot;checkbox|radio&quot;&gt;</code></td><td>checkbox, radio, or switch (role=&quot;switch&quot;)</td><td>Selected → <code>checked</code> / <code>aria-checked</code>=&quot;true|false|mixed&quot;<br>Disabled → <code>disabled</code></td><td>Space toggles; radios move with arrow keys</td><td><code>&lt;label for&gt;</code> wrapping or pointing at the input</td></tr>
</tbody>
</table>

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## Accessibility

### Accessibility Audit

| Check | Status | Details |
|-------|--------|---------|
| Touch target size | ✅ Pass | 120×44px meets the 44×44 touch size as well as the WCAG minimum (smallest variant: "State=Default, Value Type=Checked") |
| Focus state | ✅ Pass | Component has a focus state for keyboard navigation |
| Minimum font size | ✅ Pass | Smallest text is 16px, meets readability guidelines |
| Color contrast | ⚠️ Warning | Every text layer sits on a transparent background, so contrast depends on where the component is placed. Check it in context. |

## Web · WCAG 2.2 + Ruby DS review

**Score:** 12.5/14 (89%)

| Rule | Status | Details |
|------|--------|---------|
| Text contrast ≥ 4.5:1 (3:1 large) | ⚠️ Warning | 20 text layers with unmeasurable contrast: 'Label' (no solid fill behind the text), 'Description' (no solid fill behind the text), 'Label' (no solid fill behind the text), … (not measurable, check manually) |
| Ruby font (Fira Sans) | ⚠️ Warning | 20 text layers not using Fira Sans: 'Label' Inter, 'Description' Inter, 'Label' Inter, … |
| Real copy, not placeholders | ⚠️ Warning | 10 text layers use placeholder copy ('Label'). Use real words such as "Save profile" so examples read like the product |

### AI opinion (not scored)

- **Clear headings and structure** (warning): Group related radio fields under a fieldset with a legend so the set reads as one logical question.
- **Not colour alone** (warning): Error state relies mainly on border colour, add the error text as the primary signal rather than colour alone.
- **Links vs buttons** (pass): The component renders as a form input, not a navigational element, so no link-versus-button conflict exists.
- **Works at narrow widths** (pass): Label, description and error text can wrap, so the row should reflow cleanly on narrow viewports.

## Component Readiness

| Check | Status | Details |
|-------|--------|---------|
| Property configuration | ✅ Pass | Component has configurable properties |

## AI handoff

What reaches AI coding tools through Figma's MCP server. Not part of the audit score.

| Check | Status | Result | Details |
|-------|--------|--------|---------|
| Variables mapped to code | ✅ Pass | 25 of 25 | Every variable has code syntax, so AI tools get your real token names |
| Auto layout | ✅ Pass | 40 of 40 | Every container uses auto layout, which AI tools turn into flexbox |
| Property names | ✅ Pass | Clean | Property and value names carry cleanly into the generated props |
| Usage guidance | ✅ Pass | 2410 chars | The description says when and how to use it, and AI tools receive it as instructions |
| Annotations | ✅ Pass | 1 | 1 layer has annotations explaining behaviour the visuals can't show |
| Detached copies | ✅ Pass | None | No detached copies on this page |
| Code Connect | ℹ️ Not checked | Not checked | Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode. |

## AI Review

_The AI model's read of this component: an opinion, not a measurement._

**What AI reads well:**
- Has component description for better MCP/AI context
- Has 7 configurable properties
- Uses design tokens for consistency

---

*Generated by RubyLint 3 on 29/11/2026*

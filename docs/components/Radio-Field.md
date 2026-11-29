# Radio Field

> **Audit score: 97/100**

A single radio option with a label, an optional description line and an optional error line, shown across five states and two value types. It is used inside a group of mutually exclusive choices.

### Purpose

Lets a person pick one option from a set where every choice stays visible on screen. Each instance represents one option, with description text available when the label alone does not explain the choice.

### Behaviour

Default, Hover, Focus, Disabled and Error are all drawn. Hover swaps the radio fill using Background/Brand/Secondary Hover when checked and Background/Default/Default Hover when unchecked. Focus adds a ring from Stroke/Focus Ring and Border/Focus/Default. Disabled swaps fill, border, icon and text to the Disabled token set. Error recolours the border with Border/Danger/Default and shows the error line in Text/Danger/Default. Checked and Unchecked are a design-file property only, the component itself does not handle selection logic.

### Composition

No nested component instances were found. Each variant is built from plain frames and text layers, a Checkbox and Label row holding the Radio frame and Label text, a Description Row with a Space spacer and Description text, and a hidden-by-default Error Row with a Space spacer and Error text. AI code generators should check the codebase for an existing radio input, label and helper text primitive before building new ones.

### Usage

Use for one-of-many selection where all options should stay visible at once. Use a checkbox field instead when more than one answer can be chosen, and a select when the option list gets long. Turn Has Description off when the label alone is clear, so the spacer row doesn't leave dead space.

### Code Generation Notes

Render a native input of type radio with a shared name attribute per group, bind the label with a for attribute or wrap it, and attach the description with aria-describedby. Checked should be derived from group state, not set as a prop. Hover and Focus should rely on CSS pseudo-classes, with :focus-visible so the ring only shows for keyboard users. Disabled must set the disabled attribute as well as the disabled tokens. Error sets aria-invalid and reveals the Error text when Has Error is on. Arrow key roving focus within the group is standard radio behaviour and isn't shown in the file.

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
<tr><td>Description</td><td><code>TEXT</code></td><td><code>Description</code></td><td>No</td><td>Supporting text shown under the label</td></tr>
<tr><td>Label</td><td><code>TEXT</code></td><td><code>Label</code></td><td>No</td><td>The main text identifying the option</td></tr>
<tr><td>Has Error</td><td><code>BOOLEAN</code></td><td><code>false</code></td><td>No</td><td>Shows or hides the error row under the description</td></tr>
<tr><td>Error</td><td><code>TEXT</code></td><td><code>Error</code></td><td>No</td><td>Error message shown when Has Error is on</td></tr>
<tr><td>State</td><td><code>VARIANT</code></td><td><code>Default</code></td><td>No</td><td>Visual state of the radio field</td></tr>
<tr><td>Value Type</td><td><code>VARIANT</code></td><td><code>Checked</code></td><td>No</td><td>Whether the radio is checked or unchecked, a design-file only property</td></tr>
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

- **Clear headings and structure** (warning): The component covers one option only, confirm the surrounding group uses a fieldset and legend so the whole set reads as one question.
- **Links vs buttons** (pass): This is a form input, not a link or button, so no labelling conflict applies here.
- **Works at narrow widths** (pass): Label, description and error text sit in a single column and should wrap fine at 320px width.
- **Not colour alone** (pass): Error state pairs a border colour change with visible error text, so meaning isn't carried by colour alone.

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

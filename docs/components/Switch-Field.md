# Switch Field

> **Audit score: 97/100**

A labelled on/off switch with an optional description line, covering four states and two values in eight variants.

### Purpose

Lets a person turn a single setting on or off, with the switch sitting in a row next to its label and an optional description underneath.

### Behaviour

The whole field responds to interaction. Hover changes the track fill using Background/Brand/Hover when checked or Background/Default/Default Hover when unchecked. Focus adds a Stroke/Focus Ring around the control. Disabled swaps text, track, border and knob to the disabled colour set and blocks input. Toggling moves the knob and flips the track between Background/Brand/Default and Background/Default/Default immediately, with no submit step.

### Composition

No nested component instances were detected. Each variant is built from a Checkbox and Label frame holding a Label text layer and a Switch frame with one knob child, plus a Description text layer below. AI code generators should check the codebase for an existing Switch or Toggle primitive and a form field wrapper before rebuilding the track and knob.

### Usage

Use for settings that apply straight away, such as notifications or visibility. Use a Checkbox Field when the choice is part of a submitted form or when several options can be selected from a list, and use radio buttons for mutually exclusive choices. Turn off Has Description when the label is self-explanatory, and turn off Has Label only when an adjacent element already names the setting.

### Code Generation Notes

Render as input type=checkbox with role=switch or the platform switch control, not a styled div. Tie the Label to the input with a for/id pair and point aria-describedby at the Description. Hover and Focus are CSS states, not props, so only Disabled and the checked value should be exposed as real props. Focus must be reachable by keyboard and toggle with Space. The Disabled variant should set the disabled attribute rather than only changing colour. Keep the track pill shape with Radius/Full and the row gap with Space/300.

## Design System Adoption

| Criterion | Score | Basis |
|-----------|-------|-------|
| Reuse | 2/3: Used in a few places | set manually |
| Pattern Strength | 3/3: Clear, reusable pattern with variants | suggested: 2 variant axes and 4 component properties. |
| System Fit | 3/3: Clearly extends and improves the system | suggested: No overlap with the 11 other local components. Library components aren't checked. |
| Value | 3/3: Saves time, reduces duplication, or solves a clear problem | set manually |
| Evidence | 3/3: Proven need (multiple teams or repeated implementations) | set manually |

**Total: 14/15** (13–15): Add to the design system

## Variants

<table>
<thead><tr><th>Variant group</th><th>Options</th></tr></thead>
<tbody>
<tr><td>State</td><td><code>Disabled</code> <code>Default</code> <code>Hover</code> <code>Focus</code></td></tr>
<tr><td>Value Type</td><td><code>Unchecked</code> <code>Checked</code></td></tr>
</tbody>
</table>

## Properties

<table>
<thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Required</th><th>Description</th></tr></thead>
<tbody>
<tr><td>Description</td><td><code>TEXT</code></td><td><code>Description</code></td><td>No</td><td>The text content of the Description layer</td></tr>
<tr><td>Has Label</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>Shows or hides the Label text layer</td></tr>
<tr><td>Label</td><td><code>TEXT</code></td><td><code>Label</code></td><td>No</td><td>The text content of the Label layer</td></tr>
<tr><td>Has Description</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>Shows or hides the Description text layer below the field</td></tr>
<tr><td>State</td><td><code>VARIANT</code></td><td><code>Default</code></td><td>No</td><td>Controls the interaction state of the field</td></tr>
<tr><td>Value Type</td><td><code>VARIANT</code></td><td><code>Checked</code></td><td>No</td><td>Controls whether the switch is on or off</td></tr>
</tbody>
</table>

## Property Quick Reference

<table>
<thead><tr><th>Property</th><th>Values</th><th>Default</th></tr></thead>
<tbody>
<tr><td>Description</td><td><code>Description</code></td><td><code>Description</code></td></tr>
<tr><td>Has Label</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>Label</td><td><code>Label</code></td><td><code>Label</code></td></tr>
<tr><td>Has Description</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>State</td><td><code>Disabled</code> <code>Default</code> <code>Hover</code> <code>Focus</code></td><td><code>Default</code></td></tr>
<tr><td>Value Type</td><td><code>Unchecked</code> <code>Checked</code></td><td><code>Checked</code></td></tr>
</tbody>
</table>

## States

- ✅ `Disabled`
- ✅ `Default`
- ✅ `Hover`
- ✅ `Focus`

## Design Tokens

| Metric | Count |
|--------|-------|
| Total items | 23 |
| Design tokens | 23 |
| Hard-coded values | 0 |

### Colours

**Tokens in use:**
- <span class="swatch" style="background:#1e1e1e"></span>`Text/Default/Default` → #1e1e1e (Using Text/Default/Default token)
- <span class="swatch" style="background:#2c2c2c"></span>`Background/Brand/Default` → #2c2c2c (Using Background/Brand/Default token)
- <span class="swatch" style="background:#2c2c2c"></span>`Border/Brand/Default` → #2c2c2c (Using Border/Brand/Default token)
- <span class="swatch" style="background:#f5f5f5"></span>`Icon/Brand/On Brand` → #f5f5f5 (Using Icon/Brand/On Brand token)
- <span class="swatch" style="background:#757575"></span>`Text/Default/Secondary` → #757575 (Using Text/Default/Secondary token)
- <span class="swatch" style="background:#ffffff"></span>`Background/Default/Default` → #ffffff (Using Background/Default/Default token)
- <span class="swatch" style="background:#757575"></span>`Border/Brand/Tertiary` → #757575 (Using Border/Brand/Tertiary token)
- <span class="swatch" style="background:#757575"></span>`Icon/Brand/Tertiary` → #757575 (Using Icon/Brand/Tertiary token)
- <span class="swatch" style="background:#b3b3b3"></span>`Text/Disabled/Default` → #b3b3b3 (Using Text/Disabled/Default token)
- <span class="swatch" style="background:#d9d9d9"></span>`Background/Disabled/Default` → #d9d9d9 (Using Background/Disabled/Default token)
- <span class="swatch" style="background:#b3b3b3"></span>`Border/Disabled/default` → #b3b3b3 (Using Border/Disabled/default token)
- <span class="swatch" style="background:#b3b3b3"></span>`Icon/Disabled/Default` → #b3b3b3 (Using Icon/Disabled/Default token)
- <span class="swatch" style="background:#1e1e1e"></span>`Background/Brand/Hover` → #1e1e1e (Using Background/Brand/Hover token)
- <span class="swatch" style="background:#f5f5f5"></span>`Background/Default/Default Hover` → #f5f5f5 (Using Background/Default/Default Hover token)
- <span class="swatch" style="background:#ec221f"></span>`Border/Focus/Default` → #ec221f (Using Border/Focus/Default token)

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
<tr><td>Switch Field</td><td><code>&lt;input type=&quot;checkbox|radio&quot;&gt;</code></td><td>checkbox, radio, or switch (role=&quot;switch&quot;)</td><td>Selected → <code>checked</code> / <code>aria-checked</code>=&quot;true|false|mixed&quot;<br>Disabled → <code>disabled</code></td><td>Space toggles; radios move with arrow keys</td><td><code>&lt;label for&gt;</code> wrapping or pointing at the input</td></tr>
</tbody>
</table>

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## Accessibility

### Accessibility Audit

| Check | Status | Details |
|-------|--------|---------|
| Touch target size | ✅ Pass | 120×46px meets the 44×44 touch size as well as the WCAG minimum (smallest variant: "State=Default, Value Type=Checked") |
| Focus state | ✅ Pass | Component has a focus state for keyboard navigation |
| Minimum font size | ✅ Pass | Smallest text is 16px, meets readability guidelines |
| Color contrast | ⚠️ Warning | Every text layer sits on a transparent background, so contrast depends on where the component is placed. Check it in context. |

## Web · WCAG 2.2 + Ruby DS review

**Score:** 12/14 (86%)

| Rule | Status | Details |
|------|--------|---------|
| Text contrast ≥ 4.5:1 (3:1 large) | ⚠️ Warning | 16 text layers with unmeasurable contrast: 'Label' (no solid fill behind the text), 'Description' (no solid fill behind the text), 'Label' (no solid fill behind the text), … (not measurable, check manually) |
| Ruby font (Fira Sans) | ⚠️ Warning | 16 text layers not using Fira Sans: 'Label' Inter, 'Description' Inter, 'Label' Inter, … |
| Icon and control sizes on Ruby size scale | ⚠️ Warning | 8 sizes off the Ruby size scale: 'Knob' icon 18×18, 'Knob' icon 18×18, 'Knob' icon 18×18, … |
| Real copy, not placeholders | ⚠️ Warning | 8 text layers use placeholder copy ('Label'). Use real words such as "Save profile" so examples read like the product |

### AI opinion (not scored)

- **Clear headings and structure** (pass): Linking Label via for/id and Description via aria-describedby gives a logical reading order for screen readers.
- **Links vs buttons** (pass): The control is styled and behaves as a switch input, not as a link, so its action is unambiguous.
- **Works at narrow widths** (pass): The row layout with Space/300 gap should reflow label, switch and description at 320px width without clipping.
- **Not colour alone** (pass): Checked state is shown by both track colour and knob position, so meaning does not rely on colour alone.

## Component Readiness

| Check | Status | Details |
|-------|--------|---------|
| Property configuration | ✅ Pass | Component has configurable properties |

## AI handoff

What reaches AI coding tools through Figma's MCP server. Not part of the audit score.

| Check | Status | Result | Details |
|-------|--------|--------|---------|
| Variables mapped to code | ✅ Pass | 23 of 23 | Every variable has code syntax, so AI tools get your real token names |
| Auto layout | ✅ Pass | 16 of 16 | Every container uses auto layout, which AI tools turn into flexbox |
| Property names | ✅ Pass | Clean | Property and value names carry cleanly into the generated props |
| Usage guidance | ✅ Pass | 2332 chars | The description says when and how to use it, and AI tools receive it as instructions |
| Annotations | ✅ Pass | 1 | 1 layer has annotations explaining behaviour the visuals can't show |
| Detached copies | ✅ Pass | None | No detached copies on this page |
| Code Connect | ℹ️ Not checked | Not checked | Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode. |

## AI Review

_The AI model's read of this component: an opinion, not a measurement._

**What AI reads well:**
- Has component description for better MCP/AI context
- Has 6 configurable properties
- Uses design tokens for consistency

---

*Generated by RubyLint 3 on 29/11/2026*

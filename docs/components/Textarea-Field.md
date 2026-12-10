# Textarea Field

> **Audit score: 97/100**

Textarea Field lets people type text that runs over several lines. It has an optional label, description and hint, five states (Default, Hover, Focus, Error, Disabled) and shows either a value or a placeholder.

### Purpose

A form field for longer text, such as a message or a note. The text box has a drag handle, so the box can be made taller.

### Behaviour

Focus gives the text box a thicker focus border. Hover gives the text box a darker border. Error gives the box a danger border and shows the hint in danger text. Disabled greys out the label, the box and its text, and the field cannot be typed in.

### Composition

A label, a description, a text box with the value and a drag handle, and a hint below the box. There are no nested component instances.

### Usage

Always give the field a label, so people know what to write. Use the description for extra help that people need before they start typing. Use the placeholder for an example of the text, never in place of the label. In the Error state, write a hint that says what went wrong and how to fix it.

### Code Generation Notes

Build it on a native textarea element. Connect the label to the textarea, and connect the description and the hint with aria-describedby. Set aria-invalid in the Error state and the disabled attribute in the Disabled state. The drag handle stands for the browser's own vertical resize.

## Design System Adoption

| Criterion | Score | Basis |
|-----------|-------|-------|
| Reuse | 1/3: One-off use | suggested: No instances on this page. |
| Pattern Strength | 3/3: Clear, reusable pattern with variants | suggested: 2 variant axes and 8 component properties. |
| System Fit | 3/3: Clearly extends and improves the system | suggested: No overlap with the 11 other local components. Library components aren't checked. |
| Value | - | not scored |
| Evidence | - | not scored |

**Total: incomplete**. Still to score: Value, Evidence

## Variants

<table>
<thead><tr><th>Variant group</th><th>Options</th></tr></thead>
<tbody>
<tr><td>State</td><td><code>Default</code> <code>Error</code> <code>Disabled</code> <code>Hover</code> <code>Focus</code></td></tr>
<tr><td>Value Type</td><td><code>Default</code> <code>Placeholder</code></td></tr>
</tbody>
</table>

## Properties

<table>
<thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Required</th><th>Description</th></tr></thead>
<tbody>
<tr><td>Has Label</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>-</td></tr>
<tr><td>Has Error</td><td><code>BOOLEAN</code></td><td><code>false</code></td><td>No</td><td>-</td></tr>
<tr><td>Label</td><td><code>TEXT</code></td><td><code>Label</code></td><td>No</td><td>-</td></tr>
<tr><td>Error</td><td><code>TEXT</code></td><td><code>Hint</code></td><td>No</td><td>-</td></tr>
<tr><td>Description</td><td><code>TEXT</code></td><td><code>Description</code></td><td>No</td><td>-</td></tr>
<tr><td>Has Description</td><td><code>BOOLEAN</code></td><td><code>false</code></td><td>No</td><td>-</td></tr>
<tr><td>Value</td><td><code>TEXT</code></td><td><code>Value</code></td><td>No</td><td>-</td></tr>
<tr><td>Is Resizable</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>-</td></tr>
<tr><td>State</td><td><code>VARIANT</code></td><td><code>Default</code></td><td>No</td><td>-</td></tr>
<tr><td>Value Type</td><td><code>VARIANT</code></td><td><code>Default</code></td><td>No</td><td>-</td></tr>
</tbody>
</table>

## Property Quick Reference

<table>
<thead><tr><th>Property</th><th>Values</th><th>Default</th></tr></thead>
<tbody>
<tr><td>Has Label</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>Has Error</td><td><code>true</code> <code>false</code></td><td><code>false</code></td></tr>
<tr><td>Label</td><td><code>Label</code></td><td><code>Label</code></td></tr>
<tr><td>Error</td><td><code>Hint</code></td><td><code>Hint</code></td></tr>
<tr><td>Description</td><td><code>Description</code></td><td><code>Description</code></td></tr>
<tr><td>Has Description</td><td><code>true</code> <code>false</code></td><td><code>false</code></td></tr>
<tr><td>Value</td><td><code>Value</code></td><td><code>Value</code></td></tr>
<tr><td>Is Resizable</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>State</td><td><code>Default</code> <code>Error</code> <code>Disabled</code> <code>Hover</code> <code>Focus</code></td><td><code>Default</code></td></tr>
<tr><td>Value Type</td><td><code>Default</code> <code>Placeholder</code></td><td><code>Default</code></td></tr>
</tbody>
</table>

## States

- ✅ `Default`
- ✅ `Error`
- ✅ `Disabled`
- ✅ `Hover`
- ✅ `Focus`

## Design Tokens

| Metric | Count |
|--------|-------|
| Total items | 24 |
| Design tokens | 24 |
| Hard-coded values | 0 |

### Colours

**Tokens in use:**
- <span class="swatch" style="background:#1e1e1e"></span>`Text/Default/Default` → #1e1e1e (Using Text/Default/Default token)
- <span class="swatch" style="background:#757575"></span>`Text/Default/Secondary` → #757575 (Using Text/Default/Secondary token)
- <span class="swatch" style="background:#ffffff"></span>`Background/Default/Default` → #ffffff (Using Background/Default/Default token)
- <span class="swatch" style="background:#757575"></span>`Border/Default/Secondary` → #757575 (Using Border/Default/Secondary token)
- <span class="swatch" style="background:#757575"></span>`Icon/Default/Secondary` → #757575 (Using Icon/Default/Secondary token)
- <span class="swatch" style="background:#900b09"></span>`Border/Danger/Default` → #900b09 (Using Border/Danger/Default token)
- <span class="swatch" style="background:#900b09"></span>`Text/Danger/Default` → #900b09 (Using Text/Danger/Default token)
- <span class="swatch" style="background:#b3b3b3"></span>`Text/Disabled/Default` → #b3b3b3 (Using Text/Disabled/Default token)
- <span class="swatch" style="background:#d9d9d9"></span>`Background/Disabled/Default` → #d9d9d9 (Using Background/Disabled/Default token)
- <span class="swatch" style="background:#b3b3b3"></span>`Border/Disabled/Default` → #b3b3b3 (Using Border/Disabled/Default token)
- <span class="swatch" style="background:#b3b3b3"></span>`Icon/Disabled/On Disabled` → #b3b3b3 (Using Icon/Disabled/On Disabled token)
- <span class="swatch" style="background:#b3b3b3"></span>`Icon/Default/Tertiary` → #b3b3b3 (Using Icon/Default/Tertiary token)
- <span class="swatch" style="background:#383838"></span>`Border/Default/Tertiary` → #383838 (Using Border/Default/Tertiary token)
- <span class="swatch" style="background:#ec221f"></span>`Border/Focus/Default` → #ec221f (Using Border/Focus/Default token)

### Spacing

**Tokens in use:**
- `Space/200` → 8px (Using Space/200 token)
- `Space/300` → 12px (Using Space/300 token)
- `Space/400` → 16px (Using Space/400 token)

### Typography

**Tokens in use:**
- `Body Base` → unresolved (Using Body Base token)
- `Body/Font Family` → Inter (Using Body/Font Family token)
- `Body/Font Weight Regular` → 400 (Using Body/Font Weight Regular token)
- `Body/Size Medium` → 16px (Using Body/Size Medium token)

### Borders

**Tokens in use:**
- `Stroke/Border` → 1px (Using Stroke/Border token)
- `Radius/200` → 8px (Using Radius/200 token)
- `Stroke/Focus Ring` → 2px (Using Stroke/Focus Ring token)

## Accessibility · ARIA

<table>
<thead><tr><th>Item</th><th>Element</th><th>Role</th><th>States → ARIA</th><th>Keyboard</th><th>Accessible name</th></tr></thead>
<tbody>
<tr><td>Textarea Field</td><td><code>&lt;input&gt; + &lt;label for&gt;</code></td><td>textbox (implicit)</td><td>Disabled → <code>disabled</code><br>Error → <code>aria-invalid</code>=&quot;true&quot; + <code>aria-describedby</code> → error message id<br>Required → <code>required</code> / <code>aria-required</code>=&quot;true&quot;</td><td>Standard text editing; Tab moves on</td><td><code>&lt;label for&gt;</code> or <code>aria-labelledby</code> (placeholder is not a label)</td></tr>
</tbody>
</table>

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## Accessibility

### Accessibility Audit

| Check | Status | Details |
|-------|--------|---------|
| Touch target size | ✅ Pass | 120×110px meets the 44×44 touch size as well as the WCAG minimum (smallest variant: "State=Default, Value Type=Placeholder") |
| Focus state | ✅ Pass | Component has a focus state for keyboard navigation |
| Minimum font size | ✅ Pass | Smallest text is 16px, meets readability guidelines |
| Color contrast | ✅ Pass | Lowest contrast ratio is 4.6:1, meets WCAG AA (4.5:1). 8 text layers measured, disabled variants excluded. 8 text layers sit on a transparent background, so they depend on where the component is placed and weren't measured. |

## Web · WCAG 2.2 + Ruby DS review

**Score:** 11.5/14 (82%)

| Rule | Status | Details |
|------|--------|---------|
| Text contrast ≥ 4.5:1 (3:1 large) | ❌ Fail | 2 text layers below contrast minimum: 'Value' 1.49:1, 'Value' 1.49:1 |
| Ruby font (Fira Sans) | ⚠️ Warning | 20 text layers not using Fira Sans: 'Label' Inter, 'Value' Inter, 'Label' Inter, … |
| Icon and control sizes on Ruby size scale | ⚠️ Warning | 8 sizes off the Ruby size scale: 'Drag' icon 7×7, 'Drag' icon 7×7, 'Drag' icon 7×7, … |
| Real copy, not placeholders | ⚠️ Warning | 20 text layers use placeholder copy ('Label', 'Value'). Use real words such as "Save profile" so examples read like the product |

## Component Readiness

| Check | Status | Details |
|-------|--------|---------|
| Property configuration | ✅ Pass | Component has configurable properties |
| Text may wrap | ❌ Fail | 40 text layers have a fixed width and a text property, so a longer string wraps and pushes the layout: "Label" (Label, layer 280:14974), "Description" (Description, layer 611:27409), "Value" (Value, layer 565:15352), "Hint" (Error, layer 280:15121), "Label" (Label, layer 589:17839) and 35 more. Hug the width, or truncate or cap the lines. |

## AI handoff

What reaches AI coding tools through Figma's MCP server. Not part of the audit score.

| Check | Status | Result | Details |
|-------|--------|--------|---------|
| Variables mapped to code | ✅ Pass | 24 of 24 | Every variable has code syntax, so AI tools get your real token names |
| Auto layout | ✅ Pass | 20 of 20 | Every container uses auto layout, which AI tools turn into flexbox |
| Property names | ✅ Pass | Clean | Property and value names carry cleanly into the generated props |
| Usage guidance | ✅ Pass | 1364 chars | The description says when and how to use it, and AI tools receive it as instructions |
| Annotations | ⚠️ Warning | None | No annotations. Behaviour like keyboard use, focus order or what happens on click isn't visible in the design, so AI tools have to guess it. |
| Detached copies | ✅ Pass | None | No detached copies on this page |
| Code Connect | ℹ️ Not checked | Not checked | Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode. |

## AI Review

_The AI model's read of this component: an opinion, not a measurement._

**What AI reads well:**
- Has component description for better MCP/AI context
- Has 10 configurable properties
- Uses design tokens for consistency

## Illustrations

### Do and don't

| Do | Don't | Source |
|----|-------|--------|
| Give the field a label that says what to write | Leave the field without a label | Always give the field a label, so people know what to write. |
| Use the placeholder for an example, with a label above | Put the label in the placeholder | Use the placeholder for an example of the text, never in place of the label. |
| Put help people need before typing in the description | Hide that help in the placeholder, where it disappears on typing | Use the description for extra help that people need before they start typing. |
| Say what went wrong and how to fix it | Give a hint that does not say how to fix it | In the Error state, write a hint that says what went wrong and how to fix it. |

### Anatomy

1. **Label (optional):** Says what to write in the field.
2. **Description (optional):** Optional help shown before people start typing.
3. **Textarea:** The text box people type in.
4. **Hint (optional):** Optional text below the box; in the Error state it says what went wrong.

Every pair and the anatomy have a frame and an alternative text.

## AI opinions (answered by Claude in VS Code, 2026-12-10T06:36:41.365Z)

```json
{
  "component": "Textarea Field",
  "description": "Textarea Field lets people type text that runs over several lines. It has an optional label, description and hint, five states (Default, Hover, Focus, Error, Disabled) and shows either a value or a placeholder.\n\nPURPOSE: A form field for longer text, such as a message or a note. The text box has a drag handle, so the box can be made taller.\n\nBEHAVIOUR: Focus gives the text box a thicker focus border. Hover gives the text box a darker border. Error gives the box a danger border and shows the hint in danger text. Disabled greys out the label, the box and its text, and the field cannot be typed in.\n\nCOMPOSITION: A label, a description, a text box with the value and a drag handle, and a hint below the box. There are no nested component instances.\n\nUSAGE: Always give the field a label, so people know what to write. Use the description for extra help that people need before they start typing. Use the placeholder for an example of the text, never in place of the label. In the Error state, write a hint that says what went wrong and how to fix it.\n\nCODE GENERATION NOTES: Build it on a native textarea element. Connect the label to the textarea, and connect the description and the hint with aria-describedby. Set aria-invalid in the Error state and the disabled attribute in the Disabled state. The drag handle stands for the browser's own vertical resize.",
  "props": [
    {
      "name": "Has Label",
      "type": "BOOLEAN",
      "description": "Shows or hides the label above the text box.",
      "values": [
        "true",
        "false"
      ],
      "default": "true"
    },
    {
      "name": "Label",
      "type": "TEXT",
      "description": "The text of the label.",
      "values": [
        "Label"
      ],
      "default": "Label"
    },
    {
      "name": "Has Description",
      "type": "BOOLEAN",
      "description": "Shows or hides the description between the label and the text box.",
      "values": [
        "true",
        "false"
      ],
      "default": "false"
    },
    {
      "name": "Description",
      "type": "TEXT",
      "description": "The text of the description.",
      "values": [
        "Description"
      ],
      "default": "Description"
    },
    {
      "name": "Value",
      "type": "TEXT",
      "description": "The text inside the text box, either the value or the placeholder.",
      "values": [
        "Value"
      ],
      "default": "Value"
    },
    {
      "name": "Value Type",
      "type": "VARIANT",
      "description": "Shows the text inside the box as a typed value or as a placeholder.",
      "values": [
        "Default",
        "Placeholder"
      ],
      "default": "Default"
    },
    {
      "name": "Has Error",
      "type": "BOOLEAN",
      "description": "Shows or hides the hint below the text box.",
      "values": [
        "true",
        "false"
      ],
      "default": "false"
    },
    {
      "name": "Error",
      "type": "TEXT",
      "description": "The text of the hint below the text box.",
      "values": [
        "Hint"
      ],
      "default": "Hint"
    },
    {
      "name": "State",
      "type": "VARIANT",
      "description": "The interaction state of the field.",
      "values": [
        "Default",
        "Error",
        "Disabled",
        "Hover",
        "Focus"
      ],
      "default": "Default"
    }
  ],
  "states": [
    "Default",
    "Error",
    "Disabled",
    "Hover",
    "Focus"
  ],
  "variants": {
    "State": [
      "Default",
      "Error",
      "Disabled",
      "Hover",
      "Focus"
    ],
    "Value Type": [
      "Default",
      "Placeholder"
    ]
  },
  "tokens": {
    "colors": [
      "Text/Default/Default",
      "Text/Default/Secondary",
      "Background/Default/Default",
      "Border/Default/Default",
      "Text/Default/Tertiary",
      "Icon/Default/Tertiary",
      "Border/Danger/Default",
      "Text/Danger/Default",
      "Text/Disabled/Default",
      "Background/Disabled/Default",
      "Border/Disabled/Default",
      "Icon/Disabled/On Disabled",
      "Border/Focus/Default"
    ],
    "spacing": [
      "Space/200",
      "Space/300",
      "Space/400"
    ],
    "typography": [
      "Body Base",
      "Body/Font Family",
      "Body/Font Weight Regular",
      "Body/Size Medium"
    ],
    "effects": [],
    "borders": [
      "Stroke/Border",
      "Radius/200",
      "Stroke/Focus Ring"
    ]
  },
  "structure": {
    "layers": 6,
    "hasSlots": false,
    "complexity": "medium"
  },
  "recommendedProperties": [
    {
      "name": "Has Character Count",
      "type": "BOOLEAN",
      "description": "Shows how many characters are used out of a limit, which helps when the text has a maximum length.",
      "examples": [
        "true",
        "false"
      ]
    },
    {
      "name": "Required",
      "type": "BOOLEAN",
      "description": "Marks the field as required next to the label, so people know before they submit.",
      "examples": [
        "true",
        "false"
      ]
    }
  ],
  "platformGuidelines": {
    "hig": [
      {
        "ruleId": "hig.ai.hierarchy",
        "status": "pass",
        "suggestion": "The text box is the largest element and the label sits clearly above it."
      },
      {
        "ruleId": "hig.ai.native-patterns",
        "status": "pass",
        "suggestion": "A bordered multi-line field with a label above it fits iOS forms."
      },
      {
        "ruleId": "hig.ai.deference",
        "status": "pass",
        "suggestion": "Decoration is limited to a thin border and a small drag handle."
      },
      {
        "ruleId": "hig.ai.control-choice",
        "status": "warning",
        "suggestion": "iOS text views do not show a drag handle, so hide it on iOS."
      }
    ],
    "m3": [
      {
        "ruleId": "m3.ai.emphasis",
        "status": "pass",
        "suggestion": "The field matches the outlined text field style of Material 3."
      },
      {
        "ruleId": "m3.ai.color-roles",
        "status": "pass",
        "suggestion": "Danger colours are kept for the Error state and its hint."
      },
      {
        "ruleId": "m3.ai.native-patterns",
        "status": "warning",
        "suggestion": "Material 3 puts the label inside the outline, so the label above the box is a departure on Android."
      },
      {
        "ruleId": "m3.ai.hierarchy",
        "status": "pass",
        "suggestion": "The typed value is the most visible text in the field."
      }
    ],
    "web": [
      {
        "ruleId": "web.ai.structure",
        "status": "pass",
        "suggestion": "Label, description, box and hint follow a clear top to bottom reading order."
      },
      {
        "ruleId": "web.ai.link-vs-button",
        "status": "pass",
        "suggestion": "The field has no links or buttons, so nothing can be mistaken for one."
      },
      {
        "ruleId": "web.ai.responsive",
        "status": "warning",
        "suggestion": "The text layers have a fixed width, so check that the field reflows at 320 px wide."
      },
      {
        "ruleId": "web.ai.color-only",
        "status": "pass",
        "suggestion": "The Error state shows a hint as text, so the error is not shown by colour alone."
      }
    ]
  }
}
```

---

*Generated by RubyLint Local on 10/12/2026*

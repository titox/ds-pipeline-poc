# Tag

> **Audit score: 98/100**

Tag is a small label that names a category, keyword or status. It comes in five Schemes (Brand, Neutral, Positive, Danger, Warning), two Variants (Primary and Secondary) and can show a remove icon.

### Purpose

Tag shows a short label, such as a keyword, a filter that is on or a status, inside a coloured container.

### Behaviour

Tag has a Default and a Hover state. When Removable is true, a remove icon sits after the label and lets the person take the tag away.

### Composition

The label is a text layer. The remove icon is an instance of the X icon, in the layer "container". Check the codebase for the existing icon before you create a new one.

### Usage

Keep the label short, one or two words. Choose the Scheme from the meaning of the label: Positive for a good result, Danger for a problem, Warning for something that needs attention, Brand or Neutral for plain categories. Use the same Variant for every tag in a group. Set Removable to false when the person cannot remove the tag.

### Code Generation Notes

Primary uses the filled background of each Scheme and Secondary the lighter one. Hover darkens the background and is not a separate component. The remove icon is a control of its own, so give it an accessible name that includes the label, for example "Remove Design".

Keywords: label, chip, badge

## Design System Adoption

| Criterion | Score | Basis |
|-----------|-------|-------|
| Reuse | 1/3: One-off use | suggested: No instances on this page. |
| Pattern Strength | 3/3: Clear, reusable pattern with variants | suggested: 3 variant axes and 2 component properties. |
| System Fit | 2/3: Could fit with some adjustments | suggested: Similar to "Tag Toggle". |
| Value | - | not scored |
| Evidence | - | not scored |

**Total: incomplete**. Still to score: Value, Evidence

## Variants

<table>
<thead><tr><th>Variant group</th><th>Options</th></tr></thead>
<tbody>
<tr><td>Scheme</td><td><code>Brand</code> <code>Neutral</code> <code>Positive</code> <code>Danger</code> <code>Warning</code></td></tr>
<tr><td>State</td><td><code>Default</code> <code>Hover</code></td></tr>
<tr><td>Variant</td><td><code>Primary</code> <code>Secondary</code></td></tr>
</tbody>
</table>

## Properties

<table>
<thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Required</th><th>Description</th></tr></thead>
<tbody>
<tr><td>Removable</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>-</td></tr>
<tr><td>Label</td><td><code>TEXT</code></td><td><code>Tag</code></td><td>No</td><td>-</td></tr>
<tr><td>Scheme</td><td><code>VARIANT</code></td><td><code>Brand</code></td><td>No</td><td>-</td></tr>
<tr><td>State</td><td><code>VARIANT</code></td><td><code>Default</code></td><td>No</td><td>-</td></tr>
<tr><td>Variant</td><td><code>VARIANT</code></td><td><code>Primary</code></td><td>No</td><td>-</td></tr>
</tbody>
</table>

## Property Quick Reference

<table>
<thead><tr><th>Property</th><th>Values</th><th>Default</th></tr></thead>
<tbody>
<tr><td>Removable</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>Label</td><td><code>Tag</code></td><td><code>Tag</code></td></tr>
<tr><td>Scheme</td><td><code>Brand</code> <code>Neutral</code> <code>Positive</code> <code>Danger</code> <code>Warning</code></td><td><code>Brand</code></td></tr>
<tr><td>State</td><td><code>Default</code> <code>Hover</code></td><td><code>Default</code></td></tr>
<tr><td>Variant</td><td><code>Primary</code> <code>Secondary</code></td><td><code>Primary</code></td></tr>
</tbody>
</table>

## States

- ✅ `Default`
- ✅ `Hover`

## Design Tokens

| Metric | Count |
|--------|-------|
| Total items | 44 |
| Design tokens | 44 |
| Hard-coded values | 0 |

### Colours

**Tokens in use:**
- <span class="swatch" style="background:#2c2c2c"></span>`Background/Brand/Default` → #2c2c2c (Using Background/Brand/Default token)
- <span class="swatch" style="background:#f5f5f5"></span>`Text/Brand/On Brand` → #f5f5f5 (Using Text/Brand/On Brand token)
- <span class="swatch" style="background:#f5f5f5"></span>`Icon/Brand/On Brand` → #f5f5f5 (Using Icon/Brand/On Brand token)
- <span class="swatch" style="background:#1e1e1e"></span>`Background/Brand/Hover` → #1e1e1e (Using Background/Brand/Hover token)
- <span class="swatch" style="background:#f5f5f5"></span>`Background/Brand/Tertiary` → #f5f5f5 (Using Background/Brand/Tertiary token)
- <span class="swatch" style="background:#2c2c2c"></span>`Text/Brand/On Brand Tertiary` → #2c2c2c (Using Text/Brand/On Brand Tertiary token)
- <span class="swatch" style="background:#2c2c2c"></span>`Icon/Brand/On Brand Tertiary` → #2c2c2c (Using Icon/Brand/On Brand Tertiary token)
- <span class="swatch" style="background:#e6e6e6"></span>`Background/Brand/Tertiary Hover` → #e6e6e6 (Using Background/Brand/Tertiary Hover token)
- <span class="swatch" style="background:#c00f0c"></span>`Background/Danger/Default` → #c00f0c (Using Background/Danger/Default token)
- <span class="swatch" style="background:#fee9e7"></span>`Text/Danger/On Danger` → #fee9e7 (Using Text/Danger/On Danger token)
- <span class="swatch" style="background:#fee9e7"></span>`Icon/Danger/On Danger` → #fee9e7 (Using Icon/Danger/On Danger token)
- <span class="swatch" style="background:#900b09"></span>`Background/Danger/Hover` → #900b09 (Using Background/Danger/Hover token)
- <span class="swatch" style="background:#fdd3d0"></span>`Background/Danger/Secondary` → #fdd3d0 (Using Background/Danger/Secondary token)
- <span class="swatch" style="background:#900b09"></span>`Text/Danger/On Danger Secondary` → #900b09 (Using Text/Danger/On Danger Secondary token)
- <span class="swatch" style="background:#900b09"></span>`Icon/Danger/On Danger Secondary` → #900b09 (Using Icon/Danger/On Danger Secondary token)
- <span class="swatch" style="background:#fcb3ad"></span>`Background/Danger/Secondary Hover` → #fcb3ad (Using Background/Danger/Secondary Hover token)
- <span class="swatch" style="background:#008043"></span>`Background/Positive/Default` → #008043 (Using Background/Positive/Default token)
- <span class="swatch" style="background:#ebffee"></span>`Text/Positive/On Positive` → #ebffee (Using Text/Positive/On Positive token)
- <span class="swatch" style="background:#ebffee"></span>`Icon/Positive/On Positive` → #ebffee (Using Icon/Positive/On Positive token)
- <span class="swatch" style="background:#02542d"></span>`Background/Positive/Hover` → #02542d (Using Background/Positive/Hover token)
- <span class="swatch" style="background:#cff7d3"></span>`Background/Positive/Secondary` → #cff7d3 (Using Background/Positive/Secondary token)
- <span class="swatch" style="background:#02542d"></span>`Text/Positive/On Positive Secondary` → #02542d (Using Text/Positive/On Positive Secondary token)
- <span class="swatch" style="background:#02542d"></span>`Icon/Positive/On Positive Secondary` → #02542d (Using Icon/Positive/On Positive Secondary token)
- <span class="swatch" style="background:#aff4c6"></span>`Background/Positive/Secondary Hover` → #aff4c6 (Using Background/Positive/Secondary Hover token)
- <span class="swatch" style="background:#e8b931"></span>`Background/Warning/Default` → #e8b931 (Using Background/Warning/Default token)
- <span class="swatch" style="background:#401b01"></span>`Text/Warning/On Warning` → #401b01 (Using Text/Warning/On Warning token)
- <span class="swatch" style="background:#401b01"></span>`Icon/Warning/On Warning` → #401b01 (Using Icon/Warning/On Warning token)
- <span class="swatch" style="background:#e5a000"></span>`Background/Warning/Hover` → #e5a000 (Using Background/Warning/Hover token)
- <span class="swatch" style="background:#fff1c2"></span>`Background/Warning/Secondary` → #fff1c2 (Using Background/Warning/Secondary token)
- <span class="swatch" style="background:#682d03"></span>`Text/Warning/On Warning Secondary` → #682d03 (Using Text/Warning/On Warning Secondary token)
- <span class="swatch" style="background:#682d03"></span>`Icon/Warning/On Warning Secondary` → #682d03 (Using Icon/Warning/On Warning Secondary token)
- <span class="swatch" style="background:#ffe8a3"></span>`Background/Warning/Secondary Hover` → #ffe8a3 (Using Background/Warning/Secondary Hover token)
- <span class="swatch" style="background:#d9d9d9"></span>`Background/Default/Tertiary` → #d9d9d9 (Using Background/Default/Tertiary token)
- <span class="swatch" style="background:#1e1e1e"></span>`Text/Default/Default` → #1e1e1e (Using Text/Default/Default token)
- <span class="swatch" style="background:#1e1e1e"></span>`Icon/Default/Default` → #1e1e1e (Using Icon/Default/Default token)
- <span class="swatch" style="background:#b3b3b3"></span>`Background/Default/Tertiary Hover` → #b3b3b3 (Using Background/Default/Tertiary Hover token)
- <span class="swatch" style="background:#f5f5f5"></span>`Background/Default/Secondary` → #f5f5f5 (Using Background/Default/Secondary token)
- <span class="swatch" style="background:#e6e6e6"></span>`Background/Default/Secondary Hover` → #e6e6e6 (Using Background/Default/Secondary Hover token)

### Spacing

**Tokens in use:**
- `Space/200` → 8px (Using Space/200 token)

### Typography

**Tokens in use:**
- `Single Line/Body Base` → unresolved (Using Single Line/Body Base token)
- `Body/Font Family` → Inter (Using Body/Font Family token)
- `Body/Font Weight Regular` → 400 (Using Body/Font Weight Regular token)
- `Body/Size Medium` → 16px (Using Body/Size Medium token)

### Borders

**Tokens in use:**
- `Radius/200` → 8px (Using Radius/200 token)

## Accessibility · ARIA

<table>
<thead><tr><th>Item</th><th>Element</th><th>Role</th><th>States → ARIA</th><th>Keyboard</th><th>Accessible name</th></tr></thead>
<tbody>
<tr><td>Tag</td><td><code>&lt;button&gt;</code></td><td>button (filter chip: <code>aria-pressed</code>)</td><td>Selected → <code>aria-pressed</code>=&quot;true&quot;<br>Disabled → <code>disabled</code></td><td>Enter, Space; Delete/Backspace removes an input chip</td><td>Visible chip text</td></tr>
</tbody>
</table>

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## Accessibility

### Accessibility Audit

| Check | Status | Details |
|-------|--------|---------|
| Touch target size | ✅ Pass | 68×32px meets WCAG 2.2 AA (24×24) (smallest variant: "Scheme=Brand, State=Default, Variant=Primary"). It's under 44×44, the size for touch screens: give it a larger hit area in code on touch screens, and note that in an annotation. |
| Focus state | ⚠️ Warning | Add a visible focus state to support keyboard navigation (WCAG 2.4.7) |
| Minimum font size | ✅ Pass | Smallest text is 16px, meets readability guidelines |
| Color contrast | ✅ Pass | Lowest contrast ratio is 4.8:1, meets WCAG AA (4.5:1). 20 text layers measured, disabled variants excluded. |

## Web · WCAG 2.2 + Ruby DS review

**Score:** 12/14 (86%)

| Rule | Status | Details |
|------|--------|---------|
| Hover, Focus and Disabled states | ❌ Fail | Missing state: Focus, Disabled. A visible focus state is required (WCAG 2.4.7) |
| Target size ≥ 24×24px (44 preferred) | ⚠️ Warning | Target 68×32px meets WCAG AA (24px) but not 44px (AAA) |
| Ruby font (Fira Sans) | ⚠️ Warning | 20 text layers not using Fira Sans: 'Tag' Inter, 'Tag' Inter, 'Tag' Inter, … |

## Component Readiness

| Check | Status | Details |
|-------|--------|---------|
| Property configuration | ✅ Pass | Component has configurable properties |

## AI handoff

What reaches AI coding tools through Figma's MCP server. Not part of the audit score.

| Check | Status | Result | Details |
|-------|--------|--------|---------|
| Variables mapped to code | ✅ Pass | 35 of 35 | Every variable has code syntax, so AI tools get your real token names |
| Auto layout | ✅ Pass | 20 of 20 | Every container uses auto layout, which AI tools turn into flexbox |
| Property names | ✅ Pass | Clean | Property and value names carry cleanly into the generated props |
| Usage guidance | ✅ Pass | 1304 chars | The description says when and how to use it, and AI tools receive it as instructions |
| Annotations | ⚠️ Warning | None | No annotations. Behaviour like keyboard use, focus order or what happens on click isn't visible in the design, so AI tools have to guess it. |
| Detached copies | ✅ Pass | None | No detached copies on this page |
| Code Connect | ℹ️ Not checked | Not checked | Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode. |

## AI Review

_The AI model's read of this component: an opinion, not a measurement._

**What AI reads well:**
- Has component description for better MCP/AI context
- Has 5 configurable properties
- Uses design tokens for consistency

## Illustrations

### Do and don't

| Do | Don't | Source |
|----|-------|--------|
| Use a short label of one or two words | Don't write a sentence in a tag | Keep the label short, one or two words. |
| Match the Scheme to the meaning of the label | Don't use a Scheme that contradicts the label | Choose the Scheme from the meaning of the label: Positive for a good result, Danger for a problem, Warning for something that needs attention, Brand or Neutral for plain categories. |
| Use one Variant across a group of tags | Don't mix Primary and Secondary in one group | Use the same Variant for every tag in a group. |

### Anatomy

1. **Tag:** The label: one or two words that name the category, keyword or status.
2. **container (optional):** The remove icon, an instance of the X icon. Shown when Removable is true.

Every pair and the anatomy have a frame and an alternative text.

## AI opinions (answered by Claude in VS Code, 2026-12-10T08:37:40.478Z)

```json
{
  "component": "Tag",
  "description": "Tag is a small label that names a category, keyword or status. It comes in five Schemes (Brand, Neutral, Positive, Danger, Warning), two Variants (Primary and Secondary) and can show a remove icon.\n\nPURPOSE: Tag shows a short label, such as a keyword, a filter that is on or a status, inside a coloured container.\n\nBEHAVIOUR: Tag has a Default and a Hover state. When Removable is true, a remove icon sits after the label and lets the person take the tag away.\n\nCOMPOSITION: The label is a text layer. The remove icon is an instance of the X icon, in the layer \"container\". Check the codebase for the existing icon before you create a new one.\n\nUSAGE: Keep the label short, one or two words. Choose the Scheme from the meaning of the label: Positive for a good result, Danger for a problem, Warning for something that needs attention, Brand or Neutral for plain categories. Use the same Variant for every tag in a group. Set Removable to false when the person cannot remove the tag.\n\nCODE GENERATION NOTES: Primary uses the filled background of each Scheme and Secondary the lighter one. Hover darkens the background and is not a separate component. The remove icon is a control of its own, so give it an accessible name that includes the label, for example \"Remove Design\".",
  "props": [
    {
      "name": "Removable",
      "type": "BOOLEAN",
      "description": "Shows or hides the remove icon after the label.",
      "values": [
        "true",
        "false"
      ],
      "default": "true"
    },
    {
      "name": "Label",
      "type": "TEXT",
      "description": "The text the tag shows.",
      "values": [
        "Tag"
      ],
      "default": "Tag"
    },
    {
      "name": "Scheme",
      "type": "VARIANT",
      "description": "The colour set, chosen from the meaning of the label.",
      "values": [
        "Brand",
        "Neutral",
        "Positive",
        "Danger",
        "Warning"
      ],
      "default": "Brand"
    },
    {
      "name": "State",
      "type": "VARIANT",
      "description": "The interaction state. Hover darkens the background.",
      "values": [
        "Default",
        "Hover"
      ],
      "default": "Default"
    },
    {
      "name": "Variant",
      "type": "VARIANT",
      "description": "The emphasis. Primary uses the filled background, Secondary the lighter one.",
      "values": [
        "Primary",
        "Secondary"
      ],
      "default": "Primary"
    }
  ],
  "states": [
    "Default",
    "Hover"
  ],
  "variants": {
    "Scheme": [
      "Brand",
      "Neutral",
      "Positive",
      "Danger",
      "Warning"
    ],
    "State": [
      "Default",
      "Hover"
    ],
    "Variant": [
      "Primary",
      "Secondary"
    ]
  },
  "tokens": {
    "colors": [
      "Background/Brand/Default",
      "Text/Brand/On Brand",
      "Icon/Brand/On Brand",
      "Background/Brand/Hover",
      "Background/Brand/Tertiary",
      "Text/Brand/On Brand Tertiary",
      "Icon/Brand/On Brand Tertiary",
      "Background/Brand/Tertiary Hover",
      "Background/Danger/Default",
      "Text/Danger/On Danger",
      "Icon/Danger/On Danger",
      "Background/Danger/Hover",
      "Background/Danger/Secondary",
      "Text/Danger/On Danger Secondary",
      "Icon/Danger/On Danger Secondary",
      "Background/Danger/Secondary Hover",
      "Background/Positive/Default",
      "Text/Positive/On Positive",
      "Icon/Positive/On Positive",
      "Background/Positive/Hover",
      "Background/Positive/Secondary",
      "Text/Positive/On Positive Secondary",
      "Icon/Positive/On Positive Secondary",
      "Background/Positive/Secondary Hover",
      "Background/Warning/Default",
      "Text/Warning/On Warning",
      "Icon/Warning/On Warning",
      "Background/Warning/Hover",
      "Background/Warning/Secondary",
      "Text/Warning/On Warning Secondary",
      "Icon/Warning/On Warning Secondary",
      "Background/Warning/Secondary Hover",
      "Background/Default/Tertiary",
      "Text/Default/Default",
      "Icon/Default/Default",
      "Background/Default/Tertiary Hover",
      "Background/Default/Secondary",
      "Background/Default/Secondary Hover"
    ],
    "spacing": [
      "Space/200"
    ],
    "typography": [
      "Single Line/Body Base",
      "Body/Font Family",
      "Body/Font Weight Regular",
      "Body/Size Medium"
    ],
    "effects": [],
    "borders": [
      "Radius/200"
    ]
  },
  "structure": {
    "layers": 3,
    "hasSlots": false,
    "complexity": "low"
  },
  "recommendedProperties": [
    {
      "name": "Size",
      "type": "VARIANT",
      "description": "Tags often sit in dense tables and filter bars, where a smaller size fits better.",
      "examples": [
        "Small",
        "Medium"
      ]
    }
  ],
  "platformGuidelines": {
    "hig": [
      {
        "ruleId": "hig.ai.hierarchy",
        "status": "pass",
        "suggestion": "The label is the dominant element and the remove icon stays secondary."
      },
      {
        "ruleId": "hig.ai.native-patterns",
        "status": "pass",
        "suggestion": "A compact label with a remove icon uses no Android-only patterns."
      },
      {
        "ruleId": "hig.ai.deference",
        "status": "pass",
        "suggestion": "Decoration is limited to a rounded background, so the label stays in front."
      },
      {
        "ruleId": "hig.ai.control-choice",
        "status": "warning",
        "suggestion": "iOS has no tag control, so check the remove icon is not confused with a clear button in search fields."
      }
    ],
    "m3": [
      {
        "ruleId": "m3.ai.emphasis",
        "status": "pass",
        "suggestion": "Primary and Secondary map well to filled and tonal emphasis."
      },
      {
        "ruleId": "m3.ai.color-roles",
        "status": "pass",
        "suggestion": "Positive, Danger and Warning Schemes keep status colours apart from the Brand role."
      },
      {
        "ruleId": "m3.ai.native-patterns",
        "status": "warning",
        "suggestion": "Material uses chips for this, so align naming and the remove behaviour with input chips."
      },
      {
        "ruleId": "m3.ai.hierarchy",
        "status": "pass",
        "suggestion": "The label carries the meaning and the icon is visually lighter."
      }
    ],
    "web": [
      {
        "ruleId": "web.ai.structure",
        "status": "pass",
        "suggestion": "A tag reads as a short inline label in a logical order next to its content."
      },
      {
        "ruleId": "web.ai.link-vs-button",
        "status": "warning",
        "suggestion": "The remove icon is an action, so it needs a button with a name that includes the label."
      },
      {
        "ruleId": "web.ai.responsive",
        "status": "pass",
        "suggestion": "Tags are small and wrap in a group, so they reflow at 320px."
      },
      {
        "ruleId": "web.ai.color-only",
        "status": "warning",
        "suggestion": "Scheme colour signals status, so the label text must say the status as well."
      }
    ]
  }
}
```

---

*Generated by RubyLint Local on 10/12/2026*

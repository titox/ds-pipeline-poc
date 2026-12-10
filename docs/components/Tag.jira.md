# Tag hand-off

Open in Figma: https://www.figma.com/design/huu1as0pMzvGdqqDpQ5JyE/?node-id=56-8830

**Audit score:** 98%

## Summary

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

## Acceptance criteria

- [ ] Variants: Scheme (Brand, Neutral, Positive, Danger, Warning) × State (Default, Hover) × Variant (Primary, Secondary)
- [ ] Properties: Removable, Label, Scheme, State, Variant with the defaults below
- [ ] Tag: states Default, Hover, Focus, Pressed, Disabled, Selected (design missing: Focus, Pressed, Disabled, Selected)
- [ ] Tag uses `<button>`; keyboard Enter, Space; Delete/Backspace removes an input chip
- [ ] Visible focus ring on every interactive element (WCAG 2.4.7)
- [ ] Lowest contrast 4.8:1, WCAG 2.2 AA needs 4.5:1
- [ ] Uses design tokens only, no hard-coded values

## Variants & properties

| Property | Values | Default |
|---|---|---|
| Removable | true, false | true |
| Label | Tag | Tag |
| Scheme | Brand, Neutral, Positive, Danger, Warning | Brand |
| State | Default, Hover | Default |
| Variant | Primary, Secondary | Primary |

## States

**Tag** (Chip)

- Pass: Default
- Pass: Hover
- Missing: Focus. Reached by keyboard or switch control. Needs a clearly visible focus ring (WCAG 2.4.7).
- Missing: Pressed. While tapped or clicked: immediate feedback that the press registered (HIG Pressed, M3 Pressed).
- Missing: Disabled. Not available right now: dimmed (e.g. 40% opacity) and not focusable; explain why nearby if possible.
- Missing: Selected. On, checked or current: must differ from unselected by more than colour (WCAG 1.4.1).

## Tokens

**44 tokens in use · 0 hard-coded values to map**

### Tokens in use

| Category | Token | Value | Property | Source |
|---|---|---|---|---|
| Colours | `Background/Brand/Default` | #2c2c2c | fills | Variable |
| Colours | `Text/Brand/On Brand` | #f5f5f5 | fills | Variable |
| Colours | `Icon/Brand/On Brand` | #f5f5f5 | strokes | Variable |
| Colours | `Background/Brand/Hover` | #1e1e1e | fills | Variable |
| Colours | `Background/Brand/Tertiary` | #f5f5f5 | fills | Variable |
| Colours | `Text/Brand/On Brand Tertiary` | #2c2c2c | fills | Variable |
| Colours | `Icon/Brand/On Brand Tertiary` | #2c2c2c | strokes | Variable |
| Colours | `Background/Brand/Tertiary Hover` | #e6e6e6 | fills | Variable |
| Colours | `Background/Danger/Default` | #c00f0c | fills | Variable |
| Colours | `Text/Danger/On Danger` | #fee9e7 | fills | Variable |
| Colours | `Icon/Danger/On Danger` | #fee9e7 | strokes | Variable |
| Colours | `Background/Danger/Hover` | #900b09 | fills | Variable |
| Colours | `Background/Danger/Secondary` | #fdd3d0 | fills | Variable |
| Colours | `Text/Danger/On Danger Secondary` | #900b09 | fills | Variable |
| Colours | `Icon/Danger/On Danger Secondary` | #900b09 | strokes | Variable |
| Colours | `Background/Danger/Secondary Hover` | #fcb3ad | fills | Variable |
| Colours | `Background/Positive/Default` | #008043 | fills | Variable |
| Colours | `Text/Positive/On Positive` | #ebffee | fills | Variable |
| Colours | `Icon/Positive/On Positive` | #ebffee | strokes | Variable |
| Colours | `Background/Positive/Hover` | #02542d | fills | Variable |
| Colours | `Background/Positive/Secondary` | #cff7d3 | fills | Variable |
| Colours | `Text/Positive/On Positive Secondary` | #02542d | fills | Variable |
| Colours | `Icon/Positive/On Positive Secondary` | #02542d | strokes | Variable |
| Colours | `Background/Positive/Secondary Hover` | #aff4c6 | fills | Variable |
| Colours | `Background/Warning/Default` | #e8b931 | fills | Variable |
| Colours | `Text/Warning/On Warning` | #401b01 | fills | Variable |
| Colours | `Icon/Warning/On Warning` | #401b01 | strokes | Variable |
| Colours | `Background/Warning/Hover` | #e5a000 | fills | Variable |
| Colours | `Background/Warning/Secondary` | #fff1c2 | fills | Variable |
| Colours | `Text/Warning/On Warning Secondary` | #682d03 | fills | Variable |
| Colours | `Icon/Warning/On Warning Secondary` | #682d03 | strokes | Variable |
| Colours | `Background/Warning/Secondary Hover` | #ffe8a3 | fills | Variable |
| Colours | `Background/Default/Tertiary` | #d9d9d9 | fills | Variable |
| Colours | `Text/Default/Default` | #1e1e1e | fills | Variable |
| Colours | `Icon/Default/Default` | #1e1e1e | strokes | Variable |
| Colours | `Background/Default/Tertiary Hover` | #b3b3b3 | fills | Variable |
| Colours | `Background/Default/Secondary` | #f5f5f5 | fills | Variable |
| Colours | `Background/Default/Secondary Hover` | #e6e6e6 | fills | Variable |
| Spacing | `Space/200` | 8px | padding top | Variable |
| Typography | `Single Line/Body Base` | unresolved | text | Style |
| Typography | `Body/Font Family` | Inter | font family | Variable |
| Typography | `Body/Font Weight Regular` | 400 | font weight | Variable |
| Typography | `Body/Size Medium` | 16px | font size | Variable |
| Borders | `Radius/200` | 8px | top left radius | Variable |

## Accessibility · ARIA

| Item | Element | Role | States → ARIA | Keyboard | Accessible name |
|---|---|---|---|---|---|
| Tag | `<button>` | button (filter chip: aria-pressed) | Selected → aria-pressed="true"<br>Disabled → disabled | Enter, Space; Delete/Backspace removes an input chip | Visible chip text |

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## AI handoff

- Annotations: None. No annotations. Behaviour like keyboard use, focus order or what happens on click isn't visible in the design, so AI tools have to guess it.
- Code Connect: Not checked. Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode.

## Open issues

| Platform | Check | Status | Details |
|---|---|---|---|
| Web · WCAG 2.2 + Ruby DS | Hover, Focus and Disabled states | Fail | Missing state: Focus, Disabled. A visible focus state is required (WCAG 2.4.7) |
| Web · WCAG 2.2 + Ruby DS | Target size ≥ 24×24px (44 preferred) | Warning | Target 68×32px meets WCAG AA (24px) but not 44px (AAA) |
| Web · WCAG 2.2 + Ruby DS | Ruby font (Fira Sans) | Warning | 20 text layers not using Fira Sans: 'Tag' Inter, 'Tag' Inter, 'Tag' Inter, … |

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


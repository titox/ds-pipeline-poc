# Textarea Field hand-off

Open in Figma: https://www.figma.com/design/huu1as0pMzvGdqqDpQ5JyE/?node-id=9762-3088

**Audit score:** 97%

## Summary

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

## Acceptance criteria

- [ ] Variants: State (Default, Error, Disabled, Hover, Focus) × Value Type (Default, Placeholder)
- [ ] Properties: Has Label, Has Error, Label, Error, Description, Has Description, Value, Is Resizable, State, Value Type with the defaults below
- [ ] Textarea Field: states Default, Error, Disabled, Hover, Focus, Filled (design missing: Filled)
- [ ] Textarea Field uses `<input> + <label for>`; keyboard Standard text editing; Tab moves on
- [ ] Visible focus ring on every interactive element (WCAG 2.4.7)
- [ ] Lowest contrast 4.6:1, WCAG 2.2 AA needs 4.5:1
- [ ] Uses design tokens only, no hard-coded values

## Variants & properties

| Property | Values | Default |
|---|---|---|
| Has Label | true, false | true |
| Has Error | true, false | false |
| Label | Label | Label |
| Error | Hint | Hint |
| Description | Description | Description |
| Has Description | true, false | false |
| Value | Value | Value |
| Is Resizable | true, false | true |
| State | Default, Error, Disabled, Hover, Focus | Default |
| Value Type | Default, Placeholder | Default |

## States

**Textarea Field** (Text field)

- Pass: Default
- Pass: Error
- Pass: Disabled
- Pass: Hover
- Pass: Focus
- Missing: Filled. Has a value: shows the entered text and how the label/placeholder moves.

## Tokens

**24 tokens in use · 0 hard-coded values to map**

### Tokens in use

| Category | Token | Value | Property | Source |
|---|---|---|---|---|
| Colours | `Text/Default/Default` | #1e1e1e | fills | Variable |
| Colours | `Text/Default/Secondary` | #757575 | fills | Variable |
| Colours | `Background/Default/Default` | #ffffff | fills | Variable |
| Colours | `Border/Default/Secondary` | #757575 | strokes | Variable |
| Colours | `Icon/Default/Secondary` | #757575 | strokes | Variable |
| Colours | `Border/Danger/Default` | #900b09 | strokes | Variable |
| Colours | `Text/Danger/Default` | #900b09 | fills | Variable |
| Colours | `Text/Disabled/Default` | #b3b3b3 | fills | Variable |
| Colours | `Background/Disabled/Default` | #d9d9d9 | fills | Variable |
| Colours | `Border/Disabled/Default` | #b3b3b3 | strokes | Variable |
| Colours | `Icon/Disabled/On Disabled` | #b3b3b3 | fills | Variable |
| Colours | `Icon/Default/Tertiary` | #b3b3b3 | strokes | Variable |
| Colours | `Border/Default/Tertiary` | #383838 | strokes | Variable |
| Colours | `Border/Focus/Default` | #ec221f | strokes | Variable |
| Spacing | `Space/200` | 8px | item spacing | Variable |
| Spacing | `Space/300` | 12px | padding top | Variable |
| Spacing | `Space/400` | 16px | padding right | Variable |
| Typography | `Body Base` | unresolved | text | Style |
| Typography | `Body/Font Family` | Inter | font family | Variable |
| Typography | `Body/Font Weight Regular` | 400 | font weight | Variable |
| Typography | `Body/Size Medium` | 16px | font size | Variable |
| Borders | `Stroke/Border` | 1px | border width | Variable |
| Borders | `Radius/200` | 8px | top left radius | Variable |
| Borders | `Stroke/Focus Ring` | 2px | focus ring width | Variable |

## Accessibility · ARIA

| Item | Element | Role | States → ARIA | Keyboard | Accessible name |
|---|---|---|---|---|---|
| Textarea Field | `<input> + <label for>` | textbox (implicit) | Disabled → disabled<br>Error → aria-invalid="true" + aria-describedby → error message id<br>Required → required / aria-required="true" | Standard text editing; Tab moves on | <label for> or aria-labelledby (placeholder is not a label) |

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## AI handoff

- Annotations: None. No annotations. Behaviour like keyboard use, focus order or what happens on click isn't visible in the design, so AI tools have to guess it.
- Code Connect: Not checked. Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode.

## Open issues

| Platform | Check | Status | Details |
|---|---|---|---|
| Web · WCAG 2.2 + Ruby DS | Text contrast ≥ 4.5:1 (3:1 large) | Fail | 2 text layers below contrast minimum: 'Value' 1.49:1, 'Value' 1.49:1 |
| Web · WCAG 2.2 + Ruby DS | Ruby font (Fira Sans) | Warning | 20 text layers not using Fira Sans: 'Label' Inter, 'Value' Inter, 'Label' Inter, … |
| Web · WCAG 2.2 + Ruby DS | Icon and control sizes on Ruby size scale | Warning | 8 sizes off the Ruby size scale: 'Drag' icon 7×7, 'Drag' icon 7×7, 'Drag' icon 7×7, … |
| Web · WCAG 2.2 + Ruby DS | Real copy, not placeholders | Warning | 20 text layers use placeholder copy ('Label', 'Value'). Use real words such as "Save profile" so examples read like the product |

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


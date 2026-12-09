# Notification hand-off

Open in Figma: https://www.figma.com/design/28ihPotpwxXSMpDSDmai5v/?node-id=124-8256

**Audit score:** 95%

## Summary

Notification shows a short message with a title and body text inside the page. It has two variants, Message and Alert, and can show an icon, an action button and a close button.

### Purpose

Shows a message, an alert or feedback to the user as a callout or banner.

### Behaviour

The close button shows when Dismissible is on. The action button shows when Has Button is on. The icon shows when Has Icon is on.

### Composition

Everything sits inside the Title2 slot: an icon instance (Info by default, swapped with the Icon property), a Stack frame with the Title and Body text and a Button instance, and a close button. Message uses Icon Button for the close button; Alert uses Icon Button Danger. Check the codebase for Button, Icon Button and the icons before building new ones.

### Usage

Use Message for general messages and feedback. Use Alert for a message that needs attention; it uses the Danger colours. Keep the title short and put the detail in the body. Turn off Has Button when there is no action to take.

### Code Generation Notes

Title2 is a slot, so its content can be replaced. In Alert the close button is the danger version of Icon Button. Title and Body have a fixed width in Figma, so long text wraps.

Keywords: message, alert, feedback, callout, banner

## Acceptance criteria

- [ ] Variants: Variant (Message, Alert)
- [ ] Properties: Dismissible, Icon, Has Icon, Has Button, Title, Body, Title2, Variant with the defaults below
- [ ] Button: states Default, Hover, Disabled, Focus, Pressed (design missing: Focus, Pressed)
- [ ] Icon Button: states Default, Hover, Disabled, Focus, Pressed (design missing: Pressed)
- [ ] Button Danger: states Default, Hover, Disabled, Focus, Pressed (design missing: Pressed)
- [ ] Icon Button Danger: states Default, Hover, Disabled, Focus, Pressed (design missing: Focus, Pressed)
- [ ] Button uses `<button>`; keyboard Enter, Space
- [ ] Icon Button uses `<button>`; keyboard Enter, Space
- [ ] Button Danger uses `<button>`; keyboard Enter, Space
- [ ] Icon Button Danger uses `<button>`; keyboard Enter, Space
- [ ] Visible focus ring on every interactive element (WCAG 2.4.7)
- [ ] Lowest contrast 3.7:1, WCAG 2.2 AA needs 4.5:1
- [ ] Uses design tokens only, no hard-coded values

## Variants & properties

| Property | Values | Default |
|---|---|---|
| Dismissible | true, false | true |
| Icon | Instance swap · 287 preferred icons | Info |
| Has Icon | true, false | true |
| Has Button | true, false | true |
| Title | Title | Title |
| Body | Body text. | Body text. |
| Title2 | Property value | Default |
| Variant | Message, Alert | Message |

## States

**Button** (Button)

- Pass: Default
- Pass: Hover
- Pass: Disabled
- Missing: Focus. Reached by keyboard or switch control. Needs a clearly visible focus ring (WCAG 2.4.7).
- Missing: Pressed. While tapped or clicked: immediate feedback that the press registered (HIG Pressed, M3 Pressed).

**Icon Button** (Button)

- Pass: Default
- Pass: Hover
- Pass: Disabled
- Pass: Focus
- Missing: Pressed. While tapped or clicked: immediate feedback that the press registered (HIG Pressed, M3 Pressed).

**Button Danger** (Button)

- Pass: Default
- Pass: Hover
- Pass: Disabled
- Pass: Focus
- Missing: Pressed. While tapped or clicked: immediate feedback that the press registered (HIG Pressed, M3 Pressed).

**Icon Button Danger** (Button)

- Pass: Default
- Pass: Hover
- Pass: Disabled
- Missing: Focus. Reached by keyboard or switch control. Needs a clearly visible focus ring (WCAG 2.4.7).
- Missing: Pressed. While tapped or clicked: immediate feedback that the press registered (HIG Pressed, M3 Pressed).

## Tokens

**34 tokens in use · 0 hard-coded values to map**

### Tokens in use

| Category | Token | Value | Property | Source |
|---|---|---|---|---|
| Colours | `Background/Default/Default` | #ffffff | fills | Variable |
| Colours | `Border/Default/Secondary` | #757575 | strokes | Variable |
| Colours | `Icon/Default/Default` | #1e1e1e | strokes | Variable |
| Colours | `Text/Default/Default` | #1e1e1e | fills | Variable |
| Colours | `Background/Brand/Default` | #2c2c2c | fills | Variable |
| Colours | `Border/Brand/Default` | #2c2c2c | strokes | Variable |
| Colours | `Icon/Brand/On Brand` | #f5f5f5 | strokes | Variable |
| Colours | `Text/Brand/On Brand` | #f5f5f5 | fills | Variable |
| Colours | `Icon/Brand/Default` | #2c2c2c | strokes | Variable |
| Colours | `Background/Danger/Tertiary` | #fee9e7 | fills | Variable |
| Colours | `Border/Danger/Tertiary` | #ec221f | strokes | Variable |
| Colours | `Icon/Danger/On Danger Tertiary` | #900b09 | strokes | Variable |
| Colours | `Text/Danger/On Danger Tertiary` | #900b09 | fills | Variable |
| Colours | `Background/Danger/Default` | #ec221f | fills | Variable |
| Colours | `Border/Danger/Secondary` | #c00f0c | strokes | Variable |
| Colours | `Icon/Danger/On Danger` | #fee9e7 | strokes | Variable |
| Colours | `Text/Danger/On Danger` | #fee9e7 | fills | Variable |
| Colours | `Icon/Danger/Default` | #900b09 | strokes | Variable |
| Spacing | `Space/400` | 16px | padding top | Variable |
| Spacing | `Space/300` | 12px | item spacing | Variable |
| Spacing | `Space/100` | 4px | item spacing | Variable |
| Spacing | `Space/200` | 8px | padding top | Variable |
| Spacing | `Padding/md` | 12px | padding top | Variable |
| Spacing | `Scale 07` | 40px | width | Variable |
| Typography | `Body Strong` | unresolved | text | Style |
| Typography | `Body/Font Family` | Inter | font family | Variable |
| Typography | `Body/Font Weight Strong` | 600 | font weight | Variable |
| Typography | `Body/Size Medium` | 16px | font size | Variable |
| Typography | `Body Base` | unresolved | text | Style |
| Typography | `Body/Font Weight Regular` | 400 | font weight | Variable |
| Typography | `Single Line/Body Base` | unresolved | text | Style |
| Borders | `Stroke/Border` | 1px | border width | Variable |
| Borders | `Radius/200` | 8px | top left radius | Variable |
| Borders | `Scale 06` | 32px | top left radius | Variable |

## Accessibility · ARIA

| Item | Element | Role | States → ARIA | Keyboard | Accessible name |
|---|---|---|---|---|---|
| Button | `<button>` | button (implicit) | Disabled → disabled (or aria-disabled="true" to keep it focusable) | Enter, Space | Visible label text; aria-label if icon-only |
| Icon Button | `<button>` | button (implicit) | Disabled → disabled (or aria-disabled="true" to keep it focusable) | Enter, Space | Visible label text; aria-label if icon-only |
| Button Danger | `<button>` | button (implicit) | Disabled → disabled (or aria-disabled="true" to keep it focusable) | Enter, Space | Visible label text; aria-label if icon-only |
| Icon Button Danger | `<button>` | button (implicit) | Disabled → disabled (or aria-disabled="true" to keep it focusable) | Enter, Space | Visible label text; aria-label if icon-only |

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## AI handoff

- Code Connect: Not checked. Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode.

## Open issues

| Platform | Check | Status | Details |
|---|---|---|---|
| Web · WCAG 2.2 + Ruby DS | Text contrast ≥ 4.5:1 (3:1 large) | Fail | 1 text layers below contrast minimum: 'Button' 3.73:1 |
| Web · WCAG 2.2 + Ruby DS | Ruby font (Fira Sans) | Warning | 6 text layers not using Fira Sans: 'Title' Inter, 'Body text.' Inter, 'Button' Inter, … |
| Web · WCAG 2.2 + Ruby DS | Icon and control sizes on Ruby size scale | Warning | 1 sizes off the Ruby size scale: 'Icon Button' icon 36×36 |
| Web · WCAG 2.2 + Ruby DS | Real copy, not placeholders | Warning | 4 text layers use placeholder copy ('Title', 'Button'). Use real words such as "Save profile" so examples read like the product |

## AI opinions (answered by Claude in VS Code, 2026-12-09T20:12:39.876Z)

```json
{
  "component": "Notification",
  "description": "Notification shows a short message with a title and body text inside the page. It has two variants, Message and Alert, and can show an icon, an action button and a close button.\n\nPURPOSE: Shows a message, an alert or feedback to the user as a callout or banner.\n\nBEHAVIOUR: The close button shows when Dismissible is on. The action button shows when Has Button is on. The icon shows when Has Icon is on.\n\nCOMPOSITION: Everything sits inside the Title2 slot: an icon instance (Info by default, swapped with the Icon property), a Stack frame with the Title and Body text and a Button instance, and a close button. Message uses Icon Button for the close button; Alert uses Icon Button Danger. Check the codebase for Button, Icon Button and the icons before building new ones.\n\nUSAGE: Use Message for general messages and feedback. Use Alert for a message that needs attention; it uses the Danger colours. Keep the title short and put the detail in the body. Turn off Has Button when there is no action to take.\n\nCODE GENERATION NOTES: Title2 is a slot, so its content can be replaced. In Alert the close button is the danger version of Icon Button. Title and Body have a fixed width in Figma, so long text wraps.",
  "props": [
    {
      "name": "Variant",
      "type": "VARIANT",
      "description": "Message for general messages, Alert for messages that need attention.",
      "values": [
        "Message",
        "Alert"
      ],
      "default": "Message"
    },
    {
      "name": "Dismissible",
      "type": "BOOLEAN",
      "description": "Shows the close button.",
      "values": [
        "true",
        "false"
      ],
      "default": "true"
    },
    {
      "name": "Has Icon",
      "type": "BOOLEAN",
      "description": "Shows the icon before the text.",
      "values": [
        "true",
        "false"
      ],
      "default": "true"
    },
    {
      "name": "Icon",
      "type": "INSTANCE_SWAP",
      "description": "The icon shown when Has Icon is on.",
      "values": [
        "Instance swap · 287 preferred icons"
      ],
      "default": "Info"
    },
    {
      "name": "Has Button",
      "type": "BOOLEAN",
      "description": "Shows the action button under the text.",
      "values": [
        "true",
        "false"
      ],
      "default": "true"
    },
    {
      "name": "Title",
      "type": "TEXT",
      "description": "The title text.",
      "values": [
        "Title"
      ],
      "default": "Title"
    },
    {
      "name": "Body",
      "type": "TEXT",
      "description": "The body text under the title.",
      "values": [
        "Body text."
      ],
      "default": "Body text."
    },
    {
      "name": "Title2",
      "type": "SLOT",
      "description": "Slot that holds the icon, the text, the action button and the close button.",
      "values": [
        "Property value"
      ],
      "default": "Default"
    }
  ],
  "states": [],
  "variants": {
    "Variant": [
      "Message",
      "Alert"
    ]
  },
  "tokens": {
    "colors": [
      "Background/Default/Default",
      "Border/Default/Secondary",
      "Icon/Default/Default",
      "Text/Default/Default",
      "Background/Brand/Default",
      "Border/Brand/Default",
      "Icon/Brand/On Brand",
      "Text/Brand/On Brand",
      "Icon/Brand/Default",
      "Background/Danger/Tertiary",
      "Border/Danger/Tertiary",
      "Icon/Danger/On Danger Tertiary",
      "Text/Danger/On Danger Tertiary",
      "Background/Danger/Default",
      "Border/Danger/Secondary",
      "Icon/Danger/On Danger",
      "Text/Danger/On Danger",
      "Icon/Danger/Default"
    ],
    "spacing": [
      "Space/400",
      "Space/300",
      "Space/100",
      "Space/200",
      "Padding/md",
      "Scale 07"
    ],
    "typography": [
      "Body Strong",
      "Body/Font Family",
      "Body/Font Weight Strong",
      "Body/Size Medium",
      "Body Base",
      "Body/Font Weight Regular",
      "Single Line/Body Base"
    ],
    "effects": [],
    "borders": [
      "Stroke/Border",
      "Radius/200",
      "Scale 06"
    ]
  },
  "structure": {
    "layers": 8,
    "hasSlots": true,
    "complexity": "medium"
  },
  "recommendedProperties": [
    {
      "name": "Button Label",
      "type": "TEXT",
      "description": "The action button's label cannot be changed from the Notification today, so every instance needs a nested override.",
      "examples": [
        "Retry",
        "View details"
      ]
    }
  ],
  "platformGuidelines": {
    "hig": [
      {
        "ruleId": "hig.ai.hierarchy",
        "status": "pass",
        "suggestion": "The bold title leads, with the body and the action below it."
      },
      {
        "ruleId": "hig.ai.native-patterns",
        "status": "pass",
        "suggestion": "An inline banner with a close button fits iOS; it is not a snackbar or a floating button."
      },
      {
        "ruleId": "hig.ai.deference",
        "status": "pass",
        "suggestion": "Message uses the default background with a thin border, so it stays quiet next to content."
      },
      {
        "ruleId": "hig.ai.control-choice",
        "status": "pass",
        "suggestion": "A button for the action and an icon button for closing are the expected controls."
      }
    ],
    "m3": [
      {
        "ruleId": "m3.ai.emphasis",
        "status": "pass",
        "suggestion": "One action button and a subtle close button keep a single clear action."
      },
      {
        "ruleId": "m3.ai.color-roles",
        "status": "pass",
        "suggestion": "Alert uses the Danger colours and Message the default ones, matching their purpose."
      },
      {
        "ruleId": "m3.ai.native-patterns",
        "status": "pass",
        "suggestion": "It reads as an inline banner, which Material 3 supports."
      },
      {
        "ruleId": "m3.ai.hierarchy",
        "status": "pass",
        "suggestion": "Title, body and action are in a clear top to bottom order."
      }
    ],
    "web": [
      {
        "ruleId": "web.ai.structure",
        "status": "warning",
        "suggestion": "Say whether the title is a heading and whether Alert is announced to screen readers when it appears."
      },
      {
        "ruleId": "web.ai.link-vs-button",
        "status": "warning",
        "suggestion": "The close button has no visible label, so it needs an accessible name such as Dismiss notification."
      },
      {
        "ruleId": "web.ai.responsive",
        "status": "warning",
        "suggestion": "Title and Body have a fixed width, so check that the notification reflows at 320 px."
      },
      {
        "ruleId": "web.ai.color-only",
        "status": "warning",
        "suggestion": "Both variants use the Info icon by default, so Alert differs from Message mainly by colour; give Alert its own icon."
      }
    ]
  }
}
```

## Illustrations

### Do and don't

| Do | Don't | Source |
|----|-------|--------|
| Use Alert when something needs attention, such as a failed payment. | Don't use Alert for a routine message such as a saved change. | Use Alert for a message that needs attention; it uses the Danger colours. |
| Keep the title short and put the detail in the body. | Don't put the whole message in the title. | Keep the title short and put the detail in the body. |
| Turn off the button when there is nothing to do next. | Don't add a button that leads nowhere. | Turn off Has Button when there is no action to take. |

### Anatomy

1. **Icon Button (optional):** Action button; shown when Has Button is on.
2. **Body text:**
3. **Title (optional):**
4. **Button (optional):** Close button; shown when Dismissible is on. Alert uses Icon Button Danger.
5. **CLose:** Close button; shown when Dismissible is on. Alert uses Icon Button Danger.

Every pair and the anatomy have a frame and an alternative text.


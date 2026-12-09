# Notification

> **Audit score: 95/100**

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

## Design System Adoption

| Criterion | Score | Basis |
|-----------|-------|-------|
| Reuse | 1/3: One-off use | suggested: No instances on this page. |
| Pattern Strength | 3/3: Clear, reusable pattern with variants | suggested: 1 variant axis and 7 component properties. |
| System Fit | 2/3: Could fit with some adjustments | suggested: No other local components to compare against. |
| Value | - | not scored |
| Evidence | - | not scored |

**Total: incomplete**. Still to score: Value, Evidence

## Variants

<table>
<thead><tr><th>Variant group</th><th>Options</th></tr></thead>
<tbody>
<tr><td>Variant</td><td><code>Message</code> <code>Alert</code></td></tr>
</tbody>
</table>

## Properties

<table>
<thead><tr><th>Property</th><th>Type</th><th>Default</th><th>Required</th><th>Description</th></tr></thead>
<tbody>
<tr><td>Dismissible</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>-</td></tr>
<tr><td>Icon</td><td><code>INSTANCE_SWAP</code></td><td><code>Info</code></td><td>No</td><td>-</td></tr>
<tr><td>Has Icon</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>-</td></tr>
<tr><td>Has Button</td><td><code>BOOLEAN</code></td><td><code>true</code></td><td>No</td><td>-</td></tr>
<tr><td>Title</td><td><code>TEXT</code></td><td><code>Title</code></td><td>No</td><td>-</td></tr>
<tr><td>Body</td><td><code>TEXT</code></td><td><code>Body text.</code></td><td>No</td><td>-</td></tr>
<tr><td>Title2</td><td><code>SLOT</code></td><td><code>Default</code></td><td>No</td><td>-</td></tr>
<tr><td>Variant</td><td><code>VARIANT</code></td><td><code>Message</code></td><td>No</td><td>-</td></tr>
</tbody>
</table>

## Property Quick Reference

<table>
<thead><tr><th>Property</th><th>Values</th><th>Default</th></tr></thead>
<tbody>
<tr><td>Dismissible</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>Icon</td><td><code>Instance swap · 287 preferred icons</code></td><td><code>Info</code></td></tr>
<tr><td>Has Icon</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>Has Button</td><td><code>true</code> <code>false</code></td><td><code>true</code></td></tr>
<tr><td>Title</td><td><code>Title</code></td><td><code>Title</code></td></tr>
<tr><td>Body</td><td><code>Body text.</code></td><td><code>Body text.</code></td></tr>
<tr><td>Title2</td><td><code>Property value</code></td><td><code>Default</code></td></tr>
<tr><td>Variant</td><td><code>Message</code> <code>Alert</code></td><td><code>Message</code></td></tr>
</tbody>
</table>

## States

- `default`

## Design Tokens

| Metric | Count |
|--------|-------|
| Total items | 34 |
| Design tokens | 34 |
| Hard-coded values | 0 |

### Colours

**Tokens in use:**
- <span class="swatch" style="background:#ffffff"></span>`Background/Default/Default` → #ffffff (Using Background/Default/Default token)
- <span class="swatch" style="background:#757575"></span>`Border/Default/Secondary` → #757575 (Using Border/Default/Secondary token)
- <span class="swatch" style="background:#1e1e1e"></span>`Icon/Default/Default` → #1e1e1e (Using Icon/Default/Default token)
- <span class="swatch" style="background:#1e1e1e"></span>`Text/Default/Default` → #1e1e1e (Using Text/Default/Default token)
- <span class="swatch" style="background:#2c2c2c"></span>`Background/Brand/Default` → #2c2c2c (Using Background/Brand/Default token)
- <span class="swatch" style="background:#2c2c2c"></span>`Border/Brand/Default` → #2c2c2c (Using Border/Brand/Default token)
- <span class="swatch" style="background:#f5f5f5"></span>`Icon/Brand/On Brand` → #f5f5f5 (Using Icon/Brand/On Brand token)
- <span class="swatch" style="background:#f5f5f5"></span>`Text/Brand/On Brand` → #f5f5f5 (Using Text/Brand/On Brand token)
- <span class="swatch" style="background:#2c2c2c"></span>`Icon/Brand/Default` → #2c2c2c (Using Icon/Brand/Default token)
- <span class="swatch" style="background:#fee9e7"></span>`Background/Danger/Tertiary` → #fee9e7 (Using Background/Danger/Tertiary token)
- <span class="swatch" style="background:#ec221f"></span>`Border/Danger/Tertiary` → #ec221f (Using Border/Danger/Tertiary token)
- <span class="swatch" style="background:#900b09"></span>`Icon/Danger/On Danger Tertiary` → #900b09 (Using Icon/Danger/On Danger Tertiary token)
- <span class="swatch" style="background:#900b09"></span>`Text/Danger/On Danger Tertiary` → #900b09 (Using Text/Danger/On Danger Tertiary token)
- <span class="swatch" style="background:#ec221f"></span>`Background/Danger/Default` → #ec221f (Using Background/Danger/Default token)
- <span class="swatch" style="background:#c00f0c"></span>`Border/Danger/Secondary` → #c00f0c (Using Border/Danger/Secondary token)
- <span class="swatch" style="background:#fee9e7"></span>`Icon/Danger/On Danger` → #fee9e7 (Using Icon/Danger/On Danger token)
- <span class="swatch" style="background:#fee9e7"></span>`Text/Danger/On Danger` → #fee9e7 (Using Text/Danger/On Danger token)
- <span class="swatch" style="background:#900b09"></span>`Icon/Danger/Default` → #900b09 (Using Icon/Danger/Default token)

### Spacing

**Tokens in use:**
- `Space/400` → 16px (Using Space/400 token)
- `Space/300` → 12px (Using Space/300 token)
- `Space/100` → 4px (Using Space/100 token)
- `Space/200` → 8px (Using Space/200 token)
- `Padding/md` → 12px (Using Padding/md token)
- `Scale 07` → 40px (Using Scale 07 token)

### Typography

**Tokens in use:**
- `Body Strong` → unresolved (Using Body Strong token)
- `Body/Font Family` → Inter (Using Body/Font Family token)
- `Body/Font Weight Strong` → 600 (Using Body/Font Weight Strong token)
- `Body/Size Medium` → 16px (Using Body/Size Medium token)
- `Body Base` → unresolved (Using Body Base token)
- `Body/Font Weight Regular` → 400 (Using Body/Font Weight Regular token)
- `Single Line/Body Base` → unresolved (Using Single Line/Body Base token)

### Borders

**Tokens in use:**
- `Stroke/Border` → 1px (Using Stroke/Border token)
- `Radius/200` → 8px (Using Radius/200 token)
- `Scale 06` → 32px (Using Scale 06 token)

## Accessibility · ARIA

<table>
<thead><tr><th>Item</th><th>Element</th><th>Role</th><th>States → ARIA</th><th>Keyboard</th><th>Accessible name</th></tr></thead>
<tbody>
<tr><td>Button</td><td><code>&lt;button&gt;</code></td><td>button (implicit)</td><td>Disabled → <code>disabled</code> (or <code>aria-disabled</code>=&quot;true&quot; to keep it focusable)</td><td>Enter, Space</td><td>Visible label text; <code>aria-label</code> if icon-only</td></tr>
<tr><td>Icon Button</td><td><code>&lt;button&gt;</code></td><td>button (implicit)</td><td>Disabled → <code>disabled</code> (or <code>aria-disabled</code>=&quot;true&quot; to keep it focusable)</td><td>Enter, Space</td><td>Visible label text; <code>aria-label</code> if icon-only</td></tr>
<tr><td>Button Danger</td><td><code>&lt;button&gt;</code></td><td>button (implicit)</td><td>Disabled → <code>disabled</code> (or <code>aria-disabled</code>=&quot;true&quot; to keep it focusable)</td><td>Enter, Space</td><td>Visible label text; <code>aria-label</code> if icon-only</td></tr>
<tr><td>Icon Button Danger</td><td><code>&lt;button&gt;</code></td><td>button (implicit)</td><td>Disabled → <code>disabled</code> (or <code>aria-disabled</code>=&quot;true&quot; to keep it focusable)</td><td>Enter, Space</td><td>Visible label text; <code>aria-label</code> if icon-only</td></tr>
</tbody>
</table>

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## Accessibility

### Accessibility Audit

| Check | Status | Details |
|-------|--------|---------|
| Minimum font size | ✅ Pass | Smallest text is 16px, meets readability guidelines |
| Color contrast | ⚠️ Warning | "Button" in "Variant=Alert" has 3.7:1 contrast. Meets large text AA (3:1) but not normal text (4.5:1). 6 text layers measured, disabled variants excluded. |

## Web · WCAG 2.2 + Ruby DS review

**Score:** 8.5/11 (77%)

| Rule | Status | Details |
|------|--------|---------|
| Text contrast ≥ 4.5:1 (3:1 large) | ❌ Fail | 1 text layers below contrast minimum: 'Button' 3.73:1 |
| Ruby font (Fira Sans) | ⚠️ Warning | 6 text layers not using Fira Sans: 'Title' Inter, 'Body text.' Inter, 'Button' Inter, … |
| Icon and control sizes on Ruby size scale | ⚠️ Warning | 1 sizes off the Ruby size scale: 'Icon Button' icon 36×36 |
| Real copy, not placeholders | ⚠️ Warning | 4 text layers use placeholder copy ('Title', 'Button'). Use real words such as "Save profile" so examples read like the product |

## Component Readiness

| Check | Status | Details |
|-------|--------|---------|
| Property configuration | ✅ Pass | Component has configurable properties |
| Text may wrap | ❌ Fail | 4 text layers have a fixed width and a text property, so a longer string wraps and pushes the layout: "Title" (Title, layer 280:16147), "Body text." (Body, layer 280:16179), "Title" (Title, layer 280:16145), "Body text." (Body, layer 280:16177). Hug the width, or truncate or cap the lines. |

## AI handoff

What reaches AI coding tools through Figma's MCP server. Not part of the audit score.

| Check | Status | Result | Details |
|-------|--------|--------|---------|
| Variables mapped to code | ✅ Pass | 24 of 24 | Every variable has code syntax, so AI tools get your real token names |
| Auto layout | ✅ Pass | 6 of 6 | Every container uses auto layout, which AI tools turn into flexbox |
| Property names | ✅ Pass | Clean | Property and value names carry cleanly into the generated props |
| Usage guidance | ✅ Pass | 1262 chars | The description says when and how to use it, and AI tools receive it as instructions |
| Detached copies | ✅ Pass | None | No detached copies on this page |
| Code Connect | ℹ️ Not checked | Not checked | Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode. |

## AI Review

_The AI model's read of this component: an opinion, not a measurement._

**What AI reads well:**
- Has component description for better MCP/AI context
- Has 8 configurable properties
- Uses design tokens for consistency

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

---

*Generated by RubyLint Local on 09/12/2026*

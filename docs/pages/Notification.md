---
component: Notification
figmaNode: "124:8256"
storybook: sds-primitives-notification--story-notification
source: src/ui/primitives/Notification/Notification.tsx
summary: Notification shows a short message with a title and body text inside the page.
updated: 2026-12-10
---

<!--
Neutral source for the Notification documentation page. Every destination is produced from this file.
Sources: the Figma description and properties of node 124:8256 (pilot copy 28ihPotpwxXSMpDSDmai5v),
Notification.tsx, notification.css, Notification.figma.ts, the contract in docs/components/ and
eval/scorecards/Notification.md (round 3, Pass, 10 December 2026).
The anatomy list follows the numbered markers in frame 7199:170. The part labels in the RubyLint export
do not match those markers, so they were not copied (pilot finding).
-->

## Images

Alternative text for the illustrations. They are frames on the Figma page "Docs / Notification".

| Node | Alt |
|---|---|
| 7199:50 | Alert notification with the title Payment failed and the body Check your card details and try again. |
| 7199:70 | Alert notification with the title Changes saved, shown in Danger colours. |
| 7199:90 | Message notification with the short title Payment failed and the detail in the body text. |
| 7199:110 | Message notification whose title is a long sentence that wraps over several lines, with the detail repeated in the body. |
| 7199:130 | Message notification with the title Changes saved and no action button. |
| 7199:150 | Message notification with the title Changes saved and an action button with no clear action. |
| 7199:170 | A Notification with five numbered markers: 1 icon, 2 body text, 3 title, 4 action button, 5 close button. |

## Tab: Usage

### Status

<!-- block: status -->
| Area | Status | Detail |
|---|---|---|
| Design | Ready | 2 variants in Figma, Message and Alert. Readiness audit: 97%. |
| React | Ready | Matches Figma in light and dark. |
| Review | Passed | All six criteria pass, 10 December 2026, round 3. |
| Code Connect | Pending | Not published: this was a pilot run in a copy of the Figma file. |
| Screen reader | Not tested | See Code and accessibility. |

### What it is

Notification shows a short message with a title and body text inside the page. It has two variants, Message and Alert, and can show an icon, an action button and a close button.

It shows a message, an alert or feedback to the user as a callout or banner.

### Links

<!-- block: cards -->
| Logo | Title | Subtitle | Target |
|---|---|---|---|
| Figma | Notification | Figma component | Node 124:8256 in the Figma file |
| Storybook | Notification | Storybook | Story `sds-primitives-notification--story-notification` |
| Code | Notification.tsx | Source code | `src/ui/primitives/Notification/Notification.tsx` |

### When to use it

Use it for

- General messages and feedback, with the Message variant.
- A message that needs attention, with the Alert variant. It uses the Danger colours.
- A short title with the detail in the body.

Not for this

- An action button when there is no action to take. Turn off Has Button.

### Do and don't

<!-- block: do-dont -->
<!-- Sources: the designer's pairs in the RubyLint export, all from USAGE in the Figma description. Pair 1: "Use Alert for a message that needs attention; it uses the Danger colours". Pair 2: "Keep the title short and put the detail in the body". Pair 3: "Turn off Has Button when there is no action to take". -->
| Do | Don't | Figma frame |
|---|---|---|
| Use Alert when something needs attention, such as a failed payment. | Don't use Alert for a routine message such as a saved change. | 7199:50, 7199:70 |
| Keep the title short and put the detail in the body. | Don't put the whole message in the title. | 7199:90, 7199:110 |
| Turn off the button when there is nothing to do next. | Don't add a button that leads nowhere. | 7199:130, 7199:150 |

### Need help?

<!-- block: callout -->
Not sure whether a message needs Alert? Ask the design system team.

<!-- block: contact -->
Contact the design system team, Microsoft Teams channel, placeholder link

## Tab: Design

### Anatomy

<!-- block: image -->
A Notification with five numbered markers: 1 icon, 2 body text, 3 title, 4 action button, 5 close button. Figma frame 7199:170

1. **Icon (optional):** Info by default, changed with the Icon property. Shown when Has Icon is on.
2. **Body text:** The detail under the title, set with the Body property.
3. **Title:** The title text, set with the Title property.
4. **Action button (optional):** Shown when Has Button is on.
5. **Close button (optional):** Shown when Dismissible is on. Alert uses the danger version of Icon Button.

### Variants

| Variant | Use | Colours |
|---|---|---|
| Message | General messages and feedback | Default background, `Border/Default/Secondary` border, Primary action button |
| Alert | A message that needs attention | `Background/Danger/Tertiary` background, `Border/Danger/Tertiary` border, Danger Subtle action button |

### Layout

The icon and the text column sit in a row, 12px apart (`Space/300`), inside 16px of padding (`Space/400`). Title and body are 4px apart (`Space/100`), and the action button sits 16px below them (`Space/400`). The close button is placed in the top right corner, 8px from the top and right edges (`Space/200`), so it does not narrow the text. In Figma the notification is 300px wide.

### States

Notification has one state, Default. It is not interactive itself; the action button and the close button inside it have their own hover and focus states.

### Tokens

<!-- block: tabs-in-page -->

#### Colour

| Part | Message | Alert |
|---|---|---|
| Background | `Background/Default/Default` | `Background/Danger/Tertiary` |
| Border | `Border/Default/Secondary` | `Border/Danger/Tertiary` |
| Title and body text | `Text/Default/Default` | `Text/Danger/On Danger Tertiary` |
| Icon | `Icon/Default/Default` | `Icon/Danger/On Danger Tertiary` |
| Close icon | `Icon/Brand/Default` | `Icon/Danger/Default` |
| Action button | `Background/Brand/Default` with `Text/Brand/On Brand` | `Text/Danger/Default`, no fill |

#### Size and space

| Part | Token |
|---|---|
| Padding | `Space/400` (16px) |
| Space between icon and text | `Space/300` (12px) |
| Space between title and body | `Space/100` (4px) |
| Space above the action button | `Space/400` (16px) |
| Close button inset | `Space/200` (8px) |
| Corner radius | `Radius/200` |
| Border width | `Stroke/Border` |
| Title text | `Body Strong` |
| Body text | `Body Base` |

## Tab: Code and accessibility

### Import

<!-- block: code -->
```tsx
import { Button, Notification, Text, TextStrong } from "primitives";
import { IconInfo } from "icons";
```

### Example

<!-- block: code -->
```tsx
<Notification
  variant="message"
  icon={<IconInfo size="20" />}
  isDismissible
  onDismiss={() => setOpen(false)}
>
  <TextStrong>Title</TextStrong>
  <Text>Body text.</Text>
  <Button size="small">Button</Button>
</Notification>
```

<!-- block: storybook -->
sds-primitives-notification--story-notification

### Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `variant` | `"message"` or `"alert"` | `"message"` | Message for general messages, Alert for messages that need attention. |
| `icon` | React node | | The icon before the text. Leave it out to show no icon. |
| `isDismissible` | boolean | | Shows the close button. |
| `onDismiss` | function | | Called when the close button is pressed, with the mouse, Enter or Space. |
| `children` | React node | | The title, the body and the action button. |

Notification also accepts the props of a `div`.

### From Figma to code

| Figma property | Code |
|---|---|
| Variant | `variant` |
| Dismissible | `isDismissible` |
| Has Icon and Icon | `icon` |
| Title | `<TextStrong>` child |
| Body | `<Text>` child |
| Has Button | the action button child |
| Title2 (slot) | the Notification itself and its children |

### Notes

- In Alert, use `ButtonDanger` with `variant="danger-subtle"` for the action button, as in Figma.
- Hide the notification yourself in `onDismiss`. The component does not remove itself.

### Accessibility

The component handles

- Text contrast of 16.67:1 in Message and 8.05:1 in Alert in light, 16.67:1 and 13.18:1 in dark.
- The close button has the name "Dismiss notification" and works with Enter, Space and the mouse.
- Tab reaches the action button, then the close button, each with a visible focus ring.

You must do

- Move focus somewhere sensible after the notification is dismissed.
- Decide whether a notification that appears while the page is open should be announced to screen readers.

### Accessibility test results

Tested on 10 December 2026, in light and dark.

| Check | Result |
|---|---|
| Automated scan (axe-core) | 0 violations |
| Keyboard | Tab reaches the action button, then the close button. Close works with Enter and Space. |
| Text contrast | Message 16.67:1, Alert 8.05:1 in light; 16.67:1 and 13.18:1 in dark |
| Border contrast | Message 4.61:1, Alert 3.74:1 in light; 3.62:1 and 3.52:1 in dark |
| Screen reader | Not tested |

### Known accessibility issues

- Alert differs from Message mainly by colour: both use the Info icon by default.
- Title and Body have a fixed width in Figma, so long text wraps.

### Changelog

<!-- block: changelog -->
| Date | Version | Notes |
|---|---|---|
| 10 December 2026 | Unreleased | Documentation page written: usage, design, code and accessibility. |
| 10 December 2026 | Unreleased | Code: layout and borders aligned with Figma, `onDismiss` on the close button, Body Base line height. |
| 10 December 2026 | Unreleased | Figma: new description; Alert action button is Danger Subtle; Alert close button is Small; Icon Button Small is 32px. |

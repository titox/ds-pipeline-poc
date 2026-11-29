# Switch Field hand-off

Open in Figma: https://www.figma.com/design/huu1as0pMzvGdqqDpQ5JyE/?node-id=9762-1902

**Audit score:** 97%

## Summary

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

## Acceptance criteria

- [ ] Variants: State (Disabled, Default, Hover, Focus) × Value Type (Unchecked, Checked)
- [ ] Properties: Description, Has Label, Label, Has Description, State, Value Type with the defaults below
- [ ] Switch Field: states Disabled, Default, Hover, Focus, Pressed, Selected (design missing: Pressed, Selected)
- [ ] Switch Field uses `<input type="checkbox|radio">`; keyboard Space toggles; radios move with arrow keys
- [ ] Visible focus ring on every interactive element (WCAG 2.4.7)
- [ ] Uses design tokens only, no hard-coded values

## Variants & properties

| Property | Values | Default |
|---|---|---|
| Description | Description | Description |
| Has Label | true, false | true |
| Label | Label | Label |
| Has Description | true, false | true |
| State | Disabled, Default, Hover, Focus | Default |
| Value Type | Unchecked, Checked | Checked |

## States

**Switch Field** (Checkbox / radio / switch)

- Pass: Disabled
- Pass: Default
- Pass: Hover
- Pass: Focus
- Missing: Pressed. While tapped or clicked: immediate feedback that the press registered (HIG Pressed, M3 Pressed).
- Missing: Selected. On, checked or current: must differ from unselected by more than colour (WCAG 1.4.1).

## Tokens

**23 tokens in use · 0 hard-coded values to map**

### Tokens in use

| Category | Token | Value | Property | Source |
|---|---|---|---|---|
| Colours | `Text/Default/Default` | #1e1e1e | fills | Variable |
| Colours | `Background/Brand/Default` | #2c2c2c | fills | Variable |
| Colours | `Border/Brand/Default` | #2c2c2c | strokes | Variable |
| Colours | `Icon/Brand/On Brand` | #f5f5f5 | fills | Variable |
| Colours | `Text/Default/Secondary` | #757575 | fills | Variable |
| Colours | `Background/Default/Default` | #ffffff | fills | Variable |
| Colours | `Border/Brand/Tertiary` | #757575 | strokes | Variable |
| Colours | `Icon/Brand/Tertiary` | #757575 | fills | Variable |
| Colours | `Text/Disabled/Default` | #b3b3b3 | fills | Variable |
| Colours | `Background/Disabled/Default` | #d9d9d9 | fills | Variable |
| Colours | `Border/Disabled/default` | #b3b3b3 | strokes | Variable |
| Colours | `Icon/Disabled/Default` | #b3b3b3 | fills | Variable |
| Colours | `Background/Brand/Hover` | #1e1e1e | fills | Variable |
| Colours | `Background/Default/Default Hover` | #f5f5f5 | fills | Variable |
| Colours | `Border/Focus/Default` | #ec221f | strokes | Variable |
| Spacing | `Space/300` | 12px | item spacing | Variable |
| Typography | `Body Base` | unresolved | text | Style |
| Typography | `Body/Font Family` | Inter | font family | Variable |
| Typography | `Body/Font Weight Regular` | 400 | font weight | Variable |
| Typography | `Body/Size Medium` | 16px | font size | Variable |
| Borders | `Stroke/Border` | 1px | border width | Variable |
| Borders | `Radius/Full` | 9999px | top left radius | Variable |
| Borders | `Stroke/Focus Ring` | 2px | focus ring width | Variable |

## Accessibility · ARIA

| Item | Element | Role | States → ARIA | Keyboard | Accessible name |
|---|---|---|---|---|---|
| Switch Field | `<input type="checkbox\|radio">` | checkbox, radio, or switch (role="switch") | Selected → checked / aria-checked="true\|false\|mixed"<br>Disabled → disabled | Space toggles; radios move with arrow keys | <label for> wrapping or pointing at the input |

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## AI handoff

- Code Connect: Not checked. Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode.

## Open issues

| Platform | Check | Status | Details |
|---|---|---|---|
| Web · WCAG 2.2 + Ruby DS | Text contrast ≥ 4.5:1 (3:1 large) | Warning | 16 text layers with unmeasurable contrast: 'Label' (no solid fill behind the text), 'Description' (no solid fill behind the text), 'Label' (no solid fill behind the text), … (not measurable, check manually) |
| Web · WCAG 2.2 + Ruby DS | Ruby font (Fira Sans) | Warning | 16 text layers not using Fira Sans: 'Label' Inter, 'Description' Inter, 'Label' Inter, … |
| Web · WCAG 2.2 + Ruby DS | Icon and control sizes on Ruby size scale | Warning | 8 sizes off the Ruby size scale: 'Knob' icon 18×18, 'Knob' icon 18×18, 'Knob' icon 18×18, … |
| Web · WCAG 2.2 + Ruby DS | Real copy, not placeholders | Warning | 8 text layers use placeholder copy ('Label'). Use real words such as "Save profile" so examples read like the product |

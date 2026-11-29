# Radio Field hand-off

Open in Figma: https://www.figma.com/design/Y8vpSlzBDDoanBrUT2r2rd/?node-id=9762-1412

**Audit score:** 97%

## Summary

A single radio choice with a label, an optional description line and an optional error line, drawn as ten variants across five states and two value types.

### Purpose

Lets a person pick one option from a set of mutually exclusive choices, with each instance representing one option in that set and supporting text available when the label alone is not enough.

### Behaviour

Default, Hover, Focus, Disabled and Error states are drawn. Hover changes the radio fill, using Background/Brand/Secondary Hover when checked and Background/Default/Default Hover when unchecked. Focus adds a ring built from Stroke/Focus Ring and Border/Focus/Default. Disabled swaps fill, border, icon and text to their disabled tokens. Error recolours the radio border with Border/Danger/Default and shows the error line in Text/Danger/Default. Checked and Unchecked are a design-file property only, the component does not toggle its own selection.

### Composition

No nested component instances were detected. Each variant is built from plain frames and text, a Checkbox and Label row holding the Radio frame and Label text, a Description Row holding a Space spacer and Description text, and an Error Row, hidden by default, holding a Space spacer and Error text. AI code generators should still check the development codebase for an existing radio input, label and helper text primitive before writing new ones.

### Usage

Use for one-of-many selection where every option stays visible on screen. Use a checkbox field when more than one answer can be picked, and a select when the list runs long. Turn Has Description off when the label is clear on its own, so the spacer row does not leave dead space.

### Code Generation Notes

Render a native input of type radio with a shared name attribute per group, and bind the label with a for attribute or a wrapping label. Attach the description with aria-describedby. Do not model Checked as a prop on the field, derive it from the group value. Hover and Focus should come from CSS pseudo-classes, with :focus-visible so the ring only appears for keyboard users. Disabled must set the disabled attribute, not only the disabled colour tokens. Error sets aria-invalid and reveals the Error text when Has Error is on. Arrow key roving focus inside the group is standard radio behaviour and is not drawn in the file.

## Acceptance criteria

- [ ] Variants: State (Default, Disabled, Hover, Focus, Error) × Value Type (Unchecked, Checked)
- [ ] Properties: Has Description, Description, Label, Has Error, Error, State, Value Type with the defaults below
- [ ] Radio Field: states Default, Disabled, Hover, Focus, Error, Pressed, Selected (design missing: Pressed, Selected)
- [ ] Radio Field uses `<input type="checkbox|radio">`; keyboard Space toggles; radios move with arrow keys
- [ ] Visible focus ring on every interactive element (WCAG 2.4.7)
- [ ] Uses design tokens only, no hard-coded values

## Variants & properties

| Property | Values | Default |
|---|---|---|
| Has Description | true, false | true |
| Description | Description | Description |
| Label | Label | Label |
| Has Error | true, false | false |
| Error | Error | Error |
| State | Default, Disabled, Hover, Focus, Error | Default |
| Value Type | Unchecked, Checked | Checked |

## States

**Radio Field** (Checkbox / radio / switch)

- Pass: Default
- Pass: Disabled
- Pass: Hover
- Pass: Focus
- Pass: Error
- Missing: Pressed. While tapped or clicked: immediate feedback that the press registered (HIG Pressed, M3 Pressed).
- Missing: Selected. On, checked or current: must differ from unselected by more than colour (WCAG 1.4.1).

## Tokens

**25 tokens in use · 0 hard-coded values to map**

### Tokens in use

| Category | Token | Value | Property | Source |
|---|---|---|---|---|
| Colours | `Background/Brand/Secondary` | #e6e6e6 | fills | Variable |
| Colours | `Border/Brand/Default` | #2c2c2c | strokes | Variable |
| Colours | `Icon/Brand/On Brand Secondary` | #1e1e1e | fills | Variable |
| Colours | `Text/Default/Default` | #1e1e1e | fills | Variable |
| Colours | `Text/Default/Secondary` | #757575 | fills | Variable |
| Colours | `Text/Danger/Default` | #900b09 | fills | Variable |
| Colours | `Background/Default/Default` | #ffffff | fills | Variable |
| Colours | `Border/Brand/Tertiary` | #757575 | strokes | Variable |
| Colours | `Icon/Brand/On Brand` | #f5f5f5 | fills | Variable |
| Colours | `Background/Disabled/Default` | #d9d9d9 | fills | Variable |
| Colours | `Border/Disabled/default` | #b3b3b3 | strokes | Variable |
| Colours | `Icon/Disabled/Default` | #b3b3b3 | fills | Variable |
| Colours | `Text/Disabled/Default` | #b3b3b3 | fills | Variable |
| Colours | `Background/Brand/Secondary Hover` | #d9d9d9 | fills | Variable |
| Colours | `Background/Default/Default Hover` | #f5f5f5 | fills | Variable |
| Colours | `Border/Focus/Default` | #ec221f | strokes | Variable |
| Colours | `Border/Danger/Default` | #900b09 | strokes | Variable |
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
| Radio Field | `<input type="checkbox\|radio">` | checkbox, radio, or switch (role="switch") | Selected → checked / aria-checked="true\|false\|mixed"<br>Disabled → disabled | Space toggles; radios move with arrow keys | <label for> wrapping or pointing at the input |

Patterns: [WAI-ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/patterns/)

## AI handoff

- Code Connect: Not checked. Figma ranks linking components to your code first: it is what makes AI tools reuse your real component. Plugins can't see these links, so check it in Dev Mode.

## Open issues

| Platform | Check | Status | Details |
|---|---|---|---|
| Web · WCAG 2.2 + Ruby DS | Text contrast ≥ 4.5:1 (3:1 large) | Warning | 20 text layers with unmeasurable contrast: 'Label' (no solid fill behind the text), 'Description' (no solid fill behind the text), 'Label' (no solid fill behind the text), … (not measurable, check manually) |
| Web · WCAG 2.2 + Ruby DS | Ruby font (Fira Sans) | Warning | 20 text layers not using Fira Sans: 'Label' Inter, 'Description' Inter, 'Label' Inter, … |
| Web · WCAG 2.2 + Ruby DS | Real copy, not placeholders | Warning | 10 text layers use placeholder copy ('Label'). Use real words such as "Save profile" so examples read like the product |
| Web · WCAG 2.2 + Ruby DS | Clear headings and structure (AI opinion) | Warning | Group related radio fields under a fieldset with a legend so the set reads as one logical question. |
| Web · WCAG 2.2 + Ruby DS | Not colour alone (AI opinion) | Warning | Error state relies mainly on border colour, add the error text as the primary signal rather than colour alone. |


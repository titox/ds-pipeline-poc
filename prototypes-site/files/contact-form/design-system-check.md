# Design-system-only check: prototype

Result: **Pass** (0 errors, 1 points for judgement)

## Design system components used

| Component | From |
|---|---|
| `Button` | `primitives` |
| `CheckboxField` | `primitives` |
| `Flex` | `layout` |
| `Form` | `primitives` |
| `IconAlertCircle` | `icons` |
| `IconCheckCircle` | `icons` |
| `InputField` | `primitives` |
| `Notification` | `primitives` |
| `SelectField` | `primitives` |
| `SelectItem` | `primitives` |
| `Text` | `primitives` |
| `TextHeading` | `primitives` |
| `TextLink` | `primitives` |
| `TextareaField` | `primitives` |

## Compositions defined in the prototype

- `ContactForm` (screens/ContactForm.tsx)
- `ContactSuccess` (screens/ContactSuccess.tsx)
- `PrototypeApp` (PrototypeApp.tsx)

## Plain elements, for structure only

- `<div>`: 4
- `<main>`: 2

## Not checked

The `_tools` folder: the review tools (comment pins, toolbar, panel). They are shared tooling with a neutral look of their own, drawn around the prototype, and they are absent when the page is opened with `#plain`.

## Values that are not design system tokens

- --proto-motion-duration-fast: 150ms (prototype.css:46)
- --proto-motion-duration-base: 250ms (prototype.css:47)
- --proto-motion-duration-loop: 1000ms (prototype.css:48)
- --proto-motion-easing-out: cubic-bezier(0.22, 1, 0.36, 1) (prototype.css:49)
- --proto-motion-easing-linear: linear (prototype.css:50)

## Points for judgement

- prototype.css:57 opacity: 0.25 is not a token

## Errors

None.

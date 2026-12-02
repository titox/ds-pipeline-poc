# Accessibility check (axe-core)

Result: **Fail** (6 rule violations on 7 elements across 12 checks; 0 keyboard problems)

Rules: WCAG 2.0, 2.1 and 2.2, levels A and AA. Viewport 390 × 844. 6 states, each in light and dark.

| State | Scheme | Violations | Elements | Needs a person | Rules passed |
|---|---|---|---|---|---|
| Empty form | light | 1 | 1 | 0 | 23 |
| Errors after sending empty | light | 1 | 1 | 0 | 24 |
| Support selected, phone shown | light | 0 | 0 | 1 | 24 |
| Sending | light | 0 | 0 | 0 | 26 |
| Failure | light | 0 | 0 | 0 | 28 |
| Success | light | 1 | 1 | 1 | 19 |
| Empty form | dark | 1 | 1 | 0 | 23 |
| Errors after sending empty | dark | 1 | 1 | 0 | 24 |
| Support selected, phone shown | dark | 0 | 0 | 1 | 24 |
| Sending | dark | 0 | 0 | 0 | 26 |
| Failure | dark | 0 | 0 | 0 | 28 |
| Success | dark | 1 | 2 | 1 | 19 |

## Violations

### color-contrast (serious)

Elements must meet minimum color contrast ratio thresholds. https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=playwright

- `#react-aria2315152724-\:r13\:`
  - Where: Empty form (light), Errors after sending empty (light)
  - Element has insufficient color contrast of 2.09 (foreground color: #b3b3b3, background color: #ffffff, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1
- `#react-aria996163663-\:r13\:`
  - Where: Empty form (dark), Errors after sending empty (dark)
  - Element has insufficient color contrast of 3.77 (foreground color: #787878, background color: #1e1e1e, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1

### role-img-alt (serious)

[role="img"] and [role="image"] elements must have alternative text. https://dequeuniversity.com/rules/axe/4.14/role-img-alt?application=playwright

- `div[role="img"]`
  - Where: Success (light)
  - aria-label attribute does not exist or is empty
- `div[role="img"][aria-labelledby="react-aria996163663-:r1m:"]:nth-child(1)`
  - Where: Success (dark)
  - aria-label attribute does not exist or is empty
- `div[role="img"][aria-labelledby="react-aria996163663-:r1m:"]:nth-child(2)`
  - Where: Success (dark)
  - aria-label attribute does not exist or is empty

## Keyboard walk

Tab pressed through each state. A control that is not reached, has no name or shows no focus indicator is a problem.

| State | Controls | Reached with Tab | Without a name | Without a focus indicator |
|---|---|---|---|---|
| Empty form | 8 | 8 | 0 | 0 |
| Errors after sending empty | 8 | 8 | 0 | 0 |
| Support selected, phone shown | 10 | 10 | 0 | 0 |
| Sending | 10 | 10 | 0 | 0 |
| Failure | 11 | 11 | 0 | 0 |
| Success | 1 | 1 | 0 | 0 |

## To check by hand

axe could not decide these. A person has to look.

- **color-contrast**: Elements must meet minimum color contrast ratio thresholds (4 elements; Support selected, phone shown (light), Support selected, phone shown (dark))
- **aria-valid-attr-value**: ARIA attributes must conform to valid values (3 elements; Success (light), Success (dark))

Not tested here: whether the Tab order makes sense, screen reader wording, touch target comfort, motion, or whether the text makes sense.

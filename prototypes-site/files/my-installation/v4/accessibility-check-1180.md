# Accessibility check (axe-core)

Result: **Fail** (1 rule violations on 1 elements across 10 checks; 0 keyboard problems)

Rules: WCAG 2.0, 2.1 and 2.2, levels A and AA. Viewport 1180 × 820. 5 states, each in light and dark.

| State | Scheme | Violations | Elements | Needs a person | Rules passed |
|---|---|---|---|---|---|
| My installation | light | 0 | 0 | 1 | 21 |
| Pet Mode, step 1 | light | 0 | 0 | 1 | 23 |
| Pet Mode, step 1 filled | light | 0 | 0 | 1 | 23 |
| Pet Mode, step 2 | light | 0 | 0 | 1 | 22 |
| My installation, Pet Mode set up | light | 0 | 0 | 1 | 21 |
| My installation | dark | 1 | 1 | 1 | 21 |
| Pet Mode, step 1 | dark | 0 | 0 | 1 | 23 |
| Pet Mode, step 1 filled | dark | 0 | 0 | 1 | 23 |
| Pet Mode, step 2 | dark | 0 | 0 | 1 | 22 |
| My installation, Pet Mode set up | dark | 0 | 0 | 1 | 21 |

## Violations

### color-contrast (serious)

Elements must meet minimum color contrast ratio thresholds. https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=playwright

- `.flex-align-primary-space-between.flex-align-secondary-center.flex-gap-400:nth-child(5) > …`
  - Where: My installation (dark)
  - Element has insufficient color contrast of 3.55 (foreground color: #3271d7, background color: #1e1e1e, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1

## Keyboard walk

Tab pressed through each state. A control that is not reached, has no name or shows no focus indicator is a problem.

| State | Controls | Reached with Tab | Without a name | Without a focus indicator |
|---|---|---|---|---|
| My installation | 7 | 7 | 0 | 0 |
| Pet Mode, step 1 | 9 | 9 | 0 | 0 |
| Pet Mode, step 1 filled | 10 | 10 | 0 | 0 |
| Pet Mode, step 2 | 6 | 6 | 0 | 0 |
| My installation, Pet Mode set up | 7 | 7 | 0 | 0 |

## To check by hand

axe could not decide these. A person has to look.

- **color-contrast**: Elements must meet minimum color contrast ratio thresholds (10 elements; My installation (light), Pet Mode, step 1 (light), Pet Mode, step 1 filled (light), Pet Mode, step 2 (light), My installation, Pet Mode set up (light), My installation (dark), Pet Mode, step 1 (dark), Pet Mode, step 1 filled (dark), Pet Mode, step 2 (dark), My installation, Pet Mode set up (dark))

Not tested here: whether the Tab order makes sense, screen reader wording, touch target comfort, motion, or whether the text makes sense.

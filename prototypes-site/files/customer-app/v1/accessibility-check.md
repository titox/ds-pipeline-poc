# Accessibility check (axe-core)

Result: **Fail** (2 rule violations on 3 elements across 14 checks; 0 keyboard problems)

Rules: WCAG 2.0, 2.1 and 2.2, levels A and AA. Viewport 375 × 812. 7 states, each in light and dark.

| State | Scheme | Violations | Elements | Needs a person | Rules passed |
|---|---|---|---|---|---|
| Inicio | light | 1 | 2 | 1 | 20 |
| Ayuda | light | 0 | 0 | 1 | 19 |
| Actividad | light | 0 | 0 | 1 | 20 |
| Cámaras, loading | light | 0 | 0 | 1 | 20 |
| Cámaras | light | 0 | 0 | 1 | 20 |
| Live view, loading | light | 0 | 0 | 0 | 18 |
| Live view, streaming | light | 1 | 1 | 0 | 16 |
| Inicio | dark | 0 | 0 | 1 | 20 |
| Ayuda | dark | 0 | 0 | 1 | 19 |
| Actividad | dark | 0 | 0 | 1 | 20 |
| Cámaras, loading | dark | 0 | 0 | 1 | 20 |
| Cámaras | dark | 0 | 0 | 1 | 20 |
| Live view, loading | dark | 0 | 0 | 0 | 18 |
| Live view, streaming | dark | 0 | 0 | 0 | 16 |

## Violations

### color-contrast (serious)

Elements must meet minimum color contrast ratio thresholds. https://dequeuniversity.com/rules/axe/4.14/color-contrast?application=playwright

- `.tag-scheme-positive`
  - Where: Inicio (light)
  - Element has insufficient color contrast of 2.77 (foreground color: #ebffee, background color: #14ae5c, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1
- `#react-aria1555310240-\:rm\:`
  - Where: Inicio (light)
  - Element has insufficient color contrast of 3.74 (foreground color: #fee9e7, background color: #ec221f, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1
- `span`
  - Where: Live view, streaming (light)
  - Element has insufficient color contrast of 2.77 (foreground color: #ebffee, background color: #14ae5c, font size: 12.0pt (16px), font weight: normal). Expected contrast ratio of 4.5:1

## Keyboard walk

Tab pressed through each state. A control that is not reached, has no name or shows no focus indicator is a problem.

| State | Controls | Reached with Tab | Without a name | Without a focus indicator |
|---|---|---|---|---|
| Inicio | 17 | 17 | 0 | 0 |
| Ayuda | 14 | 14 | 0 | 0 |
| Actividad | 7 | 7 | 0 | 0 |
| Cámaras, loading | 8 | 8 | 0 | 0 |
| Cámaras | 16 | 16 | 0 | 0 |
| Live view, loading | 2 | 2 | 0 | 0 |
| Live view, streaming | 6 | 6 | 0 | 0 |

## To check by hand

axe could not decide these. A person has to look.

- **color-contrast**: Elements must meet minimum color contrast ratio thresholds (61 elements; Inicio (light), Ayuda (light), Actividad (light), Cámaras, loading (light), Cámaras (light), Inicio (dark), Ayuda (dark), Actividad (dark), Cámaras, loading (dark), Cámaras (dark))

Not tested here: whether the Tab order makes sense, screen reader wording, touch target comfort, motion, or whether the text makes sense.

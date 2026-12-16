# RubyLint

RubyLint is the Figma plugin that audits a component and prepares the hand-off to developers. It reads the component in the open file, reports what it finds, fixes part of it on request and exports the result.

Source: the `rubylint` repository on GitHub (`<account>/rubylint`, private). Version 2.11.4. It started as a copy of FigmaLint (ISC licence).

## Status

| Item | State on 2026-11-28 |
| --- | --- |
| Source on GitHub | Done, private repository |
| Local checkout at `~/RubyLint` | Done |
| Plugin imported in Figma from the local build | Done |
| Audits exported for the components shipped so far | Done, in `docs/components/` |
| Terminal runner (`npm run rubylint`) | Works. Used only on request |
| API key | Not used |
| Knowledge service | Off |

## What it reports

| Area | What you get |
| --- | --- |
| Design tokens | Each value marked as a Figma variable, a Figma style or hard-coded. Five categories: colours, spacing, typography, effects, borders |
| States | The states designed and the ones missing, for the component and up to 15 nested interactive items |
| Accessibility | Target size, focus state, minimum font size, colour contrast, plus ARIA guidance for the kind of control |
| Platform reviews | Web (WCAG 2.2 and the design system's scales, 14 rules), iOS (Apple HIG, 12 rules), Android (Material 3, 12 rules) |
| Layer naming | Generic names such as "Frame 12" and names ending in a number |
| Readiness score | One percentage for the component |

Everything in this table runs locally with no API key and no account.

## What it can change in the file

Every change asks for confirmation first.

| Fix | What is written |
| --- | --- |
| Bind tokens | Hard-coded colours, padding, gaps, radius and stroke weight are bound to the closest matching variable. The plugin never creates variables |
| Rename layers | One layer or all of them, with six naming strategies and a preview |
| Create missing states | Hover, Focus, Pressed and Disabled variants, copied from the Default variant |
| Description | Sets the component description (needs an API key) |
| ARIA annotations | One Dev Mode annotation per interactive item |
| Instance sheet | A frame next to the component with a grid of live instances |

## Exports

| Export | Output |
| --- | --- |
| Markdown | Component documentation |
| JSON | The contract that our automated check compares with the code |
| HTML hand-off | One styled page with images, tokens, anatomy and code snippets |
| AI prompt | A specification to paste into any AI tool |
| Jira specification | Markdown for a ticket, copied to the clipboard |

## Scores

There are two, and they measure different things.

| Score | Field in the JSON | What it measures |
| --- | --- | --- |
| Readiness | `readinessScore` | Points earned over points possible across tokens, readiness checks, accessibility checks and naming. Green from 80%, amber from 60% |
| AI readiness | `mcpScore` | An estimate of how well an AI code generator can read the component |

The platform reviews have their own scores and do not change these two.

## Network and privacy

- The manifest allows two addresses only: `api.anthropic.com` and the design-systems knowledge service.
- With no API key saved, nothing is sent to Anthropic.
- The knowledge service is a switch in the settings, off by default. When on, it sends the component family and names to a third party. We keep it off.
- No telemetry. The Fira Sans font is embedded in the plugin.

## Limits to know

- The focus check looks for a state named "focus". It does not measure the focus ring.
- Text on images or gradients cannot be measured for contrast. It is listed as "Check manually".
- Names are matched as fragments, so "table" counts as interactive because it contains "tab".
- A uniform hard-coded corner radius appears to be reported five times.
- The README in the repository still lists AI providers and a chat tab that the code no longer has.

These come from reading the code. None was reproduced in Figma.

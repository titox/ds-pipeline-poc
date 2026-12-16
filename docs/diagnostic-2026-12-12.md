# Design system diagnostic report: sds

**The code is in good shape. The problems come from the Figma colour values, which fail contrast, and from how few components have finished the pipeline.**

## Executive summary
- The React and token layer is clean: 0 raw hex values in `src/ui`, 0 lint errors, 0 contract errors.
- The weak spot is contrast. In the light theme, 27 of 178 colour pairs fail. In the dark theme, 10 of 178 fail.
- The failing pairs are mostly the border and placeholder colours. They match Figma, so they are design issues. They are also the reason Input Field has a Fail review.
- Of the 16 components tracked from Figma, 4 are documented, 8 are built, and 4 are only audited with no code.
- **First action:** raise the Figma default border to 3:1 and the placeholder to 4.5:1. That fixes the contrast findings and the failed review together.

## Results by audit
| Audit | Key figure | Top finding | Severity |
|---|---|---|---|
| Token audit | 649 CSS variables; 0 errors, 44 warnings | The warnings are raw `px` values in welcome and flow-diagram stylesheets and in `responsive.css`, none in components | ⚪ |
| Naming audit | `--sds-*` is consistent in code | The Figma file `piloit-spectacular` mixes casing: `Border/Default/tertiary` and `Border/Neutral/tertiary` next to `Border/Danger/Tertiary` | 🟡 |
| Component audit | 28 primitives, 5 composition groups, 3 layout | 16 are tracked through the pipeline; the other 12 or more come from the upstream design system and have no status | 🟡 |
| Drift detection | Not assessed | Only the repo's own examples and prototype consume the system, so there is nothing to measure drift against | n/a |
| Docs coverage | 4 of 16 Documented, 8 Built, 4 Audited | Input Field has a documentation page but a Fail review | 🟠 |
| Theme audit | Light and Dark only | `CLAUDE.md` promises 2 brands × 2 modes, but no `data-brand` exists in `src` or `.storybook` | 🟠 |
| Figma variable audit | Skipped | The repo points to Figma file `huu1as0…` and the open file is `piloit-spectacular`, so a code-vs-Figma comparison would not be like for like | n/a |
| System health | Managed | Platform maturity is the weakest dimension | 🟠 |

## System health
- 🟡 **Tokens:** clean in code, but the values fail contrast.
- 🟡 **Components:** every built component has a story and Code Connect.
  - 8 primitives have no references outside their own stories: Checkbox, Fieldset, ListBox, Pagination, Radio, Slider, Textarea and Tooltip. This is a rough text search, so a consumer elsewhere could still use them.
  - `Logo` has no story.
- 🟠 **Documentation:** 4 of 16 components are documented.
- 🟡 **Governance:** the process is strong (`PROCESS.md`, rubric and scorecards, CI). There is no deprecation process, no contributing guide and no code-owners file.
- 🟢 **AI readiness:** it has JSON contracts, 10 `AGENTS.md` files and a descriptions source.
- 🟠 **Platform maturity:** version `0.0.0`, no tags and no changelog. That is expected for a proof of concept.
- **Adoption:** not assessed, because I had no consumer data.

**Maturity stage: Managed.** The process is documented and repeatable. Reaching Systematic needs measured adoption and real releases.

## Cross-skill pattern: concentrated debt
Three sources point at the same cause:
- the contrast report;
- the failed Input Field scorecard, which names the placeholder at 2.1:1 and the border at 1.41:1;
- the token list.

One fix in Figma (the border and placeholder colours) resolves findings in all three. That is more valuable than fixing each component.

## Ranked actions
**Immediate (next 4 weeks)**
1. Fix the Figma border and placeholder colours, then re-run `npm run contrast` and re-score Input Field.
2. Reconcile the brand claim: build the second brand, or remove it from `CLAUDE.md`.

**Near-term (next quarter)**
3. Move the 8 Built components to Documented. Add the 4 Audited ones (Checkbox Group, Date Input Field, Date Picker Field, Radio Group) to code.
4. Map the 9 unmapped Figma properties in Code Connect (`Button Start`, `Has Error` and others).
5. Standardise variable casing in the Figma file.

**Longer-term (6+ months)**
6. Add a deprecation process, a contributing guide and code owners.
7. Start tagging releases and keep a changelog.
8. Measure adoption in a real consuming app.

## Scope
- **Inspected:** `sds` folder structure, `package.json`, `CLAUDE.md`, `docs/components.md`, `docs/contrast.md`, `theme.css`, contracts, scorecards and stories. I ran `lint:tokens` and `check:contracts`. I also read the variable names from the open Figma file.
- **Not inspected:** consuming apps, release or adoption data, and Supernova.
- **Assumptions:** the usage counts come from a text search, not from a dependency graph.
- **Not run:** the `design-system-ops` skills do not register in the desktop session. The workflow was followed by hand, so this is not an official run of the plugin.

> **A note on context:** This assessment sees your system's artefacts, not the history behind them. If a finding describes an intentional decision, such as the proof-of-concept scope or a missing second brand, tell me and I'll calibrate future runs.

*Generated by the Design System Ops full-system-diagnostic workflow (followed manually) · 2026-12-12 · assessment method: direct inspection, with adoption and drift not assessed*

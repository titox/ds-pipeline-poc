# Pitch: from proof of concept to a funded design system

**Prepared by:** [needs data: name]
**Date:** 2026-12-12
**For:** mixed audience (executive, product and engineering leadership)
**Open placeholders:** loaded hourly rate; weeks of duplicated UI work; support tickets caused by inconsistency; hires per year; onboarding weeks today and target; accessibility audit of live products; features shipped per quarter and days lost per feature; headcount and tooling quote; consumer teams for the first phase.

---

## The cost of the current state

About 220 people design and build our interfaces: 20 designers and 200 developers. Without a shared system, each team decides on its own how a button, a field or an error looks and behaves. The cost shows up in three places.

1. **Duplicated work.** [needs data: how many teams have built their own version of the same patterns, and how many weeks each per year.] Every hour spent rebuilding a field that another team already built is an hour not spent on the product.
2. **Accessibility risk left to each team.** [needs data: audit of live products.] The PoC shows why this matters even in a clean system: in the light theme, 27 of 178 colour pairs fail contrast, mostly borders and placeholders, and those values came from the design file, not from code. A shared system fixes this once, in one place.
3. **Slow onboarding and inconsistent quality.** [needs data: onboarding weeks today, hires per year, inconsistency tickets.]

Lines with no figure yet are left out of any total. Nothing below is extrapolated from industry averages.

## What a design system does

One shared set of interface components, colours and rules that every product team uses, so each team builds faster and more consistently and nobody solves the same problem twice. It lives in Figma for designers and in code for developers, with checks that keep the two in step.

## What the proof of concept already shows

Measured on the PoC repository (sources: `docs/components.md`, `docs/ship-log.md`, `docs/diagnostic-2026-12-12.md`).

| What | Result |
|---|---|
| Components tracked from Figma | 16: 4 documented, 8 built, 4 audited only |
| Code quality | 0 raw hex values in components, 0 lint errors, 0 contract errors, 649 CSS variables from one token pipeline |
| Working time per component, after the first one | 33 min (Checkbox Field), 36 min (Radio Field), about 56 min (Switch Field: 121 min on the clock, of which about 65 were a paused reviewer) |
| First component, including building the scripts | about 102 min (Input Field) |
| Review rounds to pass | 1 to 4 |
| Checks run on every component | contract check, token lint, contrast, tests, a six-criterion review, Storybook against Figma |

Read these with care:

- The times exclude time waiting for the designer and the approval of Figma changes. Designer stops per component ranged from 4 to 13.
- The Radio Field pilot ran on a component already fixed in Figma, so its short time says little about the tools.
- Four components reached "documented" in about five working days. That is a PoC pace, run by one designer with Claude, not a production forecast.
- Adoption is **not measured**: no real consuming app exists yet.

## The investment

The PoC is personal tooling. Production needs the items in `docs/production-inventory.md`. The ones that carry cost or lead time:

- Company repository and CI (GitLab, protected branch, mandatory approvers, Pages behind sign-in).
- Claude access: direct API or company cloud, plus seats, a proxy for the plugin and spend limits.
- Figma organisation plan, seats and service account, private plugin, security-approved bridge.
- Supernova: **undecided**. A Docusaurus-only path needs none of its contract. The PoC plan holds 20 pages, about six documented components.
- Security, legal and procurement reviews. These set the timeline more than the build does.

| Line | Amount |
|---|---|
| Year-1 build (people) | [needs data: FTE and months] |
| Run cost per year (people) | [needs data: FTE] |
| Tooling and licences | [needs data: quotes] |
| Loaded hourly rate (assumed, one rate for costs and benefits) | [needs data] |

**Team model: centralised core with a contribution route** (Curtis's models: solitary, centralised, federated). With 220 users, a solitary model would let one team's roadmap crowd out the rest. Move towards federated only when contributors from product teams have protected time.

## What it would take to pay back

The rate cancels out if one FTE of run cost is compared with developer time, so this needs no salary figure. One FTE is 2,080 hours a year. Hours each developer must save per year for the system to cover its run cost, counting developers only (200) and ignoring designers, tooling and the build:

| Run cost | If 50% of the benefit is reached (scenario) | If 90% is reached (scenario) |
|---|---|---|
| 1 FTE | 20.8 h per developer | 11.6 h per developer |
| 2 FTE | 41.6 h | 23.1 h |
| 3 FTE | 62.4 h | 34.7 h |

For example, 3 FTE at 90% reach pays for itself if each developer saves 34.7 hours a year, under one working week. The 50% and 90% rows are scenarios, not forecasts. Assumption: an FTE costs the same per hour as a developer. Tooling and the year-1 build are not in the table, so real payback is later than these figures imply.

Fill in the real inputs (hourly rate, duplicated weeks, FTE) and payback and ROI can be calculated. Today they cannot be, and I will not estimate them.

## What success looks like

Targets need baselines measured before the build. Until then they are placeholders.

- **Adoption:** [target]% of new feature work built with system components by [date]. Measured with a usage scanner on consuming repos.
- **Speed:** design-to-code-review time from [baseline] to [target].
- **Accessibility:** contrast failures fixed in one place. In the PoC, one change to the border and placeholder colours resolves the contrast findings and the failed Input Field review together.
- **Consistency:** inconsistency tickets per quarter from [baseline] to [target].
- **Onboarding:** time to first shipped feature from [baseline] to [target].

**What this will not solve.** It will not fix accessibility debt in existing products overnight; it stops new debt and gives a route to fix the old. It will not deliver value until real teams consume it.

## Likely objections

**Cost.** The current state is already paid for, in duplicated work spread across 220 people, where nobody sees it. The comparison is the run cost above against the annual duplicated-effort cost [needs data]. If the conservative case does not pay back, the ask shrinks to the smaller first phase below.

**Timeline.** The PoC pace (33 to 56 working minutes per component) is the build step only. In production the pace is set by approvals, procurement and the review of the Figma bridge and Claude access. State them as the critical path: [needs data: security and procurement lead times]. Phase the work so value arrives before every approval is done.

**Capacity.** The PoC ran with one designer and Claude, and most steps are automated checks. Even so, production needs named owners, since approvals, CI and secrets cannot sit with one person. Proposal: a protected core team plus an agreed share of time from two or three pilot teams [needs data], paid for out of the duplicated effort they stop doing.

## Open risks the audience should hear

- No consumer app has used the system, so adoption and drift are unmeasured.
- Only 4 of 16 components are documented, and the second brand promised in the PoC scope does not exist in code.
- Version `0.0.0`, no releases or changelog, no deprecation process or code owners yet.
- Platform choice for documentation (Supernova or Docusaurus) is open.

## The ask

Approve a funded first phase with a named core team and two or three pilot product teams, so that adoption can be measured on real code within [needs data: months].

1. [needs data: FTE and duration for the core team]
2. Security, legal and procurement owners named, for Claude access, Figma plan, GitLab and the documentation platform.
3. Two or three pilot teams with an agreed time share.

---
Based on: `docs/components.md`, `docs/ship-log.md`, `docs/diagnostic-2026-12-12.md`, `docs/pilot/2026-11-radio-field.md`, `docs/production-inventory.md` (all as of 2026-11-25 to 2026-12-12); team size (20 designers, 200 developers) as stated by the author.

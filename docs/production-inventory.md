# Production inventory: design system pipeline

Draft of 3 December 2026, for IT, security and procurement. Lists what must be provisioned, signed or approved to move the PoC from a personal setup to a company one. Items marked **confirm** are assumptions to check with the owner. ==Yellow marks the data, accounts or access we explicitly need from IT, security or procurement.== Nothing here is bought or created yet.

## 1. Summary: what the PoC uses and what production needs

| Area | PoC today | Production needs |
|---|---|---|
| Code and docs source (MDX, React, tokens) | Public GitHub repository, neutral identity | Private GitLab project in the company group |
| Build and hosting | GitHub Actions and GitHub Pages | GitLab CI and GitLab Pages (or internal hosting), behind company sign-in |
| Claude access | Designer's own Claude Code session | Company API access (direct or cloud) plus seats |
| Figma | Designer's personal token and local bridge | Organisation plan, service account, private plugin, approved bridge (section 5) |
| Supernova | Small trial-size plan (20 pages) | **Under decision.** If kept: contracted plan, API token owned by the company |
| Jira | Specs attached by hand | Service account and project, later automated |
| Review and approval | Designer merges own pull request | Required approvers on merge requests |

## 2. Claude access (plugin and prototype tool)

Two routes were chosen for comparison. Pick one per tool.

| | Option 1: Anthropic API (direct) | Option 2: Claude through the company cloud (Amazon Bedrock or Google Vertex AI) |
|---|---|---|
| What to procure | ==Anthropic Console organisation, commercial terms, data processing agreement== | ==Model access enabled in the existing cloud account== |
| Credential | ==API key per tool==, in a secrets vault | ==Cloud IAM role or service account==, no static key |
| Billing | Anthropic invoice, spend limits per workspace | Existing cloud invoice and budgets |
| Data location | Check regional options and retention terms | Follows the cloud region (confirm an EU region) |
| Security review | New vendor onboarding | Often covered by the existing cloud vendor review (**confirm**) |
| Best fit | Fastest start, newest features first | Lowest procurement friction if the cloud contract exists |

Needed in both cases:

1. **RubyLint 3 plugin.** The key must never ship inside the plugin file. Put a ==small company-owned proxy== between the plugin and Claude, with sign-in and rate limits.
2. **Prototype studio.** Calls Claude from a server, not from the browser. Key or cloud role lives in server secrets.
3. **Claude Code seats** (==number of seats and licence type==) for the designers and the design system team who run the ship-component and prototype skills (licence type **confirm**).
4. **Usage controls.** One workspace or project per tool, ==monthly spend limit, alerts, owner named==.
5. **Data rules.** Figma frames and PRDs are sent to Claude: classify what may be sent, keep the anonymisation rule, confirm no training on company data.

## 3. GitLab (company)

1. ==Private project in the design system group==, with the default branch protected.
2. **Approval rules** on merge requests so ==the design system lead's approval is mandatory== (the PoC leaves this off). Check that the GitLab tier includes approval rules (**confirm**).
3. **CI/CD pipeline** ported from the GitHub workflow: install, token and contrast checks, Storybook build, Docusaurus build, deploy. Node 22 runner image.
4. ==**GitLab Pages**== for Storybook and the Docusaurus site, with access limited to company users. Alternative: internal hosting.
5. **Bot identity:** ==a project access token or deploy token for CI==, with the smallest scope, stored as masked and protected CI variables.
6. Tags `docs-v<major>.<minor>` for documentation versions, protected.
7. Runners: shared or dedicated, with access to the internet for npm and to the Figma and Supernova APIs.
8. Mirror or migration of the history, keeping the neutral identity rule.

## 4. Figma

1. ==Organisation or Enterprise plan== with ==Full seats for designers and Dev seats for developers==.
2. ==**Service account** (or a named owner)== for the access token the scripts use; today it is a personal `FIGMA_ACCESS_TOKEN`.
3. ==**Private plugin**== published inside the organisation (RubyLint 3), with a named maintainer. Publishing privately and Code Connect both depend on the plan (**confirm**).
4. Code Connect publishing rights for the CI or the maintainer.
5. Decision on the local bridge that reads variables: keep it designer-side, or replace it with the variables REST API where the plan allows.

## 5. Figma bridge (variables and design access for Claude)

The bridge is how Claude reads Figma variables and writes to Figma files. It runs on the designer's own machine, not on a server, and today it needs no token. Details: `scripts/tokens/bridge/README.md` (procedure, file sizes, scripts) and the Storybook section Plugins / Figma Desktop Bridge (`src/stories/plugins/`: setup, security, tools).

1. ==Figma Desktop app== on each designer's machine, with the bridge plugin open in the main file (one plugin at a time).
2. ==Bridge MCP server package (npm)== approved for installation on designer machines, with a named maintainer and version pinning.
3. ==Security review of the bridge==: it runs code inside the Figma file and exposes read and write tools to Claude. The review notes are in the Security page of the Storybook section.
4. Local only: no inbound network, no credential stored. Confirm this with security before any move to a shared machine.
5. Alternative if the plan allows: the Figma variables REST API with a service account, which removes the desktop dependency for token reads (**confirm** plan).
6. The token flow is cheap by design: a 0.6 kB change check first, and a full export (about 100 kB) only when something changed.

## 6. Supernova (under decision)

Not decided whether Supernova goes to production next to Docusaurus. The items below apply only if it stays; Docusaurus alone needs none of them.


1. Contracted workspace sized for the real page count (PoC: 20 pages, 18 used).
2. API token owned by the company, rotated on a schedule, kept in the vault.
3. Page approval workflow (Draft, Ready for review, Published) with Restrict publishing: listed by Supernova as an Enterprise feature (**confirm**).
4. Credits budget: the ship log records credits per run.
5. Named admins and SSO.

## 7. Jira

1. ==Service account== with permission to create stories and add attachments in the design system project.
2. Project and issue type agreed; later, a daily job that creates the story with the JSON contract, the Markdown and the images (today attached by hand).

## 8. Prototype studio: shared comments service

1. ==Small hosted service and database== for pinned comments (backend **confirm**), inside the company cloud.
2. Sign-in for reviewers, retention period, deletion process.
3. Hosting for the studio and the downloadable single-file prototypes.

## 9. Security and compliance checklist

| Item | Owner |
|---|---|
| Vendor review: Anthropic or cloud provider, Supernova (if kept), Figma plugin and bridge | Security |
| ==Data processing agreements and data location== | Legal, security |
| Data classification: what design files and PRDs may go to Claude | Security |
| ==Secrets vault and rotation for all tokens above== | IT |
| Single sign-on for GitLab Pages, Supernova, studio | IT |
| Audit log of who published what and when | IT |
| Open-source licence review of the npm dependencies | Legal, platform |
| Accessibility and privacy statement for the published sites | Design system lead |
| Backup and recovery of the repository and the Supernova content | IT |

## 10. People and roles

| Role | Does |
|---|---|
| Design system lead | Approves merge requests, owns Supernova and Figma plugin |
| Designer | Runs the ship-component skill, reviews previews |
| Platform or dev owner | Owns CI, hosting, secrets |
| Security | Reviews vendors, data flows, tokens |
| Procurement | Contracts for Claude, Supernova, Figma seats |

## 11. Decisions needed before provisioning

1. Claude route: direct API or company cloud, per tool.
2. Hosting: GitLab Pages or another internal host.
3. **Whether Supernova stays** (cost, approval workflow) next to Docusaurus. Open: sections 6 and the Supernova rows depend on it.
4. Who maintains the plugin proxy and the studio service.
5. Which plans (Figma, Supernova, GitLab) already exist and which are new.

## 12. Links

| What | Link | State |
|---|---|---|
| Design system repository (code, tokens, docs sources) | [github.com/titox/ds-pipeline-poc](https://github.com/titox/ds-pipeline-poc) | Public, PoC account |
| RubyLint plugin source (Figma audit and exports) | [github.com/titox/rubylint](https://github.com/titox/rubylint) | Public since 3 December 2026 |
| Figma Desktop Bridge source (local only copy) | [github.com/titox/figma-desktop-bridge-local](https://github.com/titox/figma-desktop-bridge-local) | Public, MIT licence |
| Storybook | [titox.github.io/ds-pipeline-poc/storybook](https://titox.github.io/ds-pipeline-poc/storybook) | Published |
| Docusaurus documentation site | [titox.github.io/ds-pipeline-poc/docs](https://titox.github.io/ds-pipeline-poc/docs/) | Published |
| Bridge procedure for Figma variables | `sds/scripts/tokens/bridge/README.md` in the design system repository | In repository |
| Process document | `sds/docs/PROCESS.md` in the design system repository | In repository |
| Supernova workspace | Link not recorded here | Under decision |

## 13. Checklist: what we have and what we need

Status as of 3 December 2026. **Have** = exists in the PoC. ==Need== = to be provisioned or approved. **Decide** = open decision.

| Item | Area | Status | Owner |
|---|---|---|---|
| Design system repository with token pipeline and checks | Code | **Have** (GitHub, PoC account) | Design system lead |
| RubyLint plugin source | Code | **Have** (public repository) | Design system lead |
| Figma Desktop Bridge source | Code | **Have** (public repository) | Design system lead |
| Storybook and Docusaurus sites | Hosting | **Have** (GitHub Pages) | Platform |
| Ship-component skills and process document | Process | **Have** | Design system lead |
| GitLab project, protected branch, approvers | GitLab | ==Need== | Platform, IT |
| CI pipeline ported to GitLab CI, Pages with sign-in | GitLab | ==Need== | Platform |
| CI bot token, masked variables | GitLab | ==Need== | IT |
| Claude route: direct API or company cloud | Claude | **Decide** | Security, procurement |
| API key or cloud role for the plugin and the prototype tool | Claude | ==Need== | IT, procurement |
| Company proxy between the plugin and Claude | Claude | ==Need== | Platform |
| Claude Code seats and spend limits | Claude | ==Need== | Procurement |
| Figma organisation plan, seats, service account | Figma | ==Need== | Procurement, IT |
| Private plugin publishing for RubyLint | Figma | ==Need== | Design system lead |
| Bridge approved for designer machines (app, npm package, review) | Figma | ==Need== | Security |
| Jira service account and project | Jira | ==Need== | IT |
| Comments service for the prototype tool | Prototype | ==Need== | Platform |
| Data processing agreements and data location | Legal | ==Need== | Legal, security |
| Secrets vault, rotation, single sign-on, audit log | Security | ==Need== | IT |
| Supernova: keep or drop | Docs | **Decide** | Design system lead |

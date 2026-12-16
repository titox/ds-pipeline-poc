# Metrics: what Supernova offers and how Docusaurus can match it

Researched 2026-12-01. Supernova column: from its release notes (learn.supernova.io), read that day. Docusaurus column: standard Docusaurus options from my own knowledge, not yet tried on the PoC site.

## Supernova: four built-in measurement areas

| Area | What it shows | Setup | Plan |
|---|---|---|---|
| Documentation analytics (Apr 2025) | Page views and sessions, global or per page; time filters; peak activity and top pages; behaviour after version releases | None | All plans; Free keeps 30 days, Team and up unlimited history |
| Design system adoption (May 2026) | Components tracked, used, total usages, Storybook coverage; most-used, rarely-used and unused props; prop-level breakdown; snapshot deltas and usage-over-time chart | Run `supernova code analyze` (CLI 2.1.0+, React only); uploads scan results, not source | Not stated in the note |
| MCP analytics (Sep 2026) | Tool calls, active users, reads vs writes, most-used tools, per-connection views | None | Not stated in the note |
| Activity log (Nov 2026) | Who changed which token, component, asset or page, from where (Supernova, Figma, Tokens Studio, agent), before and after values | None | Enterprise only |

Not found as native Supernova features: search-query logs, failed searches, in-page "was this helpful" ratings. Its own blog lists them as advice. Google Analytics and Hotjar can be connected for those.

## Docusaurus equivalent, one by one

| Supernova metric | Docusaurus option | Effort | Notes |
|---|---|---|---|
| Page views, sessions, time filters, top pages | Add an analytics tool: Plausible, Umami or Matomo (self-hosted fits GitHub Enterprise and EU privacy); or Google Analytics via `@docusaurus/plugin-google-gtag` (one config entry) | 1 to 2 hours | Cookie consent needed for GA; cookieless Plausible or Umami avoids the banner. The dashboard, filters and history come from the tool, not Docusaurus |
| Search analytics (top and failed searches) | Not in the current local search plugin. Add a small client module that sends the query and result count as a custom event to the analytics tool | Half a day | Goes beyond what Supernova gives natively. Algolia DocSearch has it built in but needs a public site |
| Feedback ratings | Swizzle the doc footer: "Was this page helpful?" yes/no sends a custom event | Half a day | Same event pipe as search |
| Adoption dashboard (component and prop usage) | Run an open source React usage scanner (for example `react-scanner`) in CI on consuming repos, store a JSON snapshot per run, render a "Adoption" page with a chart component | 1 to 2 days | Same snapshot idea as Supernova. Our repo already has `npm run status` and `metrics/metrics.json` patterns to reuse |
| MCP analytics | Only relevant if we run our own MCP server for the DS; log each tool call there | Not applicable now | Supernova measures its own MCP, which the Docusaurus path does not have |
| Activity log (who changed what) | Git history is the log. Turn on `showLastUpdateAuthor` and `showLastUpdateTime` per page; generate a "Latest updates" page from `git log` in CI | 2 to 4 hours | Free, and better than Supernova's Enterprise-only log for reviewable before/after (pull request diffs) |
| Version impact | Already have versions from git tags; compare analytics before and after a release in the analytics tool | Included | |

## Takeaways

1. Page and session metrics: one analytics script gives parity. Cheap.
2. Search and feedback: Docusaurus can exceed Supernova, but we build it.
3. Adoption: the real gap. Needs a scanner plus a page, 1 to 2 days, and a decision on which repos to scan.
4. Activity log: Git covers it at no cost.
5. Decision needed before building: which analytics tool is allowed on the GitHub Enterprise site (security and privacy review).

## Sources

- Documentation analytics: https://learn.supernova.io/latest/releases/april-2025/documentation-analytics-2FIcpuKd-2FIcpuKd
- Design system adoption dashboard: https://learn.supernova.io/latest/releases/may-2026/design-system-adoption-dashboard-aouBHXev
- MCP analytics: https://learn.supernova.io/latest/releases/september-2026/mcp-analytics-ruuZSM4p
- Activity log: https://learn.supernova.io/latest/releases/november-2026/activity-log-NlpK7fKH
- Metrics background: https://www.supernova.io/blog/design-system-analytics-metrics and https://www.supernova.io/blog/how-documentation-analytics-can-help-you-prioritize-design-system-improvements

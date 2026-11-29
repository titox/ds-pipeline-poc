# Task 4b report

Implemented: StoryEmbed frames `<base>/?path=/story/<id>&nav=0&panel=bottom&shortcuts=false&singleStory=true` (height 640px in custom.css), with an "Open in Storybook" link (new tab, noopener noreferrer) below; a non-http(s) or unsafe base renders only the story id as text. New pure `scripts/lib/storybook-base.mjs` (`storybookBaseFor`) with tests. `build-pages.mjs` applies `DOCS_STORYBOOK_BASE` to a copy of `site` (toMdx untouched). `run.mjs dev` probes `http://localhost:6006/index.json` (1 s timeout), sets the variable when up, prints one line; `build` never sets it. Skill section 6 sentence updated.

Link cards and other Storybook links use whatever storybookBase the build received, so in dev they also go local.

Tests: test:scripts 103 pass; docs-site typecheck clean; lint 0 errors. Page check: local base present with the variable, public without. docs:build succeeded; the built radio-field page frame source is the public https://titox.github.io/ds-pipeline-poc/storybook address. Curl check returned 200. Pages left generated with the local base. Converter test unchanged and passing. Strict TDD RED run was not captured separately (test and module written together).

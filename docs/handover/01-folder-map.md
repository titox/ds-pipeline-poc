# Folder map

What each folder holds, in the three repositories of the proof of concept.
Last updated 16 December 2026.

| Repository | What it is | GitHub | Bitbucket |
|---|---|---|---|
| `ds-pipeline-poc` | Design system: components, Storybook, documentation site, workflows, prototype studio, demos | `titox/ds-pipeline-poc` (public) | `poc-docusaurus/ds-pipeline-poc` |
| `rubylint3` | Figma plugin: RubyLint 3 and Ruby DS | `titox/rubylint3` (private) | `poc-docusaurus/rubylint3` |
| `poc-video` | The explainer videos, made in code with Remotion | `titox/poc-video` (private) | `poc-docusaurus/poc-video` |

---

## 1. `ds-pipeline-poc` (the main repository)

```
ds-pipeline-poc/
├── src/                   The design system itself
│   ├── ui/                React components
│   │   ├── primitives/    Small parts: Button, Input Field, Checkbox, Tag, Avatar…
│   │   ├── compositions/  Bigger blocks built from primitives (cards, forms, headers)
│   │   ├── layout/        Page layout helpers (Flex, Grid, Section)
│   │   ├── icons/         Icon components
│   │   ├── images/        Image components and placeholders
│   │   ├── hooks/         Shared React hooks
│   │   └── utils/         Small helpers
│   ├── stories/           Storybook pages (one per component, plus Welcome and Plugins)
│   ├── figma/             Code Connect files (link each component to Figma)
│   ├── studio/            Prototype studio: the screen where you start a prototype from a PRD
│   ├── prototype/         The prototype viewer and the latest prototype built by the studio
│   ├── theme.css          All design tokens (colours, spacing, type) as CSS variables
│   └── data/              Sample data used by the stories and prototypes
├── docs-site/             Docusaurus documentation site (the public docs)
│   └── docs/components/   One page per component + the Overview page
├── docs/                  Working documents
│   ├── handover/          ← This handover: folder map, guides, requirement files
│   ├── pages/             Source text of every component page (one file feeds Docusaurus and Supernova)
│   ├── components/        JSON contracts exported from the Figma plugin
│   ├── demo/              Live demos: ship-flow v2 and v3 (HTML), slides, scripts, clips
│   ├── pilot/             Reports of the plugin pilots
│   ├── supernova/         Notes and exports for the Supernova site
│   ├── PROCESS.md         Day-by-day log of how each component was shipped
│   └── BITBUCKET.md       How the Bitbucket pipeline and static site work
├── scripts/               Command-line tools run with npm (tokens, lint, checks, docs build)
├── eval/                  Rubric scorecards and checks of each shipped component
├── prototypes-site/       Built prototype gallery and studio (static, published as /prototypes/)
├── native-site/           Built iOS and Android documentation pages (static, published as /native/)
├── .claude/skills/        The Claude Code workflows
│   ├── ship-component/    Figma link → code, Storybook, docs, pull request
│   ├── ruby-ship/         Same workflow, driven from the Ruby DS plugin
│   └── prd-prototype/     PRD → clickable prototype (used by the studio)
├── .github/workflows/     GitHub: checks and deploy to GitHub Pages
├── bitbucket-pipelines.yml  Bitbucket: the same checks and deploy to the Bitbucket static site
├── studio.html, prototype.html, vite.prototype.config.mjs, vite.studio-static.config.mjs
│                          Entry pages and build settings of the studio and prototype viewer
├── package.json           The list of npm commands (see the start guide)
└── CLAUDE.md              Rules Claude Code follows in this repository
```

**Branches worth knowing.** `main` is what is live. Unfinished work is kept on branches, not merged:
`ship/ruby-ds-route`, `pilot/rubylint3`, `illustrations-from-plugin`, `company-edition`,
`company-illustrations`, `ship/avatar-family`, `storybook-11`, `test/two-engines`, `last-day-docs`.

---

## 2. `rubylint3` (the Figma plugin)

Newest work is on branch `ruby-ds`. `main` is the older RubyLint 3 baseline.

```
rubylint3/
├── src/
│   ├── code.ts            Plugin entry: runs inside Figma
│   ├── core/              Audit rules (naming, tokens, accessibility, platform rules)
│   ├── fixes/             Automatic fixes the designer approves
│   ├── api/               Calls to the Claude API (optional AI features)
│   ├── ui/                The plugin window (RubyLint)
│   ├── rubyds/            Ruby DS: the guided ship flow inside Figma
│   ├── rubyds-ui/         Ruby DS window
│   └── utils/             Helpers
├── dist/                  Built plugin: import dist/manifest.json in Figma
├── vendor/bridge/         Local bridge that lets Claude Code talk to the plugin
├── scripts/               Build helpers (assemble the window, sync the bridge)
├── tests/                 Automated tests
├── assets/fonts/          Fonts used in the plugin window
└── docs/superpowers/      Design spec and build plan of Ruby DS
```

| Branch | What it holds |
|---|---|
| `ruby-ds` | Ruby DS plugin (latest) |
| `ui/demo-polish` | Small UI polish for the demo |
| `company-edition` | Company rules edition, spec drafts |
| `illustrations`, `company-illustrations` | Do / don't and anatomy pictures made by the plugin |
| `main` | RubyLint 3 baseline |

---

## 3. `poc-video` (explainer videos)

```
poc-video/
├── src/                   The video, written in React (Remotion)
│   ├── Root.tsx           List of videos and scenes
│   ├── Scenes.tsx         The scenes, one after another
│   ├── video3.json        Timing of each spoken sentence
│   └── tokens.ts          Colours and type taken from the design system
├── public/audio/          Voice track (one file per sentence)
├── public/audio-placeholder/  Robot voice used before the final voice
├── scripts/build-audio.mjs    Makes the voice files and the subtitles
└── out/                   Finished videos: Video1-Woven, Video2-OneBeat, Video3-Clean-v12 (+ subtitles)
```

Not in the repository: `node_modules/` (rebuilt by `npm install`), `.env` (the voice service key), `tmp/`.

# Bitbucket: pipeline and static site

The repository runs on both GitHub and Bitbucket. GitHub keeps `.github/workflows/main.yml`
(GitHub Pages). Bitbucket uses `bitbucket-pipelines.yml` (Bitbucket static website). Both run the
same checks and build the same `dist/` folder.

## How the site is served

Bitbucket Cloud serves a static website from one special repository per workspace, named
`<workspace>.bitbucket.io`. Bitbucket does not build anything: it serves the files committed to
that repository. So the pipeline builds `dist/` and pushes it into that repository, under
`ds-pipeline-poc/`.

| | GitHub Pages | Bitbucket static website |
|---|---|---|
| Address | `https://<user>.github.io/ds-pipeline-poc/` | `https://<workspace>.bitbucket.io/ds-pipeline-poc/` |
| Docusaurus | `/ds-pipeline-poc/docs/` | `/ds-pipeline-poc/docs/` (same `baseUrl`) |
| Storybook | `/ds-pipeline-poc/storybook/` | `/ds-pipeline-poc/storybook/` |
| Deploy | Pages artifact | git push to `<workspace>.bitbucket.io` |
| Access | public | public, no login possible |
| Custom domain | yes | no |

Only the host changes. The pipeline sets `DOCS_SITE_URL` (Docusaurus `url`) and
`DOCS_STORYBOOK_BASE` (Storybook embeds in the docs pages) from `$BITBUCKET_WORKSPACE`.

## One-time setup

1. In the Bitbucket workspace, create a repository named exactly `<workspace>.bitbucket.io`.
2. Push this repository to Bitbucket (an SSH key under Personal settings > SSH keys works with
   any sign-in, Google included) and enable Pipelines (Repository settings > Pipelines).
3. Give the deploy write access to the site repository:
   - Free plan (no access tokens): Repository settings > Pipelines > SSH keys > Generate keys, then
     add that public key under Personal settings > SSH keys.
   - Plans with access tokens: a token with "Repositories: Write" on the site repository, saved in
     this repository as the Secured repository variable `PAGES_TOKEN`.
4. Push to `main`. The site appears at `https://<workspace>.bitbucket.io/ds-pipeline-poc/`.

## Limits to know

- Free plan: 50 Pipelines build minutes a month. One run takes about 2 to 4 minutes, so roughly
  12 to 20 deploys a month.
- Pull requests run the checks without deploying, as on GitHub.
- Still pointing at GitHub: `docs/pages/site.config.json` (`storybookBase`, `repoBase`), the
  Storybook welcome links in `src/stories/_welcome/Hero.tsx` and the `source=` lines in
  `src/figma/`. Change them when Bitbucket becomes the main home.

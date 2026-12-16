# Bitbucket Pages: publish and open every artifact on the web

Bitbucket publishes a website from one special repository per workspace, named
`<workspace>.bitbucket.io`. The pipeline in `ds-pipeline-poc` builds everything and copies it there
on every push to `main`. Nobody needs to log in to see it: the site is public.

## What is live today

Workspace `poc-docusaurus`, last published 16 December 2026 (commit `e99af8d`).

| Artifact | Address |
|---|---|
| Home (sample app) | https://poc-docusaurus.bitbucket.io/ds-pipeline-poc/ |
| Documentation (Docusaurus) | https://poc-docusaurus.bitbucket.io/ds-pipeline-poc/docs/ |
| Storybook | https://poc-docusaurus.bitbucket.io/ds-pipeline-poc/storybook/ |
| Prototype studio and gallery (read-only) | https://poc-docusaurus.bitbucket.io/ds-pipeline-poc/prototypes/ |
| Live demo of the ship-component flow | https://poc-docusaurus.bitbucket.io/ds-pipeline-poc/demo/ship-flow-v2/ |
| iOS documentation example | https://poc-docusaurus.bitbucket.io/ds-pipeline-poc/native/ios/ |
| Android documentation example | https://poc-docusaurus.bitbucket.io/ds-pipeline-poc/native/android/ |

The same pages are on GitHub Pages at `https://titox.github.io/ds-pipeline-poc/…` (same paths).

What is **not** on the web, and why:
- **The Figma plugin** runs only inside the Figma desktop app (see the start guide, Part D).
- **The studio's chat** (building a new prototype) needs Claude on your Mac. The web version shows the
  library of prototypes, their reports and single-file downloads.
- **The explainer videos** (`poc-video`) are not part of the pipeline. Section C adds them by hand.

---

## A. Publish from your own Bitbucket workspace (once)

Do the start guide first (Parts A and B). Then, on **bitbucket.org**:

1. **Create the site repository.** **Create** → **Repository**. Name it exactly
   `MY-WORKSPACE.bitbucket.io` (your workspace name, then `.bitbucket.io`). README: **No**.
2. **Turn on Pipelines** in `ds-pipeline-poc`: repository → **Repository settings** →
   **Pipelines** → **Settings** → switch **Enable Pipelines** on.
3. **Let the pipeline write to the site repository.**
   - In `ds-pipeline-poc`: **Repository settings** → **Pipelines** → **SSH keys** →
     **Generate keys** → **Copy public key**.
   - Your avatar → **Personal Bitbucket settings** → **SSH keys** → **Add key**.
     Label: `Pipelines deploy`. Paste the key. **Add key**.
   - (Paid plans only, instead: an access token with "Repositories: Write" on the site
     repository, saved in `ds-pipeline-poc` as a **Secured** repository variable named `PAGES_TOKEN`.)
4. **Start a deploy.** Push anything to `main`, or: `ds-pipeline-poc` → **Pipelines** →
   **Run pipeline** → branch `main` → **Run**.
5. **Wait 3–5 minutes.** Both steps turn green ("Checks and build", then "Deploy to Bitbucket static site").
6. **Open** `https://MY-WORKSPACE.bitbucket.io/ds-pipeline-poc/` and the paths in the table above,
   with your workspace name in place of `poc-docusaurus`.

The pipeline reads the workspace name by itself (`$BITBUCKET_WORKSPACE`), so no file needs editing.

## B. Publish a change

1. Change files on your Mac and check them locally (start guide, Part D).
2. `git add -A && git commit -m "What changed" && git push`
3. The pipeline runs the checks. If they pass on `main`, the site updates in 3–5 minutes.
   If a step turns red, open it in **Pipelines**: the last lines say what failed.
   Pull requests run the checks without publishing.

## C. Put the explainer videos on the site (optional, by hand)

The pipeline replaces only the `ds-pipeline-poc/` folder of the site, so a `videos/` folder next to it stays.

```bash
cd ~/Projects && git clone git@bitbucket.org:MY-WORKSPACE/MY-WORKSPACE.bitbucket.io.git site
```

```bash
mkdir -p site/videos && cp poc-video/out/*.mp4 poc-video/out/*.srt site/videos/
```

```bash
cd site && git add -A && git commit -m "Explainer videos" && git push
```

Open `https://MY-WORKSPACE.bitbucket.io/videos/Video3-Clean-v12.mp4` (or `Video1-Woven.mp4`, `Video2-OneBeat.mp4`).
Videos are large: keep only the ones you need, because the repository holds every version you push.

## D. Things to know

| Topic | Detail |
|---|---|
| Free plan | 50 pipeline minutes a month; one run takes 3–5 minutes, so about 10–15 deploys a month. |
| Access | The static site is always public. Do not publish anything confidential. |
| Addresses | No custom domain on Bitbucket. Paths are fixed under `/ds-pipeline-poc/`, whatever the repository is called. |
| Links still pointing at GitHub | `docs/pages/site.config.json` (`storybookBase`, `repoBase`), the Storybook welcome links in `src/stories/_welcome/Hero.tsx` and the `source=` lines in `src/figma/`. Change them if Bitbucket becomes the only home. |
| iOS and Android pages | Already built (in `native-site/`); the pipeline copies them as they are. |
| Newer demo (v3) | `docs/demo/ship-flow-v3/` is not in the pipeline yet; add a copy line next to the v2 line in `bitbucket-pipelines.yml` to publish it. |
| More detail | `docs/BITBUCKET.md`. |

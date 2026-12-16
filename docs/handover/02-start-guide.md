# Start guide: copy the project to your own Bitbucket and run everything

For a Mac with nothing installed. No coding knowledge needed: copy each grey box, paste it in
Terminal, press Return, and wait until the text stops moving.

**Time:** about 60 minutes the first time (most of it is waiting for downloads).
**You need:** a Mac, an internet connection, your Mac password, and a Bitbucket account.

> **Words used here**
> - **Terminal**: the Mac app where you type commands. Open it with ⌘ Space, type `Terminal`, press Return.
> - **Repository (repo)**: a project folder with its full history.
> - **Clone**: download a repository to your Mac.
> - **Commit**: save a snapshot of your changes, with a short note.
> - **Push**: send your commits to Bitbucket.
> - **Server**: a program that shows a website on your own Mac. It runs until you press `Control C`.

---

## Part A. Install the tools (once)

### A1. Apple's developer tools (gives you `git`)

```bash
xcode-select --install
```

A window opens. Click **Install** and wait (5–15 minutes). If it says "already installed", go on.

### A2. Homebrew (installs the other tools)

```bash
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
```

It asks for your Mac password (nothing shows while you type; that is normal). At the end it prints
two or three lines under **Next steps**: copy and run them. Then close Terminal and open it again.

Check: `brew --version` prints a version number.

### A3. Node.js 22 (runs the project)

```bash
brew install node@22
```

```bash
echo 'export PATH="/opt/homebrew/opt/node@22/bin:$PATH"' >> ~/.zprofile && source ~/.zprofile
```

Check: `node -v` prints `v22.` followed by numbers.

### A4. Tell git who you are

Change the name and email to yours, then run:

```bash
git config --global user.name "Your Name"
```

```bash
git config --global user.email "you@example.com"
```

### A5. Connect your Mac to Bitbucket (SSH key)

1. Make a key (press Return at every question, three times):

   ```bash
   ssh-keygen -t ed25519 -C "you@example.com"
   ```

2. Copy the key to the clipboard:

   ```bash
   pbcopy < ~/.ssh/id_ed25519.pub
   ```

3. In the browser: **bitbucket.org** → your avatar (bottom left) → **Personal Bitbucket settings** →
   **SSH keys** → **Add key**. Label: `My Mac`. Paste in **Key** (⌘ V). Click **Add key**.
4. Test:

   ```bash
   ssh -T git@bitbucket.org
   ```

   Type `yes` if asked. Success looks like: `authenticated via ssh key. You can use git to connect to Bitbucket.`

---

## Part B. Copy the project into your Bitbucket (once)

### B1. Create three empty repositories on Bitbucket

On **bitbucket.org** → **Create** (the `+` button) → **Repository**. Do this three times:

| Repository name | Settings |
|---|---|
| `ds-pipeline-poc` | Include a README: **No**. Include .gitignore: **No** |
| `rubylint3` | Same |
| `poc-video` | Same |

Write down your **workspace** name: it is the part after `bitbucket.org/` in the address bar
(for example `bitbucket.org/my-workspace/ds-pipeline-poc` → `my-workspace`).

### B2. Make a folder for the projects

```bash
mkdir -p ~/Projects && cd ~/Projects
```

### B3. Download (clone) the three repositories

The main repository is public:

```bash
git clone https://github.com/titox/ds-pipeline-poc.git
```

The plugin and the videos are private: ask the project owner to give you read access first
(on Bitbucket workspace `poc-docusaurus`, or on GitHub). Then:

```bash
git clone git@bitbucket.org:poc-docusaurus/rubylint3.git
```

```bash
git clone git@bitbucket.org:poc-docusaurus/poc-video.git
```

### B4. Point each copy at your own Bitbucket and send it there

Replace `MY-WORKSPACE` with your workspace name from B1. Run the block for each repository.

```bash
cd ~/Projects/ds-pipeline-poc
```

```bash
git remote rename origin source && git remote add origin git@bitbucket.org:MY-WORKSPACE/ds-pipeline-poc.git
```

```bash
git push -u origin main
```

Optional, to also copy every branch (unfinished work is kept on branches):

```bash
for b in $(git branch -r --format='%(refname:lstrip=3)' | grep -v '^HEAD$'); do git push origin "source/${b}:refs/heads/${b}"; done
```

Do the same for the other two:

```bash
cd ~/Projects/rubylint3 && git remote rename origin source && git remote add origin git@bitbucket.org:MY-WORKSPACE/rubylint3.git
```

```bash
for b in $(git branch -r --format='%(refname:lstrip=3)' | grep -v '^HEAD$'); do git push origin "source/${b}:refs/heads/${b}"; done
```

```bash
cd ~/Projects/poc-video && git remote rename origin source && git remote add origin git@bitbucket.org:MY-WORKSPACE/poc-video.git && git push -u origin main
```

Open your repositories on bitbucket.org: you should see the files.

---

## Part C. Save and send your changes (every time you change something)

Inside the repository folder (for example `cd ~/Projects/ds-pipeline-poc`):

1. See what changed:

   ```bash
   git status
   ```

2. Get today's changes from Bitbucket first (if someone else works on it too):

   ```bash
   git pull
   ```

3. Save a snapshot with a short note:

   ```bash
   git add -A && git commit -m "Describe what you changed"
   ```

4. Send it to Bitbucket:

   ```bash
   git push
   ```

Tip: to work on something without touching `main`, make a branch first:
`git switch -c my-change`, then commit, then `git push -u origin my-change`, and open a pull request on bitbucket.org.

---

## Part D. Run everything on your Mac

First time only, install the project's parts (5–10 minutes):

```bash
cd ~/Projects/ds-pipeline-poc && npm ci && npm ci --prefix docs-site
```

Each server below runs in its **own Terminal tab** (⌘ T opens a new tab; start each with the `cd` line).
To stop a server: click its tab and press `Control C`.

| What | Command (in `~/Projects/ds-pipeline-poc`) | Open in the browser |
|---|---|---|
| **Storybook** (all components) | `npm run storybook` | http://localhost:6006 |
| **Documentation site** (Docusaurus) | `npm run docs:dev` | http://localhost:3000/ds-pipeline-poc/docs/ |
| **Prototype studio** | `npm run studio` | http://localhost:8010/studio.html |
| **Prototype viewer** (latest prototype) | same server as the studio | http://localhost:8010/prototype.html |
| **Demos, prototype gallery, iOS and Android pages** | `python3 -m http.server 8080` | see below |

With the `8080` server running:

| What | Address |
|---|---|
| Live demo of the ship-component flow | http://localhost:8080/docs/demo/ship-flow-v2/ |
| Newer demo (v3) | http://localhost:8080/docs/demo/ship-flow-v3/ |
| Prototype gallery (built studio and prototypes) | http://localhost:8080/prototypes-site/ |
| iOS documentation example | http://localhost:8080/native-site/ios/ |
| Android documentation example | http://localhost:8080/native-site/android/ |

Notes:
- The documentation site shows Storybook examples inside its pages. Start Storybook first so they come from your Mac.
- The studio's chat builds prototypes with Claude. For that you also need Claude Code, signed in:
  `npm install -g @anthropic-ai/claude-code`, then run `claude` once and sign in. Then run
  `npm install --prefix .claude/skills/prd-prototype`. Prototypes are saved in a `docs/prototypes`
  folder next to the project folder (`~/Projects/docs/prototypes`).

### The videos

```bash
cd ~/Projects/poc-video && npm ci
```

- Watch the finished videos: open the `out` folder (`open out`) and double-click a `.mp4` file.
- Edit the video: `npm run studio`, then open the address it prints (usually http://localhost:3000;
  if the documentation site already uses 3000, it picks the next free number and tells you).
- Make a new video file: `npm run render` (writes `out/Video3-Clean.mp4`).

### The Figma plugin

```bash
cd ~/Projects/rubylint3 && git switch ruby-ds && npm ci && npm run build
```

1. Open the **Figma desktop app** (the plugin cannot be added in the browser).
2. Open any design file → menu **Plugins** → **Development** → **Import plugin from manifest…**
3. Pick `~/Projects/rubylint3/dist/manifest.json`.
4. Run it from **Plugins** → **Development** → **Ruby DS**.

---

## Part E. When something goes wrong

| You see | Do this |
|---|---|
| `command not found: brew` | Close Terminal, open it again. If it persists, redo A2 and run the "Next steps" lines. |
| `command not found: node` or `npm` | Redo the second line of A3, then close and reopen Terminal. |
| `Permission denied (publickey)` | Redo A5. Check the key is under **Personal** settings, not repository settings. |
| `remote origin already exists` | You already did B4 for this folder: skip to `git push`. |
| `Port 6006 is already in use` (or another number) | That server is already running in another tab. Use it, or stop it with `Control C` there. |
| `npm ci` fails | Check `node -v` says 22, then run `rm -rf node_modules` and `npm ci` again. |
| `rejected … fetch first` on push | Run `git pull`, then `git push` again. |
| The docs page shows no Storybook examples | Start Storybook (`npm run storybook`) and reload the page. |

To publish all of this on the web from your Bitbucket, read **03-bitbucket-pages.md**.

# Start guide: copy the project to your own Bitbucket and run everything

For a Mac with nothing installed. No coding knowledge needed.

**Time:** about 60–90 minutes the first time, most of it waiting for downloads.
**You need:** a Mac, an internet connection, your Mac login password, a Bitbucket account,
and read access to two private repositories (step B1).

---

## How to use this guide

Every step has the same parts:

- **Do**: what to click or type.
- **Copy and paste**: a grey box. Copy the **whole** box, paste it into Terminal, press **Return**.
- **You should see**: what appears when it worked.
- **If not**: what to do when something else appears. Part I has more.

### How to copy and paste a command

1. Select all the text in the grey box with the mouse (or use the **Copy** button some viewers show at its top right).
2. Press **⌘ C** (Command and C) to copy.
3. Click inside the Terminal window.
4. Press **⌘ V** (Command and V) to paste.
5. Press **Return**.
6. Wait until a new line ending in `%` appears and the text stops moving. That means it has finished.

> **Words used here**
> - **Terminal**: the Mac app where you type commands.
> - **Prompt**: the line ending in `%` where you type. When you see it again, the last command has finished.
> - **Repository (repo)**: a project folder with its full history.
> - **Clone**: download a repository to your Mac.
> - **Commit**: save a snapshot of your changes, with a short note.
> - **Push**: send your commits to Bitbucket. **Pull**: get the latest commits from Bitbucket.
> - **Branch**: a separate line of work, so changes do not touch `main` until you decide.
> - **Server**: a program that shows a website on your own Mac. It keeps running until you press **Control C**.
> - **localhost**: your own Mac, as a web address (for example `http://localhost:6006`).

### Three rules that avoid most problems

1. Paste **one** grey box at a time and wait for the `%` prompt before the next.
2. When you type your Mac password in Terminal, **nothing appears** (no dots, no stars). That is normal: type it and press Return.
3. If a box contains `MY-WORKSPACE` or `you@example.com`, change that word **before** pressing Return (paste, use the arrow keys to move, delete, type, then Return). Or paste it first into Notes, edit it there, and copy it again.

---

## Part A. Install the tools (once per Mac)

### A0. Open Terminal and check your Mac's chip

1. **Do:** press **⌘ Space**, type `Terminal`, press **Return**. A window with a `%` prompt opens.
2. **Do:** Keep the Terminal in the Dock: right-click its icon in the Dock → **Options** → **Keep in Dock**.
3. **Copy and paste:**

   ```bash
   uname -m
   ```

4. **You should see:** `arm64` (Apple chip, M1/M2/M3/M4…) or `x86_64` (older Intel Mac).
   Write it down: step A2 is slightly different for each.

### A1. Install Apple's developer tools (gives you `git`)

1. **Copy and paste:**

   ```bash
   xcode-select --install
   ```

2. **You should see:** a window "The xcode-select command requires the command line developer tools…". Click **Install**, then **Agree**.
3. **Wait** 5–20 minutes until the window says "The software was installed". Click **Done**.
4. **Check. Copy and paste:**

   ```bash
   git --version
   ```

5. **You should see:** `git version 2.` followed by numbers.
6. **If not:** if Terminal said `command line tools are already installed`, that is fine; go on.

### A2. Install Homebrew (it installs the other tools)

1. **Copy and paste:**

   ```bash
   /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
   ```

2. **You should see:** `Password:`. Type your Mac login password (nothing appears) and press **Return**.
3. **You should see:** `Press RETURN/ENTER to continue or any other key to abort`. Press **Return**.
4. **Wait** 5–15 minutes. It ends with `Installation successful!` and a section **Next steps**.
5. **Make Terminal find Homebrew.**
   - Apple chip (`arm64` in A0). **Copy and paste:**

     ```bash
     echo 'eval "$(/opt/homebrew/bin/brew shellenv)"' >> ~/.zprofile && eval "$(/opt/homebrew/bin/brew shellenv)"
     ```

   - Intel Mac (`x86_64` in A0): nothing to do.
6. **Check. Copy and paste:**

   ```bash
   brew --version
   ```

7. **You should see:** `Homebrew 4.` (or higher) followed by numbers.
8. **If not:** `command not found: brew` → close Terminal (**⌘ Q**), open it again, and run the check again. If it still fails, repeat step 5.

### A3. Install Node.js 22 (it runs the project)

1. **Copy and paste:**

   ```bash
   brew install node@22
   ```

2. **Wait** 2–5 minutes until the `%` prompt returns.
3. **Make Terminal find Node 22. Copy and paste:**

   ```bash
   echo 'export PATH="$(brew --prefix node@22)/bin:$PATH"' >> ~/.zprofile && source ~/.zprofile
   ```

4. **Check. Copy and paste:**

   ```bash
   node -v && npm -v
   ```

5. **You should see:** two lines: `v22.` followed by numbers, then a number like `10.9.2`.
6. **If not:** if the first line starts with another number (for example `v26`), another Node is installed. Run step 3 again, close and reopen Terminal, and check again.

### A4. Tell git who you are

This name and email are written on every commit you make.

1. **Copy and paste** (change `Your Name` first):

   ```bash
   git config --global user.name "Your Name"
   ```

2. **Copy and paste** (change the email first; use the email of your Bitbucket account):

   ```bash
   git config --global user.email "you@example.com"
   ```

3. **Copy and paste** (so new repositories start on `main`):

   ```bash
   git config --global init.defaultBranch main && git config --global pull.rebase false
   ```

4. **Check. Copy and paste:**

   ```bash
   git config --global --list
   ```

5. **You should see:** `user.name=…` and `user.email=…` with your details.

### A5. Connect your Mac to Bitbucket with an SSH key

An SSH key lets your Mac send work to Bitbucket without typing a password every time.

1. **Make the key. Copy and paste** (change the email first):

   ```bash
   ssh-keygen -t ed25519 -C "you@example.com"
   ```

2. **You should see:** `Enter file in which to save the key`. Press **Return**.
3. **You should see:** `Enter passphrase`. Press **Return** (empty). Then `Enter same passphrase again`: press **Return** again.
4. **You should see:** `Your identification has been saved` and a small square of characters (the "randomart").
5. **Copy the key to the clipboard. Copy and paste:**

   ```bash
   pbcopy < ~/.ssh/id_ed25519.pub
   ```

   Nothing appears: the key is now on the clipboard.
6. **Add it to Bitbucket**, in the browser:
   1. Go to **bitbucket.org** and sign in.
   2. Click your **avatar** (round picture, bottom left or top right).
   3. Click **Personal Bitbucket settings**.
   4. In the left menu, under **Security**, click **SSH keys**.
   5. Click **Add key**.
   6. **Label:** `My Mac`.
   7. **Key:** click in the box and press **⌘ V**. It starts with `ssh-ed25519`.
   8. Click **Add key**.
7. **Test. Copy and paste:**

   ```bash
   ssh -T git@bitbucket.org
   ```

8. **You should see** the first time: `Are you sure you want to continue connecting (yes/no/[fingerprint])?` Type `yes` and press **Return**.
9. **You should see:** `authenticated via ssh key.` and `You can use git to connect to Bitbucket. Shell access is disabled`.
10. **If not:** `Permission denied (publickey)` → the key was not added, or was added under a repository instead of **Personal** settings. Repeat steps 5 and 6.

### A6. Optional: Claude Code (only to build prototypes with the studio's chat)

1. **Copy and paste:**

   ```bash
   npm install -g @anthropic-ai/claude-code
   ```

2. **Copy and paste:**

   ```bash
   claude
   ```

3. **You should see:** a welcome screen. Follow it to sign in with your Claude account (it opens the browser).
4. Type `/exit` and press **Return** to leave.

**Part A done.** You do not need to repeat it on this Mac.

---

## Part B. Get access and create your repositories on Bitbucket (once)

### B1. Ask for read access to the private repositories

`ds-pipeline-poc` is public. `rubylint3` (the Figma plugin) and `poc-video` (the videos) are private.

1. **Do:** send the project owner the email of your Bitbucket account and ask for **Read** access to
   `poc-docusaurus/rubylint3` and `poc-docusaurus/poc-video`.
   (Owner: repository → **Repository settings** → **Repository permissions** → **Add users** → email → **Read** → **Confirm**.)
2. **You should see:** an email from Bitbucket "You have been given access…". Open the link once.
3. **Check:** open `https://bitbucket.org/poc-docusaurus/rubylint3` in the browser. You should see the files.

### B2. Find your workspace name

1. On **bitbucket.org**, click your avatar → **All workspaces** (or look at the address bar on your Bitbucket home page).
2. Your workspace name is the word after `bitbucket.org/` (for example `bitbucket.org/anna-design/` → `anna-design`).
3. **Write it down.** Everywhere this guide says `MY-WORKSPACE`, use that word.

### B3. Create three empty repositories

Repeat these steps three times, with the names `ds-pipeline-poc`, `rubylint3` and `poc-video`:

1. On **bitbucket.org**, click **Create** (the `+` button) → **Repository**.
2. **Workspace:** your workspace from B2.
3. **Project:** pick any, or click **Create new project** and call it `Design system`.
4. **Repository name:** exactly `ds-pipeline-poc` (then `rubylint3`, then `poc-video`). Lower case, no spaces.
5. **Access level:** tick **Private repository** (recommended).
6. **Include a README?** choose **No**. **This is important:** with a README, the first push is refused.
7. **Default branch name:** `main`.
8. **Include .gitignore?** choose **No**.
9. Click **Create repository**.
10. **You should see:** a page "Let's put some bits in your bucket" with an empty repository.

**If you already created one with a README:** repository → **Repository settings** → **Delete repository**, then create it again with **No**.

---

## Part C. Copy the three repositories to your Mac and to your Bitbucket (once)

### C1. Make a folder for the projects

1. **Copy and paste:**

   ```bash
   mkdir -p ~/Projects && cd ~/Projects && pwd
   ```

2. **You should see:** `/Users/<your-name>/Projects`. In Finder this is your home folder → **Projects**.

### C2. Download (clone) the three repositories

1. **The main repository. Copy and paste:**

   ```bash
   cd ~/Projects && git clone https://github.com/titox/ds-pipeline-poc.git
   ```

   **You should see:** `Cloning into 'ds-pipeline-poc'...`, counting lines, and the prompt again (1–3 minutes).
2. **The plugin. Copy and paste:**

   ```bash
   cd ~/Projects && git clone git@bitbucket.org:poc-docusaurus/rubylint3.git
   ```

3. **The videos. Copy and paste:**

   ```bash
   cd ~/Projects && git clone git@bitbucket.org:poc-docusaurus/poc-video.git
   ```

4. **Check. Copy and paste:**

   ```bash
   ls ~/Projects
   ```

5. **You should see:** `ds-pipeline-poc   poc-video   rubylint3`.
6. **If not:** `Repository not found` or `Permission denied` on 2 or 3 → step B1 (access) or A5 (SSH key) is not done.

### C3. Send `ds-pipeline-poc` to your Bitbucket

The copy you downloaded still points at the original. These steps rename the original to `source`
(so you can still get updates from it) and add **your** Bitbucket as `origin` (where you send your work).

1. **Go into the folder. Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc
   ```

2. **Rename the original. Copy and paste:**

   ```bash
   git remote rename origin source
   ```

3. **Add your Bitbucket.** Paste, change `MY-WORKSPACE`, then press Return:

   ```bash
   git remote add origin git@bitbucket.org:MY-WORKSPACE/ds-pipeline-poc.git
   ```

4. **Check. Copy and paste:**

   ```bash
   git remote -v
   ```

5. **You should see** four lines: two `origin` lines with **your** workspace, two `source` lines with `github.com/titox`.
   **If** `origin` shows the wrong workspace: `git remote set-url origin git@bitbucket.org:MY-WORKSPACE/ds-pipeline-poc.git` with the right word.
6. **Send `main`. Copy and paste:**

   ```bash
   git push -u origin main
   ```

7. **You should see:** `Writing objects: 100%`, then `* [new branch] main -> main` and `branch 'main' set up to track 'origin/main'`.
8. **Send every other branch too** (unfinished work is kept on branches). **Copy and paste:**

   ```bash
   for b in $(git branch -r --format='%(refname:lstrip=3)' | grep -v '^HEAD$'); do git push origin "source/${b}:refs/heads/${b}"; done
   ```

9. **You should see:** one `* [new branch]` line per branch (for `main`, which you already sent, it says `Everything up-to-date`).
10. **Check in the browser:** open `https://bitbucket.org/MY-WORKSPACE/ds-pipeline-poc` → **Source**. You should see the folders (`src`, `docs`, `docs-site`…). The **Branches** page lists about 30 branches.

### C4. Send `rubylint3` to your Bitbucket

1. **Copy and paste:**

   ```bash
   cd ~/Projects/rubylint3 && git remote rename origin source
   ```

2. **Paste, change `MY-WORKSPACE`, Return:**

   ```bash
   git remote add origin git@bitbucket.org:MY-WORKSPACE/rubylint3.git
   ```

3. **Copy and paste:**

   ```bash
   for b in $(git branch -r --format='%(refname:lstrip=3)' | grep -v '^HEAD$'); do git push origin "source/${b}:refs/heads/${b}"; done
   ```

4. **Copy and paste** (so `git push` works later without extra words):

   ```bash
   git branch --set-upstream-to=origin/main main
   ```

5. **You should see:** six `* [new branch]` lines (`main`, `ruby-ds`, `illustrations`, …).

### C5. Send `poc-video` to your Bitbucket

1. **Copy and paste:**

   ```bash
   cd ~/Projects/poc-video && git remote rename origin source
   ```

2. **Paste, change `MY-WORKSPACE`, Return:**

   ```bash
   git remote add origin git@bitbucket.org:MY-WORKSPACE/poc-video.git
   ```

3. **Copy and paste:**

   ```bash
   git push -u origin main
   ```

4. **You should see:** `* [new branch] main -> main`. It takes longer (the videos are about 16 MB).

**Part C done.** Your three repositories are on your Mac and in your Bitbucket.

---

## Part D. Install the project's parts (once, and again after big updates)

1. **Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc && npm ci
   ```

2. **Wait** 2–5 minutes. **You should see** at the end: `added 1… packages` and the prompt.
3. **Copy and paste** (the documentation site has its own parts):

   ```bash
   cd ~/Projects/ds-pipeline-poc && npm ci --prefix docs-site
   ```

4. **Optional, only if you did A6 (studio chat). Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc && npm install --prefix .claude/skills/prd-prototype
   ```

5. **If not:** warnings (`npm warn …`) are normal. Only `npm error` lines matter; see Part I.

---

## Part E. Run the design system on your Mac

Each server needs its **own Terminal tab**, because it keeps running:

- **New tab:** in Terminal press **⌘ T**.
- **Stop a server:** click its tab and press **Control C** (the Control key, not Command).
- **Switch tabs:** **⌘ Shift ]** and **⌘ Shift [**, or click the tab.

### E1. Storybook (every component, interactive)

1. Open a new tab (**⌘ T**). **Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc && npm run storybook
   ```

2. **Wait** 20–60 seconds. **You should see** a box with `Storybook … started` and `Local: http://localhost:6006/`.
3. **Open in the browser:** http://localhost:6006
4. **You should see:** the Welcome page, with the component list on the left.
5. **Leave this tab running.** The documentation site (E2) uses it for its live examples.

### E2. Documentation site (Docusaurus)

1. Open a new tab (**⌘ T**). **Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc && npm run docs:dev
   ```

2. **Wait** 30–90 seconds. **You should see:** `docs: pages use the local Storybook` and `Docusaurus website is running at: http://localhost:3000/ds-pipeline-poc/docs/`.
3. **Open:** http://localhost:3000/ds-pipeline-poc/docs/
4. **You should see:** the Overview page with the status board. Open any component: its page has three tabs (Usage, Design, Code).
5. **If** the examples inside the pages are empty: E1 is not running. Start it, then reload the page (**⌘ R**).

### E3. Prototype studio and prototype viewer

1. Open a new tab (**⌘ T**). **Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc && npm run studio
   ```

2. **You should see:** `VITE … ready` and `Local: http://localhost:8010/`.
3. **Open the studio:** http://localhost:8010/studio.html — the library of prototypes and **New prototype**.
4. **Open the latest prototype:** http://localhost:8010/prototype.html
5. To build a new prototype with the chat, A6 and Part D step 4 must be done. Your prototypes are saved in `~/Projects/docs/prototypes` (one folder above the project).

### E4. Demos, prototype gallery, iOS and Android pages (one simple server)

These are ready-made pages; a simple file server shows them.

1. Open a new tab (**⌘ T**). **Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc && python3 -m http.server 8080
   ```

2. **You should see:** `Serving HTTP on :: port 8080`.
3. **Open any of these:**

   | What | Address |
   |---|---|
   | Live demo of the ship-component flow | http://localhost:8080/docs/demo/ship-flow-v2/ |
   | Newer demo (v3) | http://localhost:8080/docs/demo/ship-flow-v3/ |
   | Prototype gallery (built studio) | http://localhost:8080/prototypes-site/ |
   | iOS documentation example | http://localhost:8080/native-site/ios/ |
   | Android documentation example | http://localhost:8080/native-site/android/ |

4. **If** `python3` asks to install developer tools: step A1 is not finished.

### E5. The sample app (optional)

1. New tab. **Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc && npm run app:dev
   ```

2. **Open** the address it prints (usually http://localhost:5173).

### Summary of addresses

| Server (tab) | Command | Address |
|---|---|---|
| Storybook | `npm run storybook` | http://localhost:6006 |
| Docs | `npm run docs:dev` | http://localhost:3000/ds-pipeline-poc/docs/ |
| Studio | `npm run studio` | http://localhost:8010/studio.html |
| Static pages | `python3 -m http.server 8080` | http://localhost:8080/… |
| Sample app | `npm run app:dev` | http://localhost:5173 |

---

## Part F. The explainer videos

1. **Install (once). Copy and paste:**

   ```bash
   cd ~/Projects/poc-video && npm ci
   ```

2. **Watch the finished videos. Copy and paste:**

   ```bash
   open ~/Projects/poc-video/out
   ```

   A Finder window opens. Double-click `Video1-Woven.mp4`, `Video2-OneBeat.mp4` or `Video3-Clean-v12.mp4`.
3. **Edit a video.** New tab. **Copy and paste:**

   ```bash
   cd ~/Projects/poc-video && npm run studio
   ```

   **You should see:** `Server ready` and an address. Open it (usually http://localhost:3000; if the docs site
   already uses 3000, it picks 3001 and says so). Pick `Video3-Clean` on the left and press the play button.
4. **Make a new video file. Copy and paste:**

   ```bash
   cd ~/Projects/poc-video && npm run render
   ```

   It takes a few minutes and writes `out/Video3-Clean.mp4`.

---

## Part G. The Figma plugin (Ruby DS)

1. **Build it. Copy and paste:**

   ```bash
   cd ~/Projects/rubylint3 && git switch ruby-ds && npm ci && npm run build
   ```

2. **You should see:** `Switched to branch 'ruby-ds'`, then the install, then build lines and the prompt. A `dist` folder now exists.
3. **Install the Figma desktop app** if you only use Figma in the browser: https://www.figma.com/downloads/ (plugins in development only load in the desktop app).
4. **Add the plugin to Figma:**
   1. Open the Figma desktop app and any design file.
   2. Top menu: **Plugins** → **Development** → **Import plugin from manifest…**
   3. In the file window press **⌘ Shift G**, paste `~/Projects/rubylint3/dist/manifest.json`, press **Return**, then click **Open**.
5. **Run it:** **Plugins** → **Development** → **💎 Ruby DS**.
6. **After you change the plugin's code:** run `npm run build` again (step 1 without `git switch`), then in Figma close and reopen the plugin.

---

## Part H. Save and send your changes (every time)

Do this inside the repository you changed (for example `cd ~/Projects/ds-pipeline-poc`).

### H1. Before you start working each day: get the latest

1. **Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc && git switch main && git pull
   ```

2. **You should see:** `Already up to date.` or a list of changed files.

### H2. Work on a branch (recommended)

1. **Make a branch** (change `my-change` to a short name with dashes, like `button-colours`):

   ```bash
   git switch -c my-change
   ```

2. **You should see:** `Switched to a new branch 'my-change'`.

### H3. See what you changed

1. **Copy and paste:**

   ```bash
   git status
   ```

2. **You should see:** files in red (`modified:` or `Untracked files:`). Nothing in red = nothing to save.
3. Optional, to see the exact lines: `git diff` (press **q** to leave).

### H4. Save a snapshot (commit)

1. **Copy and paste** (change the note in quotes first):

   ```bash
   git add -A && git commit -m "Describe what you changed in a few words"
   ```

2. **You should see:** `[my-change 1a2b3c4] Describe what you changed…` and `N files changed`.

### H5. Send it to Bitbucket (push)

1. First push of a new branch. **Copy and paste:**

   ```bash
   git push -u origin HEAD
   ```

2. Later pushes on the same branch: just

   ```bash
   git push
   ```

3. **You should see:** `To bitbucket.org:MY-WORKSPACE/…` and the branch name.

### H6. Put it into `main` with a pull request

1. In the browser open your repository → **Pull requests** → **Create pull request**.
2. **Source:** your branch. **Destination:** `main`.
3. Write a title, click **Create pull request**.
4. The pipeline runs the checks (about 3–5 minutes). When they are green, click **Merge**.
5. A merge into `main` publishes the website (see `03-bitbucket-pages.md`).
6. Back on your Mac: run H1 again to get the merged `main`.

### H7. Get updates from the original project (optional)

1. **Copy and paste:**

   ```bash
   cd ~/Projects/ds-pipeline-poc && git switch main && git pull source main && git push origin main
   ```

---

## Part I. When something goes wrong

| You see | Why | Do this |
|---|---|---|
| `command not found: brew` | Terminal does not know where Homebrew is | Close Terminal (⌘ Q), reopen. Still failing: redo A2 step 5. |
| `command not found: node` or `npm` | Node 22 is not on the path | Redo A3 step 3, close and reopen Terminal. |
| `node -v` shows `v26` or another number | Another Node is first on the path | Redo A3 step 3, reopen Terminal. |
| `Permission denied (publickey)` | Bitbucket does not know your SSH key | Redo A5 steps 5–6. The key must be under **Personal** settings. |
| `Repository not found` | No access, or wrong workspace name | Check B1 (access) and the spelling of `MY-WORKSPACE`. |
| `remote origin already exists` | Step C3/C4/C5 was already done | Skip to the `git push` line. To change it: `git remote set-url origin <address>`. |
| `rejected … fetch first` or `non-fast-forward` | Bitbucket has commits you do not have | Run `git pull`, then `git push` again. On a new empty repo created **with** a README: delete and re-create it without (B3). |
| `Port 6006 is already in use` (or 3000, 8010, 8080) | That server already runs in another tab | Use that tab, or stop it there with **Control C**, then start again. |
| `npm error` during `npm ci` | Wrong Node version or a broken download | Check `node -v` says 22. Then `rm -rf node_modules` and run `npm ci` again. |
| `CONFLICT (content)` after `git pull` | You and someone else changed the same lines | Ask for help, or `git merge --abort` to go back to before the pull. |
| The docs page shows no live examples | Storybook (E1) is not running | Start E1, reload the page with ⌘ R. |
| Figma: "Import plugin from manifest" is missing | You are in Figma in the browser | Use the Figma desktop app (G3). |
| Something froze in Terminal | A server is running in that tab | Press **Control C**, or open a new tab with ⌘ T. |

**Starting the next day:** open Terminal, then start only the servers you need (Part E). Parts A–D are not repeated.

---

## Part J. Cheat sheet

| Task | Command |
|---|---|
| Go to the project | `cd ~/Projects/ds-pipeline-poc` |
| Get the latest | `git pull` |
| New branch | `git switch -c my-change` |
| Go back to main | `git switch main` |
| What changed | `git status` |
| Save | `git add -A && git commit -m "Note"` |
| Send (first time on a branch) | `git push -u origin HEAD` |
| Send (later) | `git push` |
| Storybook | `npm run storybook` → http://localhost:6006 |
| Docs | `npm run docs:dev` → http://localhost:3000/ds-pipeline-poc/docs/ |
| Studio | `npm run studio` → http://localhost:8010/studio.html |
| Static pages | `python3 -m http.server 8080` → http://localhost:8080/ |
| Stop a server | **Control C** in its tab |

To publish all of this on the web from your Bitbucket, read **03-bitbucket-pages.md**.

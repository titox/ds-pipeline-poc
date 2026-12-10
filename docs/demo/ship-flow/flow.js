// Ship-component flow, Tag example: autoplayed demo for a screen recording.
// Three actors on three spaces: Figma + Ruby DS (0), Claude Code (1), browser (2).
// Facts come from the real Tag run (docs/ship-log.md, eval/scorecards/Tag.md, docs/components/Tag.md).
// Keys: space pause / resume, R restart. ?speed=4 plays faster for checking.
{
  const $ = s => document.querySelector(s);
  const stage = $('#stage'), strip = $('#strip'), ptr = $('#ptr');
  const SPEED = Number(new URLSearchParams(location.search).get('speed')) || 1;
  const SB = 'http://localhost:6006', DOCS = 'http://localhost:3000/ds-pipeline-poc/docs/tag?docusaurus-theme=light';
  const LIVE = 'your-workspace.bitbucket.io/ds-pipeline-poc/docs/tag';
  let scale = 1, paused = false;

  // ---------- stage scaling ----------
  const fit = () => { scale = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(-50%, -50%) scale(${scale})`; };
  addEventListener('resize', fit); fit();

  // ---------- time ----------
  const PACE = 1.15; // overall length: about 5.5 minutes at speed 1
  const sleep = async ms => { let t = 0; while (t < ms * PACE / SPEED) { await new Promise(r => setTimeout(r, 50)); if (!paused) t += 50; } };
  addEventListener('keydown', e => {
    if (e.code === 'Space') { e.preventDefault(); paused = !paused; $('#hint').textContent = paused ? 'paused · space to resume' : 'space pause · R restart'; }
    if (e.key === 'r' || e.key === 'R') location.reload();
  });

  // ---------- overlay ----------
  const NAMES = ['Figma', 'Claude Code', 'Google Chrome'];
  let space = -1;
  async function go(i) {
    if (i === space) return;
    space = i;
    strip.style.transform = `translateX(${-1920 * i}px)`;
    $('#app-name').textContent = NAMES[i];
    document.querySelectorAll('#dock div').forEach(d => d.classList.toggle('on', +d.dataset.s === i));
    await sleep(1100);
  }
  async function cap(small, text) {
    const c = $('#caption'); c.style.opacity = 0; await sleep(300);
    c.innerHTML = `<small>${small}</small>${text}`; c.style.opacity = 1;
  }
  let minutes = 0;
  const tick = m => { minutes = m; $('#clock').textContent = `${m} min into the run`; };

  // ---------- pointer ----------
  const pos = (el, fx = .5, fy = .5) => {
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return [(r.left + r.width * fx - s.left) / scale, (r.top + r.height * fy - s.top) / scale];
  };
  async function move(el, fx, fy) { const [x, y] = pos(typeof el === 'string' ? $(el) : el, fx, fy); ptr.style.transform = `translate(${x - 4}px, ${y - 2}px)`; await sleep(800); }
  async function click(el, fx, fy) {
    el = typeof el === 'string' ? $(el) : el;
    await move(el, fx, fy);
    ptr.classList.remove('click'); void ptr.offsetWidth; ptr.classList.add('click');
    el.classList.add('pressed'); await sleep(180); el.classList.remove('pressed'); await sleep(250);
  }

  // ---------- Figma ----------
  const SCHEMES = ['Brand', 'Neutral', 'Positive', 'Danger', 'Warning'];
  const X = '<svg viewBox="0 0 16 16" fill="none" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
  const tagHtml = (s, v, st, label = 'Tag', removable = true) => {
    const k = s.toLowerCase(), sec = v === 'Secondary' ? '-tertiary' : '', hover = st === 'Hover';
    const bg = `--sds-color-background-${k}-` + (sec ? (hover ? 'tertiary-hover' : 'tertiary') : (hover ? 'hover' : 'default'));
    const fg = `--sds-color-text-${k}-on-${k}${sec}`;
    return `<span class="tag" data-s="${s}" data-v="${v}" style="--bg:var(${bg});--fg:var(${fg})">${label}${removable ? X : ''}</span>`;
  };
  $('#tag-grid').innerHTML = '<span class="h">Primary · Default</span><span class="h">Primary · Hover</span><span class="h">Secondary · Default</span><span class="h">Secondary · Hover</span>' +
    SCHEMES.map(s => tagHtml(s, 'Primary', 'Default') + tagHtml(s, 'Primary', 'Hover') + tagHtml(s, 'Secondary', 'Default') + tagHtml(s, 'Secondary', 'Hover')).join('');
  // Before the contrast fix, Positive and Danger Primary are lighter in SDS Light
  const weak = () => document.querySelectorAll('.tag[data-v="Primary"][data-s="Positive"], .tag[data-v="Primary"][data-s="Danger"]');
  weak().forEach(t => t.classList.add('before'));

  // Keep the feed short: the last answered card and the last few lines stay, older ones go
  const push = html => {
    const f = $('#feed');
    f.querySelectorAll('.card.done').forEach((c, i, all) => { if (i < all.length - 1) c.remove(); });
    f.insertAdjacentHTML('beforeend', html);
    while (f.scrollHeight > f.clientHeight && f.children.length > 1) f.firstElementChild.remove();
  };
  const feed = html => push(`<div class="fline">${html}</div>`);
  let cardN = 0;
  function card(kind, title, body, buttons) {
    const id = 'c' + (++cardN);
    const btns = buttons.map((b, i) => `<span class="btn${i === 0 ? ' pri' : ''}" data-b="${i}">${b}</span>`).join('');
    push(`<div class="card ring-in" id="${id}"><h4>${kind} · ${title}</h4>${body}<div class="btns">${btns}</div><div class="ans"></div></div>`);
    return $('#' + id);
  }
  async function answer(c, i, text) { await click(c.querySelector(`[data-b="${i}"]`)); c.querySelector('.ans').textContent = '✓ ' + text; c.classList.add('done'); c.classList.remove('ring-in'); await sleep(500); }
  async function typeInto(el, text, base = '') { for (let n = 1; n <= text.length; n++) { el.value = base + text.slice(0, n); el.scrollTop = el.scrollHeight; await sleep(42); } }
  function page(which) {
    $('#v-tags').hidden = which !== 'tags'; $('#v-illus').hidden = which !== 'illus';
    $('#pg-tags').classList.toggle('on', which === 'tags'); $('#pg-illus').classList.toggle('on', which === 'illus');
  }

  // ---------- Claude Code ----------
  const log = $('#cc-log');
  const add = html => { log.insertAdjacentHTML('beforeend', html); while (log.scrollHeight > log.clientHeight && log.children.length > 1) log.firstElementChild.remove(); return log.lastElementChild; };
  async function you(t) {
    const inp = $('#cc-in');
    for (let n = 1; n <= t.length; n++) { inp.textContent = t.slice(0, n); await sleep(38); }
    await sleep(350); inp.textContent = '';
    add(`<div class="row me"><span class="g">&gt;</span><p>${t}</p></div>`); await sleep(500);
  }
  async function say(t, hold = 900) {
    const p = add('<div class="row"><span class="g">⏺</span><p></p></div>').querySelector('p');
    const w = t.split(/(\s+)/);
    for (let n = 1; n <= w.length; n += 2) { p.innerHTML = w.slice(0, n).join('') + '<span class="cursor"></span>'; await sleep(55); }
    p.innerHTML = t; await sleep(hold);
  }
  async function tools(list, gap = 900) {
    for (const [t, r] of list) {
      const c = /^(Ruby DS|set_rubyds|propose)/.test(t) ? ' card-t' : '';
      add(`<div class="tool${c}"><div class="t">${t.replace(/^([\w ]+)\((.*)\)$/, '$1(<b>$2</b>)')}</div><div class="r">⎿ ${r}</div></div>`);
      await sleep(gap);
    }
  }
  const phase = t => add(`<div class="phase">${t}</div>`);
  async function spin(label, ms) {
    const el = add(`<div class="spin">✻ <span>${label}</span></div>`);
    const f = ['✻', '✳', '✢', '·', '✢', '✳'];
    for (let t = 0, i = 0; t < ms; t += 200, i++) { el.firstChild.textContent = f[i % f.length] + ' '; await sleep(200); }
    el.remove();
  }

  // ---------- browser ----------
  const PAGES = ['#p-sb', '#p-sb2', '#p-docs', '#p-pr', '#p-live'];
  async function nav(url, title, pageSel, fav) {
    $('#br-url').textContent = ''; await sleep(200);
    for (let n = 1; n <= url.length; n += 3) { $('#br-url').textContent = url.slice(0, n); await sleep(16); }
    $('#br-url').textContent = url; $('#br-title').textContent = title; $('#br-tab').style.setProperty('--fav', fav);
    PAGES.forEach(p => $(p).classList.toggle('on', p === pageSel)); await sleep(900);
  }
  const scrollTo = (sel, px) => { $(sel + ' iframe').style.transform = `translateY(${-px}px)`; };
  // Preload the real Storybook and Docusaurus pages so they are ready when the browser shows them
  $('#f-sb').src = `${SB}/?path=/story/sds-primitives-tags--story-tag`;
  $('#f-sb2').src = `${SB}/?path=/story/sds-primitives-tags--story-tag-states`;
  $('#f-docs').src = DOCS; $('#f-live').src = DOCS;

  const BUILD = ['npm ci', 'npm run app:lint', 'npm run lint:tokens', 'npm run check:contracts', 'npm run status -- --check', 'npm run test:scripts', 'npm run build', 'npm run docs:build'];
  const stepsHtml = list => `<ul class="steps">${list.map(s => `<li>${s}</li>`).join('')}</ul>`;
  async function runSteps(ul, gap) { for (const li of ul.children) { li.className = 'run'; await sleep(gap); li.className = 'ok'; } }

  // ---------- the run ----------
  add('<div class="row me"><span class="g">&gt;</span><p>ruby-ship, Ruby DS: listen for Send to Claude</p></div>');
  add('<div class="row"><span class="g">⏺</span><p>Listening. Select a component in Figma and press <b>Send to Claude</b> in Ruby DS.</p></div>');
  tick(0);

  async function main() {
    const t0 = performance.now();
    await sleep(3500);
    $('#title').classList.add('off'); await go(0);

    // Figma: audit
    await cap('Figma · the designer', 'Select the Tag component set and run the Ruby DS audit');
    await sleep(1200);
    await click('#ly-set', .3); $('#ly-set').classList.add('sel'); $('#cset').classList.add('sel'); await sleep(600);
    await click('#b-analyse');
    feed('Analysing <b>Tag</b>: 20 variants, 2 properties');
    for (const li of document.querySelectorAll('#checks li')) { await sleep(420); li.className = li.textContent === 'Usage guidance' ? 'bad' : ''; }
    $('#ring-arc').style.strokeDashoffset = 251.3 * (1 - .98); $('#ring-n').textContent = '98';
    await sleep(900);
    feed('Audit <b>98/100</b>. Usage guidance: the description is only keywords.');
    await cap('Ruby DS', 'Tokens, states, setup, accessibility and AI handoff pass. The description is only keywords.');
    await sleep(3200);
    await click('#b-send');
    feed('Sent to Claude: <b>export, JSON contract, screenshots</b>. Nothing to copy or paste.');
    await sleep(1800);

    // Claude: inputs
    await go(1);
    await cap('Claude Code', 'Claude picks up the export from the plugin, on the designer\'s computer');
    phase('<b>Phase 1</b> · inputs');
    await tools([
      ['Ruby DS · Send to Claude', 'Tag · 20 variants (Scheme × Variant × State) · audit <i>98/100</i>'],
      ['get_rubyds_export(Tag)', 'Markdown, contract v4, Jira spec · 38 colour tokens'],
      ['Bash(git switch -c ship/tag)', 'new branch'],
      ['Bash(npm run lint:tokens)', '<i>0 errors</i>'],
    ], 1100);
    tick(4);
    await say('Tag has no usage text: its description is only <q>label, chip, badge</q>. I drafted one from the variants and properties. It is on a card in Ruby DS for you to edit.', 1200);
    await tools([['set_rubyds_ai_answer(description)', 'card sent · waiting for the designer']], 1400);

    // Figma: AI text card
    await go(0);
    await cap('Ruby DS · card', 'Claude\'s questions arrive as cards in Figma. The designer answers there.');
    const draft = 'Tag shows a short label, such as a keyword, a filter that is on or a status. Keep the label short, one or two words. Choose the Scheme from the meaning of the label: Positive for a good result, Danger for a problem, Warning for something that needs attention.';
    const c1 = card('AI text', 'Description', `<textarea id="ta1">${draft}</textarea>`, ['Approve', 'Rewrite']);
    await sleep(2400);
    await click('#ta1', .8, .9);
    await cap('Ruby DS · card', 'The designer edits the draft: the final text is theirs');
    await typeInto($('#ta1'), ' Use the same Variant for every tag in a group.', draft);
    await sleep(900);
    await answer(c1, 0, 'Approved with your edit');
    const c2 = card('Choice', 'Write to Figma', '<p>Write this description to the Tag component set?</p>', ['Yes', 'Not now']);
    await sleep(1600);
    await answer(c2, 0, 'Yes');
    $('#desc').textContent = $('#ta1').value; $('#desc').classList.add('flash');
    await cap('Figma', 'The description is written to the component. Coding tools read it from here.');
    await sleep(2600); $('#desc').classList.remove('flash');

    // Claude: pictures
    await go(1);
    tick(6);
    await cap('Claude Code', 'From that text, Claude drafts the documentation pictures');
    await tools([['Figma · set description(Tag)', 'written to the component set']], 900);
    await say('Next, the pictures: three do and don\'t pairs and the anatomy, each built from a sentence of the description.', 900);
    await tools([['propose_pictures(Tag)', '3 pairs + anatomy drafted on the Illustrations page']], 1400);

    // Figma: illustrations
    await go(0);
    await click('#pg-illus', .3); page('illus');
    await cap('Figma · Illustrations', 'Each picture carries the sentence it comes from');
    const P = [
      ['Do', 'Keep the label short, one or two words.', tagHtml('Brand', 'Primary', 'Default', 'Design') + tagHtml('Brand', 'Primary', 'Default', 'Research')],
      ['Don\'t', 'Don\'t write a sentence in a tag.', tagHtml('Brand', 'Primary', 'Default', 'Ready for the design review')],
      ['Do', 'Choose the Scheme from the meaning of the label.', tagHtml('Positive', 'Primary', 'Default', 'Passed') + tagHtml('Danger', 'Primary', 'Default', 'Failed')],
      ['Don\'t', 'Don\'t pick a Scheme for its colour.', tagHtml('Danger', 'Primary', 'Default', 'Passed')],
      ['Do', 'Use the same Variant for every tag in a group.', ['Brand', 'Neutral', 'Warning'].map(s => tagHtml(s, 'Secondary', 'Default', s)).join('')],
      ['Don\'t', 'Don\'t mix Variants in one group.', tagHtml('Brand', 'Primary', 'Default', 'Brand') + tagHtml('Neutral', 'Secondary', 'Default', 'Neutral')],
    ];
    let html = '';
    for (let i = 0; i < 6; i += 2) html += `<div class="pair"><div class="two"><div class="box">${P[i][2]}</div><div class="box no">${P[i + 1][2]}</div></div><p><b>${P[i][0]}:</b> ${P[i][1]}<br><b>${P[i + 1][0]}:</b> ${P[i + 1][1]}</p></div>`;
    html += `<div class="pair anat"><span class="lbl">1 Container</span>${tagHtml('Brand', 'Primary', 'Default', 'Label').replace('class="tag"', 'class="tag" style="transform:scale(1.8);margin:0 50px"')}<span class="lbl">2 Label · 3 Remove icon</span></div>`;
    $('#illus').innerHTML = html;
    for (const p of document.querySelectorAll('.pair')) { await sleep(700); p.classList.add('on'); }
    const c3 = card('Pictures', 'Review', '<p>Three pairs and the anatomy are drafted. Check them, then press Build.</p>', ['Build', 'Redraw']);
    await sleep(3200);
    await answer(c3, 0, 'Built');
    const c4 = card('Pictures', 'Check', '<p>Do the pictures look right?</p>', ['Looks right', 'Change']);
    await sleep(1400);
    await answer(c4, 0, 'Looks right');
    await sleep(800);

    // Claude: contrast finding
    await go(1);
    tick(10);
    await cap('Claude Code', 'Claude measures every Tag colour pair before writing code');
    await tools([['Bash(npm run contrast -- Tag)', 'Positive and Danger Primary: white text <i>below 4.5:1</i> in SDS Light']], 1200);
    await say('Contrast: the Positive and Danger Primary backgrounds are too light for their white text in Light mode. Fix them now in Figma, or later?', 1400);

    // Figma: fix plan
    await go(0);
    await click('#pg-tags', .3); page('tags');
    weak().forEach(t => t.classList.add('fixmark'));
    await cap('Figma', 'The two weak colours, marked on the component set');
    const c5 = card('Choice', 'Contrast', '<p>Positive and Danger Primary fail contrast in SDS Light. Fix now or later?</p>', ['Now', 'Later']);
    await sleep(2400);
    await answer(c5, 0, 'Now');
    const c6 = card('Fix plan', '4 colour variables', '<ul><li>Background/Positive/Default · darker</li><li>Background/Positive/Hover · darker</li><li>Background/Danger/Default · darker</li><li>Background/Danger/Hover · darker</li></ul><p>SDS Light only. Undo is available.</p>', ['Apply', 'Cancel']);
    await cap('Ruby DS · fix plan', 'Nothing changes in Figma without a yes, and the plugin can undo it');
    await sleep(3400);
    await answer(c6, 0, 'Applied');
    weak().forEach(t => t.classList.remove('before'));
    await sleep(1400); weak().forEach(t => t.classList.remove('fixmark'));
    const c7 = card('Fix check', 'Contrast', '<p>All 10 Tag colours now pass in SDS Light and SDS Dark.</p>', ['OK']);
    await sleep(1800);
    await answer(c7, 0, 'Checked');

    // Claude: build and checks
    await go(1);
    tick(16);
    await cap('Claude Code', 'Code from the contract: tokens, component, Code Connect, stories');
    phase('<b>Phase 2</b> · build');
    await tools([
      ['Bash(npm run script:tokens)', 'theme.css regenerated from the Figma variables · 4 values changed'],
      ['Write(src/ui/primitives/Tag/Tag.tsx)', 'scheme, variant, onRemove, children: props from the contract only'],
      ['Write(src/ui/primitives/Tag/tag.css)', '--sds-* tokens only, no raw values'],
      ['Write(src/figma/primitives/tag/Tag.figma.ts)', 'Code Connect: Removable, Label, Variant, Scheme'],
      ['Write(src/stories/primitives/Tag.stories.tsx)', 'all 10 colours, a states story'],
    ], 1300);
    tick(24);
    phase('<b>Phase 3</b> · check');
    await cap('Claude Code', 'The same checks that run in the Bitbucket pipeline');
    await tools([
      ['Bash(npm run lint)', '154 files, <i>0 errors</i>'],
      ['Bash(npm run check:contracts)', '21 contracts, <i>0 errors</i>: Figma and code agree'],
      ['Bash(npm run contrast -- Tag)', '72 pairs, <i>0 below the minimum</i>'],
    ], 1300);
    await say('Storybook is running. Tag is there with all 10 colours and its states.', 1000);

    // Browser: Storybook
    await go(2);
    await cap('Browser · Storybook', 'The real Tag component, built from the Figma contract');
    await nav('localhost:6006/?path=/story/sds-primitives-tags--story-tag', 'Tag · Storybook', '#p-sb', '#FF4785');
    await move('#p-sb', .55, .35); await sleep(5200);
    await nav('localhost:6006/?path=/story/sds-primitives-tags--story-tag-states', 'Tag States · Storybook', '#p-sb2', '#FF4785');
    await cap('Browser · Storybook', 'Every Scheme and Variant, Default and Hover, as in Figma');
    await move('#p-sb2', .5, .5); await sleep(5600);

    // Claude → Figma: Code Connect and design check
    await go(1);
    tick(30);
    await say('Code Connect is ready. Do you want it published to Figma now?', 900);
    await tools([['Ruby DS · card', 'Code Connect publish · waiting']], 900);
    await go(0);
    await cap('Ruby DS · card', 'The designer decides what gets published, and when');
    const c8 = card('Choice', 'Code Connect', '<p>Publish the Tag Code Connect mapping to Figma now?</p>', ['Not now', 'Publish']);
    await sleep(2200);
    await answer(c8, 0, 'Not now');
    const c9 = card('Text', 'Design check', '<p>Anything in Storybook that does not match Figma?</p><textarea id="ta2"></textarea>', ['Send']);
    await sleep(1200);
    await click('#ta2', .3, .3);
    await typeInto($('#ta2'), 'It matches. Hover only on the remove icon is fine for a label.');
    await sleep(500);
    await answer(c9, 0, 'Sent');

    // Claude: review and docs
    await go(1);
    tick(34);
    phase('<b>Phase 4</b> · review and documentation');
    await cap('Claude Code', 'A fresh reviewer, with no build context, scores Tag: it can\'t mark its own homework');
    await tools([['Agent(rubric reviewer)', 'started · eval/reviewer-brief.md']], 600);
    await spin('Reviewing Tag against eval/rubric.md… (about 6 min)', 4200);
    tick(43);
    await tools([['Agent(rubric reviewer)', 'eval/scorecards/Tag.md · round 1 · <i>Pass, 6 of 6</i>']], 600);
    add(`<div class="tool"><div class="r" style="padding-left:2ch;line-height:1.7">${[
      'Checks: lint, token lint and contract check clean',
      'Properties: Figma and code match, no invented props',
      'States: Default and Hover in all 10 pairs',
      'Visual match: 20 variants, 0 colour mismatches',
      'Accessibility: lowest text contrast 4.81:1, keyboard works',
      'Themes: Light and Dark match Figma'].map(s => `<span style="color:var(--cc-ok)">✓</span> ${s}`).join('<br>')}</div></div>`);
    await sleep(3600);
    await tools([
      ['Write(docs/pages/Tag.md)', 'documentation source, with the pictures and the scorecard'],
      ['Bash(npm run docs:dev)', 'Docusaurus preview at <i>localhost:3000</i>'],
    ], 1200);

    // Browser: Docusaurus preview
    await go(2);
    await cap('Browser · Docusaurus', 'The Tag page, written from the Figma text and the run');
    await nav('localhost:3000/ds-pipeline-poc/docs/tag', 'Tag · Design system docs', '#p-docs', '#3578E5');
    await sleep(2600); scrollTo('#p-docs', 700); await sleep(3400); scrollTo('#p-docs', 1500); await sleep(3400); scrollTo('#p-docs', 0); await sleep(1800);

    // Figma: preview read
    await go(0);
    const c10 = card('Choice', 'Preview', '<p>You have read the Tag page. Open a pull request?</p>', ['Open it', 'Not yet']);
    await cap('Ruby DS · card', 'The designer signs off the page before it goes anywhere');
    await sleep(2000);
    await answer(c10, 0, 'Open it');

    // Claude: records and PR
    await go(1);
    phase('<b>Phase 5</b> · records and pull request');
    await cap('Claude Code', 'Status, commit and push to Bitbucket');
    await tools([
      ['Bash(npm run status)', 'docs/components.md · Tag: Built → <i>Documented</i>'],
      ['Bash(git commit)', '4 commits on ship/tag'],
      ['Bash(git push -u origin ship/tag)', 'bitbucket.org · ds-pipeline-poc'],
      ['Bitbucket · create pull request', 'ship/tag → main · pipeline started'],
    ], 1200);
    tick(48);
    await sleep(600);

    // Browser: Bitbucket PR and pipeline
    await go(2);
    await cap('Browser · Bitbucket', 'The pull request runs the same checks in the pipeline');
    $('#bb-content').innerHTML = `<h2>Tag: ship from Figma</h2><div class="meta"><span class="br-chip">ship/tag</span> → <span class="br-chip">main</span> · <span class="lozenge" id="pr-state">Open</span></div>
      <div class="bb-grid"><div><div class="bb-box"><h3>Description</h3><p style="margin:0 0 10px">Tag from the Ruby DS export: component, Code Connect, stories, contrast fix, documentation page and scorecard (round 1, Pass).</p>
      <ul class="files"><li>src/ui/primitives/Tag/Tag.tsx</li><li>src/ui/primitives/Tag/tag.css</li><li>src/figma/primitives/tag/Tag.figma.ts</li><li>src/stories/primitives/Tag.stories.tsx</li><li>docs/pages/Tag.md</li><li>eval/scorecards/Tag.md</li></ul></div></div>
      <div><div class="bb-box"><h3>Pipeline · Checks and build</h3><div id="pr-steps">${stepsHtml(BUILD)}</div></div><span class="merge off" id="merge">Merge</span></div></div>`;
    await nav('bitbucket.org/your-workspace/ds-pipeline-poc/pull-requests/1', 'Tag: ship from Figma · Bitbucket', '#p-pr', '#0C66E4');
    await runSteps($('#pr-steps ul'), 900);
    $('#merge').classList.remove('off');
    await cap('Browser · Bitbucket', 'All checks pass. The pull request is merged into main.');
    await sleep(800);
    await click('#merge'); $('#pr-state').textContent = 'Merged'; $('#pr-state').classList.add('ok');
    await sleep(1400);
    await click('#bb-nav-pl', .3);
    $('#bb-nav-pr').classList.remove('on'); $('#bb-nav-pl').classList.add('on');
    $('#bb-content').innerHTML = `<h2>Pipeline on main</h2><div class="meta">Merge of ship/tag · started just now</div>
      <div class="bb-box"><h3>Checks and build</h3><div id="m1">${stepsHtml(BUILD)}</div></div>
      <div class="bb-box"><h3>Deploy to Bitbucket static site <span class="lozenge">production</span></h3><div id="m2">${stepsHtml(['git clone your-workspace.bitbucket.io', 'cp -R dist/. pages/ds-pipeline-poc/', 'git push origin HEAD'])}</div></div>`;
    await cap('Browser · Bitbucket Pipelines', 'Main builds Storybook and Docusaurus, then deploys them');
    await runSteps($('#m1 ul'), 450);
    await runSteps($('#m2 ul'), 900);
    await sleep(1200);

    // Browser: published docs
    await cap('Browser · published', 'The Tag page is live on the Bitbucket static site');
    await nav(LIVE, 'Tag · Design system docs', '#p-live', '#3578E5');
    await sleep(2400); scrollTo('#p-live', 900); await sleep(3600); scrollTo('#p-live', 0); await sleep(2400);

    // End
    await cap('Ship-component flow', 'In the real Tag run: 12 cards answered in Figma, nothing copied or pasted, about 48 minutes of work');
    await sleep(4000);
    $('#kicker').textContent = 'Ship-component flow · the real Tag run';
    $('#title h1').textContent = 'Figma to published docs, without copy and paste';
    $('#title p').textContent = '12 Ruby DS cards, 6 of 6 review criteria passed, about 48 minutes of work';
    $('#title').classList.remove('off');
    console.log(`ship-flow: ${Math.round((performance.now() - t0) / 1000)} s at speed ${SPEED}`);
  }
  main();
}

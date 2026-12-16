// Ship-component flow v3 (v2 plus a prototype section before the run), Tag example: autoplayed demo for a screen recording.
// Three actors on three spaces: Figma with the real Ruby DS panel (0), Claude Code (1), browser (2).
// The Ruby DS panel is the plugin's own ui.html (plugin/panel.html), fed with the real Tag analysis
// and the real pictures from the Ruby DS export of 10 December. Facts come from the real Tag run
// (docs/ship-log.md, eval/scorecards/Tag.md) and the phases from .claude/skills/ruby-ship/SKILL.md.
//
// URL options:  ?cut=full | standard | short   (about 10, 7 and 4 minutes)
//               ?cover=a | b | c | d | e        (cover proposals)
//               ?return=on                       (closing beat: the prototype again, with the new Tag Component)
//               ?speed=4                         (faster, for checking)
//               ?from=audit                      (start at a section: cover proto start audit build check docs pr merge end)
// Keys: space pause / resume, R restart, D sections dock, left / right previous / next section, 1-9 jump.
{
  const $ = s => document.querySelector(s);
  const stage = $('#stage'), strip = $('#strip'), ptr = $('#ptr'), P = $('#panel');
  const Q = new URLSearchParams(location.search);
  const SPEED = Number(Q.get('speed')) || 1;
  const RETURN = Q.get('return') === 'on';
  const CUT = { short: 1, standard: 2, full: 3 }[Q.get('cut')] || 3;
  const PACE = { 1: 0.85, 2: 1, 3: 1.15 }[CUT];
  // Local: the dev servers. Published (GitHub Pages): the Storybook and docs built next to this page.
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const SB = LOCAL ? 'http://localhost:6006' : new URL('../../storybook', location.href).href.replace(/\/$/, '');
  const DOCS = (LOCAL ? 'http://localhost:3000/ds-pipeline-poc/docs/tag' : new URL('../../docs/tag', location.href).href) + '?docusaurus-theme=light';
  const LIVE = 'your-workspace.bitbucket.io/ds-pipeline-poc/docs/tag';
  const NODE = '56:8830';
  let scale = 1, paused = false;

  // ---------- covers (copy written to the humanizar-texto rules: British English, short, plain) ----------
  const COVERS = {
    a: { k: 'Proof of concept · design system pipeline', h: 'A component used to take a quarter. The Tag Component took a morning.', p: 'A prototype finds the gap. Figma, Ruby DS and Claude Code fill it, with nothing copied or pasted.',
         ek: 'The real Tag Component run', eh: 'A quarter became a morning', ep: '12 decisions in Ruby DS, a review passed first time and about 48 minutes of work.' },
    b: { k: 'Proof of concept · December 2026', h: 'From quarters to days', p: 'How a prototype finds a missing component, and how that component gets from the Figma file to published docs.',
         ek: 'The real Tag Component run', eh: 'From quarters to days', ep: 'The Tag Component took about 48 minutes of work. The designer answered 12 questions and never left Figma.' },
    c: { k: 'Proof of concept', h: 'The Tag Component, from Figma to live docs in 48 minutes', p: 'The designer answers the questions. Claude does the rest, on the designer\'s own computer.',
         ek: 'The real Tag Component run', eh: '48 minutes, one pull request', ep: 'Code, stories, Code Connect, a passed review and a page on the docs site.' },
    d: { k: 'Proof of concept · design system pipeline', h: 'What if a new component shipped in days?', p: 'We tried it with the Tag Component. A prototype finds the gap, then the run goes from the Figma file to the docs site.',
         ek: 'The real Tag Component run', eh: 'It shipped in an afternoon', ep: 'About 48 minutes of work, 12 answers in Ruby DS and a review passed in round one.' },
    e: { k: 'Proof of concept', h: 'The designer stays in Figma. Claude writes the code.', p: 'The Tag Component, from the Figma file to code, Storybook and the docs site, in one run.',
         ek: 'The real Tag Component run', eh: 'Nothing copied, nothing pasted', ep: 'The designer made 12 decisions in Ruby DS. Claude did the rest in about 48 minutes of work.' },
  };
  const COVER = COVERS[Q.get('cover')] || COVERS.b;
  $('#kicker').textContent = COVER.k; $('#title h1').textContent = COVER.h; $('#title p').textContent = COVER.p;

  // ---------- stage scaling and time ----------
  const fit = () => { scale = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(-50%, -50%) scale(${scale})`; };
  addEventListener('resize', fit); fit();
  // Real elapsed time, paused while space is held off
  const sleep = ms => ff ? new Promise(res => setTimeout(res, ms >= 400 ? 40 : 0)) : new Promise(res => {
    let left = ms * PACE / SPEED, last = performance.now();
    const step = () => { const now = performance.now(); if (!paused) left -= now - last; last = now; if (left <= 0) res(); else setTimeout(step, Math.min(left, 100)); };
    setTimeout(step, Math.min(left, 100));
  });
  // Keys work even when focus sits inside the plugin panel (same origin), e.g. after it typed an answer
  const onKeys = f => { addEventListener('keydown', f); const hook = () => { try { P.contentWindow.addEventListener('keydown', f); } catch (e) {} }; P.addEventListener('load', hook); hook(); };
  onKeys(e => {
    if (e.code === 'Space') { e.preventDefault(); paused = !paused; $('#hint').textContent = paused ? 'paused · space to resume' : 'space pause · R restart · D sections'; }
    if (e.key === 'r' || e.key === 'R') location.reload();
  });

  // ---------- sections: a hidden dock to jump back or forward during a live demo ----------
  // D or the mouse at the right edge opens it; arrows go to the previous or next section; 1-9 jump.
  // A jump reloads the page with ?from=<id> and replays the run silently at top speed behind a veil,
  // so the chat, the panel and the phase list are exactly as they would be at that point.
  // [id, full name for the tooltip and the veil, short label written on the thumbnail]
  const SECTIONS = [['cover', 'Cover', 'Cover'], ['proto', 'Prototype studio · build, review and changes', 'Prototype'], ['gap', 'The report and the gap', 'Gap'], ['start', 'Start', 'Start'], ['audit', 'Phase 1 · Audit', 'Audit'], ['build', 'Phase 2 · Build', 'Build'], ['check', 'Phase 3 · Check', 'Check'],
    ['docs', 'Phase 4 · Documentation', 'Docs'], ['pr', 'Phase 5 · Records and pull request', 'PR'], ['merge', 'Phase 6 · After the merge', 'Merge'], ...(RETURN ? [['return', 'The prototype again', 'Return']] : []), ['end', 'End', 'End']];
  const FROM = Math.max(0, SECTIONS.findIndex(x => x[0] === Q.get('from')));
  const T0 = performance.now();
  let ff = FROM > 0, cur = 0;
  if (ff) { document.body.classList.add('ff'); $('#ff-text').textContent = `Going to ${SECTIONS[FROM][1]}…`; $('#ff-veil').classList.add('on'); }
  function jump(i) {
    if (i < 0 || i >= SECTIONS.length) return;
    const u = new URL(location.href);
    if (i === 0) u.searchParams.delete('from'); else u.searchParams.set('from', SECTIONS[i][0]);
    location.href = u.href;
  }
  async function mark(id) {
    cur = SECTIONS.findIndex(x => x[0] === id);
    console.log(`section ${id} at ${Math.round((performance.now() - T0) / 1000)} s`);
    window.__section = id;
    document.querySelectorAll('.sd-item').forEach((b, k) => b.classList.toggle('now', k === cur));
    if (!ff) return;
    $('#ff-bar').style.width = (100 * cur / FROM) + '%';
    if (cur < FROM) return;
    ff = false;
    await new Promise(r => setTimeout(r, 250));
    document.body.classList.remove('ff');
    P.contentWindow.postMessage({ demoMute: space !== 0 }, '*');
    $('#ff-veil').classList.remove('on');
  }
  const dock = document.createElement('nav'), edge = document.createElement('div');
  dock.className = 'sdock'; dock.setAttribute('aria-label', 'Sections'); edge.className = 'sd-edge';
  dock.innerHTML = SECTIONS.map(([id, name, short], k) => `<button class="sd-item" style="--k:${k};background-image:url(thumbs/${id}.jpg)" aria-label="${name}"><span class="sd-label"><b>${k + 1}</b>${short}</span><span class="sd-tip">${name}</span></button>`).join('');
  document.body.append(edge, dock);
  const items = [...dock.children];
  items.forEach((b, k) => b.addEventListener('click', () => jump(k)));
  let open = false, pinned = false, closeT = 0, wasPaused = false;
  const sizeDock = () => dock.style.setProperty('--w', Math.round(Math.min(136, (innerHeight * .7 - SECTIONS.length * 9) / SECTIONS.length * 16 / 9)) + 'px');
  addEventListener('resize', sizeDock); sizeDock();
  function showDock(on, byKey) {
    clearTimeout(closeT);
    if (on === open) { if (on && byKey) pinned = true; return; }
    open = on; pinned = on && !!byKey;
    document.body.classList.toggle('dock-open', on);
    // The run holds while the dock is open and carries on when it closes (unless it was already paused)
    if (on) { wasPaused = paused; paused = true; } else paused = wasPaused;
    $('#hint').textContent = paused ? (on ? 'paused · sections open' : 'paused · space to resume') : 'space pause · R restart · D sections';
    dock.classList.remove('open', 'closing'); void dock.offsetWidth;
    dock.classList.add(on ? 'open' : 'closing');
    if (!on) { items.forEach(b => { b.style.width = ''; }); closeT = setTimeout(() => dock.classList.remove('closing'), 420); }
  }
  edge.addEventListener('mouseenter', () => showDock(true));
  edge.addEventListener('mouseleave', () => { if (!pinned) closeT = setTimeout(() => showDock(false), 450); });
  dock.addEventListener('mouseenter', () => { clearTimeout(closeT); pinned = false; });
  dock.addEventListener('mouseleave', () => { items.forEach(b => { b.style.width = ''; }); if (!pinned) closeT = setTimeout(() => showDock(false), 450); });
  // Gentle magnify: the thumbnail under the pointer grows a little, its neighbours barely
  dock.addEventListener('mousemove', e => {
    const w = parseFloat(dock.style.getPropertyValue('--w'));
    items.forEach(b => { const r = b.getBoundingClientRect(), d = Math.abs(e.clientY - (r.top + r.height / 2)) / (w * .56 + 9); b.style.width = Math.round(w * (1 + .22 * Math.max(0, 1 - d * d / 2.2))) + 'px'; });
  });
  onKeys(e => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'd' || e.key === 'D') showDock(!open, true);
    else if (e.key === 'Escape') showDock(false);
    else if (e.key === 'ArrowLeft') jump(cur - 1);
    else if (e.key === 'ArrowRight') jump(cur + 1);
    else if (/^[1-9]$/.test(e.key) && Number(e.key) <= SECTIONS.length) jump(Number(e.key) - 1);
  });
  // L(n): this step plays in cuts of level n and above (1 short, 2 standard, 3 full)
  const L = n => CUT >= n;

  // ---------- overlay ----------
  const NAMES = ['Figma', 'Claude Code', 'Google Chrome'];
  let space = -1;
  // The bottom bar names the scene: Figma + Ruby DS, Claude Code, or the tool open in the browser
  const light = key => document.querySelectorAll('#dock div').forEach(d => d.classList.toggle('on', d.dataset.s === String(key)));
  async function go(i, key) {
    if (i === 2 && key) light(key);
    if (i === space) return;
    space = i;
    strip.style.transform = `translateX(${-1920 * i}px)`;
    $('#app-name').textContent = NAMES[i];
    if (i < 2) light(i);
    $('#panel').contentWindow.postMessage({ demoMute: ff || i !== 0 }, '*'); // plugin sounds only while Figma is on screen
    await sleep(1100);
  }
  async function cap(small, text) {
    const c = $('#caption'); c.style.opacity = 0; await sleep(300);
    c.innerHTML = `<div class="cap-top"><small>${small}</small><span class="cap-time">${clockText}</span></div>${text}`; c.style.opacity = 1;
  }
  // The run time sits next to the red tag of the caption
  let clockText = '';
  const tick = m => { clockText = `${m} min into the run`; const t = $('#caption .cap-time'); if (t) t.textContent = clockText; };

  // ---------- pointer (works inside the plugin iframe too) ----------
  const pdoc = () => P.contentDocument;
  function pos(el, fx = .5, fy = .5) {
    const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (el.ownerDocument !== document) {
      const f = P.getBoundingClientRect();
      return [(f.left - s.left) / scale + r.left + r.width * fx, (f.top - s.top) / scale + r.top + r.height * fy];
    }
    return [(r.left + r.width * fx - s.left) / scale, (r.top + r.height * fy - s.top) / scale];
  }
  const el = x => typeof x === 'string' ? $(x) : x;
  async function move(x, fx, fy) { const [a, b] = pos(el(x), fx, fy); ptr.style.transform = `translate(${a - 4}px, ${b - 2}px)`; await sleep(850); }
  async function click(x, fx, fy) {
    const e = el(x);
    if (e.ownerDocument !== document) { e.scrollIntoView({ block: 'nearest' }); await sleep(250); }
    await move(e, fx, fy);
    ptr.classList.remove('click'); void ptr.offsetWidth; ptr.classList.add('click');
    await sleep(200); e.click(); await sleep(350);
  }
  async function typeIn(area, text) {
    for (let n = 1; n <= text.length; n++) { area.value += text[n - 1]; area.dispatchEvent(new Event('input', { bubbles: true })); area.scrollTop = area.scrollHeight; await sleep(40); }
  }

  // ---------- the real Ruby DS panel ----------
  const toPanel = (type, data) => P.contentWindow.postMessage({ pluginMessage: { type, data } }, '*');
  const rpc = (method, params) => P.contentWindow.postMessage({ demoRpc: { method, params } }, '*');
  const feedLine = (text, level = 'info') => rpc('RUBYDS_FEED', { text, level });
  const claude = (listening, working) => rpc('RUBYDS_STATUS', { listening, working });
  let analysis = null;
  const thumbs = {};
  // What Figma's plugin code would answer to the panel
  addEventListener('message', e => {
    if (e.source !== P.contentWindow) return;
    const m = e.data && e.data.pluginMessage;
    if (!m) return;
    const id = (m.data || {}).nodeId;
    if (m.type === 'rubyds-has-pictures') toPanel('rubyds-has-pictures-result', { nodeId: id, hasPictures: true });
    if (m.type === 'rubyds-thumbnail') toPanel('rubyds-thumbnail-result', { nodeId: id, base64: thumbs[id] || null });
    if (m.type === 'rubyds-fix-begin') toPanel('rubyds-fix-begin-result', { nodeId: id, fixId: 'fix-1', parentId: null });
  });
  async function loadData() {
    analysis = await (await fetch('plugin/tag-analysis.json')).json();
    const idx = await (await fetch('pics/images/index.json')).json();
    await Promise.all(Object.entries(idx.images).map(async ([id, v]) => {
      const b = await (await fetch('pics/images/' + v.file)).blob();
      thumbs[id] = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(String(fr.result).split(',')[1]); fr.readAsDataURL(b); });
    }));
    window.__pics = idx.images;
  }
  const lastCard = () => pdoc().querySelector('#cards').lastElementChild;
  const cardBtn = (label, c = lastCard()) => c.querySelector(`[data-card-choice="${label}"]`);
  const card = c => rpc('RUBYDS_SHOW_CARD', { nodeId: NODE, ...c });
  async function waitCard() { const n = pdoc().querySelector('#cards').children.length; for (let i = 0; i < 40 && pdoc().querySelector('#cards').children.length === n; i++) await new Promise(r => setTimeout(r, 50)); await sleep(300); const c = lastCard(); c.scrollIntoView({ block: 'center' }); return c; }

  // ---------- Claude Code ----------
  const log = $('#cc-log');
  const add = html => { log.insertAdjacentHTML('beforeend', html); while (log.scrollHeight > log.clientHeight && log.children.length > 1) log.firstElementChild.remove(); return log.lastElementChild; };
  async function you(t) {
    const inp = $('#cc-in');
    for (let n = 1; n <= t.length; n++) { inp.textContent = t.slice(0, n); await sleep(70); }
    await sleep(500); inp.textContent = '';
    add(`<div class="row me"><span class="g">&gt;</span><p>${t}</p></div>`); await sleep(700);
  }
  // Claude's words stream in at a readable pace, then stay long enough to be read
  async function say(t) {
    const p = add('<div class="row"><span class="g">⏺</span><p></p></div>').querySelector('p');
    const w = t.split(/(\s+)/);
    for (let n = 1; n <= w.length; n += 2) { p.innerHTML = w.slice(0, n).join('') + '<span class="cursor"></span>'; await sleep(85); }
    p.innerHTML = t; await sleep(600 + w.length * 90);
  }
  async function tool(t, r, why) {
    add(`<div class="tool${/^(Ruby DS|get_rubyds|set_rubyds|propose)/.test(t) ? ' card-t' : ''}"><div class="t">${t.replace(/^([\w ]+)\((.*)\)$/, '$1(<b>$2</b>)')}</div><div class="r">⎿ ${r}</div></div>`);
    await sleep(1100);
    if (why) { add(`<div class="why"><b>What this means:</b> ${why}</div>`); await sleep(1400 + why.split(' ').length * 160); }
  }
  async function snip(file, code, hold = 5200) { add(`<div class="snip"><h5>${file}</h5><pre>${code}</pre></div>`); await sleep(hold); }
  async function think(label, ms) {
    const e = add(`<div class="spin">✻ <span>${label}</span></div>`);
    const f = ['✻', '✳', '✢', '·', '✢', '✳'];
    for (let t = 0, i = 0; t < ms; t += 200, i++) { e.firstChild.textContent = f[i % f.length] + ' '; await sleep(200); }
    e.remove();
  }

  // ---------- skill stages (ruby-ship SKILL.md) ----------
  const PHASES = [
    ['Audit', 'Audit the Tag Component in Figma with Ruby DS, then read it', ['Branch ship/tag', 'Figma variables', 'Ruby DS export', 'Contract checks', 'AI text for the description', 'Pictures', 'Contrast fix in Figma']],
    ['Build', 'Write the code from the contract', ['React component', 'Code Connect', 'Stories']],
    ['Check', 'Prove the code matches Figma', ['Lint, tokens, contract', 'Storybook against Figma', 'Rubric review']],
    ['Documentation', 'Write the page and let the designer read it', ['Documentation source', 'Preview read by the designer', 'Docusaurus page']],
    ['Records and pull request', 'Log the run and open one pull request', ['Status and run log', 'Commit and push', 'Pull request']],
    ['After the merge', 'The pipeline publishes the docs', ['Pipeline checks', 'Deploy', 'Live page']],
  ];
  $('#stages').insertAdjacentHTML('beforeend', PHASES.map((p, i) => `<div class="stage" id="ph${i}"><b>Phase ${i + 1} · ${p[0]}</b><ul>${p[2].map((s, j) => `<li id="ph${i}-${j}">${s}</li>`).join('')}</ul></div>`).join(''));
  let curPhase = -1;
  function stageAt(i, j) {
    PHASES.forEach((_, k) => { const s = $('#ph' + k); s.classList.toggle('now', k === i); s.classList.toggle('done', k < i); });
    PHASES[i][2].forEach((_, k) => { const li = $(`#ph${i}-${k}`); li.className = k < j ? 'done' : k === j ? 'now' : ''; });
    curPhase = i;
  }
  async function phaseCard(i, text) {
    $('#pc-n').textContent = `Phase ${i + 1} of 6 · /ruby-ship Tag`;
    $('#pc-h').textContent = PHASES[i][0]; $('#pc-p').textContent = text;
    $('#pc-row').innerHTML = PHASES.map((p, k) => `<span class="${k === i ? 'on' : ''}">${p[0]}</span>`).join('');
    $('#phase-card').classList.add('on'); await sleep(L(2) ? 4200 : 3000);
    stageAt(i, 0); add(`<div class="phase"><b>Phase ${i + 1}</b> · ${PHASES[i][0].toLowerCase()}</div>`);
    $('#phase-card').classList.remove('on'); await sleep(700);
  }

  // ---------- Figma canvas ----------
  const SCHEMES = ['Brand', 'Neutral', 'Positive', 'Danger', 'Warning'];
  const X = '<svg viewBox="0 0 16 16" fill="none" stroke-width="1.6" stroke-linecap="round"><path d="M4 4l8 8M12 4l-8 8"/></svg>';
  const tagHtml = (s, v, st) => {
    const k = s.toLowerCase(), sec = v === 'Secondary', hover = st === 'Hover';
    const bg = `--sds-color-background-${k}-` + (sec ? (hover ? 'tertiary-hover' : 'tertiary') : (hover ? 'hover' : 'default'));
    return `<span class="tag" data-s="${s}" data-v="${v}" style="--bg:var(${bg});--fg:var(--sds-color-text-${k}-on-${k}${sec ? '-tertiary' : ''})">Tag${X}</span>`;
  };
  $('#tag-grid').innerHTML = '<span class="h">Primary · Default</span><span class="h">Primary · Hover</span><span class="h">Secondary · Default</span><span class="h">Secondary · Hover</span>' +
    SCHEMES.map(s => tagHtml(s, 'Primary', 'Default') + tagHtml(s, 'Primary', 'Hover') + tagHtml(s, 'Secondary', 'Default') + tagHtml(s, 'Secondary', 'Hover')).join('');
  const weak = () => document.querySelectorAll('.tag[data-v="Primary"][data-s="Positive"], .tag[data-v="Primary"][data-s="Danger"]');
  weak().forEach(t => t.classList.add('before'));
  function page(which) {
    $('#v-tags').hidden = which !== 'tags'; $('#v-illus').hidden = which !== 'illus';
    $('#pg-tags').classList.toggle('on', which === 'tags'); $('#pg-illus').classList.toggle('on', which === 'illus');
  }

  // ---------- browser ----------
  const PAGES = ['#p-studio', '#p-sb', '#p-sb2', '#p-docs', '#p-pr', '#p-live'];
  async function nav(url, title, sel, fav) {
    $('#br-url').textContent = ''; await sleep(200);
    for (let n = 1; n <= url.length; n += 3) { $('#br-url').textContent = url.slice(0, n); await sleep(16); }
    $('#br-url').textContent = url; $('#br-title').textContent = title; $('#br-tab').style.setProperty('--fav', fav);
    PAGES.forEach(p => $(p).classList.toggle('on', p === sel));
    light({ '#p-sb': 'sb', '#p-sb2': 'sb', '#p-pr': 'bb', '#p-studio': 'studio' }[sel] || 'docs'); await sleep(900);
  }
  const scrollTo = (sel, px) => { $(sel + ' iframe').style.transform = `translateY(${-px}px)`; };
  // ---------- preloader: the run starts only when the embedded sites have loaded ----------
  // Online (GitHub Pages) Storybook and the docs are big and come over the network, so the cover
  // waits for them. Same origin there, so we can also wait for the story itself to render.
  const withTimeout = (pr, ms) => Promise.race([pr, new Promise(r => setTimeout(r, ms))]);
  const pause = ms => new Promise(r => setTimeout(r, ms));
  function frameLoaded(f) {
    return new Promise(r => {
      const same = !f.src || f.src.startsWith(location.origin);
      if (same && f.contentDocument && f.contentDocument.readyState === 'complete' && f.contentDocument.URL !== 'about:blank') return r();
      f.addEventListener('load', () => r(), { once: true });
    });
  }
  async function storyRendered(f) {
    await frameLoaded(f);
    if (!f.src.startsWith(location.origin)) return; // local dev servers are another origin: the load event is all we get
    for (let i = 0; i < 200; i++) {
      try {
        const inner = f.contentDocument.querySelector('#storybook-preview-iframe');
        const root = inner && inner.contentDocument && inner.contentDocument.querySelector('#storybook-root');
        if (root && root.children.length) return;
      } catch (e) { return; }
      await pause(150);
    }
  }
  const PRELOAD = [
    ['the plugin', frameLoaded($('#panel'))],
    ['Storybook', storyRendered(set('#f-sb', `${SB}/?path=/story/sds-primitives-tags--story-tag`))],
    ['the states story', storyRendered(set('#f-sb2', `${SB}/?path=/story/sds-primitives-tags--story-tag-states`))],
    ['the docs', frameLoaded(set('#f-docs', DOCS))],
    ['the live docs', frameLoaded(set('#f-live', DOCS))],
  ];
  function set(sel, url) { const f = $(sel); f.src = url; return f; }
  async function preload(extra) {
    const all = [...PRELOAD, ['the pictures', extra]];
    let done = 0;
    const show = () => { $('#preload').textContent = done < all.length ? `Loading ${all.filter(x => !x.ok).map(x => x[0]).join(', ')}…` : 'Ready'; $('#preload-bar').style.width = (100 * done / all.length) + '%'; };
    show();
    await withTimeout(Promise.all(all.map(x => Promise.resolve(x[1]).then(() => { x.ok = true; done++; show(); }))), 45000);
    $('#preload-wrap').classList.add('done');
  }
  const BUILD = ['npm ci', 'npm run app:lint', 'npm run lint:tokens', 'npm run check:contracts', 'npm run status -- --check', 'npm run test:scripts', 'npm run build', 'npm run docs:build'];
  const stepsHtml = list => `<ul class="steps">${list.map(s => `<li>${s}</li>`).join('')}</ul>`;
  async function runSteps(ul, gap) { for (const li of ul.children) { li.className = 'run'; await sleep(gap); li.className = 'ok'; } }

  // ---------- the description Claude drafts (the real AI answer of the Tag run) ----------
  const DRAFT = () => String(analysis.aiRequest.answer.description).replace(' Set Removable to false when the person cannot remove the tag.', '');
  const ADDED = ' Set Removable to false when the person cannot remove the tag.';

  // ---------- v3: the Prototype studio (everything runs inside the tool) ----------
  const ST = $('#st'), PT = $('#pt'), chLog = $('#ch-log');
  const view = v => { ST.className = 'st ' + v; $('#st-h1').textContent = v === 'lib' ? 'Prototype studio' : v === 'form' ? 'Prototype studio' : v === 'work' ? 'Prototype studio · Alarm app' : 'Prototype studio · Alarm app · Report'; };
  const side = v => { PT.dataset.side = v; ['chat', 'parts', 'comments'].forEach(k => { const b = { chat: '#pt-chat', parts: '#pt-inspect', comments: '#pt-comment' }[k]; $(b).classList.toggle('on', k === v); }); };
  const PARTS = [[1, 'ds', 'Text', 'Heading of each screen'], [2, 'comp', 'Status card', 'Flex and Section, positioning only'], [3, 'ds', 'Button', 'Disarm, Confirm'], [4, 'ds', 'Notification', 'Open window notice'], [5, 'ds', 'Link', 'Event history, Contact support'],
    [6, 'ds', 'Input', 'PIN'], [7, 'comp', 'Event row', 'Flex and Section, positioning only'], [8, 'gap', 'Event type label', 'No component: plain text stands in']];
  const ORIGIN = { ds: 'Design system', comp: 'Composition', gap: 'Gap' };
  function partsList() { $('#pt-list').innerHTML = PARTS.map(([n, o, name, d]) => `<div class="pt-part o-${o}"><em>${n}</em><div><b>${name}</b><small>${d}</small></div><span>${ORIGIN[o]}</span></div>`).join(''); }
  partsList();
  const scrollChat = () => { while (chLog.scrollHeight > chLog.clientHeight + 2 && chLog.children.length > 1) chLog.firstElementChild.remove(); };
  async function chatYou(t) {
    const box = $('#ch-text');
    for (let n = 3; n < t.length + 3; n += 3) { box.textContent = t.slice(0, n); await sleep(34); }
    box.textContent = t; await sleep(500); await click('#ch-send');
    box.textContent = '';
    chLog.insertAdjacentHTML('beforeend', `<div class="cb me">${t}</div>`); scrollChat(); await sleep(600);
  }
  async function chatAI(text, extra = '', hold = 0) {
    chLog.insertAdjacentHTML('beforeend', '<div class="cb ai"><p></p></div>');
    const bub = chLog.lastElementChild, p = bub.querySelector('p');
    const w = text.split(/(\s+)/);
    for (let n = 1; n <= w.length; n += 2) { p.innerHTML = w.slice(0, n).join('') + '<span class="cursor"></span>'; scrollChat(); await sleep(46); }
    p.innerHTML = text;
    if (extra) { bub.insertAdjacentHTML('beforeend', extra); scrollChat(); }
    await sleep(500 + hold + (L(2) ? w.length * 30 : w.length * 14));
    return bub;
  }
  const tbl = (head, rows) => `<table class="ct"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr class="${r.cls || ''}">${r.c.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  const phones = (...ids) => { $('#st-empty').classList.add('off'); ids.forEach(id => { const e = $('#' + id); e.classList.remove('gone'); void e.offsetWidth; e.classList.remove('hide'); }); };
  const evTag = (label, scheme) => `<span class="tag" style="--bg:var(--sds-color-background-${scheme}-tertiary);--fg:var(--sds-color-text-${scheme}-on-${scheme}-tertiary)">${label}</span>`;
  const EVSCHEME = { Disarmed: 'neutral', 'Low battery': 'warning', Armed: 'positive', Alarm: 'danger' };
  let gaps = 1, ver = 1;
  function setVersion(v) { ver = v; $('#pt-ver').textContent = `v${v} ▾`; }
  function report() {
    $('#rp-title').textContent = `Alarm app · v${ver}`;
    $('#rp-figs').innerHTML = [['3', 'screens'], ['8', 'kinds of part'], ['0', 'parts from outside the design system'], [String(gaps), gaps ? 'gap for the design system team' : 'gaps', gaps ? 'bad' : ''], ['0', 'accessibility failures'], ['6 of 6', 'PRD lines covered']]
      .map(([n, t, c]) => `<div class="rp-fig ${c || ''}"><b>${n}</b><span>${t}</span></div>`).join('');
    $('#rp-gaps').innerHTML = gaps ? '<tr><th>Gap</th><th>Kind</th><th>Effect on the prototype</th><th>Suggested action</th></tr><tr id="rp-gap-row"><td>Event type label</td><td>Missing component</td><td>Plain text stands in</td><td>Design a Tag Component</td></tr>' : '<tr><th>Gap</th></tr><tr><td>None.</td></tr>';
    const src = $('#ph-ev').cloneNode(true); src.removeAttribute('id'); src.className = 'rp-clone';
    $('#rp-phone').innerHTML = `<div class="scr">${src.querySelector('.scr').innerHTML}</div>`;
  }

  // ================= the run =================
  async function main() {
    const ready = preload(loadData()); // the plugin, the sites and the pictures load while the cover is on screen
    const t0 = performance.now();
    tick(0);
    mark('cover');
    await sleep(3800);
    await ready;
    $('#title').classList.add('off');
    setTimeout(() => { $('#title').style.visibility = 'hidden'; }, 900);

    // ---- Prototype studio: everything runs inside the tool, Claude Code is not used ----
    await mark('proto');
    clockText = 'before the run'; { const t = $('#caption .cap-time'); if (t) t.textContent = clockText; }
    const PRD = ['Home alarm app, for a phone.',
      'Home shows the alarm status (Armed, Disarmed or Partly armed) and one button to arm or disarm.',
      'Arming or disarming asks for the PIN.',
      'A notice appears when a window or a door is open.',
      'Event history lists each event with a type label (Armed, Disarmed, Alarm or Low battery) and the time.',
      'The person can contact support from Home.'].join('\n');
    const fast = async (box, text) => { box.classList.add('on'); for (let n = 4; n < text.length + 4; n += 4) { box.textContent = text.slice(0, n); await sleep(24); } box.textContent = text; };
    await go(2, 'studio');
    await cap('Prototype studio', 'It starts in the studio, from a requirements document, before any component exists');
    await nav('localhost:8010/studio.html', 'Prototype studio', '#p-studio', '#3B82F6');
    await sleep(L(2) ? 2200 : 1200);
    await click('#st-new'); view('form');
    await sleep(600);
    await cap('Prototype studio', 'A short form: title, PRD, screen sizes, language and where to build');
    await click('#st-title', .2); await fast($('#st-title'), 'Alarm app'); $('#st-title').classList.remove('on');
    await click('#st-prd', .3, .3); await fast($('#st-prd'), PRD); $('#st-prd').classList.remove('on');
    await sleep(L(2) ? 2000 : 900);
    await click('#st-phone'); $('#st-phone').classList.add('on');
    await click('#st-where'); $('#st-where').classList.add('on'); $('#st-cc').classList.remove('on');
    await cap('Prototype studio', 'The build runs in the studio itself. Claude Code is not needed.');
    await click('#st-save');
    view('work'); side('chat'); $('#ch-title').textContent = 'Build chat'; setVersion(1);
    await sleep(900);

    // Gate 1: the mapping, in the studio chat
    await cap('Prototype studio', 'Gate 1: Claude maps the PRD to the design system before it builds anything');
    await chatAI('<b>Gate 1 · the mapping.</b> I read the PRD, then the design system. Nothing is built yet.',
      tbl(['PRD', 'Covered by'], [{ c: ['Status, headings', 'Text'] }, { c: ['Arm, disarm, confirm', 'Button'] }, { c: ['PIN', 'Input'] }, { c: ['Open window notice', 'Notification'] }, { c: ['Contact support, history', 'Link'] }, { c: ['Status card, event rows', 'Composition: Flex + Section'] }, { cls: 'g', c: ['Event type label', '<span class="no">No component</span>'] }]), L(2) ? 3500 : 1500);
    await chatAI('One gap. The PRD needs an event type label and the design system has none. I will not draw one by hand. I can use plain text, leave it out, or you can ask for a new component.');
    await chatYou('Plain text for now. Log it as a gap and we will design the component.');
    await chatAI('Approved. Gate 1 is closed and the gap goes in the report.');

    // Gate 2: one model screen (full cut)
    if (L(3)) {
      await cap('Prototype studio', 'Gate 2: the simplest screen first, built only from design system parts');
      await chatAI('<b>Gate 2 · Home as the model screen.</b> Here it is at phone size.');
      phones('ph-home'); await sleep(3600);
      await cap('Prototype studio', 'The designer corrects it once. That becomes the rule for every screen.');
      await chatYou('Make the Disarm button full width, on every screen.');
      $('#ph-home').classList.add('wide'); $('#ph-pin').classList.add('wide');
      await chatAI('Done. Full width is now the rule for the other screens.');
    }

    // Build the rest and check it
    await cap('Prototype studio', 'Claude builds the other screens, then checks every part');
    await chatAI(L(3) ? 'Building the PIN and the event history screens.' : 'Building the three screens: Home, PIN and event history.');
    phones('ph-home', 'ph-pin', 'ph-ev'); await sleep(1400);
    if (L(2)) {
      chLog.insertAdjacentHTML('beforeend', '<div class="cb ai"><div class="ck"><i>✓</i>Design system only: 0 parts from outside, 1 gap</div><div class="ck"><i>✓</i>Accessibility: labels, focus order and contrast, 0 failures</div></div>'); scrollChat();
      await sleep(3800);
    } else {
      chLog.insertAdjacentHTML('beforeend', '<div class="cb ai"><div class="ck"><i>✓</i>Checks done: 0 parts from outside the design system, 1 gap</div></div>'); scrollChat();
      await sleep(2000);
    }

    // Review tools and the changes chat (standard and full)
    if (L(2)) {
      await cap('Prototype studio', 'The Inspector shows where every part comes from: design system, composition or gap');
      await click('#pt-inspect'); side('parts'); PT.classList.add('insp');
      await sleep(5200);
      PT.classList.remove('insp');
      await cap('Prototype studio', 'A reviewer pins a comment on the screen, as in Figma');
      await click('#pt-comment'); side('comments');
      await click('#btn-arm', .5, .5);
      $('#cm-new').classList.add('on');
      await fast($('#cm-box'), 'Say on the button that a PIN is needed.'); $('#cm-box').classList.remove('on');
      await click('#cm-post');
      $('#pin1').classList.add('on'); $('#cm-new').classList.remove('on');
      $('#cm-list').innerHTML = '<div class="cm"><em>1</em><div>Say on the button that a PIN is needed.<small>Reviewer · Phone 390 × 844 · v1</small><span class="fix" id="cm-fix">Fix</span></div></div>';
      await sleep(2200);
      await cap('Prototype studio', 'Fix sends the comment to the changes chat');
      await click('#cm-fix'); side('chat'); $('#ch-title').textContent = 'Changes chat';
      await chatYou('Fix comment 1: say on the button that a PIN is needed.');
      const rows = [{ c: ['1', 'Home · Button', 'Label becomes "Disarm with PIN"', '<span class="ok">In the PRD</span>'] }];
      if (L(3)) rows.push({ c: ['2', 'Home · Status card', 'Add the time of the last event', '<span class="warn">Not in the PRD</span>'] });
      if (L(3)) {
        await chatYou('Also show the time of the last event under the status.');
      }
      await chatAI(L(3) ? 'I restated both requests as concrete changes and checked each against the PRD. The second is not in the PRD, so it is an addition you decide on.' : 'I restated the request as one concrete change and checked it against the PRD. It is in the PRD: line 3.', tbl(['#', 'Where', 'Change', 'PRD'], rows), 1200);
      await chatYou(L(3) ? 'Build v2, with both.' : 'Build v2.');
      const bub = await chatAI('Building v2…', '<div class="prog"><i id="pg"></i></div>');
      requestAnimationFrame(() => { const g = $('#pg'); if (g) g.style.width = '100%'; }); await sleep(1900);
      $('#btn-txt').textContent = 'Disarm with PIN'; if (L(3)) $('#hs-last').hidden = false; $('#pin1').classList.remove('on');
      setVersion(2);
      bub.insertAdjacentHTML('beforeend', '<div class="chip-b" id="open2">Open v2</div>'); scrollChat();
      await cap('Prototype studio', 'Each build is a new version. The old one stays available.');
      await click('#open2');
      await sleep(3000);
    }

    // ---- The report and the gap (still inside the studio) ----
    await mark('gap');
    await go(2, 'studio');
    if (!$('#p-studio').classList.contains('on')) await nav('localhost:8010/studio.html', 'Prototype studio', '#p-studio', '#3B82F6');
    gaps = 1; report();
    await cap('Prototype studio', 'At the end the studio writes one report: figures, labelled screens and the gaps');
    await click('#pt-report'); view('report');
    await sleep(L(2) ? 5200 : 3800);
    await cap('Prototype studio', 'One gap, listed and not hidden: the design system has no event type label');
    { const r = $('#rp-gap-row'); r.classList.add('flash'); await move(r, .5, .5); }
    await sleep(L(2) ? 5200 : 4000);

    // ---- Start in Claude Code ----
    await go(1);
    await mark('start'); tick(0);
    await cap('Claude Code', 'The designer starts the skill with one command');
    await you('/ruby-ship Tag');
    await say('Starting <b>ruby-ship</b> for the Tag Component. I will read the component through the Ruby DS plugin, so nothing needs to be exported or pasted by hand.');
    await tool('Ruby DS · listen', 'listening on localhost:9223 for Send to Claude', L(2) && 'Claude and the plugin talk through a local bridge on this computer. Nothing goes to the internet.');
    await say('Open Ruby DS in Figma, select the <b>Tag Component</b> and press <b>Send to Claude</b>.');
    claude(true, false);

    // ---- Figma: select, checks, send ----
    await go(0);
    await cap('Figma · Ruby DS', 'Selecting the component runs the Ruby DS checks');
    await sleep(1200);
    await click('#ly-set', .3); $('#ly-set').classList.add('sel'); $('#cset').classList.add('sel');
    const before = { ...analysis, existingDescription: 'Keywords: label, chip, badge', analyzedNode: { id: NODE, name: 'Tag', type: 'COMPONENT_SET' }, analyzedNodeId: NODE, requestId: 'r1' };
    toPanel('batch-selection-update', { components: [{ id: NODE, name: 'Tag', type: 'COMPONENT_SET' }], count: 1, primary: { id: NODE, name: 'Tag', type: 'COMPONENT_SET', isValid: true } });
    toPanel('auto-analysis-started', { requestId: 'r1' });
    const steps = ['Reading 20 variants', 'Checking tokens', 'Checking states', 'Accessibility', 'AI handoff'];
    for (let i = 0; i < steps.length; i++) { toPanel('analysis-progress', { label: steps[i], step: i + 1, total: steps.length }); await sleep(700); }
    toPanel('enhanced-analysis-result', { ...before, analyzedAt: Date.now() });
    await sleep(900);
    await click(pdoc().getElementById('step-1-title'), .2);
    await cap('Ruby DS · checks', 'Audit score 98. Tokens, states and layer names pass, with no AI involved.');
    await sleep(L(2) ? 6000 : 4000);
    if (L(3)) { await cap('Ruby DS · checks', 'Two warnings: one on accessibility, one on how AI coding tools will read it'); await sleep(4200); }
    await click(pdoc().getElementById('step-1-title'), .2);
    await cap('Ruby DS', 'Send to Claude hands the whole export to Claude Code');
    await click(pdoc().querySelector('#step-2-body button, #step-2 .rd-send, [data-rubyds-send]') || [...pdoc().querySelectorAll('#step-2 button')].find(b => /Send to Claude/.test(b.textContent)));
    claude(false, true);
    feedLine('Sent to Claude: Tag Component, with its JSON contract, Markdown, Jira text and pictures', 'done');
    await sleep(1800);

    // ---- Phase 1: Audit ----
    await go(1);
    await mark('audit');
    await phaseCard(0, 'Claude reads the Tag Component through Ruby DS and asks the designer what only a person can decide.');
    tick(1);
    stageAt(0, 0);
    await tool('Bash(git switch -c ship/tag)', 'new branch ship/tag from main', L(2) && 'Everything this run changes goes on one branch, so it ends as one pull request.');
    stageAt(0, 1);
    await tool('figma_execute(export-hashes.js)', 'Figma variables: no change since the last run', L(3) && 'Claude checks first whether any colour or size variable changed in Figma, because a change there reaches every component.');
    stageAt(0, 2);
    await cap('Claude Code', 'Claude reads the Tag Component export straight from the plugin');
    await tool('get_rubyds_export(56:8830)', 'Tag-json.json, Tag-markdown.md, Tag-jira.md, Tag-images.zip', 'The plugin hands over four files: a JSON contract, the Markdown docs, the Jira story and the pictures.');
    feedLine('Claude read the export: contract version 4', 'done');
    stageAt(0, 3);
    if (L(2)) await snip('docs/components/Tag.contract.json · properties', `<span class="c">{</span>
  <span class="s">"component"</span>: <span class="s">"Tag"</span>,  <span class="s">"auditScore"</span>: 98,
  <span class="s">"properties"</span>: [
    { <span class="s">"name"</span>: <span class="s">"Scheme"</span>,  <span class="s">"type"</span>: <span class="s">"VARIANT"</span>, <span class="s">"values"</span>: [<span class="s">"Brand"</span>, <span class="s">"Neutral"</span>, <span class="s">"Positive"</span>, <span class="s">"Danger"</span>, <span class="s">"Warning"</span>] },
    { <span class="s">"name"</span>: <span class="s">"Variant"</span>, <span class="s">"type"</span>: <span class="s">"VARIANT"</span>, <span class="s">"values"</span>: [<span class="s">"Primary"</span>, <span class="s">"Secondary"</span>] },
    { <span class="s">"name"</span>: <span class="s">"State"</span>,   <span class="s">"type"</span>: <span class="s">"VARIANT"</span>, <span class="s">"values"</span>: [<span class="s">"Default"</span>, <span class="s">"Hover"</span>] },
    { <span class="s">"name"</span>: <span class="s">"Removable"</span>, <span class="s">"type"</span>: <span class="s">"BOOLEAN"</span>, <span class="s">"default"</span>: true },
    { <span class="s">"name"</span>: <span class="s">"Label"</span>,   <span class="s">"type"</span>: <span class="s">"TEXT"</span>, <span class="s">"default"</span>: <span class="s">"Tag"</span> }
  ]
<span class="c">}</span>`);
    await tool('Bash(node scripts/check-export.mjs Tag)', '<i>contract version 4 · 38 colour tokens · 0 problems</i>', L(2) && 'The contract is the promise. Later, CI checks that the code keeps it.');

    // AI text
    stageAt(0, 4);
    await cap('Claude Code · AI', 'Claude reads every variant and property, then drafts the usage text');
    await think('Reading 20 variants, 5 properties and the layer names…', L(2) ? 3600 : 2200);
    await say('The Tag Component has no usage text in Figma, only keywords: <q>label, chip, badge</q>. I have drafted a description from the variants, the properties and the layers. It is on a card in Ruby DS for you to edit.');
    await tool('Ruby DS · card', 'description · waiting for the designer', L(2) && 'Claude never writes into Figma on its own. The designer reads the draft first and can change any word.');

    await go(0);
    await cap('Ruby DS · card', 'Claude\'s questions arrive as cards in the plugin. The designer answers there.');
    card({ id: 'c1', kind: 'description', title: 'Usage text for the Tag Component', body: 'Figma has only keywords. This draft comes from the variants, properties and layers. Edit it, then use it.', text: DRAFT() });
    let c = await waitCard();
    await sleep(L(2) ? 5200 : 3200);
    const area = c.querySelector('textarea');
    await cap('Ruby DS · card', 'The designer adds a rule Claude could not know. The final text is theirs.');
    area.focus(); area.scrollTop = area.scrollHeight;
    await click(area, .7, .8);
    area.value = area.value.replace('Brand or Neutral for plain categories. Use the same Variant for every tag in a group.', 'Brand or Neutral for plain categories. Use the same Variant for every tag in a group.@@');
    const [head, tail] = area.value.split('@@'); area.value = head;
    await typeIn(area, ADDED); area.value += tail;
    await sleep(900);
    await click(cardBtn('Use this text', c));
    $('#desc').textContent = 'Tag is a small label that names a category, keyword or status…'; $('#desc').classList.add('flash');
    feedLine('Description written to the Tag Component in Figma', 'done');
    await cap('Figma', 'The description is written to the component, where coding tools read it');
    await sleep(3000); $('#desc').classList.remove('flash');

    // Pictures
    stageAt(0, 5);
    await go(1);
    tick(6);
    await cap('Claude Code · AI', 'From that text, Claude proposes the documentation pictures');
    await think('Turning each usage sentence into a do and a don\'t…', L(2) ? 3200 : 2000);
    await say('Next, the pictures. Each usage sentence becomes a do and don\'t pair, built with the real Tag Component, plus an anatomy picture.');
    if (L(2)) await snip('propose_pictures · Tag', `<span class="c">source:</span> Keep the label short, one or two words.
  <span class="ok">do</span>    Use a short label of one or two words       <span class="c">Brand tag "Design"</span>
  <span class="w">don't</span> Don't write a sentence in a tag              <span class="c">Brand tag, long label</span>
<span class="c">source:</span> Choose the Scheme from the meaning of the label.
  <span class="ok">do</span>    Match the Scheme to the meaning of the label <span class="c">Positive tag "Approved"</span>
  <span class="w">don't</span> Don't use a Scheme that contradicts the label <span class="c">Danger tag "Approved"</span>
<span class="c">source:</span> Use the same Variant for every tag in a group.
  <span class="ok">do</span>    Use one Variant across a group of tags
  <span class="w">don't</span> Don't mix Primary and Secondary in one group`, 6500);
    await tool('propose_pictures(Tag)', '3 pairs and the anatomy, built on the page Docs / Tag', L(2) && 'The pictures are real Figma frames made from the component, so they change when the component changes.');

    await go(0);
    await click('#pg-illus', .3); page('illus');
    await cap('Figma · Docs / Tag', 'Built from the real component, each picture keeps the sentence it comes from');
    const pics = window.__pics, pairs = analysis.illustrations.pairs;
    $('#illus').innerHTML = pairs.map(pr => `<div class="pair"><div class="two"><div class="box img"><img src="pics/images/${pics[pr.do.nodeId].file}" alt=""></div><div class="box img no"><img src="pics/images/${pics[pr.dont.nodeId].file}" alt=""></div></div><p><b>Do:</b> ${pr.do.text}<br><b>Don't:</b> ${pr.dont.text}</p></div>`).join('') +
      `<div class="pair anat"><img src="pics/images/${pics[analysis.illustrations.anatomy.nodeId].file}" alt="" style="height:170px"></div>`;
    for (const p of document.querySelectorAll('.pair')) { await sleep(650); p.classList.add('on'); }
    const items = [...pairs.flatMap((pr, i) => [{ id: 'd' + i, label: 'Do: ' + pr.do.text, nodeId: pr.do.nodeId }, { id: 'n' + i, label: 'Don\'t: ' + pr.dont.text, nodeId: pr.dont.nodeId }]), { id: 'a', label: 'Anatomy', nodeId: analysis.illustrations.anatomy.nodeId }];
    card({ id: 'c2', kind: 'pictures', title: 'Pictures for the Tag Component', body: 'Three pairs and the anatomy are built on the page Docs / Tag. Do they look right?', items });
    c = await waitCard();
    await sleep(L(2) ? 6000 : 3500);
    await click(cardBtn('Looks right', c));
    feedLine('Pictures approved', 'done');

    // Contrast
    stageAt(0, 6);
    await go(1);
    tick(10);
    await cap('Claude Code', 'Before any code, Claude measures every Tag Component colour pair');
    await tool('Bash(npm run contrast -- Tag)', 'Positive and Danger Primary: white text <i>below 4.5:1</i> in SDS Light', 'Two tag colours are too light for their white text, so some people would struggle to read them.');
    await say('Two colours fail contrast in Light mode. The fix belongs in Figma, in four colour variables. Fix them now or later?');

    await go(0);
    await click('#pg-tags', .3); page('tags');
    weak().forEach(t => t.classList.add('fixmark'));
    card({ id: 'c3', kind: 'choice', title: 'Contrast', body: 'Positive and Danger Primary fail contrast in SDS Light. Fix now or later?', options: ['Now (Recommended)', 'Later'] });
    c = await waitCard();
    await cap('Figma', 'The two weak colours, marked on the component set');
    await sleep(L(2) ? 3800 : 2500);
    await click(cardBtn('Now (Recommended)', c));
    card({ id: 'c4', kind: 'fix-plan', title: 'Fix plan: 4 colour variables', body: 'Background/Positive/Default, darker in SDS Light\nBackground/Positive/Hover, darker in SDS Light\nBackground/Danger/Default, darker in SDS Light\nBackground/Danger/Hover, darker in SDS Light', options: ['Apply'] });
    c = await waitCard();
    await cap('Ruby DS · fix plan', 'Nothing changes in Figma without a yes, and the plugin can undo it');
    await sleep(L(2) ? 5500 : 3500);
    await click(cardBtn('Apply', c));
    rpc('RUBYDS_FIX_BEGIN', { nodeId: NODE }); // the plugin keeps a snapshot, so the fix can be undone
    weak().forEach(t => t.classList.remove('before'));
    await sleep(1500); weak().forEach(t => t.classList.remove('fixmark'));
    card({ id: 'c5', kind: 'fix-check', title: 'Check the fix', body: 'All 10 Tag Component colours now pass in SDS Light and SDS Dark.', items: ['Positive Primary', 'Positive Primary Hover', 'Danger Primary', 'Danger Primary Hover'].map((l, i) => ({ id: 'f' + i, label: l, nodeId: NODE })) });
    c = await waitCard();
    await cap('Ruby DS · fix check', 'The designer ticks each fixed colour after looking at it in Figma');
    await sleep(L(2) ? 1800 : 1000);
    for (const t of c.querySelectorAll('[data-card-tick]')) await click(t);
    await click(cardBtn('Looks right', c));
    feedLine('Contrast fix checked', 'done');

    // ---- Phase 2: Build ----
    await go(1);
    await mark('build');
    tick(16);
    await phaseCard(1, 'Claude writes the code from the contract. It never invents a property Figma does not have.');
    await tool('Bash(npm run script:tokens)', 'src/theme.css regenerated · 4 values changed (the contrast fix)', L(2) && 'Colours reach the code from Figma by script. Nobody types a colour value by hand.');
    stageAt(1, 0);
    await cap('Claude Code', 'The React component, with the props the contract names and no others');
    await tool('Write(src/ui/primitives/Tag/Tag.tsx)', 'scheme, variant, onRemove, children');
    if (L(2)) await snip('src/ui/primitives/Tag/Tag.tsx', `<span class="k">type</span> TagScheme = <span class="s">"brand"</span> | <span class="s">"danger"</span> | <span class="s">"positive"</span> | <span class="s">"warning"</span> | <span class="s">"neutral"</span>;
<span class="k">type</span> TagVariant = <span class="s">"primary"</span> | <span class="s">"secondary"</span>;

<span class="k">export function</span> Tag({ children, scheme = <span class="s">"brand"</span>, variant = <span class="s">"primary"</span>, onRemove, ...props }: TagProps) {
  <span class="c">// Removable in Figma = onRemove in code: the remove button only renders when it is set</span>`);
    await tool('Write(src/ui/primitives/Tag/tag.css)', '--sds-* tokens only, no raw colours or sizes', L(3) && 'Every colour and size points at a design token, so a brand or dark mode change needs no code change.');
    stageAt(1, 1);
    await tool('Write(src/figma/primitives/tag/Tag.figma.ts)', 'Code Connect: Removable, Label, Variant, Scheme', 'Code Connect shows developers the real React code when they inspect the Tag Component in Figma.');
    stageAt(1, 2);
    await tool('Write(src/stories/primitives/Tag.stories.tsx)', 'all 10 colours and a states story');

    // ---- Phase 3: Check ----
    await mark('check');
    tick(24);
    await phaseCard(2, 'Machines check first, then the designer looks, then a fresh reviewer scores it.');
    await cap('Claude Code', 'The same checks the Bitbucket pipeline runs on every pull request');
    await tool('Bash(npm run lint)', 'ESLint clean · token lint <i>154 files, 0 errors</i>');
    await snip('npm run check:contracts', `contract check: Tag.contract.json against Tag.figma.ts, Tag.tsx and theme.css
<span class="w">warn</span>  Figma property "State" is not mapped (Hover is a browser state, on purpose)
<span class="ok">contract check: 21 contracts, 0 errors</span>`, L(2) ? 5000 : 3500);
    if (L(2)) await tool('Bash(npm run contrast -- Tag)', '72 pairs measured, <i>0 below the minimum</i>');
    stageAt(2, 1);
    await say('Storybook is running. Here is the Tag Component with all 10 colours and its states, next to Figma.');

    await go(2, 'sb');
    await cap('Storybook', 'The real Tag Component, built from the Figma contract');
    await nav('localhost:6006/?path=/story/sds-primitives-tags--story-tag', 'Tag · Storybook', '#p-sb', '#FF4785');
    await move('#p-sb', .55, .35); await sleep(L(2) ? 6000 : 4000);
    if (L(2)) {
      await nav('localhost:6006/?path=/story/sds-primitives-tags--story-tag-states', 'Tag States · Storybook', '#p-sb2', '#FF4785');
      await cap('Storybook', 'Every Scheme and Variant, Default and Hover, as in Figma');
      await move('#p-sb2', .5, .5); await sleep(6000);
    }

    await go(0);
    await cap('Ruby DS · card', 'The designer compares Storybook with Figma and says what they see');
    card({ id: 'c6', kind: 'text', title: 'Design check', body: 'Anything in Storybook that does not match Figma?' });
    c = await waitCard();
    await sleep(1500);
    const a2 = c.querySelector('textarea');
    await click(a2, .3, .4);
    await typeIn(a2, 'It matches. Hover only on the remove icon is fine for a label.');
    await sleep(600);
    await click(cardBtn('Send', c));
    if (L(2)) {
      card({ id: 'c7', kind: 'choice', title: 'Code Connect', body: 'The Code Connect mapping is ready. Publish it to Figma now?', options: ['Not now', 'Publish'], recommended: 'Not now' });
      c = await waitCard();
      await cap('Ruby DS · card', 'The designer decides what gets published, and when');
      await sleep(3000);
      await click(cardBtn('Not now', c));
    }

    await go(1);
    tick(34);
    stageAt(2, 2);
    await cap('Claude Code · AI', 'A second AI scores the Tag Component. It can\'t mark its own homework.');
    await tool('Agent(rubric reviewer)', 'started · follows eval/reviewer-brief.md', L(2) && 'A new agent that has not seen the build measures the Tag Component against six criteria, in light and dark, with a real browser.');
    await think('Reviewing the Tag Component against eval/rubric.md… (about 6 minutes)', L(2) ? 6000 : 3500);
    tick(43);
    await tool('Agent(rubric reviewer)', 'eval/scorecards/Tag.md · round 1 · <i>Pass, 6 of 6</i>');
    await snip('eval/scorecards/Tag.md', ['Checks: lint, token lint and contract check clean', 'Properties: Figma and code match, no invented props', 'States: Default and Hover in all 10 pairs', 'Visual match: 20 variants, 0 colour mismatches', 'Accessibility: lowest text contrast 4.81:1, keyboard works', 'Themes: Light and Dark match Figma'].map(s => `<span class="ok">✓</span> ${s}`).join('\n'), L(2) ? 6000 : 4000);

    // ---- Phase 4: Documentation ----
    await mark('docs');
    await phaseCard(3, 'Claude writes the page from Figma, the code and the review. The designer reads it before anything is published.');
    await tool('Write(docs/pages/Tag.md)', 'documentation source with the pictures and the scorecard', L(2) && 'One neutral source feeds every docs site, so the text is written once.');
    stageAt(3, 1);
    await tool('Bash(npm run docs:dev)', 'Docusaurus preview at <i>localhost:3000</i>');

    await go(2, 'docs');
    await cap('Docusaurus', 'The Tag Component page, written from the Figma text and the run');
    await nav('localhost:3000/ds-pipeline-poc/docs/tag', 'Tag · Design system docs', '#p-docs', '#3578E5');
    await sleep(2600); scrollTo('#p-docs', 700); await sleep(3600); scrollTo('#p-docs', 1500); await sleep(L(2) ? 3800 : 2600); scrollTo('#p-docs', 0); await sleep(1600);

    await go(0);
    card({ id: 'c8', kind: 'text', title: 'Preview read', body: 'Have you read the three tabs of the Tag Component page? Tell me in your own words.' });
    c = await waitCard();
    await cap('Ruby DS · card', 'No yes button here: the designer answers in their own words');
    await sleep(1400);
    const a3 = c.querySelector('textarea');
    await click(a3, .3, .4);
    await typeIn(a3, 'Read all three tabs. The text is right.');
    await sleep(500);
    await click(cardBtn('Send', c));
    claude(false, false);
    feedLine('The run carries on in Claude Code', 'info');

    // ---- Phase 5: Records and pull request ----
    await go(1);
    await mark('pr');
    stageAt(3, 2);
    await phaseCard(4, 'Claude records the run and opens one pull request with everything in it.');
    await tool('Bash(npm run status)', 'docs/components.md · Tag Component: Built → <i>Documented</i>', L(2) && 'The status of every component is calculated from the files, never typed by hand.');
    if (L(3)) await tool('Write(docs/ship-log.md)', 'Tag Component · 16 / 8 / 10 / 9 / 5 minutes per phase');
    stageAt(4, 1);
    await tool('Bash(git push -u origin ship/tag)', 'bitbucket.org · ds-pipeline-poc · branch ship/tag');
    stageAt(4, 2);
    await tool('Bitbucket · create pull request', 'ship/tag → main · pipeline started', L(2) && 'The pull request is where a developer reviews the work. The pipeline runs the same checks again.');
    tick(48);

    // ---- Phase 6: After the merge ----
    await mark('merge');
    await go(2, 'bb');
    await cap('Bitbucket', 'The pull request runs the checks in the pipeline');
    $('#bb-content').innerHTML = `<h2>Tag Component: ship from Figma</h2><div class="meta"><span class="br-chip">ship/tag</span> → <span class="br-chip">main</span> · <span class="lozenge" id="pr-state">Open</span></div>
      <div class="bb-grid"><div><div class="bb-box"><h3>Description</h3><p style="margin:0 0 10px">The Tag Component from the Ruby DS export: component, Code Connect, stories, contrast fix, documentation page and scorecard (round 1, Pass).</p>
      <ul class="files"><li>src/ui/primitives/Tag/Tag.tsx</li><li>src/ui/primitives/Tag/tag.css</li><li>src/figma/primitives/tag/Tag.figma.ts</li><li>src/stories/primitives/Tag.stories.tsx</li><li>docs/pages/Tag.md</li><li>eval/scorecards/Tag.md</li></ul></div></div>
      <div><div class="bb-box"><h3>Pipeline · Checks and build</h3><div id="pr-steps">${stepsHtml(BUILD)}</div></div><span class="merge off" id="merge">Merge</span></div></div>`;
    await nav('bitbucket.org/your-workspace/ds-pipeline-poc/pull-requests/1', 'Tag Component: ship from Figma · Bitbucket', '#p-pr', '#0C66E4');
    await runSteps($('#pr-steps ul'), L(2) ? 900 : 500);
    $('#merge').classList.remove('off');
    await cap('Bitbucket', 'All checks pass. A developer merges the pull request.');
    await sleep(800);
    await click('#merge'); $('#pr-state').textContent = 'Merged'; $('#pr-state').classList.add('ok');
    stageAt(5, 0);
    await sleep(1200);
    await click('#bb-nav-pl', .3);
    $('#bb-nav-pr').classList.remove('on'); $('#bb-nav-pl').classList.add('on');
    $('#bb-content').innerHTML = `<h2>Pipeline on main</h2><div class="meta">Merge of ship/tag · started just now</div>
      <div class="bb-box"><h3>Checks and build</h3><div id="m1">${stepsHtml(BUILD)}</div></div>
      <div class="bb-box"><h3>Deploy to Bitbucket static site <span class="lozenge">production</span></h3><div id="m2">${stepsHtml(['git clone your-workspace.bitbucket.io', 'cp -R dist/. pages/ds-pipeline-poc/', 'git push origin HEAD'])}</div></div>`;
    await cap('Bitbucket Pipelines', 'Main builds Storybook and Docusaurus, then deploys them');
    await runSteps($('#m1 ul'), L(2) ? 450 : 250);
    stageAt(5, 1);
    await runSteps($('#m2 ul'), L(2) ? 900 : 500);
    await sleep(1000);
    stageAt(5, 2);
    await cap('Docusaurus · published', 'The Tag Component page is live on the Bitbucket static site');
    await nav(LIVE, 'Tag · Design system docs', '#p-live', '#3578E5');
    await sleep(2400); scrollTo('#p-live', 900); await sleep(3600); scrollTo('#p-live', 0); await sleep(2200);

    // ---- Return (?return=on): the prototype again, in the studio, with the real Tag Component ----
    if (RETURN) {
      await mark('return');
      clockText = 'after the merge'; { const t = $('#caption .cap-time'); if (t) t.textContent = clockText; }
      await go(2, 'studio');
      if (!$('#p-studio').classList.contains('on')) await nav('localhost:8010/studio.html', 'Prototype studio', '#p-studio', '#3B82F6');
      view('work'); side('chat'); $('#ch-title').textContent = 'Changes chat';
      await cap('Prototype studio', 'Back in the studio, now that the Tag Component is published');
      await chatYou('The Tag Component is published. Use it for the event type label.');
      await chatAI('That is in the PRD, line 5. The label becomes the Tag Component, with its Scheme chosen from the event type. The gap closes.', tbl(['#', 'Where', 'Change', 'PRD'], [{ c: ['1', 'Event history · label', 'Plain text → Tag Component', '<span class="ok">In the PRD</span>'] }]), 800);
      await chatYou('Build v3.');
      const bub = await chatAI('Building v3…', '<div class="prog"><i id="pg3"></i></div>');
      requestAnimationFrame(() => { const g = $('#pg3'); if (g) g.style.width = '100%'; }); await sleep(1900);
      document.querySelectorAll('#ph-ev .rs').forEach(e => { e.innerHTML = evTag(e.dataset.ev, EVSCHEME[e.dataset.ev]); });
      $('#ph-ev .rs').dataset.o = 'ds'; PARTS[7] = [8, 'ds', 'Tag', 'Scheme from the event type'];
      partsList(); gaps = 0; setVersion(3);
      bub.insertAdjacentHTML('beforeend', '<div class="chip-b" id="open3">Open v3</div>'); scrollChat();
      await click('#open3'); await sleep(1200);
      await cap('Prototype studio', 'The report now lists no gaps. The label is the real Tag Component.');
      report(); await click('#pt-report'); view('report');
      document.querySelectorAll('#rp-phone .rs').forEach(e => { e.innerHTML = evTag(e.dataset.ev, EVSCHEME[e.dataset.ev]); });
      await sleep(L(2) ? 6500 : 4500);
    }

    // ---- End ----
    await mark('end');
    PHASES.forEach((_, k) => { $('#ph' + k).classList.remove('now'); $('#ph' + k).classList.add('done'); });
    $('#kicker').textContent = COVER.ek; $('#title h1').textContent = COVER.eh; $('#title p').textContent = COVER.ep;
    $('#title').style.visibility = ''; $('#title').classList.remove('off');
    console.log(`ship-flow v3: ${Math.round((performance.now() - t0) / 1000)} s · cut ${CUT} · speed ${SPEED}`);
  }
  main();
}

'use strict';
// Test Lab page: wires the controls to Lab (lab.js). State survives reloads (localStorage), so after fixing code
// "Reload code" brings back the exact same world, icons, screen size and settings.
(function () {
  if (/[?&]headless/.test(location.search)) return; // run-smoke.js drives Lab directly
  const $ = (id) => document.getElementById(id);
  const KEY = 'sablja-testlab';
  const META = { city: '🏙️ Wallpaper City', library: '🪄 Wizard\'s Library', aquarium: '🐠 Aquarium', dark: '👁️ Darkness', sky: '☁️ Sky Islands', space: '🪐 Space', pond: '🐸 Frog Pond', cats: '🐱 Cat Laser', winter: '⛄ Winter Night', lava: '🌋 Lava World', ants: '🐜 Ant Picnic', neon: '🌃 Neon City', zen: '🪷 Zen Garden', graveyard: '🪦 Graveyard', dwarf: '⛏️ Dwarf Hold', mushroom: '🍄 Mushroom', oasis: '🐪 Desert Oasis', autumn: '🍂 Autumn', castle: '🏰 Castle', terrarium: '🪲 Terrarium', };
  const HOT = '1234567890-=qwertyuio';
  let worlds = [], lastResults = null, stopFlag = false, running = false;

  const saved = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } })();
  function persist() {
    if (!Lab.loaded) return;
    const E = Lab.E;
    localStorage.setItem(KEY, JSON.stringify({ world: E.modeId, size: Lab.size, layout: Lab.layoutId, icons: Lab.icons, settings: { fps: E.settings.fps, scale: E.settings.scale, mouse: E.settings.mouse, humor: E.settings.humor, lang: E.settings.lang }, guard: $('guard').checked, showIcons: $('showIcons').checked, quick: $('quick').checked }));
  }
  const toast = (msg) => { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 1800); };

  // ------------------------------------------------------------------ controls
  for (const [v, label] of Lab.SIZES) $('size').add(new Option(label, v));
  for (const [v, o] of Object.entries(Lab.LAYOUTS)) $('layout').add(new Option(o.label, v));

  function buildWorlds() {
    const box = $('worlds'); box.textContent = '';
    worlds.forEach((id, i) => {
      const b = document.createElement('button'); b.dataset.id = id;
      b.innerHTML = `<span class="k">${HOT[i] || ''}</span>`; b.append(META[id] || id);
      b.title = id; b.onclick = () => setWorld(id); box.appendChild(b);
    });
  }
  function markWorld() {
    const id = Lab.E && Lab.E.modeId;
    for (const b of $('worlds').children) b.classList.toggle('on', b.dataset.id === id);
    $('worldName').textContent = (META[id] || id || '…') + '  ·  ' + id;
  }
  function setWorld(id) { Lab.setWorld(id); markWorld(); persist(); }
  function stepWorld(d) { const i = worlds.indexOf(Lab.E.modeId); setWorld(worlds[(i + d + worlds.length) % worlds.length]); }

  $('prev').onclick = () => stepWorld(-1);
  $('next').onclick = () => stepWorld(1);
  $('restart').onclick = () => { Lab.freshWorld(Lab.E.modeId); markWorld(); toast('World restarted'); };
  $('reload').onclick = () => reload();
  $('size').onchange = () => { Lab.setSize($('size').value); persist(); };
  $('showIcons').onchange = () => { Lab.showIcons($('showIcons').checked); persist(); };
  $('layout').onchange = () => { Lab.setLayout($('layout').value); persist(); };
  $('relayout').onclick = () => { Lab.setLayout($('layout').value); persist(); };
  $('addIcon').onclick = () => { Lab.addIcon(); persist(); };
  $('remIcon').onclick = () => { Lab.removeIcon(); persist(); };
  $('shuffle').onclick = () => { Lab.shuffle(); persist(); };
  const pushSettings = () => { Lab.settings({ fps: +$('fps').value, scale: +$('scale').value, mouse: $('mouse').checked, humor: $('humor').checked, lang: $('lang').value }); $('scaleV').textContent = Math.round($('scale').value * 100) + '%'; persist(); };
  for (const l of ['en', 'de', 'fr', 'es', 'pt', 'it', 'pl', 'tr', 'ru', 'sh', 'zh', 'ja', 'ko']) $('lang').add(new Option(l, l));
  for (const id of ['fps', 'scale', 'mouse', 'humor', 'lang']) $(id).addEventListener('input', pushSettings);
  $('guard').onchange = () => { Lab.guard = $('guard').checked; persist(); };

  function setPaused(p) { Lab.pause(p); $('pause').textContent = p ? '▶ Resume' : '⏸ Pause'; $('pause').classList.toggle('on', p); }
  $('pause').onclick = () => setPaused(!Lab.E.paused);
  $('stepBtn').onclick = () => { if (!Lab.E.paused) setPaused(true); Lab.E.frame(1 / 30); };
  $('autoMouse').onclick = () => { Lab.setAutoMouse(!Lab.autoMouse); $('autoMouse').classList.toggle('on', Lab.autoMouse); };
  $('clickC').onclick = () => Lab.click();
  $('leave').onclick = () => { if (Lab.autoMouse) $('autoMouse').click(); Lab.mouseLeave(); };
  const warp = async (s, btn) => { btn.disabled = true; const t = performance.now(); await Lab.warp(s); btn.disabled = false; toast(`+${s} s of world time in ${((performance.now() - t) / 1000).toFixed(1)} s`); };
  $('warp10').onclick = (e) => warp(10, e.currentTarget);
  $('warp60').onclick = (e) => warp(60, e.currentTarget);
  $('warp600').onclick = (e) => warp(600, e.currentTarget);

  // storms: toggled background stress
  const storms = {};
  function storm(id, every, fn) {
    if (storms[id]) { clearInterval(storms[id]); delete storms[id]; $(id).classList.remove('on'); return; }
    $(id).classList.add('on'); storms[id] = setInterval(fn, every);
  }
  let si = 0;
  $('storm').onclick = () => storm('storm', 260, () => { stepWorld(1); });
  $('iconStorm').onclick = () => storm('iconStorm', 180, () => {
    const r = Math.random();
    if (r < 0.25) Lab.addIcon(); else if (r < 0.45 && Lab.icons.length > 1) Lab.removeIcon((Math.random() * Lab.icons.length) | 0);
    else if (r < 0.95 && Lab.icons.length) { const i = Lab.icons[(Math.random() * Lab.icons.length) | 0]; i.x += (Math.random() - 0.5) * 300; i.y += (Math.random() - 0.5) * 220; Lab.sync(); }
    else Lab.setLayout(Lab.layoutId);
  });
  $('sizeStorm').onclick = () => storm('sizeStorm', 700, () => { const s = Lab.SIZES.slice(1); Lab.setSize(s[si++ % s.length][0]); $('size').value = Lab.size; });

  // ------------------------------------------------------------------ problems log
  function renderLog() {
    const list = $('logList'); const items = [...Lab.issues.values()].sort((a, b) => b.last - a.last);
    const errs = items.filter((i) => i.kind === 'error').length, nans = items.length - errs;
    $('errCount').textContent = errs + (errs === 1 ? ' error' : ' errors'); $('errCount').className = 'pill' + (errs ? ' bad' : '');
    $('nanCount').textContent = nans + ' NaN draw' + (nans === 1 ? '' : 's'); $('nanCount').className = 'pill' + (nans ? ' warn' : '');
    if (!items.length) { list.innerHTML = '<div class="empty">No problems yet. Errors thrown by a world and NaN draw calls show up here with the file and line.</div>'; return; }
    const open = new Set([...list.querySelectorAll('.issue.open')].map((e) => e.dataset.key));
    list.textContent = '';
    for (const it of items) {
      const d = document.createElement('div'); d.className = 'issue ' + it.kind + (open.has(it.key) ? ' open' : ''); d.dataset.key = it.key;
      const k = document.createElement('span'); k.className = 'kind'; k.textContent = it.kind === 'error' ? 'ERROR' : 'NaN';
      const w = document.createElement('span'); w.className = 'where'; w.textContent = it.where ? ' ' + it.where + ' ' : ' ';
      const m = document.createElement('span'); m.textContent = it.msg;
      const meta = document.createElement('span'); meta.className = 'meta'; meta.textContent = `  ×${it.count} · ${[...it.worlds].join(', ')}`;
      const pre = document.createElement('pre'); pre.textContent = it.stack;
      d.append(k, w, m, meta, pre); d.onclick = () => d.classList.toggle('open');
      list.appendChild(d);
    }
  }
  let logPending = false;
  Lab.on('issue', () => { if (!logPending) { logPending = true; setTimeout(() => { logPending = false; renderLog(); }, 250); } });
  $('clearLog').onclick = () => { Lab.clearIssues(); renderLog(); };
  const issuesText = () => [...Lab.issues.values()].map((i) => `[${i.kind}] ${i.where} ${i.msg}  (x${i.count}; worlds: ${[...i.worlds].join(', ')})\n${i.stack}`).join('\n\n') || 'no problems logged';
  $('copyLog').onclick = () => copy(issuesText(), 'Problems copied');

  // ------------------------------------------------------------------ stats
  function renderStats() {
    const s = Lab.stats(); if (!s) return;
    const fpsTarget = Lab.E.settings.fps;
    const cell = (v, label, cls = '') => `<div class="stat ${cls}"><b>${v}</b><span>${label}</span></div>`;
    $('stats').innerHTML =
      cell(s.paused ? '–' : s.fps.toFixed(0), `fps (cap ${fpsTarget})`, !s.paused && s.fps < fpsTarget * 0.8 && document.visibilityState === 'visible' ? 'warn' : '') +
      cell(s.avg.toFixed(1), 'avg ms / frame', s.avg > 12 ? 'bad' : s.avg > 7 ? 'warn' : '') +
      cell(s.worst.toFixed(0), 'worst ms', s.worst > 60 ? 'bad' : s.worst > 30 ? 'warn' : '') +
      cell(s.icons, 'icons (live)') + cell(s.bubbles, 'speech bubbles') +
      cell(s.canvasPerSec.toFixed(1), 'canvases made/s', s.canvasPerSec > 2 ? 'warn' : '') +
      cell(s.heap == null ? 'n/a' : s.heap.toFixed(0), 'JS heap MB') + cell(s.size, 'stage px') + cell(s.backing, 'canvas px');
    $('badge').textContent = `${s.size} · view ${Math.round(Lab.viewScale * 100)}% · t=${s.time.toFixed(0)}s`;
    $('iconCount').textContent = Lab.icons.length;
  }
  setInterval(renderStats, 1000);

  // ------------------------------------------------------------------ bug report / setup sharing
  const setup = () => ({ world: Lab.E.modeId, size: Lab.size, stage: Lab.stageSize(), layout: Lab.layoutId, settings: { fps: Lab.E.settings.fps, scale: Lab.E.settings.scale, mouse: Lab.E.settings.mouse, humor: Lab.E.settings.humor, lang: Lab.E.settings.lang }, icons: Lab.icons });
  async function copy(text, msg) { try { await navigator.clipboard.writeText(text); toast(msg); } catch { prompt('Copy this:', text); } }
  function download(name, data, type) {
    const a = document.createElement('a');
    a.href = data.startsWith('data:') ? data : URL.createObjectURL(new Blob([data], { type }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  const stamp = () => new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
  $('shot').onclick = () => download(`wallpaper-${Lab.E.modeId}-${stamp()}.png`, Lab.screenshot());
  $('copyState').onclick = () => copy(JSON.stringify(setup()), 'Setup copied - paste it into "Load setup" to get back here');
  $('pasteState').onclick = () => {
    const txt = prompt('Paste a setup (from "Copy setup" or a bug report):'); if (!txt) return;
    try { const m = txt.match(/\{[\s\S]*\}/); applySetup(JSON.parse(m ? m[0] : txt)); toast('Setup loaded'); } catch (e) { alert('Could not read that setup: ' + e.message); }
  };
  function applySetup(s) {
    if (s.size) { Lab.setSize(s.size); $('size').value = s.size; }
    if (s.settings) { $('fps').value = s.settings.fps; $('scale').value = s.settings.scale; $('mouse').checked = s.settings.mouse; $('humor').checked = s.settings.humor; $('lang').value = s.settings.lang || 'en'; pushSettings(); }
    if (s.world) { Lab.E.resetIcons(); Lab.freshWorld(s.world); markWorld(); }
    if (s.icons) { Lab.layoutId = s.layout || 'blocks'; $('layout').value = Lab.layoutId; Lab.setLayout(Lab.layoutId, s.icons); }
    persist();
  }
  $('saveBug').onclick = () => {
    const st = Lab.stats() || {}, s = setup(), note = $('note').value.trim();
    const md = [`# Bug: ${note.split('\n')[0].slice(0, 80) || '(no description)'}`, '', note || '_no description_', '',
      `- World: **${s.world}**  ·  stage ${s.stage.join('×')} (${s.size})  ·  ${s.icons.length} icons (layout "${s.layout}")`,
      `- Settings: fps ${s.settings.fps}, quality ${Math.round(s.settings.scale * 100)}%, mouse ${s.settings.mouse ? 'on' : 'off'}, bubbles ${s.settings.humor ? 'on' : 'off'}`,
      `- Perf: avg ${st.avg != null ? st.avg.toFixed(1) : '?'} ms, worst ${st.worst != null ? st.worst.toFixed(0) : '?'} ms, heap ${st.heap != null ? st.heap.toFixed(0) + ' MB' : 'n/a'}, world time ${Lab.E.time.toFixed(0)} s`,
      `- Browser: ${navigator.userAgent}`, '', '## Problems logged', '', '```', issuesText(), '```', '', '## Setup (paste into Test Lab → Load setup)', '', '```json', JSON.stringify(s), '```', ''].join('\n');
    const name = `bug-${s.world}-${stamp()}`;
    download(name + '.md', md, 'text/markdown');
    download(name + '.png', Lab.screenshot());
    copy(md, 'Bug report saved to Downloads and copied');
  };

  // ------------------------------------------------------------------ smoke test
  const ICON = { ok: '✓', warn: '⚠', fail: '✗', run: '…' };
  function renderResultsSkeleton(ws) {
    const scns = Lab.SCENARIOS;
    let h = '<table class="res"><thead><tr><th>World</th>' + scns.map((s) => `<th title="${s.label}">${s.id}</th>`).join('') + '<th>avg ms</th><th>worst ms</th></tr></thead><tbody>';
    for (const w of ws) h += `<tr><td class="w">${META[w] || w}</td>` + scns.map((s) => `<td class="c" id="cell-${w}-${s.id}" data-w="${w}" data-s="${s.id}"></td>`).join('') + `<td id="avg-${w}"></td><td id="worst-${w}"></td></tr>`;
    h += `<tr><td class="w">🌀 World-switch storm</td><td class="c" id="cell-storm" colspan="${scns.length}"></td><td></td><td></td></tr></tbody></table>`;
    $('resTable').innerHTML = h; $('resDetails').innerHTML = '';
    for (const td of $('resTable').querySelectorAll('td.c[data-w]')) td.onclick = () => replay(td.dataset.w, td.dataset.s);
  }
  function setCell(id, c) {
    const td = $(id); if (!td) return;
    td.className = 'c ' + c.status; td.textContent = ICON[c.status];
    if (c.issues || c.notes) td.title = [...(c.issues || []).map((i) => `${i.kind} ${i.where} ${i.msg}`), ...(c.notes || []).map((n) => `${n.kind}: ${n.msg}`)].join('\n') + (c.status !== 'run' ? '\n\nClick to load this case in the stage' : '');
  }
  function replay(w, s) {
    $('results').classList.remove('show');
    Lab.setupScenario(w, s); Lab.ctx.scenario = 'live';
    $('size').value = Lab.size; $('layout').value = Lab.layoutId; markWorld();
    if (!Lab.autoMouse) $('autoMouse').click();
    toast(`Loaded ${w} · ${s} - auto mouse on`);
  }
  function renderDetails(r) {
    const md = Lab.reportMarkdown(r);
    const det = md.split('## Details')[1] || '';
    const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
    $('resDetails').innerHTML = esc(det).replace(/^### (.*)$/gm, '<h3>$1</h3>').replace(/^- (.*)$/gm, '<li>$1</li>').replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>') || '<p>Nothing to report 🎉</p>';
  }
  $('smoke').onclick = async () => {
    if (running) { $('results').classList.add('show'); return; }
    running = true; stopFlag = false;
    for (const k of Object.keys(storms)) $(k).click();
    $('results').classList.add('show'); $('resStatus').textContent = 'running'; $('resStatus').className = 'pill';
    $('smoke').textContent = '… Running'; $('resStop').disabled = false;
    renderResultsSkeleton(worlds);
    try {
      const r = await Lab.runSmoke({
        quick: $('quick').checked, stop: () => stopFlag,
        onProgress: (p) => { $('bar').style.width = (p.done / p.total * 100) + '%'; $('resTitle').textContent = `Smoke test · ${p.world} · ${p.scenario}`; if (p.world !== 'all') setCell(`cell-${p.world}-${p.scenario}`, { status: 'run' }); else setCell('cell-storm', { status: 'run' }); },
        onCell: (w, s, c) => { setCell(`cell-${w}-${s}`, c); if (s === 'normal' && c.avg != null) { $('avg-' + w).textContent = c.avg.toFixed(1); $('worst-' + w).textContent = c.worst.toFixed(0); } }
      });
      lastResults = r;
      setCell('cell-storm', r.global.switchStorm);
      $('bar').style.width = '100%';
      const all = r.worlds.flatMap((w) => Object.values(w.cells)).concat([r.global.switchStorm]);
      const f = all.filter((c) => c.status === 'fail').length, w = all.filter((c) => c.status === 'warn').length;
      $('resTitle').textContent = `Smoke test done in ${(r.ms / 1000).toFixed(0)} s`;
      $('resStatus').textContent = f ? `${f} failing · ${w} warnings` : w ? `${w} warnings` : 'all passed';
      $('resStatus').className = 'pill ' + (f ? 'bad' : w ? 'warn' : 'ok');
      renderDetails(r);
    } catch (e) {
      $('resTitle').textContent = e.message === 'stopped' ? 'Smoke test stopped' : 'Smoke test crashed: ' + e.message;
      $('resStatus').textContent = 'stopped'; $('resStatus').className = 'pill warn';
    } finally {
      running = false; $('smoke').textContent = '▶ Run smoke test'; $('resStop').disabled = true; markWorld(); renderLog();
    }
  };
  $('resStop').onclick = () => { stopFlag = true; };
  $('resClose').onclick = () => $('results').classList.remove('show');
  $('resCopy').onclick = () => lastResults ? copy(Lab.reportMarkdown(lastResults), 'Report copied') : toast('No finished run yet');
  $('resSave').onclick = () => lastResults ? download(`smoke-${stamp()}.md`, Lab.reportMarkdown(lastResults), 'text/markdown') : toast('No finished run yet');
  $('quick').onchange = persist;

  // ------------------------------------------------------------------ keyboard (page + stage)
  function onKey(e) {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox' && e.target.type !== 'range') return;
    if (e.ctrlKey || e.altKey || e.metaKey) { if (e.key === 'F5') { e.preventDefault(); reload(); } return; }
    const i = HOT.indexOf(e.key);
    if (i >= 0 && worlds[i]) { setWorld(worlds[i]); return; }
    if (e.key === '[') stepWorld(-1); else if (e.key === ']') stepWorld(1);
    else if (e.key === ' ') { e.preventDefault(); $('pause').click(); }
    else if (e.key === '.') $('stepBtn').click();
    else if (e.key === 'a' || e.key === 'A') $('autoMouse').click();
    else if (e.key === 'r' || e.key === 'R') $('restart').click();
    else if (e.key === 'F5') { e.preventDefault(); reload(); }
    else if (e.key === 'Escape') $('results').classList.remove('show');
  }
  window.addEventListener('keydown', onKey);
  Lab.on('key', onKey);

  // ------------------------------------------------------------------ boot / reload
  async function reload() {
    const st = Lab.loaded ? setup() : saved;
    const wasPaused = Lab.loaded && Lab.E.paused;
    try {
      await Lab.load($('stage'), { world: st.world || 'aquarium', layout: st.layout || 'blocks', icons: st.icons, settings: st.settings });
    } catch (e) { toast('Stage failed to load: ' + e.message); console.error(e); return; }
    worlds = Lab.modes(); buildWorlds(); markWorld();
    Lab.guard = $('guard').checked; Lab.showIcons($('showIcons').checked);
    if (wasPaused) setPaused(true); else setPaused(false);
    if (Lab.loaded && Lab.icons.length === 0 && !st.icons) Lab.setLayout('blocks');
    persist();
    toast('Renderer loaded from disk');
  }
  (async function boot() {
    if (saved.guard === false) $('guard').checked = false;
    if (saved.showIcons === false) $('showIcons').checked = false;
    if (saved.quick === false) $('quick').checked = false;
    if (saved.settings) { $('fps').value = saved.settings.fps; $('scale').value = saved.settings.scale; $('mouse').checked = saved.settings.mouse; $('humor').checked = saved.settings.humor; $('lang').value = saved.settings.lang || 'en'; $('scaleV').textContent = Math.round(saved.settings.scale * 100) + '%'; }
    Lab.size = saved.size || 'fit'; $('size').value = Lab.size;
    $('layout').value = saved.layout || 'blocks';
    await reload();
    setInterval(persist, 3000);
  })();
})();

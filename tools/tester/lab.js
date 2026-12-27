'use strict';
// Test Lab core. Drives the real wallpaper renderer (src/renderer/index.html?tester) inside an <iframe>:
// fake desktop icons, simulated screen sizes, mouse, settings, an error/NaN trap and an automated smoke test.
// Used by the Test Lab page (ui.js) and by the headless runner (run-smoke.js -> Lab.runSmokeHeadless).
window.Lab = (function () {
  const NAMES = ['Recycle Bin', 'Discord', 'Spotify', 'Brave', 'Blender 5.3', 'Krita', 'OBS Studio', 'Steam', 'Winamp', 'VLC media player', 'Godot', 'Notes.txt',
    'Dwarf Fortress', 'WizTree', 'New folder', 'Photos', 'Budget 2026.xlsx', 'Minecraft', 'Calculator', 'This PC', 'Visual Studio Code', 'Screenshots', 'GIMP', 'Audacity',
    'Thunderbird', 'Firefox', 'Paint.NET', '7-Zip', 'qBittorrent', 'Obsidian'];
  const SIZES = [['fit', 'Fit to window'], ['1920x1080', '1920 × 1080 (Full HD)'], ['1366x768', '1366 × 768 (laptop)'], ['1280x720', '1280 × 720'], ['1536x864', '1536 × 864 (1080p @125%)'],
    ['2560x1440', '2560 × 1440 (QHD)'], ['3440x1440', '3440 × 1440 (ultrawide)'], ['3840x2160', '3840 × 2160 (4K)'], ['1080x1920', '1080 × 1920 (portrait)'],
    ['1024x768', '1024 × 768 (4:3)'], ['800x600', '800 × 600 (tiny)']];
  const IW = 74, IH = 52;

  // ------------------------------------------------------------------ icon layouts (positions in CSS px, like main.js sends them)
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const ic = (i, x, y, name) => ({ name: name || NAMES[i % NAMES.length], x: Math.round(x), y: Math.round(y), w: IW, h: IH });
  function grid(n, W, H, fromRight) { // Windows fills columns top-to-bottom, left-to-right
    const rows = Math.max(1, Math.floor((H - 60) / 100)), out = [];
    for (let i = 0; i < n; i++) { const c = Math.floor(i / rows), r = i % rows; out.push(ic(i, fromRight ? W - 80 - c * 76 : 4 + c * 76, 4 + r * 100)); }
    return out;
  }
  const LAYOUTS = {
    blocks:  { label: 'Blocks + loners (preview default)', make: () => [[40, 30], [40, 130], [115, 30], [115, 130], [190, 30], [190, 130], [700, 90], [775, 90], [700, 190], [775, 190], [850, 190], [420, 430], [330, 560], [880, 520]].map(([x, y], i) => ic(i, x, y)) },
    desktop: { label: 'Windows default (left column)', make: (W, H) => grid(14, W, H) },
    center:  { label: 'Big block in the middle', make: (W, H) => { const s = W / 1920, t = H / 1080; return [[600, 500], [675, 500], [750, 500], [825, 500], [600, 600], [825, 600], [675, 600], [230, 115], [900, 115], [10, 710], [85, 710], [1450, 40], [1450, 140], [1300, 700]].map(([x, y], i) => ic(i, x * s, y * t)); } },
    full:    { label: 'Crowded (fills the screen)', make: (W, H) => grid(Math.min(120, Math.floor((W - 20) / 76) * Math.floor((H - 60) / 100)), W, H) },
    one:     { label: 'Single icon', make: (W, H) => [ic(0, W / 2 - IW / 2, H / 2 - IH / 2)] },
    none:    { label: 'No icons', make: () => [] },
    pair:    { label: 'Two icons, far apart', make: (W, H) => [ic(0, 20, 20), ic(1, W - IW - 20, H - IH - 90)] },
    row:     { label: 'One long row', make: (W, H) => Array.from({ length: Math.min(20, Math.floor(W / 80)) }, (_, i) => ic(i, 20 + i * 76, H * 0.45)) },
    right:   { label: 'Right-hand column', make: (W, H) => grid(10, W, H, true) },
    bottom:  { label: 'Along the taskbar', make: (W, H) => Array.from({ length: 10 }, (_, i) => ic(i, 30 + i * 90, H - IH - 50)) },
    edges:   { label: 'Corners + half off-screen', make: (W, H) => [ic(0, 0, 0), ic(1, W - IW, 0), ic(2, 0, H - IH), ic(3, W - IW, H - IH), ic(4, -30, H / 2), ic(5, W - 40, H / 3), ic(6, W / 2, -20), ic(7, W / 2, H - 20)] },
    stack:   { label: 'Overlapping duplicates', make: (W, H) => Array.from({ length: 6 }, (_, i) => ic(i, W / 2 + i * 3, H / 2 + i * 3, 'New folder')) },
    scatter: { label: 'Random scatter (25)', make: (W, H) => { const r = rng(7); return Array.from({ length: 25 }, (_, i) => ic(i, r() * (W - IW), r() * (H - IH - 40))); } },
    // the real desktop (36 icons on a 2560x1440 monitor, Windows grid 75 x 99 px). Smaller screens: positions are scaled,
    // then snapped back onto the icon grid (no overlapping icons, like Windows does when the resolution drops).
    mine:    { label: 'Clustered groups (real desktop)', make: (W, H) => {
      const REAL = [[0,5], [225,599], [300,995], [300,1094], [375,995], [375,1094], [450,995], [450,1094], [525,995], [525,1094], [600,995], [600,1094], [975,698], [975,797], [1050,698], [1050,797], [1125,698], [1125,797], [1200,698], [1200,797], [1275,698], [1275,797], [1725,599], [1725,698], [1725,797], [1800,599], [1800,698], [1800,797], [1875,599], [1875,698], [1875,797], [1950,599], [1950,698], [1950,797], [2175,203], [2250,104], [2250,203], [2250,302]];
      const s = Math.min(1, W / 2560, H / 1440), cols = Math.floor((W - 4) / 75), rows = Math.floor((H - 48 - 60) / 99) + 1, used = new Set(), out = [];
      REAL.forEach(([x, y], i) => {
        let c = Math.min(cols - 1, Math.round(x * s / 75)), r = Math.min(rows - 1, Math.round(y * s / 99));
        for (let d = 0; used.has(c + ',' + r) && d < 40; d++) { const opts = [[c + 1, r], [c, r + 1], [c - 1, r], [c, r - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < cols && b < rows && !used.has(a + ',' + b)); if (opts.length) { [c, r] = opts[0]; break; } c = Math.min(cols - 1, c + 1); }
        used.add(c + ',' + r); out.push(ic(i, c * 75, r * 99 + (y % 99)));
      });
      return out; } },
    // a crowded desktop (50 icons: five groups round the edges of a 2560x1440 screen), positions snapped to the grid
    ring: { label: 'Groups round the edges (50 icons)', make: (W, H) => {
      const row = (y, xs) => xs.map((x) => [x, y]), g5 = [121, 181, 241, 301, 361], right = [1734, 1794, 1854], br = [1435, 1495, 1555];
      const P = [...row(410, g5), ...row(490, g5), ...row(570, [61, ...g5]), ...row(650, g5), ...row(883, [299, 359, 419, 479, 539, 599]), ...row(962, [299, 359, 419, 479, 539]), [61, 1043], [1495, 95], [1555, 95], ...row(410, right), ...row(490, right), ...row(568, right), ...row(885, br), ...row(962, br)];
      const s = Math.min(W / 2560, H / 1440); return P.map(([x, y], i) => ic(i, (x * 1.28 - 37) * (W >= 2560 ? 1 : s), (y * 1.28 - 18) * (H >= 1440 ? 1 : s)));
    } },
    // the owner's desktop as read on 2026-12-08 (2560x1440 primary), scaled to the test size
    desk2: { label: 'Real desktop, Dec 2026', make: (W, H) => { const s = Math.min(W / 2560, H / 1440); return [[975,896],[525,797],[525,896],[525,995],[525,1094],[900,896],[600,797],[600,995],[600,1094],[825,896],[675,797],[675,896],[675,995],[675,1094],[750,1094],[750,797],[750,896],[750,995],[825,995],[2325,995],[525,1193],[2250,995],[1800,1193],[2175,995],[2100,995],[1875,1094],[1725,1094],[1500,1193],[1800,995],[1800,1094],[825,1193],[2325,698],[900,995],[2400,698],[975,1094],[2475,698],[825,1094],[2175,500],[1275,698],[2250,500],[1350,698],[2325,500],[1275,896],[2400,500],[1350,797],[2475,500],[2475,599],[2475,1292],[1275,797]].map(([x, y], i) => ic(i, x * s, y * s)); } },
    // store screenshots: ten small groups (1-4 icons) spread over the screen so every world shows lots of its units
    showcase: { label: 'Showcase (many small groups)', make: (W, H) => { const s = W / 1920, t = H / 1080;
      const G = [[1, 1], [2, 1], [1, 2], [5, 0], [6, 0], [4, 4], [5, 4], [4, 5], [5, 5], [9, 2], [10, 2], [11, 2], [10, 3], [14, 1], [17, 3], [18, 3], [17, 4], [22, 1], [23, 1], [12, 6], [13, 6], [20, 6], [21, 6], [21, 7], [8, 7]];
      return G.map(([c, r], i) => ic(i, (4 + c * 76) * s, (4 + r * 100) * t)); } },
    // world thumbnails (tools/make-thumbs.js): a few groups, with room to see the world between them
    thumb:   { label: 'Thumbnail', make: (W, H) => { const s = W / 1280, t = H / 720; return [[96, 84], [172, 84], [96, 184], [172, 184], [812, 150], [888, 150], [964, 150], [812, 250], [888, 250], [964, 250], [520, 470], [1080, 520]].map(([x, y], i) => ic(i, x * s, y * t)); } },
    thumb2:  { label: 'Thumbnail, big group in the middle', make: (W, H) => { const s = W / 1280, t = H / 720; return [[508, 200], [584, 200], [660, 200], [508, 300], [584, 300], [660, 300], [130, 120], [206, 120], [1030, 96], [1030, 196], [214, 470], [1000, 490]].map(([x, y], i) => ic(i, x * s, y * t)); } },
    longnames: { label: 'Very long / odd names', make: () => ['A'.repeat(120), '', '🙂🙂🙂 emoji name', 'name with <b>html</b> & "quotes"', 'x'].map((n, i) => ic(i, 300 + i * 90, 300, n)) }
  };

  // ------------------------------------------------------------------ state
  const L = {
    NAMES, SIZES, LAYOUTS, frame: null, W: null, E: null, U: null, loaded: false,
    icons: [], layoutId: 'blocks', size: 'fit', ctx: { world: '', scenario: 'live' },
    issues: new Map(),            // key -> { kind, msg, where, stack, count, worlds:Set, first, last }
    guard: false,                 // NaN/Infinity trap on canvas calls
    canvasMade: 0,                // canvases created in the stage since load
    cellIssues: null,             // smoke test: issues for the current cell
    manual: false,                // smoke test owns the frame loop
    listeners: {}
  };
  const emit = (ev, d) => (L.listeners[ev] || []).forEach((f) => { try { f(d); } catch (e) { console.error(e); } });
  L.on = (ev, f) => { (L.listeners[ev] = L.listeners[ev] || []).push(f); };

  // ------------------------------------------------------------------ issue trap
  const LOC = /\/((?:modes\/)?[\w-]+\.js):(\d+):(\d+)/;
  function whereOf(stack) {
    const lines = String(stack || '').split('\n');
    let fallback = '';
    for (const ln of lines) {
      if (/\/tester\//.test(ln)) continue;
      const m = ln.match(LOC); if (!m) continue;
      if (m[1].startsWith('modes/')) return m[1] + ':' + m[2];
      if (!fallback) fallback = m[1] + ':' + m[2];
    }
    return fallback;
  }
  function record(kind, msg, stack) {
    msg = String(msg).slice(0, 400);
    const where = whereOf(stack);
    const key = kind + '|' + msg + '|' + where;
    let it = L.issues.get(key);
    const now = Date.now();
    if (!it) { it = { key, kind, msg, where, stack: String(stack || '').split('\n').filter((l) => !/\/tester\//.test(l)).slice(0, 8).join('\n'), count: 0, worlds: new Set(), scenarios: new Set(), first: now, last: now }; L.issues.set(key, it); }
    it.count++; it.last = now; if (L.ctx.world) it.worlds.add(L.ctx.world); it.scenarios.add(L.ctx.scenario);
    if (L.cellIssues) { const c = L.cellIssues.get(key); if (c) c.count++; else L.cellIssues.set(key, { kind, msg, where, count: 1 }); }
    if (it.count === 1 || it.count % 50 === 0) emit('issue', it);
  }
  L.record = record;
  L.clearIssues = () => { L.issues.clear(); emit('issue', null); };

  const fmt = (v) => (typeof v === 'number' ? (Number.isNaN(v) ? 'NaN' : String(+v.toFixed(2))) : v && v.tagName ? '<' + v.tagName.toLowerCase() + '>' : typeof v === 'string' ? JSON.stringify(v.slice(0, 20)) : typeof v);
  function instrument(W) {
    const P = W.CanvasRenderingContext2D.prototype;
    const fns = ['arc', 'arcTo', 'ellipse', 'moveTo', 'lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect', 'roundRect', 'fillRect', 'strokeRect', 'clearRect', 'drawImage',
      'translate', 'scale', 'rotate', 'setTransform', 'transform', 'fillText', 'strokeText', 'createLinearGradient', 'createRadialGradient', 'createConicGradient'];
    for (const name of fns) {
      const orig = P[name]; if (typeof orig !== 'function') continue;
      P[name] = function () {
        if (L.guard) for (let i = 0; i < arguments.length; i++) { const v = arguments[i]; if (typeof v === 'number' && v - v !== 0) { record('nan', `${name}(${Array.from(arguments).map(fmt).join(', ')}) got a NaN/Infinity argument (shape silently not drawn)`, new Error().stack); break; } }
        return orig.apply(this, arguments);
      };
    }
    for (const prop of ['globalAlpha', 'lineWidth', 'shadowBlur', 'lineDashOffset', 'miterLimit']) {
      const d = Object.getOwnPropertyDescriptor(P, prop); if (!d || !d.set) continue;
      Object.defineProperty(P, prop, { configurable: true, enumerable: d.enumerable, get: d.get, set(v) { if (L.guard && typeof v === 'number' && v - v !== 0) record('nan', `${prop} = ${fmt(v)} (ignored by canvas)`, new Error().stack); d.set.call(this, v); } });
    }
    const G = W.CanvasGradient.prototype, acs = G.addColorStop;
    G.addColorStop = function (o, c) { if (L.guard && (typeof o !== 'number' || o - o !== 0)) record('nan', `addColorStop(${fmt(o)}, ${fmt(c)})`, new Error().stack); return acs.call(this, o, c); };
    const oe = W.console.error.bind(W.console);
    W.console.error = function (...a) { const e = a.find((x) => x && x.stack); record('error', e ? (e.message || String(e)) : a.map(String).join(' '), e ? e.stack : new Error().stack); oe(...a); };
    W.addEventListener('error', (e) => record('error', e.message || 'error', (e.error && e.error.stack) || `at ${e.filename}:${e.lineno}:${e.colno}`));
    W.addEventListener('unhandledrejection', (e) => record('error', 'Unhandled promise rejection: ' + (e.reason && e.reason.message || e.reason), e.reason && e.reason.stack));
    // the GPU dropped the wallpaper canvas (shows as a black / frozen wallpaper in the real app)
    const cv = W.document.getElementById('c');
    if (cv) { cv.addEventListener('contextlost', () => record('error', 'canvas context LOST (GPU reset or out of memory): the wallpaper goes black', new Error().stack)); cv.addEventListener('contextrestored', () => record('error', 'canvas context restored (cached sprites are gone until the world rebuilds them)', new Error().stack)); }
    const ce = W.document.createElement;
    W.document.createElement = function (tag, o) { if (typeof tag === 'string' && tag.toLowerCase() === 'canvas') L.canvasMade++; return ce.call(this, tag, o); };
  }

  // ------------------------------------------------------------------ stage
  // load(container) -> Promise. Creates (or reloads) the iframe that runs the real renderer.
  L.load = function (container, opts = {}) {
    return new Promise((resolve, reject) => {
      if (L.frame) L.frame.remove();
      const f = document.createElement('iframe');
      f.className = 'stage-frame'; f.setAttribute('scrolling', 'no');
      f.style.cssText = 'border:0;position:absolute;left:0;top:0;transform-origin:0 0;background:#000;display:block';
      L.frame = f; L.loaded = false; L.canvasMade = 0;
      L.container = container;
      applySize();
      f.onload = () => {
        try {
          const W = f.contentWindow;
          if (!W.E || !W.Modes) throw new Error('renderer did not load (no E / Modes) - check the stage for script errors');
          L.W = W; L.E = W.E; L.U = W.U; L.loaded = true;
          instrument(W);
          W.E.insetOverride = { top: 0, bottom: L.taskbar };
          L.E.applySettings(Object.assign({ fps: 60, scale: 0.75, mouse: true, humor: true }, opts.settings || {}, { mode: opts.world || 'aquarium' }));
          L.ctx.world = L.E.modeId;
          wireInput(W);
          L.setLayout(opts.layout || L.layoutId, opts.icons);
          emit('loaded');
          resolve();
        } catch (e) { reject(e); }
      };
      f.onerror = reject;
      f.src = '/index.html?tester=1&t=' + Date.now();
      container.appendChild(f);
    });
  };
  L.modes = () => (L.W ? Object.keys(L.W.Modes) : []);

  function parseSize(s) { const m = /^(\d+)x(\d+)$/.exec(s); return m ? [+m[1], +m[2]] : null; }
  function applySize() {
    const f = L.frame, c = L.container; if (!f || !c) return;
    const cw = c.clientWidth || 1280, ch = c.clientHeight || 720;
    let wh = parseSize(L.size); if (!wh) wh = [cw, ch];
    const k = Math.min(1, cw / wh[0], ch / wh[1]);
    f.style.width = wh[0] + 'px'; f.style.height = wh[1] + 'px';
    f.style.transform = `translate(${Math.max(0, (cw - wh[0] * k) / 2)}px, ${Math.max(0, (ch - wh[1] * k) / 2)}px) scale(${k})`;
    L.viewScale = k;
    if (L.loaded) { L.E.resize(); L.W.dispatchEvent(new L.W.Event('resize')); }
  }
  L.setSize = (s) => { L.size = s; applySize(); emit('size', s); };
  // simulated Windows taskbar (px, bottom edge). Real monitors report it through the main process; the Lab fakes it.
  L.taskbar = 48;
  L.setTaskbar = (px) => { L.taskbar = px; if (L.loaded) { L.E.insetOverride = { top: 0, bottom: px }; L.E.resize(); } };
  L.refit = applySize;
  L.stageSize = () => (L.E ? [L.E.w, L.E.fullH || L.E.h] : [0, 0]);

  // ------------------------------------------------------------------ icons
  L.sync = function () { if (!L.loaded) return; L.E.setIcons(L.icons.map((i) => ({ ...i }))); emit('icons', L.icons); };
  L.setLayout = function (id, explicit) {
    L.layoutId = id;
    const [w, h] = L.loaded ? L.stageSize() : [1920, 1080];
    L.icons = explicit ? explicit.map((i) => ({ ...i })) : (LAYOUTS[id] || LAYOUTS.blocks).make(w, h);
    L.sync();
  };
  L.addIcon = function (x, y) {
    const [w, h] = L.stageSize();
    const used = new Set(L.icons.map((i) => i.name));
    const name = NAMES.find((n) => !used.has(n)) || 'Shortcut ' + (L.icons.length + 1);
    L.icons.push(ic(0, x == null ? Math.random() * (w - IW) : x - IW / 2, y == null ? Math.random() * (h - IH - 60) : y - IH / 2, name));
    L.sync();
  };
  L.removeIcon = function (i) { if (i == null) i = L.icons.length - 1; if (i >= 0) { L.icons.splice(i, 1); L.sync(); } };
  L.shuffle = function () { const [w, h] = L.stageSize(); for (const i of L.icons) { i.x = Math.round(Math.random() * (w - IW)); i.y = Math.round(Math.random() * (h - IH - 60)); } L.sync(); };

  // ------------------------------------------------------------------ input inside the stage
  L.autoMouse = false;
  function wireInput(W) {
    const doc = W.document;
    const layer = doc.createElement('div');
    layer.id = 'lab-icons';
    layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5';
    doc.body.appendChild(layer);
    L.layer = layer;
    const style = doc.createElement('style');
    style.textContent = `.lab-ic{position:absolute;width:${IW}px;height:${IH}px;pointer-events:auto;cursor:grab;font:11px "Segoe UI",sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 2px #000;text-align:center;border:1px dashed rgba(255,255,255,.45);border-radius:6px;overflow:hidden;background:rgba(255,255,255,.07);box-sizing:border-box;padding-top:34px;line-height:1.1;word-break:break-all}
      .lab-ic::before{content:"";position:absolute;left:25px;top:6px;width:24px;height:24px;border-radius:5px;background:rgba(255,255,255,.35)}
      .lab-ic.drag{cursor:grabbing;border-color:#ffe14d}
      body.lab-hide .lab-ic{border-color:transparent;background:transparent;color:transparent;text-shadow:none}
      body.lab-hide .lab-ic::before{background:transparent}`;
    doc.head.appendChild(style);
    let drag = null;
    const input = (e, extra) => { if (!L.autoMouse && !L.manual) L.E.setInput(Object.assign({ x: e.clientX, y: e.clientY, inside: true, down: (e.buttons & 1) === 1, click: false }, extra)); };
    W.addEventListener('mousemove', (e) => {
      if (drag) { const i = L.icons[drag.i]; if (i) { i.x = Math.round(e.clientX - drag.dx); i.y = Math.round(e.clientY - drag.dy); drag.el.style.left = i.x + 'px'; drag.el.style.top = i.y + 'px'; L.sync(); } return; }
      input(e);
    });
    W.addEventListener('mousedown', (e) => {
      if (e.button !== 0 || e.target.closest('.lab-ic')) return;
      if (e.shiftKey) { L.addIcon(e.clientX, e.clientY); return; }
      if (L.manual) return;
      try { input(e, { down: true, click: true }); } catch (err) { record('error', 'click() threw: ' + err.message, err.stack); }
    });
    W.addEventListener('mouseup', (e) => { if (drag) { drag.el.classList.remove('drag'); drag = null; } input(e, { down: false }); });
    doc.addEventListener('mouseleave', () => { if (!L.autoMouse && !L.manual) L.E.setInput({ x: 0, y: 0, inside: false }); });
    W.addEventListener('contextmenu', (e) => e.preventDefault());
    W.addEventListener('keydown', (e) => emit('key', e));
    L.renderOverlay = function () {
      layer.textContent = '';
      L.icons.forEach((it, idx) => {
        const d = doc.createElement('div');
        d.className = 'lab-ic'; d.textContent = it.name; d.title = `${it.name}\n(${it.x}, ${it.y})  drag to move, right-click to delete`;
        d.style.left = it.x + 'px'; d.style.top = it.y + 'px';
        d.onmousedown = (e) => { if (e.button !== 0) return; e.stopPropagation(); drag = { i: idx, dx: e.clientX - it.x, dy: e.clientY - it.y, el: d }; d.classList.add('drag'); };
        d.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); L.removeIcon(idx); };
        layer.appendChild(d);
      });
    };
    L.on('icons', () => { if (!drag && L.renderOverlay && L.layer && L.layer.ownerDocument === doc) L.renderOverlay(); });
    L.renderOverlay();
  }
  L.showIcons = (on) => { if (L.loaded) L.W.document.body.classList.toggle('lab-hide', !on); };

  // ------------------------------------------------------------------ live controls
  L.setWorld = function (id) { if (!L.loaded || !L.W.Modes[id]) return; L.ctx.world = id; try { L.E.setMode(id); } catch (e) { record('error', `Modes.${id}() threw while starting: ${e.message}`, e.stack); } emit('world', id); };
  L.freshWorld = function (id) { // restart a world from scratch (no crossfade)
    const E = L.E;
    if (E.mode && E.mode.dispose) E.mode.dispose();
    E.mode = null; E.modeId = null; E.transition = 0; L.U.releaseOwned();
    L.ctx.world = id;
    try { E.setMode(id); } catch (e) { record('error', `Modes.${id}() threw while starting: ${e.message}`, e.stack); }
    emit('world', id);
  };
  L.settings = (s) => { if (L.loaded) { L.E.applySettings(Object.assign({}, s, { mode: L.E.modeId || s.mode })); emit('settings', L.E.settings); } };
  L.pause = (p) => { if (!L.loaded) return; L.E.paused = p; if (!p) L.E.wake(); };
  L.click = (x, y) => { if (!L.loaded) return; const [w, h] = L.stageSize(); x = x == null ? w / 2 : x; y = y == null ? h / 2 : y; try { L.E.setInput({ x, y, inside: true, down: true, click: true }); L.E.setInput({ x, y, inside: true, down: false, click: false }); } catch (e) { record('error', 'click() threw: ' + e.message, e.stack); } };
  L.mouseLeave = () => L.loaded && L.E.setInput({ x: 0, y: 0, inside: false });
  // fast-forward: run `seconds` of simulated time right now (catches slow-building bugs without waiting)
  L.warp = async function (seconds, dt = 1 / 30) {
    const n = Math.round(seconds / dt);
    for (let i = 0; i < n; i++) { L.E.frame(dt); if (i % 30 === 29) await tick(); }
  };
  L.screenshot = () => L.loaded ? L.E.canvas.toDataURL('image/png') : '';

  // auto mouse: wanders the cursor along a curve, clicking now and then
  let autoT = 0, autoRaf = 0;
  L.setAutoMouse = function (on) {
    L.autoMouse = on; cancelAnimationFrame(autoRaf);
    if (!on) return;
    let last = performance.now();
    const go = (now) => {
      if (!L.autoMouse) return;
      autoRaf = requestAnimationFrame(go);
      if (!L.loaded || L.manual) return;
      const dt = Math.min(0.1, (now - last) / 1000); last = now; autoT += dt;
      const [w, h] = L.stageSize(), p = mousePath(autoT, w, h);
      L.E.setInput({ x: p.x, y: p.y, inside: true, down: false, click: false });
      if (Math.random() < dt * 0.4) L.click(p.x, p.y);
    };
    autoRaf = requestAnimationFrame(go);
  };
  function mousePath(t, w, h) { return { x: w / 2 + Math.cos(t * 0.9) * w * 0.42 + Math.sin(t * 3.1) * 40, y: h / 2 + Math.sin(t * 1.3) * h * 0.4 + Math.cos(t * 2.3) * 30 }; }

  // stats sampled by the UI
  let lastStat = performance.now(), lastMade = 0;
  L.stats = function () {
    if (!L.loaded) return null;
    const p = L.E.perf, now = performance.now(), s = Math.max(0.001, (now - lastStat) / 1000);
    const out = { fps: p.frames / s, avg: p.frames ? p.draw / p.frames : 0, worst: p.worst, icons: L.E.icons.length, bubbles: L.E.bubbles.length,
      canvasPerSec: (L.canvasMade - lastMade) / s, size: L.E.w + '×' + L.E.h, backing: L.E.canvas.width + '×' + L.E.canvas.height,
      heap: L.W.performance.memory ? L.W.performance.memory.usedJSHeapSize / 1048576 : null, world: L.E.modeId, paused: L.E.paused, time: L.E.time };
    p.frames = 0; p.draw = 0; p.worst = 0; p.raf = 0; lastStat = now; lastMade = L.canvasMade;
    return out;
  };

  // ------------------------------------------------------------------ image checks
  const probe = document.createElement('canvas'); probe.width = 64; probe.height = 36;
  const pg = probe.getContext('2d', { willReadFrequently: true });
  function sample() { pg.drawImage(L.E.canvas, 0, 0, 64, 36); return pg.getImageData(0, 0, 64, 36).data; }
  function spread(d) { let mn = [255, 255, 255], mx = [0, 0, 0]; for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) { if (d[i + c] < mn[c]) mn[c] = d[i + c]; if (d[i + c] > mx[c]) mx[c] = d[i + c]; } return Math.max(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]); }
  function diff(a, b) { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4); }

  // ------------------------------------------------------------------ smoke test
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const SCENARIOS = [
    { id: 'normal', label: 'Normal desktop', size: '1920x1080', layout: 'blocks', frames: 240, perf: true, leave: [150, 180] },
    { id: 'empty', label: 'No icons', size: '1920x1080', layout: 'none', frames: 120 },
    { id: 'single', label: 'One icon', size: '1920x1080', layout: 'one', frames: 120 },
    { id: 'crowded', label: 'Crowded desktop', size: '1920x1080', layout: 'full', frames: 150 },
    { id: 'edges', label: 'Edges / off-screen', size: '1920x1080', layout: 'edges', frames: 150, corners: true },
    { id: 'churn', label: 'Icons added/moved/removed', size: '1920x1080', layout: 'blocks', frames: 300, churn: true },
    { id: 'resize', label: 'Screen size changes', size: '1366x768', layout: 'center', frames: 300, sizes: ['1366x768', '1080x1920', '3440x1440', '800x600', '1920x1080', '3840x2160'] },
    { id: 'settings', label: 'Settings changes', size: '1920x1080', layout: 'desktop', frames: 200, settings: [{ scale: 0.4 }, { scale: 1 }, { humor: false }, { mouse: false }, { humor: true, mouse: true, scale: 0.75, lang: 'ja' }, { lang: 'ru' }, { lang: 'en' }] },
    { id: 'lag', label: 'Lag spikes / tiny frames', size: '1920x1080', layout: 'blocks', frames: 160, lag: true },
    { id: 'events', label: 'Big events', size: '1920x1080', layout: 'blocks', frames: 1500, events: true },
    { id: 'long', label: 'Long run (leaks, slowdown)', size: '1920x1080', layout: 'blocks', frames: 1800, quickFrames: 450, long: true, noGuard: true }
  ];
  L.SCENARIOS = SCENARIOS;
  const EVENTS = { ants: ['anteater'], autumn: ['storm'], cats: ['dog', 'mouse'], dwarf: ['troll'], graveyard: ['horseman'], pond: ['heron', 'night'], sky: ['serpent'], space: ['jelly'], zen: ['dragon'], terrarium: ['cat', 'night'], winter: ['yeti'], lava: ['erupt', 'golem', 'serpent'], mushroom: ['leshen'], dark: ['storm'], castle: ['dragon', 'duel', 'fireworks'], neon: ['hack', 'goodhack'], library: ['tome', 'ink'], oasis: ['skiffs', 'storm'], city: ['festival', 'fire'] };

  // set the stage up for one scenario of one world (also used to replay a failed cell interactively)
  L.setupScenario = function (world, scnId) {
    const s = SCENARIOS.find((x) => x.id === scnId) || SCENARIOS[0];
    L.ctx = { world, scenario: s.id };
    L.setSize(s.size);
    L.E.applySettings({ fps: 60, scale: 0.75, mouse: true, humor: true, mode: L.E.modeId || world });
    L.E.resetIcons();
    L.freshWorld(world);
    L.setLayout(s.layout);
    return s;
  };

  async function runCell(world, s, opts) {
    L.cellIssues = new Map();
    L.guard = !s.noGuard;
    const res = { status: 'ok', notes: [], issues: [], avg: 0, worst: 0 };
    const dt = 1 / 30, frames = opts.quick && s.quickFrames ? s.quickFrames : s.frames;
    const times = [];
    let madeAtSteady = 0;
    L.setupScenario(world, s.id);
    let [w, h] = L.stageSize();
    let firstImg = null, snapA = null, snapB = null;
    for (let f = 0; f < frames; f++) {
      let fdt = dt;
      if (s.lag) fdt = f < 40 ? 0.1 : f < 80 ? 0.0005 : f < 100 ? (f % 2 ? 0.1 : 0.001) : dt;
      if (s.sizes && f % 50 === 0) { L.setSize(s.sizes[(f / 50) % s.sizes.length]); [w, h] = L.stageSize(); }
      if (s.settings && f % 40 === 0) L.E.applySettings(Object.assign({}, s.settings[(f / 40) % s.settings.length], { mode: world }));
      if (s.churn && f > 30 && f % 12 === 0) {
        const r = Math.random();
        if (r < 0.3) L.addIcon(); else if (r < 0.5 && L.icons.length) L.removeIcon((Math.random() * L.icons.length) | 0);
        else if (L.icons.length) { const i = L.icons[(Math.random() * L.icons.length) | 0]; i.x += (Math.random() - 0.5) * 400; i.y += (Math.random() - 0.5) * 300; L.sync(); }
        if (f % 96 === 0) L.setLayout(['scatter', 'center', 'row', 'stack', 'blocks'][(f / 96) % 5]);
      }
      // mouse
      const p = mousePath(f * dt, w, h);
      const out = s.leave && f >= s.leave[0] && f < s.leave[1];
      let click = f % 45 === 20;
      let cx = p.x, cy = p.y;
      if (s.corners && f % 30 === 5) { const k = (f / 30) % 4; cx = k & 1 ? w - 1 : 0; cy = k & 2 ? h - 1 : 0; click = true; }
      try {
        if (out) L.E.setInput({ x: 0, y: 0, inside: false });
        else L.E.setInput({ x: cx, y: cy, inside: true, down: click, click });
      } catch (e) { record('error', 'click() threw: ' + e.message, e.stack); }
      if (s.events && (f === 60 || f === 750)) L.E.bigEvent();
      if (s.events && f === 400) { const d = L.E.mode.dbg && L.E.mode.dbg(); if (d && d.summon) for (const k of EVENTS[world] || []) d.summon(k); } // every event of this world at once
      const ms = L.E.frame(fdt);
      times.push(ms);
      if (s.long && f === 120) madeAtSteady = L.canvasMade;
      if (f === Math.min(60, frames - 31)) firstImg = sample();
      if (f === frames - 31) snapA = sample();
      if (f === frames - 16) snapB = sample();
      if (f % 6 === 5) await tick();
    }
    const last = sample();
    // ---- verdicts
    const warm = times.slice(Math.min(60, times.length >> 1));
    res.avg = warm.reduce((a, b) => a + b, 0) / Math.max(1, warm.length);
    res.worst = Math.max(0, ...warm);
    if (spread(last) < 6 && (!snapB || spread(snapB) < 6)) res.notes.push // two flat samples 15 frames apart (one alone may be a lightning flash)({ kind: 'blank', msg: 'screen is one flat colour at the end (nothing drawn?)' });
    if (snapA && diff(snapA, last) < 0.05 && firstImg && diff(firstImg, last) < 0.05) res.notes.push({ kind: 'frozen', msg: 'picture did not change over the run (frozen animation?)' });
    if (s.perf) {
      if (res.avg > 12) res.notes.push({ kind: 'slow', msg: `avg frame ${res.avg.toFixed(1)} ms at 1920×1080 (budget at 60 fps is 16.7 ms incl. compositing)` });
      if (res.worst > 80) res.notes.push({ kind: 'hitch', msg: `worst frame ${res.worst.toFixed(0)} ms (visible stutter)` });
    }
    if (s.long) {
      const a = times.slice(90, 240), b = times.slice(-150), avg = (x) => x.reduce((p, q) => p + q, 0) / Math.max(1, x.length);
      const ea = avg(a), eb = avg(b);
      res.early = ea; res.late = eb;
      if (eb > ea * 1.8 && eb > 3) res.notes.push({ kind: 'slowdown', msg: `frames got slower over time: ${ea.toFixed(1)} ms -> ${eb.toFixed(1)} ms (something accumulates?)` });
      const made = L.canvasMade - madeAtSteady;
      if (made > 20) res.notes.push({ kind: 'canvas-churn', msg: `created ${made} new canvases while nothing changed (GPU memory churn)` });
    }
    for (const it of L.cellIssues.values()) res.issues.push(it);
    if (res.issues.some((i) => i.kind === 'error')) res.status = 'fail';
    else if (res.issues.length || res.notes.length) res.status = 'warn';
    L.cellIssues = null; L.guard = false;
    return res;
  }

  async function runSwitchStorm(worlds) {
    L.cellIssues = new Map(); L.guard = true;
    L.ctx = { world: '', scenario: 'switch-storm' };
    L.setSize('1920x1080'); L.E.resetIcons(); L.setLayout('blocks');
    for (let round = 0; round < 2; round++) for (const id of worlds) {
      L.ctx.world = id; L.setWorld(id);
      for (let f = 0; f < 4; f++) { L.E.frame(1 / 30); }
      await tick();
    }
    L.ctx.world = worlds[0]; L.setWorld(worlds[0]); for (let f = 0; f < 40; f++) L.E.frame(1 / 30);
    const issues = [...L.cellIssues.values()];
    L.cellIssues = null; L.guard = false;
    return { status: issues.some((i) => i.kind === 'error') ? 'fail' : issues.length ? 'warn' : 'ok', issues, notes: [] };
  }

  // runSmoke({ quick, worlds, scenarios, onProgress }) -> results
  L.runSmoke = async function (opts = {}) {
    if (!L.loaded) throw new Error('stage not loaded');
    const worlds = opts.worlds && opts.worlds.length ? opts.worlds : L.modes();
    const scns = SCENARIOS.filter((s) => !opts.scenarios || opts.scenarios.includes(s.id));
    const prev = { size: L.size, layout: L.layoutId, icons: L.icons.map((i) => ({ ...i })), world: L.E.modeId, settings: { ...L.E.settings }, paused: L.E.paused, auto: L.autoMouse };
    L.manual = true; L.setAutoMouse(false); L.E.paused = true;
    const t0 = performance.now();
    const results = { startedAt: new Date().toISOString(), quick: !!opts.quick, ua: navigator.userAgent, scenarios: scns.map((s) => ({ id: s.id, label: s.label })), worlds: [], global: {} };
    const total = worlds.length * scns.length + 1; let done = 0;
    try {
      for (const id of worlds) {
        const row = { id, cells: {} };
        results.worlds.push(row);
        for (const s of scns) {
          if (opts.stop && opts.stop()) throw new Error('stopped');
          if (opts.onProgress) opts.onProgress({ world: id, scenario: s.id, done, total });
          try { row.cells[s.id] = await runCell(id, s, opts); }
          catch (e) { row.cells[s.id] = { status: 'fail', notes: [], issues: [{ kind: 'error', msg: 'tester crashed in this cell: ' + e.message, where: whereOf(e.stack), count: 1 }] }; record('error', 'tester crashed: ' + e.message, e.stack); }
          done++;
          if (opts.onCell) opts.onCell(id, s.id, row.cells[s.id]);
        }
      }
      if (opts.onProgress) opts.onProgress({ world: 'all', scenario: 'switch-storm', done, total });
      results.global.switchStorm = await runSwitchStorm(worlds);
    } finally {
      results.ms = performance.now() - t0;
      L.manual = false; L.guard = false; L.cellIssues = null; L.ctx = { world: prev.world, scenario: 'live' };
      L.setSize(prev.size);
      L.E.applySettings(Object.assign(prev.settings, { mode: prev.world }));
      L.E.resetIcons(); L.freshWorld(prev.world); L.icons = prev.icons; L.layoutId = prev.layout; L.sync();
      L.E.paused = prev.paused; if (!prev.paused) L.E.wake();
      if (prev.auto) L.setAutoMouse(true);
    }
    return results;
  };

  // plain-text / markdown report
  L.reportMarkdown = function (r) {
    const ic = { ok: '✅', warn: '⚠️', fail: '❌' };
    const lines = [`# Sablja Alive Wallpaper - smoke test`, '', `${r.startedAt} · ${r.quick ? 'quick' : 'full'} run · ${(r.ms / 1000).toFixed(0)} s`, ''];
    let fails = 0, warns = 0;
    lines.push('| World | ' + r.scenarios.map((s) => s.id).join(' | ') + ' | avg ms | worst ms |');
    lines.push('|---|' + r.scenarios.map(() => ':-:').join('|') + '|--:|--:|');
    for (const row of r.worlds) {
      const n = row.cells.normal || {};
      lines.push(`| ${row.id} | ` + r.scenarios.map((s) => { const c = row.cells[s.id]; if (!c) return ''; if (c.status === 'fail') fails++; if (c.status === 'warn') warns++; return ic[c.status]; }).join(' | ') + ` | ${n.avg != null ? n.avg.toFixed(1) : ''} | ${n.worst != null ? n.worst.toFixed(0) : ''} |`);
    }
    const g = r.global.switchStorm;
    if (g) { lines.push('', `World-switch storm: ${ic[g.status]}`); if (g.status === 'fail') fails++; if (g.status === 'warn') warns++; }
    lines.push('', `**${fails} failing, ${warns} with warnings.**`, '', '## Details', '');
    for (const row of r.worlds) for (const s of r.scenarios) {
      const c = row.cells[s.id]; if (!c || c.status === 'ok') continue;
      lines.push(`### ${ic[c.status]} ${row.id} · ${s.label}`);
      for (const i of c.issues) lines.push(`- **${i.kind}** ×${i.count} ${i.where ? '`' + i.where + '` ' : ''}${i.msg}`);
      for (const n of c.notes) lines.push(`- **${n.kind}** ${n.msg}`);
      lines.push('');
    }
    if (g && g.status !== 'ok') { lines.push('### World-switch storm'); for (const i of g.issues) lines.push(`- **${i.kind}** ×${i.count} ${i.where ? '`' + i.where + '` ' : ''}${i.msg}`); }
    return lines.join('\n');
  };

  // the current frame with the desktop drawn on top: icons (+ labels) and the taskbar, as a canvas
  const EMO = { 'obsidian': '💎', 'recycle': '🗑️', 'this pc': '💻', 'folder': '📁', 'blender': '🧊', 'krita': '🎨', 'gimp': '🖌️', 'obs': '🎥', 'vlc': '🎬', 'calculator': '🧮', 'notes': '📝', 'photos': '🖼️', 'screenshots': '📷', 'minecraft': '⛏️', 'winamp': '🎧', 'thunderbird': '📧', 'brave': '🦁', 'firefox': '🦊', 'qbittorrent': '📥', '7-zip': '🗜️', 'godot': '🤖', 'audacity': '🎙️', 'paint': '🖍️', 'budget': '📊', 'dwarf': '⚒️', 'wiztree': '🌳', 'visual': '🧩', 'steam': '🎮', 'discord': '💬', 'spotify': '🎵' };
  const emo = (n) => { n = String(n).toLowerCase(); for (const k in EMO) if (n.includes(k)) return EMO[k]; return '📄'; };
  function compose(o, w, outW) {
    const src = L.E.canvas, k0 = outW ? outW / src.width : 1, c = document.createElement('canvas'); c.width = Math.round(src.width * k0); c.height = Math.round(src.height * k0);
    const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, c.width, c.height);
    if (!o.icons) return c;
    g.scale(c.width / w, c.width / w);
    if (L.E.barBottom) { const fh = L.E.fullH; g.fillStyle = 'rgba(20,24,32,.82)'; g.fillRect(0, fh - L.E.barBottom, w, L.E.barBottom); if (!o.pretty) { g.fillStyle = 'rgba(255,255,255,.5)'; g.font = '11px Segoe UI'; g.textAlign = 'left'; g.fillText('taskbar', 8, fh - L.E.barBottom / 2 + 4); } }
    if (o.pretty) { // store screenshots: emoji app icons + Windows-style shadowed labels (no real app logos)
      for (const i of L.icons) { const cx = i.x + i.w / 2; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '34px "Segoe UI Emoji"'; g.fillStyle = '#fff'; g.fillText(emo(i.name), cx, i.y + 20);
        g.textBaseline = 'alphabetic'; g.font = '12px "Segoe UI"'; const t = String(i.name).length > 13 ? String(i.name).slice(0, 12) + '…' : String(i.name); g.fillStyle = 'rgba(0,0,0,.85)'; g.fillText(t, cx + 1, i.y + 51); g.fillStyle = '#fff'; g.fillText(t, cx, i.y + 50); }
      return c;
    }
    for (const i of L.icons) { g.fillStyle = 'rgba(255,255,255,.55)'; g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 1; g.fillRect(i.x + 21, i.y + 2, 32, 32); g.strokeRect(i.x + 21, i.y + 2, 32, 32); g.fillStyle = '#fff'; g.font = '11px Segoe UI'; g.textAlign = 'center'; g.fillText(String(i.name).slice(0, 12), i.x + i.w / 2, i.y + 46); }
    return c;
  }
  // set up a world and run it for `seconds` of simulated time
  async function warm(world, o) {
    if (!L.loaded) await L.load(document.getElementById('stage') || document.body, { world });
    L.manual = true; L.E.paused = true;
    L.setSize(o.size || '1920x1080'); L.setTaskbar(o.taskbar == null ? 48 : o.taskbar);
    await tick(); await tick(); // let the iframe's async resize events land now, not after the last frame (they clear the canvas)
    L.E.applySettings({ fps: 60, scale: o.scale || 1, mouse: true, humor: o.humor !== false, mode: world });
    L.E.resetIcons(); L.freshWorld(world); L.setLayout(o.layout || 'blocks');
    if (o.summon) { L.E.frame(1 / 30); const d = L.E.mode.dbg && L.E.mode.dbg(); if (d && d.summon) for (const s of o.summon.split('+')) d.summon(s); } // force a rare event (mode-specific)
    const n = Math.round((o.seconds || 20) * 30), [w, h] = L.stageSize();
    for (let f = 0; f < n; f++) { const p = mousePath(f / 30, w, h); L.E.setInput({ x: p.x, y: p.y, inside: !!o.mouse, down: false, click: false }); L.E.frame(1 / 30); if (f % 30 === 29) await tick(); }
    return [w, h, n];
  }
  // snapshot(world, opts) -> PNG data URL after `seconds` of simulated time (run-smoke.js --shots)
  L.snapshot = async function (world, o = {}) {
    const [w] = await warm(world, o);
    L.E.frame(1 / 30); // fresh frame right before capture
    L.manual = false;
    return compose(o, w).toDataURL('image/png');
  };
  // frames(world, opts) -> JPEG data URLs of consecutive frames at opts.fps for opts.clip seconds (run-smoke.js --gif)
  L.frames = async function (world, o = {}) {
    const [w, h, n0] = await warm(world, o), every = Math.max(1, Math.round(30 / (o.fps || 15))), count = Math.round((o.clip || 4) * (o.fps || 15)), out = [];
    let f = n0;
    for (let k = 0; k < count; k++) {
      for (let j = 0; j < every; j++, f++) { const p = mousePath(f / 30, w, h); L.E.setInput({ x: p.x, y: p.y, inside: !!o.mouse, down: false, click: false }); L.E.frame(1 / 30); }
      out.push(compose(o, w, o.outW || 960).toDataURL('image/png')); if (k % 4 === 3) await tick();
    }
    L.manual = false;
    return out;
  };

  // clickFrames(world, opts) -> PNGs of the real cursor + click: glides the mouse to opts.at ([fx, fy] of the stage),
  // clicks (opts.clicks times, opts.gap s apart) and grabs a frame at each of opts.times (seconds after the first click)
  L.clickFrames = async function (world, o = {}) {
    const [w, h] = await warm(world, Object.assign({}, o, { mouse: false })), at = o.at || [0.5, 0.55], x = at[0] * w, y = at[1] * h;
    const step = (click) => { L.E.setInput({ x, y, inside: true, down: false, click }); L.E.frame(1 / 30); };
    for (let k = 0; k < 45; k++) step(false); // cursor fades in + settles
    const out = [], times = (o.times || [0, 0.4, 1, 2, 3.5]).slice().sort((a, b) => a - b), clicks = o.clicks || 1, gap = o.gap || 0.8;
    let t = 0, ti = 0, nextClick = 0, done = 0;
    while (ti < times.length) {
      const c = done < clicks && t >= nextClick - 1e-6; if (c) { done++; nextClick += gap; }
      if (t >= times[ti] - 1e-6 && o.probe) { try { console.log('[smoke] probe t=' + t.toFixed(2) + ' ' + JSON.stringify(new Function('d', 'return (' + o.probe + ');')(L.E.mode.dbg && L.E.mode.dbg()))); } catch (e) { console.log('[smoke] probe error ' + e.message); } }
      if (t >= times[ti] - 1e-6) { out.push(compose(Object.assign({ pretty: true, icons: true }, o), w, o.outW || 1600).toDataURL('image/png')); ti++; await tick(); }
      if (o.after && done >= clicks && t > nextClick - gap + 0.3) { const k = Math.min(1, (t - (nextClick - gap + 0.3)) / 0.6); L.E.setInput({ x: x + (o.after[0] * w - x) * k, y: y + (o.after[1] * h - y) * k, inside: true, down: false, click: false }); L.E.frame(1 / 30); } else step(c);
      t += 1 / 30;
    }
    L.manual = false;
    return out;
  };

  // cursorClip(world, opts) -> PNG frames of the cursor gliding along opts.path ([[fx, fy, holdSeconds]...], stage fractions),
  // clicking at points with a third value < 0; opts.crop = [fx, fy, fw, fh] crops round a region, opts.js runs in the renderer first
  L.cursorClip = async function (world, o = {}) {
    const [w, h] = await warm(world, Object.assign({}, o, { mouse: false })), win = L.E.canvas.ownerDocument.defaultView;
    if (o.js) win.eval(o.js);
    const P = o.path || [[0.3, 0.5, 1], [0.6, 0.4, 1]], fps = o.fps || 15, every = Math.round(30 / fps), out = [];
    let cx = P[0][0] * w, cy = P[0][1] * h, f = 0;
    const step = (click) => { L.E.setInput({ x: cx, y: cy, inside: true, down: false, click }); L.E.frame(1 / 30); if (f++ % every === 0) out.push(grab()); };
    const grab = () => { const full = compose(Object.assign({ pretty: true, icons: true }, o), w, o.crop ? null : (o.outW || 1280)); if (!o.crop) return full.toDataURL('image/png'); const k = full.width / w, [fx, fy, fw, fh] = o.crop, c = document.createElement('canvas'), ow = o.outW || 900; c.width = ow; c.height = Math.round(ow * fh * h / (fw * w)); c.getContext('2d').drawImage(full, fx * w * k, fy * h * k, fw * w * k, fh * h * k, 0, 0, c.width, c.height); return c.toDataURL('image/png'); };
    for (let k = 0; k < 30; k++) { L.E.setInput({ x: cx, y: cy, inside: true, down: false, click: false }); L.E.frame(1 / 30); }
    for (const [fx, fy, hold] of P) {
      const x0 = cx, y0 = cy, x1 = fx * w, y1 = fy * h, n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 14));
      for (let i = 1; i <= n; i++) { const u = i / n, e = u * u * (3 - 2 * u); cx = x0 + (x1 - x0) * e; cy = y0 + (y1 - y0) * e; step(false); }
      if (hold < 0) step(true);
      for (let i = 0; i < Math.abs(hold) * 30; i++) step(false);
      await tick();
    }
    L.manual = false;
    return out;
  };

  // framesWhen(world, opts) -> like frames(), but first steps the sim until opts.until (a JS expression over `d` =
  // mode.dbg()) is truthy, so a short event can be captured mid-action. opts.skip = extra seconds after it starts.
  L.framesWhen = async function (world, o = {}) {
    const [w, h, n0] = await warm(world, Object.assign({}, o, { seconds: o.seconds || 1 })), test = new Function('d', 'return (' + o.until + ');');
    let f = n0, hit = false;
    for (let k = 0; k < 30 * 90 && !hit; k++, f++) { L.E.frame(1 / 30); const d = L.E.mode.dbg && L.E.mode.dbg(); try { hit = !!test(d); } catch (e) { hit = false; } if (k % 30 === 29) await tick(); }
    for (let k = 0; k < Math.round((o.skip || 0) * 30); k++, f++) L.E.frame(1 / 30);
    const every = Math.max(1, Math.round(30 / (o.fps || 2))), count = Math.round((o.clip || 4) * (o.fps || 2)), out = [];
    for (let k = 0; k < count; k++) { for (let j = 0; j < every; j++, f++) L.E.frame(1 / 30); out.push(compose(o, w, o.outW || 1600).toDataURL('image/png')); if (k % 4 === 3) await tick(); }
    L.manual = false;
    return { hit, frames: out };
  };

  // headless entry point (run-smoke.js)
  L.runSmokeHeadless = async function (opts = {}) {
    const box = document.getElementById('stage') || document.body;
    if (!L.loaded) await L.load(box, { world: (opts.worlds && opts.worlds[0]) || 'aquarium' });
    const res = await L.runSmoke(Object.assign({}, opts, {
      onProgress: (p) => console.log(`[smoke] ${String(p.done + 1).padStart(3)}/${p.total}  ${p.world.padEnd(10)} ${p.scenario}`),
      onCell: (w, s, c) => { if (c.status !== 'ok') console.log(`[smoke]        ${c.status.toUpperCase()}  ${w} / ${s}: ` + [...c.issues.map((i) => `${i.kind} ${i.where} ${i.msg}`), ...c.notes.map((n) => n.kind + ' ' + n.msg)].join(' | ').slice(0, 300)); }
    }));
    return { markdown: L.reportMarkdown(res), results: JSON.parse(JSON.stringify(res)) };
  };

  window.addEventListener('resize', () => applySize());
  return L;
})();

'use strict';
// Small toolbox shared by the engine and every wallpaper mode.
(function () {
  const TAU = Math.PI * 2;
  const glowCache = {};
  const U = {
    TAU,
    clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
    lerp: (a, b, t) => a + (b - a) * t,
    dist: (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by),
    hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; },
    rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; },
    rand: (a, b) => a + Math.random() * (b - a),
    pick: (arr) => arr[(Math.random() * arr.length) | 0],
    wrapAng(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; },
    turn(cur, target, maxStep) { const d = U.wrapAng(target - cur); return cur + U.clamp(d, -maxStep, maxStep); },
    outCubic: (t) => 1 - Math.pow(1 - t, 3),
    outBack: (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    smooth: (t) => t * t * (3 - 2 * t),
    // smooth 1D value noise
    noise1(x) { const i = Math.floor(x), f = x - i; const h = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); }; const t = f * f * (3 - 2 * f); return h(i) * (1 - t) + h(i + 1) * t; },
    hsl: (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`,
    // irregular closed blob path (deterministic from seed)
    blob(g, cx, cy, r, seed, rough = 0.2, pts = 28) {
      const rr = U.rng(seed), ph = [rr() * TAU, rr() * TAU, rr() * TAU, rr() * TAU];
      const amp = [rough * (0.6 + rr() * 0.6), rough * 0.5 * (0.5 + rr()), rough * 0.35 * (0.5 + rr()), rough * 0.2 * (0.5 + rr())];
      g.beginPath();
      for (let i = 0; i <= pts; i++) {
        const a = (i / pts) * TAU;
        const k = 1 + amp[0] * Math.sin(2 * a + ph[0]) + amp[1] * Math.sin(3 * a + ph[1]) + amp[2] * Math.sin(5 * a + ph[2]) + amp[3] * Math.sin(7 * a + ph[3]);
        const x = cx + Math.cos(a) * r * k, y = cy + Math.sin(a) * r * k;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
    },
    // offscreen canvas rendered once with fn(g,w,h)
    // Big (screen-sized) caches are stored at the render scale to save GPU memory; they must be drawn with an
    // explicit destination size (drawImage(c, 0, 0, W, H)). Small sprites stay 1:1. Pass noScale=true to opt out.
    bgScale: 0.75,
    cache(w, h, fn, noScale) { const S = (!noScale && w * h > 250000) ? U.bgScale : 1; const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * S)); c.height = Math.max(1, Math.ceil(h * S)); const g = c.getContext('2d'); if (S !== 1) g.scale(S, S); fn(g, w, h); return c; },
    ellipse(g, x, y, rx, ry, rot = 0) { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, TAU); },
    circle(g, x, y, r) { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, TAU); },
    // radial glow
    // radial glow drawn from a cached sprite (no per-frame gradient creation)
    glow(g, x, y, r, color, a = 1) {
      let s = glowCache[color];
      if (!s) { s = glowCache[color] = U.shared(() => U.cache(96, 96, (c) => { const gr = c.createRadialGradient(48, 48, 0, 48, 48, 48); gr.addColorStop(0, color.replace('A', 1)); gr.addColorStop(1, color.replace('A', 0)); c.fillStyle = gr; c.fillRect(0, 0, 96, 96); })); }
      const pa = g.globalAlpha; g.globalAlpha = pa * a; g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalAlpha = pa;
    },
    // id counter for cache keys (graveyard sky, zen lake)
    _bid: 0,
    // cached full-screen vignette sprite, stored at 1/4 size (a smooth radial gradient stretches back invisibly):
    // ~1 MB instead of ~14 MB of GPU memory per 2560 monitor. Callers always draw it at (0, 0, W, H).
    vignette(w, h, inner, outerAlpha, rgb = '0,0,0') { const cw = Math.ceil(w / 4), ch = Math.ceil(h / 4); return U.cache(cw, ch, (g) => { g.scale(cw / w, ch / h); const v = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * inner, w / 2, h / 2, Math.max(w, h) * 0.75); v.addColorStop(0, `rgba(${rgb},0)`); v.addColorStop(1, `rgba(${rgb},${outerAlpha})`); g.fillStyle = v; g.fillRect(0, 0, w, h); }); }
  };
  // ------------------------------------------------------------------ merged "units"
  // Icons that sit close together are drawn as ONE shape (island, planet, sofa...) instead of stacked sprites.
  // U.drawUnion fills the union of per-icon blobs plus bridges between neighbours with a single colour,
  // so layering several unions (shallow -> sand -> grass) yields a clean merged silhouette.
  U.drawUnion = function (g, items, rOf, gap, color, scale = 1, rough = 0.12) {
    g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round';
    for (const ic of items) { const r = rOf(ic) * scale * U.outCubic(U.clamp(ic.grow, 0, 1)); if (r < 1) continue; U.blob(g, ic.cx, ic.cy, r, ic.seed, rough, 22); g.fill(); }
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j]; if (a.grow < 0.05 || b.grow < 0.05) continue;
      if (Math.hypot(a.cx - b.cx, a.cy - b.cy) > gap) continue;
      g.lineWidth = Math.min(rOf(a), rOf(b)) * scale * 1.5; g.beginPath(); g.moveTo(a.cx, a.cy); g.lineTo(b.cx, b.cy); g.stroke();
    }
  };
  // connected groups of icons (centres closer than gap)
  U.clusters = function (items, gap) {
    const p = items.map((_, i) => i), f = (i) => (p[i] === i ? i : (p[i] = f(p[i])));
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) if (Math.hypot(items[i].cx - items[j].cx, items[i].cy - items[j].cy) < gap) p[f(i)] = f(j);
    const m = new Map(); items.forEach((ic, i) => { const k = f(i); if (!m.has(k)) m.set(k, []); m.get(k).push(ic); });
    return Array.from(m.values()).map((icons) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, sx = 0, sy = 0;
      for (const ic of icons) { x0 = Math.min(x0, ic.cx); y0 = Math.min(y0, ic.cy); x1 = Math.max(x1, ic.cx); y1 = Math.max(y1, ic.cy); sx += ic.cx; sy += ic.cy; }
      const first = icons.slice().sort((a, b) => a.id < b.id ? -1 : 1)[0];
      return { icons, x0, y0, x1, y1, cx: sx / icons.length, cy: sy / icons.length, seed: first.seed, n: icons.length };
    });
  };
  // ROUND units: groups of icons enclosed by one circle (covers icon + label). Circles that would overlap are merged,
  // so the result is a set of non-overlapping round shapes (planets, cat beds, picnic blankets, snow hills).
  // Returns [{cx, cy, R, icons, seed, n}]. pad = extra rim around the icons.
  U.roundGroups = function (items, gap = 135, pad = 26, minR = 70) {
    const live = items.filter((i) => i.grow > 0.05);
    let groups = U.clusters(live, gap).map((c) => c.icons);
    const fit = (icons) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const ic of icons) { x0 = Math.min(x0, ic.cx - 40); x1 = Math.max(x1, ic.cx + 40); y0 = Math.min(y0, ic.cy - 34); y1 = Math.max(y1, ic.cy + 64); }
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
      let R = 0; for (const ic of icons) for (const [dx, dy] of [[-40, -34], [40, -34], [-40, 64], [40, 64]]) R = Math.max(R, Math.hypot(ic.cx + dx - cx, ic.cy + dy - cy));
      return { cx, cy, R: Math.max(minR, R + pad) };
    };
    for (let pass = 0; pass < 60; pass++) {
      const C = groups.map(fit); let merged = false;
      outer: for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
        if (Math.hypot(C[i].cx - C[j].cx, C[i].cy - C[j].cy) < C[i].R + C[j].R + 6) { groups[i] = groups[i].concat(groups[j]); groups.splice(j, 1); merged = true; break outer; }
      }
      if (!merged) break;
    }
    return groups.map((icons) => {
      const f = fit(icons), first = icons.slice().sort((a, b) => (a.id < b.id ? -1 : 1))[0];
      const grow = icons.reduce((s, i) => Math.max(s, i.grow), 0);
      return { ...f, icons, n: icons.length, seed: first.seed, grow };
    });
  };
  // OVAL units: like roundGroups but an ellipse that hugs the icons (a row of icons gets a wide, flat oval
  // instead of a huge circle). Returns [{cx, cy, rx, ry, icons, seed, n, grow}], non-overlapping.
  U.ovalGroups = function (items, gap = 135, pad = 22) {
    const live = items.filter((i) => i.grow > 0.05);
    let groups = U.clusters(live, gap).map((c) => c.icons);
    const fit = (icons) => {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (const ic of icons) { x0 = Math.min(x0, ic.cx - 40); x1 = Math.max(x1, ic.cx + 40); y0 = Math.min(y0, ic.cy - 34); y1 = Math.max(y1, ic.cy + 64); }
      return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, rx: (x1 - x0) / 2 * 1.3 + pad, ry: (y1 - y0) / 2 * 1.3 + pad, x0, y0, x1, y1 };
    };
    for (let pass = 0; pass < 60; pass++) {
      const C = groups.map(fit); let merged = false;
      outer: for (let i = 0; i < C.length; i++) for (let j = i + 1; j < C.length; j++) {
        if (Math.hypot((C[i].cx - C[j].cx) / (C[i].rx + C[j].rx), (C[i].cy - C[j].cy) / (C[i].ry + C[j].ry)) < 0.92) { groups[i] = groups[i].concat(groups[j]); groups.splice(j, 1); merged = true; break outer; }
      }
      if (!merged) break;
    }
    return groups.map((icons) => {
      const f = fit(icons), first = icons.slice().sort((a, b) => (a.id < b.id ? -1 : 1))[0];
      return { ...f, icons, n: icons.length, seed: first.seed, grow: icons.reduce((s, i) => Math.max(s, i.grow), 0) };
    });
  };
  // is (x, y) inside oval o (k scales the oval)?
  U.inOval = (o, x, y, k = 1) => Math.hypot((x - o.cx) / (o.rx * k), (y - o.cy) / (o.ry * k)) < 1;
  // is (x,y) over an icon image or its text label?
  U.onIcon = function (items, x, y, pad = 0) { for (const ic of items) if (x > ic.cx - 42 - pad && x < ic.cx + 42 + pad && y > ic.cy - 34 - pad && y < ic.cy + 68 + pad) return true; return false; };
  U.insideUnion = function (items, rOf, x, y, k = 0.9) { for (const ic of items) if (ic.grow > 0.3 && Math.hypot(x - ic.cx, y - ic.cy) < rOf(ic) * k) return true; return false; };
  // Re-renders a full-screen terrain canvas only when icons moved/changed (throttled).
  // build(g, icons, H) paints into g; H.layer(alpha, fn, blurPx) paints fn on a scratch canvas then composites it with alpha.
  U.terrain = function (E, build) {
    let key = '', cv = null, last = -9, tmp = null, tg = null, size = '';
    const api = {
      get canvas() { return cv && cv.width > 0 && cv.height > 0 ? cv : null; }, version: 0,
      tick() {
        if (E.w < 2 || E.h < 2) return false;
        const icons = E.icons.filter((i) => i.grow > 0.02);
        const k = E.w + 'x' + E.h + '|' + icons.map((i) => Math.round(i.cx / 2) + ',' + Math.round(i.cy / 2) + ',' + Math.round(U.clamp(i.grow, 0, 1) * 10)).join(';');
        if (k === key || (cv && E.time - last < 0.12)) { if (tmp && E.time - last > 3) { tmp.width = tmp.height = 0; tmp = tg = null; U.softRelease(); } return false; } // scratch layer only lives while the terrain is changing
        key = k; last = E.time; api.version++;
        const S = U.bgScale, sz = E.w + 'x' + E.h + '@' + S;
        if (size !== sz) { size = sz; if (tmp) { tmp.width = tmp.height = 0; } tmp = tg = null; if (cv) { cv.width = cv.height = 0; } cv = document.createElement('canvas'); cv.width = Math.ceil(E.w * S); cv.height = Math.ceil(E.h * S); cv.getContext('2d').scale(S, S); }
        const scratch = () => { if (!tmp) { tmp = document.createElement('canvas'); tmp.width = cv.width; tmp.height = cv.height; tg = tmp.getContext('2d'); tg.scale(S, S); } return tg; };
        const g = cv.getContext('2d'); g.clearRect(0, 0, E.w, E.h);
        const H = { S, layer(alpha, fn, blur = 0) { scratch(); tg.clearRect(0, 0, E.w, E.h); tg.save(); fn(tg); tg.restore(); g.save(); g.globalAlpha = alpha; U.softBlit(g, tmp, 0, 0, tmp.width, tmp.height, 0, 0, E.w, E.h, blur); g.restore(); }, tmp: () => scratch() };
        build(g, icons, H);
        return true;
      }
    };
    return api;
  };
  // soft (blurred) blit without ctx.filter: shrink the source region then stretch it back with smoothing.
  // ctx.filter on screen-sized canvases allocates huge temporaries; this stays tiny.
  let softC = null;
  U.softRelease = () => { if (softC) { softC.width = softC.height = 0; softC = null; } };
  U.softBlit = function (g, src, sx, sy, sw, sh, dx, dy, dw, dh, blurPx) {
    if (!blurPx) { g.drawImage(src, sx, sy, sw, sh, dx, dy, dw, dh); return; }
    const f = U.clamp(blurPx / 3.5, 1.5, 8), w = Math.max(2, Math.ceil(dw / f)), h = Math.max(2, Math.ceil(dh / f));
    if (!softC || softC.width < w || softC.height < h) { softC = document.createElement('canvas'); softC.width = Math.max(w, 64); softC.height = Math.max(h, 64); }
    const s = softC.getContext('2d'); s.clearRect(0, 0, softC.width, softC.height); s.imageSmoothingQuality = 'high'; s.drawImage(src, sx, sy, sw, sh, 0, 0, w, h);
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(softC, 0, 0, w, h, dx, dy, dw, dh); g.restore();
  };
  // draw something once into a small canvas, get back a sprite (centre = size/2)
  U.sprite = function (size, fn) { return U.cache(size, size, (g, w, h) => { g.translate(w / 2, h / 2); fn(g); }); };
  // ------------------------------------------------------------------ side-view landforms (Winter-style)
  // One landform per icon cluster: it rises from below the screen bottom, wraps around the icons and tops out
  // just above them. U.landforms returns clusters (+ k = grow 0..1) sorted top-first; U.massif gives the outline.
  U.landforms = function (icons, gap = 135) {
    return U.clusters(icons.filter((i) => i.grow > 0.05), gap).map((c) => ({ ...c, k: U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)) })).sort((a, b) => a.y0 - b.y0);
  };
  // o: padX (side room around icons), lift (summit height above the icons), spread (flank width), rough (jitter),
  //    shape: 'peak' | 'plateau' | 'dome' | 'spire'
  U.massif = function (E, p, o = {}) {
    const H = E.h + 12, r = U.rng(p.seed + (o.seed || 0)), rough = o.rough == null ? 1 : o.rough, padX = o.padX == null ? 58 : o.padX;
    const L = p.x0 - padX, R = p.x1 + padX, mid = (L + R) / 2, sh = p.y0 - 12, top = sh - 22 - (o.lift == null ? 70 : o.lift) * p.k, spread = (H - sh) * (o.spread == null ? 0.42 : o.spread);
    const pts = [[L - spread, H]], j = (a) => (r() - 0.5) * a * rough;
    for (let i = 1; i <= 5; i++) { const f = i / 6, e = o.shape === 'dome' ? Math.sin(f * Math.PI / 2) : f; pts.push([U.lerp(L - spread, L, e) + j(30), U.lerp(H, sh, f) + j(24)]); }
    pts.push([L, sh]);
    if (o.shape === 'plateau') { pts.push([L + (mid - L) * 0.25 + j(10), top + 8 + j(8)]); pts.push([mid + j(30), top + j(6)]); pts.push([R - (R - mid) * 0.25 + j(10), top + 8 + j(8)]); }
    else if (o.shape === 'dome') { for (let i = 1; i < 8; i++) { const f = i / 8; pts.push([U.lerp(L, R, f), sh - (sh - top) * Math.sin(f * Math.PI) + j(5)]); } }
    else if (o.shape === 'spire') { pts.push([U.lerp(L, mid, 0.55) + j(14), U.lerp(sh, top, 0.45) + j(12)]); pts.push([mid - 8 + j(10), top + 14]); pts.push([mid + j(16), top - 40 * p.k]); pts.push([mid + 10 + j(10), top + 18]); pts.push([U.lerp(mid, R, 0.45) + j(14), U.lerp(top, sh, 0.5) + j(12)]); }
    else { pts.push([U.lerp(L, mid, 0.5), U.lerp(sh, top, 0.6) + j(10)]); pts.push([mid + j(30), top]); pts.push([U.lerp(mid, R, 0.5), U.lerp(top, sh, 0.4) + j(10)]); }
    pts.push([R, sh]);
    for (let i = 1; i <= 5; i++) { const f = i / 6, e = o.shape === 'dome' ? 1 - Math.cos(f * Math.PI / 2) : f; pts.push([U.lerp(R, R + spread, e) + j(30), U.lerp(sh, H, f) + j(24)]); }
    pts.push([R + spread, H]);
    return pts;
  };
  U.poly = function (g, pts, close = true) { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (close) g.closePath(); };
  U.summit = (pts) => pts.reduce((a, b) => (b[1] < a[1] ? b : a));
  // y of an outline's upper edge at x, or null when x is outside it
  U.ridgeY = function (pts, x) { let best = null; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if ((x - a[0]) * (x - b[0]) <= 0 && a[0] !== b[0]) { const y = U.lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); if (best == null || y < best) best = y; } } return best; };
  // far mountain-range silhouette path (fill it yourself)
  U.range = function (g, W, baseY, amp, seed, step = 90, bottom = 0) { const q = U.rng(seed), B = bottom || baseY + amp * 4; g.beginPath(); g.moveTo(0, B); let x = 0; g.lineTo(0, baseY - q() * amp); while (x < W) { x += step * 0.5 + q() * step; g.lineTo(x, baseY - q() * amp); } g.lineTo(W, B); g.closePath(); };
  // ------------------------------------------------------------------ navigation grid (top-down worlds)
  // U.navGrid(W, H, cell, isBlocked(x, y)) -> { path(ax, ay, bx, by), free(x, y), nearestFree(x, y), randomFree(rng) }
  // A* over an 8-connected grid, then string-pulled to as few straight legs as line-of-sight allows.
  U.navGrid = function (W, H, cell, isBlocked) {
    const cols = Math.max(1, Math.ceil(W / cell)), rows = Math.max(1, Math.ceil(H / cell)), N = cols * rows, bl = new Uint8Array(N);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) bl[r * cols + c] = isBlocked((c + 0.5) * cell, (r + 0.5) * cell) ? 1 : 0;
    { // walled-in pockets (a gap inside an icon block) are unreachable: block them so nobody spawns or ends up in one
      const comp = new Int32Array(N).fill(-1), sizes = [], q = new Int32Array(N);
      for (let i0 = 0; i0 < N; i0++) { if (bl[i0] || comp[i0] >= 0) continue; const id = sizes.length; let h = 0, tl = 0; q[tl++] = i0; comp[i0] = id;
        while (h < tl) { const i = q[h++], c = i % cols; for (const j of [i - cols, i + cols, c > 0 ? i - 1 : -1, c < cols - 1 ? i + 1 : -1]) if (j >= 0 && j < N && !bl[j] && comp[j] < 0) { comp[j] = id; q[tl++] = j; } }
        sizes.push(tl); }
      if (sizes.length > 1) { const big = sizes.indexOf(Math.max(...sizes)); for (let i = 0; i < N; i++) if (!bl[i] && comp[i] !== big) bl[i] = 1; }
    }
    const ci = (x) => U.clamp(Math.floor(x / cell), 0, cols - 1), ri = (y) => U.clamp(Math.floor(y / cell), 0, rows - 1);
    const g = new Float32Array(N), from = new Int32Array(N), seen = new Uint32Array(N), closed = new Uint32Array(N); let stamp = 0;
    const heap = [];
    const push = (i, f) => { heap.push([f, i]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
    const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const a = 2 * k + 1, b = a + 1; let m = k; if (a < heap.length && heap[a][0] < heap[m][0]) m = a; if (b < heap.length && heap[b][0] < heap[m][0]) m = b; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top[1]; };
    const api = {
      cols, rows, cell, blocked: bl,
      free: (x, y) => x >= 0 && y >= 0 && x < W && y < H && !bl[ri(y) * cols + ci(x)],
      nearestFree(x, y) { // breadth-first ring search
        const c0 = ci(x), r0 = ri(y); if (!bl[r0 * cols + c0]) return [x, y];
        for (let d = 1; d < Math.max(cols, rows); d++) for (let dr = -d; dr <= d; dr++) for (let dc = -d; dc <= d; dc++) { if (Math.max(Math.abs(dr), Math.abs(dc)) !== d) continue; const c = c0 + dc, r = r0 + dr; if (c < 0 || r < 0 || c >= cols || r >= rows || bl[r * cols + c]) continue; return [(c + 0.5) * cell, (r + 0.5) * cell]; }
        return [x, y];
      },
      randomFree(rnd = Math.random) { for (let k = 0; k < 200; k++) { const i = (rnd() * N) | 0; if (!bl[i]) return [((i % cols) + 0.5) * cell, (((i / cols) | 0) + 0.5) * cell]; } return [W / 2, H / 2]; },
      // straight line clear of blocked cells?
      sight(ax, ay, bx, by) { const n = Math.ceil(Math.hypot(bx - ax, by - ay) / (cell * 0.4)); for (let k = 1; k < n; k++) { const u = k / n; if (bl[ri(U.lerp(ay, by, u)) * cols + ci(U.lerp(ax, bx, u))]) return false; } return true; },
      path(ax, ay, bx, by) {
        [bx, by] = api.nearestFree(bx, by);
        let pre = null; if (!api.free(ax, ay)) { pre = [ax, ay]; [ax, ay] = api.nearestFree(ax, ay); }
        if (api.sight(ax, ay, bx, by)) return pre ? [[ax, ay], [bx, by]] : [[bx, by]];
        const s = ri(ay) * cols + ci(ax), t = ri(by) * cols + ci(bx), tc = t % cols, tr = (t / cols) | 0;
        if (s === t) return pre ? [[ax, ay], [bx, by]] : [[bx, by]];
        stamp++; heap.length = 0; g[s] = 0; from[s] = -1; seen[s] = stamp; push(s, 0); let found = false, iter = 0;
        while (heap.length && iter++ < N * 2) {
          const i = pop(); if (closed[i] === stamp) continue; closed[i] = stamp; if (i === t) { found = true; break; }
          const c = i % cols, r = (i / cols) | 0;
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue; const nc = c + dc, nr = r + dr; if (nc < 0 || nr < 0 || nc >= cols || nr >= rows) continue;
            const j = nr * cols + nc; if (bl[j] || closed[j] === stamp) continue;
            if (dr && dc && (bl[r * cols + nc] || bl[nr * cols + c])) continue; // no corner cutting
            const ng = g[i] + (dr && dc ? 1.414 : 1);
            if (seen[j] !== stamp || ng < g[j]) { seen[j] = stamp; g[j] = ng; from[j] = i; const hx = Math.abs(nc - tc), hy = Math.abs(nr - tr); push(j, ng + Math.max(hx, hy) + 0.414 * Math.min(hx, hy)); }
          }
        }
        if (!found) return pre ? [[ax, ay]] : [[bx, by]];
        const raw = []; for (let i = t; i !== -1 && i !== s; i = from[i]) raw.push([((i % cols) + 0.5) * cell, (((i / cols) | 0) + 0.5) * cell]); raw.reverse(); raw[raw.length - 1] = [bx, by];
        const out = []; let cx = ax, cy = ay, k = 0; // string pulling
        while (k < raw.length) { let far = k; for (let j = raw.length - 1; j > k; j--) if (api.sight(cx, cy, raw[j][0], raw[j][1])) { far = j; break; } out.push(raw[far]); [cx, cy] = raw[far]; k = far + 1; }
        if (pre) out.unshift([ax, ay]);
        return out;
      }
    };
    return api;
  };
  // ------------------------------------------------------------------ canvas ownership
  // Every canvas created while a mode is running belongs to that mode. Chromium only frees a canvas's GPU texture
  // when the JS garbage collector gets round to the canvas object, which can take many minutes in a quiet wallpaper,
  // so switching worlds used to pile up 15-45 MB of dead textures per monitor per world. On a mode switch the engine
  // calls U.releaseOwned(), which zero-sizes them all and frees that memory at once. Caches shared across modes
  // (glow sprites) are created inside U.shared() so they are never released.
  let owned = [], sharing = 0;
  const createEl = document.createElement.bind(document);
  document.createElement = function (tag, opts) {
    const el = createEl(tag, opts);
    if (U.churn && typeof tag === 'string' && tag.toLowerCase() === 'canvas') U.churn.made++;
    if (!sharing && U.tracking && typeof tag === 'string' && tag.toLowerCase() === 'canvas') {
      owned.push(new WeakRef(el));
      if (owned.length > 400) owned = owned.filter((w) => w.deref());
    }
    return el;
  };
  U.tracking = false;
  U.shared = function (fn) { sharing++; try { return fn(); } finally { sharing--; } };
  // perf log: canvases this world still holds (alive in JS, not zero-sized): count + MB of pixels
  // perf mode only: count canvas creations and backing-store resizes (each one is a fresh GPU allocation)
  U.churn = { made: 0, resized: 0, imgdata: 0 };
  if (/perf=1/.test(location.search)) {
    for (const k of ['width', 'height']) {
      const d = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, k);
      Object.defineProperty(HTMLCanvasElement.prototype, k, { configurable: true, get: d.get, set(v) { U.churn.resized++; d.set.call(this, v); } });
    }
    U.ops = {};
    for (const k of ['fill', 'stroke', 'drawImage', 'fillRect', 'fillText', 'clip', 'createLinearGradient', 'createRadialGradient']) { const f = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function (...a) { U.ops[k] = (U.ops[k] || 0) + 1; return f.apply(this, a); }; }
    for (const k of ['putImageData', 'getImageData']) { const f = CanvasRenderingContext2D.prototype[k]; CanvasRenderingContext2D.prototype[k] = function (...a) { U.churn.imgdata++; return f.apply(this, a); }; }
  }
  U.canvasStats = function () { let n = 0, px = 0; for (const w of owned) { const c = w.deref(); if (c && c.width * c.height > 0) { n++; px += c.width * c.height; } } return n + '/' + Math.round(px * 4 / 1048576) + 'MB'; };
  U.releaseOwned = function () { for (const w of owned) { const c = w.deref(); if (c) { c.width = 0; c.height = 0; } } owned = []; };
  window.U = U;
  window.Modes = {};
})();

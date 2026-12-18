'use strict';
// Painters for the Frog Pond. Everything here is drawn ONCE into offscreen sprites by modes/pond.js; nothing in
// this file runs per frame. Style: no outlines, soft light from the top-left, muted natural colours, fine detail.
const PondArt = (() => {
  const TAU = Math.PI * 2;
  const rng = U.rng, lerp = U.lerp, clamp = U.clamp;
  let g = null, box = null, GLOW = null, HALO = null;
  const T = { tint: '24,150,150', sky: '215,245,255', rock: ['#a9b3a6', '#808d86', '#596a68', '#37484c'], moss: ['#2f6e2a', '#478f30', '#6fb23a', '#a6d654'], bank: ['#24531f', '#387428', '#579a30'], pebble: ['#c9b98f', '#a9a58e', '#8d9a8c', '#d8c9a4', '#a58a6a', '#7f8f94', '#e3dcc0'], sand: ['#c4bd86', '#739c7c', '#1f6870'], night: false };
  const pick = (q, a) => a[(q() * a.length) | 0];
  const circ = (x, y, r, f, c = g) => { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); c.fillStyle = f; c.fill(); };
  const oval = (x, y, rx, ry, f, rot = 0, c = g) => { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); c.fillStyle = f; c.fill(); };
  const path = (pts, c = g) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };
  const poly = (pts, f, c = g) => { path(pts, c); c.fillStyle = f; c.fill(); };
  const line = (pts, col, w) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const curve = (x0, y0, cx, cy, x1, y1, col, w) => { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); };
  // blurred layer: painted small, scaled back up
  function soft(alpha, scale, fn) { const [x0, y0, w, h] = box, c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w / scale)); c.height = Math.max(1, Math.ceil(h / scale)); const k = c.getContext('2d'); k.scale(c.width / w, c.height / h); k.translate(-x0, -y0); fn(k); g.save(); g.globalAlpha = alpha; g.imageSmoothingQuality = 'high'; g.drawImage(c, x0, y0, w, h); g.restore(); c.width = c.height = 0; }
  // paint the world rectangle (x, y, w, h) into its own canvas: { c, x, y, w, h, glow, halo }
  function bake(x, y, w, h, fn) {
    x = Math.floor(x); y = Math.floor(y); w = Math.ceil(w); h = Math.ceil(h); const s = { x, y, w, h, glow: [], halo: [], c: null };
    s.c = U.cache(w, h, (ctx) => { const og = g, ob = box, og2 = GLOW, oh = HALO; g = ctx; box = [x, y, w, h]; GLOW = s.glow; HALO = s.halo; ctx.translate(-x, -y); fn(ctx); g = og; box = ob; GLOW = og2; HALO = oh; });
    return s;
  }
  const FROGS = [ // back, flank, spots, belly, iris
    ['#8aa83a', '#3e5a1e', '#26340f', '#d6d4a0', '#c8a030'], // pond frog
    ['#c4a852', '#765e26', '#43321a', '#e8dcae', '#d0a438'], // golden leopard frog
    ['#74587c', '#46324e', '#2a1c30', '#cebcc0', '#cc9a40'], // plum frog
    ['#a8523a', '#6c2c22', '#38140e', '#e4bc98', '#d4a23c'], // red frog
    ['#42808a', '#204c58', '#10303a', '#bcd8cc', '#cca838'], // teal frog
  ];
  function rad(x, y, r, stops, sy = 1, add = false) { g.save(); g.translate(x, y); g.scale(1, sy); if (add) g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }
  function lg(x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, c]) => gr.addColorStop(p, c)); return gr; }
  function rg(x, y, r, stops, fx = x, fy = y) { const gr = g.createRadialGradient(fx, fy, 0, x, y, r); stops.forEach(([p, c]) => gr.addColorStop(p, c)); return gr; }
  function shape(d, f) { g.beginPath(); d(); g.closePath(); g.fillStyle = f; g.fill(); }
  function taper(x0, y0, cx, cy, x1, y1, w0, w1, f) { const A = [], B = []; for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1, dx = u * (cx - x0) + t * (x1 - cx), dy = u * (cy - y0) + t * (y1 - cy), L = Math.hypot(dx, dy) || 1, w = lerp(w0, w1, t) / 2; A.push([x - dy / L * w, y + dx / L * w]); B.push([x + dy / L * w, y - dx / L * w]); } poly(A.concat(B.reverse()), f); }
  function blob(cx, cy, rx, ry, seed, rough = 0.14, n = 40) { const q = rng(seed), ph = [q() * TAU, q() * TAU, q() * TAU]; const p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, k = 1 + rough * (Math.sin(a * 2 + ph[0]) * 0.5 + Math.sin(a * 3 + ph[1]) * 0.35 + Math.sin(a * 7 + ph[2]) * 0.22) + (q() - 0.5) * rough * 0.35; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); } return p; }
  function pebble(x, y, r, col, seed, d) {
    const rot = (seed % 31) / 10, ry = r * (0.6 + (seed % 17) / 60);
    oval(x + r * 0.35, y + r * 0.45, r * 1.05, ry, 'rgba(8,25,25,.3)', rot);
    oval(x, y, r, ry, col, rot);
    oval(x + r * 0.12, y + ry * 0.28, r * 0.72, ry * 0.55, 'rgba(10,30,30,.17)', rot);
    oval(x - r * 0.25, y - ry * 0.32, r * 0.48, ry * 0.32, 'rgba(255,250,225,.34)', rot);
  }
  function sprig(x, y, l, col, w = 1.3) { line([[x - l * 0.75, y - l * 0.7], [x, y], [x + l * 0.7, y - l * 0.85]], col, w); line([[x, y], [x + l * 0.05, y - l * 1.15]], col, w); }
  function mossPatch(x, y, rx, ry, seed) { const q = rng(seed); poly(blob(x, y, rx * 0.8, ry * 0.8, seed, 0.34, 20), T.moss[0] + 'd8'); rad(x - rx * 0.25, y - ry * 0.3, rx * 0.7, [[0, T.moss[2] + 'e0'], [1, T.moss[2] + '00']], ry / rx);
    for (let i = 0, n = Math.min(90, rx * ry / 7); i < n; i++) { const a = q() * TAU, d = Math.sqrt(q()) * 0.74, px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d, lit = (px - x) / rx + (py - y) / ry < q() * 0.6 - 0.3; circ(px + 0.8, py + 1, 1.3, 'rgba(6,30,14,.4)'); circ(px, py, 0.7 + q() * 0.9, lit ? T.moss[3] + 'd0' : T.moss[2] + 'b0'); }
    for (let i = 0; i < rx / 3; i++) { const a = q() * TAU; sprig(x + Math.cos(a) * rx * 0.72, y + Math.sin(a) * ry * 0.72, 1.6 + q() * 1.6, Math.sin(a) < 0 ? T.moss[2] : T.moss[1], 1); } }
  function rock(x, y, rx, ry, seed, mossy = 0.5) {
    const q = rng(seed), p = blob(x, y, rx, ry, seed, 0.1, 28);
    oval(x + rx * 0.3, y + ry * 0.6, rx * 1.05, ry * 0.8, 'rgba(2,18,20,.32)');
    poly(p, lg(x - rx * 0.6, y - ry, x + rx * 0.5, y + ry, [[0, T.rock[0]], [0.45, T.rock[1]], [0.78, T.rock[2]], [1, T.rock[3]]]));
    g.save(); path(p); g.clip();
    if (q() < mossy) mossPatch(x - rx * 0.2, y - ry * 0.45, rx * 0.85, ry * 0.55, seed + 5);
    g.restore();
  }
  function fern(x, y, s, q) { rad(x + 6, y + 5, 26 * s, [[0, 'rgba(2,20,10,.45)'], [1, 'rgba(2,20,10,0)']], 0.55); for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.46 + (q() - 0.5) * 0.25, l = (30 + q() * 18) * s, ex = x + Math.cos(a) * l * 1.05, ey = y + Math.sin(a) * l * 0.6 + Math.abs(i - 3.5) * 3 * s, mx = x + Math.cos(a) * l * 0.45, my = y - l * 0.8, col = pick(q, [T.moss[1], T.moss[2], T.moss[2], T.moss[3]]); curve(x, y, mx, my, ex, ey, T.moss[1], 1.2); for (let t = 0.14; t < 0.99; t += 0.085) { const u = 1 - t, px = u * u * x + 2 * u * t * mx + t * t * ex, py = u * u * y + 2 * u * t * my + t * t * ey, dx = u * (mx - x) + t * (ex - mx), dy = u * (my - y) + t * (ey - my), an = Math.atan2(dy, dx), w = 7.5 * s * (1 - t * 0.75) + 1; for (const k of [-1, 1]) { const b = an + k * 1.05; taper(px, py, px + Math.cos(b) * w * 0.5, py + Math.sin(b) * w * 0.5, px + Math.cos(b) * w, py + Math.sin(b) * w + 1.5, 2.6 * s, 0.2, col); } } } }
  function mushrooms(x, y, q) { const c = pick(q, T.night ? [['#2e8a8c', '#7fe0d4', '#bfeee4'], ['#5c5a9c', '#a8a0e0', '#dcd6f4']] : [['#7c4a24', '#b8814a', '#e8d8b8'], ['#8a3a20', '#c0603a', '#ead6bc'], ['#8c7450', '#cbb28a', '#efe4cc']]); for (const [dx, dy, s] of [[0, 0, 1], [10, 4, 0.66], [-9, 5, 0.52], [4, 8, 0.4]]) { const px = x + dx, py = y + dy, top = py - 11 * s; if (GLOW) GLOW.push([px, top, 20 * s]); oval(px + 4, py + 2, 8 * s, 2.8 * s, 'rgba(0,18,8,.4)'); taper(px, py, px - 1, py - 5 * s, px + 1, top, 4.4 * s, 3 * s, lg(px - 3, 0, px + 3, 0, [[0, c[2]], [1, '#8a8478']])); shape(() => { g.moveTo(px - 9 * s, top + 1); g.bezierCurveTo(px - 7 * s, top - 10 * s, px + 9 * s, top - 10 * s, px + 11 * s, top + 1); g.quadraticCurveTo(px + s, top + 4 * s, px - 9 * s, top + 1); }, lg(px - 8 * s, top - 8 * s, px + 8 * s, top + 3 * s, [[0, c[1]], [1, c[0]]])); curve(px - 8 * s, top + 1, px + s, top + 4 * s, px + 10 * s, top + 1, c[2], 0.9); oval(px - 3 * s, top - 4 * s, 3 * s, 1.2 * s, 'rgba(255,245,220,.35)', -0.4); } }
  function blossoms(x, y, q) { const c = pick(q, T.night ? [['#b8c8f0', '#8ea0d8'], ['#c0a8ec', '#9482cc']] : [['#fbf6e8', '#d8cfc0'], ['#eeb0c4', '#c8809c'], ['#f2d466', '#cca636'], ['#c2b2ec', '#9886cc']]); for (let i = 0; i < 12; i++) oval(x + (q() - 0.5) * 36, y + 3 + (q() - 0.5) * 18, 4.5, 2, pick(q, [T.moss[2], T.moss[3]]), q() * 3); for (let i = 0; i < 7; i++) { const px = x + (q() - 0.5) * 30, py = y + (q() - 0.5) * 17, r = 2 + q() * 1.5, o = q(); curve(px, py + 7, px - 2, py + 3, px, py, T.moss[2], 0.9); for (let k = 0; k < 5; k++) { const a = k * TAU / 5 + o; oval(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.72, r * 0.95, r * 0.55, Math.sin(a) > 0 ? c[1] : c[0], a); } circ(px, py, r * 0.4, '#d89c24'); } }
  // texture of a moss crown: raised cushions with their own light and shade, star moss, fine fronds and spore stalks.
  // Under an icon or its label only the soft cushions are painted, so the desktop stays readable.
  function mossDetail(cx, cy, rx, ry, seed, icons) {
    const q = rng(seed * 13 + 5), busy = (x, y) => icons && U.onIcon(icons, x, y, 10);
    const spot = (d = 0.9) => { const a = q() * TAU, k = Math.sqrt(q()) * d; return [cx - 3 + Math.cos(a) * rx * k, cy - 4 + Math.sin(a) * ry * k]; };
    // fine grain all over
    for (let i = 0, n = rx * ry / 22; i < n; i++) { const [x, y] = spot(0.94), v = q(); circ(x, y, 0.6 + q() * 0.9, v < 0.4 ? 'rgba(8,38,14,.42)' : v < 0.78 ? T.moss[2] + '90' : T.moss[3] + '80'); }
    // cushions, back to front
    const list = []; for (let i = 0, n = Math.round(rx * ry / 420); i < n; i++) { const [x, y] = spot(0.86); list.push([x, y, 6 + q() * q() * 14]); }
    for (const [x, y, r] of list.sort((a, b) => a[1] - b[1])) {
      const quiet = busy(x, y), id = (q() * 1e5) | 0, base = q() < 0.18 ? (T.night ? '#2f6a66' : '#7d8f2a') : pick(q, [T.moss[1], T.moss[1], T.moss[2]]);
      poly(blob(x + 2.5, y + 3.5, r, r * 0.68, id, 0.28, 18), 'rgba(4,26,10,.36)'); poly(blob(x, y, r, r * 0.68, id, 0.28, 18), base + (quiet ? '90' : 'e8'));
      rad(x - r * 0.3, y - r * 0.3, r * 0.85, [[0, T.moss[3] + (quiet ? '40' : '90')], [1, T.moss[3] + '00']], 0.7);
      if (quiet) continue;
      for (let k = 0; k < r * 3.2; k++) { const a = q() * TAU, d = Math.sqrt(q()), px = x + Math.cos(a) * r * d, py = y + Math.sin(a) * r * 0.68 * d, up = Math.cos(a) + Math.sin(a) < -0.2; circ(px, py, 0.6 + q() * 0.8, up ? T.moss[3] : q() < 0.5 ? T.moss[2] : T.moss[0]); }
      for (let k = 0; k < r * 0.9; k++) { const a = q() * TAU; sprig(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.65, 1.6 + q() * 1.8, Math.sin(a) < 0 ? T.moss[3] + 'd0' : T.moss[0], 1); }
    }
    // star moss rosettes
    for (let i = 0, n = rx * ry / 380; i < n; i++) { const [x, y] = spot(); if (busy(x, y)) continue; const r = 2.4 + q() * 2.6, o = q() * TAU, c = pick(q, [T.moss[2], T.moss[3], T.moss[3]]); circ(x + 1, y + 1.4, r * 0.8, 'rgba(4,26,10,.35)'); for (let k = 0; k < 6; k++) { const a = o + k * TAU / 6; line([[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.75]], c, 1.1); } circ(x, y, 0.9, T.moss[0]); }
    // little stands of spore capsules
    for (let i = 0, n = Math.max(2, rx * ry / 2600); i < n; i++) { const [x, y] = spot(0.82); if (busy(x, y) || busy(x, y - 12)) continue; for (let k = 0; k < 6; k++) { const px = x + (q() - 0.5) * 16, py = y + (q() - 0.5) * 7, ex = px + (q() - 0.5) * 6, ey = py - 6 - q() * 6; line([[px + 2, py + 1], [ex + 5, py - 1]], 'rgba(4,26,10,.28)', 0.9); curve(px, py, px, (py + ey) / 2, ex, ey, T.night ? '#8fb4a8' : '#b09a4a', 0.9); oval(ex, ey - 1, 1.2, 2, T.night ? '#cfeee4' : q() < 0.5 ? '#d8b45a' : '#a8642c', (q() - 0.5) * 0.8); } }
  }
  function mossStone(s, o = {}) {
    const { cx, cy, rx, ry, seed } = s, q = rng(seed * 7 + 1), h = o.h || 32 + Math.min(18, rx * 0.1);
    soft(1, 6, (k) => poly(blob(cx + 40, cy + h + 38, rx * 1.08, ry, seed, 0.14), 'rgba(2,18,22,.5)', k));
    // the foot of the boulder, seen through the water: dimmer and bluer the deeper it goes
    for (const [k, a] of [[1.2, 0.3], [1.12, 0.45], [1.05, 0.62]]) poly(blob(cx + (k - 1) * 40, cy + h + (k - 1) * 90, rx * k, ry * k * 0.97, seed + (k * 90 | 0), 0.2, 34), `rgba(${T.night ? '14,26,66' : '30,88,84'},${a})`);
    path(blob(cx, cy + h, rx * 1.07, ry * 1.06, seed, 0.13, 56)); g.strokeStyle = `rgba(${T.sky},.34)`; g.lineWidth = 3.5; g.stroke(); path(blob(cx + 2, cy + h + 4, rx * 1.15, ry * 1.12, seed + 4, 0.16, 56)); g.strokeStyle = `rgba(${T.sky},.14)`; g.lineWidth = 1.6; g.stroke();
    const top = blob(cx, cy, rx * 0.99, ry * 0.99, seed, 0.1, 56);
    for (let k = h; k >= 0; k -= 3) poly(top.map(([x, y]) => [cx + (x - cx) * (1 + k / h * 0.04), y + k]), T.rock[3]);
    // the sides are a ring of separate faceted rocks, back to front
    const ring = []; let a = -0.25; while (a < Math.PI + 0.25) { const w = 28 + q() * (rx > 120 ? 28 : 18); ring.push([a, w]); a += w * 1.15 / Math.hypot(Math.sin(a) * rx, Math.cos(a) * ry); }
    ring.sort((p, r) => Math.sin(p[0]) - Math.sin(r[0]));
    for (const [an, w] of ring) rock(cx + Math.cos(an) * rx * 0.94, cy + Math.sin(an) * ry * 0.94 + h * 0.52, w, h * (0.5 + q() * 0.24), (q() * 1e5) | 0, 0.4);
    for (let i = 0; i < ring.length * 0.2; i++) { const an = q() * Math.PI; rock(cx + Math.cos(an) * rx * 1.06, cy + Math.sin(an) * ry * 1.05 + h * 0.9, 6 + q() * 10, 4 + q() * 6, (q() * 1e5) | 0, 0.3); }
    path(blob(cx, cy + h, rx * 1.02, ry * 1.01, seed, 0.1, 56)); g.save(); g.beginPath(); g.rect(cx - 3000, cy + h + ry * 0.2, 6000, 3000); g.clip(); path(blob(cx, cy + h + 5, rx * 1.07, ry * 1.04, seed, 0.12, 56)); g.strokeStyle = `rgba(${T.sky},.55)`; g.lineWidth = 1.5; g.stroke(); g.restore();
    // stone crown, then the moss cushion
    poly(top, lg(cx - rx, cy - ry, cx + rx, cy + ry, [[0, T.rock[0]], [0.6, T.rock[1]], [1, T.rock[2]]]));
    for (let an = 0.05; an < TAU; an += (34 + q() * 26) / ((rx + ry) / 2)) rock(cx + Math.cos(an) * rx * 0.94, cy + Math.sin(an) * ry * 0.93, 8 + q() * 11, 6 + q() * 7, (q() * 1e5) | 0, 0.5);
    const cap = blob(cx - 3, cy - 4, rx * 0.93, ry * 0.91, seed + 9, 0.17, 64);
    poly(cap.map(([x, y]) => [x + 3, y + 7]), 'rgba(8,26,16,.55)');
    poly(cap, rg(cx, cy, Math.max(rx, ry) * 1.15, [[0, T.moss[1]], [0.65, T.moss[1]], [1, T.moss[0]]], cx - rx * 0.35, cy - ry * 0.4));
    g.save(); path(cap); g.clip();
    for (let i = 0; i < rx * ry / 1500; i++) { const x = cx + (q() - 0.5) * rx * 2, y = cy + (q() - 0.5) * ry * 2, r = 9 + q() * 18; rad(x + 4, y + 6, r, [[0, 'rgba(4,24,10,.34)'], [1, 'rgba(4,24,10,0)']], 0.75); rad(x - 3, y - 4, r, [[0, (q() < 0.2 ? (T.night ? '#3a7a74' : '#8c9a2e') : T.moss[2]) + 'a8'], [1, T.moss[2] + '00']], 0.75); }
    rad(cx - rx * 0.45, cy - ry * 0.55, rx, [[0, T.moss[3] + '40'], [1, T.moss[3] + '00']], ry / rx); mossDetail(cx, cy, rx, ry, seed, o.icons); rad(cx + rx * 0.55, cy + ry * 0.65, rx, [[0, 'rgba(3,24,22,.5)'], [1, 'rgba(3,24,22,0)']], ry / rx);
    g.restore();
    // ragged edge and trailing strands
    for (let i = 0; i < cap.length; i++) { const [x, y] = cap[i], [x2, y2] = cap[(i + 1) % cap.length]; for (let k = 0; k < 2; k++) { const t = q(), px = lerp(x, x2, t) + (q() - 0.5) * 7, py = lerp(y, y2, t) + (q() - 0.5) * 7; sprig(px, py + 2, 2 + q() * 2.4, py < cy ? pick(q, [T.moss[1], T.moss[2], T.moss[2] + 'c0']) : pick(q, [T.moss[0], T.moss[1]]), 1.2); }
      if (y > cy + ry * 0.35 && q() < 0.12) for (let k = 0; k < 2; k++) { const px = x + (q() - 0.5) * 12, len = 8 + q() * h * 0.8; curve(px, y, px + (q() - 0.5) * 9, y + len * 0.6, px + (q() - 0.5) * 7, y + len, T.moss[0], 1.5); for (let d = 3; d < len; d += 3.4) oval(px + (q() - 0.5) * 4.5, y + d, 2.2, 1.3, d < len * 0.4 ? T.moss[1] : T.moss[2] + 'c0', q() * 3); } }
    const free = (x, y) => !(o.icons && U.onIcon(o.icons, x, y, 16));
    let placed = 0; const spots = []; for (let t = 0; t < 120 && placed < (rx > 120 ? 4 : 2); t++) { const an = q() * TAU, d = 0.72 + q() * 0.18, x = cx + Math.cos(an) * rx * d, y = cy + Math.sin(an) * ry * d; if (!free(x, y) || spots.some(([a2, b]) => Math.hypot(a2 - x, b - y) < 90)) continue; spots.push([x, y]); const k = placed % 4; if (k === 0) fern(x, y, 0.65 + q() * 0.3, q); else if (k === 1) mushrooms(x, y, q); else if (k === 2) blossoms(x, y, q); else rock(x, y, 8 + q() * 7, 5 + q() * 4, (q() * 999) | 0, 0.8); placed++; }
  }
  function lotus(x, y, s, kind) {
    const C = { pink: ['#a84470', '#df8aaa', '#fbe2e8'], white: ['#9fb0b4', '#e2e8e2', '#fdfcf4'], yellow: ['#b48220', '#e6c256', '#faeeb8'], violet: ['#5c4c98', '#9c8ccc', '#e2dcf4'] }[kind];
    if (HALO) HALO.push([x, y - s * 0.3, s * 1.9]);
    soft(1, 3, (c) => oval(x + 8, y + s * 0.35, s, s * 0.4, 'rgba(0,28,18,.42)', 0, c));
    const petal = (a, l, w, base, tip) => { const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l * 0.55 - l * 0.34, px = -Math.sin(a) * w, py = Math.cos(a) * w * 0.55, mx = lerp(x, ex, 0.52), my = lerp(y, ey, 0.52) - 1; shape(() => { g.moveTo(x, y); g.bezierCurveTo(x + px * 0.8, y + py * 0.8, mx + px, my + py, ex, ey); g.bezierCurveTo(mx - px, my - py, x - px * 0.8, y - py * 0.8, x, y); }, lg(x, y, ex, ey, [[0, base], [0.45, base], [1, tip]])); };
    for (const [n, l, off, w, base, tip] of [[8, 1.05, 0, 0.34, C[1], C[1]], [6, 0.72, 0.4, 0.3, C[1], C[2]]]) { const A = Array.from({ length: n }, (_, i) => i / n * TAU + off).sort((a, b) => Math.sin(a) - Math.sin(b)); for (const a of A) petal(a, s * l, s * w, base, tip); }
    oval(x, y - s * 0.3, s * 0.2, s * 0.12, '#f2c23c');
  }
  function pad(x, y, r, seed, flower) {
    const q = rng(seed), notch = q() * TAU, ry = r * 0.76, k0 = (q() * 3) | 0;
    const C = T.night ? [['#3c8474', '#215c58', '#12383c'], ['#347a80', '#1c525e', '#102f40'], ['#4a8a68', '#28604a', '#143a30']][k0] : [['#8cae48', '#4e8434', '#2a5628'], ['#6ea254', '#38763e', '#1e4c30'], ['#a8ac44', '#688630', '#3a5624']][k0];
    const outline = (dx, dy, k) => { g.moveTo(x + dx, y + dy); for (let i = 0; i <= 52; i++) { const a = notch + 0.13 + i / 52 * (TAU - 0.26), w = 1 + Math.sin(a * 5 + seed) * 0.022 + Math.sin(a * 13) * 0.01; g.lineTo(x + dx + Math.cos(a) * r * k * w, y + dy + Math.sin(a) * ry * k * w); } };
    soft(1, 3, (c) => oval(x + 22, y + 32, r * 0.96, ry * 0.94, 'rgba(2,24,28,.32)', 0, c));
    shape(() => outline(0, 2.5, 1.045), `rgba(${T.sky},.22)`); shape(() => outline(0, 2.4, 1), '#2c3a20'); shape(() => outline(0, 0, 1), rg(x, y, r * 1.1, [[0, C[0]], [0.62, C[1]], [1, C[2]]], x - r * 0.35, y - ry * 0.4));
    g.save(); g.beginPath(); outline(0, 0, 1); g.closePath(); g.clip();
    for (let i = 0; i < 2; i++) rad(x + (q() - 0.5) * r * 2, y + (q() - 0.5) * ry * 2, r * (0.15 + q() * 0.3), [[0, q() < 0.4 ? 'rgba(150,100,40,.26)' : q() < 0.6 ? 'rgba(10,50,30,.25)' : 'rgba(210,230,120,.2)'], [1, 'rgba(0,0,0,0)']], 0.76);
    const nv = 7; for (let i = 0; i < nv; i++) { const a = notch + 0.3 + i / (nv - 1) * (TAU - 0.6) + (q() - 0.5) * 0.12, bend = 0.1, mx = x + Math.cos(a + bend) * r * 0.52, my = y + Math.sin(a + bend) * ry * 0.52, ex = x + Math.cos(a) * r * 0.97, ey = y + Math.sin(a) * ry * 0.97; taper(x, y, mx, my, ex, ey, r * 0.034, 0.3, 'rgba(206,226,150,.34)'); }
    if (q() < 0.5) { const a = q() * TAU, px = x + Math.cos(a) * r * 0.93, py = y + Math.sin(a) * ry * 0.93; rad(px, py, r * 0.34, [[0, 'rgba(160,108,36,.8)'], [0.6, 'rgba(180,150,50,.45)'], [1, 'rgba(180,150,50,0)']], 0.8); circ(px - 2, py - 1, 1.6, '#4a3418'); }
    g.restore();
    g.beginPath(); g.ellipse(x, y, r * 0.975, ry * 0.975, 0, Math.PI * 0.95, Math.PI * 1.65); g.strokeStyle = 'rgba(225,245,190,.3)'; g.lineWidth = 1.2; g.stroke();
    if (flower) lotus(x + r * 0.15, y - ry * 0.1, r * 0.62, flower);
  }
  function reed(x, y, h, lean, col) { const mx = x + lean * 0.1, my = y - h * 0.68, ex = x + lean * 1.2, ey = y - h; taper(x, y, mx, my, ex, ey, 5.2, 0.2, col); curve(x - 1, y, mx - 1, my, ex, ey, 'rgba(220,240,150,.3)', 0.8); }
  function cattail(x, y, h, lean) { taper(x, y, x, y - h * 0.5, x + lean, y - h, 3.4, 2, T.bank[2]); g.save(); g.translate(x + lean, y - h); g.rotate(lean / h * 1.4); const c = T.night ? ['#6a5474', '#41304c', '#221a30'] : ['#9c6a3a', '#6a421f', '#34200f']; g.fillStyle = lg(-5, 0, 5, 0, [[0, c[0]], [0.45, c[1]], [1, c[2]]]); g.beginPath(); g.roundRect(-4.8, 0, 9.6, 34, 4.8); g.fill(); const q = rng(x | 0); for (let i = 0; i < 60; i++) circ((q() - 0.5) * 8, 3 + q() * 28, 0.7, q() > 0.5 ? 'rgba(255,215,160,.3)' : 'rgba(20,10,0,.4)'); line([[0, 0], [0.5, -13]], '#b8a060', 1.4); g.restore(); }
  function iris(x, y, h, kind) { const C = { violet: ['#4a3c8c', '#8474bc', '#bcb0e4'], yellow: ['#a87c14', '#dcb832', '#f4e290'], white: ['#a8b2b4', '#e4e8e0', '#fcfbf2'] }[kind]; taper(x, y, x - 4, y - h * 0.5, x, y - h, 3.6, 2, T.bank[2]); const ty = y - h; const petal = (cx, cy, ex, ey, w) => { const dx = ex - x, dy = ey - ty, L = Math.hypot(dx, dy) || 1, px = -dy / L * w, py = dx / L * w; shape(() => { g.moveTo(x, ty); g.bezierCurveTo(cx + px, cy + py, ex + px * 0.9, ey + py * 0.9, ex, ey); g.bezierCurveTo(ex - px * 0.9, ey - py * 0.9, cx - px, cy - py, x, ty); }, lg(x, ty, ex, ey, [[0, C[2]], [0.35, C[1]], [1, C[0]]])); curve(x, ty, cx, cy, ex, ey, 'rgba(255,250,220,.35)', 0.7); }; petal(x - 5, ty - 14, x - 3, ty - 19, 6); petal(x + 6, ty - 13, x + 6, ty - 17, 5); petal(x - 12, ty - 4, x - 16, ty + 9, 8); petal(x + 12, ty - 4, x + 17, ty + 8, 8); petal(x, ty + 5, x + 2, ty + 15, 6); curve(x, ty, x - 8, ty - 1, x - 11, ty + 4, '#e8b422', 1.8); curve(x, ty, x + 8, ty - 1, x + 12, ty + 4, '#e8b422', 1.8); }
  function tuft(x, y, s, seed, part) {
    const q = rng(seed), on = (k) => part == null || part === k;
    if (on('base')) rad(x + 14, y + 6, 78 * s, [[0, 'rgba(2,22,16,.55)'], [1, 'rgba(2,22,16,0)']], 0.28);
    for (let i = 0; i < 42; i++) { const px = x + (q() - 0.5) * 100 * s, py = y + (q() - 0.5) * 14, h = (36 + q() * 96) * s, l = (q() - 0.5) * 44 * s, col = pick(q, T.bank); if (on(i % 2)) reed(px, py, h, l, col); }
    for (let i = 0; i < 4; i++) { const px = x + (q() - 0.5) * 80 * s, h = (96 + q() * 66) * s, l = (q() - 0.5) * 22; if (on(0)) cattail(px, y, h, l); }
    if (seed % 2) for (let i = 0; i < 3; i++) { const px = x + (q() - 0.5) * 100 * s, h = (46 + q() * 36) * s, k = pick(q, ['violet', 'yellow', 'white']); if (on(1)) iris(px, y + 4, h, k); }
    for (let i = 0; i < 18; i++) { const px = x + (q() - 0.5) * 110 * s, h = (14 + q() * 30) * s, l = (q() - 0.5) * 22, col = pick(q, T.bank); if (on(1)) reed(px, y + 6, h, l, col); }
    for (let i = 0; i < 7; i++) { const px = x + (q() - 0.5) * 124 * s, py = y + 7 + q() * 8, rx = 7 + q() * 12, ry = 5 + q() * 6, sd = (q() * 999) | 0; if (on(1)) rock(px, py, rx, ry, sd); }
  }
  function bank(pts, seed, density) {
    const q = rng(seed); soft(1, 6, (k) => poly(pts.map(([x, y]) => [x + 36, y + 42]), 'rgba(2,18,22,.55)', k)); poly(pts.map(([x, y]) => [x, y + 22]), T.rock[3]);
    path(pts.map(([x, y]) => [x, y + 26])); g.strokeStyle = `rgba(${T.sky},.3)`; g.lineWidth = 3; g.stroke(); poly(pts, T.bank[0]);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    g.save(); path(pts); g.clip(); for (let i = 0; i < density; i++) rad(lerp(x0, x1, q()), lerp(y0, y1, q()), 14 + q() * 34, [[0, pick(q, [T.moss[1], T.moss[2], T.moss[0], T.bank[1]]) + 'b0'], [1, T.bank[0] + '00']], 0.75); for (let i = 0; i < density * 5; i++) sprig(lerp(x0, x1, q()), lerp(y0, y1, q()), 2 + q() * 4, pick(q, [T.moss[0], T.moss[1], T.bank[2], T.moss[2] + 'a0']), 1.1); g.restore();
    for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; const len = Math.hypot(bx - ax, by - ay); for (let d = 0; d < len; d += 26 + q() * 26) { const x = lerp(ax, bx, d / len), y = lerp(ay, by, d / len); if (x < -20 || x > 1940 || y < -20 || y > 1052) continue; const r = 13 + q() * 21; rock(x, y + 5, r, r * 0.64, (q() * 99999) | 0, 0.65); } }
    for (let i = 0; i < density / 3; i++) { const x = lerp(x0, x1, q()), y = lerp(y0, y1, q()); let inside = false; for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) if ((pts[a][1] > y) !== (pts[b][1] > y) && x < (pts[b][0] - pts[a][0]) * (y - pts[a][1]) / (pts[b][1] - pts[a][1]) + pts[a][0]) inside = !inside; if (inside) reed(x, y, 18 + q() * 34, (q() - 0.5) * 30, pick(q, T.bank)); }
  }
  function bigLeaf(x, y, r, col, hi) { taper(x - 4, y + r, x - 7, y + r * 0.4, x, y, 5, 3, T.bank[1]); const q = rng((x * 7) | 0); rad(x + 10, y + 16, r * 1.2, [[0, 'rgba(2,20,12,.5)'], [1, 'rgba(2,20,12,0)']], 0.6); const p = () => { g.moveTo(x - r, y + 2); g.bezierCurveTo(x - r * 0.8, y - r * 0.75, x + r * 0.4, y - r * 0.8, x + r * 1.15, y - r * 0.12); g.bezierCurveTo(x + r * 0.5, y + r * 0.62, x - r * 0.7, y + r * 0.65, x - r, y + 2); }; shape(p, lg(x - r, y - r * 0.6, x + r * 0.6, y + r * 0.6, [[0, hi], [0.55, col], [1, T.bank[0]]])); curve(x - r * 0.9, y + 2, x, y - 2, x + r * 1.1, y - r * 0.12, 'rgba(215,240,160,.4)', 1.3); for (let i = 0; i < 6; i++) { const t = -0.6 + i * 0.26; for (const s of [-1, 1]) curve(x + t * r, y, x + (t + 0.16) * r, y + s * r * 0.2, x + (t + 0.34) * r, y + s * r * (0.42 - Math.abs(t) * 0.18), 'rgba(215,240,160,.2)', 0.8); } }
  function sunkRock(x, y, r, s) { rock(x, y, r, r * 0.64, s * 131, 1); rock(x + r * 0.8, y + r * 0.3, r * 0.42, r * 0.28, s * 77, 0.8); rock(x - r * 0.85, y + r * 0.22, r * 0.3, r * 0.2, s * 53, 0.6); }
  function sunkLog(x, y, len, a) {
    g.save(); g.translate(x, y); g.rotate(a); oval(14, 30, len * 0.54, 30, 'rgba(5,22,24,.35)'); const q = rng(8);
    taper(-60, -16, -76, -48, -98, -68, 17, 7, '#5a3f2a'); taper(40, 16, 48, 48, 70, 62, 15, 6, '#46301f');
    const trunk = () => { g.moveTo(-len / 2, -22); g.bezierCurveTo(-len / 6, -31, len / 5, -24, len / 2, -27); g.lineTo(len / 2, 27); g.bezierCurveTo(len / 5, 24, -len / 6, 31, -len / 2, 21); g.lineTo(-len / 2 - 14, 8); g.lineTo(-len / 2 + 4, 1); g.lineTo(-len / 2 - 10, -9); };
    shape(trunk, lg(0, -28, 0, 28, [[0, '#a87e52'], [0.45, '#6e4c30'], [1, '#2e2016']]));
    for (let i = 0; i < 90; i++) { const px = -len / 2 + 8 + q() * (len - 50), py = -24 + q() * 48; curve(px, py, px + 16, py + (q() - 0.5) * 5, px + 20 + q() * 40, py + (q() - 0.5) * 3, q() > 0.35 ? 'rgba(30,18,8,.5)' : 'rgba(230,195,140,.28)', 0.8 + q()); }
    oval(len / 2 - 2, 0, 15, 27, '#4a3220'); oval(len / 2 - 2, 0, 12, 23.5, '#b89264'); for (let k = 1; k < 6; k++) { g.beginPath(); g.ellipse(len / 2 - 2 - k * 0.4, k * 0.5, 12 - k * 2, 23.5 - k * 3.9, 0, 0, TAU); g.strokeStyle = 'rgba(100,66,34,.75)'; g.lineWidth = 0.9; g.stroke(); } line([[len / 2 - 2, 0], [len / 2 + 5, -17]], '#4a3220', 1.2);
    mossPatch(-len * 0.28, -17, 52, 13, 3); mossPatch(len * 0.04, -21, 40, 10, 4); mossPatch(len * 0.28, -16, 24, 8, 6);
    g.restore();
  }
  function sunkLantern(x, y) {
    g.save(); g.translate(x, y); g.rotate(1.9); oval(26, 10, 58, 142, 'rgba(4,22,22,.36)');
    const stone = (w) => lg(-w, 0, w, 0, [[0, '#a9b2a2'], [0.4, '#7c877c'], [1, '#43524e']]); const q = rng(4);
    const grain = () => { for (let i = 0; i < 70; i++) circ((q() - 0.5) * 90, -100 + q() * 205, 0.6 + q() * 1.5, q() > 0.5 ? 'rgba(235,238,215,.22)' : 'rgba(14,28,26,.34)'); };
    shape(() => { g.moveTo(-34, 84); g.quadraticCurveTo(0, 76, 34, 84); g.lineTo(46, 106); g.quadraticCurveTo(0, 116, -46, 106); }, stone(46));
    shape(() => { g.moveTo(-15, 4); g.quadraticCurveTo(-11, 42, -19, 82); g.lineTo(19, 82); g.quadraticCurveTo(11, 42, 15, 4); }, stone(19));
    shape(() => { g.moveTo(-40, -10); g.lineTo(40, -10); g.quadraticCurveTo(30, 6, 17, 7); g.lineTo(-17, 7); g.quadraticCurveTo(-30, 6, -40, -10); }, stone(40));
    shape(() => { g.roundRect(-27, -60, 54, 50, 4); }, stone(27));
    shape(() => { g.roundRect(-14, -52, 28, 32, 13); }, rg(0, -36, 22, [[0, '#e8dcae'], [0.6, '#b89c60'], [1, '#5c5436']])); line([[0, -52], [0, -20]], '#47524c', 2.4); line([[-14, -36], [14, -36]], '#47524c', 2.4);
    shape(() => { g.moveTo(-68, -56); g.quadraticCurveTo(-38, -66, -22, -94); g.lineTo(22, -94); g.quadraticCurveTo(38, -66, 68, -56); g.quadraticCurveTo(34, -64, 0, -60); g.quadraticCurveTo(-34, -64, -68, -56); }, stone(60));
    for (const k of [-0.55, 0, 0.55]) curve(k * 20, -92, k * 40, -72, k * 90, -61, 'rgba(18,34,30,.45)', 1.4);
    shape(() => { g.moveTo(0, -118); g.bezierCurveTo(18, -106, 12, -94, 0, -94); g.bezierCurveTo(-12, -94, -18, -106, 0, -118); }, stone(14));
    grain(); mossPatch(-14, 98, 30, 11, 8); mossPatch(26, -66, 24, 8, 12); mossPatch(-8, 40, 11, 22, 15);
    g.restore();
  }
  function weed(x, y, n, l, s) { const q = rng(s | 0); for (let i = 0; i < n; i++) { const bx = x + (q() - 0.5) * l * 0.9, by = y + (q() - 0.5) * l * 0.25, len = l * (0.55 + q() * 0.75), sway = (q() - 0.5) * 46, tx = bx + sway + 14, ty = by - len, col = pick(q, T.night ? ['#17525c', '#206c62', '#1b4a70'] : ['#2f7a34', '#4c9636', '#6fae38', '#25644a']); curve(bx, by, bx - sway * 0.4, by - len * 0.6, tx, ty, col, 3.5); for (let k = 0.2; k < 1; k += 0.14) { const u = 1 - k, px = u * u * bx + 2 * u * k * (bx - sway * 0.4) + k * k * tx, py = u * u * by + 2 * u * k * (by - len * 0.6) + k * k * ty; oval(px - 6, py, 7, 2.4, col, 0.55); oval(px + 6, py - 3, 7, 2.4, col, -0.55); } } }
  function snail(x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); oval(3, 4, 10, 7, 'rgba(5,20,20,.3)'); oval(6, 2, 9, 3, '#cdb89a'); circ(-1, -1, 8, '#7a5230'); circ(-1.5, -1.5, 5, '#a87844'); circ(-2, -2, 2.4, '#5a3a22'); g.restore(); }
  function crayfish(x, y, a) { g.save(); g.translate(x, y); g.rotate(a); const c = T.night ? '#6a4a78' : '#b4502e', d = T.night ? '#4a3460' : '#85361f'; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) line([[-4 + i * 5, s * 5], [-8 + i * 6, s * 15], [-4 + i * 7, s * 19]], d, 2); line([[13, s * 6], [23, s * 15], [29, s * 13]], c, 4); oval(34, s * 12, 9, 5.5, c, s * -0.3); line([[36, s * 12], [43, s * 11]], d, 2); curve(18, s * 2, 38, s * 4, 52, s * 22, d, 1.2); } for (let i = 0; i < 4; i++) oval(-9 - i * 6, 0, 5, 7 - i, i % 2 ? c : d); oval(-33, 0, 5, 8, c); oval(6, 0, 15, 8.5, c); oval(5, -2.5, 10, 3, 'rgba(255,210,170,.35)'); circ(19, -3.5, 2, '#111'); circ(19, 3.5, 2, '#111'); g.restore(); }
  function koi(x, y, L, c1, c2, bend, seed, shadow) {
    const a = 0, alpha = 1;
    const spine = (t) => [lerp(L * 0.5, -L * 0.5, t), Math.sin(t * 3.4) * bend * L * 0.16 * t];
    const wid = (t) => Math.max(0.025, Math.sin(Math.pow(t, 0.62) * Math.PI * 0.93 + 0.09)) * L * 0.145;
    const body = () => { const A = [], B = []; for (let i = 0; i <= 24; i++) { const t = i / 24, [sx, sy] = spine(t), w = wid(t); A.push([sx, sy - w]); B.push([sx, sy + w]); } return [[L * 0.53, 0], ...A, ...B.reverse()]; };
    const fins = (fill) => { const [tx, ty] = spine(0.98); g.fillStyle = fill; g.beginPath(); g.moveTo(tx + 4, ty); g.bezierCurveTo(tx - L * 0.14, ty - L * 0.06, tx - L * 0.22, ty - L * 0.22, tx - L * 0.38, ty - L * 0.17 + bend * 14); g.quadraticCurveTo(tx - L * 0.24, ty + bend * 8, tx - L * 0.34, ty + L * 0.2 + bend * 10); g.bezierCurveTo(tx - L * 0.2, ty + L * 0.2, tx - L * 0.12, ty + L * 0.05, tx + 4, ty); g.fill(); for (const s of [-1, 1]) for (const [t, k] of [[0.3, 1], [0.65, 0.55]]) { const [fx, fy] = spine(t); g.beginPath(); g.moveTo(fx + 4, fy + s * wid(t) * 0.8); g.quadraticCurveTo(fx - L * 0.02 * k, fy + s * (wid(t) + L * 0.2 * k), fx - L * 0.2 * k, fy + s * (wid(t) + L * 0.15 * k)); g.quadraticCurveTo(fx - L * 0.1 * k, fy + s * wid(t), fx - L * 0.1 * k, fy + s * wid(t) * 0.7); g.fill(); } };
    if (shadow) { g.save(); g.translate(x, y); g.globalAlpha = 0.3; poly(body(), '#021a1e'); fins('#021a1e'); g.restore(); return; }
    g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 0.72 * alpha; fins(c2); g.globalAlpha = 0.3 * alpha; for (let i = -2; i <= 2; i++) { const [tx, ty] = spine(1); line([[tx, ty], [tx - L * 0.28, ty + i * L * 0.07 + bend * 9]], '#fff', 0.9); }
    g.globalAlpha = alpha; poly(body(), c1); g.save(); path(body()); g.clip(); const q = rng(seed); for (let i = 0; i < 4; i++) { const [px, py] = spine(0.12 + i * 0.22 + q() * 0.08); poly(blob(px, py + (q() - 0.5) * L * 0.18, L * (0.07 + q() * 0.08), L * (0.06 + q() * 0.07), (q() * 1e5) | 0, 0.4, 18), c2); }
    for (let t = 0.28; t < 0.9; t += 0.075) { const [sx, sy] = spine(t); for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.arc(sx, sy + k * wid(t) * 1.4, L * 0.03, Math.PI * 0.55, Math.PI * 1.45); g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 0.9; g.stroke(); } }
    for (const s of [-1, 1]) line(Array.from({ length: 20 }, (_, i) => { const t = i / 19, [sx, sy] = spine(t); return [sx, sy + s * wid(t) * 0.86]; }), 'rgba(0,20,40,.24)', L * 0.04);
    g.restore(); line(Array.from({ length: 12 }, (_, i) => spine(0.3 + i * 0.045)), 'rgba(255,255,255,.3)', L * 0.024);
    for (const s of [-1, 1]) { circ(L * 0.39, s * L * 0.075, L * 0.028, '#12161c'); circ(L * 0.398, s * L * 0.075 - 1, L * 0.009, '#fff'); curve(L * 0.5, s * 3, L * 0.57, s * 6, L * 0.58, s * 12, c1, 1.4); }
    g.restore();
  }
  function frog(x, y, s, k, a, croak = false, jump = false) {
    const [back, flank, spot, belly, eye] = FROGS[k], q = rng(k * 31 + 4);
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s);
    const toes = (px, py, dir, n, len, spread, web) => { const tips = Array.from({ length: n }, (_, i) => { const b = dir + (i - (n - 1) / 2) * spread, l = len * (1 - Math.abs(i - (n - 1) * 0.6) * 0.13); return [px + Math.cos(b) * l, py + Math.sin(b) * l]; }); if (web) poly([[px, py], ...tips.map(([tx, ty]) => [lerp(px, tx, 0.82), lerp(py, ty, 0.82)])], flank + 'a8'); for (const [tx, ty] of tips) { taper(px, py, (px + tx) / 2, (py + ty) / 2, tx, ty, 2.2, 0.9, back); circ(tx, ty, 0.9, belly); } };
    for (const m of [-1, 1]) {
      if (jump) {
        toes(-37, m * 11, Math.PI - m * 0.12, 5, 13, 0.2, true);
        taper(-24, m * 13, -30, m * 11, -37, m * 11, 5, 3.2, flank);
        taper(-10, m * 5, -18, m * 13, -26, m * 13, 10, 5, lg(-10, m * 5, -24, m * 13, [[0, back], [1, flank]]));
        for (const t of [0.3, 0.6]) line([[lerp(-10, -26, t) - 2, m * (5 + 8 * t) - 3], [lerp(-10, -26, t) + 1, m * (5 + 8 * t) + 3]], spot + 'c0', 1.9);
        taper(6, m * 7, 13, m * 13, 20, m * 12, 6, 3, flank); toes(20, m * 12, m * 0.2, 4, 8, 0.4, false);
        continue;
      }
      // folded hind leg: foot, shin forward, thigh back
      toes(-17, m * 17.5, m * 0.62, 5, 13, 0.25, true);
      taper(-1, m * 15, -10, m * 20, -18, m * 17, 6, 3.4, flank);
      taper(-11, m * 5, -9, m * 17, 2, m * 15.5, 10.5, 5, lg(-10, m * 5, 0, m * 17, [[0, back], [1, flank]]));
      for (const t of [0.35, 0.58, 0.8]) { const px = lerp(-11, 2, t * t), py = m * (5 + 12 * Math.sin(t * 2)); line([[px - 3, py - m * 2], [px + 1, py + m * 3.4]], spot + 'c0', 1.9); }
      curve(-10, m * 6, -8, m * 14, 0, m * 13.5, 'rgba(255,250,205,.28)', 1.1);
      // front leg
      taper(6, m * 7, 5, m * 15, 12, m * 15, 6, 3, flank); toes(12, m * 15, m * 0.35, 4, 8, 0.42, false);
    }
    const bodyPath = () => { g.moveTo(23, 0); g.bezierCurveTo(22, -5, 16, -9.5, 9, -10); g.bezierCurveTo(2, -12.5, -8, -10.5, -16, -4.5); g.quadraticCurveTo(-20, 0, -16, 4.5); g.bezierCurveTo(-8, 10.5, 2, 12.5, 9, 10); g.bezierCurveTo(16, 9.5, 22, 5, 23, 0); };
    if (croak) for (const m of [-1, 1]) { circ(12, m * 11, 7.5, rg(12, m * 11, 8, [[0, 'rgba(250,244,214,.92)'], [0.7, belly + 'b8'], [1, belly + '60']], 10, m * 9)); }
    g.beginPath(); bodyPath(); g.strokeStyle = 'rgba(14,22,6,.42)'; g.lineWidth = 2.6; g.stroke();
    shape(bodyPath, flank);
    g.save(); g.beginPath(); bodyPath(); g.clip();
    const lx = Math.cos(-2.35 - a) * 5, ly = Math.sin(-2.35 - a) * 5;
    oval(1, 0, 24, 8.6, rg(0, 0, 24, [[0, back], [0.65, back], [1, flank]], lx, ly));
    for (let i = 0; i < 15; i++) { const px = -15 + q() * 29, py = (q() - 0.5) * 19, r = 1 + q() * 2.4; poly(blob(px, py, r * 1.35, r * 1.05, (q() * 999) | 0, 0.4, 10), 'rgba(222,228,150,.32)'); poly(blob(px, py, r, r * 0.75, (q() * 999) | 0, 0.4, 10), spot + 'd0'); }
    for (let i = 0; i < 90; i++) circ(-17 + q() * 38, (q() - 0.5) * 22, 0.45, q() > 0.5 ? 'rgba(255,245,200,.3)' : 'rgba(10,20,0,.3)');
    curve(-15, 0, 0, 0.5, 21, 0, 'rgba(226,232,150,.3)', 1.2);
    for (const m of [-1, 1]) { curve(10, m * 6.4, -1, m * 8.4, -15, m * 3.4, 'rgba(236,218,150,.75)', 1.4); curve(10, m * 7.6, -1, m * 9.6, -15, m * 4.6, 'rgba(10,20,0,.35)', 1); }
    oval(lx * 1.2, ly * 0.9, 9, 3.4, 'rgba(255,255,235,.2)', 0.1);
    g.restore();
    curve(23, -0.4, 20, -6.6, 10, -9.2, 'rgba(20,24,4,.4)', 0.9); curve(23, 0.4, 20, 6.6, 10, 9.2, 'rgba(20,24,4,.4)', 0.9);
    for (const m of [-1, 1]) {
      circ(19, m * 2.3, 0.75, '#1a1c0c'); circ(7, m * 8, 2.3, flank); circ(7, m * 8, 1.4, spot + '90');
      oval(13, m * 7, 4.8, 4.1, flank, m * 0.3); oval(13.4, m * 7.6, 3.4, 2.8, eye, m * 0.3); oval(13.7, m * 7.8, 2.6, 1.35, '#120e04', m * 0.3);
      curve(9.4, m * 6.4, 12.5, m * 3.4, 17, m * 5.6, back, 1.7); circ(13 + lx * 0.3, m * 7.6 + ly * 0.3 - 0.4, 0.8, '#fffdf0');
    }
    g.restore();
  }
  function duck(x, y, s, adult) {
    const a = 0;
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); 
    const lx = Math.cos(-2.35 - a), ly = Math.sin(-2.35 - a);
  
    if (adult) {
      const body = () => { g.moveTo(31, 0); g.bezierCurveTo(31, -17, 6, -20, -12, -15); g.quadraticCurveTo(-30, -10, -43, 0); g.quadraticCurveTo(-30, 10, -12, 15); g.bezierCurveTo(6, 20, 31, 17, 31, 0); };
      shape(body, lg(lx * 22, ly * 22, -lx * 22, -ly * 22, [[0, '#ddd8cc'], [0.5, '#a8a298'], [1, '#625c54']]));
      g.save(); g.beginPath(); body(); g.clip(); oval(27, 0, 14, 21, lg(lx * 14 + 24, ly * 14, 24 - lx * 14, -ly * 14, [[0, '#9a5436'], [1, '#4c2418']])); const q = rng(6); for (let i = 0; i < 150; i++) { const px = -26 + q() * 44, py = (q() - 0.5) * 38; line([[px, py], [px - 2.6, py + (q() - 0.5)]], 'rgba(60,54,46,.3)', 0.7); } poly([[-27, -9], [-46, 0], [-27, 9]], '#1c1c1e'); g.restore();
      for (const m of [-1, 1]) {
        const wing = () => { g.moveTo(15, m * 8); g.bezierCurveTo(8, m * 20, -14, m * 17, -35, m * 3); g.bezierCurveTo(-20, m * 3, -2, m * 2.5, 15, m * 8); };
        shape(wing, lg(0, m * 3, -4, m * 17, [[0, '#8c7c68'], [1, '#574a3c']]));
        for (let r = 0; r < 3; r++) for (let i = 0; i < 6 - r; i++) { const px = 9 - i * 6 - r * 4, py = m * (13.4 - r * 3.4 - i * 0.75); g.beginPath(); g.ellipse(px, py, 4.6, 2.3, -m * 0.28, Math.PI * 0.6, Math.PI * 1.4); g.strokeStyle = 'rgba(228,214,188,.55)'; g.lineWidth = 0.8; g.stroke(); }
        taper(-6, m * 13.4, -14, m * 12.4, -21, m * 9.4, 4.6, 3, '#38509c'); curve(-6, m * 16, -15, m * 14.8, -23, m * 11, '#e8e6dc', 1.1); curve(-6, m * 11, -13, m * 10, -19, m * 7.6, '#e8e6dc', 1.1);
        for (let i = 0; i < 3; i++) taper(-14 - i * 3, m * (6 - i), -26, m * (4 - i), -38 - i, m * (1.6 - i * 0.6), 3, 0.3, i % 2 ? '#6a5a48' : '#463a2e');
      }
      curve(-37, -1, -46, -6, -40, -8, '#101012', 2); line([[-36, 4], [-47, 5]], '#d8d4c8', 1.6);
      taper(23, 0, 31, 1, 39, 0, 15, 13, '#1e4a34'); curve(28, -6.8, 25.5, 0, 28, 6.8, '#e8e6da', 2);
      oval(42, 0, 11.5, 8.8, rg(42, 0, 13, [[0, '#4c9a64'], [0.5, '#1e6446'], [1, '#0e2c30']], 42 + lx * 5, ly * 5)); oval(40 + lx * 3, ly * 4, 5, 2.2, 'rgba(150,240,190,.35)', 0.2);
      shape(() => { g.moveTo(50, -5); g.bezierCurveTo(56, -4.5, 59, -4, 64, -3.4); g.quadraticCurveTo(68, 0, 64, 3.4); g.bezierCurveTo(59, 4, 56, 4.5, 50, 5); g.quadraticCurveTo(53, 0, 50, -5); }, lg(52, -5, 56, 5, [[0, '#d8b43c'], [1, '#9c7c1c']])); oval(64.4, 0, 2, 1.5, '#38300c'); circ(55, -1.6, 0.7, '#5c4a10'); circ(55, 1.6, 0.7, '#5c4a10');
      for (const m of [-1, 1]) { circ(46, m * 5.6, 1.6, '#0c0a08'); circ(45.6, m * 5.6 - 0.5, 0.55, '#fff'); }
    } else {
      const fuzz = (px, py, rx, ry, base, seed) => { const q = rng(seed); oval(px, py, rx, ry, base); for (let i = 0; i < 90; i++) { const an = q() * TAU, ex = px + Math.cos(an) * rx * 0.93, ey = py + Math.sin(an) * ry * 0.93; line([[ex, ey], [ex + Math.cos(an) * 2.2 - 1.4, ey + Math.sin(an) * 2.2]], base, 0.9); } for (let i = 0; i < 70; i++) { const an = q() * TAU, d = Math.sqrt(q()) * 0.9; circ(px + Math.cos(an) * rx * d, py + Math.sin(an) * ry * d, 0.6, q() > 0.5 ? 'rgba(255,230,170,.28)' : 'rgba(30,18,6,.28)'); } };
      fuzz(-2, 0, 21, 13, '#6a5230', 5); poly([[-19, -5], [-30, 0], [-19, 5]], '#4c3a20');
      for (const m of [-1, 1]) { rad(-9, m * 7, 7.5, [[0, '#e0c478ee'], [1, '#e0c47800']], 0.6); rad(8, m * 8, 7, [[0, '#e0c478ee'], [1, '#e0c47800']], 0.6); taper(7, m * 8, -2, m * 11, -12, m * 6, 4.5, 0.6, '#4c3a1e'); }
      rad(lx * 7, ly * 6, 13, [[0, 'rgba(255,235,180,.34)'], [1, 'rgba(255,235,180,0)']], 0.7);
      fuzz(21, 0, 10.5, 9.2, '#c8a860', 9); oval(18.5, 0, 9.5, 5, '#523e22'); for (const m of [-1, 1]) { line([[20, m * 5.6], [31, m * 4]], '#4c3a1e', 1.7); circ(26, m * 5.3, 1.7, '#0e0a06'); circ(25.6, m * 5.3 - 0.5, 0.55, '#fff'); }
      taper(29, 0, 33, 0, 38, 0, 6.5, 3.6, '#7c5434'); circ(37.6, 0, 1.7, '#5c3c24');
    }
    g.restore();
  }
  function turtle(x, y, a, s, swing = 0) {
    const skin = '#52622e', dark = '#2a3418';
    g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.globalAlpha = 0.94;
    for (const [bx, by, ex0, ey, ph] of [[18, -19, 31, -33, 0], [18, 19, 25, 35, Math.PI], [-21, -18, -36, -27, Math.PI], [-21, 18, -33, 31, 0]]) { const ex = ex0 + Math.sin(swing + ph) * 7; taper(bx, by, (bx + ex) / 2 + 5, (by + ey) / 2, ex, ey, 13, 8, skin); const an = Math.atan2(ey - by, ex - bx); for (let i = -2; i <= 2; i++) { const b = an + i * 0.33; line([[ex, ey], [ex + Math.cos(b) * 9, ey + Math.sin(b) * 9]], dark, 1.5); } curve(bx, by, (bx + ex) / 2 + 3, (by + ey) / 2, ex, ey, '#c4b84e', 1.3); }
    taper(-32, 0, -41, 1, -49, 2, 7, 0.5, skin);
    taper(28, 0, 38, 1, 47, 0, 14, 12, skin); oval(51, 0, 10.5, 7.6, skin); for (const m of [-1, 1]) { curve(30, m * 4.5, 42, m * 5.4, 55, m * 4.6, '#c8bc54', 1.2); curve(32, m * 2, 41, m * 2.6, 47, m * 1.6, '#c8bc54', 0.8); taper(45, m * 6.2, 49, m * 6.8, 53, m * 5.8, 2.8, 1, '#a8462c'); circ(55.6, m * 4.4, 1.9, '#cdbc48'); circ(56, m * 4.4, 1, '#0e0c04'); }
    const shell = blob(-2, 0, 35, 28, 7, 0.035, 48);
    poly(shell, '#22291a'); poly(blob(-2.5, -0.8, 33, 26, 7, 0.035, 48), rg(-2, 0, 36, [[0, '#6e7a3c'], [0.6, '#44522a'], [1, '#232c18']], -13, -11));
    g.save(); path(shell); g.clip();
    const seam = (p) => { line(p, 'rgba(14,20,8,.62)', 1.3); line(p.map(([px, py]) => [px + 0.9, py + 1.1]), 'rgba(200,205,120,.28)', 0.8); };
    const rim = Array.from({ length: 22 }, (_, i) => { const an = i / 22 * TAU; return [-2 + Math.cos(an) * 27, Math.sin(an) * 20.5]; }); seam([...rim, rim[0]]);
    for (let i = 0; i < 22; i += 1) { const an = i / 22 * TAU; seam([rim[i], [-2 + Math.cos(an) * 36, Math.sin(an) * 29]]); curve(-2 + Math.cos(an + 0.07) * 29, Math.sin(an + 0.07) * 22.5, -2 + Math.cos(an + 0.14) * 31, Math.sin(an + 0.14) * 24, -2 + Math.cos(an + 0.2) * 29, Math.sin(an + 0.2) * 22.5, 'rgba(212,190,80,.45)', 1.2); }
    for (const m of [-1, 1]) { seam([[-27, m * 1], [-20, m * 8], [-10, m * 7], [0, m * 9.5], [11, m * 7], [20, m * 8.5], [24, m * 1]]); for (const px of [-10, 11]) seam([[px, m * 7], [px - 2, m * 20]]); for (const [px, py] of [[-18, 13], [0, 15], [17, 12]]) for (let r = 2; r < 8; r += 2.4) { g.beginPath(); g.ellipse(px, m * py, r, r * 0.6, 0, 0, TAU); g.strokeStyle = 'rgba(205,192,95,.2)'; g.lineWidth = 0.7; g.stroke(); } }
    for (const px of [-14, -2, 10]) seam([[px, -8], [px + 2, 0], [px, 8]]);
    oval(-11, -11, 16, 6, 'rgba(255,255,225,.17)', -0.35);
    g.restore(); g.globalAlpha = 0.16; poly(shell, `rgb(${T.tint})`); g.restore();
  }
  function insectWing(len, w) { const p = () => { g.moveTo(0, 0); g.bezierCurveTo(len * 0.3, -w * 0.9, len * 0.8, -w, len, -w * 0.15); g.bezierCurveTo(len * 0.9, w * 0.8, len * 0.35, w * 0.7, 0, 0); }; shape(p, lg(0, 0, len, 0, [[0, 'rgba(235,225,190,.42)'], [0.4, 'rgba(215,240,250,.3)'], [1, 'rgba(240,250,255,.46)']])); g.beginPath(); p(); g.strokeStyle = 'rgba(70,100,110,.55)'; g.lineWidth = 0.6; g.stroke(); line([[0, 0], [len * 0.55, -w * 0.25], [len * 0.95, -w * 0.18]], 'rgba(60,85,95,.55)', 0.6); line([[0, 0], [len * 0.5, w * 0.2], [len * 0.85, w * 0.28]], 'rgba(60,85,95,.4)', 0.5); for (let i = 1; i < 8; i++) { const px = len * i / 8.4; line([[px, -w * 0.62], [px + len * 0.05, w * 0.4]], 'rgba(70,100,110,.24)', 0.45); } oval(len * 0.82, -w * 0.58, 2.2, 0.8, 'rgba(40,40,30,.65)', 0.15); }
  function dragonfly(c, hi, fore = 1, hind = 1, ghost = false) {
    for (const [px, ang, len, k] of [[-1, -1.9, 28, hind], [-1, 1.9, 28, hind], [4, -1.42, 31, fore], [4, 1.42, 31, fore]]) {
      g.save(); g.translate(px, ang < 0 ? -2.4 : 2.4); g.rotate(ang); if (ang > 0) g.scale(1, -1);
      if (ghost) { g.save(); g.globalAlpha = 0.16; g.rotate(-0.16); insectWing(len, 5.6); g.restore(); }
      g.scale(k, 1); insectWing(len, 5.2); g.restore();
    }
    for (const m of [-1, 1]) for (const px of [8, 5, 2]) line([[px, m * 2.4], [px + 1.6, m * 6], [px + 4.6, m * 7]], '#141c18', 0.85);
    // abdomen: ten shaded segments with joints, back markings and a glint
    { const half = (u) => 2.3 - u * 1.1 + Math.max(0, u - 0.8) * 3.2, A = [], B = []; for (let i = 0; i <= 24; i++) { const u = i / 24, px = -1 - u * 39; A.push([px, -half(u)]); B.push([px, half(u)]); }
      poly(A.concat(B.reverse()), lg(0, -2.4, 0, 2.4, [[0, '#0b1418'], [0.22, c], [0.46, hi], [0.62, c], [1, '#0b1418']]));
      for (let i = 1; i < 10; i++) { const px = -1 - i * 3.9, r = half(i / 10) * 0.92; line([[px, -r], [px - 0.5, 0], [px, r]], 'rgba(8,16,24,.5)', 0.6); if (i > 1 && i < 8) oval(px + 1.6, 0, 1.1, r * 0.3, 'rgba(8,16,24,.42)'); }
      line([[-3, -0.9], [-34, -0.6]], 'rgba(255,255,255,.4)', 0.6); }
    line([[-39.4, -1], [-43.6, -2.6]], '#0d171c', 1); line([[-39.4, 1], [-43.6, 2.6]], '#0d171c', 1);
    // thorax: rounded, dark sides, pale shoulder stripes
    oval(3.6, 0, 7.4, 4.7, rg(3.4, -1.2, 7.6, [[0, hi], [0.45, c], [1, '#0e1a18']], 4.6, -1.6));
    curve(-2.6, -2.2, 3.6, -3.4, 9.2, -1.8, 'rgba(232,248,196,.85)', 1.1); curve(-2.6, 2.2, 3.6, 3.4, 9.2, 1.8, 'rgba(232,248,196,.85)', 1.1);
    line([[-3, 0], [9.6, 0]], 'rgba(8,16,16,.6)', 1.1); oval(5, -1.6, 3, 1, 'rgba(255,255,255,.3)', -0.1);
    // big compound eyes meeting on top of the head
    oval(13.6, 0, 1.6, 2.6, '#1a2622');
    for (const m of [-1, 1]) { oval(11.4, m * 2.55, 3.3, 3.15, rg(11.4, m * 2.55, 3.6, [[0, hi], [0.55, c], [1, '#091418']], 10.6, m * 2.55 - 1.3)); oval(10.5, m * 2.55 - 1.2, 1.2, 0.65, 'rgba(255,255,255,.85)', 0.3); circ(12.4, m * 2.9 + 0.6, 0.45, 'rgba(255,255,255,.35)'); }
  }
  // a small shoal fish seen from above: rounded back, silver flanks, side eyes, forked tail; head along +x
  function minnow(L, back, side, dark, bend, shadow) {
    const spine = (t) => [lerp(L * 0.36, -L * 0.4, t), Math.sin(t * 3.1 - 0.4) * bend * L * 0.11 * t];
    const wid = (t) => Math.max(0.02, Math.sin(Math.pow(t, 0.55) * Math.PI * 0.94 + 0.1)) * L * 0.098;
    const body = () => { const A = [], B = []; for (let i = 0; i <= 20; i++) { const t = i / 20, [sx, sy] = spine(t), w = wid(t); A.push([sx, sy - w]); B.push([sx, sy + w]); } return [[L * 0.385, 0], ...A, ...B.reverse()]; };
    const [tx, ty] = spine(1), b = bend * L * 0.05;
    const tail = (f) => { g.beginPath(); g.moveTo(tx + 2, ty); g.quadraticCurveTo(tx - L * 0.08, ty - L * 0.05, tx - L * 0.21, ty - L * 0.13 + b); g.quadraticCurveTo(tx - L * 0.11, ty + b * 0.6, tx - L * 0.21, ty + L * 0.13 + b); g.quadraticCurveTo(tx - L * 0.08, ty + L * 0.05, tx + 2, ty); g.fillStyle = f; g.fill(); };
    const pecs = (f) => { const [px, py] = spine(0.24), w = wid(0.24); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(px + 1, py + s * w * 0.7); g.quadraticCurveTo(px - L * 0.03, py + s * (w + L * 0.09), px - L * 0.12, py + s * (w + L * 0.06)); g.quadraticCurveTo(px - L * 0.06, py + s * w, px - 1, py + s * w * 0.6); g.fillStyle = f; g.fill(); } };
    if (shadow) { poly(body(), '#021a1e'); tail('#021a1e'); return; }
    g.save(); g.globalAlpha = 0.55; tail(side); pecs(side); g.restore();
    line([[tx + 1, ty], [tx - L * 0.18, ty - L * 0.1 + b]], 'rgba(255,255,255,.28)', 0.6); line([[tx + 1, ty], [tx - L * 0.18, ty + L * 0.1 + b]], 'rgba(255,255,255,.28)', 0.6);
    poly(body(), lg(0, -L * 0.1, 0, L * 0.1, [[0, side], [0.2, side], [0.4, back], [0.5, dark], [0.6, back], [0.8, side], [1, side]]));
    g.save(); path(body()); g.clip();
    for (const s of [-1, 1]) line(Array.from({ length: 14 }, (_, i) => { const t = 0.1 + i * 0.058, [sx, sy] = spine(t); return [sx, sy + s * wid(t) * 0.62]; }), 'rgba(235,250,255,.3)', 0.6);
    line(Array.from({ length: 8 }, (_, i) => { const t = 0.08 + i * 0.06, [sx, sy] = spine(t); return [sx, sy - wid(t) * 0.36]; }), 'rgba(255,255,255,.42)', L * 0.022);
    { const [gx, gy] = spine(0.21), w = wid(0.21); g.beginPath(); g.moveTo(gx, gy - w); g.quadraticCurveTo(gx - 1.6, gy, gx, gy + w); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 0.7; g.stroke(); }
    g.restore();
    const [ex, ey] = spine(0.1), ew = wid(0.1);
    for (const s of [-1, 1]) { circ(ex, ey + s * ew * 0.8, L * 0.036, '#dfeae8'); circ(ex + 0.2, ey + s * ew * 0.8, L * 0.024, '#0a1014'); circ(ex - 0.1, ey + s * ew * 0.8 - 0.45, L * 0.009, '#fff'); }
  }
  // a tadpole seen from above: glossy egg body with gold flecks, side eyes, waving finned tail; legs = an older one with hind legs
  function tadpole(kind, ph) {
    const C = [['#6a6644', '#2e2c1c', '#100f08', 'rgba(96,90,58,.5)'], ['#94804c', '#523f22', '#20170a', 'rgba(138,116,68,.46)'], ['#76844a', '#3a4626', '#141a0c', 'rgba(104,118,64,.46)']][kind];
    const N = 16, ctr = [], tw = [], mw = [];
    for (let i = 0; i <= N; i++) { const u = i / N; ctr.push([-3.6 - u * 17.5, Math.sin(ph - u * 4.4) * 3.4 * Math.pow(u, 1.25)]); tw.push(0.35 + Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI), 0.7) * 3.3); mw.push(lerp(2.7, 0.25, u)); }
    const band = (ws) => { const A = [], B = []; ctr.forEach(([x, y], i) => { A.push([x, y - ws[i]]); B.push([x, y + ws[i]]); }); return A.concat(B.reverse()); };
    poly(band(tw), C[3]); poly(band(mw), C[1]); line(ctr.slice(0, 12).map(([x, y]) => [x, y - 0.5]), 'rgba(255,235,190,.18)', 0.7);
    if (kind === 2) for (const s of [-1, 1]) { line([[-2.6, s * 3.2], [-5.8, s * 6.4], [-9.4, s * 5.8]], C[1], 1.4); for (const k of [-0.5, 0, 0.5]) line([[-9.4, s * 5.8], [-11.4, s * (5.8 + k * 2.2)]], C[1], 0.6); }
    const f = rg(0.2, 0, 7.4, [[0, C[0]], [0.55, C[1]], [1, C[2]]], 1.8, -1.9);
    oval(-2.4, 0, 4.4, 3.9, f); oval(0.6, 0, 6.2, 4.9, f);
    oval(-0.4, 2.8, 3.6, 1.2, 'rgba(225,205,140,.2)');
    const q = rng(kind * 7 + 3); for (let i = 0; i < 8; i++) circ(-3 + q() * 7.5, (q() - 0.5) * 6.4, 0.35 + q() * 0.3, 'rgba(232,212,140,.4)');
    oval(1.4, -2, 2.8, 1.15, 'rgba(255,250,225,.34)', -0.15);
    for (const s of [-1, 1]) { circ(3.7, s * 3.05, 1.6, '#c8aa58'); circ(3.9, s * 3.05, 1.08, '#080804'); circ(3.5, s * 3.05 - 0.5, 0.42, '#fff'); }
    oval(6.3, 0, 0.7, 1.5, 'rgba(0,0,0,.38)');
  }
  function butterflyWing(c1, c2) {
      const fore = () => { g.moveTo(1, -3); g.bezierCurveTo(6, -17, 20, -22, 23, -17); g.bezierCurveTo(22, -9, 18, -1, 12, 1); g.quadraticCurveTo(5, 2, 1, -1); };
      const hind = () => { g.moveTo(1, 0); g.bezierCurveTo(10, -1, 18, 4, 16, 11); g.bezierCurveTo(13, 19, 4, 16, 1, 4); };
      for (const [p, ex, ey] of [[hind, 17, 14], [fore, 24, -20]]) { shape(p, rg(0, 0, 28, [[0, '#4a2c14'], [0.2, c1], [0.72, c1], [1, c2]])); g.save(); g.beginPath(); p(); g.clip(); for (let i = -3; i <= 3; i++) curve(1, 0, ex * 0.55 + i * 1.5, ey * 0.5 + i * 3, ex + i * 3.6, ey + i * 4.6, 'rgba(45,24,10,.55)', 0.7); g.beginPath(); p(); g.closePath(); g.strokeStyle = 'rgba(32,18,10,.92)'; g.lineWidth = 4.6; g.stroke(); g.restore(); }
      for (const [px, py] of [[21.2, -16.6], [20.6, -11.5], [18.8, -6.6], [15, 8.5], [12.5, 13], [8.5, 14.2]]) circ(px, py, 0.75, '#f4ecd8');
      curve(0.5, -9, 5, -17, 9, -19, '#22160e', 0.8); circ(9, -19, 1.1, '#22160e');
  }
  function butterflyBody() {
    oval(0, 4.5, 1.7, 7, '#2c1e14'); oval(0, -3.5, 2.2, 4, '#3a2a1c'); circ(0, -8.5, 2, '#22160e');
  }
  function heronBody() {
    for (let i = -3; i <= 3; i++) taper(-28, i * 2.5, -44, i * 3.4, -54 - (3 - Math.abs(i)) * 3, i * 3, 7, 0.4, i % 2 ? '#3c4654' : '#566272');
    const body = () => { g.moveTo(32, 0); g.bezierCurveTo(28, -19, -6, -22, -44, -5); g.quadraticCurveTo(-52, 0, -44, 5); g.bezierCurveTo(-6, 22, 28, 19, 32, 0); };
    shape(body, lg(-4, -20, 4, 20, [[0, '#b8c2cc'], [0.45, '#8894a4'], [1, '#4a5668']]));
    for (const m of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const px = 17 - i * 8 - r * 5, py = m * (14 - r * 4.6 - i * 1.25); if (px < -42) continue; taper(px + 5, py + m, px - 4, py + m * 1.4, px - 13, py - m * 1.5, 5.4 - r * 0.7, 0.3, r === 0 ? (i > 3 ? '#465264' : '#6a7688') : r === 1 ? '#8a96a8' : '#a4aebc'); curve(px + 5, py + m, px - 4, py + m * 1.4, px - 13, py - m * 1.5, 'rgba(230,238,245,.4)', 0.6); }
    for (let i = -4; i <= 4; i++) taper(12, i * 1.4, -14, i * 3.2, -38 - Math.abs(i) * 2, i * 2.1, 1.8, 0.2, '#ccd4dc');
    for (const m of [-1, 1]) { taper(27, m * 10, 17, m * 16, 3, m * 15.5, 4.6, 0.4, '#2a3240'); }
    rad(8, -3, 24, [[0, 'rgba(196,206,216,.75)'], [1, 'rgba(196,206,216,0)']], 0.42);
  }
  function heronNeck() {
    // one smooth S: a single cubic spine from the shoulders to the head, drawn as a tapered ribbon (no joint, no kink),
    // a darker back-of-neck layer under a pale throat, the black stripe down the front, plumes at the base
    const S = [[26, 0], [46, 12], [56, -16], [80, -9]], N = 28;
    const at = (t) => { const u = 1 - t; return [0, 1].map((i) => u * u * u * S[0][i] + 3 * u * u * t * S[1][i] + 3 * u * t * t * S[2][i] + t * t * t * S[3][i]); };
    const P = Array.from({ length: N + 1 }, (_, i) => at(i / N));
    const ribbon = (w0, w1, dy, fill) => { const L = [], R = []; for (let i = 0; i <= N; i++) { const t = i / N, a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], an = Math.atan2(b[1] - a[1], b[0] - a[0]), w = (w0 + (w1 - w0) * t) / 2, nx = -Math.sin(an) * w, ny = Math.cos(an) * w; L.push([P[i][0] + nx, P[i][1] + ny + dy]); R.push([P[i][0] - nx, P[i][1] - ny + dy]); }
      shape(() => { g.moveTo(L[0][0], L[0][1]); for (const p of L) g.lineTo(p[0], p[1]); for (let i = R.length - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); }, fill); };
    ribbon(14, 8.2, 1.2, '#9aa4b0'); ribbon(11, 6.6, -0.3, '#e4e6e4');
    for (let i = 3; i < 15; i++) { const t = i / N, [x, y] = at(t), [x2, y2] = at(t + 0.02); line([[x + 1.2, y + 0.4], [x2 + 1.2, y2 + 0.4]], '#2c3038', 1.2); } // the front stripe
    for (let i = -2; i <= 2; i++) taper(30, i * 2.5, 40, 6 + i * 3, 47, 9 + i * 3.4, 2.4, 0.2, '#f0f0ea');
    oval(85, -8.5, 10, 6, '#eceeea', 0.12); curve(76, -13, 85, -14.6, 94, -9.5, '#161a22', 2.6); curve(77, -4.4, 85, -3.4, 93, -6.4, '#161a22', 1.8); curve(79, -13, 70, -16, 60, -15, '#161a22', 1.4);
    taper(92, -9, 104, -8.4, 122, -6.4, 6, 0.4, lg(92, -12, 100, -3, [[0, '#e0ac4c'], [1, '#8c6420']])); line([[93, -8.4], [119, -6.6]], '#5c4018', 0.8);
    for (const py of [-12.4, -4.8]) { circ(89.5, py, 1.8, '#e8c030'); circ(89.9, py, 0.85, '#0e0c06'); }
  }
  return { T, bake, rng, rad, lg, rg, shape, taper, blob, pebble, sprig, mossPatch, rock, fern, mushrooms, blossoms, mossStone, lotus, pad, reed, cattail, iris, tuft, bank, bigLeaf, sunkRock, sunkLog, sunkLantern, weed, snail, crayfish, koi, frog, duck, turtle, insectWing, dragonfly, minnow, tadpole, butterflyWing, butterflyBody, heronBody, heronNeck, circ, oval, path, poly, line, curve, soft, pick, ctx: () => g };
})();

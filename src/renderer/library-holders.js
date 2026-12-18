'use strict';
// Wizard's Library icon holders: 40 pieces painted like the hall itself (soft violet haze, no outlines, one irregular
// silhouette per icon group, nothing drawn per icon, no prop twice). Each is { base(h) painted once, life(h, t) animated }.
// h = { cols, rows, cw, rh, float, icons, x0, x1, x, y, top, bot }. Placement lives in modes/library.js.
window.LibraryHolders = (function () {
const S5 = (function () {
  const TAU = Math.PI * 2;
  let g, seed = 3;
  const use = (c) => { g = c; };
  const srand = (s) => { seed = (Math.abs(s | 0) % 2147483646) + 1; };
  const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
  const hexMemo = new Map();   // colours are parsed thousands of times a frame: parse each once
  const hex = (c0) => { let v = hexMemo.get(c0); if (v) return v; let c = c0; if (c.length === 4) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); if (hexMemo.size < 4000) hexMemo.set(c0, v); return v; };
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * Math.max(0, Math.min(1, t))).toString(16).padStart(2, '0')).join(''); };
  const A = (c, a) => `rgba(${hex(c)},${Math.max(0, Math.min(1, a))})`;
  // the hall's light: warm = candle/lamp, deep = indigo shade
  const warm = (c, t) => mix(c, '#ffd3a0', t), deep = (c, t) => mix(c, '#1c1236', t), cool = (c, t) => mix(c, '#9db8ff', t);
  const lin = (x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
  const rad = (x, y, r0, r1, st, fx = x, fy = y) => { const q = g.createRadialGradient(fx, fy, r0, x, y, Math.max(r0 + .1, r1)); st.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
  const trace = (p) => { g.beginPath(); p(g); };
  const fill = (p, c) => { trace(p); g.fillStyle = c; g.fill(); };
  const stroke = (p, c, w) => { trace(p); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  const clipped = (p, fn) => { g.save(); trace(p); g.clip(); fn(); g.restore(); };
  const oval = (x, y, rx, ry, rot = 0) => (c) => c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU);
  const rr = (x, y, w, h, r) => (c) => c.roundRect(x, y, w, h, r);
  const poly = (pts) => (c) => { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  // smooth closed shape through points
  const blob = (pts) => (c) => { const n = pts.length, mid = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2]; c.moveTo(...mid(n - 1)); for (let i = 0; i < n; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(i)); c.closePath(); };
  const ell = (x, y, rx, ry, c, rot = 0) => fill(oval(x, y, rx, ry, rot), c);
  const curve = (a, b, c, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c); g.stroke(); };
  const bez = (a, b, c, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...b, ...c, ...d); g.stroke(); };

  const glows = {};
  function glow(x, y, r, col, a = 1) {
    if (r < 1 || a <= 0) return;
    let s = glows[col];
    if (!s) { const make = () => document.createElement('canvas'); s = glows[col] = window.U && U.shared ? U.shared(make) : make(); s.width = s.height = 128; const c = s.getContext('2d'), q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, A(col, .9)); q.addColorStop(.35, A(col, .36)); q.addColorStop(1, A(col, 0)); c.fillStyle = q; c.fillRect(0, 0, 128, 128); }
    const o = g.globalAlpha; g.globalAlpha = o * Math.min(1, a); g.drawImage(s, x - r, y - r, r * 2, r * 2); g.globalAlpha = o;
  }
  const spark = (x, y, r, col, a = 1) => { if (a <= 0) return; glow(x, y, r * 5, col, a); const o = g.globalAlpha; g.globalAlpha = o * Math.min(1, a); fill(poly([[x, y - r * 2], [x + r * .32, y - r * .32], [x + r * 2, y], [x + r * .32, y + r * .32], [x, y + r * 2], [x - r * .32, y + r * .32], [x - r * 2, y], [x - r * .32, y - r * .32]]), '#fff8ea'); g.globalAlpha = o; };
  const shade = (x, y, rx, ry, a = .55) => { g.save(); g.translate(x, y); g.scale(1, ry / rx); fill(oval(0, 0, rx, rx), rad(0, 0, 0, rx, [[0, A('#0c0620', a)], [.6, A('#0c0620', a * .55)], [1, A('#0c0620', 0)]])); g.restore(); };

  // one soft volume. box = [x, y, w, h]
  function soft(path, box, base, o = {}) {
    const [x, y, w, h] = box;
    fill(path, lin(x, y, x + w * (o.slant === undefined ? .35 : o.slant), y + h, [[0, warm(base, .2)], [.45, base], [1, deep(base, .42)]]));
    clipped(path, () => {
      g.save(); g.translate(2.2, 3); stroke(path, A('#ffd8b0', o.rim === undefined ? .22 : o.rim), 2.4); stroke(path, A('#ffd8b0', .07), 9); g.restore();
      g.save(); g.translate(-3, -.5); stroke(path, A('#9db8ff', o.cool === undefined ? .2 : o.cool), 2.4); g.restore();
      g.save(); g.translate(-1, -4); stroke(path, A('#140a2c', .3), 6); g.restore();
    });
  }
  // wood: long soft figure, never speckle
  function wood(path, box, base) {
    soft(path, box, base);
    clipped(path, () => { const [x, y, w, h] = box, hz = w >= h; for (let i = 0; i < (hz ? h : w) / 7; i++) { const v = R(hz ? h : w), a = R(-6, 6), col = A(R() < .5 ? '#ffd0a8' : '#1c0c30', R(.08, .16)); if (hz) bez([x - 4, y + v], [x + w * .3, y + v + a], [x + w * .65, y + v - a], [x + w + 4, y + v + a * .5], col, R(1.2, 2.6)); else bez([x + v, y - 4], [x + v + a, y + h * .3], [x + v - a, y + h * .65], [x + v + a * .5, y + h + 4], col, R(1.2, 2.6)); } });
  }
  const gold = (path, box) => { const [x, y, w, h] = box; fill(path, lin(x, y, x + w * .7, y + h, [[0, '#ffe9b4'], [.3, '#d9ab55'], [.62, '#9a6f3c'], [.82, '#d3a950'], [1, '#6c4a38']])); };
  // round object lit as a solid of revolution; profile = [[halfWidth, y]...] top to bottom, smoothed
  function lathe(cx, profile, base, o = {}) {
    const L = profile.map(([w, y]) => [cx - w, y]), Rt = profile.map(([w, y]) => [cx + w, y]).reverse(), max = Math.max(...profile.map((p) => p[0]));
    const p = (c) => { c.moveTo(...L[0]); for (let i = 1; i < L.length; i++) c.quadraticCurveTo(L[i - 1][0], (L[i - 1][1] + L[i][1]) / 2, ...L[i]); c.lineTo(...Rt[0]); for (let i = 1; i < Rt.length; i++) c.quadraticCurveTo(Rt[i][0], (Rt[i - 1][1] + Rt[i][1]) / 2, ...Rt[i]); c.closePath(); };
    fill(p, lin(cx - max, 0, cx + max, 0, [[0, base], [.24, warm(base, o.shine === undefined ? .42 : o.shine)], [.5, base], [.86, deep(base, .45)], [1, cool(deep(base, .2), .3)]]));
  }
  function glass(cx, y, r, liquid, t, kind = 0) { // y = base of the vessel
    const path = kind === 0 ? oval(cx, y - r, r, r) : kind === 1 ? blob([[cx - r * .45, y - r * 2.5], [cx + r * .45, y - r * 2.5], [cx + r * .5, y - r * 1.4], [cx + r * 1.15, y], [cx - r * 1.15, y], [cx - r * .5, y - r * 1.4]]) : rr(cx - r * .7, y - r * 2.6, r * 1.4, r * 2.6, r * .7);
    glow(cx, y - r, r * 2.4, liquid, .45);
    fill(path, A('#bcd4ff', .22));
    clipped(path, () => { const ly = y - r * (kind === 0 ? 1.15 : 1.4) + Math.sin(t * 2 + cx) * 1; fill(rr(cx - r * 2, ly, r * 4, r * 3, 0), lin(0, ly, 0, y, [[0, warm(liquid, .45)], [.35, liquid], [1, deep(liquid, .35)]])); ell(cx, ly, r * 1.1, r * .18, A('#ffffff', .6)); });
    if (kind === 0) { lathe(cx, [[r * .3, y - r * 2.55], [r * .26, y - r * 1.9]], '#8c9cd0'); }
    lathe(cx, [[r * .34, y - r * (kind === 0 ? 2.85 : 2.85)], [r * .3, y - r * (kind === 0 ? 2.55 : 2.55)]], '#a86c58');
    curve([cx - r * .55, y - r * 1.5], [cx - r * .8, y - r * .8], [cx - r * .35, y - r * .35], A('#ffffff', .75), r * .16);
  }
  function flame(x, y, s, t, ph = 0) {
    const f = 1 + Math.sin(t * 11 + ph) * .1 + Math.sin(t * 6.3 + ph * 2) * .08, sw = Math.sin(t * 5 + ph) * s * .12;
    glow(x, y - s * .6, s * 3.4, '#ffab50', .6);
    for (const [k, col] of [[1, '#ff9a38'], [.66, '#ffd060'], [.36, '#fff6d0']]) fill((c) => { c.moveTo(x - s * .34 * k, y - s * .2); c.quadraticCurveTo(x - s * .3 * k, y - s * .75 * k * f, x + sw * k, y - s * 1.4 * k * f); c.quadraticCurveTo(x + s * .34 * k, y - s * .7 * k, x + s * .34 * k, y - s * .2); c.quadraticCurveTo(x, y + s * .16, x - s * .34 * k, y - s * .2); }, col);
  }
  function candle(x, y, h, t, ph, w = 4.4) {
    lathe(x, [[w, y - h], [w * 1.05, y - h * .4], [w, y]], '#e8d4bc', { shine: .6 });
    for (const [dx, len] of [[-w * .5, h * .32], [w * .6, h * .18]]) { curve([x + dx, y - h], [x + dx * 1.2, y - h + len * .6], [x + dx, y - h + len], '#fdeed8', w * .45); }
    ell(x, y - h, w, w * .32, '#fff4dc');
    flame(x, y - h - 1, w * 2.1, t, ph);
  }
  const seat = () => {}; // nothing is ever drawn per icon

  // ------------------------------------------------------------------ owls
  const PLUMAGE = [
    { body: '#b8866c', dark: '#7a5262', face: '#f4dcc0', eye: '#ffb63c', tuft: true },
    { body: '#e4dcec', dark: '#a89cc4', face: '#fffaf4', eye: '#ffc948', tuft: false },
    { body: '#8c7ca8', dark: '#544478', face: '#dcd0ec', eye: '#ff9c48', tuft: true },
    { body: '#c89c6c', dark: '#8c5c58', face: '#ffeccc', eye: '#8ce8d8', tuft: false },
  ];
  function owlPerched(x, y, s, t, k = 0, dir = 1) {
    const P = PLUMAGE[k % 4], br = Math.sin(t * 1.9 + k) * .5, tilt = Math.sin(t * .7 + k * 2.3) * .18, blink = (t + k * 1.7) % 4.2 < .16;
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    shade(0, 1, 15, 4, .4);
    // tail
    soft(blob([[-5, -8], [-15, 5], [-10, 9], [-1, -2]]), [-15, -8, 15, 17], P.dark, { cool: .15 });
    const body = blob([[-13, -22 - br], [-15, -9], [-8, 0], [6, 1], [14, -8], [13, -23 - br], [0, -29]]);
    soft(body, [-15, -29, 30, 30], P.body);
    clipped(body, () => { ell(2, -9, 8.5, 11 + br * .5, A(P.face, .85)); for (let r = 0; r < 3; r++) for (let i = -1; i <= 1; i++) { const px = 2 + i * 5 + (r % 2) * 2.4, py = -15 + r * 5.4; curve([px - 2.2, py], [px, py + 3], [px + 2.2, py], A(P.dark, .45), 1.2); } });
    // folded wing with layered feathers
    soft(blob([[-12, -22], [-17, -10], [-13, 5], [-6, -1], [-3, -16]]), [-17, -22, 14, 27], P.dark);
    for (let i = 0; i < 3; i++) curve([-13 + i, -15 + i * 5.4], [-9 + i * .6, -11 + i * 5.4], [-5, -15 + i * 5], A(P.face, .5), 1.2);
    // feet
    for (const fx of [-4, 5]) for (let i = -1; i <= 1; i++) curve([fx, -2], [fx + i * 3, -1], [fx + i * 3.4, 2.4], '#e8a860', 1.7);
    // head
    g.translate(0, -30 - br); g.rotate(tilt);
    if (P.tuft) for (const d of [-1, 1]) soft(blob([[d * 4, -9], [d * 15, -18], [d * 13, -5], [d * 8, -3]]), [d < 0 ? -15 : 4, -18, 11, 15], P.dark, { cool: .1 });
    const head = oval(0, 0, 15, 13); soft(head, [-15, -13, 30, 26], P.body);
    clipped(head, () => { for (const d of [-1, 1]) ell(d * 6, 1, 7.6, 8.6, P.face); fill(poly([[-3, -8], [0, -3], [3, -8]]), P.body); });
    for (const d of [-1, 1]) {
      const ex = d * 6.2, ey = 0;
      ell(ex, ey, 5.2, 5.4, deep(P.dark, .35));
      ell(ex, ey, 4.4, 4.6, rad(ex, ey, 0, 4.6, [[0, warm(P.eye, .45)], [.7, P.eye], [1, deep(P.eye, .3)]]));
      ell(ex + .3, ey + .2, 2.5, 2.8, '#180c24'); ell(ex - 1, ey - 1.5, 1.3, 1.3, '#ffffff'); ell(ex + 1.4, ey + 1.6, .6, .6, '#ffffff');
      if (blink) { ell(ex, ey, 5.3, 5.5, P.face); curve([ex - 4, ey], [ex, ey + 3], [ex + 4, ey], P.dark, 1.5); }
      else curve([ex - 5.4, ey - 3], [ex, ey - 6.6], [ex + 5.4, ey - 2.6 + d * .5], P.dark, 1.8);
    }
    soft(blob([[-2.6, 3], [2.6, 3], [0, 10]]), [-3, 3, 6, 7], '#e8a050');
    g.restore();
  }
  function owlFlying(x, y, s, t, k = 0, dir = 1, letter = true) {
    const P = PLUMAGE[k % 4], ph = t * 6 + k, f = Math.sin(ph), lag = Math.sin(ph - .9);
    g.save(); g.translate(x, y + f * 3); g.scale(s * dir, s); g.rotate(-.06 + lag * .05);
    const wing = (near) => {
      const col = near ? P.body : P.dark, a = (near ? f : Math.sin(ph + .25)) * .95 - .18; // stroke angle: + = raised
      g.save(); g.translate(near ? 0 : 6, near ? -3 : -6); g.rotate(a * .55); g.scale(1, a >= 0 ? .45 + a * .75 : -(.42 - a * .55));
      const shape = (c) => { c.moveTo(8, 1); c.bezierCurveTo(2, -14, -10, -27, -30, -31); // leading edge to the tip
        c.quadraticCurveTo(-28, -24, -23, -22); c.quadraticCurveTo(-28, -17, -21, -15); c.quadraticCurveTo(-24, -10, -17, -8); c.quadraticCurveTo(-19, -3, -12, -2); c.quadraticCurveTo(-11, 4, -3, 4); c.closePath(); };
      soft(shape, [-30, -31, 38, 35], near ? col : mix(col, P.dark, .4), { rim: .24, cool: .14 });
      clipped(shape, () => { ell(2, -5, 13, 9, A(near ? P.face : P.dark, .45), -.7); for (let i = 0; i < 5; i++) curve([4 - i * 2.4, -3 - i * 3.4], [-8 - i * 3, -7 - i * 4], [-17 - i * 2.6, -9 - i * 4.8], A(P.dark, .6), 1.5); });
      curve([7, 0], [-6, -20], [-28, -30], A(P.face, near ? .75 : .35), 2.4);
      g.restore();
    };
    wing(false);
    for (let i = -2; i <= 2; i++) soft(blob([[-9, 1], [-22, i * 3.4 - 1], [-27, i * 5 + 1], [-20, i * 3 + 4], [-9, 5]]), [-27, i * 5 - 5, 18, 12], i % 2 ? P.dark : P.body, { cool: .1 });
    const body = blob([[-12, -3], [-4, -8], [12, -8], [14, 4], [4, 10], [-10, 6]]);
    soft(body, [-12, -8, 26, 18], P.body); clipped(body, () => ell(4, 6, 11, 6, A(P.face, .85)));
    g.save(); g.translate(14, -7);
    if (P.tuft) for (const d of [-1, 1]) soft(blob([[d * 3, -6], [d * 10, -13], [d * 9, -2]]), [d < 0 ? -10 : 3, -13, 7, 11], P.dark);
    soft(oval(0, 0, 10, 9.4), [-10, -9, 20, 19], P.body); ell(2.4, .6, 7, 7, P.face);
    for (const ex of [.4, 5.8]) { ell(ex, -.6, 2.8, 2.9, P.eye); ell(ex + .3, -.5, 1.6, 1.8, '#180c24'); ell(ex - .5, -1.4, .7, .7, '#fff'); }
    soft(blob([[1.8, 2.4], [5.6, 2.4], [3.8, 7]]), [2, 2, 4, 5], '#e8a050');
    g.restore();
    if (letter) { g.save(); g.translate(5, 18); g.rotate(Math.sin(ph * .5) * .16); soft(rr(-10, -6, 20, 13, 2), [-10, -6, 20, 13], '#f2dcc0'); curve([-9, -5], [0, 5], [9, -5], A('#8c6460', .8), 1); ell(0, 1, 3, 3, '#c8486c'); g.restore(); curve([1, 8], [3, 11], [4, 12], '#e8a860', 1.6); curve([8, 8], [8, 11], [6, 12], '#e8a860', 1.6); }
    wing(true);
    g.restore();
  }

  const HOLD = [];
  const WOOD = '#7c4c60', WOODL = '#96606c', WOODD = '#4e2e4c';

  // ------------------------------------------------------------------ 1 talking hat on a velvet settle
  HOLD.push({
    id: 'hat',
    base(h) {
      const x0 = h.x0 - 22, x1 = h.x1 + 22, gy = h.bot + 74, by = h.bot + 6, top = h.top - 16, m = h.x;
      shade(m, gy, (x1 - x0) / 2 + 36, 15, .6);
      // curved cabriole legs
      for (const [x, d] of [[x0 + 8, -1], [x1 - 8, 1]]) { bez([x, by + 12], [x + d * 22, by + 24], [x - d * 8, gy - 26], [x + d * 10, gy - 2], deep(WOOD, .15), 11); bez([x - 2, by + 12], [x + d * 20, by + 24], [x - d * 10, gy - 26], [x + d * 8, gy - 4], A('#ffd8b0', .35), 3); gold(oval(x + d * 10, gy - 2, 8, 5), [x + d * 10 - 8, gy - 7, 16, 10]); }
      // tall swooping backrest in plum velvet
      const back = (d) => (c) => { c.moveTo(x0 + d, by + 4); c.bezierCurveTo(x0 - 30 + d, top + 44, x0 - 14 + d, top - 30 + d, x0 + 34, top - 6 + d); c.bezierCurveTo(x0 + (m - x0) * .7, top + 12 + d, m - 8, top - 30 + d, m + 14, top - 26 + d); c.bezierCurveTo(m + 40, top - 22 + d, x1 - 40, top + 30 + d, x1 - 12 - d, top + 18 + d); c.bezierCurveTo(x1 + 14 - d, top + 8 + d, x1 + 4 - d, top + 56, x1 - d, by + 4); c.closePath(); };
      wood(back(0), [x0 - 30, top - 30, x1 - x0 + 44, by - top + 34], WOOD);
      soft(back(9), [x0 - 16, top - 20, x1 - x0 + 20, by - top + 24], '#6c3068', { rim: .22 });
      clipped(back(9), () => { fill(back(9), rad(m - 20, h.y - 20, 10, (x1 - x0) * .75, [[0, A('#b05c98', .4)], [1, A('#1c0c34', .5)]])); for (let i = 0; i < 7; i++) { const px = i % 2 ? x0 + R(-4, 20) : x1 - R(-4, 20), py = top + 12 + (i / 7) * (by - top - 20); ell(px, py, 10, 10, rad(px, py, 0, 10, [[0, A('#160828', .6)], [1, A('#160828', 0)]])); ell(px, py, 2.2, 2.2, '#d9ab55'); } });
      // gilt scroll ears
      for (const [x, d] of [[x0 + 8, -1], [x1 - 8, 1]]) { bez([x, top + 16], [x + d * 4, top - 6], [x + d * 24, top + 2], [x + d * 14, top + 14], '#d3a950', 5); bez([x, top + 14], [x + d * 4, top - 5], [x + d * 21, top + 1], [x + d * 14, top + 11], '#ffe9b4', 1.6); }
      // seat cushion, fat and sagging a little
      const cush = (c) => { c.moveTo(x0 - 10, by + 6); c.bezierCurveTo(x0 + 10, by - 6, x1 - 10, by - 6, x1 + 10, by + 6); c.bezierCurveTo(x1 + 18, by + 24, x1, by + 28, m, by + 29); c.bezierCurveTo(x0, by + 28, x0 - 18, by + 24, x0 - 10, by + 6); };
      soft(cush, [x0 - 14, by - 4, x1 - x0 + 28, 34], '#8c3c74');
      curve([x0 - 8, by + 17], [m, by + 24], [x1 + 8, by + 17], '#d9ab55', 3);
      for (const x of [x0 - 8, x1 + 8]) { curve([x, by + 17], [x, by + 28], [x, by + 34], '#d9ab55', 2); lathe(x, [[2, by + 32], [5.5, by + 40], [6.5, by + 46]], '#d9ab55'); }
    },
    life(h, t) {
      const x = h.x, y = h.top - 26, br = Math.sin(t * 1.7), speaking = (t % 8) < 3.4, talk = speaking ? Math.abs(Math.sin(t * 9) * Math.sin(t * 3.1)) : 0;
      glow(x, y - 26, 70, '#ffb878', .22);
      shade(x, y + 6, 48, 9, .5);
      const brim = blob([[x - 56, y + 2], [x - 30, y - 12], [x + 22, y - 13], [x + 58, y - 4], [x + 34, y + 11], [x - 26, y + 13]]);
      soft(brim, [x - 56, y - 13, 114, 26], '#8c5870');
      const tipx = x + 34 + br * 3, tipy = y - 66 + Math.sin(t * 1.7 - .8) * 3;
      const cone = (c) => { c.moveTo(x - 33, y - 2); c.bezierCurveTo(x - 32, y - 34, x - 12, y - 40, x - 15, y - 60); c.bezierCurveTo(x - 14, y - 90, x + 18, y - 92, tipx, tipy); c.bezierCurveTo(x + 18, y - 76, x + 8, y - 66, x + 14, y - 52); c.bezierCurveTo(x + 30, y - 38, x + 27, y - 18, x + 34, y - 2); c.bezierCurveTo(x + 10, y + 6, x - 12, y + 6, x - 33, y - 2); };
      soft(cone, [x - 33, y - 84, 70, 90], '#9c6478');
      clipped(cone, () => {
        for (const [yy, a] of [[-22, 9], [-46, 7], [-64, 5]]) { bez([x - 36, y + yy + 4], [x - 12, y + yy - a], [x + 8, y + yy + a], [x + 36, y + yy - 4], A('#2a1038', .38), 7); bez([x - 36, y + yy + 9], [x - 12, y + yy - a + 5], [x + 8, y + yy + a + 5], [x + 36, y + yy + 1], A('#ffd0b0', .24), 3); }
        for (const [px, py] of [[x + 6, y - 30]]) { soft(blob([[px, py], [px + 15, py - 2], [px + 16, py + 13], [px + 1, py + 14]]), [px, py - 2, 16, 16], '#7a5c8c'); for (let i = 0; i < 4; i++) curve([px - 1 + i * 5, py - 2], [px + i * 5, py], [px + 1 + i * 5, py + 2], '#f0d4a8', 1.2); }
      });
      const blink = (t % 3.8) < .16;
      for (const d of [-11, 10]) {
        const ex = x + d, ey = y - 33;
        if (blink) curve([ex - 6, ey], [ex, ey + 4], [ex + 6, ey], '#2a0c28', 2.4);
        else { ell(ex, ey, 6, 4.6, '#2a0c28'); glow(ex, ey, 12, '#ffc860', .8); ell(ex + 1, ey, 2.8, 3, '#ffd878'); ell(ex + .3, ey - 1.2, 1.1, 1.1, '#fff'); }
        curve([ex - 8, ey - 6], [ex, ey - 12 - talk * 3], [ex + 8, ey - 7 + (d > 0 ? 1 : -2)], '#5a2c48', 4);
      }
      fill((c) => { c.moveTo(x - 18, y - 19); c.quadraticCurveTo(x, y - 24, x + 18, y - 19); c.quadraticCurveTo(x, y - 14 + talk * 15, x - 18, y - 19); }, '#2a0c28');
      curve([x - 18, y - 19], [x, y - 15 + talk * 16], [x + 18, y - 19], '#c48494', 2);
      bez([x - 33, y - 8], [x - 10, y], [x + 12, y], [x + 34, y - 8], '#4c3c8c', 9); bez([x - 33, y - 10], [x - 10, y - 2], [x + 12, y - 2], [x + 34, y - 10], A('#bcd0ff', .45), 2);
      gold(rr(x - 8, y - 12, 15, 14, 4), [x - 8, y - 12, 15, 14]); ell(x - .5, y - 5, 3.4, 3.4, '#7ee6ff'); glow(x - .5, y - 5, 12, '#7ee6ff', .8);
      if (speaking) for (let i = 0; i < 4; i++) { const u = (t * .6 + i / 4) % 1; spark(x + 46 + u * 22 + Math.sin(u * 8) * 5, y - 36 - u * 40, 2.2, '#ffd9a0', 1 - u); }
      candle(h.x1 + 52, h.top - 14 + Math.sin(t * 1.1 + 2) * 5, 20, t, 2);
    },
  });

  // ------------------------------------------------------------------ 8 alchemist's workbench (3/4 top, crowded)
  HOLD.push({
    id: 'alchemy',
    base(h) {
      const pad = Math.max(34, (440 - (h.x1 - h.x0)) / 2), x0 = h.x0 - pad, x1 = h.x1 + pad, m = h.x, ty = h.bot + 66, gy = h.bot + 134, top = h.top - 60;
      shade(m, gy, (x1 - x0) / 2 + 56, 18, .62);
      // a planked hutch back the icons hang against: real boards, a shelf rail, carved ends
      const hx0 = x0 + 8, hx1 = x1 - 8, hy0 = top - 8, board = (c) => { c.moveTo(hx0, ty); c.lineTo(hx0, hy0 + 30); c.quadraticCurveTo(hx0, hy0, hx0 + 30, hy0); c.lineTo(hx1 - 30, hy0); c.quadraticCurveTo(hx1, hy0, hx1, hy0 + 30); c.lineTo(hx1, ty); c.closePath(); };
      wood(board, [hx0, hy0, hx1 - hx0, ty - hy0], '#5a3a56');
      clipped(board, () => {
        fill(board, rad(m, h.y + 4, 20, (x1 - x0) * .7, [[0, A('#ffb870', .16)], [.55, A('#3c1c4c', .14)], [1, A('#120826', .55)]]));
        for (let x = hx0 + R(28, 40); x < hx1 - 10; x += R(30, 44)) { curve([x, hy0], [x + R(-2, 2), (hy0 + ty) / 2], [x, ty], A('#1c0c26', .5), 2); curve([x + 2, hy0], [x + 2, (hy0 + ty) / 2], [x + 2, ty], A('#ffd8b0', .1), 1); }
      });
      for (const x of [hx0, hx1]) { wood(rr(x - 7, hy0 + 8, 14, ty - hy0 - 8, 5), [x - 7, hy0 + 8, 14, ty - hy0 - 8], WOODD); gold(oval(x, hy0 + 18, 5, 5), [x - 5, hy0 + 13, 10, 10]); }
      h.icons.forEach(([x, y]) => seat(x, y, '#190d2c'));
      // a crooked living-wood beam for the herbs
      wood((c) => { c.moveTo(x0 - 24, top + 6); c.bezierCurveTo(x0 + 60, top - 22, m + 20, top + 20, x1 + 28, top - 16); c.lineTo(x1 + 26, top - 4); c.bezierCurveTo(m + 24, top + 32, x0 + 62, top - 8, x0 - 22, top + 19); c.closePath(); }, [x0 - 24, top - 22, x1 - x0 + 52, 44], WOODL);
      // thick table: 3/4 top surface, apron with drawers, splayed legs
      for (const [x, d] of [[x0 + 4, -1], [x1 - 4, 1]]) { wood(blob([[x - 11, ty + 24], [x + 11, ty + 24], [x + d * 7 + 8, gy - 12], [x + d * 10 + 11, gy], [x + d * 10 - 11, gy], [x + d * 7 - 8, gy - 12]]), [x - 14, ty + 24, 30, gy - ty - 24], WOOD); }
      wood(rr(x0 + 8, gy - 34, x1 - x0 - 16, 11, 5), [x0 + 8, gy - 34, x1 - x0 - 16, 11], WOODD);
      const slab = (c) => { c.moveTo(x0 - 6, ty - 18); c.lineTo(x1 + 6, ty - 18); c.lineTo(x1 + 24, ty + 14); c.quadraticCurveTo(m, ty + 20, x0 - 24, ty + 14); c.closePath(); };
      wood(slab, [x0 - 24, ty - 18, x1 - x0 + 48, 36], '#9c6670');
      clipped(slab, () => { fill(slab, rad(m - 20, ty, 4, (x1 - x0) * .6, [[0, A('#ffbe78', .38)], [1, A('#1c0c34', .25)]])); for (let i = 0; i < 5; i++) ell(x0 + R(x1 - x0), ty - 6 + R(14), R(7, 20), R(2.5, 6), A(['#4c1c5c', '#1c5c5c', '#5c2430'][i % 3], .28)); });
      wood((c) => { c.moveTo(x0 - 24, ty + 14); c.quadraticCurveTo(m, ty + 20, x1 + 24, ty + 14); c.lineTo(x1 + 20, ty + 30); c.quadraticCurveTo(m, ty + 38, x0 - 20, ty + 30); c.closePath(); }, [x0 - 24, ty + 14, x1 - x0 + 48, 22], WOOD);
      curve([x0 - 22, ty + 15], [m, ty + 21], [x1 + 22, ty + 15], A('#ffd8b0', .6), 1.8);
      const dw = Math.min(70, (x1 - x0) / 4);
      for (const dx of [-dw * 1.15, dw * 1.15]) { soft(rr(m + dx - dw / 2, ty + 20, dw, 15, 6), [m + dx - dw / 2, ty + 20, dw, 15], WOODL); gold(oval(m + dx, ty + 28, 6, 3.4), [m + dx - 6, ty + 24, 12, 8]); }
      // under the table: sack, barrel, stacked tomes
      const sx = x0 + 52; soft(blob([[sx - 6, gy - 44], [sx + 8, gy - 44], [sx + 26, gy - 16], [sx + 20, gy], [sx - 22, gy], [sx - 24, gy - 18]]), [sx - 24, gy - 44, 50, 44], '#a8848c'); curve([sx - 8, gy - 38], [sx + 1, gy - 34], [sx + 10, gy - 38], '#d9ab55', 3);
      for (const d of [-9, 2, 11]) ell(sx + d, gy - 46, 5, 5, '#8c4c9c');
      const bx = x1 - 54; lathe(bx, [[16, gy - 46], [23, gy - 24], [17, gy]], WOODL); for (const yy of [-38, -10]) curve([bx - 20, gy + yy], [bx, gy + yy + 5], [bx + 20, gy + yy], '#a8883c', 3.6); ell(bx, gy - 46, 16, 4, '#b8808c');
      let y = gy; for (const [w, hh, col, off] of [[54, 11, '#3c4c8c', 0], [46, 9, '#8c3458', 5], [50, 10, '#2c6c70', -3]]) { y -= hh; soft(rr(m - w / 2 + off, y, w, hh, 3), [m - w / 2 + off, y, w, hh], col); soft(rr(m - w / 2 + off + 7, y + 2.5, w - 9, hh - 5, 2), [m - w / 2 + off + 7, y + 2, w - 9, hh - 5], '#ecd8c0', { cool: .1 }); }
    },
    life(h, t) {
      const pad = Math.max(34, (440 - (h.x1 - h.x0)) / 2), x0 = h.x0 - pad, x1 = h.x1 + pad, m = h.x, ty = h.bot + 66, top = h.top - 60, w = x1 - x0;
      // herbs, garlic and a lantern swinging from the beam
      const beamY = (x) => { const u = (x - x0) / w; return top + 9 - Math.sin(u * Math.PI * 2) * 9 - u * u * 10; };
      [[.1, 0], [.26, 1], [.44, 2], [.62, 3]].forEach(([u, k], i) => {
        const x = x0 + w * u, y = beamY(x), sw = Math.sin(t * 1.2 + i * 1.9) * 2.4;
        curve([x, y], [x, y + 4], [x + sw, y + 8], '#d9ab55', 1.4);
        if (k === 0) for (let j = -3; j <= 3; j++) { curve([x + sw, y + 8], [x + sw + j * 2, y + 15], [x + sw + j * 4, y + 24 - Math.abs(j) * 2], '#5c8c74', 1.8); ell(x + sw + j * 4, y + 24 - Math.abs(j) * 2, 2.4, 3.8, '#a884d8', j * .2); }
        else if (k === 1) for (let j = 0; j < 3; j++) soft(oval(x + sw + (j % 2 ? 4 : -3), y + 12 + j * 6, 5.4, 5.4), [x + sw - 8, y + 7 + j * 6, 16, 11], '#e4d4dc');
        else if (k === 2) for (let j = 0; j < 5; j++) curve([x + sw, y + 8], [x + sw - 8 + j * 4, y + 17], [x + sw - 10 + j * 5, y + 28 - (j % 2) * 6], j % 2 ? '#d86a58' : '#e8905c', 3.4);
        else for (let j = 0; j < 12; j++) ell(x + sw + Math.sin(j * 2.1) * 6, y + 10 + j * 1.6, 5, 2.2, j % 2 ? '#4c8c78' : '#6ca884', Math.sin(j) * .8);
      });
      { const x = x0 + w * .8, y = beamY(x), sw = Math.sin(t * 1.4) * 3; curve([x, y], [x, y + 6], [x + sw, y + 12], '#d9ab55', 1.6); lathe(x + sw, [[3, y + 12], [9, y + 18]], '#d3a950'); glow(x + sw, y + 28, 34, '#ffab50', .75); soft(rr(x + sw - 8, y + 18, 16, 20, 6), [x + sw - 8, y + 18, 16, 20], '#ffd890', { cool: 0 }); curve([x + sw, y + 18], [x + sw, y + 28], [x + sw, y + 38], '#a87c3c', 1.6); lathe(x + sw, [[9, y + 37], [4, y + 43]], '#d3a950'); }
      const base = ty + 2, at = (u) => x0 + w * u;
      const big = (u, fn) => { g.save(); g.translate(at(u), base); g.scale(1.26, 1.26); g.translate(-at(u), -base); fn(); g.restore(); };
      // 1: calcinator and alembic with its swan neck into a receiving flask
      const ax = at(.1);
      big(.1, () => { glow(ax, base - 6, 40, '#ff8c3c', .6); lathe(ax, [[15, base - 12], [11, base], [16, base + 4]], '#6c6490'); flame(ax, base - 8, 8, t, 1);
      lathe(ax, [[3, base - 52], [10, base - 46], [17, base - 30], [13, base - 14], [6, base - 12]], '#c07858', { shine: .55 }); lathe(ax, [[5, base - 58], [4, base - 52]], '#d3a950');
      bez([ax + 2, base - 56], [ax + 28, base - 68], [ax + 30, base - 30], [ax + 44, base - 22], '#a86050', 5.4); bez([ax + 2, base - 57.5], [ax + 27, base - 69], [ax + 29, base - 31], [ax + 43, base - 23], A('#ffd8b8', .7), 1.5);
      glass(ax + 48, base + 4, 10, '#6ce8b8', t, 0);
      const drop = (t * .9) % 1; ell(ax + 46, base - 24 + drop * 12, 1.8, 2.8, A('#a8ffd8', 1 - drop));
      });
      // 2: mortar and pestle grinding
      const mx = at(.39), a = t * 3.6; big(.39, () => { lathe(mx, [[17, base - 16], [14, base - 4], [9, base], [13, base + 3]], '#8c84ac'); ell(mx, base - 16, 17, 5, '#4c3c6c'); ell(mx, base - 15, 12, 3, '#7ca868');
      curve([mx + Math.cos(a) * 6, base - 16], [mx + 10, base - 26], [mx + 16 + Math.cos(a) * 4, base - 36], '#c89478', 6.5); ell(mx + 16 + Math.cos(a) * 4, base - 37, 4.6, 4.6, '#e4b498'); });
      // 3: open recipe book on its stand
      const bx = at(.55); big(.55, () => { soft(blob([[bx - 30, base + 6], [bx, base + 2], [bx + 30, base + 6], [bx + 26, base - 16], [bx, base - 13], [bx - 26, base - 16]]), [bx - 30, base - 16, 60, 22], '#6c2c54');
      for (const d of [-1, 1]) { soft((c) => { c.moveTo(bx, base - 11); c.quadraticCurveTo(bx + d * 13, base - 24, bx + d * 25, base - 17); c.lineTo(bx + d * 27, base + 1); c.quadraticCurveTo(bx + d * 13, base - 4, bx, base + 3); c.closePath(); }, [bx - 27, base - 24, 54, 27], '#f0dcc4', { cool: .12 }); for (let i = 0; i < 4; i++) curve([bx + d * 4, base - 10 + i * 3.6], [bx + d * 13, base - 17 + i * 3.8], [bx + d * (22 - (i % 2) * 5), base - 13 + i * 3.8], A('#5c3468', .65), 1); }
      curve([bx, base - 10], [bx + 2, base + 6], [bx - 4, base + 16], '#c8486c', 3); });
      // 4: rack of unlike vessels
      glass(at(.69), base, 14, '#c87cf0', t, 1); glass(at(.755), base + 7, 9, '#ff8c6c', t, 2); glass(at(.815), base - 1, 12, '#6cc8ff', t, 0);
      // 5: dripping candles and a skull
      const sx = at(.9); big(.9, () => { soft(blob([[sx - 11, base - 18], [sx, base - 24], [sx + 11, base - 18], [sx + 8, base - 5], [sx + 6, base + 3], [sx - 6, base + 3], [sx - 8, base - 5]]), [sx - 11, base - 24, 22, 27], '#dccfd0'); for (const d of [-4.5, 4.5]) ell(sx + d, base - 12, 3.4, 3.8, '#38244c'); fill(poly([[sx, base - 8], [sx - 2, base - 4], [sx + 2, base - 4]]), '#38244c'); });
      candle(at(.975), base + 4, 38, t, 2, 5.4);
      for (let i = 0; i < 7; i++) { const u = (t * .3 + i / 7) % 1; ell(ax + 48 + Math.sin(i * 2.4 + t) * 6, base - 30 - u * 34, 2.4 + u * 4, 2.4 + u * 4, A('#a8ffd8', .3 * (1 - u))); }
    },
  });

  // ------------------------------------------------------------------ 5 owl post tower, the pale stone of the window towers
  HOLD.push({
    id: 'owlpost',
    base(h) {
      const x0 = h.x0 - 20, x1 = h.x1 + 20, m = h.x, gy = h.bot + 28, top = h.top - 16;
      const Ht_ = h.bot - h.top;
      shade(m, gy, (x1 - x0) / 2 + 40, 14, .6);
      // a straight, slightly tapered stone tower: plinth, courses of dressed stone, a string course halfway up
      const tb = 14, tt = -2, body = poly([[x0 - tb, gy], [x0 - tt, top], [x1 + tt, top], [x1 + tb, gy]]);
      soft(body, [x0 - tb, top, x1 - x0 + tb * 2, gy - top], '#8478a8', { rim: .3 });
      const edge = (y, d) => { const u = (y - top) / (gy - top); return d < 0 ? x0 - tt - (tb - tt) * u : x1 + tt + (tb - tt) * u; };
      clipped(body, () => {
        fill(body, lin(x0, 0, x1, 0, [[0, A('#ffcc9c', .2)], [.35, A('#ffcc9c', 0)], [.7, A('#241846', 0)], [1, A('#241846', .5)]]));
        for (let y = top + 16, r = 0; y < gy; y += 18, r++) {
          curve([edge(y, -1), y], [m, y + 1], [edge(y, 1), y], A('#2c1c50', .34), 1.6); curve([edge(y, -1), y + 1.8], [m, y + 2.8], [edge(y, 1), y + 1.8], A('#e8dcff', .14), 1);
          for (let x = edge(y, -1) + (r % 2) * 16 + R(10, 22); x < edge(y, 1) - 6; x += R(28, 44)) curve([x, y + 2], [x + .5, y + 9], [x, y + 16], A('#2c1c50', .26), 1.4);
        }
      });
      for (const [y, th] of [[h.top + (h.bot - h.top) * .5 + 6, 7], [gy - 22, 9]]) { const band = poly([[edge(y, -1) - 6, y], [edge(y, 1) + 6, y], [edge(y + th, 1) + 6, y + th], [edge(y + th, -1) - 6, y + th]]); soft(band, [edge(y, -1) - 6, y, edge(y, 1) - edge(y, -1) + 12, th], '#9c90c0', { rim: .4 }); }
      // pigeon-hole slots in the plinth with letters waiting
      for (let i = 0, n = Math.max(2, Math.floor((x1 - x0) / 46)); i < n; i++) { const sx = x0 + 10 + (i + .5) * ((x1 - x0 - 20) / n), sy = gy - 12; fill(rr(sx - 11, sy - 8, 22, 14, 2), '#241640'); if (i % 2 === 0) { fill(rr(sx - 8, sy - 6, 16, 9, 1), '#ecd8c4'); curve([sx - 7, sy - 5], [sx, sy - 1], [sx + 7, sy - 5], A('#9c7c8c', .8), 1); } }
      // a few round lit windows tucked at the edges, all different
      for (const [wx, wy, r] of [[x0 - 4, h.bot - 40, 12]]) { gold(oval(wx, wy, r + 3, r + 4), [wx - r - 3, wy - r - 4, r * 2 + 6, r * 2 + 8]); ell(wx, wy, r, r + 1, '#ffd890'); curve([wx - r, wy], [wx, wy + 1], [wx + r, wy], '#9a6f3c', 1.6); }
      // swept roof in the teal-violet of the far spires
      const ry = top + 4, roof = (c) => { c.moveTo(x0 - 28, ry + 6); c.bezierCurveTo(x0 + 8, ry - 4, m - 30, ry - 30, m - 4, ry - 94); c.quadraticCurveTo(m, ry - 102, m + 4, ry - 94); c.bezierCurveTo(m + 30, ry - 30, x1 - 8, ry - 4, x1 + 28, ry + 6); c.quadraticCurveTo(m, ry + 20, x0 - 28, ry + 6); };
      soft(roof, [x0 - 28, ry - 100, x1 - x0 + 56, 118], '#46608c');
      clipped(roof, () => {
        for (let r = 0; r < 5; r++) { const y = ry - 62 + r * 17; bez([x0 - 30, y + 14], [m - 40, y - 2], [m + 40, y - 2], [x1 + 30, y + 14], A('#1c1244', .34), 3); bez([x0 - 30, y + 17], [m - 40, y + 1], [m + 40, y + 1], [x1 + 30, y + 17], A('#c8dcff', .2), 1.6); for (let x = x0 - 20 + (r % 2) * 11; x < x1 + 24; x += R(20, 28)) curve([x, y + 5], [x + 1, y + 12], [x + (x - m) * .04, y + 19], A('#1c1244', .28), 1.8); }
        fill(roof, lin(x0 - 20, 0, x1 + 20, 0, [[0, A('#ffd0a0', .22)], [.4, A('#ffd0a0', 0)], [1, A('#1c1040', .55)]]));
      });
      bez([x0 - 30, ry + 7], [x0 + 20, ry + 20], [x1 - 20, ry + 20], [x1 + 30, ry + 7], '#d3a950', 4);
      lathe(m, [[1.5, ry - 124], [3, ry - 108], [6, ry - 96], [3, ry - 92]], '#d3a950'); ell(m, ry - 126, 4.4, 4.4, '#ffe9b4');
      // round loft window in the roof
      gold(oval(m, ry - 24, 15, 16), [m - 15, ry - 40, 30, 32]); ell(m, ry - 24, 10.5, 11.5, '#ffd890');
      curve([m - 10, ry - 24], [m, ry - 24], [m + 10, ry - 24], '#9a6f3c', 2); curve([m, ry - 35], [m, ry - 24], [m, ry - 13], '#9a6f3c', 2);
      // perches
      h.perches = [];
      [[0, -1], [2, 1]].forEach(([r, d], i) => {
        if (r >= h.rows) return;
        const y = h.y + r * h.rh + 22, bx = d < 0 ? x0 - 8 : x1 + 8, px = bx + d * 34;
        bez([bx, y + 22], [bx + d * 12, y + 20], [bx + d * 18, y + 8], [px, y + 6], WOODD, 4);
        wood(blob([[bx - d * 2, y], [px + d * 16, y - 2], [px + d * 18, y + 5], [bx, y + 9]]), [Math.min(bx, px) - 18, y - 2, 70, 11], WOODL);
        h.perches.push([px + d * 2, y, i, -d]);
      });
      soft(blob([[x0 - 18, gy - 8], [x0 + 6, gy - 16], [x0 + 20, gy], [x0 - 24, gy + 3]]), [x0 - 24, gy - 16, 44, 19], '#6c5c90');
      soft(blob([[x1 - 22, gy], [x1 - 4, gy - 14], [x1 + 24, gy - 4], [x1 + 18, gy + 3]]), [x1 - 22, gy - 14, 46, 17], '#5c4c80');
    },
    life(h, t) {
      const m = h.x, top = h.top - 16, w = h.x1 - h.x0 + 40;
      glow(m, top - 20, 38, '#ffc060', .6 + .15 * Math.sin(t * 3));
      h.perches.forEach(([x, y, k, d]) => owlPerched(x, y, 1.25, t, k, d));
      const a = t * .55, x = m + Math.cos(a) * (w / 2 + 70), y = top - 70 + Math.sin(a * 2) * 18;
      { glow(x, y, 26, '#ffe9b4', .55); g.save(); g.translate(x, y); g.rotate(Math.sin(a * 3) * .3); soft(rr(-15, -10, 30, 20, 4), [-15, -10, 30, 20], '#ecd8c4'); curve([-14, -9], [0, 3], [14, -9], '#9c7c8c', 1.6); ell(0, 0, 4, 4, '#b83058'); for (const d of [-1, 1]) bez([d * 13, -4], [d * 24, -18 - Math.sin(t * 9) * 6], [d * 34, -14 - Math.sin(t * 9) * 9], [d * 38, -4 - Math.sin(t * 9) * 9], A('#f4ecff', .9), 3); g.restore(); }
      for (let i = 0; i < 3; i++) { const u = (t * .08 + i / 3) % 1, px = m + (i % 2 ? 1 : -1) * (w / 2 + 14 + Math.sin(u * 9 + i) * 12), py = top + u * (h.bot - top); ell(px, py, 7, 2.6, A('#ece0f4', .8 * (1 - u)), Math.sin(u * 9 + i)); }
    },
  });

  // ------------------------------------------------------------------ 4 mirror of wishes, levitating
  HOLD.push({
    id: 'mirror',
    base() {},
    life(h, t) {
      const x0 = h.x0 - 20, x1 = h.x1 + 20, m = h.x, bob = Math.sin(t * 1.1) * 4, top = h.top - 18 + bob, y1 = h.bot + 20 + bob;
      shade(m, y1 + 74, (x1 - x0) * .4, 8, .3);
      glow(m, (top + y1) / 2, (y1 - top) * .72 + 30, '#9c8cff', .32);
      const frame = (d) => (c) => { c.moveTo(x0 + d, (top + y1) / 2); c.bezierCurveTo(x0 + d, top + 26, x0 + 14 + d, top + d, m, top - 20 + d); c.bezierCurveTo(x1 - 14 - d, top + d, x1 - d, top + 26, x1 - d, (top + y1) / 2); c.bezierCurveTo(x1 - d, y1 - 16, x1 - 16 - d, y1 - d, m, y1 + 14 - d); c.bezierCurveTo(x0 + 16 + d, y1 - d, x0 + d, y1 - 16, x0 + d, (top + y1) / 2); };
      // ribbons of light curling round, behind
      for (let k = 0; k < 2; k++) { const s = Math.sin(t * .9 + k * 3); bez([x0 - 30, top + 50 + k * 60], [x0 - 4, top + 10 + k * 70 + s * 20], [x1 + 34, top + 90 + k * 40 - s * 20], [x1 + 24, top + 34 + k * 80], A(k ? '#7ee6ff' : '#e0a8ff', .45), 3.4); }
      gold(frame(-10), [x0 - 10, top - 30, x1 - x0 + 20, y1 - top + 54]);
      fill(frame(-4), '#7a5440');
      gold(frame(-1), [x0, top - 20, x1 - x0, y1 - top + 34]);
      fill(frame(6), lin(x0, top, x1, y1, [[0, '#4c5c9c'], [.45, '#262a66'], [1, '#3c2258']]));
      clipped(frame(6), () => {
        for (let i = 0; i < 4; i++) glow(m + Math.sin(t * .3 + i * 1.7) * (x1 - x0) * .35, top + (i + .5) * (y1 - top) / 4 + Math.cos(t * .4 + i) * 12, 46, ['#8cc8ff', '#d88ce8', '#6ce8d8', '#a88cff'][i], .4);
        srand(41); for (let i = 0; i < 34; i++) ell(x0 + R(x1 - x0), top + R(y1 - top), R(.5, 1.5), R(.5, 1.5), A('#eef4ff', .3 + .6 * Math.abs(Math.sin(t + i))));
        const s = (t * .16) % 1.6; if (s < 1) { const x = x0 - 30 + s * (x1 - x0 + 60); fill(poly([[x, top - 30], [x + 18, top - 30], [x - 34, y1 + 20], [x - 52, y1 + 20]]), A('#dce8ff', .16)); }
      });
      stroke(frame(7), A('#cfe0ff', .55), 1.4);
      h.icons.forEach(([x, y]) => seat(x, y, '#12103a', '#bcd0ff'));
      // curled filigree and the crowning moon
      for (const d of [-1, 1]) {
        const ex = m + d * ((x1 - x0) / 2 + 6), ey = (top + y1) / 2;
        bez([ex, ey - 34], [ex + d * 22, ey - 24], [ex + d * 22, ey - 2], [ex + d * 8, ey - 4], '#d3a950', 5); bez([ex + d * 8, ey - 4], [ex - d * 2, ey - 6], [ex + d * 4, ey - 18], [ex + d * 12, ey - 14], '#e8c374', 3.4);
        bez([ex, ey + 34], [ex + d * 20, ey + 26], [ex + d * 20, ey + 6], [ex + d * 7, ey + 8], '#a8804c', 4.6);
        ell(ex + d * 3, ey + 1, 6, 8, '#9c6cd8'); ell(ex + d * 3 - 2, ey - 2, 2, 3, A('#ffffff', .85)); glow(ex + d * 3, ey, 18, '#c8a0ff', .7);
        bez([m + d * 6, top - 28], [m + d * 26, top - 46], [m + d * 44, top - 30], [m + d * 32, top - 18], '#d3a950', 4.4);
      }
      const my = top - 42;
      glow(m, my, 36, '#cfe0ff', .6);
      fill((c) => { c.arc(m, my, 16, .62, Math.PI - .62); c.arc(m, my - 8, 14.5, Math.PI - .9, .9, true); }, lin(m - 16, my - 10, m + 16, my + 16, [[0, '#ffe9b4'], [1, '#b8884c']]));
      ell(m, my - 4, 7, 7, rad(m - 2, my - 6, 0, 8, [[0, '#ffffff'], [.4, '#ff9cd0'], [1, '#8c3c8c']])); glow(m, my - 4, 18, '#ff9cd0', .8);
      for (let i = 0; i < 9; i++) { const u = (t * .22 + i / 9) % 1; spark(m + Math.sin(i * 2.4 + u * 5) * (x1 - x0) * .34, y1 + 20 + u * 54, 2 * (1 - u), '#d8c0ff', 1 - u); }
    },
  });

  // paint fn once into an offscreen sprite (at the current render scale) and reuse it every frame
  const bakes = new Map();
  function bake(key, x0, y0, w, h, fn) {
    const tr = g.getTransform(), res = Math.min(1, Math.max(.4, Math.hypot(tr.a, tr.b))), k = key + '@' + res.toFixed(2);
    let s = bakes.get(k);
    if (s && !(s.width > 0 && s.height > 0)) { bakes.delete(k); s = null; }
    if (!s) {
      const cw = Math.ceil(w * res) + 2, ch = Math.ceil(h * res) + 2;
      if (!(cw > 2 && ch > 2 && cw <= 8192 && ch <= 8192)) { if (!bake.warned) { bake.warned = true; console.error('library bake: bad size ' + key + ' ' + w + 'x' + h + ' @' + res); } fn(); return; } // paint it live instead
      if (bakes.size > 24) { for (const v of bakes.values()) { v.width = 0; v.height = 0; } bakes.clear(); }
      s = document.createElement('canvas'); s.width = cw; s.height = ch;
      if (!(s.width > 0 && s.height > 0)) { fn(); return; }
      const c = s.getContext('2d'), prev = g; c.scale(res, res); c.translate(-x0, -y0); g = c;
      try { fn(); } finally { g = prev; } bakes.set(k, s);
    }
    g.drawImage(s, x0, y0, s.width / res, s.height / res);
  }
  return { use, srand, HOLD, owlPerched, owlFlying, glow, bake, k: { bake, TAU, R, srand, mix, A, warm, deep, cool, lin, rad, trace, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, wood, gold, lathe, glass, flame, candle, seat, ctx: () => g, owlPerched, owlFlying } };
})();

// Shared parts for the hall-matched holders: stone, crystal, books, cloth, creatures, props.
const P6 = (function () {
  const K = S5.k;
  const { TAU, R, mix, A, warm, deep, lin, rad, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, wood, gold, lathe } = K;
  const g = () => K.ctx();
  const WOOD = '#7c4c60', WOODL = '#98626e', WOODD = '#4e2e4c', STONE = '#7a6c9c', STONEL = '#a494c0', PAPER = '#f0dcc4', GOLD = '#d3a950';
  const W = (h) => h.x1 - h.x0, Ht = (h) => h.bot - h.top;
  const shuffled = (a) => a.slice().sort(() => R() - .5);
  // distinct items along a span: each at most once, spare room stays empty
  function spread(pool, x0, x1) {
    let used = 0; const pick = [];
    for (const it of pool) { if (used + it.w > x1 - x0) continue; pick.push(it); used += it.w + 5; }
    const spare = Math.max(0, x1 - x0 - used), k = pick.map(() => R(.5, 1.5)), sum = k.reduce((a, b) => a + b, 0) + 1;
    let x = x0 + spare / sum * .5; return pick.map((it, i) => { const at = x + it.w / 2; x += it.w + 5 + spare * k[i] / sum; return { ...it, x: at }; });
  }
  const block = (x, y, w, h, col = STONE, r = 6) => soft(rr(x, y, w, h, Math.min(r, w / 2, h / 2)), [x, y, w, h], col, { rim: .26, cool: .2 });
  // courses of unequal soft blocks
  function masonry(x0, y0, x1, y1, col, hh = 20) {
    let y = y1; let row = 0;
    while (y > y0 + 4) { const bh = Math.min(R(hh * .8, hh * 1.3), y - y0); let x = x0 + (row % 2 ? R(-8, 0) : 0); while (x < x1 - 3) { const w = Math.min(R(hh * 1.2, hh * 2.2), x1 - x); block(Math.max(x, x0), y - bh + .8, w - Math.max(0, x0 - x) - 1.4, bh - 1.4, mix(col, R() < .5 ? '#9c84a8' : '#54488c', R(.5)), 5); x += w; } y -= bh; row++; }
  }
  // a faceted gem painted with soft planes of light, no outline
  function gem(x, y, w, h, col, tilt = 0) {
    const c = g(); c.save(); c.translate(x, y); c.rotate(tilt);
    const tip = [0, -h], l = [-w / 2, -h * .7], r = [w / 2, -h * .68], bl = [-w * .46, 0], br = [w * .46, 0], mid = [-w * .06, -h * .66];
    fill(poly([bl, l, mid, [-w * .05, 0]]), lin(-w / 2, -h, 0, 0, [[0, mix(col, '#ffffff', .55)], [1, col]]));
    fill(poly([[-w * .05, 0], mid, r, br]), lin(0, -h, w / 2, 0, [[0, col], [1, deep(col, .45)]]));
    fill(poly([l, tip, mid]), mix(col, '#ffffff', .72)); fill(poly([mid, tip, r]), mix(col, '#ffffff', .28));
    curve([-w * .34, -h * .08], [-w * .38, -h * .4], [-w * .3, -h * .62], A('#ffffff', .75), Math.max(1, w * .07));
    c.restore();
  }
  function book(x, y, w, h, col, tilt = 0) { // upright spine, base at x,y
    const c = g(); c.save(); c.translate(x + w / 2, y); c.rotate(tilt);
    fill(rr(-w / 2, -h, w, h, 1.5), lin(-w / 2, 0, w / 2, 0, [[0, warm(col, .15)], [.45, col], [1, deep(col, .4)]]));
    const st = Math.floor(R(3));
    if (st === 0) for (const v of [.2, .8]) fill(rr(-w / 2, -h * v - 1, w, 1.8, 0), '#d9b060');
    else if (st === 1) fill(rr(-w / 2 + 1, -h * .74, w - 2, h * .2, 1), '#e8d4b8');
    else { ell(0, -h * .5, w * .22, w * .22, '#d9b060'); fill(rr(-w / 2, -h * .86, w, 1.4, 0), '#d9b060'); }
    c.restore();
  }
  const BOOKS = ['#8c3b56', '#a8603a', '#c79a4b', '#3f6e6c', '#35607e', '#5b4692', '#7d3f7e', '#8a5260'];
  function bookRun(x0, x1, y, maxH) { let x = x0; while (x < x1 - 3) { const w = Math.min(R(4.5, 10), x1 - x), lean = R() < .08 && x1 - x > 14; book(x + (lean ? 3 : 0), y, w, R(maxH * .62, maxH), mix(BOOKS[Math.floor(R(8))], '#4c3f7c', R(.22)), lean ? .2 : 0); x += w + (lean ? 8 : .5); } }
  function bookStack(x, y, n, w = 40) { let yy = y; for (let i = 0; i < n; i++) { const bw = w * R(.72, 1), hh = R(7, 10), off = R(-4, 4), col = BOOKS[Math.floor(R(8))]; yy -= hh; soft(rr(x - bw / 2 + off, yy, bw, hh, 2.5), [x - bw / 2 + off, yy, bw, hh], col); fill(rr(x - bw / 2 + off + 5, yy + 2, bw - 7, hh - 4, 1), PAPER); } }
  function openBook(x, y, s, t = 0, cover = '#6c2c64') {
    soft(blob([[x - 30 * s, y + 2 * s], [x, y - 2 * s], [x + 30 * s, y + 2 * s], [x + 27 * s, y - 17 * s], [x, y - 14 * s], [x - 27 * s, y - 17 * s]]), [x - 30 * s, y - 17 * s, 60 * s, 20 * s], cover);
    for (const d of [-1, 1]) { soft((c) => { c.moveTo(x, y - 12 * s); c.quadraticCurveTo(x + d * 13 * s, y - 26 * s, x + d * 26 * s, y - 18 * s); c.lineTo(x + d * 27 * s, y - 2 * s); c.quadraticCurveTo(x + d * 13 * s, y - 7 * s, x, y + s); c.closePath(); }, [x - 27 * s, y - 26 * s, 54 * s, 27 * s], PAPER, { cool: .1 }); for (let i = 0; i < 4; i++) curve([x + d * 4 * s, y - (11 - i * 3.4) * s], [x + d * 13 * s, y - (18 - i * 3.6) * s], [x + d * (22 - (i % 2) * 5) * s, y - (14 - i * 3.6) * s], A('#5c3470', .65), s); }
  }
  function leaf(x, y, s, a, col) { const c = g(); c.save(); c.translate(x, y); c.rotate(a); fill((p) => { p.moveTo(-9 * s, 0); p.quadraticCurveTo(0, -7 * s, 10 * s, 0); p.quadraticCurveTo(0, 7 * s, -9 * s, 0); }, lin(0, -5 * s, 0, 5 * s, [[0, warm(col, .3)], [.5, col], [1, deep(col, .4)]])); curve([-7 * s, 0], [0, -1 * s], [8 * s, 0], A('#eaffe0', .3), .8); c.restore(); }
  function quill(x, y, a, s = 1, col = '#e8e0ff') { // nib at x,y
    const c = g(); c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    fill((p) => { p.moveTo(0, -8); p.bezierCurveTo(-13, -20, -11, -42, 5, -56); p.bezierCurveTo(8, -48, 12, -40, 9, -34); p.quadraticCurveTo(7, -33, 11, -31); p.bezierCurveTo(12, -22, 8, -13, 0, -8); }, lin(-10, -50, 10, -10, [[0, '#ffffff'], [.45, col], [1, deep(col, .35)]]));
    bez([0, 2], [1, -14], [-1, -36], [5, -54], '#b8944c', 1.8);
    for (let i = 0; i < 7; i++) { curve([.6, -12 - i * 5.6], [-5, -15 - i * 5.8], [-8 + i * .5, -21 - i * 5.6], A('#6c5c98', .45), .8); curve([.6, -13 - i * 5.6], [5, -16 - i * 5.4], [8 - i * .2, -21 - i * 5.2], A('#6c5c98', .4), .8); }
    fill(poly([[-1.6, -3], [1.6, -3], [0, 3]]), '#d3a950');
    c.restore();
  }
  const RUNES = [...'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ'];
  function rune(x, y, i, size, col) { const c = g(); c.font = `${size}px "Segoe UI Historic","Segoe UI Symbol"`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(RUNES[((i % RUNES.length) + RUNES.length) % RUNES.length], x, y); }
  // what holds a floating piece up: drifting shards, a ring of light and motes (no legs)
  function levitate(x, y, w, t, col = '#b89cff') {
    glow(x, y + 8, w * .5, col, .4);
    stroke(oval(x, y + 14, w * .3, 7), A(col, .5), 2);
    for (let i = 0; i < 8; i++) { const u = (t * .22 + i / 8) % 1; spark(x + Math.sin(i * 2.4 + u * 5) * w * .36, y + u * 46, 1.9 * (1 - u), col, 1 - u); }
  }
  const sack = (x, y, s, col = '#a8848c') => { soft(blob([[x - 5 * s, y - 34 * s], [x + 7 * s, y - 34 * s], [x + 22 * s, y - 12 * s], [x + 17 * s, y], [x - 18 * s, y], [x - 21 * s, y - 14 * s]]), [x - 21 * s, y - 34 * s, 43 * s, 34 * s], col); curve([x - 7 * s, y - 28 * s], [x + s, y - 25 * s], [x + 9 * s, y - 28 * s], GOLD, 3 * s); };
  const barrel = (x, y, s, col = WOODL) => { lathe(x, [[14 * s, y - 40 * s], [20 * s, y - 21 * s], [15 * s, y]], col); for (const v of [-33, -9]) curve([x - 17 * s, y + v * s], [x, y + (v + 5) * s], [x + 17 * s, y + v * s], '#a8883c', 3 * s); ell(x, y - 40 * s, 14 * s, 4 * s, warm(col, .3)); };
  const lantern = (x, y, len, t, ph = 0) => { const sw = Math.sin(t * 1.4 + ph) * 3, ly = y + len; curve([x, y], [x, y + len * .5], [x + sw, ly], GOLD, 1.6); lathe(x + sw, [[3, ly], [9, ly + 6]], GOLD); glow(x + sw, ly + 15, 34, '#ffab50', .7); soft(rr(x + sw - 7, ly + 6, 14, 18, 6), [x + sw - 7, ly + 6, 14, 18], '#ffd890', { cool: 0 }); curve([x + sw, ly + 6], [x + sw, ly + 15], [x + sw, ly + 24], '#a87c3c', 1.4); lathe(x + sw, [[8, ly + 23], [3, ly + 29]], GOLD); };
  // a curled cabriole leg with a gilt foot
  const leg = (x, y0, y1, d, col = WOOD, w = 10) => { const h = y1 - y0; bez([x, y0], [x + d * h * .3, y0 + h * .22], [x - d * h * .12, y1 - h * .35], [x + d * h * .14, y1 - 2], deep(col, .15), w); bez([x - 2, y0], [x + d * h * .3 - 2, y0 + h * .22], [x - d * h * .12 - 2, y1 - h * .35], [x + d * h * .14 - 2, y1 - 4], A('#ffd8b0', .3), w * .28); gold(oval(x + d * h * .14, y1 - 2, w * .75, w * .45), [x + d * h * .14 - w, y1 - w, w * 2, w * 1.6]); };
  // a thick 3/4 top with a front edge; returns the y where things stand
  function top3(x0, x1, y, depth, col = '#9c6670') {
    const slab = (c) => { c.moveTo(x0 + 14, y - depth); c.lineTo(x1 - 14, y - depth); c.lineTo(x1, y); c.quadraticCurveTo((x0 + x1) / 2, y + 6, x0, y); c.closePath(); };
    wood(slab, [x0, y - depth, x1 - x0, depth + 4], col);
    clipped(slab, () => fill(slab, rad(x0 + (x1 - x0) * .35, y - depth / 2, 4, (x1 - x0) * .65, [[0, A('#ffbe78', .3)], [1, A('#1c0c34', .25)]])));
    wood((c) => { c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + 6, x1, y); c.lineTo(x1 - 3, y + 13); c.quadraticCurveTo((x0 + x1) / 2, y + 20, x0 + 3, y + 13); c.closePath(); }, [x0, y, x1 - x0, 20], deep(col, .18));
    curve([x0 + 2, y + 1], [(x0 + x1) / 2, y + 7], [x1 - 2, y + 1], A('#ffd8b0', .55), 1.6);
    return y - depth * .35;
  }
  // an irregular natural backing around a box: every call gets a different silhouette
  function outline(x0, y0, x1, y1, kind = 0) {
    const w = x1 - x0, h = y1 - y0, m = (x0 + x1) / 2, j = () => R(-9, 9);
    const K_ = ((kind % 4) + 4) % 4;
    const crown = K_ === 0 ? [[x0 - 22, y0 + 6], [x0 + w * .22, y0 - 66], [x0 + w * .42, y0 - 20], [x0 + w * .7, y0 - 36], [x1 + 24, y0 + 16]]            // one tall shoulder
      : K_ === 1 ? [[x0 - 26, y0 + 28], [x0 - 2, y0 - 34], [m, y0 - 62], [x1 + 2, y0 - 30], [x1 + 26, y0 + 30]]                                                  // round dome
        : K_ === 2 ? [[x0 - 18, y0 - 28], [x0 + w * .28, y0 - 12], [x0 + w * .55, y0 - 40], [x1 - w * .12, y0 - 72], [x1 + 24, y0 + 4]]                            // rising wave
          : [[x0 - 14, y0 - 6], [x0 + w * .18, y0 - 44], [x0 + w * .36, y0 - 10], [m + w * .08, y0 - 70], [x1 - w * .2, y0 - 14], [x1 + 18, y0 - 38]];              // peaks
    return [[x0 - 4, y1 + 8], [x0 - 28 + j(), y1 - h * .24], [x0 - 6 + j(), y1 - h * .55]].concat(crown.map(([x, y]) => [x + j(), y + j()]), [[x1 + 6 + j(), y1 - h * .58], [x1 + 28 + j(), y1 - h * .26], [x1 + 4, y1 + 8]]);
  }
  function panel(x0, y0, x1, y1, col, arch = 24, inner = null) {
    const pts = outline(x0, y0, x1, y1, Math.floor(R(4))), m = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const p = (d) => blob(pts.map(([x, y]) => [x + (m - x) * d / Math.max(40, (x1 - x0) / 2), y + (cy - y) * d / Math.max(40, (y1 - y0) / 2)]));
    const box = [x0 - 30, y0 - 70, x1 - x0 + 60, y1 - y0 + 80];
    soft(p(0), box, col);
    if (inner) { fill(p(11), lin(0, y0 - 20, 0, y1, [[0, deep(inner, .35)], [1, inner]])); clipped(p(11), () => glow(m, y1, (x1 - x0) * .55, '#ffab58', .3)); }
    return p;
  }
  // one uneven pool of shade behind the whole group - never a cell per icon
  function hush(h, col = '#140a2a', a = .5) {
    const blot = (x, y, r, al) => fill(oval(x, y, r, r * .9), rad(x, y, r * .15, r, [[0, A(col, al)], [.6, A(col, al * .6)], [1, A(col, 0)]]));
    S5.srand(Math.round(h.x0 * 3 + h.top));
    for (const [x, y] of h.icons) blot(x + R(-12, 12), y + R(-8, 14), R(56, 76), a);
    for (let i = 0; i < 3; i++) blot(h.x0 + R(h.x1 - h.x0), h.top + R(h.bot - h.top), R(60, 94), a * .4);
  }
  function cat(x, y, s, t, col = '#8c74b0') { // sitting, base x,y
    const c = g(); c.save(); c.translate(x, y); c.scale(s, s);
    shade(0, 1, 22, 5, .45);
    const tail = Math.sin(t * 1.7) * 6;
    bez([-10, -4], [-34, 2], [-32, -22], [-22 + tail, -28], deep(col, .15), 8); bez([-12, -5], [-33, 0], [-31, -21], [-22 + tail, -27], A('#ffd8c0', .3), 2.4);
    soft(blob([[-15, -2], [-14, -20], [-4, -31], [9, -30], [13, -14], [11, 0], [-6, 2]]), [-15, -31, 28, 33], col);
    soft(oval(-8, -9, 9.5, 10), [-18, -19, 20, 20], mix(col, '#ffffff', .08));
    ell(5, -17, 6, 10, A('#f0e0f4', .75));
    for (const dx of [2, 10]) { soft(rr(dx - 2.6, -13, 5.2, 13, 2.6), [dx - 3, -13, 6, 13], mix(col, '#ffffff', .12)); soft(oval(dx + .4, -.5, 4, 2.6), [dx - 4, -3, 8, 5], '#e8d8f0'); }
    c.translate(5, -39); c.rotate(Math.sin(t * .6) * .1);
    for (const d of [-1, 1]) { soft(blob([[d * 3, -9], [d * 11, -19], [d * 13, -4], [d * 8, 0]]), [d < 0 ? -13 : 3, -19, 10, 19], col); fill(blob([[d * 5.4, -9], [d * 10, -15], [d * 11, -6]]), '#e89cbc'); }
    soft(blob([[-13, -3], [-8, -11], [8, -11], [13, -3], [11, 7], [0, 11], [-11, 7]]), [-13, -11, 26, 22], col);
    const shut = (t % 4.6) < .18;
    for (const d of [-5.4, 5.4]) { if (shut) curve([d - 3.4, -1], [d, 2], [d + 3.4, -1], '#2a1838', 1.6); else { ell(d, -1, 3.8, 4.2, '#a8f0c8'); ell(d + .3, -1, 1.7, 3.4, '#1c1030'); ell(d - 1, -2.6, 1.1, 1.1, '#fff'); } }
    ell(0, 4, 5.4, 3.8, '#f0e0f4'); fill(poly([[-1.8, 2], [1.8, 2], [0, 4.4]]), '#d86c94');
    for (const d of [-1, 1]) for (const k of [0, 3]) curve([d * 4, 4 + k * .4], [d * 11, 3 + k], [d * 18, 2 + k * 1.8], A('#f4ecff', .65), .8);
    curve([-9, 9], [0, 14], [9, 9], '#c84c7c', 3); gold(oval(0, 13, 3, 3.4), [-3, 10, 6, 7]);
    c.restore();
  }
  function frog(x, y, s, t) {
    const c = g(); c.save(); c.translate(x, y); c.scale(s, s);
    const col = '#6cb89c', puff = Math.max(0, Math.sin(t * 2.4));
    shade(0, 1, 18, 4, .45);
    for (const d of [-1, 1]) { soft(blob([[d * 6, -10], [d * 19, -13], [d * 20, -2], [d * 9, 0]]), [d < 0 ? -20 : 6, -13, 14, 13], deep(col, .1)); for (let i = 0; i < 3; i++) curve([d * 15, -1], [d * (18 + i * 2), 0], [d * (17 + i * 3.4), 2], col, 2.2); }
    soft(blob([[-13, -8], [-9, -19], [9, -19], [13, -8], [8, 0], [-8, 0]]), [-13, -19, 26, 19], col);
    ell(0, -5 - puff, 8 + puff * 1.5, 6 + puff, '#e8f4c0');
    for (const d of [-1, 1]) { soft(oval(d * 7, -20, 6, 6), [d * 7 - 6, -26, 12, 12], col); const shut = (t % 3.3) < .15; ell(d * 7, -20.5, 4, shut ? .8 : 4, '#fff2c0'); if (!shut) { ell(d * 7, -20.3, 2.2, 2.6, '#1c1030'); ell(d * 7 - .8, -21.4, .8, .8, '#fff'); } soft(rr(d * 5 - 1.8, -8, 3.6, 9, 1.8), [d * 5 - 2, -8, 4, 9], col); }
    curve([-6, -12], [0, -9], [6, -12], '#2c5c54', 1.4); for (const [px, py] of [[-9, -12], [10, -11], [-5, -16]]) ell(px, py, 1.5, 1.5, A('#2c6c60', .8));
    c.restore();
  }
  // butterfly seen from above: fore- and hindwings that fold in perspective as they beat, dark rims, pale spots, body + antennae
  function butterfly(x, y, s, t, ph, col) {
    const c = g(), beat = Math.sin(t * 9 + ph), f = .18 + .82 * Math.abs(beat), rim = mix(col, '#2a1236', .55), pale = mix(col, '#ffffff', .55), deepc = mix(col, '#7a2a4a', .25);
    glow(x, y, 16 * s, col, .45);
    c.save(); c.translate(x, y); c.scale(s * 1.25, s * 1.25); c.rotate(Math.sin(t * 1.3 + ph) * .12);
    for (const d of [-1, 1]) {
      c.save(); c.scale(d * f, 1);
      c.fillStyle = rim; c.beginPath(); c.moveTo(.6, -1.6); c.bezierCurveTo(3, -9.6, 10.6, -10.4, 11.4, -6.4); c.bezierCurveTo(12, -3, 7.6, -.4, .6, .4); c.fill();   // forewing
      c.fillStyle = col; c.beginPath(); c.moveTo(1, -1.4); c.bezierCurveTo(3.2, -8.2, 9.4, -8.8, 10, -6); c.bezierCurveTo(10.4, -3.4, 6.8, -1.2, 1, 0); c.fill();
      c.fillStyle = rim; c.beginPath(); c.moveTo(.6, .6); c.bezierCurveTo(6.6, .4, 9.6, 3.4, 8, 6.8); c.bezierCurveTo(6.4, 9.4, 2.2, 7, .6, 2.4); c.fill();     // hindwing
      c.fillStyle = deepc; c.beginPath(); c.moveTo(1, 1); c.bezierCurveTo(5.8, 1, 8, 3.6, 6.8, 6); c.bezierCurveTo(5.4, 7.8, 2.4, 6, 1, 2.4); c.fill();
      c.fillStyle = pale; c.beginPath(); c.arc(7.6, -6, 1.1, 0, TAU); c.arc(9.4, -4.6, .8, 0, TAU); c.fill(); c.beginPath(); c.arc(5, 4.4, .9, 0, TAU); c.fill(); // spots
      c.fillStyle = A('#ffffff', .25); c.beginPath(); c.moveTo(1.2, -1.6); c.bezierCurveTo(3, -6.4, 6.4, -7.6, 8, -7.2); c.lineTo(1.6, -.8); c.fill();             // sheen
      c.restore();
    }
    c.fillStyle = '#2a1838'; c.beginPath(); c.ellipse(0, -.2, 1.1, 5.4, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(0, -5.6, 1.3, 0, TAU); c.fill();
    c.strokeStyle = '#2a1838'; c.lineWidth = .6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-.4, -6.4); c.quadraticCurveTo(-1.6, -9.4, -3.2, -10.4); c.moveTo(.4, -6.4); c.quadraticCurveTo(1.6, -9.4, 3.2, -10.4); c.stroke();
    c.fillStyle = '#2a1838'; c.beginPath(); c.arc(-3.2, -10.4, .6, 0, TAU); c.arc(3.2, -10.4, .6, 0, TAU); c.fill();
    c.restore();
  }
  return { K, g, WOOD, WOODL, WOODD, STONE, STONEL, PAPER, GOLD, BOOKS, RUNES, W, Ht, shuffled, spread, block, masonry, gem, book, bookRun, bookStack, openBook, leaf, quill, rune, levitate, sack, barrel, lantern, leg, top3, panel, outline, hush, cat, frog, butterfly };
})();
// every holder: n = number, where = 'floor' | 'float' | 'both', shapes, extra [left,right,up,down], base(h), life(h,t)
const H6 = [];

// Batch A: 2 memory basin, 3 levitation circle, 4 mirror, 6 gateway, 7 great table, 9 writing scroll, 10 carpet.
(function () {
  const { K, g, WOOD, WOODL, WOODD, STONE, STONEL, PAPER, GOLD, W, Ht, shuffled, spread, block, masonry, gem, book, bookStack, openBook, leaf, quill, rune, levitate, lantern, leg, top3, panel, cat } = P6;
  const { TAU, R, mix, A, warm, deep, lin, rad, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, wood, gold, lathe, glass, flame, candle, seat } = K;

  // ============ 2 memory basin: a moonstone font, memories rising as silver scenes
  H6.push({
    n: 2, name: 'Memory Basin', where: 'floor', shapes: [[1, 1], [3, 1], [5, 1], [3, 2]], extra: [96, 96, 26, 122],
    base(h) {
      const m = h.x, gy = h.bot + 116, ry = h.bot + 36, rw = Math.max(68, Math.min(120, W(h) * .34 + 36));
      shade(m, gy, rw + 26, 16, .6);
      soft(oval(m, gy - 6, 52, 13), [m - 52, gy - 19, 104, 26], '#6c609c'); soft(oval(m, gy - 14, 36, 9), [m - 36, gy - 23, 72, 18], STONEL);
      lathe(m, [[26, ry + 28], [11, ry + 42], [14, ry + 56], [9, gy - 36], [24, gy - 18]], '#9488bc');
      for (const d of [-1, 1]) { bez([m + d * 8, gy - 22], [m + d * 40, gy - 36], [m + d * 14, ry + 56], [m + d * (rw - 18), ry + 24], '#a8824c', 4.4); bez([m + d * 8, gy - 23], [m + d * 38, gy - 37], [m + d * 13, ry + 55], [m + d * (rw - 19), ry + 23], A('#ffe9b4', .7), 1.4); }
      const bowl = (c) => { c.moveTo(m - rw, ry); c.bezierCurveTo(m - rw * .96, ry + 34, m - rw * .4, ry + 38, m, ry + 38); c.bezierCurveTo(m + rw * .4, ry + 38, m + rw * .96, ry + 34, m + rw, ry); c.closePath(); };
      soft(bowl, [m - rw, ry, rw * 2, 38], '#a498cc', { rim: .4, cool: .36 });
      curve([m - rw + 6, ry + 16], [m, ry + 36], [m + rw - 6, ry + 16], GOLD, 3.4);
      for (let i = -3; i <= 3; i++) { const u = i / 3.6; rune(m + u * rw, ry + 14 - u * u * 6, 4 + i + 3, 11, A('#e8f4ff', .85)); }
      soft(oval(m, ry, rw + 4, 11), [m - rw - 4, ry - 11, rw * 2 + 8, 22], '#c4b8e4');
      h.rw = rw; h.ry = ry;
    },
    life(h, t) {
      const m = h.x, ry = h.ry, rw = h.rw;
      const pool = oval(m, ry - .5, rw - 7, 7.4);
      fill(pool, rad(m - rw * .2, ry - 2, 2, rw, [[0, '#f0feff'], [.35, '#8ce8f0'], [1, '#3c4c9c']]));
      clipped(pool, () => { for (let i = 0; i < 4; i++) { const a = t * (1.1 - i * .2) + i * 1.7; stroke((p) => p.ellipse(m, ry, (rw - 10) * (1 - i * .22), 6.4 * (1 - i * .18), 0, a, a + 3.2), A('#ffffff', .75), 1.3); } });
      glow(m, ry - 8, rw * 1.2, '#8ce4ff', .5);
      { const cx = m, cy = h.top + Ht(h) / 2 - 2, rx = W(h) / 2 + 40, ry = Ht(h) / 2 + 30;
        const cloud = (k) => (c) => { for (let j = 0; j <= 60; j++) { const a = j / 60 * TAU, w = 1 + .13 * Math.sin(a * 3 + t * .8) + .08 * Math.sin(a * 5 - t * .6) + .05 * Math.sin(a * 9 + t); const px = cx + Math.cos(a) * rx * w * k, py = cy + Math.sin(a) * ry * w * k; j ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };
        // a column of silver mist rising out of the basin into the memory cloud, so the two read as one thing
        const cb = cy + ry * .9, col = (c) => { c.moveTo(m - rw + 12, h.ry - 2); c.bezierCurveTo(m - rw * .5, h.ry - 30, m - rx * .7, cb + 20, m - rx * .55, cb - 10); c.lineTo(m + rx * .55, cb - 10); c.bezierCurveTo(m + rx * .7, cb + 20, m + rw * .5, h.ry - 30, m + rw - 12, h.ry - 2); c.closePath(); };
        fill(col, lin(0, h.ry, 0, cb - 10, [[0, A('#c8f4ff', .42)], [1, A('#6c8cd0', .3)]]));
        for (let i = 0; i < 3; i++) { const u = (t * .2 + i / 3) % 1, xx = m + Math.sin(t * .7 + i * 2.1) * rw * .4; curve([xx, h.ry - 4 - u * 10], [xx + 14, h.ry - 20 - u * 40], [xx - 6, h.ry - 40 - u * (h.ry - cb - 30)], A('#eafcff', Math.sin(u * Math.PI) * .45), 2); }
        glow(cx, cy, Math.max(rx, ry) * 1.35, '#9cd8ff', .34); fill(cloud(1.12), A('#a8e0f8', .2)); fill(cloud(1), rad(cx, cy, 10, Math.max(rx, ry) * 1.15, [[0, A('#24306c', .8)], [.7, A('#3c5494', .66)], [1, A('#a8d8f8', .5)]])); stroke(cloud(1), A('#eafcff', .55), 1.6);
        for (let i = 0; i < 6; i++) { const a = t * .3 + i * 1.05; spark(cx + Math.cos(a) * rx * .96, cy + Math.sin(a) * ry * .96, 2 + (i % 3), '#c8faff', .85); } }
      h.icons.forEach(([x, y], i) => {
        if (y > h.bot - 60) { const p0 = [m + (x - m) * .4, ry - 2], p1 = [x + Math.sin(t * 1.5 + i * 2) * 24, (ry + y) / 2 + 26], p2 = [x, y + 42]; curve(p0, p1, p2, A('#aef2ff', .22), 9); curve(p0, p1, p2, A('#eafcff', .65), 1.5); const u = (t * .4 + i * .23) % 1, v = 1 - u; spark(v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0], v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1], 2, '#c8faff', Math.sin(u * Math.PI)); }
      });
      for (const [dx, k] of [[-rw - 38, 1]]) { const y = h.bot + 62 + Math.sin(t * 1.3 + k * 2) * 5; glass(m + dx, y + 20, 11, k ? '#c8a8ff' : '#a8f0e0', t, k ? 1 : 2); }
      candle(m + rw + 52, h.bot + 110, 26, t, 3);
    },
  });

  // ============ 3 levitation circle (liked): kept, only for icons that are NOT on the floor
  H6.push({
    n: 3, name: 'Arcane Levitation Circle', where: 'float', shapes: [[1, 1], [2, 1], [2, 2], [3, 2], [5, 1]], extra: [90, 90, 56, 92],
    base() {},
    life(h, t) {
      const m = h.x, rw = Math.max(66, W(h) / 2 + 34), fy = h.bot + 40;
      glow(m, fy, rw * 1.3, '#a074ff', .55);
      fill(oval(m, fy, rw, rw * .23), rad(m, fy, 4, rw, [[0, A('#d8bcff', .55)], [.6, A('#5c34a8', .4)], [1, A('#2c1460', .05)]]));
      for (const [r, col, w] of [[1, '#e8d4ff', 2.4], [.86, '#c9a4ff', 1], [.6, '#8cf0ff', 1.8], [.3, '#ffe0a0', 1.4]]) stroke(oval(m, fy, rw * r, rw * r * .23), A(col, .9), w);
      const n = Math.min(24, Math.floor(rw / 5.6));
      for (let i = 0; i < n; i++) { const a = t * .35 + i / n * TAU; rune(m + Math.cos(a) * rw * .93, fy + Math.sin(a) * rw * .214, i, 10, A('#f4ecff', .65 + .35 * Math.sin(a))); }
      for (let i = 0; i < 3; i++) { const a = -t * .5 + i / 3 * TAU, b = a + TAU / 3; curve([m + Math.cos(a) * rw * .6, fy + Math.sin(a) * rw * .138], [m, fy], [m + Math.cos(b) * rw * .6, fy + Math.sin(b) * rw * .138], A('#8cf0ff', .7), 1.4); }
      P6.hush(h, '#1c0c48', .5);
      for (let i = 0; i < 14; i++) { const a = t * .22 + i * 2.4, rx = W(h) / 2 + 24 + (i % 4) * 9, ry = Ht(h) / 2 + 20 + (i % 3) * 9; const px = h.x + Math.cos(a) * rx, py = h.top + Ht(h) / 2 + Math.sin(a) * ry; if (i % 2) rune(px, py, i, 13, A('#e8d8ff', .75)); }
      h.icons.forEach(([x, y], i) => {
        if (y > h.bot - 60) for (let k = 0; k < 2; k++) curve([m + (x - m) * .55 + k * 8 - 4, fy], [x + Math.sin(t * 1.8 + i + k * 3) * 16, (y + fy) / 2 + 18], [x + k * 12 - 6, y + 40], A(k ? '#8cf0ff' : '#d8b8ff', .5), 1.5);
      });
      { const y = h.top + Ht(h) * .35 + Math.sin(t * 1.3) * 8, x = m - W(h) / 2 - 50; glow(x, y, 56, '#b48cf0', .55); gem(x, y + 22, 22, 44, '#b48cf0', -Math.sin(t * .7) * .2); gem(x, y + 22, 18, -18, '#b48cf0'); }
      { const y = h.top + Ht(h) * .62 + Math.sin(t * 1.1 + 2) * 8, x = m + W(h) / 2 + 52; glow(x, y - 8, 44, '#8ca8ff', .55); openBook(x, y, .8, t, '#3c4c8c'); }
      for (let i = 0; i < 10; i++) { const u = (t * .3 + i / 10) % 1; spark(m + Math.sin(i * 2.4) * rw * .8, fy - u * 36, 1.8 * (1 - u), '#e0c8ff', 1 - u); }
      // what the circle lifts: books, a stone and a candle drifting slowly round the group (dimmer when behind it)
      const orx = W(h) / 2 + 76, ory = Ht(h) / 2 + 48, ocy = h.top + Ht(h) / 2;
      for (let i = 0; i < 5; i++) {
        const a = t * .16 + i / 5 * TAU, sa = Math.sin(a), x = m + Math.cos(a) * orx, y = ocy + sa * ory + Math.sin(t * 1.2 + i) * 4;
        // the orbit is an ellipse wide enough to clear every icon cell and label
        const c = g(); c.save(); c.globalAlpha = sa < 0 ? .6 : 1; c.translate(x, y); c.scale(1.3, 1.3); c.translate(-x, -y); glow(x, y - 8, 22, '#b48cf0', .4);
        if (i === 0 || i === 3) { const SB = ['#8c3b56', '#35607e', '#5b4692']; K.srand(40 + i); c.translate(x, y); c.rotate(Math.sin(t * .6 + i) * .4); book(-6, 0, 12, 22, SB[i % 3]); book(5, 0, 9, 18, SB[(i + 1) % 3], .2); }
        else if (i === 1) soft(blob([[x - 12, y - 2], [x - 6, y - 13], [x + 9, y - 11], [x + 13, y + 1], [x + 3, y + 7], [x - 9, y + 6]]), [x - 12, y - 13, 25, 20], '#7a6c9c', { rim: .3 });
        else if (i === 2) { soft(rr(x - 4, y - 16, 8, 18, 2), [x - 4, y - 16, 8, 18], '#efe2cc'); flame(x, y - 16, 1, t, i); }
        else { c.translate(x, y); c.rotate(t * .3); fill(rr(-9, -12, 18, 16, 2), '#e8d4b4'); for (let k = 0; k < 3; k++) fill(rr(-6, -9 + k * 4, 12, 1.2, 0), A('#5c3a30', .6)); }
        c.restore();
      }
    },
  });

  // ============ 4 mirror of wishes, floor version (the floating one is the approved test piece)
  const MIRROR = S5.HOLD.find((d) => d.id === 'mirror');
  H6.push({
    n: 4, name: 'Mirror of Wishes', where: 'floor', shapes: [[1, 1], [1, 2], [2, 2], [3, 1]], extra: [70, 70, 92, 96],
    base(h) {
      if (h.float) return;
      const x0 = h.x0 - 20, x1 = h.x1 + 20, m = h.x, gy = h.bot + 56, y1 = h.bot + 18;
      shade(m, gy, (x1 - x0) / 2 + 24, 12, .6);
      for (const d of [-1, 1]) { const px = m + d * ((x1 - x0) / 2 + 8); bez([px, h.top + 36], [px + d * 14, y1], [px - d * 6, gy - 20], [px + d * 14, gy - 2], '#6c4468', 9); bez([px - 2, h.top + 36], [px + d * 12, y1], [px - d * 8, gy - 20], [px + d * 12, gy - 4], A('#ffd8b0', .35), 2.6); gold(oval(px + d * 14, gy - 2, 10, 5.5), [px + d * 14 - 10, gy - 8, 20, 12]); gold(oval(px, h.top + 36, 7, 7), [px - 7, h.top + 29, 14, 14]); }
      bez([m - (x1 - x0) / 2 - 6, gy - 22], [m - 20, gy - 6], [m + 20, gy - 6], [m + (x1 - x0) / 2 + 6, gy - 22], '#a8824c', 5);
    },
    life(h, t) {
      if (h.float) return MIRROR.life(h, t);
      const x0 = h.x0 - 20, x1 = h.x1 + 20, m = h.x, top = h.top - 18, y1 = h.bot + 16;
      glow(m, (top + y1) / 2, (y1 - top) * .7 + 20, '#9c8cff', .28);
      const frame = (d) => (c) => { c.moveTo(x0 + d, (top + y1) / 2); c.bezierCurveTo(x0 + d, top + 24, x0 + 14 + d, top + d, m, top - 20 + d); c.bezierCurveTo(x1 - 14 - d, top + d, x1 - d, top + 24, x1 - d, (top + y1) / 2); c.bezierCurveTo(x1 - d, y1 - 8, x1 - 10 - d, y1 - d, m, y1 + 8 - d); c.bezierCurveTo(x0 + 10 + d, y1 - d, x0 + d, y1 - 8, x0 + d, (top + y1) / 2); };
      gold(frame(-9), [x0 - 9, top - 29, x1 - x0 + 18, y1 - top + 46]); fill(frame(-3), '#7a5440'); gold(frame(0), [x0, top - 20, x1 - x0, y1 - top + 28]);
      fill(frame(7), lin(x0, top, x1, y1, [[0, '#4c5c9c'], [.45, '#262a66'], [1, '#3c2258']]));
      clipped(frame(7), () => {
        for (let i = 0; i < 4; i++) glow(m + Math.sin(t * .3 + i * 1.7) * (x1 - x0) * .35, top + (i + .5) * (y1 - top) / 4, 44, ['#8cc8ff', '#d88ce8', '#6ce8d8', '#a88cff'][i], .4);
        const s = (t * .16) % 1.6; if (s < 1) { const x = x0 - 30 + s * (x1 - x0 + 60); fill(poly([[x, top - 30], [x + 18, top - 30], [x - 34, y1 + 20], [x - 52, y1 + 20]]), A('#dce8ff', .16)); }
      });
      h.icons.forEach(([x, y]) => seat(x, y, '#12103a', '#bcd0ff'));
      for (const d of [-1, 1]) bez([m + d * 6, top - 26], [m + d * 28, top - 46], [m + d * 46, top - 30], [m + d * 32, top - 16], '#d3a950', 4.4);
      glow(m, top - 34, 28, '#ff9cd0', .7); ell(m, top - 34, 10, 11, rad(m - 3, top - 38, 0, 12, [[0, '#ffffff'], [.4, '#ff9cd0'], [1, '#8c3c8c']]));
      for (let i = 0; i < 4; i++) spark((i % 2 ? x1 + 22 : x0 - 22) + Math.sin(t * .8 + i) * 8, top + 20 + i * (y1 - top) / 4, 2.2, '#e0c8ff', Math.max(0, Math.sin(t * 1.7 + i * 2)));
    },
  });

  // ============ 6 gateway: an elven ring-gate of pale stone and living gold; stands or hovers
  H6.push({
    n: 6, name: 'Moonwell Gateway', where: 'floor', shapes: [[1, 1], [2, 2], [3, 2], [4, 3]], extra: [86, 86, 96, 78],
    base(h) {
      const x0 = h.x0 - 24, x1 = h.x1 + 24, m = h.x, gy = h.bot + 30, spring = h.top + Math.min(40, Ht(h) * .3);
      if (!h.float) { shade(m, gy + 8, (x1 - x0) / 2 + 50, 15, .6); soft(blob([[x0 - 40, gy + 6], [x0 - 20, gy - 8], [x1 + 20, gy - 8], [x1 + 40, gy + 6], [m, gy + 18]]), [x0 - 40, gy - 8, x1 - x0 + 80, 26], '#7c6ca4'); soft(oval(m, gy - 6, (x1 - x0) / 2 + 8, 8), [x0 - 8, gy - 14, x1 - x0 + 16, 16], '#a898c8'); }
      for (const [px, d] of [[x0 - 10, -1], [x1 + 10, 1]]) {
        const low = h.float ? h.bot + 6 : gy - 4;
        const pillar = (c) => { c.moveTo(px - 16, low); c.bezierCurveTo(px - 8, low - 30, px - 12, spring + 20, px - 11, spring); c.lineTo(px + 11, spring); c.bezierCurveTo(px + 12, spring + 20, px + 8, low - 30, px + 16, low); c.quadraticCurveTo(px, low + (h.float ? 22 : 6), px - 16, low); };
        soft(pillar, [px - 16, spring, 32, low - spring + 10], '#a294c4', { rim: .4, cool: .34 });
        bez([px - 6, low], [px + 14, low - (low - spring) * .35], [px - 14, low - (low - spring) * .7], [px + 4 * d, spring - 4], '#b88c4c', 3.6);
        soft(rr(px - 17, spring - 9, 34, 12, 6), [px - 17, spring - 9, 34, 12], '#c8bce4');
        for (let i = 0; i < 5; i++) leaf(px + (i % 2 ? 9 : -9), low - 14 - i * (low - spring - 20) / 5, .75, (i % 2 ? -.5 : 3.6) + i * .1, '#5ca89c');
      }
      h.spring = spring; h.gy = gy;
    },
    life(h, t) {
      const x0 = h.x0 - 24, x1 = h.x1 + 24, m = h.x, spring = h.spring, low = h.float ? h.bot + 10 : h.gy - 6, apex = h.top - 58;
      const mouth = (c) => { c.moveTo(x0, low); c.lineTo(x0, spring); c.bezierCurveTo(x0 + 4, h.top - 24, m - 40, h.top - 40, m, apex + 12); c.bezierCurveTo(m + 40, h.top - 40, x1 - 4, h.top - 24, x1, spring); c.lineTo(x1, low); c.closePath(); };
      glow(m, (low + h.top) / 2, Math.max(W(h), Ht(h)) * .75 + 30, '#6cc8ff', .35);
      fill(mouth, rad(m, h.top + Ht(h) * .42, 6, Math.max(x1 - x0, low - apex) * .65, [[0, A('#e0fcff', .95)], [.18, '#6cd0e0'], [.55, '#33569c'], [1, '#2a1c58']]));
      clipped(mouth, () => {
        for (let i = 0; i < 4; i++) { const u = (t * .09 + i / 4) % 1; stroke((c) => c.ellipse(m, h.top + Ht(h) * .42, u * (x1 - x0) * .7, u * (low - apex) * .55, t * .2 + i, 0, 4.6), A('#d8fcff', .45 * (1 - u)), 3); }
        for (let i = 0; i < 22; i++) { const a = i * 2.39 + t * .25, d = (i / 22) * Math.max(x1 - x0, low - apex) * .5; spark(m + Math.cos(a) * d, h.top + Ht(h) * .42 + Math.sin(a) * d * .8, 1.2, '#eafcff', .4 + .4 * Math.sin(t * 2 + i)); }
        fill(rr(x0, low - 26, x1 - x0, 30, 0), lin(0, low - 26, 0, low, [[0, A('#8cf0ff', 0)], [1, A('#8cf0ff', .5)]]));
      });
      h.icons.forEach(([x, y]) => seat(x, y, '#141a4a', '#a8f0ff'));
      const arc = (w, col, off) => { g().strokeStyle = col; g().lineWidth = w; g().lineCap = 'round'; g().beginPath(); g().moveTo(x0 - 10, spring - 6 + off); g().bezierCurveTo(x0 - 6, h.top - 34 + off, m - 44, h.top - 48 + off, m, apex + off); g().bezierCurveTo(m + 44, h.top - 48 + off, x1 + 6, h.top - 34 + off, x1 + 10, spring - 6 + off); g().stroke(); };
      // a deep stone arch: a shadowed soffit behind, then dressed voussoirs with joints and lit edges
      arc(22, '#3c2c64', 8); arc(15, '#8c7cb0', 3); arc(11, '#c4b4e0', 0);
      { const B = (p0, p1, p2, p3, u) => { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; };
        for (const d of [-1, 1]) { const P0 = [m + d * (m - x0 + 10), spring - 6], P1 = [m + d * (m - x0 + 6), h.top - 34], P2 = [m + d * 44, h.top - 48], P3 = [m, apex];
          for (let i = 1; i < 7; i++) { const u = i / 7, [ax, ay] = B(P0, P1, P2, P3, u), [bx, by] = B(P0, P1, P2, P3, u + .01), nx = -(by - ay), ny = bx - ax, l = Math.hypot(nx, ny) || 1; g().strokeStyle = A('#4c3c74', .75); g().lineWidth = 1.6; g().beginPath(); g().moveTo(ax - nx / l * 6, ay - ny / l * 6); g().lineTo(ax + nx / l * 7, ay + ny / l * 7); g().stroke(); } } }
      arc(2.4, '#e8c374', -1); arc(1.4, A('#ffffff', .35), -5);
      for (let i = 0; i < 7; i++) { const u = (i + .5) / 7, v = Math.abs(u - .5) * 2, y = apex + Math.pow(v, 2.2) * (spring - apex) * .82, x = m + (u - .5) * (x1 - x0 + 12), on = Math.max(0, Math.sin(t * 2.2 - i * .7)); glow(x, y, 15, '#8cf0ff', on); rune(x, y + 1, i * 3, 11, mix('#5c5488', '#eafcff', on)); }
      const my = apex - 22 + Math.sin(t * 1.3) * 3;
      glow(m, my, 36, '#cfe0ff', .8); fill((c) => { c.arc(m, my, 15, .5, Math.PI * 2 - .5); c.arc(m + 8, my, 12, Math.PI * 2 - .8, .8, true); }, lin(m - 15, my - 15, m + 8, my + 15, [[0, '#ffffff'], [1, '#a8b8f0']]));
      for (const [px, d] of [[x0 - 40, -1]]) { const y = spring + 26 + Math.sin(t * 1.5 + d) * 7; glow(px, y, 30, '#8cf0ff', .65); gem(px, y + 12, 13, 24, '#8cd8f0', d * .1); gem(px, y + 12, 11, -9, '#8cd8f0'); }
      if (h.float) levitate(m, low + 14, x1 - x0, t, '#8cd8ff');
    },
  });

  // ============ 7 great hall table: cloth-draped feast seen at an angle, a better cat
  const DISH = [
    { w: 46, d(x, y) { soft(oval(x, y, 22, 6), [x - 22, y - 6, 44, 12], '#d8c0a0'); soft(blob([[x - 16, y - 3], [x - 12, y - 24], [x + 6, y - 27], [x + 17, y - 12], [x + 10, y - 1]]), [x - 16, y - 27, 33, 26], '#c8784c'); for (const [dx, dy, ex] of [[10, -18, 20], [-10, -14, -20]]) { curve([x + dx, y + dy], [x + (dx + ex) / 2, y + dy - 6], [x + ex, y + dy - 5], '#f4e4d0', 4); ell(x + ex, y + dy - 6, 3.2, 3.2, '#f4e4d0'); } } },
    { w: 40, d(x, y) { lathe(x, [[5, y - 14], [3, y - 7], [13, y]], '#d3a950'); soft(oval(x, y - 16, 18, 5), [x - 18, y - 21, 36, 10], '#d3a950'); for (const [dx, dy, col] of [[-9, -22, '#c8486c'], [1, -25, '#8c4cb0'], [10, -22, '#e8a048'], [-3, -31, '#a860c8'], [6, -31, '#c85078'], [1, -37, '#8c4cb0']]) soft(oval(x + dx, y + dy, 6.4, 6.4), [x + dx - 7, y + dy - 7, 14, 14], col); leaf(x + 9, y - 37, .8, -.5, '#5ca884'); } },
    { w: 44, d(x, y) { soft(oval(x, y, 21, 6), [x - 21, y - 6, 42, 12], '#b8a8d0'); soft(rr(x - 16, y - 20, 32, 20, 6), [x - 16, y - 20, 32, 20], '#f0d8b8'); fill((c) => { c.moveTo(x - 17, y - 18); c.quadraticCurveTo(x, y - 27, x + 17, y - 18); for (let k = 3; k >= -3; k--) c.quadraticCurveTo(x + k * 5.4 + 3, y - 9 + (k % 2) * 3, x + k * 5.4 - 1, y - 16); }, '#d8689c'); candle(x, y - 22, 11, 0, 0, 2.4); } },
    { w: 26, d(x, y) { lathe(x, [[9, y - 36], [10, y - 28], [3, y - 17], [3, y - 6], [11, y]], '#d3a950'); ell(x, y - 36, 9, 2.8, '#6c1c4c'); ell(x, y - 27, 2.8, 3.4, '#8cd8f0'); } },
    { w: 40, d(x, y) { lathe(x - 3, [[7, y - 38], [5, y - 30], [14, y - 18], [10, y - 3], [13, y]], '#a8a0c8'); bez([x - 15, y - 31], [x - 28, y - 26], [x - 24, y - 8], [x - 13, y - 9], '#8c84ac', 3.4); bez([x + 8, y - 20], [x + 20, y - 20], [x + 14, y - 36], [x + 20, y - 36], '#8c84ac', 3.4); } },
    { w: 36, d(x, y) { lathe(x, [[3, y - 30], [4, y - 6], [13, y]], '#d3a950'); for (const [dx, hh] of [[-12, 36], [12, 36], [0, 46]]) { curve([x, y - 14], [x + dx, y - 16], [x + dx, y - hh + 12], '#d3a950', 2.8); candle(x + dx, y - hh + 12, 14, 0, dx, 2.6); } } },
    { w: 42, d(x, y) { soft(oval(x, y, 20, 5.5), [x - 20, y - 5, 40, 11], '#d8c0a0'); soft(blob([[x - 18, y - 2], [x - 12, y - 19], [x + 12, y - 19], [x + 18, y - 2]]), [x - 18, y - 19, 36, 18], '#d89858'); for (const d of [-8, 1, 10]) curve([x + d - 4, y - 14], [x + d, y - 10], [x + d + 3, y - 15], A('#7c3c20', .8), 2.4); } },
  ];
  H6.push({
    n: 7, name: 'Great Hall Table', where: 'floor', shapes: [[2, 1], [4, 1], [7, 1], [3, 2]], extra: [100, 100, 20, 110],
    // the icons sit on the tabletop itself, on a velvet runner; the feast is laid out on both ends
    base(h) {
      const X0 = h.x0 - 84, X1 = h.x1 + 84, by = h.top + 4, fy = h.bot + 8, gy = h.bot + 100, m = h.x, ins = 26, wd = X1 - X0;
      const bx = (x) => m + (x - m) * ((wd - ins * 2) / wd);
      shade(m, gy, wd / 2 + 40, 16, .6);
      const legs = wd > 520 ? [[X0 + 20, -1], [m, 0], [X1 - 20, 1]] : [[X0 + 20, -1], [X1 - 20, 1]];
      for (const [x, d] of legs) leg(x, fy + 18, gy, d || .3, WOOD, 14);
      const slab = poly([[X0 + ins, by], [X1 - ins, by], [X1, fy], [X0, fy]]);
      wood(slab, [X0, by, wd, fy - by], '#6c4058');
      clipped(slab, () => fill(slab, rad(X0 + wd * .4, (by + fy) / 2, 4, wd * .7, [[0, A('#ffbe78', .22)], [1, A('#1c0c34', .3)]])));
      const apron = poly([[X0, fy], [X1, fy], [X1 - 3, fy + 20], [X0 + 3, fy + 20]]);
      wood(apron, [X0, fy, wd, 20], deep('#6c4058', .2));
      curve([X0 + 2, fy + 1], [m, fy + 1], [X1 - 2, fy + 1], A('#ffd8b0', .5), 1.6);
      for (const x of [X0 + 6, X1 - 6]) { gold(oval(x, fy + 10, 7, 7), [x - 7, fy + 3, 14, 14]); ell(x, fy + 10, 3, 3, '#8cd8f0'); }
      // velvet runner under the icons, draped over the front edge
      const r0 = h.x0 - 8, r1 = h.x1 + 8, run = poly([[bx(r0), by + 2], [bx(r1), by + 2], [r1, fy], [r0, fy]]);
      soft(run, [r0, by, r1 - r0, fy - by], '#4a1c52', { rim: .14 });
      fill(run, lin(0, by, 0, fy, [[0, A('#12062a', .45)], [1, A('#12062a', 0)]]));
      for (const e of [r0 + 7, r1 - 7]) { bez([bx(e), by + 4], [bx(e), by + 4], [e, fy - 2], [e, fy - 2], A('#d3a950', .8), 2); }
      const drape = (c) => { c.moveTo(r0, fy); c.lineTo(r1, fy); c.lineTo(r1 - 4, fy + 30); c.quadraticCurveTo((r0 + r1) / 2 + 30, fy + 36, (r0 + r1) / 2, fy + 50); c.quadraticCurveTo((r0 + r1) / 2 - 30, fy + 36, r0 + 4, fy + 30); c.closePath(); };
      soft(drape, [r0, fy, r1 - r0, 50], '#5c2462');
      curve([r0 + 6, fy + 28], [(r0 + r1) / 2 - 26, fy + 36], [(r0 + r1) / 2, fy + 46], '#d3a950', 2.2); curve([r1 - 6, fy + 28], [(r0 + r1) / 2 + 26, fy + 36], [(r0 + r1) / 2, fy + 46], '#d3a950', 2.2);
      gold(poly([[(r0 + r1) / 2, fy + 46], [(r0 + r1) / 2 + 6, fy + 54], [(r0 + r1) / 2, fy + 64], [(r0 + r1) / 2 - 6, fy + 54]]), [(r0 + r1) / 2 - 6, fy + 46, 12, 18]);
      // the feast on both ends, off the icons
      const dy = fy - 14;
      S5.srand(500 + h.cols);
      const pool = shuffled(DISH), L = spread(pool, X0 + 12, r0 - 6), used = new Set(L.map((d) => d.d));
      L.forEach((it) => it.d(it.x, dy));
      spread(pool.filter((d) => !used.has(d.d)), r1 + 6, X1 - 12).forEach((it) => it.d(it.x, dy));
      h.steam = [L.length ? L[0].x : X0 + 40, dy - 26];
    },
    life(h, t) {
      const [x, y] = h.steam;
      for (let i = 0; i < 3; i++) { const u = (t * .25 + i / 3) % 1, a = Math.sin(u * Math.PI) * .32, w = Math.sin(t * 1.3 + i * 2) * 6; bez([x - 4 + i * 4, y - u * 34], [x + w, y - u * 34 - 10], [x - w, y - u * 34 - 20], [x + w * .5, y - u * 34 - 30], A('#f0e4ff', a), 2.2); }
    },
  });

  // ============ 9 self-writing scroll: a tall curling scroll in space, glowing script, real quills
  H6.push({
    n: 9, name: 'Self-Writing Scroll', where: 'float', shapes: [[2, 1], [4, 1], [6, 1], [3, 2], [5, 2]], extra: [96, 96, 66, 86],
    base() {},
    life(h, t) {
      const x0 = h.x0 - 34, x1 = h.x1 + 34, top = h.top - 12, y1 = h.bot + 34, wave = (x, k = 1) => Math.sin(x * .016 + t * 1.1) * 5 * k;
      glow(h.x, (top + y1) / 2, (x1 - x0) * .55, '#ffcf8c', .24);
      const twist = (x) => { const u = (x - x0) / (x1 - x0); return Math.sin(u * Math.PI * 1.7 + .4) * 18; };
      const sheet = (dy) => (c) => { for (let x = x0; x <= x1; x += 8) c.lineTo(x, top + wave(x) - 12 - twist(x) * .7 + dy); c.quadraticCurveTo(x1 + 30, top + 20 + dy, x1 + 6, (top + y1) / 2 + dy); c.quadraticCurveTo(x1 + 26, y1 - 14 + dy, x1, y1 + wave(x1 + 40) + dy); for (let x = x1; x >= x0; x -= 8) c.lineTo(x, y1 + wave(x + 40) + 8 + twist(x + 120) * .8 + dy); c.quadraticCurveTo(x0 - 30, y1 - 24 + dy, x0 - 6, (top + y1) / 2 + dy); c.quadraticCurveTo(x0 - 24, top + 12 + dy, x0, top + wave(x0) - 12 + dy); c.closePath(); };
      fill(sheet(9), A('#1c0c34', .35));
      soft(sheet(0), [x0, top, x1 - x0, y1 - top], '#ecd2b4', { cool: .3 });
      clipped(sheet(0), () => {
        for (let x = x0; x < x1; x += 8) { const k = Math.cos(x * .016 + t * 1.1); fill(rr(x, top - 12, 8.5, y1 - top + 30, 0), A(k > 0 ? '#fff4d8' : '#6c3c6c', Math.abs(k) * .16)); }
        for (const dy of [14, y1 - top - 12]) curve([x0 + 6, top + dy + wave(x0)], [h.x, top + dy + wave(h.x) * 1.4], [x1 - 6, top + dy + wave(x1)], A('#a8706c', .6), 1.6);
        // lines of script being written along the lower margin
        const written = ((t * 30) % (x1 - x0 + 90));
        S5.srand(91);
        for (let row = 0; row < 3; row++) { let x = x0 + 16; while (x < x1 - 14) { const w = R(6, 15), y = h.bot + 10 + row * 8 + wave(x + 40); if (x - x0 < written || row < 2) { bez([x, y], [x + w * .25, y - R(2, 5)], [x + w * .6, y + R(-1, 3)], [x + w, y - R(0, 2)], A(row === 2 ? '#7c34a8' : '#5c3468', .8), 1.3); } x += w + R(3, 6); } }
      });
      for (let x = x0 + 18, i = 0; x < x1 - 14; x += 22, i++) { const y = top + 7 + wave(x), on = .5 + .5 * Math.sin(t * 2.2 - i * .6); glow(x, y, 11, '#c87cff', on * .8); rune(x, y, i, 13, mix('#8c5c6c', '#7c2cc0', on)); }
      h.icons.forEach(([x, y]) => seat(x, y, '#2c1648', '#d8a860'));
      for (const [x, d] of [[x0, -1], [x1, 1]]) { const dy = wave(x); lathe(x + d * 8, [[12, top - 4 + dy], [14, (top + y1) / 2 + dy], [12, y1 + 4 + dy]], '#e0c0a8'); for (const [yy, dir] of [[top - 4, -1], [y1 + 4, 1]]) { lathe(x + d * 8, [[5, yy + dy + (dir < 0 ? -9 : 0)], [8, yy + dy + (dir < 0 ? -4 : 5)], [4, yy + dy + (dir < 0 ? 0 : 10)]], GOLD); ell(x + d * 8, yy + dy + dir * 12, 5, 5, '#c87cff'); glow(x + d * 8, yy + dy + dir * 12, 16, '#c87cff', .8); } }
      // the busy quill and a floating inkwell
      const w = ((t * 30) % (x1 - x0 + 90)), qx = Math.min(x1 - 18, x0 + 16 + w), qy = h.bot + 26 + wave(qx + 40) + Math.sin(t * 22) * 1.6;
      glow(qx, qy, 20, '#c87cff', .9); quill(qx, qy, .62 + Math.sin(t * 11) * .07, 1.15);
      for (let i = 1; i < 5; i++) spark(qx - i * 8, qy + 2 + Math.sin(i * 2 + t * 6) * 3, 1.7 - i * .3, '#e0b0ff', 1 - i / 5);
      const ix = x1 + 40, iy = top + 22 + Math.sin(t * 1.4) * 6; lathe(ix, [[8, iy - 12], [6, iy - 7], [15, iy + 2], [11, iy + 14]], '#6c54a8'); lathe(ix, [[9, iy - 15], [8, iy - 11]], GOLD); ell(ix - 6, iy - 1, 2.4, 5, A('#ffffff', .6));
      for (let i = 0; i < 6; i++) { const u = (t * .2 + i / 6) % 1, x = x0 + ((i * .618) % 1) * (x1 - x0); glow(x, top - u * 44, 12, '#c87cff', Math.sin(u * Math.PI) * .6); rune(x + Math.sin(u * 7 + i) * 6, top - u * 44, i * 4 + 2, 13, A('#f4e0ff', Math.sin(u * Math.PI))); }
    },
  });

  // ============ 10 flying carpet seen at an angle, curling edges, better passengers
  H6.push({
    n: 10, name: 'Flying Carpet', where: 'float', shapes: [[1, 1], [3, 1], [5, 1], [7, 1], [4, 2]], extra: [104, 104, 24, 120],
    base() {},
    life(h, t) {
      const x0 = h.x0 - 50, x1 = h.x1 + 50, m = h.x, by = h.bot + 58, depth = 46;
      const wave = (x) => Math.sin(x * .015 - t * 1.8) * 7 + Math.sin(x * .037 - t * 2.6) * 2.5;
      shade(m, by + 56, (x1 - x0) / 2, 10, .28);
      glow(m, by + 16, (x1 - x0) * .45, '#ffab78', .2);
      const edge = (off, inset) => { const out = []; for (let i = 0; i <= 28; i++) { const x = x0 + inset + (x1 - x0 - inset * 2) * i / 28; out.push([x, by + off + wave(x)]); } return out; };
      const surface = (inset, a, b, skew) => poly(edge(a, inset + skew).concat(edge(b, inset).reverse()));
      // underside thickness, then the top seen at an angle
      fill(surface(0, -depth + 6, 7, 26), '#4c1440');
      const topf = surface(0, -depth, 0, 26);
      soft(topf, [x0, by - depth - 10, x1 - x0, depth + 20], '#b03860');
      clipped(topf, () => {
        const band = (v, col, w) => { const pts = edge(-depth * v, 26 * v); g().strokeStyle = col; g().lineWidth = w; g().beginPath(); pts.forEach((p, i) => i ? g().lineTo(...p) : g().moveTo(...p)); g().stroke(); };
        band(.1, '#e8c374', 3); band(.9, '#e8c374', 2.4); band(.2, '#3c2c7c', 5); band(.8, '#3c2c7c', 4);
        S5.srand(5150 + h.cols);
        for (let x = x0 + 36; x < x1 - 30; ) { const w = R(30, 56), cx = x + w / 2, cy = by - depth * .5 + wave(cx), s = R(8, 12), k = Math.floor(R(4)), col = ['#ffd078', '#8ce8e0', '#f4e4d0', '#ffa07c'][Math.floor(R(4))];
          if (k === 0) { fill(poly([[cx, cy - s], [cx + s * 1.7, cy], [cx, cy + s], [cx - s * 1.7, cy]]), col); fill(poly([[cx, cy - s * .5], [cx + s * .85, cy], [cx, cy + s * .5], [cx - s * .85, cy]]), '#5c1c50'); }
          else if (k === 1) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; ell(cx + Math.cos(a) * s, cy + Math.sin(a) * s * .6, s * .5, s * .24, col, a); } ell(cx, cy, 3, 2, '#fff0c8'); }
          else if (k === 2) { bez([cx - s * 2, cy + 4], [cx - s, cy - s * 1.5], [cx, cy + s], [cx + s * .6, cy], col, 2.2); bez([cx + s * .6, cy], [cx + s * 1.4, cy - s], [cx + s * 1.8, cy], [cx + s * 2, cy - 4], col, 2.2); }
          else { stroke(oval(cx, cy, s * 1.4, s * .8), col, 2); stroke(oval(cx, cy, s * .7, s * .4), col, 2); }
          x += w; }
        for (let x = x0; x < x1; x += 9) { const k = Math.cos(x * .015 - t * 1.8); fill(rr(x, by - depth - 16, 9.5, depth + 30, 0), A(k > 0 ? '#ffe0b8' : '#20042c', Math.abs(k) * .22)); }
      });
      for (const [x, d] of [[x0, -1], [x1, 1]]) for (let k = 0; k <= 9; k++) { const u = k / 9, px = x - d * 26 * u, py = by - depth * u + wave(px); curve([px, py], [px + d * 9, py + 2], [px + d * 17, py + 7 + Math.sin(t * 5 + k) * 3], '#e8b860', 2.2); }
      for (const x of [x0 + 8, x1 - 8]) { const y = by + wave(x) + 6, sw = Math.sin(t * 2.3 + x) * 4; curve([x, y], [x, y + 10], [x + sw, y + 18], GOLD, 2); lathe(x + sw, [[3, y + 16], [6, y + 22], [8, y + 34]], '#e8b860'); }
      P6.hush(h, '#1e0c38', .55);
      for (let i = 0; i < 9; i++) { const x = x0 + ((i * .618) % 1) * (x1 - x0), y = h.top - 14 + Math.sin(t * 1.4 + i * 2) * 9; spark(x, y, 1.4 + (i % 3), '#ffe0a0', .75); }
      // a brass lamp breathing violet smoke, a rolled map riding the far end
      const lx = x0 + 44, ly = by - 18 + wave(lx);
      shade(lx, ly + 2, 22, 5, .5); lathe(lx, [[7, ly - 8], [10, ly]], GOLD); soft(oval(lx, ly - 15, 18, 10), [lx - 18, ly - 25, 36, 20], '#d8a048'); bez([lx - 15, ly - 17], [lx - 30, ly - 14], [lx - 30, ly - 30], [lx - 36, ly - 31], '#d8a048', 5); bez([lx + 15, ly - 21], [lx + 30, ly - 24], [lx + 24, ly - 6], [lx + 12, ly - 9], '#b8803c', 3.4); lathe(lx, [[2, ly - 34], [6, ly - 28], [4, ly - 24]], '#e8c374');
      for (let i = 0; i < 9; i++) { const u = (t * .3 + i / 9) % 1; ell(lx - 36 - Math.sin(u * 6) * 14 - u * 6, ly - 34 - u * 52, 3 + u * 9, 3 + u * 8, A('#c8a0ff', .4 * (1 - u))); }
      const cx = x1 - 46, cy = by - 20 + wave(cx); shade(cx, cy + 8, 26, 5, .5); soft(rr(cx - 24, cy - 8, 48, 15, 7), [cx - 24, cy - 8, 48, 15], '#ecd2b4', { rim: .45 }); soft(oval(cx + 22, cy - .5, 5, 7.5), [cx + 17, cy - 8, 10, 15], '#c8a088'); stroke(oval(cx + 22, cy - .5, 2.2, 3.4), '#8c5c68', 1.2); curve([cx - 4, cy - 8], [cx - 1, cy], [cx - 4, cy + 7], '#c84064', 4);
      for (let i = 0; i < 12; i++) { const u = (t * .4 + i / 12) % 1; spark(x0 + ((i * .618) % 1) * (x1 - x0) - u * 22, by + 12 + u * 42, 2 * (1 - u), '#ffe0a0', 1 - u); }
    },
  });
})();

// Batch B: 11 wandmaker, 12 trunks, 13 orrery, 15 broom rack, 16 clock (floor/floating), 17 terrarium.
(function () {
  const { K, g, WOOD, WOODL, WOODD, STONE, STONEL, PAPER, GOLD, W, Ht, shuffled, spread, block, gem, book, bookRun, bookStack, openBook, leaf, quill, rune, levitate, sack, barrel, lantern, leg, top3, panel, cat, frog, butterfly } = P6;
  const { TAU, R, mix, A, warm, deep, lin, rad, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, wood, gold, lathe, glass, flame, candle, seat } = K;

  // ============ 11 wandmaker's cabinet
  const wand = (x, y, a, len, col, tip) => { const c = g(); c.save(); c.translate(x, y); c.rotate(a); bez([0, 0], [1.5, -len * .35], [-1.5, -len * .7], [0, -len], col, 3.4); bez([-.8, -2], [.6, -len * .35], [-2.2, -len * .7], [-.6, -len + 2], A('#ffe0c0', .5), 1); lathe(0, [[2.6, -12], [3.6, -5], [2.4, 3]], deep(col, .2)); gold(oval(0, -13, 3.4, 1.8), [-4, -15, 8, 4]); c.restore(); if (tip) { const px = x + Math.sin(a) * len, py = y - Math.cos(a) * len; glow(px, py, 14, tip, .85); ell(px, py, 2.2, 2.2, '#ffffff'); } };
  const WARES = [
    { w: 34, d(x, y) { lathe(x, [[12, y - 24], [10, y - 4], [12, y]], '#5c548c'); curve([x - 11, y - 14], [x, y - 11], [x + 11, y - 14], GOLD, 2.6); for (const [dx, a, len, col, tip] of [[-6, -.3, 40, '#a86c50', '#8cf0ff'], [0, .05, 48, '#d8a878', '#ffd878'], [6, .34, 36, '#6c3c50', '#e0a8ff']]) wand(x + dx * .5, y - 22, a, len, col, tip); } },
    { w: 46, d(x, y) { soft(blob([[x - 22, y - 10], [x + 22, y - 10], [x + 20, y], [x - 20, y]]), [x - 22, y - 10, 44, 10], '#6c2c64'); soft(blob([[x - 22, y - 10], [x - 28, y - 26], [x + 12, y - 30], [x + 18, y - 14]]), [x - 28, y - 30, 46, 20], '#8c3c7c'); wand(x - 17, y - 11, 1.52, 34, '#d8a878', '#8cf0ff'); } },
    { w: 32, d(x, y) { P6.openBook(x, y - 2, .62, 0, '#3c4c8c'); } },
    { w: 40, d(x, y) { bookStack(x, y, 3, 36); } },
    { w: 30, d(x, y) { glass(x, y, 11, '#c88cf0', 0, 1); } },
    { w: 36, d(x, y) { lathe(x, [[2, y - 30], [3, y - 5], [13, y]], GOLD); curve([x - 15, y - 28], [x, y - 33], [x + 15, y - 28], GOLD, 2.4); for (const d of [-15, 15]) { curve([x + d, y - 28], [x + d - 5, y - 20], [x + d - 7, y - 14], A('#e8c374', .8), 1); curve([x + d, y - 28], [x + d + 5, y - 20], [x + d + 7, y - 14], A('#e8c374', .8), 1); soft(oval(x + d, y - 13, 8, 3), [x + d - 8, y - 16, 16, 6], GOLD); } } },
    { w: 28, d(x, y) { P6.K.candle(x, y, 22, 0, 1, 4); } },
    { w: 34, d(x, y) { soft(oval(x, y - 3, 15, 5), [x - 15, y - 8, 30, 10], '#a8824c'); for (const [dx, hh, col] of [[-6, 26, '#8cd8f0'], [3, 36, '#b894f0'], [10, 18, '#f09cc8']]) gem(x + dx, y - 3, 10, hh, col); } },
  ];
  H6.push({
    n: 11, name: "Wandmaker's Cabinet", where: 'floor', shapes: [[2, 1], [4, 1], [3, 2], [4, 3], [7, 1]], extra: [86, 86, 98, 50],
    still: true, accent(h, t) { const x1 = h.x1 + 22, wx = x1 + 46, wy = h.top + 40 + Math.sin(t * 1.6) * 8, a = -.5 + Math.sin(t * 1.1) * .5; glow(wx, wy - 18, 40, '#c9a4ff', .4); wand(wx, wy, a, 46, '#d8a878', null); const tx = wx + Math.sin(a) * 46, ty = wy - Math.cos(a) * 46; spark(tx, ty, 4, '#aef2ff', 1); for (let i = 0; i < 8; i++) { const q = t * 2.6 + i * 1.2, r = 5 + i * 4; spark(tx + Math.cos(q) * r, ty + Math.sin(q) * r * .55 - i * 2, 1.8 - i * .15, i % 2 ? '#ffc8f0' : '#aef2ff', 1 - i / 8); } },
    base(h) {
      const x0 = h.x0 - 22, x1 = h.x1 + 22, m = h.x, gy = h.bot + 44, top = h.top - 14;
      shade(m, gy, (x1 - x0) / 2 + 56, 14, .6);
      const tree = P6.outline(x0 + 4, top + 4, x1 - 4, gy - 10, h.cols + h.rows);
      wood(blob(tree), [x0 - 30, top - 70, x1 - x0 + 60, gy - top + 80], '#7c4a5c');
      const hollowPts = tree.map(([x, y]) => [x + (m - x) * .09, y + ((top + gy) / 2 - y) * .12]);
      fill(blob(hollowPts), lin(0, top - 40, 0, gy, [[0, '#1c0e30'], [1, '#42244c']]));
      clipped(blob(hollowPts), () => { glow(m, gy, (x1 - x0) * .5, '#ffab58', .35); });
      // branches that end in wand tips, and gnarled roots
      for (const [bx, by_, ex, ey] of [[x0 - 6, top + 20, x0 - 40, top - 30], [m + 30, top - 30, m + 52, top - 76]]) { bez([bx, by_], [(bx + ex) / 2, by_ - 6], [ex, (by_ + ey) / 2], [ex, ey], '#7c4a5c', 9); bez([bx, by_ - 3], [(bx + ex) / 2, by_ - 9], [ex - 3, (by_ + ey) / 2], [ex - 2, ey], A('#ffd8b0', .35), 2.4); glow(ex, ey, 18, '#c9a4ff', .75); ell(ex, ey, 3.4, 3.4, '#ffffff'); }
      for (const [rx, d, len] of [[x0, -1, 46], [x1, 1, 52], [m - 26, -1, 30], [m + 40, 1, 26]]) bez([rx, gy - 26], [rx + d * len * .3, gy - 2], [rx + d * len * .7, gy - 12], [rx + d * len, gy + 6], '#6c3c50', 13);
      // rolling ladder
      const lx = x0 - 36; for (const [d, col] of [[0, '#c89468'], [17, '#8c5c68']]) bez([lx - 12 + d, gy], [lx - 4 + d, gy - 40], [lx + 6 + d, top + 40], [lx + 14 + d, top + 4], col, 4.4); for (let i = 1; i < 10; i++) { const u = i / 10, y = gy + (top + 8 - gy) * u; curve([lx - 12 + 26 * u, y], [lx - 3 + 26 * u, y + 2], [lx + 6 + 26 * u, y - 1], '#d8a870', 3); } gold(oval(lx - 12, gy - 3, 5, 5), [lx - 17, gy - 8, 10, 10]); gold(oval(lx + 6, gy - 3, 5, 5), [lx + 1, gy - 8, 10, 10]);
    },
    life(h, t) {
      const x0 = h.x0 - 22, x1 = h.x1 + 22, top = h.top - 14, gy = h.bot + 44;
      S5.srand(311 + h.cols * 3 + h.rows);
      spread(shuffled(WARES), x0 - 4, x1 + 4).forEach((it, i) => it.d(it.x, top - 14 - Math.sin((it.x - x0) / (x1 - x0) * Math.PI * 2 + 1) * 14 - (i % 3) * 6));
      // one wand conducting by itself beside the case
      if (!h.still) { const wx = x1 + 46, wy = h.top + 40 + Math.sin(t * 1.6) * 8, a = -.5 + Math.sin(t * 1.1) * .5;
      glow(wx, wy - 18, 40, '#c9a4ff', .4); wand(wx, wy, a, 46, '#d8a878', null);
      const tx = wx + Math.sin(a) * 46, ty = wy - Math.cos(a) * 46; spark(tx, ty, 4, '#aef2ff', 1);
      for (let i = 0; i < 16; i++) { const q = t * 2.6 + i * .6, r = 5 + i * 2; spark(tx + Math.cos(q) * r, ty + Math.sin(q) * r * .55 - i, 1.8 - i * .1, i % 2 ? '#ffc8f0' : '#aef2ff', 1 - i / 16); } }
    },
  });

  // ============ 12 traveller's trunks: soft rounded luggage, a plump frog, a living chest worth the name
  const LEATHER = ['#8c3c58', '#3c6c70', '#4c4c8c', '#a8684c', '#6c3c6c', '#7c5460'];
  function trunk(x0, y0, x1, y1, col) {
    const w = x1 - x0, hh = y1 - y0, body = (c) => { c.moveTo(x0 + 3, y0 + 14); c.bezierCurveTo(x0 + 4, y0 - 2, x0 + 16, y0 + 1, x0 + w / 2, y0 - 3); c.bezierCurveTo(x1 - 16, y0 + 1, x1 - 4, y0 - 2, x1 - 3, y0 + 14); c.bezierCurveTo(x1 + 3, y0 + hh * .5, x1 + 2, y1 - 8, x1 - 5, y1); c.quadraticCurveTo(x0 + w / 2, y1 + 5, x0 + 5, y1); c.bezierCurveTo(x0 - 2, y1 - 8, x0 - 3, y0 + hh * .5, x0 + 3, y0 + 14); };
    soft(body, [x0, y0, w, hh], col, { rim: .34, cool: .28 });
    curve([x0 + 6, y0 + 13], [x0 + w / 2, y0 + 6], [x1 - 6, y0 + 13], A('#1c0c30', .45), 2.4);
    for (const px of [x0 + 9, x1 - 17]) { soft(rr(px, y0 + 1, 8, hh - 1, 3), [px, y0, 8, hh], '#a87458'); gold(rr(px - 1.5, y0 + 13, 11, 9, 3), [px - 1.5, y0 + 13, 11, 9]); }
    for (const [cx, cy] of [[x0 + 5, y1 - 5], [x1 - 5, y1 - 5], [x0 + 6, y0 + 8], [x1 - 6, y0 + 8]]) gold(oval(cx, cy, 5, 5), [cx - 5, cy - 5, 10, 10]);
  }
  H6.push({
    n: 12, name: "Traveller's Trunks", where: 'floor', shapes: [[2, 1], [3, 1], [5, 1], [7, 1], [3, 2]], extra: [92, 100, 70, 46],
    base(h) {
      const gy = h.bot + 40;
      shade(h.x, gy, W(h) / 2 + 80, 15, .6);
      let colour = Math.floor(R(6));
      const heap = [];
      for (let r = h.rows - 1; r >= 0; r--) {
        let x = h.x0 - R(14, 34);
        while (x < h.x1 - 10) { const w = Math.min(R(58, 168), h.x1 + 26 - x), y0 = h.y + r * h.rh - 44 + R(-16, 10), y1 = r === h.rows - 1 ? gy - 6 : y0 + h.rh + R(2, 16); heap.push([x, y0, x + w, y1, R(-.07, .07), R() < .22 && w < 100]); x += w - R(2, 10); }
      }
      for (const [a, y0, b, y1, tilt, round] of heap) { const c = g(), cx = (a + b) / 2, cy = (y0 + y1) / 2; c.save(); c.translate(cx, cy); c.rotate(tilt); c.translate(-cx, -cy); const col = LEATHER[colour++ % 6];
        if (round) { const rx = (b - a) / 2, ry = (y1 - y0) / 2; soft(oval(cx, cy, rx, ry), [a, y0, b - a, y1 - y0], col); stroke(oval(cx, cy, rx - 6, ry - 6), A('#e8c374', .8), 2.4); curve([a + 4, cy], [cx, cy + 9], [b - 4, cy], A('#1c0c30', .4), 3); gold(oval(cx + rx * .62, cy - ry * .5, 6, 6), [cx + rx * .62 - 6, cy - ry * .5 - 6, 12, 12]); }
        else trunk(a, y0, b, y1, col);
        c.restore(); }
      h.icons.forEach(([x, y]) => seat(x, y, '#200f30'));
      // travel stamps, in the seams only
      for (let c = 1, i = 0; c < h.cols && i < 4; c += 2, i++) { const x = h.x0 + c * h.cw + 4, y = h.bot + 14, col = ['#f0dcc4', '#c8e4ec', '#f0c8d8', '#d8ecc8'][i]; soft(i % 2 ? oval(x, y, 12, 9) : rr(x - 13, y - 8, 26, 16, 4), [x - 13, y - 9, 26, 18], col); curve([x - 7, y - 2], [x, y - 5], [x + 7, y - 2], '#6c4c8c', 1.6); curve([x - 5, y + 3], [x, y + 1], [x + 5, y + 3], '#6c4c8c', 1.2); }
      // coat stand with a travelling cloak and hat
      const sx = h.x0 - 52; lathe(sx, [[3, gy - 104], [3.4, gy - 12], [9, gy - 4]], WOODL); for (const d of [-1, 1]) leg(sx, gy - 12, gy, d, WOOD, 5);
      const cloak = (c) => { c.moveTo(sx - 6, gy - 92); c.bezierCurveTo(sx - 30, gy - 74, sx - 18, gy - 40, sx - 30, gy - 18); c.quadraticCurveTo(sx - 18, gy - 24, sx - 8, gy - 14); c.quadraticCurveTo(sx + 4, gy - 26, sx + 22, gy - 17); c.bezierCurveTo(sx + 18, gy - 44, sx + 26, gy - 74, sx + 7, gy - 92); c.closePath(); };
      soft(cloak, [sx - 30, gy - 92, 56, 78], '#46509c'); clipped(cloak, () => { for (const d of [-14, -1, 12]) bez([sx + d * .3, gy - 88], [sx + d * .6 - 5, gy - 62], [sx + d + 5, gy - 40], [sx + d * 1.4, gy - 14], A('#12103c', .45), 5); });
      gold(oval(sx, gy - 87, 5, 5), [sx - 5, gy - 92, 10, 10]);
      soft(oval(sx, gy - 102, 19, 5), [sx - 19, gy - 107, 38, 10], '#6c3c68'); soft(blob([[sx - 10, gy - 104], [sx - 4, gy - 122], [sx + 12, gy - 126], [sx + 7, gy - 116], [sx + 11, gy - 104]]), [sx - 10, gy - 126, 22, 22], '#7c4678');
    },
    life(h, t) {
      const gy = h.bot + 40, top = h.top + 2;
      const LUG = [
        { w: 56, d(x, y) { trunk(x - 24, y - 30, x + 24, y, '#a8684c'); bez([x - 9, y - 32], [x - 8, y - 44], [x + 8, y - 44], [x + 9, y - 32], '#6c3c40', 4); } },
        { w: 44, d(x, y) { soft(oval(x, y - 3, 20, 5), [x - 20, y - 8, 40, 10], '#6c3c74'); lathe(x, [[19, y - 24], [20, y - 4]], '#8c4c8c'); soft(oval(x, y - 25, 20, 6), [x - 20, y - 31, 40, 12], '#a860a0'); curve([x - 19, y - 14], [x, y - 8], [x + 19, y - 14], GOLD, 3); } },
        { w: 44, d(x, y) { for (const d of [-17, -9, 0, 9, 17]) bez([x + d, y - 3], [x + d * 1.15, y - 26], [x + d * .8, y - 40], [x, y - 43], '#d3a950', 2); soft(oval(x, y - 3, 19, 5), [x - 19, y - 8, 38, 10], GOLD); gold(oval(x, y - 45, 4, 4), [x - 4, y - 49, 8, 8]); const wy = y - 22 + Math.sin(t * 2) * 5; glow(x, wy, 22, '#8cf0ff', .85); ell(x, wy, 5, 5, '#e8feff'); for (let i = 1; i < 5; i++) spark(x + Math.sin(t * 3 + i) * 7, wy + i * 3.4, 2 - i * .3, '#8cf0ff', 1 - i / 5); } },
        { w: 44, d(x, y) { bookStack(x, y, 4, 40); } },
        { w: 36, d(x, y) { sack(x, y, .9, '#a890b0'); } },
      ];
      S5.srand(808 + h.cols * 5 + h.rows);
      const tops = spread(shuffled(LUG), h.x0 - 8, h.x1 + 8); tops.forEach((it) => it.d(it.x, top));
      if (tops.length) { const i = Math.floor(t / 3) % tops.length, u = (t % 3) / 3, a = tops[i].x, b = tops[(i + 1) % tops.length].x, j = u > .7 ? (u - .7) / .3 : 0; frog(a + (b - a) * j, top - 44 - Math.sin(j * Math.PI) * 30, 1.05, t); }
      // the living chest: domed, banded, toothy and grinning
      const mx = h.x1 + 58, open = Math.max(0, Math.sin(t * 1.9)) * .55, hop = open > .04 ? Math.abs(Math.sin(t * 7)) * 3 : 0, y = gy - 8 - hop;
      shade(mx, gy, 36, 8, .55);
      for (const d of [-22, 18]) soft(blob([[mx + d - 9, gy - 2], [mx + d - 5, gy - 13], [mx + d + 6, gy - 13], [mx + d + 10, gy - 2], [mx + d, gy + 2]]), [mx + d - 9, gy - 13, 19, 15], '#c89458');
      const box = (c) => { c.moveTo(mx - 31, y - 28); c.lineTo(mx + 31, y - 28); c.bezierCurveTo(mx + 33, y - 8, mx + 28, y - 2, mx + 22, y); c.quadraticCurveTo(mx, y + 5, mx - 22, y); c.bezierCurveTo(mx - 28, y - 2, mx - 33, y - 8, mx - 31, y - 28); };
      soft(box, [mx - 31, y - 28, 62, 30], '#8c4c60', { rim: .36 });
      for (const d of [-20, 14]) soft(rr(mx + d, y - 28, 7, 29, 3), [mx + d, y - 28, 7, 29], '#d3a950');
      if (open > .04) {
        fill(blob([[mx - 29, y - 28], [mx + 29, y - 28], [mx + 25, y - 30 - open * 36], [mx - 25, y - 32 - open * 8]]), '#3c0830');
        glow(mx, y - 32, 28, '#ff6ca8', open);
        for (let x = -24; x < 24; x += 9) fill(blob([[mx + x, y - 28], [mx + x + 4.5, y - 16], [mx + x + 9, y - 28]]), '#fff0e0');
        bez([mx - 4, y - 28], [mx - 18, y - 36], [mx - 36, y - 22], [mx - 34, y - 6 + Math.sin(t * 6) * 3], '#f06c9c', 9); bez([mx - 6, y - 29], [mx - 18, y - 36], [mx - 34, y - 23], [mx - 33, y - 10], A('#ffc0d8', .7), 2.4);
      }
      const c = g(); c.save(); c.translate(mx + 31, y - 29); c.rotate(open);
      const lid = (p) => { p.moveTo(-62, 1); p.bezierCurveTo(-63, -26, -46, -30, -31, -31); p.bezierCurveTo(-16, -30, 1, -26, 0, 1); p.quadraticCurveTo(-31, -4, -62, 1); };
      soft(lid, [-62, -31, 62, 32], '#a85c6c', { rim: .4 });
      for (const d of [-51, -17]) clipped(lid, () => soft(rr(d, -34, 7, 36, 2), [d, -34, 7, 36], '#d3a950'));
      if (open > .04) for (let x = -55; x < -8; x += 9) fill(blob([[x, 0], [x + 4.5, 11], [x + 9, 0]]), '#fff0e0');
      const blink = (t % 3.6) < .15;
      for (const ex of [-41, -23]) { if (blink) curve([ex - 6, -14], [ex, -10], [ex + 6, -14], '#3c1430', 2.2); else { ell(ex, -15, 6.4, 6.8, '#fff2b8'); ell(ex - 1, -14.4, 3, 4.4, '#2a0c24'); ell(ex - 2.4, -17, 1.4, 1.4, '#fff'); } curve([ex - 8, -24 + (ex < -30 ? -2 : 2)], [ex, -25], [ex + 8, -22 - (ex < -30 ? -2 : 2)], '#5c2440', 3.4); }
      c.restore();
      gold(rr(mx - 7, y - 24, 14, 15, 5), [mx - 7, y - 24, 14, 15]); ell(mx, y - 17, 2.2, 3.4, '#3c1430');
    },
  });

  // ============ 13 grand orrery: gimbal brass, planets worth looking at
  function planet(x, y, r, kind) {
    const BASE = ['#e8846c', '#5cc0d0', '#d8ac60', '#9c7cd8', '#7cbc94', '#e0d8f0'][kind % 6], p = oval(x, y, r, r);
    glow(x, y, r * 2.4, BASE, .35);
    fill(p, BASE);
    clipped(p, () => {
      S5.srand(40 + kind * 13);
      if (kind % 6 === 4) for (let i = 0; i < 6; i++) fill(blob([[x + R(-r, r), y + R(-r, r)], [x + R(-r, r) * .8, y + R(-r, r) * .8], [x + R(-r, r), y + R(-r, r)]]), A('#3c74b8', .85));
      else for (let k = -3; k <= 3; k++) bez([x - r, y + k * r * .3], [x - r * .3, y + k * r * .3 + R(-4, 6)], [x + r * .3, y + k * r * .3 + R(-6, 4)], [x + r, y + k * r * .3], A(k % 2 ? '#fff4e0' : '#4c2c6c', R(.2, .45)), r * R(.08, .2));
      fill(p, rad(x - r * .42, y - r * .45, r * .1, r * 1.45, [[0, A('#ffffff', .55)], [.34, A('#ffffff', 0)], [.7, A('#1c0c3c', .25)], [1, A('#10062c', .7)]]));
    });
    stroke((c) => c.arc(x, y, r - 1.2, -.7, .9), A('#b8d0ff', .7), 1.8);
  }
  H6.push({
    n: 13, name: 'Grand Orrery', where: 'float', shapes: [[2, 1], [4, 1], [6, 1], [8, 1], [3, 2]], extra: [118, 118, 118, 106],
    base(h) {
      const x0 = h.x0 - 18, x1 = h.x1 + 18, m = h.x, by = h.bot + 10;
      for (const [dep, w, col] of [[64, 9, '#a8804c'], [40, 6, '#d3a950']]) { bez([x0 - 20, by], [x0 + 30, by + dep], [x1 - 30, by + dep], [x1 + 20, by], col, w); bez([x0 - 20, by - 2], [x0 + 30, by + dep - 3], [x1 - 30, by + dep - 3], [x1 + 20, by - 2], A('#fff0c8', .65), 1.5); }
      soft((c) => { c.moveTo(x0 - 24, by - 4); c.quadraticCurveTo(m, by - 14, x1 + 24, by - 4); c.lineTo(x1 + 18, by + 8); c.quadraticCurveTo(m, by - 1, x0 - 18, by + 8); c.closePath(); }, [x0 - 24, by - 14, x1 - x0 + 48, 24], '#4c4490');
      S5.srand(61); for (let i = 0; i < (x1 - x0) / 11; i++) ell(x0 - 14 + R(x1 - x0 + 28), by - 4 + R(6), R(.6, 1.6), R(.6, 1.6), '#ffe9b4');
      h.icons.forEach(([x, y]) => seat(x, y, '#181050', '#e8c374'));
      for (const x of [x0 - 20, x1 + 20]) { bez([x, by], [x + (x < m ? -40 : 40), by - 20], [x + (x < m ? -40 : 40), h.y - 10], [x + (x < m ? -34 : 34), h.y - 16], '#a8804c', 6); gold(oval(x, by, 9, 9), [x - 9, by - 9, 18, 18]); }
    },
    life(h, t) {
      const x0 = h.x0 - 18, x1 = h.x1 + 18, m = h.x, by = h.bot + 10;
      const armed = (px, py, r, kind, moons, tilt) => {
        for (const front of [false, true]) {
          stroke((c) => c.ellipse(px, py, r + 14, (r + 14) * .3, tilt, front ? 0 : Math.PI, front ? Math.PI : TAU), '#d3a950', front ? 3.4 : 2.4);
          for (let k = 0; k < moons; k++) { const a = t * (1.2 - k * .4) + k * 2.4; if ((Math.sin(a) > 0) !== front) continue; const ex = Math.cos(a) * (r + 14), ey = Math.sin(a) * (r + 14) * .3; planet(px + ex * Math.cos(tilt) - ey * Math.sin(tilt), py + ex * Math.sin(tilt) + ey * Math.cos(tilt), 5.5 - k, 5); }
          if (!front) planet(px, py, r, kind);
        }
      };
      armed(x0 - 54, h.y - 16, 25, 0, 2, -.3); armed(x1 + 54, h.y - 16, 22, 2, 1, .34);
      const sy = h.top - 58;
      glow(m, sy, 74, '#ffc860', .7);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .12, len = 27 + (i % 2) * 8 + Math.sin(t * 2 + i) * 2; fill(blob([[m + Math.cos(a - .16) * 15, sy + Math.sin(a - .16) * 15], [m + Math.cos(a) * len, sy + Math.sin(a) * len], [m + Math.cos(a + .16) * 15, sy + Math.sin(a + .16) * 15]]), i % 2 ? '#ffe08c' : '#ffb45c'); }
      fill(oval(m, sy, 18, 18), rad(m - 5, sy - 5, 1, 22, [[0, '#fffbe8'], [.45, '#ffd868'], [1, '#e8883c']]));
      [[46, .8, 7, 1], [68, .52, 9, 4], [94, .33, 6.5, 3]].forEach(([r, sp, pr, kind], i) => { const rr_ = Math.min(r, (x1 - x0) / 2 + 30); stroke(oval(m, sy, rr_, rr_ * .3), A('#e8c374', .7), 1.5); const a = t * sp + i * 2.4; curve([m + Math.cos(a) * 17, sy + Math.sin(a) * 6], [m + Math.cos(a) * rr_ * .6, sy + Math.sin(a) * rr_ * .18 + 5], [m + Math.cos(a) * rr_, sy + Math.sin(a) * rr_ * .3], '#a8804c', 1.8); planet(m + Math.cos(a) * rr_, sy + Math.sin(a) * rr_ * .3, pr, kind); });
      S5.srand(333 + h.cols);
      for (const [fx, kind] of [[.3, 0], [.72, 1]]) { const x = x0 + (x1 - x0) * fx; const u = (x - x0 + 20) / (x1 - x0 + 40), y = by + 4 * u * (1 - u) * 46, len = R(10, 30), sw = Math.sin(t * 1.3 + x) * 3, r = R(3.4, 6); curve([x, y], [x, y + len * .5], [x + sw, y + len], A('#e8c374', .7), 1.2); glow(x + sw, y + len + r, r * 3.4, '#ffe9a0', .6 + .3 * Math.sin(t * 2 + x)); if (kind) spark(x + sw, y + len + r, r * 1.2, '#ffe9a0', 1); else gem(x + sw, y + len + r * 2.4, r * 1.6, r * 2.8, '#8cd8f0'); }
      const u = (t % 8) / 2.4; if (u < 1) { const x = x0 - 40 + u * (x1 - x0 + 80), y = h.top - 18 - Math.sin(u * Math.PI) * 14; for (let i = 0; i < 9; i++) spark(x - i * 9, y + i, 3 - i * .3, '#cfe8ff', 1 - i / 9); }
    },
  });

  // ============ 15 broom rack: racing brooms on a carved rail with pennants, trophies, a golden flutterer
  function broom(x0, x1, y, dir, col, straw, bob) {
    const a = dir > 0 ? x0 : x1, b = dir > 0 ? x1 : x0, yy = y + bob;
    bez([a, yy], [a + (b - a) * .3, yy - 6], [a + (b - a) * .7, yy + 6], [b, yy], deep(col, .1), 9); bez([a, yy - 2.4], [a + (b - a) * .3, yy - 8], [a + (b - a) * .7, yy + 4], [b, yy - 2.4], A('#ffe4c0', .65), 2.2);
    gold(oval(a, yy, 6, 6), [a - 6, yy - 6, 12, 12]);
    for (let i = -6; i <= 6; i++) bez([b - dir * 2, yy + i * .9], [b + dir * 24, yy + i * 2.6], [b + dir * 40, yy + i * 3.2], [b + dir * (58 - Math.abs(i) * 2.4), yy + i * 2 + Math.sin(i * 1.7) * 3], i % 2 ? straw : mix(straw, i % 3 ? '#fff0c0' : '#8c5c40', .35), 3);
    soft(rr(b - 7, yy - 10, 14, 20, 5), [b - 7, yy - 10, 14, 20], '#8c3c74'); for (const d of [-3, 3]) curve([b + d, yy - 10], [b + d + 1.5, yy], [b + d, yy + 10], GOLD, 2);
  }
  H6.push({
    n: 15, name: 'Racing Broom Rack', where: 'float', shapes: [[2, 1], [3, 1], [5, 1], [4, 2], [6, 1]], extra: [112, 112, 84, 80],
    base(h) {
      const x0 = h.x0 - 20, x1 = h.x1 + 20, m = h.x, top = h.top - 16, y1 = h.bot + 16;
      const p = panel(x0 + 6, top, x1 - 6, y1, '#744870', 20, '#3c2056');
      clipped(p(9), () => { for (let x = x0 - 40; x < x1; x += 46) fill(poly([[x, y1], [x + 22, y1], [x + 66, top - 14], [x + 44, top - 14]]), A('#e8b8d8', .07)); });
      h.icons.forEach(([x, y]) => seat(x, y, '#1e0c38'));
      // winged crest
      const cy = top - 24; for (const d of [-1, 1]) for (let i = 0; i < 5; i++) bez([m + d * 8, cy + 6 - i], [m + d * (24 + i * 6), cy + 2 - i * 5], [m + d * (40 + i * 5), cy - 4 - i * 6], [m + d * (50 - i * 3), cy - 14 - i * 4], i % 2 ? '#f4e8d0' : '#d8c4e8', 5 - i * .5);
      gold(oval(m, cy, 15, 17), [m - 15, cy - 17, 30, 34]); ell(m, cy, 9, 11, '#4c2c70'); rune(m, cy + 1, 15, 14, '#ffe9b4');
    },
    life(h, t) {
      const x0 = h.x0 - 20, x1 = h.x1 + 20, top = h.top - 16, y1 = h.bot + 16;
      { const c = g(); c.save(); c.translate(h.x, top - 6); c.rotate(-.07); c.translate(-h.x, -(top - 6)); broom(x0 - 40, x1 + 14, top - 6, 1, '#c8845c', '#e8b860', Math.sin(t * 1.8) * 2.6); c.restore(); c.save(); c.translate(h.x, y1 + 8); c.rotate(.055); c.translate(-h.x, -(y1 + 8)); broom(x0 - 14, x1 + 40, y1 + 8, -1, '#8c5470', '#c8a0d8', Math.sin(t * 1.8 + 2.4) * 2.6); c.restore(); }
      // a different keepsake under each stretch of rail, none repeated
      const KEEP = [
        (x, y) => { soft(blob([[x - 11, y], [x + 11, y], [x + 8, y + 18], [x, y + 30], [x - 8, y + 18]]), [x - 12, y, 26, 30], '#c84c74'); rune(x, y + 13, 2, 12, '#ffe9b4'); },
        (x, y) => { stroke((c) => c.arc(x, y + 14, 10, -1.0, Math.PI + 1.0), '#c8c0e0', 5); },
        (x, y) => { gold(oval(x, y + 14, 11, 11), [x - 11, y + 3, 22, 22]); spark(x, y + 14, 7, '#fff4c8', 1); },
        (x, y) => { lathe(x, [[3, y + 4], [7, y + 11], [11, y + 22]], '#e8b860'); ell(x, y + 25, 3.4, 3.4, '#a87c3c'); },
        (x, y) => { for (let i = -3; i <= 3; i++) curve([x, y + 4], [x + i * 3, y + 16], [x + i * 5, y + 30 - Math.abs(i) * 3], i % 2 ? '#8cd8c8' : '#c8a0f0', 2.6); },
        (x, y) => { stroke((c) => c.arc(x, y + 8, 6, 0, TAU), '#d3a950', 3); curve([x, y + 14], [x, y + 22], [x, y + 31], '#d3a950', 3); curve([x, y + 25], [x + 4, y + 25], [x + 7, y + 25], '#d3a950', 2.6); },
      ];
      for (let x = h.x0 + 28, i = 0; x < h.x1 - 10 && i < KEEP.length; x += 84, i++) { const sw = Math.sin(t * 2.4 + i) * 3; curve([x, y1 + 8], [x, y1 + 14], [x + sw, y1 + 18], GOLD, 1.6); KEEP[i](x + sw, y1 + 18); }
      const sx = h.x + Math.sin(t * 1.1) * (W(h) * .5 + 56), sy = top - 62 + Math.sin(t * 2.7) * 10, f = Math.sin(t * 30);
      glow(sx, sy, 22, '#ffd860', .8);
      for (const d of [-1, 1]) for (let k = 0; k < 3; k++) bez([sx + d * 5, sy], [sx + d * 12, sy - 10 - f * 5 + k * 3], [sx + d * 20, sy - 8 - f * 8 + k * 5], [sx + d * (27 - k * 4), sy - 2 - f * 7 + k * 5], A('#fff8e8', .9), 2);
      fill(oval(sx, sy, 7, 7), rad(sx - 2, sy - 2, 0, 9, [[0, '#fff8d0'], [.5, '#f0b840'], [1, '#9c6c28']]));
      lantern(x0 - 44, h.top + 4, 10, t, 0);
    },
  });

  // ============ 16 astral clock tower: swept pale stone and gold; stands or hovers
  H6.push({
    n: 16, name: 'Astral Clock Tower', where: 'floor', shapes: [[1, 2], [1, 4], [2, 3], [4, 2]], extra: [92, 92, 164, 80],
    base(h) {
      const x0 = h.x0 - 18, x1 = h.x1 + 18, m = h.x, gy = h.bot + 38, top = h.top - 12, low = h.float ? h.bot + 14 : gy;
      if (!h.float) shade(m, gy, (x1 - x0) / 2 + 50, 14, .6);
      const body = (c) => { c.moveTo(x0 - (h.float ? 0 : 22), low); c.bezierCurveTo(x0 + 22, low - 44, x0 - 30, low - (low - top) * .5, x0 - 2, top + (low - top) * .26); c.bezierCurveTo(x0 + 14, top + 24, x0 - 8, top + 14, x0 + 6, top); c.lineTo(x1 - 4, top); c.bezierCurveTo(x1 + 22, top + 40, x1 - 14, top + (low - top) * .48, x1 + 20, low - (low - top) * .24); c.bezierCurveTo(x1 + 30, low - 26, x1 - 8, low - 40, x1 + (h.float ? 0 : 22), low); c.quadraticCurveTo(m, low + (h.float ? 34 : 8), x0 - (h.float ? 0 : 10), low); };
      soft(body, [x0 - 10, top, x1 - x0 + 20, low - top + 18], '#8678ac', { rim: .4, cool: .34 });
      clipped(body, () => { fill(body, lin(x0, 0, x1, 0, [[0, A('#ffcc9c', .2)], [.4, A('#ffcc9c', 0)], [1, A('#241846', .45)]])); S5.srand(5); for (let y = top + 18, r = 0; y < low + 10; y += 19, r++) for (let x = x0 + (r % 2) * 14; x < x1; x += R(28, 46)) { const w = R(16, 30); curve([x, y], [x + w / 2, y + 2.4], [x + w, y], A('#2c1c50', .28), 1.8); } });
      for (const [gx, gy_, r, n] of [[x1 + 4, h.bot - 36, 23, 12]]) { const pts = []; for (let i = 0; i < n * 4; i++) { const q = i / (n * 4) * TAU, k = i % 4 < 2 ? r : r * .76; pts.push([gx + Math.cos(q) * k, gy_ + Math.sin(q) * k]); } gold(poly(pts), [gx - r, gy_ - r, r * 2, r * 2]); ell(gx, gy_, r * .46, r * .46, '#4c2c54'); gold(oval(gx, gy_, r * .18, r * .18), [gx - r * .2, gy_ - r * .2, r * .4, r * .4]); }
      soft((c) => { c.moveTo(x0 - 12, top + 4); c.quadraticCurveTo(m, top - 10, x1 + 12, top + 4); c.lineTo(x1 + 8, top + 14); c.quadraticCurveTo(m, top + 2, x0 - 8, top + 14); c.closePath(); }, [x0 - 12, top - 10, x1 - x0 + 24, 24], '#c4b4dc');
      // clock head and swept roof
      const r = 34, cy = top - r - 12;
      soft(blob([[m - r - 14, top], [m - r - 8, cy - 8], [m, cy - r - 14], [m + r + 8, cy - 8], [m + r + 14, top]]), [m - r - 14, cy - r - 14, r * 2 + 28, r * 2 + 24], '#8678ac');
      gold(oval(m, cy, r, r), [m - r, cy - r, r * 2, r * 2]); fill(oval(m, cy, r - 7, r - 7), rad(m - 8, cy - 10, 2, r + 6, [[0, '#fff6dc'], [1, '#d8bc9c']]));
      const c = g(); c.font = 'bold 7px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5c3460'; ['XII', 'III', 'VI', 'IX'].forEach((n, i) => { const a = i * Math.PI / 2 - Math.PI / 2; c.fillText(n, m + Math.cos(a) * 21, cy + Math.sin(a) * 21); });
      for (let i = 0; i < 12; i++) if (i % 3) { const a = i / 12 * TAU; ell(m + Math.cos(a) * 22, cy + Math.sin(a) * 22, 1.3, 1.3, '#5c3460'); }
      const ry = cy - r - 2, roof = (q) => { q.moveTo(m - 50, ry + 12); q.bezierCurveTo(m - 22, ry + 2, m - 14, ry - 20, m - 2, ry - 58); q.quadraticCurveTo(m, ry - 62, m + 2, ry - 58); q.bezierCurveTo(m + 14, ry - 20, m + 22, ry + 2, m + 50, ry + 12); q.quadraticCurveTo(m, ry - 2, m - 50, ry + 12); };
      soft(roof, [m - 50, ry - 62, 100, 74], '#46608c'); clipped(roof, () => { for (let i = 0; i < 4; i++) bez([m - 50, ry - 30 + i * 12], [m - 16, ry - 40 + i * 12], [m + 16, ry - 40 + i * 12], [m + 50, ry - 30 + i * 12], A('#1c1244', .35), 2.4); });
      curve([m - 50, ry + 12], [m, ry - 4], [m + 50, ry + 12], GOLD, 3.4); curve([m, ry - 60], [m, ry - 70], [m, ry - 78], GOLD, 2.6);
      if (!h.float) soft(blob([[x0 - 26, gy + 2], [x0 - 4, gy - 14], [x1 + 4, gy - 14], [x1 + 26, gy + 2], [m, gy + 10]]), [x0 - 26, gy - 14, x1 - x0 + 52, 24], '#7466a0');
      h.cy = cy; h.low = low;
    },
    life(h, t) {
      const x0 = h.x0 - 18, x1 = h.x1 + 18, m = h.x, top = h.top - 12, cy = h.cy;
      const hand = (a, len, w, col) => { const dx = Math.cos(a), dy = Math.sin(a); fill(blob([[m - dy * w, cy + dx * w], [m + dx * len, cy + dy * len], [m + dy * w, cy - dx * w], [m - dx * 5, cy - dy * 5]]), col); };
      hand(t * .06 - 2.2, 15, 4, '#4c2c54'); hand(t * .5 - 1.2, 23, 3, '#4c2c54'); hand(Math.floor(t) / 60 * TAU - 1.57, 25, 1.4, '#c84c74'); gold(oval(m, cy, 3.6, 3.6), [m - 4, cy - 4, 8, 8]);
      glow(m, cy, 58, '#ffd8a0', .3 + .12 * Math.sin(t * Math.PI));
      spark(m, cy - 36 - 80 + Math.sin(t * 1.4) * 2, 5, '#ffe9a0', 1);
      // armillary rings drifting round the roof
      for (let k = 0; k < 2; k++) { const rot = .3 - k * .7 + Math.sin(t * .4 + k) * .15; stroke(oval(m, cy - 40, 62 - k * 8, 13, rot), A('#e8c374', .75), 2); const a = t * (.9 - k * .3) + k * 3; const ex = Math.cos(a) * (62 - k * 8), ey = Math.sin(a) * 13; const px = m + ex * Math.cos(rot) - ey * Math.sin(rot), py = cy - 40 + ex * Math.sin(rot) + ey * Math.cos(rot); glow(px, py, 12, k ? '#8cd8f0' : '#f0a8c8', .8); ell(px, py, 4, 4, k ? '#8cd8f0' : '#f0a8c8'); }
      const a = Math.sin(t * 2) * .32, len = Math.min(110, Math.max(56, Ht(h) - 40)), px = x0 - 26, py = top + 20, bx = px + Math.sin(a) * len, by = py + Math.cos(a) * len;
      curve([x0, py - 4], [px + 8, py - 12], [px, py], '#d3a950', 4); curve([px, py], [(px + bx) / 2, (py + by) / 2], [bx, by], '#d3a950', 2.8); glow(bx, by, 24, '#c9a4ff', .6); gold(oval(bx, by, 12, 12), [bx - 12, by - 12, 24, 24]); ell(bx, by, 6, 6, '#a884e8'); ell(bx - 2, by - 2, 2, 2, '#fff');
      const mx = x1 + 34, my = top + Math.min(80, Ht(h) * .4) + Math.sin(t * 1.2) * 5; curve([x1 - 2, my + 6], [mx - 10, my + 18], [mx, my + 14], '#d3a950', 3.4); glow(mx, my, 34, '#cfd8ff', .6); fill(oval(mx, my, 15, 15), rad(mx - 5, my - 5, 1, 19, [[0, '#ffffff'], [1, '#a8a0e0']])); const ph = (t * .06) % 1; clipped(oval(mx, my, 15, 15), () => ell(mx - 32 + ph * 64, my, 14, 16, A('#241860', .82)));
      if (h.float) levitate(m, h.low + 20, x1 - x0 + 40, t);
    },
  });

  // ============ 17 terrarium: a belljar garden under glass, icons nestled among glowing plants
  H6.push({
    n: 17, name: 'Enchanted Terrarium', where: 'floor', shapes: [[1, 2], [2, 2], [3, 2], [2, 4], [4, 3]], extra: [70, 70, 118, 98],
    still: true, accent(h, t) { const x0 = h.x0 - 30, x1 = h.x1 + 30, m = h.x, top = h.top - 22; butterfly(m + Math.sin(t * .7) * (x1 - x0) * .34, top - 8 + Math.sin(t * 1.9) * 9, 1, t, 0, '#ffb86c'); },
    base(h) {
      const x0 = h.x0 - 30, x1 = h.x1 + 30, m = h.x, floor = h.bot + 30, gy = h.bot + 92, top = h.top - 22;
      shade(m, gy, (x1 - x0) / 2 + 34, 15, .6);
      // carved stand
      for (const [x, d] of [[x0 + 12, -1], [x1 - 12, 1]]) leg(x, floor + 24, gy, d, WOOD, 13);
      wood((c) => { c.moveTo(x0 - 12, floor + 8); c.quadraticCurveTo(m, floor + 18, x1 + 12, floor + 8); c.lineTo(x1 + 4, floor + 30); c.quadraticCurveTo(m, floor + 42, x0 - 4, floor + 30); c.closePath(); }, [x0 - 12, floor + 8, x1 - x0 + 24, 34], WOODL);
      curve([x0 - 10, floor + 10], [m, floor + 21], [x1 + 10, floor + 10], GOLD, 4); for (let i = -1; i <= 1; i++) { gold(oval(m + i * (x1 - x0) * .28, floor + 28 - Math.abs(i) * 3, 5, 5), [m + i * (x1 - x0) * .28 - 5, floor + 23, 10, 10]); }
      // inside of the dome
      const dome = (d) => (c) => { c.moveTo(x0 + 8 + d, floor + 6); c.bezierCurveTo(x0 - 30 + d, floor - 20, x0 - 30 + d, h.top + (floor - h.top) * .46, x0 + 2 + d, h.top + (floor - h.top) * .22); c.bezierCurveTo(x0 + 14 + d, top - 6 + d, m - 44, top - 34 + d, m + 6, top - 36 + d); c.bezierCurveTo(m + 52, top - 36 + d, x1 + 2 - d, top - 6 + d, x1 + 4 - d, h.top + (floor - h.top) * .3); c.bezierCurveTo(x1 + 34 - d, h.top + (floor - h.top) * .6, x1 + 26 - d, floor - 18, x1 - 8 - d, floor + 6); c.closePath(); };
      fill(dome(0), lin(0, top - 36, 0, floor, [[0, A('#5c8cc8', .55)], [.5, A('#26486c', .8)], [1, '#1c3454']]));
      clipped(dome(0), () => { for (let i = 0; i < 5; i++) glow(x0 + R(x1 - x0), top + R(floor - top), R(30, 60), ['#6ce8c8', '#a884f0', '#6cc8f0'][i % 3], .22); for (let i = 0; i < (x1 - x0) * .22; i++) leaf(x0 + R(x1 - x0), top + 20 + R(floor - top - 20), R(.8, 1.8), R(TAU), mix('#1c5c60', '#2c4c70', R())); });
      h.icons.forEach(([x, y]) => seat(x, y, '#0c1c34', '#8cf0c8'));
      // mossy bed with stones
      soft((c) => { c.moveTo(x0 + 2, floor + 8); c.bezierCurveTo(x0 + 20, floor - 18, m - 20, floor + 2, m, floor - 10); c.bezierCurveTo(m + 30, floor - 20, x1 - 16, floor + 2, x1 - 2, floor + 8); c.quadraticCurveTo(m, floor + 18, x0 + 2, floor + 8); }, [x0, floor - 20, x1 - x0, 38], '#3c8478');
      for (let i = 0; i < (x1 - x0) / 3; i++) ell(x0 + 8 + R(x1 - x0 - 16), floor + R(-6, 8), R(1.4, 3.4), R(1, 2.2), ['#6cc8a0', '#8ce0b0', '#4ca894'][i % 3]);
      // fern fronds up the inner walls, outside the icon columns
      for (const [x, d] of [[x0 + 10, 1], [x1 - 10, -1]]) for (let k = 0; k < 3; k++) { const len = 40 + k * 26; bez([x, floor], [x - d * 6, floor - len * .4], [x + d * (10 - k * 3), floor - len * .75], [x + d * (4 + k), floor - len], '#4ca890', 2.6); for (let i = 1; i < 7; i++) { const u = i / 7; leaf(x + d * Math.sin(u * 3) * 5, floor - len * u, .9 * (1 - u * .4), (i % 2 ? -.6 : 3.7), '#5cc0a0'); } }
      h.dome = dome; h.floor = floor;
    },
    life(h, t) {
      const x0 = h.x0 - 30, x1 = h.x1 + 30, m = h.x, floor = h.floor, top = h.top - 22;
      // glowing flora along the bed
      const flora = [
        (x) => { for (const [dx, s] of [[-8, 1], [6, .7], [13, .45]]) { lathe(x + dx, [[2.4 * s, floor - 18 * s], [4 * s, floor]], '#e0d8f0'); soft((c) => { c.moveTo(x + dx - 12 * s, floor - 17 * s); c.bezierCurveTo(x + dx - 10 * s, floor - 32 * s, x + dx + 10 * s, floor - 32 * s, x + dx + 12 * s, floor - 17 * s); c.quadraticCurveTo(x + dx, floor - 13 * s, x + dx - 12 * s, floor - 17 * s); }, [x + dx - 12 * s, floor - 30 * s, 24 * s, 17 * s], '#5cc8e8'); glow(x + dx, floor - 20 * s, 18 * s, '#5ce0ff', .55 + .25 * Math.sin(t * 1.7 + dx)); for (const k of [-4, 3]) ell(x + dx + k * s, floor - 23 * s, 1.6 * s, 1.4 * s, '#ffffff'); } },
        (x) => { const sw = Math.sin(t * 1.3) * 4; bez([x, floor], [x - 10, floor - 14], [x + 6, floor - 28], [x + sw, floor - 38], '#4ca890', 3); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t * .3; soft(oval(x + sw + Math.cos(a) * 8, floor - 40 + Math.sin(a) * 7, 7, 4, a), [x + sw - 15, floor - 54, 30, 28], '#f08cc8'); } glow(x + sw, floor - 40, 24, '#ff8cd0', .6); ell(x + sw, floor - 40, 4.4, 4.4, '#ffe9a0'); leaf(x - 8, floor - 14, 1, -.6, '#5cc0a0'); },
        (x) => { for (const [dx, hh, col] of [[-8, 28, '#a884f0'], [2, 40, '#8ca8ff'], [11, 20, '#c89cf8']]) gem(x + dx, floor + 2, 11, hh, col, dx * .012); glow(x, floor - 18, 28, '#a884ff', .4 + .2 * Math.sin(t * 2)); },
        (x) => { for (let i = 0; i < 5; i++) { const dx = -12 + i * 6, sw = Math.sin(t * 1.5 + i) * 3, hh = 22 + (i % 3) * 9; bez([x + dx * .4, floor], [x + dx, floor - hh * .5], [x + dx + sw, floor - hh * .8], [x + dx * 1.3 + sw, floor - hh], '#6cc8a0', 1.8); glow(x + dx * 1.3 + sw, floor - hh, 10, '#ffe078', .7); ell(x + dx * 1.3 + sw, floor - hh, 3, 3.8, '#ffe9a0'); } },
      ];
      S5.srand(17 + h.cols);
      const slots = Math.max(2, Math.min(4, Math.floor((x1 - x0) / 54))), order = shuffled([0, 1, 2, 3]);
      for (let i = 0; i < slots; i++) flora[order[i]](x0 + 24 + i * (x1 - x0 - 48) / Math.max(1, slots - 1));
      if (!h.still) { butterfly(m + Math.sin(t * .7) * (x1 - x0) * .34, top - 8 + Math.sin(t * 1.9) * 9, 1, t, 0, '#ffb86c');
      for (let i = 0; i < 12; i++) { const x = x0 + 12 + ((i * .618) % 1) * (x1 - x0 - 24) + Math.sin(t * .6 + i) * 6, y = top - 14 + ((i * .37) % 1) * (floor - top - 20) + Math.cos(t * .8 + i * 2) * 5; if (h.icons.some(([ix, iy]) => Math.abs(x - ix) < 40 && Math.abs(y - iy - 4) < 42)) continue; spark(x, y, 1.4, '#d8ff9c', .35 + .5 * Math.sin(t * 2.4 + i * 1.9)); } }
      // the glass itself: rim, ridge and travelling highlights
      stroke(h.dome(0), A('#cfe8ff', .65), 2.4);
      bez([x0 - 11, floor - 40], [x0 - 14, h.top + 60], [x0 + 18, top - 4], [m - 22, top - 27], A('#ffffff', .5), 4);
      curve([x1 + 8, h.top + (floor - h.top) * .42], [x1 + 17, h.top + (floor - h.top) * .6], [x1 + 8, floor - 28], A('#ffffff', .3), 3);
      stroke(oval(m, floor + 8, (x1 - x0) / 2 + 2, 7), '#d3a950', 4);
      lathe(m, [[5, top - 56], [3, top - 48], [11, top - 40], [13, top - 34]], GOLD); gold(oval(m, top - 60, 6, 6), [m - 6, top - 66, 12, 12]);
    },
  });
})();

// Batch C, organic from the start: 19 crystal column, 20 banner, 21 portraits, 22 apothecary, 23 stained glass, 24 glasshouse.
(function () {
  const { K, g, WOOD, WOODL, WOODD, STONEL, PAPER, GOLD, W, Ht, shuffled, spread, outline, gem, book, bookStack, openBook, leaf, rune, levitate, sack, lantern, leg, butterfly, frog } = P6;
  const { TAU, R, mix, A, warm, deep, lin, rad, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, wood, gold, lathe, glass, flame, candle } = K;

  // ============ 19 mana crystals: a leaning cluster, four colourways, grounded or hovering
  const HUES = [['#9c7ce0', '#c8a8f8', '#c9a4ff'], ['#4cb0c0', '#9ce8e8', '#8cf0ff'], ['#d8709c', '#f4b0c8', '#ff9cc8'], ['#d89c4c', '#f8d494', '#ffd078']];
  H6.push({
    n: 19, name: 'Mana Crystal Cluster', where: 'both', shapes: [[1, 1], [1, 3], [1, 5], [2, 4], [3, 2]], extra: [96, 96, 112, 96],
    base(h) {
      const m = h.x, gy = h.bot + 56, hw = W(h) / 2, hue = HUES[(h.cols + h.rows) % 4], low = h.float ? h.bot + 40 : gy;
      if (!h.float) shade(m, gy, hw + 70, 17, .6);
      glow(m, h.top + Ht(h) / 2, Math.max(hw + 90, Ht(h) * .6), hue[2], .28);
      const T = Ht(h);
      gem(m - hw - 14, low - 8, 42, T * .62 + 30, hue[0], -.36); gem(m + hw + 20, low - 14, 36, T * .82 + 20, hue[1], .3);
      gem(m + 6, low, Math.min(150, W(h) + 26), T + 118, hue[0], -.045);
      gem(m - hw * .7 - 8, low + 2, 40, T * .4 + 46, hue[1], -.2); gem(m + hw * .8 + 14, low + 2, 30, T * .3 + 30, hue[0], .5); gem(m - hw - 40, low, 20, 46, hue[1], -.75);
      gem(m + hw + 46, low - 4, 18, 36, hue[0], .85);
      if (!h.float) { soft(blob([[m - hw - 70, gy + 4], [m - hw - 28, gy - 22], [m - 18, gy - 8], [m + hw * .6, gy - 24], [m + hw + 68, gy + 4], [m, gy + 18]]), [m - hw - 70, gy - 24, hw * 2 + 138, 42], '#574880'); for (let i = 0; i < 5; i++) gem(m - hw - 44 + R(hw * 2 + 88), gy + R(2, 10), R(8, 13), R(14, 28), hue[1], R(-.5, .5)); }
      h.hue = hue; h.low = low;
    },
    life(h, t) {
      const m = h.x, hue = h.hue, hw = W(h) / 2;
      // the heart of the cluster breathes: a slow light swelling inside the big crystal
      { const T = Ht(h), pu = .5 + .5 * Math.sin(t * .7); glow(m + 6, h.low - (T + 118) * .42, Math.min(150, W(h) + 26) * (.9 + pu * .35), hue[2], .16 + pu * .22); glow(m + 6, h.low - (T + 118) * .3, 30 + pu * 14, '#ffffff', .1 + pu * .14); }
      const p = (t * .3) % 1.5; if (p < 1) { const y = h.low - p * (Ht(h) + 90); curve([m - hw * .7, y], [m - hw * .45, y - 14], [m - hw * .25, y - 30], A('#ffffff', .65), 3.4); curve([m + hw * .6, y - 18], [m + hw * .8, y - 30], [m + hw * .9, y - 46], A('#ffffff', .45), 2.4); }
      for (let i = 0; i < 6; i++) { const a = t * .6 + i * 1.05, x = m + Math.cos(a) * (hw + 52), y = h.top + Ht(h) * ((i * .31) % 1) + Math.sin(a) * 14; glow(x, y, 20, hue[2], .65); gem(x, y + 9, 7 + i % 3 * 3, 17 + i % 3 * 6, hue[i % 2], Math.sin(a) * .4); }
      for (let i = 0; i < 3; i++) rune(m + (i - 1) * 26, h.top - 62 - (i === 1 ? 16 : 0) + Math.sin(t * 1.6 + i) * 5, i * 7 + 3, 17, A('#ffffff', .6 + .4 * Math.sin(t * 2 + i)));
      if (h.float) levitate(m, h.low + 6, W(h) + 60, t, hue[2]);
    },
  });

  // ============ 20 banner: heavy cloth with real folds, swallow-tailed and uneven, hovering only
  H6.push({
    n: 20, name: 'House Banner', where: 'float', shapes: [[1, 2], [1, 4], [2, 3], [3, 3], [5, 1], [4, 4], [5, 5]], extra: [86, 86, 92, 110],
    base() {},
    life(h, t) {
      const m = h.x, x0 = h.x0 - 30, x1 = h.x1 + 30, top = h.top - 14, y1 = h.bot + 14, which = (h.cols * 2 + h.rows) % 4;
      const COL = ['#a03458', '#2c7c74', '#4c4ca0', '#a8702c'][which];
      const wave = (y, s) => Math.sin(t * 1.5 + y * .021 + s) * 9 * Math.min(1, Math.max(.1, (y - top) / 150));
      const flare = (y) => Math.sin((y - top) / (y1 - top) * Math.PI) * 14 - (y - top) / (y1 - top) * 4;
      const cloth = (ins) => (c) => {
        c.moveTo(x0 + ins, top);
        for (let y = top; y <= y1; y += 12) c.lineTo(x0 + ins - flare(y) + wave(y, 0), y);
        c.bezierCurveTo(x0 + 4 + wave(y1, 0), y1 + 40, x0 + 22 + wave(y1 + 30, 0), y1 + 66 - ins, x0 + 30 + wave(y1 + 60, 0), y1 + 78 - ins * 1.5);
        c.quadraticCurveTo(m - 20, y1 + 24, m + wave(y1 + 20, 1), y1 + 30 - ins);
        c.quadraticCurveTo(m + 24, y1 + 18, x1 - 12 + wave(y1 + 40, 2), y1 + 52 - ins * 1.5);
        c.bezierCurveTo(x1 - 6, y1 + 30, x1 - ins + wave(y1, 2), y1 + 14, x1 - ins + flare(y1) + wave(y1, 2), y1);
        for (let y = y1; y >= top; y -= 12) c.lineTo(x1 - ins + flare(y) + wave(y, 2), y);
        c.closePath();
      };
      glow(m, (top + y1) / 2, (x1 - x0) * .8, COL, .2);
      soft(cloth(0), [x0 - 20, top, x1 - x0 + 40, y1 - top + 80], '#d8a850', { rim: .5 });
      soft(cloth(7), [x0 - 14, top, x1 - x0 + 28, y1 - top + 74], COL, { rim: .2 });
      clipped(cloth(7), () => {
        S5.srand(900 + which);
        for (let x = x0 - 20, i = 0; x < x1 + 20; x += R(26, 92), i++) { const sw = Math.sin(t * 1.5 + i * 1.3) * 10, lean = R(-34, 34), w = R(7, 24); bez([x + 10, top], [x - 6 + sw + lean * .4, top + (y1 - top) * .33], [x + 26 - sw + lean * .7, top + (y1 - top) * .66], [x + lean + sw, y1 + 80], A('#10022c', R(.14, .36)), w); bez([x + 10 + w, top], [x - 6 + w + sw + lean * .4, top + (y1 - top) * .33], [x + 26 + w - sw + lean * .7, top + (y1 - top) * .66], [x + w + lean + sw, y1 + 80], A('#ffd8c8', R(.05, .17)), w * .6); }
        S5.srand(40 + which); for (let i = 0; i < (x1 - x0) * (y1 - top) / 2600; i++) { const px = x0 + R(x1 - x0), py = top + R(y1 - top + 30); spark(px + wave(py, 1), py, R(.8, 1.8), '#ffe9a0', .45); }
      });
      P6.hush(h, '#1c0830', .34);
      // twisted branch for a rod, crest, tassels
      bez([x0 - 40, top + 6], [x0 + 30, top - 26], [x1 - 40, top + 12], [x1 + 44, top - 16], '#7c4a5c', 11); bez([x0 - 40, top + 3], [x0 + 30, top - 29], [x1 - 40, top + 9], [x1 + 44, top - 19], A('#ffd8b0', .5), 2.6);
      curve([x0 - 10, top - 2], [m - 20, top - 70], [m, top - 66], GOLD, 2); curve([x1 + 14, top - 8], [m + 24, top - 70], [m, top - 66], GOLD, 2);
      const ey = top - 40; glow(m, ey, 40, '#ffd878', .4);
      soft(blob([[m - 26, ey - 16], [m, ey - 30], [m + 26, ey - 16], [m + 18, ey + 16], [m, ey + 30], [m - 18, ey + 16]]), [m - 26, ey - 30, 52, 60], '#d8a850'); soft(blob([[m - 18, ey - 11], [m, ey - 20], [m + 18, ey - 11], [m + 12, ey + 11], [m, ey + 21], [m - 12, ey + 11]]), [m - 18, ey - 20, 36, 41], mix(COL, '#12062c', .35));
      rune(m, ey + 1, [0, 3, 13, 21][which], 24, '#ffe9b4');
      for (const [x, len, ph] of [[x1 + 38, 34, 2]]) { const s = Math.sin(t * 1.9 + ph) * 5, yy = top + (ph ? -12 : 6); curve([x, yy], [x, yy + len * .6], [x + s, yy + len], GOLD, 2.4); lathe(x + s, [[3, yy + len], [8, yy + len + 8], [10, yy + len + 22]], '#e8b860'); }
      for (let i = 0; i < 7; i++) { const u = (t * .12 + i / 7) % 1; spark(i % 2 ? x1 + 30 : x0 - 28, y1 + 60 - u * (y1 - top + 60), 1.8, '#ffe9a0', Math.sin(u * Math.PI)); }
    },
  });

  // ============ 21 portraits: painterly sitters in unlike frames, drifting freely, hovering only
  const SITTERS = [
    { bg: '#3c4c8c', robe: '#8c3458', hair: '#e8e0f0', beard: true, hat: '#4c3c94' }, { bg: '#3c7c70', robe: '#c89448', hair: '#a8482c', beard: false, hat: null },
    { bg: '#7c3c68', robe: '#3c5c98', hair: '#3c2438', beard: false, hat: '#8c2c64' }, { bg: '#8c6440', robe: '#3c8464', hair: '#e8bc70', beard: false, hat: null },
    { bg: '#464890', robe: '#a05ca0', hair: '#d0c8e4', beard: false, hat: '#2c7484' }, { bg: '#6c3c40', robe: '#4c4c60', hair: '#8c5430', beard: true, hat: '#a8682c' },
  ];
  function painting(x, y, rx, ry, k, t, frameKind) {
    const S = SITTERS[k % 6], away = ((t * .08 + k * .37) % 1) < .1 ? Math.sin(((t * .08 + k * .37) % 1) / .1 * Math.PI) : 0;
    const look = Math.sin(t * .6 + k * 2) * rx * .1, px = x + look + away * rx * .6, blink = ((t + k * 1.7) % 4) < .15;
    const shape = frameKind === 0 ? oval(x, y, rx, ry) : frameKind === 1 ? blob([[x - rx, y - ry * .5], [x, y - ry * 1.18], [x + rx, y - ry * .5], [x + rx * 1.02, y + ry * .75], [x, y + ry * 1.12], [x - rx * 1.02, y + ry * .75]]) : poly(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, r = i % 2 ? 1.07 : .93; return [x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r]; }));
    const big = (c) => { g().save(); g().translate(x, y); g().scale(1.2, 1.17); g().translate(-x, -y); shape(c); g().restore(); };
    g().save(); g().translate(x, y); g().scale(1.2, 1.17); g().translate(-x, -y); gold(shape, [x - rx, y - ry, rx * 2, ry * 2]); g().restore();
    g().save(); g().translate(x, y); g().scale(1.08, 1.07); g().translate(-x, -y); fill(shape, '#6c4438'); g().restore();
    void big;
    fill(shape, rad(x - rx * .35, y - ry * .4, 2, ry * 1.5, [[0, warm(S.bg, .3)], [.6, S.bg], [1, deep(S.bg, .55)]]));
    clipped(shape, () => {
      const s = rx / 26;
      const body = (c) => { c.moveTo(px - 25 * s, y + 40 * s); c.bezierCurveTo(px - 24 * s, y + 14 * s, px - 12 * s, y + 9 * s, px, y + 10 * s); c.bezierCurveTo(px + 12 * s, y + 9 * s, px + 24 * s, y + 14 * s, px + 25 * s, y + 40 * s); c.closePath(); };
      soft(body, [px - 25 * s, y + 9 * s, 50 * s, 31 * s], S.robe, { rim: .3 });
      curve([px - 8 * s, y + 11 * s], [px, y + 24 * s], [px + 8 * s, y + 11 * s], '#f0dcc4', 3 * s);
      if (!S.beard) soft(blob([[px - 14 * s, y - 8 * s], [px, y - 20 * s], [px + 14 * s, y - 8 * s], [px + 15 * s, y + 14 * s], [px + 6 * s, y + 8 * s], [px - 6 * s, y + 8 * s], [px - 15 * s, y + 14 * s]]), [px - 15 * s, y - 20 * s, 30 * s, 34 * s], S.hair);
      const face = blob([[px - 10 * s, y - 9 * s], [px, y - 14 * s], [px + 10 * s, y - 9 * s], [px + 9 * s, y + 4 * s], [px, y + 12 * s], [px - 9 * s, y + 4 * s]]);
      fill(face, rad(px - 4 * s, y - 6 * s, 1, 20 * s, [[0, '#ffe8d4'], [.55, '#f0c0a0'], [1, '#b87c78']]));
      ell(px - 5.4 * s, y + 3 * s, 3 * s, 2 * s, A('#e8707c', .35)); ell(px + 5.4 * s, y + 3 * s, 3 * s, 2 * s, A('#e8707c', .35));
      for (const d of [-4.4, 4.4]) { if (blink) curve([px + (d - 2.4) * s, y - 2 * s], [px + d * s, y], [px + (d + 2.4) * s, y - 2 * s], '#4c2c40', 1.2 * s); else { ell(px + d * s, y - 2 * s, 2.6 * s, 2.1 * s, '#fff8f4'); ell(px + d * s + look * .06, y - 1.8 * s, 1.5 * s, 1.8 * s, '#3c2c54'); ell(px + d * s - .5 * s, y - 2.6 * s, .55 * s, .55 * s, '#fff'); } curve([px + (d - 3) * s, y - 5.6 * s], [px + d * s, y - 7.4 * s], [px + (d + 3) * s, y - 5.4 * s], deep(S.hair, .35), 1.3 * s); }
      curve([px, y - 1 * s], [px + 1.8 * s, y + 3 * s], [px - .6 * s, y + 3.6 * s], A('#a8606c', .75), 1.1 * s);
      curve([px - 3.4 * s, y + 6.6 * s], [px, y + (8.4 + Math.sin(t * 2 + k)) * s], [px + 3.4 * s, y + 6.6 * s], '#a8485c', 1.6 * s);
      if (S.beard) { const beard = (c) => { c.moveTo(px - 10 * s, y + 1 * s); c.bezierCurveTo(px - 6 * s, y + 8 * s, px + 6 * s, y + 8 * s, px + 10 * s, y + 1 * s); c.bezierCurveTo(px + 12 * s, y + 18 * s, px + 3 * s, y + 24 * s, px, y + 31 * s); c.bezierCurveTo(px - 3 * s, y + 24 * s, px - 12 * s, y + 18 * s, px - 10 * s, y + 1 * s); }; soft(beard, [px - 12 * s, y, 24 * s, 31 * s], S.hair); curve([px - 7 * s, y + 5 * s], [px, y + 3 * s], [px + 7 * s, y + 5 * s], warm(S.hair, .3), 2.6 * s); }
      else soft((c) => { c.moveTo(px - 10 * s, y - 7 * s); c.quadraticCurveTo(px - 2 * s, y - 19 * s, px + 11 * s, y - 6 * s); c.quadraticCurveTo(px + 2 * s, y - 12 * s, px - 10 * s, y - 7 * s); }, [px - 10 * s, y - 19 * s, 21 * s, 13 * s], S.hair);
      if (S.hat) { soft(oval(px, y - 12 * s, 18 * s, 4.6 * s, -.08), [px - 18 * s, y - 17 * s, 36 * s, 10 * s], deep(S.hat, .15)); soft((c) => { c.moveTo(px - 11 * s, y - 13 * s); c.quadraticCurveTo(px - 6 * s, y - 30 * s, px + 9 * s, y - 36 * s); c.quadraticCurveTo(px + 4 * s, y - 26 * s, px + 11 * s, y - 13 * s); c.closePath(); }, [px - 11 * s, y - 36 * s, 22 * s, 23 * s], S.hat); }
      fill(poly([[x - rx, y - ry], [x - rx * .3, y - ry], [x - rx, y + ry * .1]]), A('#ffffff', .12));
    });
  }
  H6.push({
    n: 21, name: 'Gallery of Moving Portraits', where: 'floor', shapes: [[2, 2], [3, 2], [4, 3], [6, 2], [7, 1]], extra: [126, 126, 120, 50],
    still: true, accent(h, t) { candle(h.x + 30, h.bot + 48 + Math.sin(t * 1.3 + 2) * 5, 16, t, 2, 3.6); },
    // a damask wall panel with a picture rail; the portraits hang from it on cords and only sway a little
    base(h) {
      const px0 = h.x0 - 116, px1 = h.x1 + 116, py0 = h.top - 104, py1 = h.bot + 30, pm = (px0 + px1) / 2, arch = 34;
      const wall = (c) => { c.moveTo(px0, py1 - 14); c.lineTo(px0, py0 + 10); c.quadraticCurveTo(px0, py0 - 6, px0 + 30, py0 - 8); c.quadraticCurveTo(pm, py0 - arch * 2.2, px1 - 30, py0 - 8); c.quadraticCurveTo(px1, py0 - 6, px1, py0 + 10); c.lineTo(px1, py1 - 14); c.quadraticCurveTo(pm, py1 + 16, px0, py1 - 14); c.closePath(); };
      // stands on two carved feet (a wall panel can't hang in the open air)
      const gy = h.bot + 50; shade(pm, gy, (px1 - px0) / 2 + 10, 13, .55);
      for (const [x, d] of [[px0 + 34, -1], [px1 - 34, 1]]) { soft((c) => { c.moveTo(x - 9, py1 - 20); c.lineTo(x + 9, py1 - 20); c.quadraticCurveTo(x + 7, gy - 16, x + d * 4 + 14, gy - 2); c.lineTo(x + d * 4 - 14, gy - 2); c.quadraticCurveTo(x - 7, gy - 16, x - 9, py1 - 20); c.closePath(); }, [x - 14, py1 - 20, 28, gy - py1 + 18], WOOD); gold(rr(x + d * 4 - 16, gy - 6, 32, 7, 3), [x - 16, gy - 6, 32, 7]); }
      soft(wall, [px0, py0, px1 - px0, py1 - py0], '#3a2450', { rim: .22 });
      clipped(wall, () => {
        fill(wall, rad(h.x, (py0 + py1) / 2, 20, (px1 - px0) * .7, [[0, A('#ffb870', .1)], [1, A('#0c0420', .45)]]));
        for (let y = py0 + 22, r = 0; y < py1; y += 30, r++) for (let x = px0 + 18 + (r % 2) * 18; x < px1; x += 36) fill(poly([[x, y - 7], [x + 5, y], [x, y + 7], [x - 5, y]]), A('#e8c374', .07));
      });
      stroke(wall, A('#d3a950', .8), 3); stroke(wall, A('#ffe9b4', .3), 1);
      gold(rr(px0 + 6, py0 + 4, px1 - px0 - 12, 5, 2), [px0, py0 + 4, px1 - px0, 5]);
      h.rail = py0 + 6;
    },
    life(h, t) {
      const m = h.x, cy = h.top + Ht(h) / 2;
      glow(m, cy, W(h) * .55 + 40, '#c88ca8', .14);
      const spots = [[-74, .1, 29, -.06], [W(h) + 76, .3, 25, .05], [W(h) * .2, -66, 27, .03], [W(h) * .74, -78, 23, -.04], [-66, .82, 21, .07], [W(h) + 66, .92, 28, -.03]];
      const hung = spots.map(([dx, v, r, tilt], i) => {
        if (h.rows < 2 && i >= 4) return null;
        const above = Math.abs(v) > 2;
        if (above && W(h) < 200 && i === 3) return null;
        return [h.x0 + dx, above ? h.top + v : h.top + Ht(h) * v, r, tilt, i];
      }).filter(Boolean);
      // every cord first, so a lower portrait's cord passes behind the one above it
      for (const [x, y, r] of hung) { const ft = y - r * 1.4; curve([x - r * .5, ft], [x - r * .2, (ft + h.rail) / 2], [x, h.rail], A('#d3a950', .8), 1.4); curve([x + r * .5, ft], [x + r * .2, (ft + h.rail) / 2], [x, h.rail], A('#d3a950', .8), 1.4); ell(x, h.rail, 3, 3, '#e8c374'); }
      hung.forEach(([x, y, r, tilt, i]) => {
        const c = g(), sw = Math.sin(t * .7 + i * 1.3) * .025;
        c.save(); c.translate(x, h.rail); c.rotate(sw * .5); c.translate(-x, -h.rail); c.translate(x, y); c.rotate(tilt * .5); c.translate(-x, -y); glow(x, y, r * 2.2, '#e8c080', .28); painting(x, y, r, r * 1.2, i, t, i % 3); c.restore();
        if (!h.still) { spark(x + r + 8, y - r, 2, '#ffe9a0', Math.max(0, Math.sin(t * 2 + i * 1.9))); }
      });
      if (!h.still) { for (const [x, y, ph] of [[m + 30, h.bot + 48, 2]]) candle(x, y + Math.sin(t * 1.3 + ph) * 5, 16, t, ph, 3.6); }
    },
  });

  // ============ 22 apothecary: a squat crooked hollow-oak dispensary, jars and drawers at all angles
  const JARS = [
    { w: 34, d(x, y, t) { glass(x, y, 14, '#7ce8c0', t, 0); } }, { w: 26, d(x, y, t) { glass(x, y, 11, '#f09ccc', t, 2); } }, { w: 34, d(x, y, t) { glass(x, y, 12, '#a88cf0', t, 1); } },
    { w: 40, d(x, y) { lathe(x, [[18, y - 20], [14, y - 5], [10, y]], '#9488b8'); ell(x, y - 20, 18, 5, '#3c2c58'); curve([x + 2, y - 20], [x + 12, y - 30], [x + 17, y - 40], '#c89478', 6.5); } },
    { w: 36, d(x, y) { sack(x, y, .95); for (const d of [-7, 2, 8]) ell(x + d, y - 35, 4.4, 4.4, '#8c4c9c'); } },
    { w: 34, d(x, y) { soft(blob([[x - 12, y - 20], [x, y - 28], [x + 12, y - 20], [x + 8, y - 5], [x + 7, y], [x - 7, y], [x - 8, y - 5]]), [x - 12, y - 28, 24, 28], '#dccfd0'); for (const d of [-5, 5]) ell(x + d, y - 13, 3.8, 4.2, '#38244c'); } },
    { w: 38, d(x, y, t) { lathe(x, [[11, y - 15], [8, y]], '#a86878'); for (let i = 0; i < 9; i++) leaf(x + Math.sin(i * 2.3) * 12, y - 20 - (i % 3) * 8, .8, Math.sin(i * 3) * 1.2, '#5cac94'); glow(x, y - 34, 16, '#ff9cd0', .6); ell(x + 2, y - 36, 5, 5, '#f09cc8'); } },
    { w: 36, d(x, y) { bookStack(x, y, 3, 34); } },
  ];
  H6.push({
    n: 22, name: "Apothecary Tortoise", where: 'floor', shapes: [[2, 2], [4, 2], [7, 3], [8, 1]], extra: [132, 112, 122, 58],
    base(h) {
      const x0 = h.x0 - 34, x1 = h.x1 + 34, m = h.x, gy = h.bot + 48, brim = h.bot + 10, top = h.top - 46;
      shade(m, gy, (x1 - x0) / 2 + 90, 18, .6);
      const SKIN = '#6c9c90';
      for (const [x, s_] of [[x0 + 6, .85], [x1 - 40, .85]]) soft(blob([[x - 18, brim - 6], [x + 20, brim - 6], [x + 24, gy - 8], [x - 22, gy - 8]]), [x - 22, brim - 6, 46, 40], deep(SKIN, .3));
      const shell = (c) => { c.moveTo(x0 - 20, brim); c.bezierCurveTo(x0 - 26, h.top - 6, x0 + (x1 - x0) * .16, top - 34, m - 24, top - 22); c.bezierCurveTo(m + (x1 - x0) * .3, top - 30, x1 + 22, h.top + 4, x1 + 18, brim - 4); c.bezierCurveTo(x1 - 40, brim + 22, x0 + 50, brim + 26, x0 - 20, brim); };
      soft(shell, [x0 - 26, top - 34, x1 - x0 + 48, brim - top + 56], '#7c4c6c', { rim: .4 });
      clipped(shell, () => {
        // scutes of every size, grown rather than laid out
        for (let y = top - 20, r = 0; y < brim + 20; y += R(34, 52), r++) for (let x = x0 - 30 + R(0, 40); x < x1 + 30; x += R(46, 86)) { const rx = R(34, 52), ry = R(25, 36), n = 5 + Math.floor(R(3)), off = R(TAU), pts = []; for (let i = 0; i < n; i++) { const a = off + i / n * TAU; pts.push([x + Math.cos(a) * rx * R(.8, 1.15), y + Math.sin(a) * ry * R(.8, 1.15)]); } soft(blob(pts), [x - rx, y - ry, rx * 2, ry * 2], mix(['#8c5474', '#704078', '#946468'][Math.floor(R(3))], '#2c1844', R(.1, .4)), { rim: .22, cool: .16 }); if (R() < .35) ell(x, y, 3, 3, A('#e8c374', .75)); }
        fill(shell, rad(m - (x1 - x0) * .2, top, 10, (x1 - x0) * .8, [[0, A('#ffd0a0', .2)], [.5, A('#000000', 0)], [1, A('#12062c', .5)]]));
      });
      bez([x0 - 20, brim], [x0 + 50, brim + 26], [x1 - 40, brim + 22], [x1 + 18, brim - 4], '#d3a950', 7);
      for (const x of [x0 + 34, m + (x1 - x0) * .16, x1 - 6]) { soft(blob([[x - 17, brim + 12], [x + 17, brim + 12], [x + 22, gy], [x - 22, gy]]), [x - 22, brim + 12, 44, gy - brim - 12], SKIN); for (let i = -1; i <= 1; i++) ell(x + i * 10, gy - 2, 4.6, 3.4, '#e8d8c0'); }
      // saddle blanket on the crown, strapped down the flanks (outside the icon cells)
      const sw = (x1 - x0) * .36, sy = (x) => { const u = (x - m) / ((x1 - x0) / 2 + 20); return top + 6 + u * u * (h.top - top + 22); };
      const cloth = (c) => { c.moveTo(m - sw, sy(m - sw) - 4); for (let x = m - sw; x <= m + sw; x += 12) c.lineTo(x, sy(x) - 6); for (let x = m + sw; x >= m - sw; x -= 12) c.lineTo(x, sy(x) + 30 + Math.sin(x * .3) * 2); c.closePath(); };
      soft(cloth, [m - sw, top - 4, sw * 2, 56], '#9c3c62', { rim: .35 });
      for (let x = m - sw + 6; x < m + sw - 4; x += 9) curve([x, sy(x) + 29], [x + 1, sy(x) + 33], [x, sy(x) + 37], '#d3a950', 1.6);
      curve([m - sw + 4, sy(m - sw) + 6], [m, sy(m) + 4], [m + sw - 4, sy(m + sw) + 6], A('#e8c374', .7), 2);
      for (const [sx, d] of [[x0 + 8, -1], [x1 - 8, 1]]) {
        const ty_ = sy(m + d * sw * .92) + 2;
        bez([m + d * sw * .92, ty_], [sx - d * 4, ty_ + 6], [sx + d * 6, (ty_ + brim) / 2], [sx + d * 4, brim + 4], '#5c3a30', 9);
        bez([m + d * sw * .92, ty_ - 2], [sx - d * 4, ty_ + 4], [sx + d * 6, (ty_ + brim) / 2 - 2], [sx + d * 4, brim + 2], A('#d8a888', .45), 2);
        const by_ = (ty_ + brim) / 2 + 6; gold(rr(sx + d * 5 - 8, by_ - 7, 16, 14, 3), [sx + d * 5 - 8, by_ - 7, 16, 14]); fill(rr(sx + d * 5 - 4, by_ - 3, 8, 6, 2), '#5c3a30');
      }
      // wares riding the blanket, following the shell's curve (they never move, so they live in the cached layer)
      S5.srand(220 + h.cols + h.rows);
      h.wares = spread(shuffled(JARS), x0 + 24, x1 - 24).map((it) => { const y = sy(it.x) - 2; glow(it.x, y, 18, '#c8a0ff', .3); it.d(it.x, y, 0); return [it.x, y]; });
      h.shellTop = top; h.brim = brim; h.gy = gy;
    },
    life(h, t) {
      const x0 = h.x0 - 34, x1 = h.x1 + 34, m = h.x, brim = h.brim, top = h.shellTop;
      const SKIN = '#6c9c90', br = Math.sin(t * .9) * 2.4, c = g(), S = 1.45;
      // a big, slow old head on a wrinkled neck, spectacles and all
      const hx = x0 - 76, hy = brim - 30 + br;
      bez([x0 - 4, brim - 6], [x0 - 34, brim + 6], [hx + 22, hy + 22], [hx + 14, hy + 8], deep(SKIN, .12), 34);
      for (let i = 0; i < 3; i++) curve([x0 - 18 - i * 12, brim - 12 - i * 3], [x0 - 22 - i * 12, brim - 2 - i * 3], [x0 - 18 - i * 12, brim + 8 - i * 3], A('#183830', .35), 1.6);
      c.save(); c.translate(hx, hy); c.scale(S, S); c.rotate(Math.sin(t * .35) * .06);
      soft(blob([[-30, -4], [-22, -20], [-2, -25], [16, -18], [22, 0], [10, 17], [-12, 18], [-28, 10]]), [-30, -25, 52, 43], SKIN, { rim: .35 });
      fill(blob([[-31, 2], [-24, -2], [-20, 6], [-28, 9]]), deep(SKIN, .25));
      for (let i = 0; i < 5; i++) ell(-8 + Math.sin(i * 2.1) * 12, -12 + Math.cos(i * 1.7) * 6, 2.6, 2, A('#3c6c60', .45));
      const ph = t % 7, blink = ph < .32 ? Math.sin(ph / .32 * Math.PI) : 0;
      for (const d of [-14, 3]) {
        ell(d, -8, 5, 5.4, '#fff2c8');
        if (blink < .5) { ell(d - 1, -7.4, 2.6, 3.1, '#1c1830'); ell(d - 2, -9, 1, 1, '#fff'); }
        fill(oval(d, -8 - 5.4 * (1 - blink), 5.6, 5.6 * blink + .1), deep(SKIN, .08));
        stroke(oval(d, -8, 8.4, 8.4), '#d3a950', 1.6);
      }
      curve([-6, -9], [-5.5, -12], [-5, -9], '#d3a950', 1.4); curve([-27, 8], [-16, 12], [-3, 8], '#183830', 1.6);
      c.restore();
      lantern(x1 + 40, h.top - 4, 22, t, 1); bez([x1 + 4, h.top + 26], [x1 + 22, h.top - 12], [x1 + 32, h.top - 12], [x1 + 40, h.top - 4], '#7c4a5c', 5);
      for (let i = 0; i < 8; i++) { const u = (t * .15 + i / 8) % 1; spark(x0 + ((i * .618) % 1) * (x1 - x0), top - 20 - u * 46, 1.7, '#d8ffb8', Math.sin(u * Math.PI) * .8); }
    },
  });

  // ============ 23 stained glass: a rose window and drifting petals of glass, hovering only
  const PANE = ['#d8486c', '#3c8cd0', '#f0ac40', '#38ac80', '#9c60d0', '#e87c48', '#38b8c0'];
  H6.push({
    n: 23, name: 'Stained-Glass Moth', where: 'float', shapes: [[1, 2], [2, 2], [3, 3], [5, 2], [6, 1], [4, 4], [5, 5]], extra: [138, 138, 110, 110],
    still: true, accent(h, t) { const m = h.x, cy = h.top + Ht(h) / 2, hw = W(h) / 2, hh = Ht(h) / 2, u = (t * .09) % 1; glow(m + (u * 2 - 1) * (hw + 120), cy - hh + u * (hh * 2), 90, '#fff0d8', Math.sin(u * Math.PI) * .22); },
    base() {},
    life(h, t) {
      const m = h.x, cy = h.top + Ht(h) / 2, hw = W(h) / 2, hh = Ht(h) / 2, beat = Math.sin(t * 1.4) * .5 + .5, c = g();
      glow(m, cy, hw + 150, '#e8a0c0', .24);
      const wing = (d) => (q) => {
        const X = (v) => m + d * v;
        q.moveTo(m + d * 4, cy - hh + 4);
        q.bezierCurveTo(X(hw * .6), cy - hh - 74, X(hw + 70), cy - hh - 102, X(hw + 122), cy - hh - 50);
        q.bezierCurveTo(X(hw + 142), cy - hh - 18, X(hw + 96), cy - 12, X(hw + 66), cy + 4);
        q.bezierCurveTo(X(hw + 118), cy + 22, X(hw + 100), cy + hh + 66, X(hw + 46), cy + hh + 72);
        q.quadraticCurveTo(X(hw + 36), cy + hh + 104, X(hw + 18), cy + hh + 70);
        q.bezierCurveTo(X(hw * .5), cy + hh + 74, X(26), cy + hh + 18, m + d * 4, cy + hh - 4);
        q.closePath();
      };
      // the leaded glass never changes: painted once, then only squeezed a little as the wings beat
      const x0 = m - hw - 170, y0 = cy - hh - 130, ww = hw * 2 + 340, wh = hh * 2 + 260;
      c.save(); c.translate(m, 0); c.scale(1 - beat * .07, 1); c.translate(-m, 0);
      K.bake('moth' + h.cols + 'x' + h.rows + ':' + Math.round(hw) + ',' + Math.round(hh), x0, y0, ww, wh, () => {
        for (const d of [-1, 1]) {
          stroke(wing(d), '#c99a4c', 6);
          clipped(wing(d), () => {
            S5.srand(2300 + h.cols * 7 + h.rows);
            const cols = Math.ceil((hw + 150) / 38) + 1, rows = Math.ceil((hh * 2 + 220) / 40) + 1, P = [];
            for (let j = 0; j <= rows; j++) { P.push([]); for (let i = 0; i <= cols; i++) P[j].push([m + d * (i * 38 + R(-16, 16)), cy - hh - 120 + j * 40 + R(-17, 17)]); }
            for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
              const q = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]], split = R() < .4;
              for (const pts of split ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [q]) {
                const col = PANE[Math.floor(R(7))], far = Math.min(1, Math.hypot(i / cols, (j / rows - .5) * 1.4));
                fill(poly(pts), mix(mix(col, '#1c1048', .72 - far * .5), '#ffffff', R(.02, .12))); stroke(poly(pts), '#2c1c50', 2.2); stroke(poly(pts), A('#e8c374', .45), .7);
              }
            }
            for (const [ex, ey, r] of [[hw + 84, -hh - 48, 24], [hw + 58, hh + 40, 17]]) { const x = m + d * ex, y = cy + ey; for (const [k, col] of [[1, '#f0ac40'], [.72, '#3c2468'], [.45, '#38b8c0'], [.2, '#fff4e0']]) ell(x, y, r * k, r * k, col); glow(x, y, r * 2, '#f0ac40', .5); }
          });
          stroke(wing(d), A('#ffe9b4', .6), 1.4);
        }
      });
      c.restore();
      // a slow sheen sweeping across the glass instead of re-lighting every pane
      if (!h.still) { const u = (t * .09) % 1; glow(m + (u * 2 - 1) * (hw + 120), cy - hh + u * (hh * 2), 90, '#fff0d8', Math.sin(u * Math.PI) * .22); }
      P6.hush(h, '#140838', .56);
      // one body: head, long thorax down the seam between the icon columns, banded abdomen
      const odd = h.cols % 2 === 1, ba = odd ? .45 : .88, tw = odd ? 7 : 9;
      c.save(); c.globalAlpha = ba;
      soft(blob([[m - tw * 1.2, cy - hh - 14], [m + tw * 1.2, cy - hh - 14], [m + tw * 1.5, cy - hh + 26], [m + tw * .8, cy - hh * .2], [m + tw * .9, cy + hh + 14], [m, cy + hh + 20], [m - tw * .9, cy + hh + 14], [m - tw * .8, cy - hh * .2], [m - tw * 1.5, cy - hh + 26]]), [m - tw * 1.5, cy - hh - 14, tw * 3, hh * 2 + 34], '#7c5c98', { rim: .35 });
      for (let y = cy - hh + 8; y < cy + hh + 6; y += 26) curve([m - tw * .8, y], [m, y + 4], [m + tw * .8, y], A('#e8c374', .55), 1.4);
      c.restore();
      soft(blob([[m - 11, cy - hh - 40], [m + 11, cy - hh - 40], [m + 15, cy - hh - 18], [m + 7, cy - hh - 4], [m - 7, cy - hh - 4], [m - 15, cy - hh - 18]]), [m - 15, cy - hh - 40, 30, 36], '#8c6ca8');
      soft(blob([[m - 12, cy + hh + 10], [m + 12, cy + hh + 10], [m + 9, cy + hh + 44], [m, cy + hh + 72], [m - 9, cy + hh + 44]]), [m - 12, cy + hh + 10, 24, 62], '#7c5c98');
      for (let i = 0; i < 4; i++) curve([m - 10 + i, cy + hh + 20 + i * 11], [m, cy + hh + 25 + i * 11], [m + 10 - i, cy + hh + 20 + i * 11], '#e8c374', 2);
      for (const d of [-1, 1]) { ell(m + d * 7, cy - hh - 28, 5, 5.6, '#a8f0e0'); ell(m + d * 7 - 1, cy - hh - 30, 1.6, 1.6, '#fff'); const ex = m + d * (46 + Math.sin(t * 2 + d) * 5), ey = cy - hh - 90; bez([m + d * 5, cy - hh - 38], [m + d * 10, cy - hh - 72], [m + d * 28, cy - hh - 94], [ex, ey], '#d9ab55', 3); for (let i = 1; i < 6; i++) { const u2 = i / 6, px = m + d * 5 + (ex - m - d * 5) * u2, py = cy - hh - 38 - 54 * Math.sin(u2 * 1.5); curve([px, py], [px + d * 4, py - 6], [px + d * 9, py - 6], '#e8c374', 1.6); } }
      if (!h.still) { for (let i = 0; i < 6; i++) { const v = (t * .14 + i / 6) % 1; spark(m + Math.sin(i * 2.4) * (hw + 90), cy + hh + 40 + v * 56, 2, PANE[i % 7], Math.sin(v * Math.PI)); } }
    },
  });

  // ============ 24 glasshouse: a bulbous onion-domed conservatory bursting with strange plants
  H6.push({
    n: 24, name: 'Herbology Conservatory', where: 'floor', shapes: [[2, 2], [3, 2], [4, 3], [6, 2], [7, 1]], extra: [118, 118, 142, 52],
    base(h) {
      const m = h.x, gy = h.bot + 42, hw = W(h) / 2 + 52, top = h.top - 10, apex = top - 100;
      shade(m, gy, hw + 40, 17, .6);
      const onion = (k) => (c) => { c.moveTo(m - hw * k, gy - 12); c.bezierCurveTo(m - hw * k - 34, gy - 66, m - hw * k - 8, top + 4, m - hw * k * .6, top - 30); c.bezierCurveTo(m - hw * k * .28, top - 56, m - 8, top - 52, m, apex + (1 - k) * 60); c.bezierCurveTo(m + 8, top - 52, m + hw * k * .28, top - 56, m + hw * k * .6, top - 30); c.bezierCurveTo(m + hw * k + 8, top + 4, m + hw * k + 34, gy - 66, m + hw * k, gy - 12); c.closePath(); };
      fill(onion(1), lin(0, apex, 0, gy, [[0, A('#6cb8c8', .62)], [.45, '#235868'], [1, '#14343c']]));
      clipped(onion(1), () => { for (let i = 0; i < hw * 1.1; i++) { const x = m - hw - 20 + R(hw * 2 + 40), y = top - 40 + R(gy - top + 40); leaf(x, y, R(.9, 2), R(TAU), mix('#1c6460', '#34486c', R())); } for (let i = 0; i < 6; i++) glow(m - hw + R(hw * 2), top + R(gy - top), R(26, 56), ['#8cffd0', '#c89cff', '#8cd8ff'][i % 3], .2); });
      // curving ribs of verdigris and gold
      for (const k of [1, .66, .3]) { stroke(onion(k), '#3c7c74', 5); stroke(onion(k), A('#d8fff0', .4), 1.4); }
      curve([m - hw - 14, top + 20], [m, top - 8], [m + hw + 14, top + 20], '#3c7c74', 5);
      lathe(m, [[2, apex - 32], [4, apex - 18], [11, apex - 6], [7, apex + 4]], GOLD); gold(oval(m, apex - 34, 5, 5), [m - 5, apex - 39, 10, 10]);
      soft(blob([[m - hw - 26, gy + 4], [m - hw - 6, gy - 20], [m, gy - 12], [m + hw + 6, gy - 20], [m + hw + 26, gy + 4], [m, gy + 14]]), [m - hw - 26, gy - 20, hw * 2 + 52, 34], '#7c6490');
      for (let x = m - hw - 8; x < m + hw; x += R(18, 34)) ell(x, gy - 4 + R(-5, 5), R(6, 12), R(4, 7), A('#4c3c6c', .6));
      h.hw = hw; h.gy = gy;
    },
    life(h, t) {
      const m = h.x, gy = h.gy, hw = h.hw;
      // vines creeping up both flanks
      for (const [d, len] of [[-1, 130], [1, 96]]) { const x = m + d * (hw + 6); bez([x, gy - 12], [x + d * 22, gy - len * .4], [x - d * 14, gy - len * .7], [x + d * 6 + Math.sin(t + d) * 3, gy - len], '#4c9c78', 4); for (let i = 1; i < 8; i++) leaf(x + d * Math.sin(i * 1.2) * 11, gy - 12 - i * len / 8.4, .85, i % 2 ? -.5 : 3.7, '#6cc098'); }
      // the snapper: a plump spotted flytrap
      const px = m - hw - 46, sway = Math.sin(t * 1.6) * 7, hx = px + sway, hy = gy - 78, open = .2 + .4 * Math.abs(Math.sin(t * 2));
      lathe(px, [[22, gy - 28], [16, gy - 4], [12, gy]], '#a86878'); soft(oval(px, gy - 28, 23, 7), [px - 23, gy - 35, 46, 14], '#c88490');
      bez([px, gy - 30], [px - 22, gy - 48], [px + 10, gy - 62], [hx - 6, hy + 4], '#4c9c70', 8);
      for (const d of [-1, 1]) { const c = g(); c.save(); c.translate(hx - 8, hy); c.rotate(d * open); const jaw = (p) => { p.moveTo(0, 0); p.bezierCurveTo(2, d * 28, 34, d * 22, 40, d * 4); p.quadraticCurveTo(20, d * 6, 0, 0); }; soft(jaw, [0, d < 0 ? -24 : 0, 40, 24], '#d85888', { rim: .4 }); for (let i = 0; i < 5; i++) fill(blob([[8 + i * 6.4, d * 4], [11 + i * 6.4, d * -5], [14 + i * 6.4, d * 4]]), '#fff0e0'); for (let i = 0; i < 4; i++) ell(9 + i * 8, d * 14, 2.4, 2.2, '#ffd0dc'); c.restore(); }
      for (let i = 0; i < 4; i++) leaf(px - 14 + i * 10, gy - 36 - (i % 2) * 8, 1.4, -1.8 + i * .7, '#4cac80');
      // a bell-flower lamp plant and glowing caps on the other side
      const bx = m + hw + 48; bez([bx, gy], [bx + 14, gy - 40], [bx - 8, gy - 74], [bx - 26 + Math.sin(t * 1.3) * 4, gy - 76], '#4c9c78', 4.4);
      for (const [dx, dy, s] of [[-26, -74, 1], [-6, -60, .75], [4, -36, .6]]) { const x = bx + dx + Math.sin(t * 1.3 + dy) * 3, y = gy + dy; soft((c) => { c.moveTo(x - 12 * s, y + 16 * s); c.bezierCurveTo(x - 13 * s, y - 2 * s, x - 6 * s, y - 4 * s, x, y - 4 * s); c.bezierCurveTo(x + 6 * s, y - 4 * s, x + 13 * s, y - 2 * s, x + 12 * s, y + 16 * s); c.quadraticCurveTo(x, y + 9 * s, x - 12 * s, y + 16 * s); }, [x - 13 * s, y - 4 * s, 26 * s, 20 * s], '#a884e0'); glow(x, y + 16 * s, 22 * s, '#ffe078', .75); ell(x, y + 15 * s, 4 * s, 4 * s, '#ffe9a0'); }
      for (const [dx, s] of [[18, 1], [32, .65]]) { lathe(bx + dx, [[3 * s, gy - 18 * s], [5 * s, gy]], '#e0d8ec'); soft((c) => { c.moveTo(bx + dx - 13 * s, gy - 17 * s); c.bezierCurveTo(bx + dx - 11 * s, gy - 34 * s, bx + dx + 11 * s, gy - 34 * s, bx + dx + 13 * s, gy - 17 * s); c.quadraticCurveTo(bx + dx, gy - 13 * s, bx + dx - 13 * s, gy - 17 * s); }, [bx + dx - 13 * s, gy - 32 * s, 26 * s, 19 * s], '#5cc0e0'); glow(bx + dx, gy - 20 * s, 22 * s, '#5ce0ff', .6); }
      butterfly(m + Math.sin(t * .6) * hw * .9, h.top - 68 + Math.sin(t * 1.7) * 14, 1, t, 0, '#ffb86c');
      for (let i = 0; i < 12; i++) { const x = m - hw + ((i * .618) % 1) * hw * 2, y = h.top - 40 + (i % 3) * 12 + Math.cos(t * .8 + i * 2) * 6; spark(x + Math.sin(t * .6 + i) * 6, y, 1.4, '#d8ff9c', .35 + .5 * Math.sin(t * 2.4 + i * 1.9)); }
    },
  });
})();

// Batch D: 25 vault, 26 grimoire, 27 cauldron, 29 constellation, 30 garden isle, 31 rune gate.
(function () {
  const { K, g, STONE, STONEL, PAPER, GOLD, BOOKS, W, Ht, block, gem, book, openBook, leaf, quill, rune, levitate, lantern, butterfly, frog, cat } = P6;
  const { TAU, R, mix, A, warm, deep, lin, rad, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, wood, gold, lathe, flame, candle } = K;

  // ============ 25 vault: a sleeping stone guardian's face-door, coiled by a lock-serpent
  H6.push({
    n: 25, name: "Warden's Vault", where: 'floor', shapes: [[2, 2], [3, 2], [3, 3], [5, 4]], extra: [120, 120, 148, 54],
    still: true, accent(h, t) { const m = h.x, by = h.top_ - 14, pu = .5 + .5 * Math.sin(t * .9); for (const d of [-1, 1]) glow(m + d * 40, by + 8, 30, '#6cffd0', .12 + pu * .2); for (let i = 0; i < 4; i++) { const u = (t * .12 + i / 4) % 1; spark(m - h.rx + ((i * .618) % 1) * h.rx * 2, h.gy - u * (h.gy - h.top_), 1.8, '#a8ffe0', Math.sin(u * Math.PI) * .8); } },
    base(h) {
      const m = h.x, gy = h.bot + 44, rx = W(h) / 2 + 62, top = h.top - 24;
      shade(m, gy, rx + 56, 18, .62);
      // boulder body: lumpy, wider on one side
      const rock = blob([[m - rx - 26, gy], [m - rx - 18, gy - Ht(h) * .5], [m - rx * .82, top + 6], [m - rx * .34, top - 44], [m + rx * .26, top - 58], [m + rx * .8, top - 8], [m + rx + 8, gy - Ht(h) * .6], [m + rx + 34, gy - 34], [m + rx + 20, gy + 4], [m, gy + 10]]);
      soft(rock, [m - rx - 28, top - 60, rx * 2 + 64, gy - top + 72], '#75649a', { rim: .34 });
      clipped(rock, () => {
        for (let i = 0; i < 46; i++) { const x = m - rx - 20 + R(rx * 2 + 50), y = top - 50 + R(gy - top + 50); curve([x, y], [x + R(-16, 16), y + R(4, 18)], [x + R(-26, 26), y + R(14, 32)], A('#2c1c50', .4), R(1, 2.6)); }
        for (let i = 0; i < 26; i++) ell(m - rx + R(rx * 2), top - 44 + R(36), R(8, 20), R(4, 8), A(['#5ca088', '#7cbc94', '#4c8480'][i % 3], .7));
        fill(oval(m, (top + gy) / 2 + 10, rx - 10, (gy - top) / 2 - 4), rad(m, (top + gy) / 2, 10, rx, [[0, A('#180c34', .9)], [.7, A('#241448', .8)], [1, A('#241448', 0)]]));
      });
      for (const [x, s] of [[m - rx - 26, 1]]) gem(x, gy + 2, 18 * s, 48 * s, '#8ce0d8', x < m ? -.3 : .35);
      h.rx = rx; h.gy = gy; h.top_ = top;
    },
    life(h, t) {
      const m = h.x, rx = h.rx, gy = h.gy, top = h.top_;
      const wake = Math.max(0, Math.sin(t * .45)), lid = Math.min(1, .6 + wake);
      // carved brow, nose-lock and eyes above the icons
      const by = top - 14;
      for (const d of [-1, 1]) {
        const ex = m + d * 40;
        soft(blob([[ex - 30, by - 4 + d * 4], [ex, by - 24], [ex + 30, by - 8 - d * 4], [ex + 22, by + 2], [ex - 22, by + 4]]), [ex - 30, by - 24, 60, 30], '#8c7cb0');
        fill(oval(ex, by + 8, 17, 11), '#150a2c');
        if (lid > .05) { ell(ex, by + 8, 13, 8.4 * lid, '#8cf4d0'); ell(ex + Math.sin(t * .8) * 4, by + 8, 3.4, 7.4 * lid, '#103830'); glow(ex, by + 8, 34, '#6cffd0', .55 * lid); }
        curve([ex - 18, by + 2], [ex, by - 8 + 14 * (1 - lid)], [ex + 18, by + 2], '#b4a4d4', 6);
      }
      // moustache of hanging roots
      soft(blob([[m - 13, by - 6], [m + 13, by - 6], [m + 17, by + 24], [m, by + 34], [m - 17, by + 24]]), [m - 17, by - 6, 34, 40], '#a090c0');
      for (const d of [-1, 1]) { bez([m + d * 8, by + 30], [m + d * 56, by + 10], [m + d * (rx * .8), by + 18], [m + d * (rx - 2), by + 66 + Math.sin(t + d) * 4], '#5c9c88', 9); for (let i = 1; i < 7; i++) leaf(m + d * (14 + i * (rx - 24) / 7), by + 22 + Math.pow(i / 6, 3) * 30 + Math.sin(i * 2.1) * 5, 1.15, d * .6 + i * .9, i % 2 ? '#7cc0a0' : '#5ca890'); }
      // lock medallion turning on the brow
      const lx = m, ly = top - 52;
      gold(oval(lx, ly, 27, 27), [lx - 27, ly - 27, 54, 54]); fill(oval(lx, ly, 20, 20), '#24124c');
      for (let i = 0; i < 8; i++) { const a = t * .4 + i * TAU / 8; rune(lx + Math.cos(a) * 36, ly + Math.sin(a) * 34, i * 3 + 1, 13, A('#a8ffe0', .45 + .5 * Math.max(0, Math.sin(t * 1.4 - i)))); }
      const c = g(); c.save(); c.translate(lx, ly); c.rotate(Math.sin(t * .45) * 1.6); ell(0, -4, 5.4, 5.4, '#e8c374'); fill(poly([[-3, -2], [3, -2], [4.4, 12], [-4.4, 12]]), '#e8c374'); c.restore(); glow(lx, ly, 34, '#8cffd8', .3 + .4 * wake);
      // gilded serpent coiling around the rim
      const pts = []; for (let i = 0; i <= 46; i++) { const u = i / 46, a = Math.PI * (.92 - u * 1.84) + Math.PI / 2, wob = Math.sin(u * 15 - t * 1.8) * 7; pts.push([m + Math.cos(a) * (rx + 18 + wob), (top + gy) / 2 - 2 + Math.sin(a) * ((gy - top) / 2 + 6 + wob)]); }
      const side = pts.filter(([, y]) => y > top + 72);
      const seg = (width, col, dy) => { for (let i = 1; i < side.length; i++) { const [ax, ay] = side[i - 1], [bx, by_] = side[i]; if (Math.hypot(bx - ax, by_ - ay) > 90) continue; const w = width * (.25 + .75 * i / side.length); curve([ax, ay + dy], [(ax + bx) / 2, (ay + by_) / 2 + dy], [bx, by_ + dy], col, w); } };
      seg(24, '#8c6034', 1); seg(19, '#d9ab55', 0); seg(7, A('#ffe9b0', .85), -4);
      for (let i = 3; i < side.length - 1; i += 2) { const [x, y] = side[i], r = 1.5 + 4 * i / side.length; ell(x, y + 2, r, r * .7, '#7c3c84'); }
      const [hx, hy] = side[side.length - 1], bite = Math.abs(Math.sin(t * 1.2)) * .25;
      for (const d of [-1, 1]) { const c2 = g(); c2.save(); c2.translate(hx, hy); c2.rotate(-1.9 + d * bite); soft(blob([[-4, 0], [4, d * 12], [24, d * 6], [30, 0], [10, -d * 2]]), [-4, -12, 34, 24], '#d9ab55', { rim: .4 }); if (d < 0) { ell(10, -6, 3.4, 3.8, '#fff4d0'); ell(10.6, -6, 1.2, 3, '#2c0c40'); } c2.restore(); }
      if (!h.still) { for (let i = 0; i < 9; i++) { const u = (t * .12 + i / 9) % 1; spark(m - rx + ((i * .618) % 1) * rx * 2, gy - u * (gy - top), 1.8, '#a8ffe0', Math.sin(u * Math.PI) * .8); } }
    },
  });

  // ============ 26 grimoire: a giant open tome, pages arched and fluttering, loose leaves spiralling off
  H6.push({
    n: 26, name: "Archmage's Grimoire", where: 'float', shapes: [[2, 1], [2, 2], [4, 2], [4, 3], [6, 3], [4, 4], [5, 5]], extra: [108, 108, 124, 106],
    still: true, accent(h, t) { const m = h.x, x0 = h.x0 - 46, x1 = h.x1 + 46, top = h.top - 18; for (let i = 0; i < 3; i++) { const u = (t * .17 + i / 3) % 1; rune(m + Math.sin(u * 7 + i * 2) * (24 + u * (x1 - x0) * .4), top - u * 90, i * 5, 14 + i * 3, A(i % 2 ? '#ffe9a0' : '#e0c8ff', Math.sin(u * Math.PI) * .9)); } },
    base() {},
    life(h, t) {
      const m = h.x, x0 = h.x0 - 46, x1 = h.x1 + 46, top = h.top - 18, y1 = h.bot + 16, br = Math.sin(t * 1.1) * 3;
      glow(m, (top + y1) / 2, (x1 - x0) * .75, '#c89cff', .26);
      // leather cover seen from slightly above, corners curled
      const cover = (c) => { c.moveTo(m, top + 4); c.bezierCurveTo(m - 40, top - 34, x0 + 20, top - 40, x0 - 26, top - 6); c.bezierCurveTo(x0 - 8, top + (y1 - top) * .4, x0 - 40, y1 - 20, x0 - 34, y1 + 28); c.bezierCurveTo(x0 + 30, y1 + 8, m - 50, y1 + 22, m, y1 + 46); c.bezierCurveTo(m + 50, y1 + 22, x1 - 30, y1 + 8, x1 + 34, y1 + 28); c.bezierCurveTo(x1 + 40, y1 - 20, x1 + 8, top + (y1 - top) * .4, x1 + 26, top - 6); c.bezierCurveTo(x1 - 20, top - 40, m + 40, top - 34, m, top + 4); };
      soft(cover, [x0 - 40, top - 40, x1 - x0 + 80, y1 - top + 90], '#74306c', { rim: .4 });
      stroke(cover, A('#e8c374', .8), 3);
      for (const [x, y] of [[x0 - 22, top - 2], [x1 + 22, top - 2], [x0 - 28, y1 + 22], [x1 + 28, y1 + 22]]) { gold(oval(x, y, 10, 10), [x - 10, y - 10, 20, 20]); gem(x, y + 6, 8, 13, '#8ce0f0'); }
      for (const d of [-1, 1]) {
        const ex = d < 0 ? x0 : x1;
        const page = (off) => (c) => { c.moveTo(m, top + 16 + off); c.bezierCurveTo(m + d * 44, top - 22 + off, ex - d * 30, top - 26 + off, ex + d * 4, top + off); c.bezierCurveTo(ex - d * 8, top + (y1 - top) * .45, ex + d * 14, y1 - 30, ex + d * 8, y1 + 6 + off); c.bezierCurveTo(ex - d * 40, y1 - 8 + off, m + d * 50, y1 + 2 + off, m, y1 + 28 + off); c.closePath(); };
        for (let i = 3; i >= 1; i--) soft(page(i * 4), [Math.min(m, ex) - 14, top - 26, Math.abs(ex - m) + 28, y1 - top + 66], mix('#d8bc9c', '#8c6c8c', i * .18), { rim: .12 });
        soft(page(0), [Math.min(m, ex) - 14, top - 26, Math.abs(ex - m) + 28, y1 - top + 54], '#e4cdb4', { rim: .16, cool: .26 });
        clipped(page(0), () => {
          fill(page(0), lin(m, 0, m + d * 70, 0, [[0, A('#3c1c58', .55)], [1, A('#3c1c58', 0)]]));
          S5.srand(260 + d + h.cols);
          for (let y = top + 2; y < y1; y += 11) { let x = Math.min(m, ex) + R(8, 20); const end = Math.max(m, ex) - R(8, 36); while (x < end) { const w = R(7, 20); curve([x, y + R(-2, 2)], [x + w / 2, y - R(1, 5)], [x + w, y + R(-2, 2)], A('#6c3c78', .38), 1.5); x += w + R(4, 8); } }
          // an illuminated circle and a diagram in the margins
          const cx = m + d * Math.abs(ex - m) * .55, cy = d < 0 ? top + 14 : y1 - 14;
          stroke(oval(cx, cy, 24, 22), A('#8c3c9c', .6), 2); stroke(poly([[cx, cy - 22], [cx + 19, cy + 11], [cx - 19, cy + 11]]), A('#8c3c9c', .6), 1.6); ell(cx, cy, 6, 6, A('#d9a040', .8));
        });
      }
      P6.hush(h, '#3c1650', .36);
      curve([m, top + 14], [m - 4, (top + y1) / 2], [m, y1 + 28], A('#3c1c50', .6), 3);
      // ribbon, quill and the magic rising out of the gutter
      bez([m + 3, y1 + 28], [m + 14, y1 + 52], [m - 8 + Math.sin(t * 1.4) * 6, y1 + 70], [m + 8 + Math.sin(t * 1.4) * 9, y1 + 96], '#d84878', 10);
      quill(x1 + 56, top + 66 + br * 2, .5 + Math.sin(t * 5) * .08, 1.15);
      if (!h.still) { for (let i = 0; i < 9; i++) { const u = (t * .17 + i / 9) % 1, x = m + Math.sin(u * 7 + i * 2) * (24 + u * (x1 - x0) * .4), y = top - u * 90; rune(x, y, i * 5, 13 + (i % 3) * 3, A(i % 2 ? '#ffe9a0' : '#e0c0ff', Math.sin(u * Math.PI))); glow(x, y, 12, '#c89cff', Math.sin(u * Math.PI) * .5); } }
      if (!h.still) { for (let i = 0; i < 1; i++) { const an = t * .35 + i * 1.6, x = m + Math.cos(an) * ((x1 - x0) / 2 + 66), y = (top + y1) / 2 + Math.sin(an) * (Ht(h) / 2 + 40), c = g(); c.save(); c.translate(x, y); c.rotate(Math.sin(an * 2) * .6); soft(blob([[-12, -8], [0, -11], [13, -7], [10, 9], [-2, 6], [-13, 10]]), [-13, -11, 26, 21], '#ecd8c4'); for (let k = -4; k < 6; k += 4) curve([-8, k], [0, k - 2], [8, k], A('#6c3c78', .5), 1.2); c.restore(); } }
      levitate(m, y1 + 50, (x1 - x0) * .7, t, '#c89cff');
    },
  });

  // ============ 27 great cauldron: the round pot you liked, painted soft, with fire, brew, ladle and helpers
  H6.push({
    n: 27, name: "Brewmaster's Great Cauldron", where: 'floor', shapes: [[2, 2], [3, 2], [4, 2], [4, 3]], extra: [112, 112, 122, 82],
    base(h) {
      const m = h.x, rx = W(h) / 2 + 34, top = h.top - 16, belly = h.bot + 42, gy = h.bot + 70;
      shade(m, gy, rx + 60, 19, .66);
      for (const d of [-1, 1]) { bez([m + d * (rx - 26), belly - 34], [m + d * (rx + 18), belly - 12], [m + d * (rx - 6), gy - 10], [m + d * (rx + 2), gy], '#403462', 15); ell(m + d * (rx + 2), gy, 14, 5, '#5c4c84'); }
      for (let i = 0; i < 9; i++) { const x = m - rx * .7 + i * rx * .175 + R(-8, 8), c = g(); c.save(); c.translate(x, gy - 4); c.rotate(R(-.35, .35)); soft(rr(-22, -6, 44, 12, 6), [-22, -6, 44, 12], '#8c5058'); ell(21, 0, 5, 5.6, '#e0a070'); c.restore(); }
      const pot = (c) => { c.moveTo(m - rx + 4, top); c.bezierCurveTo(m - rx - 44, top + (belly - top) * .45, m - rx - 6, belly + 2, m, belly + 6); c.bezierCurveTo(m + rx + 6, belly + 2, m + rx + 44, top + (belly - top) * .45, m + rx - 4, top); c.closePath(); };
      soft(pot, [m - rx - 30, top, rx * 2 + 60, belly - top + 8], '#4c3c78', { rim: .42 });
      clipped(pot, () => { fill(pot, rad(m - rx * .5, top + 30, 6, rx * 1.5, [[0, A('#c8b0ff', .34)], [.45, A('#c8b0ff', 0)], [1, A('#10062c', .55)]])); glow(m, belly + 10, rx, '#ff9c48', .6); for (let i = 0; i < 40; i++) ell(m - rx + R(rx * 2), top + R(belly - top), R(1.2, 3.4), R(1, 2.6), A(R() < .5 ? '#a890d8' : '#1c1040', .45)); });
      bez([m - rx - 8, top + 36], [m - rx - 20, top + (belly - top) * .55], [m - rx + 6, belly - 22], [m - rx + 38, belly - 6], A('#d8c8ff', .5), 5);
      h.rx = rx; h.top_ = top; h.gy = gy; h.belly = belly;
    },
    life(h, t) {
      const m = h.x, rx = h.rx, top = h.top_, gy = h.gy;
      for (const d of [-1, 1]) { stroke(oval(m + d * (rx + 20), top + 36 + Math.sin(t * 1.5 + d) * 2, 14, 19), '#8c78b0', 6.5); ell(m + d * (rx + 12), top + 22, 6, 6, '#a894cc'); }
      for (let i = 0; i < 7; i++) flame(m + (i - 3) * rx * .24, gy - 8, 7 + (i % 3) * 2.4, 22 + (i % 3) * 12, t + i * 1.7);
      glow(m, gy - 14, rx * .9, '#ff9c48', .45);
      // rolled iron lip and the brew
      soft(oval(m, top, rx + 12, 19), [m - rx - 12, top - 19, rx * 2 + 24, 38], '#7c68a8', { rim: .45 });
      fill(oval(m, top - 2, rx - 2, 13), rad(m - rx * .3, top - 4, 4, rx, [[0, '#e8ffd0'], [.4, '#78e8a0'], [1, '#1c7c74']]));
      for (let i = 0; i < 3; i++) { const a = t * 1.1 + i * 2.1; curve([m + Math.cos(a) * rx * .6, top - 2 + Math.sin(a) * 8], [m + Math.cos(a + .6) * rx * .72, top - 2 + Math.sin(a + .6) * 10], [m + Math.cos(a + 1.2) * rx * .55, top - 2 + Math.sin(a + 1.2) * 8], A('#f0ffd8', .55), 2.4); }
      glow(m, top - 30, rx * 1.1, '#7cffb0', .34);
      // bubbles of uneven size
      for (let i = 0; i < 13; i++) { const u = (t * (.3 + (i % 4) * .06) + i * .173) % 1, x = m + Math.sin(i * 3.7) * rx * .8 + Math.sin(u * 6 + i) * 7, y = top - 6 - u * (54 + (i % 3) * 18), r = (3 + (i * 5) % 9) * (1 - u * .35); fill(oval(x, y, r, r), rad(x - r * .3, y - r * .3, r * .1, r, [[0, A('#ffffff', .85 * (1 - u))], [.5, A('#9cffc0', .35 * (1 - u))], [1, A('#58e098', .7 * (1 - u))]])); }
      // glossy drips over the lip
      for (const [k, len] of [[-.78, 30], [-.2, 15], [.45, 38], [.86, 20]]) { const x = m + k * rx, y = top + 15 * Math.sqrt(1 - k * k * .8), l = len + Math.sin(t * 1.3 + k * 9) * 4; soft(blob([[x - 8, y - 6], [x + 8, y - 6], [x + 3, y + l * .55], [x + 5, y + l], [x, y + l + 6], [x - 5, y + l], [x - 3, y + l * .55]]), [x - 8, y - 6, 16, l + 12], '#6cdc98', { rim: .5 }); }
      // self-stirring ladle
      const a = t * .55, lx = m + Math.cos(a) * rx * .46, ly = top - 3 + Math.sin(a) * 7;
      for (let i = 0; i < 2; i++) { const u = (t * .7 + i * .5) % 1; stroke(oval(lx, ly + 2, 8 + u * 26, 2.5 + u * 7), A('#d8ffe8', .45 * (1 - u)), 1.4); }
      bez([lx, ly], [lx + 4, ly - 30], [lx + 18 + Math.cos(a) * 10, ly - 58], [lx + 30 + Math.cos(a) * 14, ly - 80], '#a87058', 8); bez([lx - 2, ly - 4], [lx + 2, ly - 30], [lx + 15 + Math.cos(a) * 10, ly - 58], [lx + 27 + Math.cos(a) * 14, ly - 79], A('#ffd8b0', .45), 2.4); ell(lx + 31 + Math.cos(a) * 14, ly - 83, 6, 6, GOLD);
      // ingredients hovering, about to drop in
      for (let i = 0; i < 3; i++) { const x = m - rx * .55 + i * rx * .52, y = top - 78 - (i === 1 ? 22 : 0) + Math.sin(t * 1.4 + i * 2) * 8; glow(x, y, 20, ['#ff9cc8', '#8cf0ff', '#ffe078'][i], .6); if (i === 0) { soft(blob([[x - 11, y], [x, y - 12], [x + 11, y], [x, y + 8]]), [x - 11, y - 12, 22, 20], '#e8709c'); leaf(x + 2, y - 15, .8, -.8, '#6cc098'); } else if (i === 1) gem(x, y + 12, 13, 26, '#8ce0f0', Math.sin(t) * .3); else butterfly(x, y, 1.2, t, 1, '#ffd878'); }
      const px = m - rx - 58; lathe(px, [[17, gy - 24], [13, gy - 3]], '#a86878'); for (let i = 0; i < 11; i++) leaf(px + Math.sin(i * 2.3) * 19, gy - 32 - (i % 4) * 9, 1.15, Math.sin(i * 3) * 1.4 - 1.5, ['#5cac94', '#6cc098'][i % 2]); for (const [dx, dy] of [[-8, -62], [10, -52]]) { glow(px + dx, gy + dy, 18, '#c89cff', .7); ell(px + dx, gy + dy, 6, 6, '#d8b0ff'); ell(px + dx, gy + dy, 2.4, 2.4, '#fff0a8'); }
    },
  });

  // ============ 29 constellation: a sleeping fox drawn in stars inside a swirl of nebula
  const FOX = [[-.7, -.7], [-.62, -1.4], [-.4, -1.06], [-.14, -1.38], [-.04, -.86], [.22, -.66], [.6, -.52], [.9, -.18], [1, .34], [.74, .72], [.26, .92], [-.28, .86], [-.7, .62], [-.98, .24], [-.84, .06], [-.96, -.34], [-.7, -.7]];
  H6.push({
    n: 29, name: 'Sleeping Fox Constellation', where: 'float', shapes: ['L', 'stairs', 'scatter', [2, 2], [4, 2], [6, 1], [4, 4], [5, 5]], show: { float: ['scatter', [4, 2]] }, extra: [104, 104, 128, 96],
    base() {},
    life(h, t) {
      const m = h.x, cy = h.top + Ht(h) / 2, rx = W(h) / 2 + 66, ry = Ht(h) / 2 + 58, br = 1 + Math.sin(t * .9) * .016;
      // nebula: broad overlapping washes of colour, turning slowly
      const NEB = ['#7c4cd0', '#3c8cd0', '#d86cb0', '#38b0b0'];
      for (let i = 0; i < 11; i++) { const a = i * 2.4 + t * .05, k = .25 + (i % 5) * .17, x = m + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k, r = Math.min(rx, ry) * (.62 + (i % 3) * .18); fill(oval(x, y, r * 1.35, r * .8, a * .4), rad(x, y, r * .1, r * 1.35, [[0, A(NEB[i % 4], .34)], [.55, A(NEB[(i + 1) % 4], .16)], [1, A(NEB[i % 4], 0)]])); }
      P6.hush(h, '#0c0630', .5);
      const P = FOX.map(([x, y]) => [m + x * rx * br, cy + y * ry * br]);
      // the animal's glowing outline: soft ribbon then bright thread
      const path = (c) => { c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i]; c.quadraticCurveTo((ax + bx) / 2 + (by - ay) * .09, (ay + by) / 2 - (bx - ax) * .09, bx, by); } };
      stroke(path, A('#8c6cff', .2), 16); stroke(path, A('#a8c8ff', .3), 6); stroke(path, A('#f0f4ff', .75), 1.6);
      const run = (t * .1) % 1, at = Math.floor(run * (P.length - 1)), u = run * (P.length - 1) - at, [ax, ay] = P[at], [bx, by] = P[at + 1];
      glow(ax + (bx - ax) * u, ay + (by - ay) * u, 26, '#ffffff', .8);
      // curled brush tail and closed eyes
      const tail = (c) => { c.moveTo(P[9][0], P[9][1]); c.bezierCurveTo(m + rx * .5, cy + ry * 1.34, m - rx * .5, cy + ry * 1.36, m - rx * .88, cy + ry * .74); c.bezierCurveTo(m - rx * .5, cy + ry * 1.08, m + rx * .2, cy + ry * 1.1, P[10][0], P[10][1]); };
      fill(tail, A('#e890c8', .24)); stroke(tail, A('#ffd0e8', .7), 1.8);
      for (const x of [-.52, -.22]) curve([m + (x - .08) * rx, h.top - 24], [m + x * rx, h.top - 11], [m + (x + .08) * rx, h.top - 24], '#f0f4ff', 2.8);
      ell(m - rx * .37, h.top - 7, 5, 3.6, '#ffd0e8'); for (const d of [-1, 1]) for (const k of [-4, 3]) curve([m - rx * .37 + d * 9, h.top - 7], [m - rx * .37 + d * 22, h.top - 9 + k], [m - rx * .37 + d * 34, h.top - 8 + k * 1.8], A('#f0f4ff', .6), 1.2);
      P.slice(0, -1).forEach(([x, y], i) => { const big = i % 3 === 1, r = big ? 5.4 : 3, tw = .75 + .25 * Math.sin(t * 2 + i * 1.9); glow(x, y, r * 5, i % 2 ? '#a8c8ff' : '#ffe0a8', .6 * tw); spark(x, y, r * 1.5 * tw, '#ffffff', 1); ell(x, y, r * .55, r * .55, '#ffffff'); });
      for (let i = 0; i < 40; i++) { const a = i * 2.399, k = .2 + ((i * .618) % 1) * 1.15, x = m + Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k, tw = Math.max(0, Math.sin(t * 1.6 + i * 2.7)); spark(x, y, 1 + (i % 3) * .5, '#e8f0ff', .25 + .6 * tw); }
      // dreaming: a crescent and a shooting star
      const mx = m + rx * .74, my = cy - ry * .96; glow(mx, my, 40, '#ffe9a8', .55); fill((c) => { c.arc(mx, my, 17, -1.2, 2.5); c.bezierCurveTo(mx - 2, my + 4, mx - 1, my - 8, mx + 6.2, my - 15.8); }, '#fff0c0');
      const s = (t * .2) % 1.9; if (s < .6) { const x = m - rx + s / .6 * rx * 1.5, y = cy - ry * 1.2 + s * 40; curve([x - 54, y - 14], [x - 26, y - 7], [x, y], A('#ffffff', .5), 2); spark(x, y, 6, '#ffffff', 1); }
    },
  });

  // ============ 30 garden isle: a floating rock garden with strange plants, runes and insects
  H6.push({
    n: 30, name: 'Floating Rune Garden', where: 'float', shapes: ['L', 'stairs', 'scatter', [3, 1], [4, 2]], show: { float: ['stairs', [4, 2]] }, extra: [96, 96, 128, 126],
    still: true, accent(h, t) { const m = h.x, gy = h.gy, x0 = h.x0_, x1 = h.x1_; butterfly(m - (x1 - x0) * .2 + Math.sin(t * .55) * (x1 - x0) * .14, h.top - 38 + Math.sin(t * 1.7) * 16, 1.1, t, 0, '#8cd8ff'); for (let i = 0; i < 6; i++) { const j = i * 2 + 1, x = x0 + ((j * .618) % 1) * (x1 - x0) + Math.sin(t * .7 + j) * 10, y = gy - 20 - ((j * .383) % 1) * (Ht(h) + 20) + Math.cos(t * .9 + j * 2) * 8; spark(x, y, 1.5, '#e8ff9c', Math.max(0, Math.sin(t * 2.2 + j * 1.9))); } },
    base(h) {
      const m = h.x, x0 = h.x0 - 38, x1 = h.x1 + 38, gy = h.bot + 18, deepY = gy + 78;
      // rock underside: a ragged inverted peak with hanging roots
      const rock = blob([[x0 - 18, gy], [x0 + 12, gy + 26], [m - (x1 - x0) * .24, gy + 38], [m - 20, deepY], [m + 14, gy + 52], [m + (x1 - x0) * .2, gy + 62], [x1 - 8, gy + 26], [x1 + 18, gy - 2], [m, gy - 10]]);
      soft(rock, [x0 - 18, gy - 10, x1 - x0 + 36, deepY - gy + 10], '#6c5490', { rim: .3 });
      clipped(rock, () => { for (let i = 0; i < 24; i++) { const x = x0 + R(x1 - x0), y = gy + R(60); soft(blob([[x - R(8, 20), y], [x, y - R(6, 14)], [x + R(8, 20), y + R(-4, 4)], [x + R(-4, 8), y + R(10, 22)]]), [x - 20, y - 14, 40, 36], mix('#7c64a0', '#2c1c54', R(.7)), { rim: .2 }); } });
      for (let i = 0; i < 7; i++) { const x = x0 + R(10, x1 - x0 - 10), y = gy + R(20, 40); bez([x, y], [x + R(-16, 16), y + 18], [x + R(-16, 16), y + 30], [x + R(-20, 20), y + R(40, 64)], '#54386c', R(1.6, 3.4)); }
      // mossy lawn with a scalloped, uneven edge
      const lawn = blob([[x0 - 26, gy - 4], [x0 + 6, gy - 20], [m - 30, gy - 12], [m + 26, gy - 22], [x1 - 4, gy - 14], [x1 + 26, gy - 2], [x1 - 14, gy + 12], [m + 30, gy + 6], [m - 18, gy + 16], [x0 + 12, gy + 6]]);
      soft(lawn, [x0 - 26, gy - 22, x1 - x0 + 52, 40], '#4c9c88', { rim: .45 });
      for (let i = 0; i < (x1 - x0) / 5; i++) { const x = x0 - 14 + R(x1 - x0 + 28), y = gy - 8 + R(-6, 8); curve([x, y], [x + R(-4, 4), y - 8], [x + R(-7, 7), y - R(9, 17)], ['#7cd0a8', '#5cac94', '#9ce0b0'][i % 3], 1.8); }
      h.gy = gy; h.x0_ = x0; h.x1_ = x1;
    },
    life(h, t) {
      const m = h.x, gy = h.gy, x0 = h.x0_, x1 = h.x1_, sway = Math.sin(t * 1.1) * 4;
      P6.hush(h, '#163048', .4);
      // a crooked blossom tree on the left that arches over
      const bx = x0 - 8, th = Math.max(150, Ht(h) + 40);
      bez([bx + 6, gy - 8], [bx - 34, gy - th * .4], [bx + 26, gy - th * .7], [bx + 4 + sway, gy - th], '#8c5470', 12); bez([bx + 3, gy - 12], [bx - 36, gy - th * .4], [bx + 23, gy - th * .7], [bx + 2 + sway, gy - th], A('#ffd8c0', .4), 3);
      bez([bx + 3 + sway, gy - th + 6], [bx + 34, gy - th - 18], [bx + 60, gy - th - 8], [bx + 76 + sway, gy - th + 14], '#8c5470', 6);
      for (const [dx, dy, r] of [[0, -6, 30], [-28, 12, 22], [30, -16, 24], [60, -2, 20], [80, 18, 13]]) { const x = bx + dx + sway, y = gy - th + dy; glow(x, y, r * 1.8, '#ff9cd0', .32); for (let i = 0; i < r * 1.1; i++) { const a = i * 2.399, k = Math.sqrt(i / (r * 1.1)); ell(x + Math.cos(a) * r * k, y + Math.sin(a) * r * .75 * k, R(3.4, 6), R(3, 5), mix(['#f09cc8', '#c89cf0', '#ffc8dc'][i % 3], '#5c2c78', Math.sin(a) > .3 ? .35 : 0)); } }
      if (!h.still) { for (let i = 0; i < 8; i++) { const u = (t * .09 + i / 8) % 1; ell(bx - 20 + ((i * .618) % 1) * 100 + Math.sin(u * 9 + i) * 12, gy - th + u * (th - 20), 3, 2, A('#ffb8d8', 1 - u * u), u * 8 + i); } }
      // right side: glowcaps, fern fronds, a lantern flower, a moon pool
      for (const [dx, s, col] of [[x1 + 4, 1.25, '#5ce0ff'], [x1 + 30, .8, '#c89cff'], [x1 - 22, .6, '#8cffc0']]) { lathe(dx, [[4 * s, gy - 34 * s], [7 * s, gy - 6]], '#e0d8ec'); soft((c) => { c.moveTo(dx - 22 * s, gy - 30 * s); c.bezierCurveTo(dx - 18 * s, gy - 64 * s, dx + 18 * s, gy - 64 * s, dx + 22 * s, gy - 30 * s); c.quadraticCurveTo(dx, gy - 22 * s, dx - 22 * s, gy - 30 * s); }, [dx - 22 * s, gy - 60 * s, 44 * s, 36 * s], col, { rim: .5 }); for (let i = 0; i < 4; i++) ell(dx - 12 * s + i * 8 * s, gy - (40 + (i % 2) * 7) * s, 2.6 * s, 2.4 * s, '#f4ffff'); glow(dx, gy - 32 * s, 40 * s, col, .5 + .2 * Math.sin(t * 2 + dx)); }
      const fx = x1 + 18; for (const [ex, ey] of [[34, -74], [8, -92], [-20, -66]]) { bez([fx, gy - 8], [fx + ex * .2, gy + ey * .6], [fx + ex * .7, gy + ey], [fx + ex + sway, gy + ey + 14], '#5cac94', 2.6); for (let i = 1; i < 6; i++) { const u = i / 6; leaf(fx + (ex + sway) * u, gy - 8 + (ey + 22) * Math.sin(u * 2), .75 * (1 - u * .4), (i % 2 ? 1 : -1) * 1 - .4, '#6cc8a0'); } }
      const px = m + (x1 - x0) * .08; fill(oval(px, gy - 3, 42, 9), rad(px, gy - 5, 2, 42, [[0, '#d8f8ff'], [.5, '#5cb8e0'], [1, '#2c4c8c']])); stroke(oval(px, gy - 3, 42, 9), '#a8a0c8', 3); stroke(oval(px, gy - 3, (t * 14) % 34 + 4, ((t * 14) % 34 + 4) * .2), A('#ffffff', .5), 1.2);
      for (const [dx, hh] of [[x0 + 34, 34], [x0 + 52, 22], [m - 34, 28]]) { curve([dx, gy - 6], [dx + 5, gy - hh * .6], [dx + sway * .6, gy - hh], '#5cac94', 2.4); glow(dx + sway * .6, gy - hh, 18, '#ffe078', .7); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * .3; ell(dx + sway * .6 + Math.cos(a) * 6, gy - hh + Math.sin(a) * 4, 4.4, 3, '#ffd0a0', a); } ell(dx + sway * .6, gy - hh, 3, 3, '#fff4b0'); }
      // standing runestones hovering around the rim
      for (const [dx, dy, s, i] of [[x0 - 50, gy - 18, 1, 2]]) { const y = dy + Math.sin(t * 1.2 + i) * 6; glow(dx, y - 16, 32 * s, '#8cffe0', .45); soft(blob([[dx - 12 * s, y], [dx - 14 * s, y - 24 * s], [dx - 3 * s, y - 38 * s], [dx + 11 * s, y - 28 * s], [dx + 13 * s, y - 4 * s]]), [dx - 14 * s, y - 38 * s, 27 * s, 38 * s], '#8c7cb0'); rune(dx, y - 19 * s, i, 19 * s, '#d8fff0'); }
      // insects: butterflies, a dragonfly, fireflies
      if (!h.still) { butterfly(m - (x1 - x0) * .2 + Math.sin(t * .55) * (x1 - x0) * .14, h.top - 38 + Math.sin(t * 1.7) * 16, 1.1, t, 0, '#8cd8ff');
      const dx = m + (x1 - x0) * .3 + Math.sin(t * .8) * (x1 - x0) * .18, dy = h.top - 62 + Math.cos(t * 1.9) * 10, dir = Math.cos(t * .8) > 0 ? 1 : -1;
      for (const [ox, a] of [[2, -.5], [-5, -.2]]) ell(dx + ox * dir, dy - 7 - Math.abs(Math.sin(t * 20)) * 2, 3.4, 11, A('#d8f8ff', .6), a * dir);
      curve([dx + 11 * dir, dy], [dx - 2 * dir, dy - 2], [dx - 20 * dir, dy + 2], '#58d8c0', 4); ell(dx + 12 * dir, dy, 4.4, 4, '#7ce8d0'); glow(dx, dy, 22, '#7ce8d0', .6); }
      if (!h.still) { for (let i = 0; i < 14; i++) { const x = x0 + ((i * .618) % 1) * (x1 - x0) + Math.sin(t * .7 + i) * 10, y = gy - 20 - ((i * .383) % 1) * (Ht(h) + 20) + Math.cos(t * .9 + i * 2) * 8; spark(x, y, 1.5, '#e8ff9c', Math.max(0, Math.sin(t * 2.2 + i * 1.9))); } }
      levitate(m + 8, gy + 74, (x1 - x0) * .5, t, '#7ce0d0');
    },
  });

  // ============ 31 rune gate: broken standing stones, each its own shape, bridged by living light
  H6.push({
    n: 31, name: 'Broken Rune Gate', where: 'floor', shapes: [[1, 1], [2, 2], [3, 2], [4, 3]], extra: [112, 112, 148, 50],
    base(h) {
      const m = h.x, gy = h.bot + 40, rx = W(h) / 2 + 52;
      shade(m, gy, rx + 54, 18, .6);
      soft(oval(m, gy, rx + 40, 13), [m - rx - 40, gy - 13, rx * 2 + 80, 26], '#6c5c94');
      stroke(oval(m, gy - 2, rx + 16, 8), A('#8ce8ff', .55), 2);
      h.rx = rx; h.gy = gy;
    },
    life(h, t) {
      const m = h.x, gy = h.gy, rx = h.rx, ry = gy - h.top + 54, cy = gy - 4;
      const beat = .75 + .25 * Math.sin(t * 1.7);
      // the veil inside the arch
      const veil = (c) => { c.moveTo(m - rx + 8, cy); c.bezierCurveTo(m - rx - 8, cy - ry * .8, m - rx * .5, cy - ry, m, cy - ry); c.bezierCurveTo(m + rx * .6, cy - ry, m + rx + 10, cy - ry * .7, m + rx - 8, cy); c.closePath(); };
      fill(veil, rad(m, cy - ry * .45, 8, Math.max(rx, ry * .8), [[0, A('#12103c', .9)], [.62, A('#2c3c94', .74)], [.86, A('#48c0d8', .5)], [1, A('#a8f8ff', .28)]]));
      clipped(veil, () => {
        for (let i = 0; i < 8; i++) { const a = t * .5 + i * .8, r = .35 + (i % 4) * .2; bez([m + Math.cos(a) * rx * r, cy - ry * .45 + Math.sin(a) * ry * r * .6], [m + Math.cos(a + .8) * rx * r * 1.3, cy - ry * .45 + Math.sin(a + .8) * ry * r * .8], [m + Math.cos(a + 1.5) * rx * r * .8, cy - ry * .45 + Math.sin(a + 1.5) * ry * r * .6], [m + Math.cos(a + 2) * rx * r, cy - ry * .45 + Math.sin(a + 2) * ry * r * .5], A(i % 2 ? '#7ce8ff' : '#b890ff', .26), 7 - (i % 3) * 2); }
        for (let i = 0; i < 30; i++) { const a = i * 2.4 + t * .25, r = ((i * .618) % 1) * .9; spark(m + Math.cos(a) * rx * r, cy - ry * .45 + Math.sin(a) * ry * r * .55, 1.3, '#e8fcff', .35 + .4 * Math.sin(t * 3 + i)); }
      });
      P6.hush(h, '#0a0828', .42);
      // floating stone segments along the arch, unequal and gently bobbing
      S5.srand(310 + h.cols * 9 + h.rows);
      let a = Math.PI * 1.0, i = 0; const stops = [];
      while (a < Math.PI * 2.0) {
        const span = R(.26, .46), mid = Math.min(Math.PI * 2, a + span / 2), out = R(-6, 10), bob = Math.sin(t * 1.2 + i * 1.9) * (mid > Math.PI * 1.15 && mid < Math.PI * 1.85 ? 4 : 1);
        const x = m + Math.cos(mid) * (rx + 16 + out), y = cy + Math.sin(mid) * (ry + 12 + out) + bob, len = Math.max(30, span * (rx + ry) * .4), wid = R(24, 40);
        stops.push([x, y]);
        const c = g(); c.save(); c.translate(x, y); c.rotate(Math.atan2(Math.cos(mid) * ry, -Math.sin(mid) * rx));
        soft(blob([[-len / 2, -wid * .3], [-len * .22, -wid * .62], [len * .3, -wid * .5], [len / 2, -wid * .1], [len * .36, wid * .46], [-len * .1, wid * .38], [-len * .46, wid * .26]]), [-len / 2, -wid * .62, len, wid * 1.1], mix('#8474ac', '#4c3c78', R(.6)), { rim: .36 });
        curve([-len * .3, -wid * .2], [R(-6, 6), R(-8, 8)], [len * .26, wid * .2], A('#2c1c50', .5), 1.6);
        c.restore();
        const lit_ = Math.max(.25, Math.sin(t * 2 - i * .7));
        glow(x, y, 24, '#7ce8ff', .5 * lit_); rune(x, y, i * 5 + 2, 20, A('#e0fcff', .45 + .55 * lit_));
        a += span + .02; i++;
      }
      // lightning-like threads binding the stones
      for (let k = 1; k < stops.length; k++) { const [ax, ay] = stops[k - 1], [bx, by] = stops[k], j = Math.sin(t * 9 + k * 4) * 6; bez([ax, ay], [(ax + bx) / 2 + j, (ay + by) / 2 - j], [(ax + bx) / 2 - j, (ay + by) / 2 + j], [bx, by], A('#a8f0ff', .45 * beat), 1.6); }
      // keystone crystal, side obelisks of different heights
      const top = cy - ry - 52 + Math.sin(t * 1.3) * 5; glow(m, top, 56, '#7ce8ff', .7 * beat); gem(m, top + 26, 24, 52, '#9ce8f8');
      for (const [d, hh, wd] of [[-1, 104, 34]]) { const x = m + d * (rx + 52); soft(blob([[x - wd / 2 - 4, gy], [x - wd / 2 + 2, gy - hh * .7], [x + d * 6, gy - hh], [x + wd / 2, gy - hh * .76], [x + wd / 2 + 4, gy]]), [x - wd, gy - hh, wd * 2, hh], '#74649c', { rim: .35 }); for (let k = 0; k < 3; k++) rune(x + d * 2, gy - hh * (.24 + k * .22), k * 7 + (d > 0 ? 4 : 0), 15, A('#c8f8ff', .5 + .5 * Math.sin(t * 2 + k + d))); glow(x, gy - hh - 8, 20, '#7ce8ff', .5 * beat); gem(x + d * 5, gy - hh - 4 + Math.sin(t * 1.6 + d) * 3, 9, 17, '#b8f4ff', d * .2); }
      for (let k = 0; k < 10; k++) { const u = (t * .2 + k / 10) % 1; spark(m - rx + ((k * .618) % 1) * rx * 2, gy - u * ry * .8, 2 * (1 - u), '#b8f8ff', 1 - u); }
    },
  });
})();

// Batch E: 32 portals, 33 chess, 34 broom whirl, 35 heart crystal, 36 bookshelf, 37 alembic table, 38 forge.
(function () {
  const { K, g, WOOD, STONE, PAPER, GOLD, BOOKS, W, Ht, gem, book, bookStack, openBook, leaf, quill, rune, levitate, sack, barrel, lantern, leg, top3, outline, butterfly, cat } = P6;
  const { TAU, R, mix, A, warm, deep, lin, rad, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, wood, gold, lathe, glass, flame, candle } = K;
  const turn = (x, y, a, draw) => { const c = g(); c.save(); c.translate(x, y); c.rotate(a); draw(); c.restore(); };

  // ============ 32 portals: one torn rift holds the icons, a small twin floats off, things fall between them
  H6.push({
    n: 32, name: 'Twin Rift Portals', where: 'both', shapes: [[1, 1], [2, 2], [3, 2], [4, 3], [4, 4], [5, 5]], extra: [92, 148, 104, 74],
    base(h) { if (!h.float) shade(h.x, h.bot + 54, W(h) / 2 + 76, 17, .55); },
    life(h, t) {
      const m = h.x, cy = h.top + Ht(h) / 2, rx = W(h) / 2 + 58, ry = Ht(h) / 2 + 54;
      const rim = (x, y, a, b, k, phase, tilt) => (c) => { for (let i = 0; i <= 72; i++) { const u = i / 72 * TAU, w = 1 + .07 * Math.sin(u * 3 + phase) + .045 * Math.sin(u * 7 - phase * 1.7), px = Math.cos(u) * a * w * k, py = Math.sin(u) * b * w * k, X = x + px * Math.cos(tilt) - py * Math.sin(tilt), Y = y + px * Math.sin(tilt) + py * Math.cos(tilt); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); };
      const portal = (x, y, a, b, hot, cool_, tilt, dir) => {
        glow(x, y, Math.max(a, b) * 1.6, hot, .34);
        fill(rim(x, y, a, b, 1.13, t * 2 * dir, tilt), A(hot, .34));
        fill(rim(x, y, a, b, 1.05, -t * 2.6 * dir, tilt), A(hot, .85));
        const inner = rim(x, y, a, b, .96, t * 1.5 * dir, tilt);
        fill(inner, rad(x, y, 4, Math.max(a, b), [[0, '#0a0620'], [.55, mix(cool_, '#0a0620', .45)], [.85, cool_], [1, mix(hot, '#ffffff', .35)]]));
        clipped(inner, () => {
          for (let i = 0; i < 11; i++) { const s = t * dir * (.55 + (i % 3) * .12) + i * .57, r0 = 1.05, r1 = .55, r2 = .12; bez([x + Math.cos(s) * a * r0, y + Math.sin(s) * b * r0], [x + Math.cos(s + .9) * a * .85, y + Math.sin(s + .9) * b * .85], [x + Math.cos(s + 1.8) * a * r1, y + Math.sin(s + 1.8) * b * r1], [x + Math.cos(s + 2.7) * a * r2, y + Math.sin(s + 2.7) * b * r2], A(i % 3 ? hot : '#ffffff', i % 3 ? .2 : .13), 3 + (i % 4) * 2.4); }
          for (let i = 0; i < 26; i++) { const u = (t * .12 + i * .618) % 1, s = i * 2.4 + u * 5 * dir; spark(x + Math.cos(s) * a * (1 - u), y + Math.sin(s) * b * (1 - u), 1.8 * (1 - u * .6), '#ffffff', .75); }
        });
        stroke(rim(x, y, a, b, 1.02, -t * 2.6 * dir, tilt), A('#ffffff', .6), 1.8);
      };
      portal(m, cy, rx, ry, '#c070ff', '#3c2c9c', -.09, 1);
      P6.hush(h, '#0a0424', .5);
      const sx = h.x1 + 106, sy = h.top - 18 + Math.sin(t * 1.2) * 7;
      portal(sx, sy, 28, 46, '#ffa040', '#8c2c54', .28, -1);
      // an arc of travellers: they leave the small rift and dive into the great one
      for (let i = 0; i < 5; i++) {
        const u = (t * .16 + i / 5) % 1, x0 = sx - 6, y0 = sy - 6, x1 = m + rx * .55, y1 = cy - ry * .92, q = 1 - u;
        const x = q * q * x0 + 2 * q * u * (x0 - 40) + u * u * x1, y = q * q * y0 + 2 * q * u * (y0 - 96) + u * u * y1, s = Math.sin(u * Math.PI) * .6 + .4;
        glow(x, y, 20 * s, '#ffd0a0', .5);
        turn(x, y, u * 7 + i, () => { if (i === 0) { soft(rr(-11 * s, -8 * s, 22 * s, 16 * s, 3), [-11, -8, 22, 16], '#8c3b6c'); fill(rr(-8 * s, -6 * s, 16 * s, 4 * s, 1), PAPER); } else if (i === 1) gem(0, 10 * s, 11 * s, 22 * s, '#8ce8f8'); else if (i === 2) { ell(0, 0, 9 * s, 9 * s, '#f0b040'); ell(-3 * s, -3 * s, 3 * s, 3 * s, '#fff0c0'); } else if (i === 3) quill(0, 14 * s, .3, .6 * s); else leaf(0, 0, 1.5 * s, 0, '#7cd0a0'); });
      }
      for (let i = 0; i < 7; i++) { const a = t * .3 + i * .9, x = m + Math.cos(a) * (rx + 30), y = cy + Math.sin(a) * (ry + 22); turn(x, y, a * 2, () => soft(blob([[-7, -2], [-1, -8], [8, -3], [5, 6], [-4, 5]]), [-8, -8, 16, 14], '#7c64ac')); glow(x, y, 15, '#c070ff', .5); }
      if (h.float) levitate(m, cy + ry + 6, rx, t, '#c070ff');
      else for (const [d, w] of [[-.8, 34], [-.25, 52], [.4, 40], [.86, 28]]) soft(blob([[m + d * rx - w / 2, h.bot + 58], [m + d * rx - w * .3, h.bot + 42], [m + d * rx + w * .15, h.bot + 36], [m + d * rx + w / 2, h.bot + 58]]), [m + d * rx - w / 2, h.bot + 36, w, 22], '#6c548c');
    },
  });

  // ============ 33 chess: huge carved pieces round a floating 3/4 board that plays itself
  const piece = (x, y, s, kind, col) => {
    shade(x, y, 17 * s, 5 * s, .45);
    const foot = [[17 * s, y - 6 * s], [19 * s, y - 1], [16 * s, y]];
    if (kind === 'pawn') { lathe(x, [[7 * s, y - 26 * s], [9 * s, y - 14 * s]].concat(foot), col); soft(oval(x, y - 34 * s, 10 * s, 10 * s), [x - 10 * s, y - 44 * s, 20 * s, 20 * s], col); }
    else if (kind === 'rook') { lathe(x, [[14 * s, y - 52 * s], [11 * s, y - 40 * s], [12 * s, y - 14 * s]].concat(foot), col); for (const d of [-1, 0, 1]) soft(rr(x + d * 10 * s - 4 * s, y - 62 * s, 8 * s, 12 * s, 2), [x + d * 10 * s - 4 * s, y - 62 * s, 8 * s, 12 * s], col); }
    else if (kind === 'bishop') { lathe(x, [[6 * s, y - 40 * s], [10 * s, y - 20 * s]].concat(foot), col); lathe(x, [[2 * s, y - 68 * s], [11 * s, y - 54 * s], [11 * s, y - 46 * s], [6 * s, y - 38 * s]], col); ell(x, y - 71 * s, 3.4 * s, 3.4 * s, GOLD); curve([x - 5 * s, y - 60 * s], [x + s, y - 54 * s], [x + 5 * s, y - 49 * s], deep(col, .45), 2 * s); }
    else if (kind === 'queen') { lathe(x, [[9 * s, y - 56 * s], [7 * s, y - 38 * s], [12 * s, y - 14 * s]].concat(foot), col); lathe(x, [[14 * s, y - 70 * s], [8 * s, y - 56 * s]], col); for (const d of [-1.7, -.85, 0, .85, 1.7]) { ell(x + d * 8 * s, y - (73 + 3 * (1 - Math.abs(d))) * s, 3 * s, 3.4 * s, GOLD); } }
    else { lathe(x, [[10 * s, y - 24 * s]].concat(foot), col); soft((c) => { c.moveTo(x - 11 * s, y - 20 * s); c.bezierCurveTo(x - 16 * s, y - 44 * s, x - 4 * s, y - 56 * s, x - 8 * s, y - 68 * s); c.lineTo(x + 2 * s, y - 62 * s); c.bezierCurveTo(x + 18 * s, y - 60 * s, x + 22 * s, y - 46 * s, x + 24 * s, y - 38 * s); c.quadraticCurveTo(x + 18 * s, y - 32 * s, x + 6 * s, y - 40 * s); c.bezierCurveTo(x + 4 * s, y - 32 * s, x + 14 * s, y - 28 * s, x + 11 * s, y - 20 * s); c.closePath(); }, [x - 16 * s, y - 68 * s, 40 * s, 48 * s], col, { rim: .4 }); ell(x + 8 * s, y - 52 * s, 2.4 * s, 2.4 * s, '#fff0a8'); for (let i = 0; i < 4; i++) curve([x - 7 * s, y - (60 - i * 10) * s], [x - 15 * s, y - (54 - i * 10) * s], [x - 11 * s, y - (47 - i * 10) * s], GOLD, 2.2 * s); }
  };
  H6.push({
    n: 33, name: 'Self-Playing Chess', where: 'floor', noHush: true, shapes: [[2, 1], [2, 2], [3, 2], [4, 2]], extra: [112, 112, 74, 128],
    base(h) {
      const m = h.x, rx = W(h) / 2 + 66, y = h.bot + 56, ry = 30, gy = h.bot + 118;
      shade(m, gy, rx * .8, 16, .6);
      lathe(m, [[16, y + 20], [10, y + 34], [26, gy - 14], [48, gy - 5], [42, gy]], '#7c4c68');
      wood((c) => { c.moveTo(m - rx, y); c.bezierCurveTo(m - rx, y + ry * 1.7, m + rx, y + ry * 1.7, m + rx, y); c.closePath(); }, [m - rx, y, rx * 2, ry * 1.7], '#6c3c60');
      soft(oval(m, y, rx, ry), [m - rx, y - ry, rx * 2, ry * 2], '#9c6478', { rim: .45 });
      clipped(oval(m, y, rx - 12, ry - 7), () => { const n = 9, lines = (i, j) => [m + ((i / n) * 2 - 1) * (rx - 8) * (.82 + .18 * j / 4), y - ry + 7 + j * (ry * 2 - 14) / 4]; for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) fill(poly([lines(i, j), lines(i + 1, j), lines(i + 1, j + 1), lines(i, j + 1)]), (i + j) % 2 ? '#4c2c6c' : '#e0c8d4'); fill(oval(m, y, rx - 12, ry - 7), rad(m - rx * .3, y - 8, 4, rx, [[0, A('#ffc890', .25)], [1, A('#1c0838', .35)]])); });
      stroke(oval(m, y, rx - 11, ry - 6), A('#e8c374', .85), 2.4);
      h.rx = rx; h.by = y; h.gy = gy;
    },
    life(h, t) {
      const m = h.x, rx = h.rx, y = h.by, gy = h.gy, IV = '#e8d8e8', EB = '#5c4090';
      { const cy = h.top + Ht(h) / 2, a = W(h) / 2 + 74, b = Ht(h) / 2 + 56; g().save(); g().translate(m, cy); g().scale(1, b / a); fill(oval(0, 0, a, a), rad(0, 0, a * .2, a, [[0, A('#140830', .62)], [.65, A('#2c1458', .42)], [1, A('#6c3cb0', 0)]])); g().restore(); }
      // two giant standing pieces frame the game
      piece(m - rx - 22, gy, 1.85, 'knight', EB); piece(m + rx + 24, gy, 1.6, 'queen', IV);
      // pieces on the board, one hopping at a time
      const mv = Math.floor(t / 2.2), u = Math.min(1, ((t / 2.2) % 1) * 2.2), ease = u * u * (3 - 2 * u);
      const spots = [[-.72, 3, 'rook', IV], [-.48, -10, 'pawn', IV], [-.2, 8, 'bishop', IV], [.06, -12, 'pawn', EB], [.28, 10, 'knight', IV], [.52, -8, 'rook', EB], [.76, 4, 'pawn', EB]];
      spots.map((p, i) => { let dx = p[0] * rx, dy = p[1]; if (i === mv % 7) { const hop = (mv % 2 ? 1 : -1) * 20; dx += hop * Math.sin(ease * Math.PI); dy -= Math.sin(ease * Math.PI) * 34; } return [dx, dy, p[2], p[3]]; }).sort((a, b) => a[1] - b[1]).forEach(([dx, dy, k, col]) => piece(m + dx, y + dy + 6, .66, k, col));
      // a ghost hand of motes, thinking
      for (let i = 0; i < 10; i++) { const a = t * 1.1 + i * .63; spark(m + Math.cos(a) * rx * .5 * Math.sin(t * .4), h.top - 30 + Math.sin(a * 1.4) * 14, 1.8, '#d8b8ff', .5 + .4 * Math.sin(t * 3 + i)); }
    },
  });

  // ============ 34 broom whirl: housekeeping gone wild, a funnel of brooms, bucket, mop, dust and soap
  function besom(x, y, a, s, col, straw) {
    turn(x, y, a, () => {
      bez([0, -58 * s], [4 * s, -34 * s], [-4 * s, -12 * s], [0, 8 * s], col, 5.4 * s); bez([-1.4 * s, -56 * s], [2.6 * s, -34 * s], [-5 * s, -12 * s], [-1.4 * s, 6 * s], A('#ffd8b0', .45), 1.6 * s);
      soft(blob([[-7 * s, 4 * s], [7 * s, 4 * s], [18 * s, 28 * s], [13 * s, 42 * s], [5 * s, 33 * s], [-2 * s, 45 * s], [-9 * s, 34 * s], [-19 * s, 38 * s], [-15 * s, 22 * s]]), [-19 * s, 4 * s, 38 * s, 42 * s], straw, { rim: .4 });
      for (let i = -3; i <= 3; i++) curve([i * 1.6 * s, 8 * s], [i * 3.4 * s, 22 * s], [i * 5 * s, 36 * s], A('#6c3c20', .42), 1.2 * s);
      curve([-8 * s, 7 * s], [0, 11 * s], [8 * s, 7 * s], '#c84c7c', 4 * s);
    });
  }
  H6.push({
    n: 34, name: 'Broom Whirlwind', where: 'float', shapes: [[1, 2], [2, 2], [3, 2], [4, 3]], extra: [120, 120, 100, 124],
    base() {},
    life(h, t) {
      const m = h.x, top = h.top - 34, bot = h.bot + 66, topW = W(h) / 2 + 80;
      const wAt = (v) => topW * (1 - v * .72), xAt = (v) => m + Math.sin(v * 4 - t * 1.3) * 12 * v;
      glow(m, (top + bot) / 2, topW * 1.2, '#8cc8e8', .22);
      // the funnel: stacked sweeping crescents, narrowing downwards
      const band = (v, i, front) => { const w = wAt(v), x = xAt(v), y = top + v * (bot - top), s = t * (2 + v) + i * 1.9, a0 = front ? .12 : Math.PI + .12, tint = ['#a8d8f0', '#c8b0f0', '#f0e0ff'][i % 3]; for (let k = 0; k < 2; k++) { const off = Math.sin(s + k * 3) * .5; stroke((c) => { c.ellipse(x, y + k * 7, w * (1 - k * .08), 13 + w * .07, Math.sin(s * .4) * .05, a0 + off, a0 + off + 2.2 + k * .3); }, A(tint, front ? .45 - k * .17 : .22), 5.4 - k * 2); } };
      for (let i = 0; i < 9; i++) band(i / 8.4, i, false);
      P6.hush(h, '#10143c', .4);
      for (let i = 0; i < 9; i += 2) band(i / 8.4, i, true);
      // one broom, one mop, one bucket, one brush: each in its own corner, clear of the icons and of each other
      const L = h.x0 - 74, Rt = h.x1 + 74, bob = (p) => Math.sin(t * 1.6 + p) * 7;
      besom(L, h.top + 24 + bob(0), .55 + Math.sin(t * 1.2) * .25, 1.1, '#a8644c', '#e8b860');
      turn(Rt, h.top + 18 + bob(2), -.5 + Math.sin(t * 1.1) * .22, () => { curve([0, -40], [3, -16], [0, 8], '#b8845c', 5); for (let i = -5; i <= 5; i++) bez([i * 2, 8], [i * 4, 18], [i * 3 + Math.sin(t * 6 + i) * 4, 28], [i * 5 + Math.sin(t * 6 + i) * 6, 36 - Math.abs(i) * 2], i % 2 ? '#e0d8f0' : '#b8b0d8', 4); });
      turn(Rt, h.bot + 26 + bob(4), Math.sin(t * 1.4) * .3, () => { lathe(0, [[17, -14], [12, 14]], '#9488b8'); ell(0, -14, 17, 5, '#4c8cd0'); stroke((c) => c.arc(0, -14, 17, Math.PI, 0), GOLD, 2.4); for (let i = 0; i < 4; i++) ell(-9 + i * 6, -22 - Math.abs(Math.sin(t * 5 + i)) * 9, 3, 3.4, '#a8e0ff'); });
      turn(L, h.bot + 30 + bob(1), t * .7, () => { soft(rr(-17, -9, 34, 13, 7), [-17, -9, 34, 13], '#a86c78'); for (let i = -12; i <= 12; i += 6) curve([i, 3], [i + 1, 9], [i * 1.15, 13], '#f0dcc4', 2.6); });
      // soap bubbles and swept-up sparkles
      for (let i = 0; i < 12; i++) { const u = (t * .17 + i / 12) % 1, v = 1 - u, bx = xAt(v) + Math.sin(i * 2.4 + u * 9) * wAt(v), by = top + v * (bot - top), r = 3 + (i % 4) * 2.4; fill(oval(bx, by, r, r), rad(bx - r * .3, by - r * .3, r * .1, r, [[0, A('#ffffff', .8)], [.55, A('#a8d8ff', .12)], [1, A('#e0b0ff', .6)]])); }
      for (let i = 0; i < 18; i++) { const v = (i * .618) % 1, an = t * 2.4 + i; spark(xAt(v) + Math.cos(an) * wAt(v), top + v * (bot - top) + Math.sin(an) * 18, 1.6, '#ffe9b0', .65); }
    },
  });

  // ============ 35 heart crystal: one great cut jewel inside tilted astrolabe rings
  H6.push({
    n: 35, name: 'Heartstone', where: 'float', shapes: [[1, 1], [1, 2], [2, 2], [3, 2]], extra: [112, 112, 116, 112],
    still: true, accent(h, t) { const m = h.x, cy = h.top + Ht(h) / 2, rx = W(h) / 2 + 48, ry = Ht(h) / 2 + 66, beat = Math.pow(Math.max(0, Math.sin(t * 2.2)), 6); glow(m, cy, Math.max(rx, ry) * .9, '#ff6ca0', .2 * beat); spark(m - 6, cy - ry, 9 + 7 * beat, '#ffffff', .9); },
    base() {},
    life(h, t) {
      const m = h.x, cy = h.top + Ht(h) / 2 + Math.sin(t * 1.1) * 4, rx = W(h) / 2 + 48, ry = Ht(h) / 2 + 66, beat = Math.pow(Math.max(0, Math.sin(t * 2.2)), 6);
      glow(m, cy, Math.max(rx, ry) * 1.5, '#ff6ca0', .3 + .16 * beat);
      const ringPath = (tilt, k, front) => (c) => c.ellipse(m, cy, rx * k + 34, (rx * k + 34) * .26, tilt, front ? 0 : Math.PI, front ? Math.PI : TAU);
      const rings = [[-.34, 1.02, .5], [.3, 1.16, -.34]];
      for (const [tl, k] of rings) stroke(ringPath(tl, k, false), A('#a8803c', .9), 4);
      const T = [m - 6, cy - ry], Bm = [m + 4, cy + ry], L = [m - rx, cy - ry * .24], Rr = [m + rx, cy - ry * .32], LL = [m - rx * .86, cy + ry * .34], RR = [m + rx * .9, cy + ry * .26], A1 = [m - rx * .46, cy - ry * .56], A2 = [m + rx * .42, cy - ry * .6], B1 = [m - rx * .5, cy + ry * .5], B2 = [m + rx * .46, cy + ry * .52];
      const face = (pts, col) => { fill(poly(pts), col); stroke(poly(pts), A('#ffd8e8', .28), 1); };
      face([T, A1, L], '#f47ca8'); face([T, A2, A1], '#ffa8c4'); face([T, Rr, A2], '#d85c94');
      face([L, A1, B1, LL], '#c8488c'); face([A2, Rr, RR, B2], '#8c2c74'); face([A1, A2, B2, B1], '#6c1c5c');
      face([LL, B1, Bm], '#9c3480'); face([B1, B2, Bm], '#7c2468'); face([B2, RR, Bm], '#54145c');
      fill(poly([A1, A2, B2, B1]), rad(m, cy, 4, rx, [[0, A('#ffb0d0', .35 + .4 * beat)], [1, A('#ffb0d0', 0)]]));
      if (!h.still) { const sweep = (t * .2) % 1.6; if (sweep < 1) clipped(poly([T, Rr, RR, Bm, LL, L]), () => { const x = m - rx * 1.6 + sweep * rx * 3.2; fill(poly([[x, cy - ry], [x + 22, cy - ry], [x - 34, cy + ry], [x - 56, cy + ry]]), A('#ffffff', .25)); }); }
      P6.hush(h, '#38083c', .42);
      curve([L[0] + 7, L[1] + 4], [A1[0] - 10, A1[1] - 6], [T[0] - 3, T[1] + 10], A('#ffffff', .75), 3);
      for (const [tl, k, sp] of rings) { stroke(ringPath(tl, k, true), '#e8c374', 4.4); stroke(ringPath(tl, k, true), A('#fff4c8', .6), 1.4); for (let i = 0; i < 2; i++) { const a = t * sp * 1.7 + i * Math.PI + k, rr_ = rx * k + 34, px = Math.cos(a) * rr_, py = Math.sin(a) * rr_ * .26, X = m + px * Math.cos(tl) - py * Math.sin(tl), Y = cy + px * Math.sin(tl) + py * Math.cos(tl); if (Math.sin(a) > 0) { glow(X, Y, 24, i ? '#8ce8ff' : '#ffe078', .75); soft(oval(X, Y, 8, 8), [X - 8, Y - 8, 16, 16], i ? '#78d0f0' : '#f0c050'); } } }
      for (const [dx, dy, s, ph] of [[-rx - 50, -ry * .6, 1, 0]]) { const y = cy + dy + Math.sin(t * 1.4 + ph) * 8; glow(m + dx, y, 28 * s, '#ff8cb8', .6); gem(m + dx, y + 18 * s, 15 * s, 36 * s, '#f080b0', Math.sin(t * .7 + ph) * .35); }
      if (!h.still) { spark(T[0], T[1], 9 + 7 * beat, '#ffffff', .9); }
      levitate(m, cy + ry + 8, rx, t, '#ff8cc0');
    },
  });

  // ============ 36 bookshelf: a crooked old bookcase with wavy shelves, packed with hundreds of books
  H6.push({
    n: 36, name: 'Crooked Great Bookcase', where: 'floor', shapes: [[2, 2], [3, 2], [4, 3], [5, 3]], extra: [112, 112, 124, 46],
    base(h) {
      const x0 = h.x0 - 34, x1 = h.x1 + 34, m = h.x, gy = h.bot + 38, top = h.top - 30, w = x1 - x0;
      shade(m, gy, w / 2 + 52, 18, .62);
      const hull = [[x0 - 18, gy], [x0 - 34, gy - (gy - top) * .38], [x0 - 4, top + 14], [x0 + w * .2, top - 34], [x0 + w * .44, top - 22], [m + w * .12, top - 74], [x1 - w * .12, top - 36], [x1 + 26, top + 24], [x1 + 12, gy - (gy - top) * .44], [x1 + 30, gy]];
      const shell = blob(hull);
      wood(shell, [x0 - 34, top - 74, w + 68, gy - top + 78], '#80506a');
      const inner = blob(hull.map(([x, y]) => [x + (x < m ? 13 : -13), y + (y < gy - 10 ? 13 : -9)]));
      fill(inner, '#22102f');
      clipped(inner, () => {
        // shelves sag and tilt, so nothing lines up with the icons; each ornament appears once
        const used = {};
        for (let base_ = gy - 8, row = 0; base_ > top - 66; row++) {
          const sag = R(-13, 13), lift = R(-11, 11), tall = R(36, 52), yAt = (x) => { const u = (x - x0) / w; return base_ + lift * (u - .5) * 2 + sag * Math.sin(u * Math.PI); };
          let x = x0 - 30;
          while (x < x1 + 30) {
            const kind = R();
            if (kind < .05) { const bx = x + 20; bookStack(bx, yAt(bx), 2 + Math.floor(R(3)), 36); x += 42; }
            else if (kind < .075 && !used.candle) { used.candle = 1; const bx = x + 12; glow(bx, yAt(bx) - 14, 26, '#ffb050', .7); candle(bx, yAt(bx), R(12, 22), 0, x, 3.4); x += 26; }
            else if (kind < .095 && !used.gem) { used.gem = 1; gem(x + 11, yAt(x + 11) - 2, 15, R(22, 32), ['#8ce0f0', '#c8a0ff', '#ff9cc0'][Math.floor(R(3))], R(-.25, .25)); x += 24; }
            else if (kind < .11 && !used.globe) { used.globe = 1; const bx = x + 13; soft(oval(bx, yAt(bx) - 13, 13, 13), [bx - 13, yAt(bx) - 26, 26, 26], '#5c8cc0'); curve([bx - 11, yAt(bx) - 14], [bx, yAt(bx) - 20], [bx + 11, yAt(bx) - 12], '#8cd0a0', 5); x += 30; }
            else { const bw = R(6, 13), lean = R() < .09; book(x + (lean ? 4 : 0), yAt(x + bw / 2) - 1, bw, R(tall * .6, tall), mix(BOOKS[Math.floor(R(8))], '#4c3f7c', R(.28)), lean ? R(-.26, .26) : R(-.025, .025)); x += bw + (lean ? 9 : .6); }
          }
          const board = (c) => { c.moveTo(x0 - 34, yAt(x0 - 34)); for (let bx = x0 - 20; bx <= x1 + 34; bx += 14) c.lineTo(bx, yAt(bx)); for (let bx = x1 + 34; bx >= x0 - 34; bx -= 14) c.lineTo(bx, yAt(bx) + 9); c.closePath(); };
          wood(board, [x0 - 34, base_ - 16, w + 68, 40], '#94606c');
          base_ -= tall + 13;
        }
        fill(inner, rad(m - w * .2, top, 10, w, [[0, A('#ffc080', .12)], [.6, A('#1c0838', .08)], [1, A('#10042c', .5)]]));
      });
      stroke(shell, A('#e8c374', .75), 3);
      for (const [rx_, d, len] of [[x0 - 14, -1, 38], [x1 + 24, 1, 34]]) bez([rx_, gy - 26], [rx_ + d * len * .4, gy - 6], [rx_ + d * len * .6, gy - 18], [rx_ + d * len, gy + 6], '#6c3c58', 13);
      h.gy = gy; h.crest = [m + w * .12, top - 74];
    },
    life(h, t) {
      const x0 = h.x0 - 34, x1 = h.x1 + 34, gy = h.gy, [cx, cy] = h.crest;
      P6.hush(h, '#100428', .55);
      lathe(cx, [[5, cy - 14], [3, cy - 8], [11, cy + 2]], '#d3a950'); glow(cx, cy - 24, 30, '#8ce8ff', .6); soft(oval(cx, cy - 25, 12, 12), [cx - 12, cy - 37, 24, 24], '#8cc8e8', { rim: .6 }); ell(cx - 4, cy - 29, 3, 4, A('#ffffff', .85));
      lantern(x0 - 52, h.top - 22, 24, t, 0); bez([x0 - 10, h.top + 8], [x0 - 26, h.top - 24], [x0 - 42, h.top - 30], [x0 - 52, h.top - 22], '#80506a', 6);
      // rolling ladder leaning on the right flank
      const lx = x1 + 46, tx = x1 + 6, ty = h.top - 4;
      for (const o of [0, 20]) curve([lx + o, gy], [(lx + tx) / 2 + o + 5, (gy + ty) / 2], [tx + o, ty], '#d8a468', 5);
      for (let i = 1; i < 9; i++) { const u = i / 9; curve([lx + (tx - lx) * u, gy + (ty - gy) * u], [lx + (tx - lx) * u + 11, gy + (ty - gy) * u + 3], [lx + (tx - lx) * u + 21, gy + (ty - gy) * u], '#b88454', 3.4); }
      bookStack(x0 - 52, gy, 6, 44); openBook(x0 - 48, gy - 54, .8, t);
      // books pulling themselves out and flapping off
      for (let i = 0; i < 1; i++) { const u = (t * .08) % 1, x = h.x0 + u * W(h) * .3, y = h.top - 92 - Math.sin(u * Math.PI) * 14, f = Math.sin(t * 9 + i) * 9; glow(x, y, 24, '#c9a4ff', .35); for (const d of [-1, 1]) soft(blob([[x, y], [x + d * 10, y - 9 - f], [x + d * 22, y - 3 - f], [x + d * 20, y + 7 - f * .5], [x, y + 8]]), [x - 22, y - 18, 44, 28], i % 2 ? '#e8d4c0' : '#d8c0e0'); curve([x, y - 2], [x, y + 3], [x, y + 9], BOOKS[(i * 3) % 8], 3.4); }
    },
  });

  // ============ 37 alembic table: a distilling rig whose glass pipes arch right over the icons
  H6.push({
    n: 37, name: "Alchemist's Distillery", where: 'floor', noHush: true, shapes: [[2, 1], [3, 1], [4, 2], [5, 2]], extra: [122, 122, 118, 106],
    base(h) {
      const x0 = h.x0 - 98, x1 = h.x1 + 98, y = h.bot + 46, gy = h.bot + 96;
      shade(h.x, gy, (x1 - x0) / 2 + 20, 16, .55);
      for (const [x, d] of [[x0 + 22, -1], [x1 - 22, 1]]) leg(x, y + 10, gy, d, '#74445c', 12);
      h.ty = top3(x0, x1, y, 26);
      // drawer, parchment, spilled things on the front
      soft(rr(h.x - 34, y + 15, 68, 20, 8), [h.x - 34, y + 15, 68, 20], '#7c4c60'); gold(oval(h.x, y + 25, 5, 4), [h.x - 5, y + 21, 10, 8]);
      soft(blob([[h.x - 30, h.ty - 4], [h.x + 20, h.ty - 8], [h.x + 30, h.ty + 8], [h.x - 22, h.ty + 10]]), [h.x - 30, h.ty - 8, 60, 18], PAPER);
      for (let i = 0; i < 3; i++) curve([h.x - 20, h.ty - 2 + i * 4], [h.x - 2, h.ty - 5 + i * 4], [h.x + 18, h.ty - 1 + i * 4], A('#6c3c78', .6), 1.2);
      h.x0_ = x0; h.x1_ = x1; h.gy = gy;
    },
    life(h, t) {
      const x0 = h.x0_, x1 = h.x1_, y = h.ty, m = h.x;
      { const cy = h.top + Ht(h) / 2, a = W(h) / 2 + 70, b = Ht(h) / 2 + 52; g().save(); g().translate(m, cy); g().scale(1, b / a); fill(oval(0, 0, a, a), rad(0, 0, a * .2, a, [[0, A('#141038', .6)], [.65, A('#24185c', .4)], [1, A('#4c8cb0', 0)]])); g().restore(); }
      // round copper boiler over a flame
      const bx = x0 + 48;
      for (const d of [-1, 1]) curve([bx + d * 24, y], [bx + d * 20, y - 14], [bx + d * 12, y - 20], '#5c4c74', 5);
      flame(bx, y - 2, 11, 24, t); glow(bx, y - 10, 44, '#ff9c48', .6);
      soft(oval(bx, y - 48, 34, 30), [bx - 34, y - 78, 68, 60], '#c87c54', { rim: .5 }); curve([bx - 24, y - 56], [bx - 16, y - 72], [bx + 2, y - 74], A('#fff0d0', .7), 3.4);
      lathe(bx, [[7, y - 96], [12, y - 86], [10, y - 76]], '#c87c54'); gold(oval(bx, y - 98, 6, 5), [bx - 6, y - 103, 12, 10]);
      for (let i = -2; i <= 2; i++) ell(bx + i * 12, y - 40 + Math.abs(i) * -2, 2, 2, GOLD);
      // the pipe: up from the boiler, over everything, coiling down into the receiver
      const rx_ = x1 - 40, apex = h.top - 70;
      const P0 = [bx + 4, y - 98], P1 = [bx + 30, apex - 24], P2 = [rx_ - 90, apex - 36], P3 = [rx_ - 16, apex + 22];
      const tube = (col, w) => { bez(P0, P1, P2, P3, col, w); };
      tube(A('#d8f0ff', .35), 13); tube(A('#3c2458', .55), 9);
      const at = (u) => { const q = 1 - u; return [0, 1].map((k) => q * q * q * P0[k] + 3 * q * q * u * P1[k] + 3 * q * u * u * P2[k] + u * u * u * P3[k]); };
      for (let i = 0; i < 16; i++) { const u = (t * .14 + i / 16) % 1, [px, py] = at(u), col = mix('#ff9c5c', '#7cf0c8', u); ell(px, py, 4.2, 4.2, col); glow(px, py, 11, col, .5); }
      bez([P0[0], P0[1] - 3.6], [P1[0], P1[1] - 3.6], [P2[0], P2[1] - 3.6], [P3[0], P3[1] - 3.6], A('#ffffff', .55), 1.6);
      for (const u of [.2, .52, .82]) { const [px, py] = at(u); gold(oval(px, py, 8, 8), [px - 8, py - 8, 16, 16]); ell(px, py, 4, 4, mix('#ff9c5c', '#7cf0c8', u)); }
      // condenser coil
      const cx = P3[0] + 12; let prev = P3;
      for (let i = 1; i <= 40; i++) { const u = i / 40, px = cx - 12 * Math.cos(u * TAU * 4) * (1 - u * .15) + u * 4, py = P3[1] + u * (y - 58 - P3[1]) + Math.sin(u * TAU * 4) * 4; curve(prev, [(prev[0] + px) / 2, (prev[1] + py) / 2], [px, py], A('#d8f0ff', .75), 4.4); prev = [px, py]; }
      curve(prev, [prev[0], y - 52], [rx_, y - 48], A('#d8f0ff', .75), 4);
      glass(rx_, y - 20, 20, '#7cf0c8', t, 0); glow(rx_, y - 20, 40, '#7cf0c8', .5);
      const drop = (t * 1.1) % 1; ell(rx_, y - 48 + drop * 20, 2.2, 3.4, A('#b8ffe0', 1 - drop));
      // loose glassware and ingredients along the front, each one different
      S5.srand(370 + h.cols);
      const WARES = [
        { w: 30, d: (x) => glass(x, y - 10, 10, '#f080c0', t, 2) }, { w: 34, d: (x) => glass(x, y - 10, 12, '#a88cf0', t, 1) },
        { w: 40, d: (x) => { lathe(x, [[18, y - 18], [12, y - 4], [9, y]], '#9488b8'); ell(x, y - 18, 18, 5, '#3c2c58'); curve([x + 2, y - 18], [x + 12, y - 28], [x + 17, y - 36], '#c89478', 6); } },
        { w: 34, d: (x) => { soft(blob([[x - 12, y - 18], [x, y - 25], [x + 12, y - 18], [x + 8, y - 4], [x - 8, y - 4]]), [x - 12, y - 25, 24, 21], '#dccfd0'); for (const d of [-5, 5]) ell(x + d, y - 12, 3.4, 4, '#38244c'); candle(x, y - 24, 9, t, 1, 2.8); } },
        { w: 30, d: (x) => { gem(x - 6, y, 11, 26, '#8ce0f0', -.2); gem(x + 6, y, 9, 18, '#c8a0ff', .3); } },
        { w: 38, d: (x) => sack(x, y, .8) }, { w: 40, d: (x) => bookStack(x, y, 3, 36) },
      ];
      P6.spread(P6.shuffled(WARES), bx + 44, rx_ - 30).forEach((it) => it.d(it.x));
      for (const [dx, len] of [[.06, 26]]) { const x = m + dx * W(h), py = at(.5 + dx * .6)[1] + 8, s = Math.sin(t * 1.2 + dx * 9) * 3; curve([x, py], [x, py + len * .5], [x + s, py + len], GOLD, 1.4); for (let i = 0; i < 5; i++) leaf(x + s + (i - 2) * 3.4, py + len + 8, .75, 1.57 + (i - 2) * .3, ['#6cc098', '#a884d0', '#c8b060'][Math.round(dx * 9 + 3) % 3]); }
      for (let i = 0; i < 7; i++) { const u = (t * .2 + i / 7) % 1; fill(oval(rx_ + Math.sin(u * 5 + i) * 10, y - 54 - u * 60, 4 + u * 9, 4 + u * 7), A('#c8fff0', .26 * (1 - u))); }
    },
  });

  // ============ 38 forge: a bell-shaped furnace, a ghost armour hammering, bellows breathing, arms strewn naturally
  H6.push({
    n: 38, name: 'Spellforge', where: 'floor', layered: true, shapes: [[2, 2], [3, 2], [3, 3], [4, 3]], extra: [226, 204, 152, 52],
    base(h) {
      const m = h.x, gy = h.bot + 44, rx = W(h) / 2 + 46, top = h.top - 24;
      shade(m, gy, rx + 120, 18, .62);
      const bell = (c) => { c.moveTo(m - rx - 30, gy); c.bezierCurveTo(m - rx - 6, gy - 40, m - rx - 12, top + 40, m - rx * .5, top - 10); c.bezierCurveTo(m - 34, top - 40, m - 20, top - 62, m - 26, top - 110); c.lineTo(m + 20, top - 118); c.bezierCurveTo(m + 22, top - 66, m + 40, top - 40, m + rx * .56, top - 14); c.bezierCurveTo(m + rx + 14, top + 36, m + rx + 6, gy - 40, m + rx + 30, gy); c.closePath(); };
      soft(bell, [m - rx - 30, top - 118, rx * 2 + 60, gy - top + 118], '#6c5484', { rim: .36 });
      clipped(bell, () => { for (let y = gy, row = 0; y > top - 116; y -= R(17, 25), row++) for (let x = m - rx - 30 + R(-20, 0); x < m + rx + 30;) { const w = R(24, 46); soft(rr(x + 1.2, y - 19, w - 2.4, 18, 7), [x, y - 19, w, 18], mix('#80649c', R() < .5 ? '#a86c74' : '#443470', R(.6)), { rim: .2, cool: .18 }); x += w; } fill(bell, rad(m, gy - 30, 10, rx * 1.5, [[0, A('#ff8c38', .42)], [.55, A('#ff8c38', 0)], [1, A('#12062c', .45)]])); });
      for (const [y, w] of [[top - 112, 30], [top - 46, 38]]) soft(oval(m - 3, y, w, 8), [m - w - 3, y - 8, w * 2, 16], '#a8843c', { rim: .4 });
      const mouth = (c) => { c.moveTo(m - rx * .84, gy - 4); c.bezierCurveTo(m - rx * .98, h.top + 6, m - rx * .5, h.top - 30, m, h.top - 30); c.bezierCurveTo(m + rx * .56, h.top - 30, m + rx * .98, h.top + 10, m + rx * .84, gy - 4); c.closePath(); };
      fill(mouth, rad(m, gy, 8, Math.max(rx * 1.2, gy - h.top + 30), [[0, '#7c2c3c'], [.45, '#3c1440'], [1, '#150830']]));
      stroke(mouth, '#a894c4', 9); stroke(mouth, A('#ffb060', .55), 2.4);
      h.rx = rx; h.gy = gy; h.mouth = mouth;
    },
    life(h, t) {
      const S = h.layer !== 'dyn', D = h.layer !== 'static'; // layered: still parts go into the cached layer once
      const m = h.x, rx = h.rx, gy = h.gy, strike = Math.pow(Math.max(0, Math.sin(t * 3.2)), 10), up = Math.max(0, -Math.sin(t * 3.2));
      if (D) { clipped(h.mouth, () => { for (let i = 0; i < 9; i++) flame(m + (i - 4) * rx * .19, gy - 2, 8 + (i % 3) * 3, 16 + ((i * 5) % 4) * 7, t + i * 1.3); glow(m, gy - 8, rx, '#ff8c38', .5); for (let i = 0; i < 14; i++) { const u = (t * .25 + i / 14) % 1; spark(m + Math.sin(i * 2.4 + u * 4) * rx * .7, gy - u * (gy - h.top), 1.8 * (1 - u), '#ffd078', 1 - u); } }); }
      if (D) { P6.hush(h, '#1c0624', .38); }
      if (D) { for (let i = 0; i < 5; i++) { const u = (t * .12 + i / 5) % 1; fill(oval(m - 3 + Math.sin(u * 4 + i) * 16 * u, h.top - 140 - u * 24, 8 + u * 12, 6 + u * 9), A('#c8a8e0', .28 * (1 - u))); } }
      // anvil and the enchanted armour that works it
      const ax = m - rx - 56, kx = ax - 52;
      if (S) { lathe(ax, [[18, gy - 24], [9, gy - 15], [22, gy]], '#5c4c7c'); }
      if (S) { soft(blob([[ax - 38, gy - 36], [ax - 18, gy - 42], [ax + 26, gy - 40], [ax + 22, gy - 28], [ax - 14, gy - 24]]), [ax - 38, gy - 42, 64, 18], '#8c80b4', { rim: .5 }); }
      if (S) { soft(blob([[ax - 18, gy - 47], [ax + 14, gy - 46], [ax + 16, gy - 41], [ax - 18, gy - 42]]), [ax - 18, gy - 47, 34, 6], '#ffb060', { cool: 0 }); } if (D) glow(ax, gy - 44, 30 + 24 * strike, '#ff9c48', .6 + .4 * strike);
      if (S) { for (const d of [-1, 1]) { bez([kx + d * 8, gy - 38], [kx + d * 13, gy - 24], [kx + d * 9, gy - 14], [kx + d * 12, gy - 4], '#8478ac', 9); soft(blob([[kx + d * 12 - 8, gy], [kx + d * 12 - 4, gy - 9], [kx + d * 12 + 10, gy - 5], [kx + d * 12 + 11, gy]]), [kx + d * 12 - 8, gy - 9, 19, 9], '#a498c8'); } }
      if (S) { soft(blob([[kx - 19, gy - 78], [kx, gy - 84], [kx + 19, gy - 78], [kx + 13, gy - 52], [kx + 14, gy - 36], [kx - 14, gy - 36], [kx - 13, gy - 52]]), [kx - 19, gy - 84, 38, 48], '#a498c8', { rim: .45 }); }
      if (S) { curve([kx - 13, gy - 48], [kx, gy - 43], [kx + 13, gy - 48], GOLD, 3.4); for (const y of [-66, -58]) curve([kx - 11, gy + y], [kx, gy + y + 3], [kx + 11, gy + y], A('#3c2c5c', .45), 1.4); for (const d of [-1, 1]) soft(blob([[kx + d * 3, gy - 42], [kx + d * 15, gy - 42], [kx + d * 16, gy - 30], [kx + d * 4, gy - 31]]), [kx + Math.min(d * 3, d * 16), gy - 42, 13, 12], '#9c90c0'); gem(kx, gy - 56, 9, 17, '#8ce8ff'); glow(kx, gy - 64, 18, '#8ce8ff', .6); }
      // a proper suit of plate: smaller visored helm, pauldrons, knee cops (no bobble-head)
      if (S) { for (const d of [-1, 1]) { ell(kx + d * 11, gy - 21, 6.5, 5.5, '#b4a8d4'); curve([kx + d * 11 - 5, gy - 20], [kx + d * 11, gy - 17], [kx + d * 11 + 5, gy - 20], A('#3c2c5c', .6), 1.4); } }
      if (S) { soft(blob([[kx - 27, gy - 80], [kx - 16, gy - 88], [kx - 6, gy - 80], [kx - 12, gy - 70], [kx - 25, gy - 70]]), [kx - 27, gy - 88, 21, 18], '#b4a8d4', { rim: .5 }); }
      if (S) { soft((c) => { c.moveTo(kx - 10, gy - 86); c.bezierCurveTo(kx - 13, gy - 110, kx + 13, gy - 110, kx + 10, gy - 86); c.quadraticCurveTo(kx, gy - 81, kx - 10, gy - 86); }, [kx - 13, gy - 108, 26, 27], '#b4a8d4', { rim: .5 }); }
      if (S) { curve([kx, gy - 106], [kx + 1, gy - 96], [kx, gy - 85], A('#ffffff', .35), 1.4); }
      if (S) { fill(rr(kx - 8, gy - 97, 16, 3.6, 1.8), '#1c0c34'); for (const d of [-3, 4]) { ell(kx + d, gy - 95.4, 1.6, 1.3, '#a8f4ff'); } glow(kx, gy - 95, 10, '#8ce8ff', .7); }
      if (S) { bez([kx - 1, gy - 106], [kx - 10, gy - 122], [kx - 24, gy - 118], [kx - 28 + Math.sin(t * 2) * 3, gy - 102], '#a83458', 5); bez([kx - 1, gy - 107], [kx - 9, gy - 121], [kx - 22, gy - 118], [kx - 26 + Math.sin(t * 2) * 3, gy - 104], A('#ff9cb8', .35), 1.4); }
      const ang = -1.25 * up + .5 * strike - .1, hx = kx + 17 + Math.cos(ang) * 32, hy = gy - 70 + Math.sin(ang) * 32;
      if (D) { curve([kx + 15, gy - 74], [kx + 28, gy - 62 + Math.sin(ang) * 10], [hx, hy], '#8478ac', 8); soft(oval(kx + 15, gy - 74, 10, 9), [kx + 5, gy - 83, 20, 18], '#b4a8d4'); }
      if (D) { turn(hx, hy, ang + .2, () => { curve([-4, 0], [12, 0], [24, 0], '#a87058', 5); soft(rr(20, -13, 15, 26, 5), [20, -13, 15, 26], '#8c80b4', { rim: .45 }); }); }
      if (D) { if (strike > .15) for (let i = 0; i < 11; i++) { const a = -Math.PI * (i / 10), r = (1 - strike) * 70 + 8; spark(ax - 2 + Math.cos(a) * r, gy - 47 + Math.sin(a) * r * .7, 2.4 * strike + .6, '#ffe09c', strike); } }
      // bellows breathing at the right flank
      const bx = m + rx + 34, puff = Math.sin(t * 1.9) * .5 + .5;
      if (S) { bez([bx - 6, gy - 14], [bx - 20, gy - 12], [m + rx, gy - 16], [m + rx - 12, gy - 12], '#a8843c', 7); }
      const lift = 20 + puff * 22;
      if (D) { soft((c) => { c.moveTo(bx - 8, gy - 12); c.bezierCurveTo(bx + 14, gy - 12 - lift, bx + 44, gy - 10 - lift * 1.2, bx + 50, gy - 6 - lift); c.lineTo(bx + 50, gy - 6); c.bezierCurveTo(bx + 30, gy + 4, bx + 8, gy - 2, bx - 8, gy - 12); }, [bx - 8, gy - 60, 58, 60], '#a85868', { rim: .35 }); }
      if (D) { for (let i = 1; i < 4; i++) curve([bx + i * 11 - 4, gy - 9], [bx + i * 12, gy - 12 - lift * (.4 + i * .14)], [bx + i * 13 + 2, gy - 8 - lift * (.5 + i * .15)], A('#3c1440', .55), 2.6); }
      if (D) { curve([bx - 8, gy - 13], [bx + 20, gy - 14 - lift * 1.15], [bx + 58, gy - 9 - lift], '#c88c5c', 6); curve([bx - 8, gy - 10], [bx + 22, gy + 2], [bx + 56, gy - 3], '#c88c5c', 6); }
      // finished work resting where a smith would drop it: shield leaning, sword in the quench barrel, axe in a stump
      const qx = m + rx + 130;
      if (S) { turn(qx + 4, gy - 40, .28, () => { curve([0, -4], [0, -26], [0, -56], '#c8d0f0', 7); curve([-1.6, -8], [-1.6, -28], [-1.4, -52], A('#ffffff', .8), 1.8); curve([-13, -2], [0, -7], [13, -2], GOLD, 5); curve([0, 0], [0, 8], [0, 15], '#6c3c54', 5); gem(0, 24, 8, 10, '#ff8cb8'); glow(0, -34, 30, '#8cd8ff', .45 + .25 * Math.sin(t * 2)); }); }
      if (S) { barrel(qx, gy, 1, '#8c5468'); } if (D) for (let i = 0; i < 3; i++) { const u = (t * .3 + i / 3) % 1; fill(oval(qx - 4 + Math.sin(u * 6 + i) * 6, gy - 46 - u * 34, 4 + u * 8, 4 + u * 6), A('#d8e8ff', .3 * (1 - u))); }
      const sx = ax - 106, sy = gy;
      if (S) { turn(sx + 4, sy - 28, -.24, () => { soft(blob([[-22, -26], [0, -31], [22, -24], [17, 8], [0, 28], [-18, 6]]), [-22, -31, 44, 59], '#4c5ca8', { rim: .45 }); stroke(blob([[-22, -26], [0, -31], [22, -24], [17, 8], [0, 28], [-18, 6]]), '#d8ac54', 3.4); gold(blob([[0, -14], [9, -2], [3, -1], [10, 10], [-2, 4], [-9, 8], [-4, -3]]), [-9, -14, 19, 24]); }); }
    },
  });
})();

// Batch F: 39 drying tree, 40 dream brew, 41 winged lectern, 42 elder scroll, 43 telescope.
(function () {
  const { K, g, PAPER, GOLD, BOOKS, W, Ht, gem, leaf, quill, rune, levitate, sack, bookStack, openBook, lantern, butterfly, frog } = P6;
  const { TAU, R, mix, A, warm, deep, lin, rad, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, wood, gold, lathe, glass, flame, candle } = K;
  const turn = (x, y, a, draw) => { const c = g(); c.save(); c.translate(x, y); c.rotate(a); draw(); c.restore(); };
  const haze = (x, y, rx, ry, col, a) => turn(x, y, 0, () => { g().scale(1, ry / rx); fill(oval(0, 0, rx, rx), rad(0, 0, rx * .2, rx, [[0, A(col, a)], [.65, A(col, a * .66)], [1, A(col, 0)]])); });

  // ============ 39 ingredient shelf: a bare twisted tree hung with everything a potion needs
  H6.push({
    n: 39, name: "Gatherer's Drying Tree", where: 'floor', noHush: true, shapes: [[2, 2], [3, 2], [4, 2], [5, 2]], extra: [128, 128, 150, 48],
    base(h) {
      const m = h.x, gy = h.bot + 40, x0 = h.x0 - 50, x1 = h.x1 + 50, top = h.top - 34;
      shade(m, gy, (x1 - x0) / 2 + 60, 17, .55);
      haze(m, h.top + Ht(h) / 2, (x1 - x0) / 2 + 20, Ht(h) / 2 + 60, '#180a30', .66);
      const limb = (p0, p1, p2, p3, w) => { bez(p0, p1, p2, p3, '#80506a', w); bez([p0[0] - w * .22, p0[1] - w * .22], [p1[0] - w * .22, p1[1] - w * .22], [p2[0] - w * .22, p2[1] - w * .22], [p3[0] - w * .18, p3[1] - w * .18], A('#ffd0b0', .38), w * .22); };
      // leaning trunk on the left, canopy arm sweeping over, a second arm low right
      limb([x0 + 4, gy], [x0 - 52, gy - Ht(h) * .5], [x0 + 22, h.top + 24], [x0 - 4, top + 6], 26);
      limb([x0 - 4, top + 8], [x0 + (x1 - x0) * .24, top - 54], [m + 20, top + 2], [x1 - 16, top - 34], 17);
      limb([x1 - 16, top - 34], [x1 + 26, top - 48], [x1 + 56, top - 8], [x1 + 40, top + 30], 9);
      limb([x0 + (x1 - x0) * .3, top - 22], [x0 + (x1 - x0) * .36, top - 66], [x0 + (x1 - x0) * .5, top - 54], [x0 + (x1 - x0) * .54, top - 82], 7);
      limb([x0 - 6, top + 10], [x0 - 40, top - 10], [x0 - 54, top - 40], [x0 - 38, top - 62], 8);
      for (const d of [-1, 1]) limb([x0 + 6, gy - 22], [x0 + d * 16, gy - 4], [x0 + d * 34, gy - 8], [x0 + d * 52, gy + 5], 11);
      for (const [cx, cy, n] of [[x0 - 38, top - 66, 22], [x0 + (x1 - x0) * .54, top - 86, 18], [x1 + 42, top + 28, 16], [x1 - 16, top - 40, 20]]) for (let i = 0; i < n; i++) leaf(cx + R(-30, 30), cy + R(-18, 18), R(.8, 1.4), R(TAU), ['#4c9c94', '#7c74c0', '#6cc0a0', '#b06ca8'][Math.floor(R(4))]);
      h.x0_ = x0; h.x1_ = x1; h.gy = gy; h.top_ = top;
    },
    life(h, t) {
      const x0 = h.x0_, x1 = h.x1_, gy = h.gy, top = h.top_, w = x1 - x0, m = h.x;
      // hanging stock: each a different thing, on cords of different length
      const HANG = [
        (x, y) => { for (let i = 0; i < 9; i++) leaf(x + Math.sin(i * 2.1) * 7, y + 6 + (i % 3) * 7, .9, 1.57 + Math.sin(i * 3) * .6, '#6cc098'); curve([x - 6, y + 2], [x, y + 5], [x + 6, y + 2], GOLD, 3); },
        (x, y) => { glow(x, y + 16, 26, '#7ce8c0', .6); glass(x, y + 18, 12, '#7ce8c0', t, 0); },
        (x, y) => { sack(x, y + 30, .8, '#b08894'); },
        (x, y) => { for (let i = 0; i < 3; i++) gem(x + (i - 1) * 9, y + 30 - (i % 2) * 8, 9, 22, ['#8ce0f0', '#c8a0ff', '#8ce0f0'][i], (i - 1) * .2); glow(x, y + 18, 24, '#a8d0ff', .55); },
        (x, y) => { stroke((c) => c.arc(x, y + 6, 6, 0, TAU), GOLD, 1.8); soft(rr(x - 13, y + 12, 26, 32, 11), [x - 13, y + 12, 26, 32], '#8cb8d8', { rim: .5 }); glow(x, y + 30, 28, '#ffe078', .55); for (let i = 0; i < 5; i++) spark(x + Math.sin(t * 2 + i * 2) * 8, y + 28 + Math.cos(t * 1.6 + i * 1.7) * 11, 2, '#fff4b0', 1); lathe(x, [[9, y + 10], [11, y + 15]], GOLD); },
        (x, y) => { for (let i = 0; i < 4; i++) { const c = ['#e8a050', '#c85c6c', '#e8c060', '#a86cc0'][i]; soft(oval(x + (i % 2 ? 4 : -4), y + 6 + i * 9, 6.4, 6.4), [x - 11, y + i * 9, 22, 13], c); } },
        (x, y) => { for (let i = -2; i <= 2; i++) { curve([x, y + 4], [x + i * 5, y + 20], [x + i * 7, y + 34 - Math.abs(i) * 3], '#8c7cc0', 2); ell(x + i * 7, y + 34 - Math.abs(i) * 3, 3.6, 5, '#c8a8f0'); } },
      ];
      S5.srand(390 + h.cols);
      const n = Math.min(HANG.length, Math.max(3, Math.floor((w - 20) / 62))), order = P6.shuffled(HANG).slice(0, n);
      const canopy = (u) => top - 20 - Math.sin(u * Math.PI) * 10 - u * 14;
      order.forEach((draw, i) => { const u = (i + .5 + R(-.2, .2)) / n, x = x0 + 16 + u * (w - 32), y0 = canopy(u), len = Math.max(15, h.top - 56 - y0 + R(-4, 12)), sw = Math.sin(t * 1.2 + i * 1.8) * 3; curve([x, y0], [x, y0 + len * .5], [x + sw, y0 + len], A('#e8c374', .8), 1.2); draw(x + sw, y0 + len); });
      lantern(x1 + 40, top + 30, 28, t, 2);
      // gathering baskets, mushrooms and a toad among the roots
      for (const [x, s, col] of [[x1 + 30, 1.1, '#a8784c']]) { for (let i = 0; i < 6; i++) { const bx = x + R(-18, 18) * s, by = gy - 28 * s + R(-8, 2); soft(oval(bx, by, 7 * s, 7 * s), [bx - 7, by - 7, 14, 14], ['#d86c94', '#8cc8e0', '#e8b060', '#a884e0'][i % 4]); } soft(blob([[x - 28 * s, gy - 28 * s], [x, gy - 23 * s], [x + 28 * s, gy - 28 * s], [x + 20 * s, gy], [x - 20 * s, gy]]), [x - 28 * s, gy - 28 * s, 56 * s, 28 * s], col); for (let k = 0; k < 3; k++) curve([x - (24 - k * 2) * s, gy - (20 - k * 7) * s], [x, gy - (14 - k * 7) * s], [x + (24 - k * 2) * s, gy - (20 - k * 7) * s], A('#3c1c30', .4), 1.8); stroke((c) => c.ellipse(x, gy - 28 * s, 24 * s, 20 * s, 0, Math.PI, 0), deep(col, .2), 3.4); }
      for (const [dx, s] of [[36, 1]]) { const x = x0 + dx; lathe(x, [[3 * s, gy - 22 * s], [6 * s, gy]], '#e0d8ec'); soft((c) => { c.moveTo(x - 16 * s, gy - 20 * s); c.bezierCurveTo(x - 13 * s, gy - 42 * s, x + 13 * s, gy - 42 * s, x + 16 * s, gy - 20 * s); c.quadraticCurveTo(x, gy - 15 * s, x - 16 * s, gy - 20 * s); }, [x - 16 * s, gy - 40 * s, 32 * s, 24 * s], '#c85c8c', { rim: .45 }); ell(x - 5 * s, gy - 30 * s, 2.6 * s, 2.2 * s, '#fff0f4'); ell(x + 6 * s, gy - 26 * s, 2 * s, 1.8 * s, '#fff0f4'); glow(x, gy - 24 * s, 30 * s, '#ff9cc8', .45); }
      butterfly(m + Math.sin(t * .5) * w * .52, top - 66 + Math.sin(t * 1.6) * 12, .9, t, 1, '#8cf0c8');
    },
  });

  // ============ 40 second cauldron: a little tripod kettle whose dream-smoke swells into a great cloud
  H6.push({
    n: 40, name: 'Dreambrew Kettle', where: 'floor', noHush: true, shapes: [[2, 1], [2, 2], [3, 2], [4, 2]], extra: [118, 118, 96, 136],
    base(h) {
      const m = h.x, gy = h.bot + 126;
      shade(m, gy, 96, 15, .6);
    },
    life(h, t) {
      const m = h.x, cy = h.top + Ht(h) / 2, rx = W(h) / 2 + 52, ry = Ht(h) / 2 + 42, gy = h.bot + 126, potY = gy - 40;
      // neck of smoke from the pot into the cloud
      const sw = Math.sin(t * .9) * 12;
      const neck = (c) => { c.moveTo(m - 16, potY - 22); c.bezierCurveTo(m - 40 + sw, potY - 52, m + 8 + sw, h.bot + 44, m - 44, h.bot + 8); c.lineTo(m + 46, h.bot + 8); c.bezierCurveTo(m + 40 + sw, h.bot + 46, m - 4 + sw, potY - 48, m + 18, potY - 22); c.closePath(); };
      fill(neck, lin(0, potY - 22, 0, h.bot + 8, [[0, A('#8cf0e0', .85)], [.5, A('#9c78e8', .6)], [1, A('#4c2c84', .62)]]));
      // the cloud: overlapping billows, no two the same size
      S5.srand(400 + h.cols * 5 + h.rows);
      const puffs = []; for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + R(-.14, .14), r = R(24, 46) + (Math.sin(a) < 0 ? 6 : 0); puffs.push([m + Math.cos(a) * (rx - 14) + Math.sin(t * .8 + i * 2) * 4, cy + Math.sin(a) * (ry - 12) + Math.cos(t * .7 + i) * 4, r, a]); }
      const cloud = (k, dy) => (c) => { c.moveTo(m + rx * k, cy + dy); c.ellipse(m, cy + dy, rx * k, ry * k, 0, 0, TAU); for (const [x, y, r] of puffs) { c.moveTo(x + r * k, y + dy); c.arc(x, y + dy, r * k, 0, TAU); } };
      glow(m, cy, rx * 1.5, '#9c70e8', .4);
      fill(cloud(1.1, 0), A('#9c78e0', .3));
      fill(cloud(1, 0), lin(0, cy - ry - 40, 0, cy + ry + 40, [[0, '#c8a0f4'], [.3, '#7c54c0'], [.7, '#4c2c8c'], [1, '#34206c']]));
      clipped(cloud(1, 0), () => { for (const [x, y, r, a] of puffs) { fill(oval(x - r * .2, y - r * .35, r, r * .9), rad(x - r * .35, y - r * .55, r * .05, r, [[0, A('#ffd8ff', Math.sin(a) < 0 ? .6 : .24)], [1, A('#ffd8ff', 0)]])); curve([x - r * .7, y + r * .2], [x, y + r * .85], [x + r * .7, y + r * .15], A('#200c50', .22), 5); } glow(m, cy + ry + 20, rx, '#7cf0d8', .5); });
      haze(m, cy, rx, ry, '#241048', .94);
      clipped(oval(m, cy, rx, ry), () => { for (let i = 0; i < 7; i++) { const a = t * .22 + i * .9, k = .3 + (i % 3) * .24; curve([m + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k], [m + Math.cos(a + .8) * rx * (k + .24), cy + Math.sin(a + .8) * ry * (k + .24)], [m + Math.cos(a + 1.6) * rx * k, cy + Math.sin(a + 1.6) * ry * k], A(i % 2 ? '#c890ff' : '#70e0e0', .16), 9 + (i % 3) * 5); } });
      // dreams drifting around the cloud: moon, fish, key, stars
      const dream = (i, draw) => { const a = t * .24 + i * 1.57, x = m + Math.cos(a) * (rx + 36), y = cy + Math.sin(a) * (ry + 20); glow(x, y, 28, ['#ffe9a0', '#8cf0ff', '#ffc878', '#ff9cd0'][i], .6); turn(x, y, Math.sin(t + i) * .3, draw); };
      dream(0, () => fill((c) => { c.arc(0, 0, 14, -1.2, 2.5); c.bezierCurveTo(-1.6, 3, -.8, -6.6, 5, -13); }, '#fff0c0'));
      dream(1, () => { soft(blob([[-15, 0], [-4, -9], [10, -5], [13, 0], [10, 5], [-4, 9]]), [-15, -9, 28, 18], '#78d8e8'); fill(blob([[11, 0], [22, -9 + Math.sin(t * 6) * 2], [19, 0], [22, 9 + Math.sin(t * 6) * 2]]), '#58b8d8'); ell(-8, -2, 2.2, 2.2, '#10243c'); });
      dream(2, () => { stroke((c) => c.arc(-9, 0, 7, 0, TAU), '#f0c458', 3.4); curve([-2, 0], [7, 0], [17, 0], '#f0c458', 3.4); curve([11, 0], [11, 5], [11, 8], '#f0c458', 3); curve([16, 0], [16, 4], [16, 6], '#f0c458', 3); });
      dream(3, () => { spark(0, 0, 13, '#ffe0f0', 1); spark(13, -10, 6, '#ffffff', .8); spark(-11, 9, 5, '#ffffff', .8); });
      for (let i = 0; i < 20; i++) { const u = (t * .16 + i / 20) % 1; spark(m + Math.sin(u * 7 + i) * (10 + u * 40), potY - 26 - u * (potY - h.bot - 10), 1.8, i % 2 ? '#c8fff0' : '#ffd0f8', Math.sin(u * Math.PI)); }
      // copper kettle on a three-pole tripod
      for (const [dx, lean] of [[-76, -1], [70, 1], [14, .2]]) { curve([m + dx, gy], [m + dx * .5, gy - 52], [m + lean * -8, h.bot + 46], '#8c5c50', dx === 14 ? 5 : 7); curve([m + dx - 2, gy], [m + dx * .5 - 2, gy - 52], [m + lean * -8 - 2, h.bot + 46], A('#ffd0a0', .4), 2); }
      for (let i = 0; i < 5; i++) { turn(m - 30 + i * 15, gy - 3, (i - 2) * .28, () => soft(rr(-17, -4.4, 34, 9, 4.4), [-17, -4, 34, 9], '#8c5058')); flame(m - 24 + i * 12, gy - 6, 6 + (i % 2) * 2, 14 + (i % 3) * 7, t + i * 2.1); }
      glow(m, gy - 12, 70, '#ff9c48', .55);
      soft((c) => { c.moveTo(m - 36, potY - 20); c.bezierCurveTo(m - 56, potY + 8, m - 30, potY + 26, m, potY + 26); c.bezierCurveTo(m + 30, potY + 26, m + 56, potY + 8, m + 36, potY - 20); c.closePath(); }, [m - 48, potY - 20, 96, 46], '#c87c54', { rim: .5 });
      soft(oval(m, potY - 21, 40, 8), [m - 40, potY - 29, 80, 16], '#e0a070', { rim: .45 }); fill(oval(m, potY - 22, 31, 5), '#8cf4d8'); glow(m, potY - 28, 52, '#7cf0d8', .65);
      curve([m - 34, potY - 22], [m, potY - 62], [m + 34, potY - 22], GOLD, 3); curve([m - 32, potY - 4], [m - 26, potY + 12], [m - 8, potY + 20], A('#fff0d0', .65), 3.4);
      for (let i = -2; i <= 2; i++) ell(m + i * 14, potY - 6 + Math.abs(i) * -1.4, 2.2, 2.2, GOLD);
      bookStack(m + 98, gy, 3, 40); candle(m + 98, gy - 27, 14, t, 1, 3.6); sack(m - 104, gy, .95, '#9c8494');
    },
  });

  // ============ 41 book stand: great brass wings spread behind the words the quill sends up
  H6.push({
    n: 41, name: 'Phoenix-Wing Lectern', where: 'floor', noHush: true, shapes: [[2, 1], [2, 2], [3, 2], [4, 2]], extra: [150, 150, 96, 128],
    still: true, accent(h, t) { const m = h.x, gy = h.bot + 120, deskY = h.bot + 46, qx = m + 22 + Math.sin(t * 4.2) * 15, qy = deskY - 22 + Math.sin(t * 8.4) * 2.4; quill(qx, qy, .55 + Math.sin(t * 4.2) * .12, .95, '#ffc890'); glow(qx, qy, 16, '#ffd890', .7); candle(m + 96, gy, 34, t, 2, 5); },
    base(h) {
      const m = h.x, gy = h.bot + 120;
      shade(m, gy, 84, 15, .6);
      haze(m, h.top + Ht(h) / 2, W(h) / 2 + 84, Ht(h) / 2 + 66, '#1c0a34', .7);
    },
    life(h, t) {
      const m = h.x, gy = h.bot + 120, deskY = h.bot + 46, beat = Math.sin(t * 1.1);
      // two wings of long flame-gold feathers curving up around the group
      for (const d of [-1, 1]) {
        const root = [m + d * 30, deskY + 4], tipX = m + d * (W(h) / 2 + 118), tipY = h.top - 44 - beat * 7;
        const arm = (u) => { const q = 1 - u, p1 = [m + d * (W(h) / 2 + 96), deskY + 14], p2 = [m + d * (W(h) / 2 + 128), h.top + Ht(h) * .36]; return [0, 1].map((k) => q * q * q * root[k] + 3 * q * q * u * p1[k] + 3 * q * u * u * p2[k] + u * u * u * [tipX, tipY][k]); };
        glow(arm(.7)[0], arm(.7)[1], 90, '#ff9c58', .26);
        bez(root, [m + d * (W(h) / 2 + 96), deskY + 14], [m + d * (W(h) / 2 + 128), h.top + Ht(h) * .36], [tipX, tipY], '#b8484c', 16);
        for (const [count, size, wid, back] of [[17, 1.3, 1, true], [13, .72, .9, false]]) for (let i = count; i >= 1; i--) {
          const u = i / count, [x, y] = arm(u), len = (30 + Math.sin(u * 2.7) * 38) * size, a = (d > 0 ? 0 : Math.PI) + d * ((back ? .8 : 1.05) - u * 2) + Math.sin(t * 1.4 + i * .5) * .05 * d;
          turn(x, y, a, () => { const col = back ? mix('#b83c64', '#f08c48', u) : mix('#e8784c', '#ffd878', u), w = 17 * wid; soft((c) => { c.moveTo(-10, 0); c.bezierCurveTo(len * .1, -w, len * .75, -w * .8, len, 2); c.bezierCurveTo(len * .72, w * .65, len * .2, w * .8, -10, 0); }, [-10, -w, len + 10, w * 1.8], col, { rim: .36 }); curve([-4, 0], [len * .45, -2], [len * .9, 1.6], A('#fff0c0', .5), 1.4); });
        }
        bez(root, [m + d * (W(h) / 2 + 96), deskY + 14], [m + d * (W(h) / 2 + 128), h.top + Ht(h) * .36], [tipX, tipY], A('#ffd878', .8), 3.4);
        for (const u of [.3, .55, .8]) { const [x, y] = arm(u); gem(x, y + 7, 9, 14, '#ff7c9c'); glow(x, y, 18, '#ff9cb0', .55); }
      }
      // ink from the quill rising as living script
      if (!h.still) { for (let k = 0; k < 3; k++) { const pts = [[m + (k - 1) * 20, deskY - 22], [m + (k - 1) * (W(h) * .5 + 60) + Math.sin(t + k * 2) * 18, h.bot - 10], [m + (1 - k) * W(h) * .34 + Math.cos(t * .8 + k) * 22, h.top - 6], [m + (k - 1) * W(h) * .4, h.top - 52]]; bez(pts[0], pts[1], pts[2], pts[3], A(['#8cb8ff', '#c890ff', '#ffc878'][k], .28), 3.4); for (let i = 0; i < 6; i++) { const u = (t * .12 + i / 6 + k * .06) % 1, q = 1 - u, x = q * q * q * pts[0][0] + 3 * q * q * u * pts[1][0] + 3 * q * u * u * pts[2][0] + u * u * u * pts[3][0], y = q * q * q * pts[0][1] + 3 * q * q * u * pts[1][1] + 3 * q * u * u * pts[2][1] + u * u * u * pts[3][1]; rune(x, y, i * 3 + k * 7, 13 + (i % 3) * 2, A('#fff0d0', Math.sin(u * Math.PI))); } } }
      // carved stem on curled feet
      for (const d of [-1, 1]) bez([m, gy - 22], [m + d * 22, gy - 24], [m + d * 40, gy - 4], [m + d * 56, gy - 3], '#8c5464', 11);
      lathe(m, [[15, deskY + 10], [7, deskY + 22], [12, gy - 40], [9, gy - 28], [18, gy - 8], [14, gy - 2]], '#8c5464');
      gold(oval(m, deskY + 24, 13, 6), [m - 13, deskY + 18, 26, 12]); gem(m, gy - 30, 12, 18, '#8ce0f0');
      // the open book and its busy quill
      wood((c) => { c.moveTo(m - 70, deskY - 2); c.quadraticCurveTo(m, deskY - 12, m + 70, deskY - 2); c.lineTo(m + 58, deskY + 13); c.quadraticCurveTo(m, deskY + 6, m - 58, deskY + 13); c.closePath(); }, [m - 70, deskY - 12, 140, 26], '#8c5464');
      openBook(m, deskY - 2, 2.05, t);
      if (!h.still) { const qx = m + 22 + Math.sin(t * 4.2) * 15, qy = deskY - 22 + Math.sin(t * 8.4) * 2.4; quill(qx, qy, .55 + Math.sin(t * 4.2) * .12, .95, '#ffc890'); glow(qx, qy, 16, '#ffd890', .7); }
      const ix = m - 94; lathe(ix, [[8, gy - 26], [16, gy - 12], [14, gy]], '#4c3c84'); ell(ix, gy - 26, 8, 3, '#150830');
      if (!h.still) { candle(m + 96, gy, 34, t, 2, 5); }
    },
  });

  // ============ 42 elder scroll: one tall ribbon of vellum twisting between two unlike rollers
  H6.push({
    n: 42, name: 'The Elder Scroll', where: 'float', noHush: true, shapes: [[1, 2], [1, 4], [2, 3], [3, 3], [4, 4], [5, 5]], extra: [112, 112, 100, 108],
    still: true, accent(h, t) { const m = h.x, top = h.top - 30, bot = h.bot + 34, hw = W(h) / 2 + 26, tall = bot - top; for (let i = 0; i < 4; i++) { const u = (t * .1 + i / 4) % 1, side = i % 2 ? 1 : -1, x = m + side * (hw + 18 + Math.sin(u * 6 + i) * 22), y = bot - u * (tall + 40), a = Math.sin(u * Math.PI); glow(x, y, 13, '#ffd078', a * .6); rune(x, y, i * 7 + 2, 14, A('#ffe9b0', a * .9)); } candle(m + hw + 56, top + .6 * tall + Math.sin(t * 1.2 + 2) * 7, 22, t, 2, 4.4); },
    base() {},
    life(h, t) {
      const m = h.x, top = h.top - 30, bot = h.bot + 34, hw = W(h) / 2 + 26, tall = bot - top;
      const sway = (v) => Math.sin(v * 4.6 + t * .9) * 17;
      const wide = (v) => hw + Math.sin(v * 7 - .6) * 9;
      glow(m, (top + bot) / 2, Math.max(hw * 2, tall * .6), '#ffd078', .22);
      const sheet = (c) => { c.moveTo(m - wide(0) + sway(0), top); for (let i = 1; i <= 30; i++) { const v = i / 30; c.lineTo(m - wide(v) + sway(v), top + v * tall); } for (let i = 30; i >= 0; i--) { const v = i / 30; c.lineTo(m + wide(v + .13) + sway(v), top + v * tall); } c.closePath(); };
      soft(sheet, [m - hw - 26, top, hw * 2 + 52, tall], '#e0c498', { rim: .22, cool: .28 });
      clipped(sheet, () => {
        for (let i = 0; i < 5; i++) { const v = (i + .5) / 5; fill(oval(m + sway(v), top + v * tall, hw * 1.5, 18), rad(m + sway(v), top + v * tall, 4, hw * 1.5, [[0, A(i % 2 ? '#fff0d0' : '#8c5c70', .34)], [1, A('#8c5c70', 0)]])); }
        for (const d of [-1, 1]) fill(sheet, lin(m + d * hw * 1.05, 0, m + d * hw * .45, 0, [[0, A('#5c2c4c', .5)], [1, A('#5c2c4c', 0)]]));
        // columns of glowing runes down both margins, script across
        S5.srand(420 + h.cols + h.rows);
        for (let y = top + 14, i = 0; y < bot - 8; y += 17, i++) { const v = (y - top) / tall, s = sway(v), lit_ = .5 + .5 * Math.sin(t * 1.8 - i * .5); for (const d of [-1, 1]) rune(m + s + d * (wide(v) - 13), y, i * 5 + (d > 0 ? 2 : 0), 13, A('#7c2c5c', .5 + .45 * lit_)); let x = m + s - wide(v) + 26; const end = m + s + wide(v) - 26; while (x < end - 5) { const w = Math.min(R(6, 17), end - x); curve([x, y + R(-2, 2)], [x + w / 2, y - R(0, 5)], [x + w, y + R(-2, 2)], A('#6c3464', .34), 1.5); x += w + R(4, 7); } }
      });
      haze(m, h.top + Ht(h) / 2, W(h) / 2 + 22, Ht(h) / 2 + 18, '#4c2444', .5);
      // great seal circle burnt into the top margin
      const sy = top + 20, sx = m + sway(.05); stroke(oval(sx, sy, 17, 15), A('#8c2c4c', .8), 2.2); for (let i = 0; i < 3; i++) { const a = t * .5 + i * TAU / 3; curve([sx, sy], [sx + Math.cos(a) * 10, sy + Math.sin(a) * 9], [sx + Math.cos(a + .7) * 15, sy + Math.sin(a + .7) * 13], A('#8c2c4c', .8), 2); }
      // rollers: gilded, tilted, ends unlike (dragon-bone knob above, crystal below)
      for (const [v, a, kind] of [[0, -.13, 0], [1, .1, 1]]) {
        const x = m + sway(v) + (kind ? 8 : -6), y = top + v * tall, len = wide(v) + 24;
        turn(x, y, a, () => {
          soft(rr(-len, -13, len * 2, 26, 13), [-len, -13, len * 2, 26], '#d0a878', { rim: .5 });
          curve([-len + 10, -7], [0, -9], [len - 10, -7], A('#fff4dc', .75), 3);
          for (const d of [-1, 1]) { lathe(d * (len + 4), [[7, -12], [10, 0], [7, 12]], GOLD); if (kind) { glow(d * (len + 20), 0, 26, '#8ce8ff', .7); gem(d * (len + 12), 3, 14, 24, '#9ce8f8', d * 1.57); } else { soft(blob([[d * (len + 12), -7], [d * (len + 28), -13], [d * (len + 34), -2], [d * (len + 24), 9], [d * (len + 12), 7]]), [d < 0 ? -len - 34 : len + 12, -13, 22, 22], '#e8dcc8'); ell(d * (len + 24), -3, 2.6, 2.6, '#c8487c'); } }
        });
      }
      const rx_ = m + sway(1) + 8 - wide(1) * .5; bez([rx_, bot + 8], [rx_ - 12, bot + 34], [rx_ + 10 + Math.sin(t * 1.4) * 5, bot + 50], [rx_ - 4 + Math.sin(t * 1.4) * 9, bot + 76], '#c84064', 9); const sealX = rx_ - 4 + Math.sin(t * 1.4) * 9; soft(oval(sealX, bot + 80, 12, 12), [sealX - 12, bot + 68, 24, 24], '#b83058', { rim: .4 }); rune(sealX, bot + 80, 11, 13, '#ffd8c8');
      // words escaping and spiralling away
      if (!h.still) { for (let i = 0; i < 12; i++) { const u = (t * .1 + i / 12) % 1, side = i % 2 ? 1 : -1, x = m + side * (hw + 18 + Math.sin(u * 6 + i) * 22), y = bot - u * (tall + 40); glow(x, y, 13, '#ffd078', Math.sin(u * Math.PI) * .5); rune(x, y, i * 7 + 3, 12 + (i % 4) * 2, A('#ffe9b0', Math.sin(u * Math.PI))); } }
      if (!h.still) { for (const [dx, dy, ph] of [[hw + 56, .6, 2]]) { const y = top + dy * tall + Math.sin(t * 1.2 + ph) * 7; candle(m + dx, y, 22, t, ph, 4.4); } }
      levitate(m, bot + 20, hw * 1.5, t, '#ffd078');
    },
  });

  // ============ 43 telescope: a brass star-glass throwing its view wide into the air
  H6.push({
    n: 43, name: "Stargazer's Telescope", where: 'floor', noHush: true, shapes: [[2, 1], [2, 2], [3, 2], [4, 2]], extra: [196, 96, 104, 62],
    still: true, accent(h, t) { const m = h.x + 6, cy = h.top + Ht(h) / 2, rx = W(h) / 2 + 52, ry = Ht(h) / 2 + 50, gy = h.bot + 54, tx = h.x0 - 112; for (let i = 0; i < 8; i++) { const j = i * 9 + 3, a = j * 2.399, k = Math.sqrt((j * .618) % 1); spark(m + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, 1.7, '#ffffff', Math.max(0, Math.sin(t * 1.3 + i * 2.1)) * .9); } candle(tx - 58, gy - 36, 12, t, 3, 3.4); },
    base(h) {
      const gy = h.bot + 54, tx = h.x0 - 112;
      shade(tx, gy, 74, 14, .6);
      shade(h.x, gy, W(h) / 2 + 40, 12, .3);
    },
    life(h, t) {
      const m = h.x + 6, cy = h.top + Ht(h) / 2, rx = W(h) / 2 + 52, ry = Ht(h) / 2 + 50, gy = h.bot + 54, tx = h.x0 - 112;
      const mouth = [h.x0 - 62, h.bot - 20];
      // cone of light from the lens opening into the viewed sky
      const cone = (c) => { c.moveTo(mouth[0] - 4, mouth[1] - 18); c.quadraticCurveTo(m - rx * .8, cy - ry * 1.06, m, cy - ry); c.lineTo(m, cy + ry); c.quadraticCurveTo(m - rx * .76, cy + ry * 1.02, mouth[0] + 8, mouth[1] + 14); c.closePath(); };
      fill(cone, lin(mouth[0], mouth[1], m, cy, [[0, A('#fff0c0', .6)], [.35, A('#8ca8ff', .25)], [1, A('#4c58c0', .1)]]));
      haze(m, cy, rx + 22, ry + 18, '#4c6cd0', .5); haze(m, cy, rx, ry, '#0c0830', .97);
      clipped(oval(m, cy, rx, ry), () => {
        for (let i = 0; i < 5; i++) haze(m + Math.cos(i * 2.2 + t * .05) * rx * .6, cy + Math.sin(i * 2.2 + t * .05) * ry * .6, rx * .5, ry * .34, ['#a04cc0', '#2c8cc8', '#c86090'][i % 3], .24);
        for (let i = 0; i < 70; i++) { const a = i * 2.399, k = Math.sqrt((i * .618) % 1); spark(m + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, .8 + (i % 4) * .35, '#e8f0ff', .3 + .5 * Math.max(0, Math.sin(t * 1.5 + i * 2.3))); }
        if (!h.still) { const s = (t * .22) % 2; if (s < .7) { const x = m - rx + s * rx * 2.6, y = cy - ry * .9 + s * ry * .9; curve([x - 40, y - 13], [x - 20, y - 6], [x, y], A('#ffffff', .6), 2); spark(x, y, 5, '#fff', 1); } }
      });
      // brass view-rings, broken arcs turning at different speeds
      for (const [k, sp, w, len] of [[1.04, .12, 3.6, 2.5], [1.12, -.09, 2, 1.7], [.98, .2, 1.4, 1.1]]) for (let i = 0; i < 2; i++) { const a = t * sp + i * Math.PI + k * 3; stroke((c) => c.ellipse(m, cy, rx * k, ry * k, 0, a, a + len), A('#e8c374', .85), w); spark(m + Math.cos(a + len) * rx * k, cy + Math.sin(a + len) * ry * k, 4.4, '#fff4c0', .9); }
      for (const [k, a, r, col, ringed] of [[1.2, -2.2, 13, '#e89060', true], [1.18, -.5, 9, '#78c8e0', false], [1.2, .7, 15, '#a884e0', false]]) { const an = a + Math.sin(t * .18 + a) * .16, x = m + Math.cos(an) * rx * k, y = cy + Math.sin(an) * ry * k; glow(x, y, r * 2.6, col, .5); soft(oval(x, y, r, r), [x - r, y - r, r * 2, r * 2], col, { rim: .55, cool: .4 }); if (ringed) stroke((c) => c.ellipse(x, y, r * 1.8, r * .55, -.3, -.2, Math.PI + .5), '#ffe0a8', 2.4); }
      // tripod and tube
      const px = tx + 6, py = gy - 66, ang = Math.atan2(mouth[1] - py, mouth[0] - px) + Math.sin(t * .35) * .02;
      for (const [dx, w] of [[-42, 8], [40, 8], [6, 6]]) { curve([px, py + 6], [px + dx * .4, py + 34], [px + dx, gy], '#8c5464', w); curve([px - 2, py + 6], [px + dx * .4 - 2, py + 34], [px + dx - 2, gy], A('#ffd0b0', .4), 2.2); gold(oval(px + dx, gy, 6, 3.4), [px + dx - 6, gy - 3, 12, 7]); }
      const dist = Math.hypot(mouth[0] - px, mouth[1] - py);
      turn(px, py, ang, () => {
        const seg = (x0, x1, r, col) => soft(rr(x0, -r, x1 - x0, r * 2, r * .35), [x0, -r, x1 - x0, r * 2], col, { rim: .45 });
        seg(-46, -30, 8, '#5c4488'); seg(-32, 6, 13, '#c88c58'); seg(4, dist * .62, 17, '#6c4c94'); seg(dist * .62 - 2, dist, 21, '#c88c58'); seg(dist - 4, dist + 9, 25, '#d9ab55');
        for (const x of [-30, 4, dist * .36, dist * .62]) seg(x - 3, x + 4, x < 5 ? 15 : 22, '#e8c374');
        curve([-26, -8], [20, -11], [dist - 8, -13], A('#fff4d0', .65), 3);
        ell(dist + 9, 0, 6, 22, '#d8f0ff'); glow(dist + 12, 0, 42, '#fff0c0', .7);
      });
      gold(oval(px, py, 11, 11), [px - 11, py - 11, 22, 22]); ell(px, py, 4.4, 4.4, '#8ce0f0');
      // celestial globe and charts at the astronomer's feet
      const gx = h.x1 + 56; lathe(gx, [[6, gy - 26], [4, gy - 12], [17, gy - 3], [15, gy]], '#8c5464'); soft(oval(gx, gy - 50, 24, 24), [gx - 24, gy - 74, 48, 48], '#4c5cb0', { rim: .5 }); for (let i = 0; i < 3; i++) { const u = ((t * .12 + i / 3) % 1) * Math.PI; stroke((c) => c.ellipse(gx, gy - 50, Math.max(1, Math.abs(Math.cos(u)) * 24), 24, 0, 0, TAU), A('#c8d8ff', .35), 1.2); } for (let i = 0; i < 7; i++) spark(gx + Math.sin(i * 2.4) * 17, gy - 50 + Math.cos(i * 3.1) * 17, 2, '#ffe9a0', .9); stroke((c) => c.ellipse(gx, gy - 50, 31, 31, 0, -.9, 2.4), '#e8c374', 3);
      bookStack(tx - 58, gy, 4, 40); if (!h.still) candle(tx - 58, gy - 36, 12, t, 3, 3.4);
      soft(blob([[tx + 40, gy - 2], [tx + 82, gy - 8], [tx + 88, gy + 3], [tx + 46, gy + 8]]), [tx + 40, gy - 8, 48, 16], PAPER); stroke(oval(tx + 64, gy, 9, 4), A('#6c3c78', .7), 1.2);
    },
  });
})();

// ============ the open-air set: small pieces that belong in the sky. They fit single icons and short rows, are painted
// once (still) with one cheap moving touch, and are the only ones allowed to repeat (re-coloured) when a crowded desktop
// has used every other piece
(function () {
  const { K, g, WOOD, PAPER, GOLD, BOOKS, W, Ht, rune, quill, book, levitate } = P6;
  const lerp = (a, b, u) => a + (b - a) * u;
  const { TAU, R, mix, A, warm, deep, lin, rad, fill, stroke, clipped, oval, rr, poly, blob, ell, curve, bez, glow, spark, shade, soft, gold, lathe, flame } = K;
  const pick = (a) => a[Math.floor(R(a.length)) % a.length];
  const mid = (h) => (h.top + h.bot) / 2;
  const sky = { where: 'float', still: true, repeat: true, small: true, noHush: false, base() {} };
  const at = (P, u) => { const v = 1 - u; return [v * v * v * P[0][0] + 3 * v * v * u * P[1][0] + 3 * v * u * u * P[2][0] + u * u * u * P[3][0], v * v * v * P[0][1] + 3 * v * v * u * P[1][1] + 3 * v * u * u * P[2][1] + u * u * u * P[3][1]]; };
  const wax = (x, y, hh, w) => { lathe(x, [[w, y - hh], [w * 1.05, y - hh * .4], [w, y]], '#e8d4bc', { shine: .6 }); curve([x - w * .5, y - hh], [x - w * .6, y - hh * .8], [x - w * .5, y - hh * .66], '#fdeed8', w * .45); ell(x, y - hh, w, w * .32, '#fff4dc'); };

  // ---- 44 sky lanterns: paper lanterns drifting round the group, lit from inside
  const LANT = ['#e8743c', '#d8506c', '#e8a03c', '#8c64d0', '#3ca0b4', '#c8487c'];
  const lanterns = (h) => { const x0 = h.x0, x1 = h.x1, m = h.x, top = h.top, bot = h.bot, cy = mid(h);
    return [[x0 - 26, top + 22, 1], [x0 - 46, cy + 30, .78], [x1 + 30, top + 36, .92], [x1 + 44, bot - 16, .72], [m + 30, top - 30, .8], [m - 40, top - 20, .62]]; };
  function lantern(x, y, s, col) {
    glow(x, y, 46 * s, '#ffa850', .5);
    curve([x, y - 19 * s], [x + 1, y - 24 * s], [x, y - 27 * s], A(GOLD, .7), 1.4 * s);
    const body = (c) => c.roundRect(x - 13 * s, y - 16 * s, 26 * s, 32 * s, 11 * s);
    soft(body, [x - 13 * s, y - 16 * s, 26 * s, 32 * s], col, { rim: .4 });
    fill(body, rad(x - 2 * s, y - 1 * s, 1, 17 * s, [[0, A('#fff4c8', .9)], [.45, A(warm(col, .6), .55)], [1, A(col, 0)]]));
    for (const d of [-.55, 0, .55]) curve([x + d * 11 * s, y - 15 * s], [x + d * 15 * s, y], [x + d * 11 * s, y + 15 * s], A(deep(col, .45), .45), 1.2 * s);
    gold(rr(x - 7 * s, y - 19 * s, 14 * s, 4.4 * s, 2 * s), [x - 7 * s, y - 19 * s, 14 * s, 4.4 * s]);
    gold(rr(x - 8 * s, y + 15 * s, 16 * s, 4.4 * s, 2 * s), [x - 8 * s, y + 15 * s, 16 * s, 4.4 * s]);
    curve([x, y + 19 * s], [x + 1.5 * s, y + 24 * s], [x - .5 * s, y + 30 * s], deep(col, .3), 2.4 * s);
  }
  H6.push(Object.assign({}, sky, {
    n: 44, name: 'Sky Lanterns', shapes: [[1, 1], [2, 1], [1, 2], [2, 2], [3, 1]], extra: [66, 66, 60, 12],
    life(h) { const cols = [pick(LANT), pick(LANT), pick(LANT)]; h.lant = lanterns(h).map((p, i) => [...p, cols[i % 3]]); for (const [x, y, s, c] of h.lant) lantern(x, y, s, c); },
    accent(h, t) { (h.lant || lanterns(h)).forEach(([x, y, s], i) => { glow(x, y, 30 * s, '#ffd080', .16 + .12 * Math.sin(t * 2.3 + i * 1.9)); const u = (t * .25 + i * .37) % 1; if (i < 3) spark(x + Math.sin(u * 9 + i) * 4, y - 24 * s - u * 40, 1.3 * (1 - u), '#ffd890', 1 - u); }); },
  }));

  // ---- 45 candle halo: a slow ring of floating candles on little gold dishes
  const halo = (h) => { const n = 7 + Math.min(3, h.cols), rx = W(h) / 2 + 44, ry = Ht(h) / 2 + 38, out = [];
    for (let i = 0; i < n; i++) { const a = i / n * TAU + .35, sy = Math.sin(a); out.push([h.x + Math.cos(a) * rx, mid(h) + sy * ry + 14, sy < 0 ? .78 : 1, i]); }
    return out.sort((p, q) => p[1] - q[1]); };
  H6.push(Object.assign({}, sky, {
    n: 45, name: 'Candle Halo', shapes: [[1, 1], [2, 1], [2, 2], [3, 1], [3, 2]], extra: [58, 58, 84, 52],
    life(h) {
      stroke(oval(h.x, mid(h) + 14, W(h) / 2 + 44, Ht(h) / 2 + 38), A('#ffd890', .14), 3);
      for (const [x, y, s, i] of halo(h)) { const hh = R(18, 30) * s; (h.hh = h.hh || [])[i] = hh; glow(x, y - hh, 40 * s, '#ffab50', .35); soft(oval(x, y + 2 * s, 11 * s, 3.6 * s), [x - 11 * s, y - 2 * s, 22 * s, 8 * s], '#b48a48', { rim: .5 }); wax(x, y, hh, 4.4 * s); }
    },
    accent(h, t) { for (const [x, y, s, i] of halo(h)) flame(x, y - (h.hh ? h.hh[i] : 24 * s) - 1, 9 * s, t, i * 1.7); },
  }));

  // ---- 46 star cloud: the icons rest on a soft lilac cloud with a sleeping crescent moon at one end (any row length)
  const crescent = (x, y, r) => { const pts = []; for (let i = 0; i <= 16; i++) { const a = Math.PI * (.62 + i / 16 * .76); pts.push([x + Math.cos(a) * r * -1, y + Math.sin(a) * r]); } for (let i = 16; i >= 0; i--) { const a = Math.PI * (.5 + i / 16); pts.push([x + r * .5 - Math.cos(a) * r * .78 - r * .5, y + Math.sin(a) * r * .86]); } return poly(pts); };
  H6.push(Object.assign({}, sky, {
    n: 46, name: 'Star Cloud', shapes: [[1, 1], [2, 1], [4, 1], [6, 1], [3, 2]], extra: [70, 70, 30, 40],
    base(h) {
      const x0 = h.x0 - 36, x1 = h.x1 + 36, y = h.bot + 4, tint = pick(['#a898d8', '#b8a0d0', '#98a8e0', '#c4a0c8']);
      glow((x0 + x1) / 2, y + 6, (x1 - x0) * .6, '#9c8cff', .25);
      // one merged cloud per layer (all puffs in one path), lit from above, never a row of bubbles
      for (const [dy, col, sz] of [[-13, deep(tint, .28), .8], [4, tint, 1]]) {
        const puffs = []; for (let x = x0; x <= x1; x += 22 + R(10)) { const e = x - x0 < 30 || x1 - x < 30; puffs.push([x, y + dy + R(-3, 3) + (e ? 5 : 0), (24 + R(10)) * sz * (e ? .8 : 1), (15 + R(8)) * sz * (e ? .8 : 1)]); }
        const cloud = (c) => { for (const [x, yy, rx, ry] of puffs) { c.moveTo(x + rx, yy); c.ellipse(x, yy, rx, ry, 0, 0, TAU); } };
        fill(cloud, lin(0, y + dy - 24, 0, y + dy + 22, [[0, mix(col, '#ffffff', .32)], [.5, col], [1, deep(col, .38)]]));
        clipped(cloud, () => { for (const [x, yy, rx, ry] of puffs) ell(x - rx * .18, yy - ry * .42, rx * .62, ry * .38, A('#ffffff', .1)); fill(rr(x0 - 40, y + dy + 10, x1 - x0 + 80, 30, 0), A(deep(col, .5), .25)); });
      }
      h.stars = []; for (let x = x0 + 14; x < x1 - 8; x += 34 + R(30)) h.stars.push([x, y + R(-8, 12)]);
      for (const [sx, sy] of h.stars) spark(sx, sy, 1.4, '#fff4d0', .55);
      const flip = R() < .5, mx = flip ? x0 - 2 : x1 + 2, my = y - 30; h.moon = [mx, my];
      glow(mx, my, 54, '#ffe0a0', .45); fill(crescent(mx, my, 22), lin(mx - 22, my - 22, mx + 10, my + 22, [[0, '#fff6d8'], [.5, '#f0d088'], [1, '#c89850']]));
      curve([mx - 14, my - 2], [mx - 11, my + 1], [mx - 8, my - 1], A('#7c5030', .8), 1.4);
    },
    life() {},
    accent(h, t) { (h.stars || []).forEach(([x, y], i) => { if (i % 2) return; const tw = .5 + .5 * Math.sin(t * 1.8 + i * 1.7); spark(x, y, 1 + 1.4 * tw, '#fff6dc', .3 + .6 * tw); }); if (h.moon) glow(h.moon[0], h.moon[1], 40, '#ffe8b0', .12 + .08 * Math.sin(t * .9)); },
  }));

  // ---- 47 book flock: open books flapping round the group like birds, a few loose pages
  function flyer(x, y, s, a, col, open) {
    const c = g(); c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s);
    for (const d of [-1, 1]) {
      const cov = poly([[0, 2], [d * 24, -10 * open - 2], [d * 27, 6 - 6 * open], [0, 9]]);
      soft(cov, [d < 0 ? -27 : 0, -12, 27, 21], col, { rim: .3 });
      fill(poly([[0, 1], [d * 21, -10 * open], [d * 23, 3 - 6 * open], [0, 6]]), lin(0, -10, d * 20, 4, [[0, '#fff6e4'], [1, PAPER]]));
      for (let k = 1; k <= 3; k++) curve([d * 4, 2 + k * .2], [d * (6 + k * 4), -2 * open - k], [d * (8 + k * 4), 2 - 4 * open + k], A('#8c6460', .35), .8);
    }
    soft(rr(-2.4, -1, 4.8, 11, 2), [-2.4, -1, 4.8, 11], deep(col, .3));
    c.restore();
  }
  const flock = (h) => { const x0 = h.x0, x1 = h.x1, m = h.x, top = h.top;
    return [[x0 - 34, top + 22, .9, -.25, 1], [x0 - 10, top - 26, .7, -.1, .3], [m + 22, top - 40, .78, .08, .8], [x1 + 18, top - 14, .72, .18, .1], [x1 + 38, mid(h) + 18, .62, .3, .6]]; };
  H6.push(Object.assign({}, sky, {
    n: 47, name: 'Book Flock', shapes: [[1, 1], [2, 1], [3, 1], [2, 2]], extra: [64, 64, 64, 20],
    life(h) {
      for (const [x, y, s, a, o] of flock(h)) { glow(x, y + 6, 30 * s, '#b89cff', .25); flyer(x, y, s * 1.2, a, pick(BOOKS), o); }
      for (const [x, y, a] of [[h.x0 - 40, h.bot - 20, .5], [h.x1 + 22, h.bot - 4, -.4]]) { const c = g(); c.save(); c.translate(x, y); c.rotate(a); soft(rr(-7, -9, 14, 18, 1.5), [-7, -9, 14, 18], PAPER, { cool: .1 }); for (let k = -5; k < 7; k += 3.4) curve([-4, k], [0, k - .6], [4, k], A('#8c6460', .45), .8); c.restore(); }
    },
    accent(h, t) { flock(h).forEach(([x, y, s], i) => { const u = (t * .3 + i * .21) % 1; if (i % 2 === 0) spark(x + Math.sin(t + i) * 6, y + 14 * s + u * 26, 1.2 * (1 - u), '#d8c4ff', 1 - u); }); },
  }));

  // ---- 48 inkwell ribbon: a floating inkwell pours a ribbon of glowing words under the icons up to a writing quill
  const inkPath = (h) => { const ix = h.x0 - 28, iy = h.bot + 2; return [[ix + 4, iy - 40], [h.x0 + 6, h.bot + 34], [h.x1 - 6, h.bot + 34], [h.x1 + 30, h.top + 30]]; };
  H6.push(Object.assign({}, sky, {
    n: 48, name: 'Inkwell Ribbon', shapes: [[1, 1], [2, 1], [3, 1], [4, 1]], extra: [62, 62, 40, 44],
    life(h) {
      const ix = h.x0 - 28, iy = h.bot + 2, P = inkPath(h), ink = pick(['#3c2c7c', '#2c3c7c', '#5c2c6c']);
      const path = (c) => { c.moveTo(...P[0]); c.bezierCurveTo(...P[1], ...P[2], ...P[3]); };
      glow(ix, iy - 20, 46, '#8c6cff', .35);
      stroke(path, A(ink, .85), 9); stroke(path, A('#b89cff', .35), 3);
      for (let i = 1; i < 9; i++) { const [x, y] = at(P, i / 9.5); rune(x, y - 1, i * 3 + h.cols, 11, A('#f0e0ff', .85)); }
      shade(ix, iy + 14, 30, 6, .3);
      lathe(ix, [[9, iy - 44], [10, iy - 36], [22, iy - 24], [25, iy - 9], [20, iy]], deep(ink, .2), { shine: .5 });
      fill(rr(ix - 22, iy - 22, 44, 14, 6), A(ink, .5)); curve([ix - 15, iy - 30], [ix - 19, iy - 16], [ix - 12, iy - 6], A('#ffffff', .55), 2.4);
      gold(rr(ix - 11, iy - 47, 22, 6, 2), [ix - 11, iy - 47, 22, 6]);
      quill(P[3][0], P[3][1], .55, 1.2);
    },
    accent(h, t) { const P = inkPath(h), u = (t * .12) % 1, [x, y] = at(P, u); glow(x, y, 20, '#c8a8ff', .45 * Math.sin(u * Math.PI)); spark(P[3][0], P[3][1], 1.4 + Math.sin(t * 6) * .6, '#fff0c8', .9); },
  }));

  // ---- 49 spell ribbon: a long parchment ribbon of runes waving under a row, both ends rolled up
  const wave = (h, x) => h.bot + 12 + Math.sin((x - h.x0) / 70) * 6;
  H6.push(Object.assign({}, sky, {
    n: 49, name: 'Spell Ribbon', shapes: [[3, 1], [6, 1], [10, 1]], extra: [50, 50, 10, 40],
    life(h) {
      const x0 = h.x0 - 26, x1 = h.x1 + 26, hw = 11, tint = pick([PAPER, '#e8d8f0', '#f0e4c8']), up = [], dn = [];
      for (let x = x0; x <= x1 + .1; x += 8) { up.push([x, wave(h, x) - hw]); dn.push([x, wave(h, x) + hw]); }
      const band = poly(up.concat(dn.reverse()));
      glow((x0 + x1) / 2, wave(h, h.x) + 6, (x1 - x0) * .55, '#ffd890', .18);
      soft(band, [x0, h.bot, x1 - x0, 36], tint, { rim: .3, cool: .15 });
      clipped(band, () => { for (let x = x0; x < x1; x += 140) fill(rr(x + 50, h.bot - 20, 50, 70, 0), A('#3c2050', .08)); });
      stroke(poly(up.slice(1, -1).concat(up.slice(1, -1).reverse())), A('#c89850', .7), 1.4);
      for (let x = x0 + 22, i = 0; x < x1 - 16; x += 26, i++) rune(x, wave(h, x), i + h.cols, 12, A('#6c3c78', .85));
      for (const [x, d] of [[x0, -1], [x1, 1]]) { const y = wave(h, x); soft(oval(x + d * 4, y, 9, hw + 3), [x - 9, y - hw - 3, 18, 2 * hw + 6], deep(tint, .12)); stroke(oval(x + d * 4, y, 4.4, 6), A('#8c6460', .55), 1.2); }
    },
    accent(h, t) { const x0 = h.x0 - 26, len = h.x1 - h.x0 + 52, x = x0 + ((t * 70) % (len + 200)) - 100; if (x > x0 && x < x0 + len) glow(x, wave(h, x), 24, '#ffe0a0', .4); for (let i = 0; i < 3; i++) { const u = (t * .2 + i / 3) % 1, px = x0 + len * ((i * .37 + .2) % 1); spark(px, wave(h, px) - 14 - u * 30, 1.2 * (1 - u), '#ffe8b8', 1 - u); } },
  }));

  // ---- 50 paper cranes: folded cranes circling the group on a faint trail of light
  function crane(x, y, s, dir, col) {
    const c = g(); c.save(); c.translate(x, y); c.scale(s * dir, s);
    const face = (pts, k) => fill(poly(pts), k);
    face([[-1, -3], [9, -3], [12, -27]], deep(col, .22));                      // far wing, behind
    face([[-4, -1], [-11, 1], [-26, -19], [-23, -20]], deep(col, .12));         // tail, folded up and back
    face([[5, -1], [11, 1], [23, -21], [21, -22]], deep(col, .08));             // neck
    face([[21, -22], [23, -21], [29, -16], [24, -17]], deep(col, .3));          // bent head
    face([[-11, 1], [0, -4], [11, 1], [0, 7]], col);                            // body diamond
    face([[0, 7], [11, 1], [-11, 1]], deep(col, .18));                          // its lower fold
    face([[-7, -1], [6, -1], [-3, -32]], mix(col, '#ffffff', .3));              // near wing, raised
    face([[-7, -1], [-3, -32], [-5, -1]], warm(col, .25));
    stroke(poly([[-7, -1], [-3, -32]]), A('#ffffff', .35), .8);
    c.restore();
  }
  const loop = (h) => { const rx = W(h) / 2 + 40, ry = Ht(h) / 2 + 28, out = []; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .5; out.push([h.x + Math.cos(a) * rx, mid(h) + Math.sin(a) * ry, -Math.sin(a) >= 0 ? 1 : -1, .74 + .2 * ((i * .618) % 1)]); } return out; };
  H6.push(Object.assign({}, sky, {
    n: 50, name: 'Paper Cranes', shapes: [[1, 1], [2, 1], [1, 2]], extra: [56, 56, 50, 40],
    life(h) {
      const rx = W(h) / 2 + 40, ry = Ht(h) / 2 + 28;
      for (let i = 0; i < 46; i++) { const a = i / 46 * TAU; if (i % 3) ell(h.x + Math.cos(a) * rx, mid(h) + Math.sin(a) * ry + 6, 1.3, 1.3, A('#ffe9b4', .3)); }
      const cols = [pick(['#d8c8bc', '#d0a8b8', '#a8bcd8', '#d8c090']), pick(['#c0acd8', '#d8b498', '#b0ccc0'])];
      loop(h).forEach(([x, y, d, s], i) => { glow(x, y - 4, 26, '#ffe0b0', .3); crane(x, y + 10, s * 1.05, d, cols[i % 2]); });
    },
    accent(h, t) { const rx = W(h) / 2 + 40, ry = Ht(h) / 2 + 28, a = t * .45; spark(h.x + Math.cos(a) * rx, mid(h) + Math.sin(a) * ry + 6, 1.8, '#fff0c8', .9); },
  }));

  // ---- 51 floating tea party: a teapot pours a glowing stream into a cup, saucers and sugar drift about
  function cup(x, y, s, col) {
    soft(oval(x, y + 3 * s, 15 * s, 4 * s), [x - 15 * s, y, 30 * s, 8 * s], mix(col, '#ffffff', .4));
    lathe(x, [[11 * s, y - 13 * s], [10 * s, y - 6 * s], [6 * s, y]], col, { shine: .5 });
    ell(x, y - 13 * s, 11 * s, 3 * s, '#8c4c2c'); ell(x - 2 * s, y - 13.6 * s, 5 * s, 1.2 * s, A('#ffc890', .6));
    stroke((c) => c.ellipse(x + 12 * s, y - 8 * s, 4 * s, 4.4 * s, 0, -1.4, 1.4), deep(col, .2), 2 * s);
    curve([x - 7 * s, y - 11 * s], [x - 9 * s, y - 6 * s], [x - 6 * s, y - 2 * s], A('#ffffff', .6), 1.4 * s);
  }
  const tea = (h) => ({ px: h.x0 - 30, py: h.top + 4, cx: h.x0 - 24, cy: h.bot + 12, c2: [h.x1 + 30, h.top + 34], sb: [h.x1 + 36, h.bot - 6] });
  H6.push(Object.assign({}, sky, {
    n: 51, name: 'Floating Tea Party', shapes: [[1, 1], [2, 1], [3, 1]], extra: [66, 62, 40, 30],
    life(h) {
      const T = tea(h), china = pick(['#5c8cc8', '#c8607c', '#5ca890', '#8c6cc8']);
      glow(T.px, T.py, 50, '#ffd8a0', .3);
      const c = g(); c.save(); c.translate(T.px, T.py); c.rotate(.55);
      bez([14, -4], [26, -6], [28, -14], [34, -20], deep(china, .15), 6); stroke((p) => p.ellipse(-20, -2, 8, 10, 0, 1.6, 4.7), deep(china, .2), 4);
      lathe(0, [[8, -20], [19, -12], [21, 0], [15, 10]], china, { shine: .5 }); lathe(0, [[3, -27], [9, -21]], mix(china, '#ffffff', .3)); ell(0, -28, 3, 3, GOLD);
      for (const y of [-12, 8]) curve([-17, y], [0, y + 3], [17, y], A(GOLD, .8), 1.6);
      c.restore();
      const sx = T.px + 30 * Math.cos(.55) + 20 * Math.sin(.55), sy = T.py + 30 * Math.sin(.55) - 20 * Math.cos(.55);
      h.pour = [[sx, sy], [sx + 10, sy + 20], [T.cx + 2, T.cy - 30], [T.cx, T.cy - 14]];
      bez(...h.pour, A('#e8a04c', .85), 3.2); bez(...h.pour, A('#fff0c8', .5), 1);
      glow(T.cx, T.cy - 10, 26, '#ffc070', .35); cup(T.cx, T.cy, 1, china);
      cup(T.c2[0], T.c2[1], .85, mix(china, '#ffffff', .2));
      soft(oval(T.sb[0], T.sb[1] - 6, 12, 10), [T.sb[0] - 12, T.sb[1] - 16, 24, 20], mix(china, '#ffffff', .3)); ell(T.sb[0], T.sb[1] - 15, 6, 2, deep(china, .2)); ell(T.sb[0], T.sb[1] - 18, 2.4, 2.4, GOLD);
      for (const [x, y, a] of [[T.sb[0] - 18, T.sb[1] - 30, .3], [T.sb[0] + 10, T.sb[1] - 36, -.4], [T.c2[0] + 16, T.c2[1] - 26, .7]]) { const q = g(); q.save(); q.translate(x, y); q.rotate(a); soft(rr(-3.4, -3.4, 6.8, 6.8, 1), [-3.4, -3.4, 6.8, 6.8], '#fff8f0', { cool: .15 }); q.restore(); }
    },
    accent(h, t) {
      const T = tea(h);
      if (h.pour) { const u = (t * .9) % 1, [x, y] = at(h.pour, u); spark(x, y, 1.2, '#fff4d8', .8); }
      for (const [x, y, s] of [[T.cx, T.cy - 14, 1], [T.c2[0], T.c2[1] - 12, .85]]) for (let i = 0; i < 2; i++) { const u = (t * .35 + i * .5) % 1; curve([x - 2 + i * 4, y - u * 26 * s], [x + Math.sin(t * 1.6 + i * 2) * 6, y - (u * 26 + 8) * s], [x + i * 3, y - (u * 26 + 16) * s], A('#ffffff', .22 * Math.sin(u * Math.PI)), 2.4); }
    },
  }));

  // ---- 52 bell jar: a slim glass dome right over the icons, for spots too tight for anything else
  const jar = (h) => { const x0 = h.x0 - 8, x1 = h.x1 + 8, m = h.x, low = h.bot + 8, ry = Math.min(30, (x1 - x0) * .22), sh = h.top + 6; return { x0, x1, m, low, ry, sh }; };
  H6.push(Object.assign({}, sky, {
    n: 52, name: 'Bell Jar', last: true, shapes: [[1, 1], [2, 1], [1, 2], [2, 2]], extra: [22, 22, 26, 24],
    life(h) {
      const { x0, x1, m, low, ry, sh } = jar(h), dome = (c) => { c.moveTo(x0, low); c.lineTo(x0, sh); c.ellipse(m, sh, (x1 - x0) / 2, ry, 0, Math.PI, TAU); c.lineTo(x1, low); };
      glow(m, low, (x1 - x0) * .7, '#9cc8ff', .22);
      fill(dome, lin(x0, 0, x1, 0, [[0, A('#c8dcff', .16)], [.3, A('#c8dcff', .04)], [.8, A('#c8dcff', .06)], [1, A('#c8dcff', .18)]]));
      stroke(dome, A('#e0ecff', .4), 2.2);
      curve([x0 + 9, low - 14], [x0 + 6, (sh + low) / 2], [x0 + 12, sh - ry * .5], A('#ffffff', .5), 3.2);
      curve([x1 - 8, sh + 10], [x1 - 6, sh + 30], [x1 - 8, sh + 48], A('#ffffff', .25), 2);
      lathe(m, [[4, sh - ry - 12], [7, sh - ry - 6], [4, sh - ry + 1]], GOLD); ell(m, sh - ry - 13, 4.4, 4.4, '#f0d890');
      soft(oval(m, low + 3, (x1 - x0) / 2 + 10, 7), [x0 - 10, low - 4, x1 - x0 + 20, 14], deep(WOOD, .1), { rim: .4 });
      gold(rr(x0 - 6, low - 3, x1 - x0 + 12, 5, 2), [x0 - 6, low - 3, x1 - x0 + 12, 5]);
    },
    accent(h, t) { const { x0, x1, low, sh } = jar(h); for (let i = 0; i < 2; i++) { const u = (t * .08 + i * .5) % 1, x = i ? x1 - 12 + Math.sin(t * .9) * 4 : x0 + 12 + Math.sin(t * 1.1 + 2) * 4, y = low - 10 - u * (low - sh - 10); spark(x, y, 1.3, '#d8f4ff', .8 * Math.sin(u * Math.PI)); } },
  }));

  // ================= big blocks (3x3 and up): pieces whose art grows with the group, mostly for high-up groups
  const owlPerched = S5.owlPerched;
  const big = { still: true, small: false, repeat: false };
  // ---- 53 arcane sigil: a giant upright magic circle, runes and a hexagram, four gems at the quarters
  const sig = (h) => ({ m: h.x, cy: mid(h), rx: W(h) / 2 + 56, ry: Ht(h) / 2 + 56 });
  H6.push(Object.assign({}, big, {
    n: 53, name: 'Arcane Sigil', where: 'float', shapes: [[3, 3], [4, 4], [5, 5], [6, 4]], extra: [80, 80, 80, 80],
    base(h) {
      const { m, cy, rx, ry } = sig(h), M = Math.max(rx, ry), hue = pick(['#6c5cff', '#4c8cff', '#a05cff']);
      h.hue = hue;
      glow(m, cy, M * 1.15, hue, .3);
      fill(oval(m, cy, rx, ry), rad(m, cy, 10, M, [[0, A('#1c1040', .5)], [.8, A('#2c1c6c', .42)], [1, A(hue, .22)]]));
      const P = (a, k) => [m + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
      for (const o of [-Math.PI / 2, Math.PI / 2]) stroke(poly([0, 1, 2].map((i) => P(o + i * TAU / 3, .84))), A('#c8b8ff', .3), 2);
      stroke(oval(m, cy, rx * .56, ry * .56), A('#c8b8ff', .26), 1.6); stroke(oval(m, cy, rx * .84, ry * .84), A('#c8b8ff', .2), 1.2);
      for (let i = 0; i < 6; i++) { const [x, y] = P(-Math.PI / 2 + i * TAU / 6, .84); stroke(oval(x, y, 12, 12), A('#d8ccff', .35), 1.4); }
    },
    life(h) {
      const { m, cy, rx, ry } = sig(h);
      stroke(oval(m, cy, rx, ry), A(h.hue || '#8c7cff', .3), 16); stroke(oval(m, cy, rx, ry), '#d8ccff', 2.6); stroke(oval(m, cy, rx - 20, ry - 20), A('#d8ccff', .7), 1.4); stroke(oval(m, cy, rx + 9, ry + 9), A('#d8ccff', .35), 1);
      const n = Math.round(Math.PI * (rx + ry) / 34);
      for (let i = 0; i < n; i++) { const a = i / n * TAU; rune(m + Math.cos(a) * (rx - 10), cy + Math.sin(a) * (ry - 10), i * 3, 14, A('#f0e8ff', .85)); }
      [['#7ee6ff', 0, -1], ['#ff7cb8', 1, 0], ['#ffd06c', 0, 1], ['#b89cff', -1, 0]].forEach(([col, dx, dy]) => { const x = m + dx * rx, y = cy + dy * ry; glow(x, y, 34, col, .6); P6.gem(x, y + 13, 15, 28, col, 0); });
    },
    accent(h, t) { const { m, cy, rx, ry } = sig(h); for (let k = 0; k < 2; k++) { const a = t * .35 + k * Math.PI; glow(m + Math.cos(a) * rx, cy + Math.sin(a) * ry, 38, '#c8b8ff', .55); spark(m + Math.cos(a) * rx, cy + Math.sin(a) * ry, 2, '#ffffff', .9); } glow(m, cy - ry, 26, '#7ee6ff', .2 + .15 * Math.sin(t * 1.7)); },
  }));

  // ---- 54 gilded aviary: a great birdcage round the group, bars only in the gaps between icons, owls on the rings
  const cage = (h) => { const x0 = h.x0 - 30, x1 = h.x1 + 30, top = h.top - 26, bot = h.bot + 20, dome = Math.min(110, (x1 - x0) * .3); return { x0, x1, top, bot, dome, m: h.x }; };
  H6.push(Object.assign({}, big, {
    n: 54, name: 'Gilded Aviary', where: 'both', shapes: [[3, 3], [4, 4], [5, 4], [3, 2]], extra: [60, 60, 130, 96],
    base(h) {
      const { x0, x1, top, bot, dome, m } = cage(h);
      glow(m, (top + bot) / 2, (x1 - x0) * .7, '#ffd890', .14);
      for (let i = 0; i <= 10; i++) { const x = x0 + (x1 - x0) * i / 10, u = (x - m) / ((x1 - x0) / 2); stroke((c) => { c.moveTo(x, bot); c.lineTo(x, top); c.quadraticCurveTo(x, top - dome * Math.sqrt(Math.max(0, 1 - u * u)), m, top - dome); }, A('#8c6434', .4), 2); }
      if (!h.float) { const gy = h.bot + 96; shade(m, gy, (x1 - x0) * .36, 12, .55); lathe(m, [[12, bot + 20], [9, bot + 44], [16, gy - 22], [34, gy - 6], [40, gy]], '#8c5c48', { shine: .5 }); gold(rr(m - 42, gy - 5, 84, 6, 3), [m - 42, gy - 5, 84, 6]); }
    },
    life(h, t) {
      const { x0, x1, top, bot, dome, m } = cage(h), xs = [x0, h.x0];
      for (let c = 1; c < h.cols; c++) xs.push(h.x0 + (h.x1 - h.x0) * c / h.cols);
      xs.push(h.x1, x1);
      for (const x of xs) { const u = (x - m) / ((x1 - x0) / 2), yTop = top - dome * Math.sqrt(Math.max(0, 1 - u * u)) * .98; stroke((c) => { c.moveTo(x, bot); c.lineTo(x, top); c.quadraticCurveTo(x, yTop, x + (m - x) * .5, yTop - (top - yTop) * .1); }, '#7c5430', 5.6); stroke((c) => { c.moveTo(x, bot); c.lineTo(x, top); c.quadraticCurveTo(x, yTop, x + (m - x) * .5, yTop - (top - yTop) * .1); }, '#d3a950', 3); stroke((c) => { c.moveTo(x - 1, bot); c.lineTo(x - 1, top); }, A('#fff0c8', .55), 1); }
      for (const y of [top + (bot - top) * .5]) stroke((c) => { c.moveTo(x0, y); c.lineTo(x1, y); }, A('#d3a950', .5), 2);
      for (const d of [-1, 1]) bez([m, top - dome], [m + d * (x1 - x0) * .3, top - dome], [m + d * (x1 - x0) * .48, top - dome * .55], [m + d * (x1 - x0) / 2, top], '#d3a950', 4);
      gold((c) => c.roundRect(x0 - 10, top - 8, x1 - x0 + 20, 14, 6), [x0 - 10, top - 8, x1 - x0 + 20, 14]);
      // velvet cover thrown over the dome, scalloped hem with a gold fringe
      const cl = (c) => { c.moveTo(x0 - 6, top - dome * .35); c.quadraticCurveTo(x0 + 4, top - dome * 1.05, m, top - dome - 10); c.quadraticCurveTo(x1 - 4, top - dome * 1.05, x1 + 6, top - dome * .35); const n = Math.max(4, Math.round((x1 - x0) / 60)); for (let i = n; i > 0; i--) { const xa = x1 + 6 - (x1 - x0 + 12) * (i - 1) / n, xb = x1 + 6 - (x1 - x0 + 12) * i / n, ya = top - dome * .35 + Math.sin(i / n * Math.PI) * -dome * .05; c.quadraticCurveTo((xa + xb) / 2, ya + 18, xb, ya); } c.closePath(); };
      const vel = h.vel || (h.vel = pick(['#7c2c5c', '#3c3c8c', '#5c2c7c']));
      soft(cl, [x0 - 6, top - dome - 10, x1 - x0 + 12, dome * .75 + 28], vel, { rim: .4 });
      for (let i = 0; i < 5; i++) curve([m + (i - 2) * (x1 - x0) * .16, top - dome - 4], [m + (i - 2) * (x1 - x0) * .2, top - dome * .7], [m + (i - 2) * (x1 - x0) * .24, top - dome * .3], A('#1c0c30', .25), 3);
      for (let x = x0; x < x1; x += 7) stroke((c) => { c.moveTo(x, top - dome * .35 + 2); c.lineTo(x + 1, top - dome * .35 + 10); }, A('#e8c374', .8), 1.4);
      // a deep tray with a turned skirt and two gold bands
      const tw = (x1 - x0) / 2 + 18;
      soft((c) => { c.moveTo(m - tw, bot - 6); c.lineTo(m + tw, bot - 6); c.quadraticCurveTo(m + tw + 4, bot + 14, m + tw - 14, bot + 22); c.lineTo(m - tw + 14, bot + 22); c.quadraticCurveTo(m - tw - 4, bot + 14, m - tw, bot - 6); c.closePath(); }, [m - tw, bot - 6, tw * 2, 28], '#7c4c48', { rim: .45 });
      gold((c) => c.roundRect(m - tw - 4, bot - 10, tw * 2 + 8, 8, 4), [m - tw - 4, bot - 10, tw * 2 + 8, 8]);
      gold((c) => c.roundRect(m - tw + 10, bot + 18, tw * 2 - 20, 6, 3), [m - tw + 10, bot + 18, tw * 2 - 20, 6]);
      lathe(m, [[6, top - dome - 30], [10, top - dome - 18], [6, top - dome - 8]], '#d3a950'); stroke(oval(m, top - dome - 38, 9, 9), '#d3a950', 3.4);
      owlPerched(x0 + 18, top - 9, 1.2, t, 1, 1); owlPerched(x1 - 4, bot - 10, 1.1, t, 0, -1);
      if (h.float) levitate(m, bot + 26, x1 - x0, t, '#ffd890');
    },
    accent(h, t) { const { x0, x1, top, dome, m } = cage(h); glow(m, top - dome - 34, 18, '#ffd890', .3 + .2 * Math.sin(t * 1.5)); const a = t * .5; spark(m + Math.cos(a) * (x1 - x0) * .46, top + 20 + Math.sin(a * 1.3) * 30, 1.6, '#fff0c8', .8); },
  }));

  // ---- 55 sky island ruin: a floating rock with broken columns either side, roots and crystals beneath, a fall of light
  H6.push(Object.assign({}, big, {
    n: 55, name: 'Sky Island Ruin', where: 'float', shapes: [[3, 3], [4, 4], [5, 3], [6, 4]], extra: [76, 76, 48, 170],
    base(h) {
      const x0 = h.x0 - 64, x1 = h.x1 + 64, y = h.bot + 6, m = h.x, depth = Math.min(170, 100 + (x1 - x0) * .12);
      h.isl = { x0, x1, y, depth };
      glow(m, y + depth * .4, (x1 - x0) * .6, '#7c6cff', .25);
      // the rock: a flat top that tapers to a point
      const pts = [[x0, y]]; for (let i = 1; i < 8; i++) { const u = i / 8; pts.push([lerp(x1, x0, u) + R(-10, 10), y + Math.sin(u * Math.PI) * depth * (.7 + R(.3)) + 10]); }
      const rockP = blob([[x0 - 6, y - 4], [x1 + 6, y - 4], [x1 - 10, y + depth * .45], [m + (x1 - x0) * .18, y + depth * .8], [m, y + depth], [m - (x1 - x0) * .2, y + depth * .75], [x0 + 12, y + depth * .4]]);
      soft(rockP, [x0, y, x1 - x0, depth], '#5c4c84', { rim: .3, cool: .3 });
      clipped(rockP, () => {
        // chunky facets, lit from the upper left, and strata bands
        for (let i = 0, x = x0 - 10; x < x1; i++) { const w = R(40, 90), lit = i % 3 === 0; fill(poly([[x, y], [x + w, y], [x + w * .8 + R(-10, 10), y + depth], [x - w * .1, y + depth]]), A(lit ? '#a494d0' : '#1c1238', lit ? .22 : .28)); x += w; }
        for (let k = 1; k < 4; k++) { const yy = y + depth * k / 4.4; bez([x0, yy + R(-6, 6)], [x0 + (x1 - x0) * .3, yy + R(-8, 8)], [x0 + (x1 - x0) * .7, yy + R(-8, 8)], [x1, yy + R(-6, 6)], A('#2c1c48', .4), 3); bez([x0, yy - 3], [x0 + (x1 - x0) * .3, yy - 3], [x0 + (x1 - x0) * .7, yy - 3], [x1, yy - 3], A('#c8b8f0', .14), 1.6); }
        fill(rr(x0 - 10, y - 4, x1 - x0 + 20, 18, 0), A('#e0d4ff', .12));
      });
      for (let i = 0; i < 5; i++) { const x = lerp(x0 + 20, x1 - 20, R()), sz = R(7, 13); soft(blob([[x - sz, y - 2], [x - sz * .4, y - sz], [x + sz * .6, y - sz * .8], [x + sz, y - 1]]), [x - sz, y - sz, sz * 2, sz], '#8c80b4', { rim: .4 }); }
      for (let i = 0; i < 6; i++) { const x = lerp(x0 + 30, x1 - 30, i / 5); curve([x, y + 16], [x + R(-8, 8), y + depth * .4], [x + R(-12, 12), y + depth * .6 * Math.sin((i + .5) / 6 * Math.PI)], A('#2c1c48', .45), 2); }
      soft(blob([[x0 - 8, y - 8], [x1 + 8, y - 8], [x1 + 4, y + 10], [x0 - 4, y + 10]]), [x0 - 8, y - 8, x1 - x0 + 16, 18], '#4c8c7c', { rim: .4 });
    },
    life(h, t) {
      const { x0, x1, y, depth } = h.isl, m = h.x;
      // hanging roots and amethyst under the rock
      for (let i = 0; i < 7; i++) { const x = lerp(x0 + 40, x1 - 40, i / 6), yy = y + depth * .5 * Math.sin((i + .5) / 7 * Math.PI) + 6; bez([x, yy], [x + 8, yy + 20], [x - 10, yy + 36], [x + 4, yy + 52 + (i % 3) * 14], '#6c4c3c', 2.4); }
      for (const [u, s, col] of [[.42, 1, '#b89cff'], [.52, 1.3, '#d8b4ff'], [.6, .8, '#9c8cff']]) { const x = lerp(x0, x1, u), yy = y + depth * .92 - Math.abs(u - .5) * depth; glow(x, yy + 12, 30 * s, col, .5); P6.gem(x, yy + 26 * s, 12 * s, 30 * s, col, (u - .5) * 1.2); }
      // broken columns rising behind the icons at both ends, a cracked lintel stub on one
      for (const [x, hgt, d] of [[x0 + 26, y - h.top + 20, 1], [x1 - 26, (y - h.top) * .62, -1]]) {
        soft((c) => c.roundRect(x - 14, y - hgt, 28, hgt, 3), [x - 14, y - hgt, 28, hgt], '#8c80b4', { rim: .4 });
        for (let k = 1; k < 4; k++) stroke((c) => { c.moveTo(x - 14 + k * 7, y - hgt + 6); c.lineTo(x - 14 + k * 7, y - 4); }, A('#4c3c6c', .35), 1.2);
        soft((c) => c.roundRect(x - 19, y - hgt - 8, 38, 10, 2), [x - 19, y - hgt - 8, 38, 10], '#a498c8');
        soft((c) => c.roundRect(x - 19, y - 10, 38, 10, 2), [x - 19, y - 10, 38, 10], '#a498c8');
        if (d > 0) soft(poly([[x - 19, y - hgt - 8], [x + 56, y - hgt - 8], [x + 44, y - hgt - 18], [x + 62, y - hgt - 26], [x - 19, y - hgt - 20]]), [x - 19, y - hgt - 26, 81, 18], '#9c90c0', { rim: .4 });
        for (let k = 0; k < 3; k++) curve([x + d * 12, y - hgt * (.3 + k * .2)], [x + d * 22, y - hgt * (.3 + k * .2) + 10], [x + d * 16, y - hgt * (.3 + k * .2) + 22], '#4c8c6c', 2.4);
      }
      // a small tree and the fall of light off one edge
      const tx = x1 - 64; curve([tx, y - 2], [tx - 4, y - 26], [tx + 6, y - 44], '#6c4c3c', 5); for (const [dx, dy, r] of [[0, -54, 22], [-16, -46, 15], [16, -44, 16]]) soft(oval(tx + 6 + dx, y + dy, r, r * .8), [tx + 6 + dx - r, y + dy - r, r * 2, r * 1.6], '#4c8c74', { rim: .4 });
      fill(poly([[x0 + 4, y + 4], [x0 + 22, y + 4], [x0 + 30, y + depth + 70], [x0 - 4, y + depth + 70]]), lin(0, y, 0, y + depth + 70, [[0, A('#bff4ff', .55)], [1, A('#bff4ff', 0)]]));
    },
    accent(h, t) { if (!h.isl) return; const { x0, y, depth } = h.isl; for (let i = 0; i < 5; i++) { const u = (t * .45 + i / 5) % 1; spark(x0 + 14 + Math.sin(i * 3 + t) * 8, y + u * (depth + 60), 1.4, '#e8fcff', 1 - u); } for (let i = 0; i < 3; i++) { const a = t * .6 + i * 2.1; spark(h.x + Math.cos(a) * (h.x1 - h.x0) * .55, h.bot - 30 + Math.sin(a * 1.3) * 24, 1.3, '#d8ffb0', .7); } },
  }));

  // ---- 56 sky galleon: the group rides a flying ship; hull below, sails behind, glowing wake astern
  H6.push(Object.assign({}, big, {
    n: 56, name: 'Sky Galleon', where: 'float', shapes: [[3, 3], [4, 4], [5, 3], [6, 4]], extra: [76, 110, 60, 88],
    base(h) {
      const m = h.x, dk = h.bot + 10, top = h.top - 30, masts = [h.x0 + (h.x1 - h.x0) * .3, h.x0 + (h.x1 - h.x0) * .72];
      h.ship = { dk, masts };
      const sail = pick(['#5c5088', '#6c4468', '#46568c']), stripe = pick(['#d3a950', '#c88cb0']);
      masts.forEach((x, i) => {
        stroke((c) => { c.moveTo(x, dk); c.lineTo(x, top - 26); }, '#5c3828', 7); stroke((c) => { c.moveTo(x - 1.5, dk); c.lineTo(x - 1.5, top - 26); }, A('#c89870', .5), 1.4);
        for (const [y0, y1, wd] of [[top, top + (dk - top) * .42, 1], [top + (dk - top) * .48, dk - 24, 1.15]]) {
          const hw = Math.min(110, (h.x1 - h.x0) * .2) * wd, bow = 18 * wd;
          const s_ = (c) => { c.moveTo(x - hw, y0); c.quadraticCurveTo(x, y0 + 8, x + hw, y0); c.quadraticCurveTo(x + hw + bow, (y0 + y1) / 2, x + hw, y1); c.quadraticCurveTo(x, y1 + 10, x - hw, y1); c.quadraticCurveTo(x - hw + bow, (y0 + y1) / 2, x - hw, y0); c.closePath(); };
          soft(s_, [x - hw, y0, hw * 2, y1 - y0], sail, { rim: .3, cool: .2 });
          clipped(s_, () => { for (let k = -1; k <= 1; k += 2) fill(rr(x + k * hw * .4 - 6, y0 - 4, 12, y1 - y0 + 14, 0), A(stripe, .3)); });
          stroke((c) => { c.moveTo(x - hw - 4, y0); c.lineTo(x + hw + 4, y0); }, '#5c3828', 4);
        }
        P6.rune(x, top + (dk - top) * .2, i * 5 + 3, 20, A('#f0d890', .6));
      });
      for (const x of masts) { curve([x, top - 20], [x - 60, dk - 40], [h.x0 - 50, dk - 4], A('#3c2c3c', .5), 1.2); curve([x, top - 20], [x + 60, dk - 40], [h.x1 + 70, dk - 4], A('#3c2c3c', .5), 1.2); }
    },
    life(h, t) {
      const m = h.x, { dk } = h.ship, x0 = h.x0 - 72, x1 = h.x1 + 72, depth = 78;
      // wake: two glowing ribbons trailing from the stern
      for (let k = 0; k < 2; k++) bez([x0 + 10, dk + 30 + k * 18], [x0 - 40, dk + 40 + k * 20], [x0 - 70, dk + 10 + k * 26], [x0 - 110, dk + 30 + k * 30], A(k ? '#7ee6ff' : '#b89cff', .35), 6 - k * 2);
      const hull = (c) => { c.moveTo(x0 - 10, dk - 26); c.quadraticCurveTo(x0, dk, x0 + 16, dk); c.lineTo(x1 - 10, dk); c.quadraticCurveTo(x1 + 30, dk - 4, x1 + 44, dk - 40); c.quadraticCurveTo(x1 + 20, dk + depth * .7, m + (x1 - m) * .4, dk + depth); c.quadraticCurveTo(m - (m - x0) * .3, dk + depth * 1.05, x0 + 6, dk + depth * .55); c.quadraticCurveTo(x0 - 12, dk + 20, x0 - 10, dk - 26); c.closePath(); };
      soft(hull, [x0 - 12, dk - 40, x1 - x0 + 56, depth + 40], '#6c3c4c', { rim: .35 });
      clipped(hull, () => { for (let k = 1; k < 6; k++) bez([x0 - 20, dk + k * 13], [m - 80, dk + k * 15 + 4], [m + 80, dk + k * 15 + 4], [x1 + 50, dk + k * 13 - 10], A('#2c1424', .45), 1.6); fill(rr(x0 - 20, dk - 40, x1 - x0 + 80, 14, 0), A('#ffd0a8', .1)); });
      gold((c) => { c.moveTo(x0 - 10, dk - 26); c.quadraticCurveTo(x0, dk - 4, x0 + 16, dk - 4); c.lineTo(x1 - 10, dk - 4); c.quadraticCurveTo(x1 + 30, dk - 8, x1 + 44, dk - 44); c.lineTo(x1 + 40, dk - 36); c.quadraticCurveTo(x1 + 26, dk + 2, x1 - 10, dk + 3); c.lineTo(x0 + 16, dk + 3); c.quadraticCurveTo(x0 - 4, dk + 3, x0 - 14, dk - 20); c.closePath(); }, [x0 - 14, dk - 44, x1 - x0 + 58, 48]);
      h.ports = []; for (let x = x0 + 40; x < x1 - 10; x += 52) { h.ports.push([x, dk + 26]); gold(oval(x, dk + 26, 9, 9), [x - 9, dk + 17, 18, 18]); ell(x, dk + 26, 6, 6, '#ffcf7c'); }
      // bowsprit with a little owl figurehead
      stroke((c) => { c.moveTo(x1 + 30, dk - 30); c.lineTo(x1 + 96, dk - 62); }, '#5c3828', 6); owlPerched(x1 + 44, dk - 38, .9, t, 1, 1);
      // pennant at the main mast
      const mx = h.ship.masts[1], my = h.top - 56; soft(poly([[mx, my], [mx + 46, my + 7], [mx, my + 14]]), [mx, my, 46, 14], '#c8345c', { rim: .4 });
    },
    accent(h, t) { if (!h.ports) return; h.ports.forEach(([x, y], i) => glow(x, y, 16, '#ffb860', .25 + .15 * Math.sin(t * 2 + i))); const x0 = h.x0 - 72, dk = h.ship.dk; for (let i = 0; i < 4; i++) { const u = (t * .5 + i / 4) % 1; spark(x0 - u * 110, dk + 34 + Math.sin(u * 6 + i) * 10, 1.6 * (1 - u), '#bff4ff', 1 - u); } },
  }));

  // ---- 57 crystal geode: a split geode round the group, amethyst teeth lining its rim
  const geo = (h) => ({ m: h.x, cy: mid(h), rx: W(h) / 2 + 52, ry: Ht(h) / 2 + 50 });
  H6.push(Object.assign({}, big, {
    n: 57, name: 'Crystal Geode', where: 'float', shapes: [[3, 3], [4, 4], [5, 4], [4, 3]], extra: [66, 66, 66, 66],
    base(h) {
      const { m, cy, rx, ry } = geo(h), n = 22, out = [], inn = [];
      for (let i = 0; i < n; i++) { const a = i / n * TAU, j = 1 + R(-.04, .06); out.push([m + Math.cos(a) * (rx + 26) * j, cy + Math.sin(a) * (ry + 26) * j]); inn.push([m + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
      h.geo = { out, inn };
      glow(m, cy, Math.max(rx, ry) * 1.1, '#a05cff', .28);
      fill(oval(m, cy, rx, ry), rad(m, cy, 10, Math.max(rx, ry), [[0, A('#14082c', .55)], [.75, A('#2c1050', .5)], [1, A('#6c2c9c', .5)]]));
    },
    life(h) {
      const { m, cy, rx, ry } = geo(h), { out } = h.geo, shell = blob(out);
      // rock shell = outer blob minus the hollow
      const ring = (c) => { shell(c); c.moveTo(m + rx, cy); c.ellipse(m, cy, rx, ry, 0, TAU, 0, true); };
      fill(ring, lin(m - rx, cy - ry, m + rx, cy + ry, [[0, '#8c80a8'], [.5, '#5c4c74'], [1, '#2c2040']]));
      clipped(ring, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; fill(poly([[m + Math.cos(a) * rx * .9, cy + Math.sin(a) * ry * .9], [m + Math.cos(a) * (rx + 40), cy + Math.sin(a) * (ry + 40)], [m + Math.cos(a + .2) * (rx + 40), cy + Math.sin(a + .2) * (ry + 40)]]), A(i % 2 ? '#c8bce0' : '#140c24', .16)); } });
      stroke(shell, A('#2c1c40', .6), 2);
      // the cut face: agate bands, then clusters of blunt crystal prisms of uneven length (never a ring of teeth)
      for (const [k, col, a] of [[1.06, '#8cc8e8', .5], [1.03, '#f0ecff', .45], [1.0, '#6c5cb0', .7]]) stroke(oval(m, cy, rx * k, ry * k), A(col, a), 5);
      const prism = (a, len, w, col) => {
        const P = (ang, r) => [m + Math.cos(ang) * rx * r, cy + Math.sin(ang) * ry * r], b0 = P(a - w, 1), b1 = P(a + w, 1), s0 = P(a - w * .9, 1 - len * .75), s1 = P(a + w * .9, 1 - len * .75), tip = P(a + w * .2, 1 - len);
        fill(poly([b0, s0, tip, P(a, 1)]), warm(col, .3)); fill(poly([P(a, 1), tip, s1, b1]), deep(col, .3)); fill(poly([s0, tip, s1]), mix(col, '#ffffff', .35));
        stroke(poly([b0, s0, tip, s1, b1]), A('#f4ecff', .3), .8);
      };
      const nc = Math.round(Math.PI * (rx + ry) / 70);
      for (let i = 0; i < nc; i++) { const a0 = i / nc * TAU + R(-.12, .12), k = 2 + Math.floor(R(3)), col = pick(['#b89cff', '#d8b4ff', '#9c7cf0', '#c8a8f8']); for (let j = 0; j < k; j++) prism(a0 + (j - k / 2) * .05, R(.05, .13) * (j === 1 ? 1.3 : 1), R(.012, .022), col); }
    },
    accent(h, t) { const { m, cy, rx, ry } = geo(h); for (let k = 0; k < 3; k++) { const a = t * .25 + k * 2.1; spark(m + Math.cos(a) * rx * .9, cy + Math.sin(a) * ry * .9, 1.8, '#f4ecff', .5 + .4 * Math.sin(t * 2 + k)); } glow(m, cy + ry, 40, '#c08cff', .15 + .1 * Math.sin(t)); },
  }));
})();

// ------------------------------------------------------------------ registry used by the world
const EARLY = [
  { id: 'hat', n: 1, name: 'Talking Hat Settle', where: 'floor', shapes: [[1, 1], [2, 1], [3, 1]], extra: [90, 90, 132, 84] },
  { id: 'owlpost', n: 5, name: 'Owl Post Tower', where: 'floor', shapes: [[1, 3], [2, 3], [3, 2]], extra: [96, 96, 190, 34] },
  { id: 'alchemy', n: 8, name: "Potion Master's Bench", where: 'floor', shapes: [[2, 1], [4, 1], [6, 1]], extra: [190, 190, 94, 138] },
].map((m) => Object.assign({}, S5.HOLD.find((d) => d.id === m.id), m));
const list = H6.concat(EARLY).sort((a, b) => a.n - b.n);

// paint one placed piece: { def, box, k, ax, ay, seed }. k < 1 draws it smaller about (ax, ay) for tight spots
const zoom = (g, p) => { if (p.k !== 1) { g.translate(p.ax, p.ay); g.scale(p.k, p.k); g.translate(-p.ax, -p.ay); } };
// the shade pool under a group never moves: it is painted once, over the base, instead of every frame under the life
// still pieces: the whole picture (life at one fixed moment) is painted once into the cached layer at full resolution;
// per frame only their accent() runs (a flame, a few sparks, one turning part). layered pieces split their own
// life(): the parts that never move are painted once (h.layer 'static'), the rest every frame (h.layer 'dyn')
const STILL_T = 31.7;
function base(g, p) { g.save(); try { zoom(g, p); S5.use(g); S5.srand(p.seed); p.def.base(p.box); if (!p.def.noHush) P6.hush(p.box); if (p.def.still) { p.box.still = true; S5.srand(p.seed + 9); p.def.life(p.box, STILL_T + (p.def.stillT || 0)); } if (p.def.layered) { p.box.layer = 'static'; S5.srand(p.seed + 9); p.def.life(p.box, STILL_T); p.box.layer = 'dyn'; } } finally { g.restore(); } }
function life(g, p, t) { if (p.def.still && !p.def.accent) return; g.save(); try { zoom(g, p); S5.use(g); S5.srand(p.seed + 9); if (p.def.still) p.def.accent(p.box, t); else p.def.life(p.box, t); } finally { g.restore(); } }
// when nothing fits without clipping: one soft shade over the whole group and a few motes, no shapes at all
function veil(g, p, t) {
  const h = p.box; g.save(); S5.use(g); P6.hush(h, '#1a0c3c', .45);
  for (let i = 0; i < 5; i++) { const u = (t * .07 + i * .2) % 1; S5.k.spark(h.x0 + ((i * .618 + .1) % 1) * (h.x1 - h.x0), h.bot - u * (h.bot - h.top), 1.5, '#d8c0ff', Math.sin(u * Math.PI) * .6); }
  g.restore();
}
return { list, base, life, veil, kit: { K: S5.k, P6, use: S5.use } };
})();

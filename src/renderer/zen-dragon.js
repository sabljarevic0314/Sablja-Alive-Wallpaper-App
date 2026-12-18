'use strict';
// The Zen Garden dragon: soft shapes, serpent eyes, in three colours that take turns: jade, moon white and blossom.
// modes/zen.js flies it: it hands draw() the spine sampled along the head's trail (head first, SPACING apart).
const ZenDragon = (() => {
  const TAU = Math.PI * 2;
  const SPACING = 6, LENGTH = 235; // spine step in px at 1080p, and the number of points of the whole body
  const paths = new Map(); // parsed outlines, reused every frame
  const path = (d) => { let p = paths.get(d); if (!p) { p = new Path2D(d); paths.set(d, p); } return p; };
  const PAL = {
    a: { eye: '#ffcf4a', back: '#4f9c94', body: '#7cc3b2', light: '#b9e6d4', belly: '#f6e7c4', rib: '#dcc394', mane: '#f2a9bd', mane2: '#ffd2dc', horn: '#f3ddb0', line: '#2f6a6c', glow: '190,240,220' },
    b: { eye: '#6fd2f2', back: '#b9bfe0', body: '#e6e8f6', light: '#ffffff', belly: '#f8f1ee', rib: '#c9c6e0', mane: '#9fb0e4', mane2: '#d3ddff', horn: '#e8d9b8', line: '#6a6c9e', glow: '205,218,255', ink: true },
    c: { eye: '#ffb63d', back: '#e59ab4', body: '#f8c3d3', light: '#ffe6ee', belly: '#fff3e6', rib: '#eec2bc', mane: '#fff0f4', mane2: '#ffffff', horn: '#a9788a', line: '#a05a7c', glow: '255,205,220', petals: true },
  };
  const curveAt = (c, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * c[0][k] + 3 * u * u * t * c[1][k] + 3 * u * t * t * c[2][k] + t * t * t * c[3][k]); };
  // soft lock: tapering ribbon with rounded ends
  function lock(g, c, w0, w1, fill) {
    const L = [], R = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, p = curveAt(c, t), a = curveAt(c, Math.max(0, t - 0.02)), b = curveAt(c, Math.min(1, t + 0.02)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); }
    g.fillStyle = fill; g.beginPath(); L.concat(R.reverse()).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    g.beginPath(); g.arc(c[0][0], c[0][1], w0 / 2, 0, TAU); g.fill(); g.beginPath(); g.arc(c[3][0], c[3][1], w1 / 2, 0, TAU); g.fill();
  }
  const line = (g, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(path(d)); };
  const fill = (g, d, col) => { g.fillStyle = col; g.fill(path(d)); };
  function head(g, C, x, y, ang, k, flip) {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(k, k * flip);
    // flowing mane behind the head
    g.globalAlpha = 0.9;
    for (const [c, w, col] of [
      [[[-8, -18], [-40, -40], [-70, -14], [-112, -34]], 20, C.mane],
      [[[-14, -2], [-48, -14], [-72, 16], [-124, 2]], 22, C.mane2],
      [[[-14, 10], [-36, 14], [-56, 40], [-96, 32]], 17, C.mane],
      [[[-2, -24], [-22, -48], [-48, -42], [-74, -60]], 12, C.mane2]]) lock(g, c, w, 1.5, col);
    g.globalAlpha = 1;
    // antlers: round-tipped, like young deer horn
    const horns = (dx, col) => { g.save(); g.translate(dx, 0); line(g, 'M 0 -28 C -8 -48 -26 -54 -50 -62', col, 7); line(g, 'M -17 -49 C -18 -60 -22 -66 -28 -70', col, 5.5); line(g, 'M -33 -57 C -40 -54 -46 -53 -52 -50', col, 4.5); g.restore(); };
    horns(14, C.rib); horns(0, C.horn);
    // lower jaw
    fill(g, 'M 4 8 C 28 12 50 10 70 7 C 70 17 54 25 32 25 C 18 25 6 20 4 8 Z', C.belly);
    // head: domed brow, soft rounded muzzle
    const skull = 'M -30 -2 C -30 -28 -4 -40 16 -32 C 28 -27 34 -20 46 -19 C 56 -19 60 -27 74 -25 C 88 -23 94 -10 89 0 C 83 11 68 10 54 10 C 38 11 28 14 14 18 C -8 24 -30 18 -30 -2 Z';
    if (!C.grad) { C.grad = g.createLinearGradient(0, -36, 0, 20); C.grad.addColorStop(0, C.light); C.grad.addColorStop(0.45, C.body); C.grad.addColorStop(1, C.back); } fill(g, skull, C.grad);
    // mouth, nostril
    line(g, 'M 83 5 C 68 12 52 8 40 11 C 32 13 24 11 18 5', C.line, 2);
    line(g, 'M 77 -14 C 83 -16 85 -9 80 -8', C.line, 2);
    const eye = 'M 3 -24 C 15 -25 28 -20 37 -11 C 27 -7 11 -10 3 -24 Z';
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 21, -16, 17, `rgba(${C.glow},A)`, 0.35); g.restore();
    fill(g, eye, C.eye);
    g.save(); g.clip(path(eye)); g.fillStyle = '#1b1430'; g.beginPath(); g.ellipse(23, -15, 2.4, 9, -0.35, 0, TAU); g.fill(); g.restore();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(18.5, -18, 1.7, 0, TAU); g.fill();
    line(g, 'M -6 -30 L 3 -24 C 15 -25 28 -20 37 -11 L 42 -9', C.line, 2.8);
    line(g, 'M 5 -22 C 12 -11 25 -7 36 -11', C.line, 1.3);
    lock(g, [[42, -17], [30, -31], [10, -33], [-18, -46]], 8.5, 1, C.mane2);
    // leaf ear
    fill(g, 'M -12 -16 C -22 -32 -38 -32 -48 -24 C -38 -12 -24 -8 -12 -16 Z', C.body);
    fill(g, 'M -17 -17 C -26 -26 -34 -26 -42 -23 C -34 -16 -26 -13 -17 -17 Z', C.mane);
    // beard tuft
    lock(g, [[34, 23], [26, 36], [10, 34], [-2, 44]], 9, 1.2, C.mane2);
    // two fine whiskers
    { line(g, 'M 82 -1 C 108 6 92 34 58 40 C 34 44 20 56 -4 58', C.horn, 2.2); line(g, 'M 80 -18 C 104 -34 82 -62 50 -60 C 28 -59 14 -70 -8 -72', C.horn, 1.8); }
    g.restore();
  }
  function leg(g, C, p, tan, nrm, r, k, far, hind) {
    const at = (f, d) => [p[0] + (tan[0] * f - nrm[0] * d) * k, p[1] + (tan[1] * f - nrm[1] * d) * k], col = far ? C.back : C.body, e = r / k;
    const hip = at(hind ? -2 : 4, e * 0.25), joint = hind ? at(17, e + 15) : at(-19, e + 15), wrist = hind ? at(-6, e + 34) : at(5, e + 34);
    const tdir = hind ? 1 : -1;
    for (const [len, dd] of [[46, -9], [37, 8]]) lock(g, [joint, at((hind ? 17 : -19) - 12, e + 12 + dd), at((hind ? 17 : -19) - len * 0.6, e + 20 + dd), at((hind ? 17 : -19) - len, e + 11 + dd)], 12 * k, 0.5, far ? C.mane : C.mane2);
    const thigh = [hip, at((hind ? 9 : -4), e * 0.6), at((hind ? 17 : -16), e + 4), joint];
    const shin = [joint, at(hind ? 12 : -17, e + 23), at(hind ? -6 : -6, e + 28), wrist];
    // soft edge first so the limb separates from the body
    if (!far) { lock(g, thigh, 33 * k, 20 * k, C.back); lock(g, shin, 22 * k, 16 * k, C.back); }
    lock(g, thigh, 30 * k, 17.5 * k, col); lock(g, shin, 19 * k, 13.5 * k, col);
    if (!far) lock(g, [at(hind ? 0 : 1, e * 0.45), at(hind ? 6 : -3, e * 0.8), at(hind ? 11 : -9, e), at(hind ? 14 : -14, e + 9)], 7 * k, 1, C.light);
    const wf = hind ? -6 : 5;
    for (const [f, d, bend] of [[-11, 7, -1], [16, -2, 1], [17, 7, 1], [9, 13, 1]]) {
      const mid = at(wf + f * 0.7, e + 34 + d * 0.2 - 3), tip = at(wf + f, e + 34 + d);
      if (!far) lock(g, [wrist, mid, mid, tip], 13.5 * k, 10 * k, C.back);
      lock(g, [wrist, mid, mid, tip], 11 * k, 7.8 * k, col);
      lock(g, [tip, at(wf + f + 5 * bend, e + 34 + d), at(wf + f + 7 * bend, e + 35 + d), at(wf + f + 7 * bend, e + 41 + d)], 6 * k, 0.8, far ? C.rib : C.horn);
    }
    g.fillStyle = col; g.beginPath(); g.arc(wrist[0], wrist[1], 10 * k, 0, TAU); g.fill();
  }
  // petals shed by the blossom dragon: fixed places along the body, drifting down and fading
  const PETALS = Array.from({ length: 46 }, (_, i) => { const q = U.rng(i * 7 + 11); return { f: q(), x: q() - 0.5, y: q(), a: q() * 6 }; });

  // o: skin ('a'..'c'), S = spine (head first), flip = +1 / -1 (which side the back is on), k = screen scale, t = time
  function draw(g, o) {
    const C = PAL[o.skin], { S, flip, t } = o, n = S.length, k = o.k * 1.12; if (n < 4) return;
    const out = n < LENGTH; // still gliding out of the mist
    const tan = S.map((p, i) => { const a = S[Math.max(0, i - 2)], b = S[Math.min(n - 1, i + 2)], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; }); // toward the head
    const nrm = tan.map(([x, y]) => [y * flip, -x * flip]); // the back
    // thickness depends on the distance from the head, not on how much has emerged, so the body never swells or squashes
    const rad = (i) => { const u = i / (LENGTH - 1), r = 28 * k * (u < 0.2 ? 0.78 + 0.22 * Math.sin(u / 0.2 * Math.PI / 2) : Math.max(0.2, Math.pow(Math.max(0, 1 - (u - 0.2) / 0.86), 0.8))); return out ? r * Math.min(1, 0.25 + (n - 1 - i) / 24) : r; };
    const pt = (i, m) => [S[i][0] + nrm[i][0] * rad(i) * m, S[i][1] + nrm[i][1] * rad(i) * m];
    const band = (a, b, col, alpha = 1) => { g.globalAlpha = alpha; g.fillStyle = col; g.beginPath(); for (let i = 0; i < n; i++) { const p = pt(i, a); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } for (let i = n - 1; i >= 0; i--) { const p = pt(i, b); g.lineTo(p[0], p[1]); } g.closePath(); g.fill(); g.globalAlpha = 1; };
    const at = (f) => Math.round(f * (LENGTH - 1));
    // a quiet halo so it reads against the dusk sky
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i += 10) U.glow(g, S[i][0], S[i][1], rad(i) * 2.6 + 16 * k, `rgba(${C.glow},A)`, 0.07); g.restore();
    const legs = (f, far, j) => { const i = at(f); if (i > n - 4) return; const sw = Math.sin(t * 2.2 + f * 9 + (far ? 1.6 : 0)) * 0.16, c = Math.cos(sw), s = Math.sin(sw) * flip, turn = ([x, y]) => [x * c - y * s, x * s + y * c];
      leg(g, C, S[i], turn(tan[i]), turn(nrm[i]), rad(i) * (far ? 0.5 : 0.45), k * (far ? 0.9 : j ? 1.02 : 1.12), far, j > 0); };
    [0.23, 0.63].forEach((f, j) => legs(f + 0.05, true, j));
    // back mane: rounded wave crests that lean toward the tail, gently rippling
    // counted from the head, so each crest stays on its spot of the body while more of it is still coming out
    for (let i = 7 + Math.floor((n - 15) / 5) * 5; i > 4; i -= 5) { const r = rad(i), h = (r * 0.62 + 2 * k) * (1 + Math.sin(t * 2.4 - i * 0.25) * 0.09), a = pt(i - 3, 0.7), b = pt(Math.min(n - 1, i + 7), 0.7), tip = [S[i][0] + nrm[i][0] * (r + h) - tan[i][0] * r * 0.7, S[i][1] + nrm[i][1] * (r + h) - tan[i][1] * r * 0.7];
      g.fillStyle = ((LENGTH - i) / 5 | 0) % 2 ? C.mane : C.mane2; g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(a[0] + nrm[i][0] * h * 1.3, a[1] + nrm[i][1] * h * 1.3, tip[0] + tan[i][0] * h * 0.6, tip[1] + tan[i][1] * h * 0.6, tip[0], tip[1]); g.quadraticCurveTo(tip[0] - tan[i][0] * h * 0.1 - nrm[i][0] * h * 0.7, tip[1] - tan[i][1] * h * 0.1 - nrm[i][1] * h * 0.7, b[0], b[1]); g.closePath(); g.fill(); }
    // tail plume, once the whole body is out
    if (!out) { const i = n - 3, q = (f, u) => [S[i][0] - tan[i][0] * f * k + nrm[i][0] * u * k, S[i][1] - tan[i][1] * f * k + nrm[i][1] * u * k];
      g.globalAlpha = 0.92; [[104, 38, 17, C.mane], [122, 0, 19, C.mane2], [88, -34, 14, C.mane]].forEach(([f, u, w, col], j) => { const s = Math.sin(t * 2.6 + j * 2) * 9; lock(g, [q(-8, 0), q(f * 0.35, -u * 0.15 + s), q(f * 0.65, u * 1.25 - s), q(f, u * 0.7 + s)], w * k * 1.15, 1.2, col); }); g.globalAlpha = 1; }
    // body
    band(1, -1, C.back);
    band(0.78, -0.92, C.body);
    band(0.74, 0.12, C.light, 0.6);
    band(-0.34, -0.97, C.belly);
    // faint scales and belly ribs
    g.lineCap = 'round'; g.strokeStyle = C.back; g.globalAlpha = 0.5; g.lineWidth = 1.4 * k; g.beginPath();
    for (const [row, off] of [[0.42, 0], [0.02, 3]]) for (let i = 5 + off; i < n - 9; i += 5) { const r = rad(i) * 0.24, c = pt(i, row), a = Math.atan2(-tan[i][1], -tan[i][0]); g.moveTo(c[0] + Math.cos(a - 1.2) * r, c[1] + Math.sin(a - 1.2) * r); g.arc(c[0], c[1], r, a - 1.2, a + 1.2); }
    g.stroke(); g.globalAlpha = 0.8; g.strokeStyle = C.rib; g.beginPath();
    for (let i = 3; i < n - 7; i += 3) { const a = pt(i, -0.4), b = pt(i, -0.9); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 - tan[i][0] * 4 * k, (a[1] + b[1]) / 2 - tan[i][1] * 4 * k, b[0], b[1]); }
    g.stroke(); g.globalAlpha = 1;
    // ink-brush strokes trailing along and past the moon-white body
    if (C.ink) { for (const [m, from, to, w, al] of [[1.18, 0.05, 0.5, 3, 0.55], [-1.24, 0.3, 0.8, 2, 0.45], [1.34, 0.45, 0.95, 1.6, 0.4], [0.5, 0.1, 0.9, 2.2, 0.7], [-1.5, 0.62, 0.99, 1.4, 0.35]]) { const i0 = at(from), i1 = Math.min(n - 1, at(to)); if (i1 <= i0) continue; g.strokeStyle = '#fff'; g.globalAlpha = al; g.lineWidth = w * k; g.beginPath(); for (let i = i0; i <= i1; i++) { const p = pt(i, m); i === i0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); } g.stroke(); } g.globalAlpha = 1; }
    [0.23, 0.63].forEach((f, j) => legs(f, false, j));
    head(g, C, S[0][0] + tan[0][0] * 10 * k, S[0][1] + tan[0][1] * 10 * k, Math.atan2(tan[1][1], tan[1][0]), k * 1.12, flip);
    if (C.petals) { PETALS.forEach((p, i) => { const j = Math.round(p.f * (LENGTH - 1)); if (j >= n) return; const fall = (t * 0.12 + p.y) % 1; g.save(); g.translate(S[j][0] + p.x * 100 * k + Math.sin(t + i) * 6, S[j][1] + (fall * 130 - 10) * k); g.rotate(p.a + t); g.globalAlpha = 0.95 * (1 - fall); g.fillStyle = i % 2 ? '#ffc7da' : '#ffe3ec'; g.beginPath(); g.ellipse(0, 0, 6.5 * k, 3.4 * k, 0, 0, TAU); g.fill(); g.restore(); }); }
  }
  // soft bank of mist the dragon glides out of
  const PUFFS = Array.from({ length: 9 }, (_, i) => { const q = U.rng(i + 31); return { x: q() - 0.5, y: q() - 0.5, r: 0.35 + q() * 0.35 }; });
  function mist(g, x, y, r, a, t) { U.glow(g, x, y, r * 0.7, 'rgba(226,212,244,A)', Math.min(1, a * 1.5)); PUFFS.forEach((p, i) => U.glow(g, x + p.x * r * 1.8 + Math.sin(t * 0.8 + i) * r * 0.08, y + p.y * r * 0.6, r * p.r, 'rgba(226,212,244,A)', a)); }
  return { draw, mist, SPACING, LENGTH, SKINS: Object.keys(PAL) };
})();

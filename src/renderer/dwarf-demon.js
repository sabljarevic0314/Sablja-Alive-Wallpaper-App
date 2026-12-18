// The Pit Beast: the demon that climbs out of the lava under the Dwarf Hold. One body = one union shape: every part is
// outlined first, then filled with one shared gradient and shaded with soft light only, so no stacked pieces show.
// Everything is baked into a few sprites when it first appears; a frame is only a few drawImage calls.
'use strict';
const DwarfDemon = (() => {
  let set = null, res = 1;
  const TAU = Math.PI * 2, INK = '#0b0406';
  const rng = (s) => () => ((s = (s * 16807 + 11) % 2147483647) / 2147483647);
  const blob = (pts) => { const p = new Path2D(), n = pts.length, m = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2]; p.moveTo(...m(n - 1)); pts.forEach((q, i) => p.quadraticCurveTo(q[0], q[1], ...m(i))); p.closePath(); return p; };
  const mir = (half) => half.concat(half.slice().reverse().map(([x, y]) => [-x, y]));
  // tapered limb through control points [x, y, width]
  function limb(P) {
    const s = [], cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - 3 * c + d - a) * t * t * t);
    for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 12; j++) s.push([0, 1, 2].map((k) => cr((P[i - 1] || P[i])[k], P[i][k], P[i + 1][k], (P[i + 2] || P[i + 1])[k], j / 12)));
    s.push(P[P.length - 1]);
    const L = [], R = [];
    s.forEach((q, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = Math.max(0.001, q[2]) / 2; L.push([q[0] + nx * w, q[1] + ny * w]); R.push([q[0] - nx * w, q[1] - ny * w]); });
    const p = new Path2D(); L.concat(R.reverse()).forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y))); p.closePath();
    for (const e of [s[0], s[s.length - 1]]) { p.moveTo(e[0] + e[2] / 2, e[1]); p.arc(e[0], e[1], Math.max(0.001, e[2] / 2), 0, TAU); }
    return p;
  }
  const BOX = 1.7;
  function canvas(R) { const c = document.createElement('canvas'); c.width = c.height = Math.ceil(R * BOX * 2 * res); const g = c.getContext('2d'); g.scale(res * R, res * R); g.translate(BOX, BOX); return [c, g]; }
  // soft elliptical light or shade, only where paint already is
  function soft(g, x, y, rx, ry, rgb, a, rot = 0, op = 'source-atop') { g.save(); g.globalCompositeOperation = op; g.translate(x, y); g.rotate(rot); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(0.55, `rgba(${rgb},${a * 0.6})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill(); g.restore(); }
  const dark = (g, x, y, rx, ry, a, rot) => soft(g, x, y, rx, ry, '6,1,4', a, rot);
  const lit = (g, x, y, rx, ry, a, rot) => soft(g, x, y, rx, ry, '190,92,80', a, rot);
  const ember = (g, x, y, rx, ry, a, rot) => soft(g, x, y, rx, ry, '255,100,25', a, rot);
  const glow = (g, x, y, r, rgb, a) => soft(g, x, y, r, r, rgb, a, 0, 'lighter');
  // one seamless body from many parts
  function mass(R, parts, stops, y0 = -1, y1 = 1.1, fade) {
    const [c, g] = canvas(R);
    g.strokeStyle = INK; g.lineWidth = 0.055; g.lineJoin = 'round'; for (const p of parts) g.stroke(p);
    const q = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => q.addColorStop(o, col)); g.fillStyle = q; for (const p of parts) g.fill(p);
    if (fade) for (const [x, y, r] of fade) soft(g, x, y, r, r, '0,0,0', 1, 0, 'destination-out'); // melt a root into what is under it
    return [c, g];
  }
  const put = (g, c, R) => g.drawImage(c, -BOX * R, -BOX * R, BOX * 2 * R, BOX * 2 * R);
  const HIDE = [[0, '#4a2329'], [0.45, '#2a1219'], [0.8, '#3a1512'], [1, '#8a2c10']];
  function vein(g, pts, w) { g.save(); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [k, col] of [[4, 'rgba(255,70,5,.16)'], [1.6, 'rgba(235,80,15,.85)'], [0.55, '#ffd060']]) { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; g.quadraticCurveTo((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.22, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.22, b[0], b[1]); } g.stroke(); } g.restore(); }
  function horn(R, P, root) { const [c, g] = mass(R, [limb(P)], [[0, '#c9b296'], [0.5, '#6a4a3c'], [1, '#241418']], P[P.length - 1][1], P[0][1], [[P[0][0], P[0][1], root]]); const a = P[1], b = P[2] || P[1]; lit(g, a[0], a[1] - a[2] * 0.25, a[2], a[2] * 0.3, 0.6, Math.atan2(b[1] - a[1], b[0] - a[0])); return c; }
  function claw(g, x, y, ang, len, w) { const p = new Path2D(), cs = Math.cos(ang), sn = Math.sin(ang), P = (u, v) => [x + cs * u * len - sn * v * w, y + sn * u * len + cs * v * w]; p.moveTo(...P(0, -0.5)); p.quadraticCurveTo(...P(0.75, -0.55), ...P(1, 0.5)); p.quadraticCurveTo(...P(0.55, 0.15), ...P(0, 0.5)); p.closePath(); g.save(); g.strokeStyle = INK; g.lineWidth = 0.02; g.stroke(p); g.fillStyle = '#d8c6a8'; g.fill(p); g.restore(); }
  function teeth(g, mouth, list) { g.save(); g.clip(mouth); for (const [x, y, len, w, lean] of list) { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.3 + lean, y + len * 0.6, x + lean * 1.6, y + len); g.quadraticCurveTo(x + w * 0.4, y + len * 0.45, x + w, y); g.closePath(); const q = g.createLinearGradient(0, y, 0, y + len); q.addColorStop(0, '#8a6a50'); q.addColorStop(1, '#f6ead0'); g.fillStyle = q; g.fill(); } g.restore(); }
  function maw(g, m, cx, cy, r) { g.save(); const q = g.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, '#fff0a0'); q.addColorStop(0.3, '#ff8a18'); q.addColorStop(0.65, '#8a1606'); q.addColorStop(1, '#1c0303'); g.fillStyle = q; g.fill(m); g.strokeStyle = INK; g.lineWidth = 0.028; g.stroke(m); g.restore(); }
  function slitEye(g, x, y, sd, w, h) { g.save(); g.translate(x, y); g.rotate(-sd * 0.42); const p = new Path2D(); p.moveTo(-w, 0); p.quadraticCurveTo(0, -h * 0.35, w, 0); p.quadraticCurveTo(0, h, -w, 0); g.fillStyle = '#fff3b0'; g.fill(p); g.restore(); glow(g, x, y + h * 0.2, w * 2.6, '255,120,20', 0.6); }
  // a hand with long hooked fingers, part of the same union as its arm
  const fingers = (wx, wy, list) => list.map(([mx, my, tx, ty, w]) => limb([[wx, wy, w * 1.5], [mx, my, w], [tx, ty, w * 0.4]]));
  function claws(g, list, len, R) { g.save(); g.scale(R, R); for (const [mx, my, tx, ty, w] of list) claw(g, tx, ty, Math.atan2(ty - my, tx - mx) + 0.25, len, w * 0.62); g.restore(); }
  function fireMane(g, R, n, reach, seed) { const q = rng(seed); g.save(); g.scale(R, R); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const a = Math.PI * (0.95 + i / (n - 1) * 1.1) + (q() - 0.5) * 0.2, l = reach * (0.65 + q() * 0.4), cs = Math.cos(a), sn = Math.sin(a), bx = cs * 0.45, by = sn * 0.3 + 0.05; for (const [k, col] of [[1, 'rgba(150,24,6,.32)'], [0.65, 'rgba(230,80,10,.3)'], [0.35, 'rgba(255,190,60,.3)']]) { g.fillStyle = col; g.fill(limb([[bx, by, 0.34 * k], [cs * l * 0.62 * k + bx * (1 - k) + (q() - 0.5) * 0.14, sn * l * 0.62 * k - 0.08, 0.2 * k], [cs * l * k + bx * (1 - k) + (cs < 0 ? 0.12 : -0.12), sn * l * k - 0.22 * k, 0.005]])); } } g.restore(); }


  const HW = (s) => [[s * 1.06, 0.66, s * 0.86, 0.92, 0.13], [s * 0.94, 0.68, s * 0.72, 0.98, 0.14], [s * 0.82, 0.66, s * 0.58, 0.9, 0.12]];
  function torso(g, R) {
    const body = [blob(mir([[0.14, -0.52], [0.5, -0.56], [0.9, -0.34], [1.1, 0.06], [0.72, 0.3], [0.5, 0.66], [0.46, 1.3]]))];
    const arms = []; for (const s of [-1, 1]) arms.push(limb([[s * 0.68, -0.24, 0.48], [s * 1.22, -0.04, 0.3], [s * 1.28, 0.16, 0.25], [s * 1.06, 0.42, 0.4], [s * 0.94, 0.64, 0.22]]), ...fingers(s * 0.94, 0.62, HW(s)));
    const [c, b] = mass(R, body, HIDE, -1, 1.1, [[0, 1.2, 0.62]]);
    const [ac, ab] = mass(R, arms, [[0, '#6a3034'], [0.5, '#3c171d'], [0.8, '#34100e'], [1, '#7a240c']], -0.5, 1.05, [[-0.6, -0.26, 0.3], [0.6, -0.26, 0.3]]);
    for (const s of [-1, 1]) {
      lit(b, s * 0.66, -0.34, 0.42, 0.2, 0.55, s * 0.45); dark(b, s * 0.6, 0.12, 0.3, 0.46, 0.85, s * 0.5);
      lit(ab, s * 1.02, -0.14, 0.28, 0.09, 0.6, s * 0.4); lit(ab, s * 1.1, 0.34, 0.09, 0.2, 0.55, s * 0.6); dark(ab, s * 1.22, 0.18, 0.1, 0.1, 0.55); ember(ab, s * 1.2, 0.38, 0.12, 0.26, 0.45); for (const [mx, my] of HW(s)) lit(ab, mx, my - 0.04, 0.07, 0.04, 0.6);
      vein(b, [[s * 0.5, -0.4], [s * 0.72, -0.18], [s * 0.66, 0.06], [s * 0.82, 0.22]], 0.013); vein(ab, [[s * 1.14, 0.06], [s * 1.12, 0.32], [s * 0.98, 0.54]], 0.011); }
    dark(b, 0, 0.14, 0.62, 0.62, 0.95); ember(b, 0, 0.82, 0.3, 0.24, 0.55); vein(b, [[0, 0.62], [0.02, 0.76], [-0.01, 0.92]], 0.018);
    put(g, c, R);
    for (let i = 3; i > 0; i--) soft(g, 0, 0.3 + i * 0.04, 0.5, 0.45, '0,0,0', 0.18);
    put(g, ac, R);
    for (const s of [-1, 1]) claws(g, HW(s), 0.19, R);
  }
  // open: 0 = jaws nearly shut .. 1 = full roar
  function skull(g, R, open, wince) {
    const Y = (y) => 0.2 + (y - 0.2) * (0.3 + 0.7 * open);
    const head = blob(mir([[0.08, -0.36], [0.32, -0.3], [0.46, -0.08], [0.34, 0.12], [0.3, Y(0.36)], [0.22, Y(0.62)], [0.08, Y(0.7)]]));
    const [h, k] = mass(R, [head], [[0, '#5a2a2e'], [0.6, '#341720'], [1, '#6a2410']], -0.4, 0.7, [[0, -0.42, 0.24]]);
    for (const s of [-1, 1]) { dark(k, s * 0.19, -0.01, 0.2, 0.13, 0.95, -s * 0.4); lit(k, s * 0.2, -0.17, 0.2, 0.08, 0.85, -s * 0.42); lit(k, s * 0.33, 0.07, 0.1, 0.1, 0.5); dark(k, s * 0.27, 0.22, 0.09, 0.18, 0.8); }
    lit(k, 0, -0.04, 0.07, 0.22, 0.6); dark(k, 0, -0.15, 0.03, 0.14, 0.8);
    for (const s of [-1, 1]) dark(k, s * 0.05, 0.13, 0.035, 0.028, 1);
    for (const s of [-1, 1]) { if (wince) { k.strokeStyle = '#ffb43c'; k.lineWidth = 0.022; k.lineCap = 'round'; k.beginPath(); k.moveTo(s * 0.1, 0.02); k.quadraticCurveTo(s * 0.18, -0.04, s * 0.27, -0.05); k.stroke(); } else slitEye(k, s * 0.175, -0.015, s, 0.082, 0.05); }
    const m = blob(mir([[0.04, 0.22], [0.2, 0.17], [0.27, Y(0.27)], [0.2, Y(0.48)], [0.09, Y(0.62)]]));
    maw(k, m, 0, Y(0.46), 0.34);
    const up = 0.45 + 0.55 * open;
    teeth(k, m, [[-0.21, 0.18, 0.2 * up, 0.038, 0.02], [-0.11, 0.2, 0.09 * up, 0.028, 0], [-0.04, 0.21, 0.11 * up, 0.028, 0], [0.05, 0.21, 0.08 * up, 0.026, 0], [0.12, 0.2, 0.12 * up, 0.028, 0], [0.21, 0.18, 0.21 * up, 0.038, -0.02]]);
    teeth(k, m, [[-0.15, Y(0.57), -0.24 * up, 0.042, -0.02], [-0.06, Y(0.63), -0.1 * up, 0.028, 0], [0.02, Y(0.64), -0.13 * up, 0.03, 0], [0.1, Y(0.61), -0.09 * up, 0.028, 0], [0.16, Y(0.56), -0.23 * up, 0.042, 0.02]]);
    for (const s of [-1, 1]) put(g, horn(R, [[s * 0.2, -0.22, 0.28], [s * 0.62, -0.34, 0.21], [s * 0.96, -0.56, 0.13], [s * 0.94, -0.98, 0.008]], 0.2), R);
    put(g, h, R);
  }
  // a baked sprite covering 3.4R x 3.4R around the demon's middle
  const bake = (R, fn) => U.cache(R * BOX * 2, R * BOX * 2, (g) => { g.translate(R * BOX, R * BOX); fn(g); });
  function sprites(R) {
    if (!set || set.R !== R || !set.body.width) { /* a world switch releases the cached canvases */ res = Math.min(2, (window.devicePixelRatio || 1) * 1.25); set = { R, fire: bake(R, (g) => fireMane(g, R, 11, 1.2, 5)), body: bake(R, (g) => torso(g, R)), heads: [] }; }
    return set;
  }
  const head = (s, i) => s.heads[i] || (s.heads[i] = bake(s.R, (g) => skull(g, s.R, [0.15, 0.55, 1, 0.3][i], i === 3)));
  // (x, y) = its middle; open 0..1, wince = eyes screwed shut
  function draw(g, x, y, R, t, open, wince) {
    const s = sprites(R), d = R * BOX, put1 = (c) => g.drawImage(c, -d, -d, d * 2, d * 2), breathe = Math.sin(t * 2.1);
    g.save(); g.translate(x, y);
    g.save(); g.scale(1 + Math.sin(t * 7 + 1) * 0.025, 1 + Math.sin(t * 9) * 0.06); put1(s.fire); g.restore();
    g.save(); g.scale(1 + breathe * 0.012, 1 + breathe * 0.02); put1(s.body); g.restore();
    g.translate(Math.sin(t * 1.3) * R * 0.025, breathe * R * 0.025 + open * R * 0.04); g.rotate(Math.sin(t * 0.9) * 0.04);
    put1(head(s, wince ? 3 : open > 0.75 ? 2 : open > 0.35 ? 1 : 0));
    g.restore();
  }
  function free() { set = null; }
  return { draw, prepare: (R) => { const s = sprites(R); for (let i = 0; i < 4; i++) head(s, i); }, free };
})();

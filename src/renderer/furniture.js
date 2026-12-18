'use strict';
// Cat Laser furniture that holds icons, all at ONE viewing angle: the camera stands in front of the room and looks down.
// Every part shows its TOP and the FRONT face under it, nothing else; raised parts sit higher on screen. Round things
// are a squashed ellipse top with a front band. Painted once into the terrain canvas.
// A piece is laid out around one icon group's rectangle: origin = its centre, hw x hd = its half size, m = margin scale
// (shrinks when neighbours touch). The icons lie on the top surface; nothing is drawn through them.
(function () {
  const TAU = Math.PI * 2;
const hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const tint = (c, f) => '#' + hx(c).map((n) => Math.max(0, Math.min(255, Math.round(f >= 1 ? n + (255 - n) * (f - 1) : n * f))).toString(16).padStart(2, '0')).join('');
const EDGE = 'rgba(70,38,22,.5)';
const ln = (g, w = 1.2) => { g.lineWidth = w; g.strokeStyle = EDGE; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
const grad = (g, y0, y1, a, b) => { const q = g.createLinearGradient(0, y0, 0, y1 === y0 ? y0 + 1 : y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
const rrp = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, Math.max(1, w), Math.max(1, h), r); };
const el = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, TAU); };
const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
const fl = (g, c, w) => { g.fillStyle = c; g.fill(); ln(g, w); };
// a top surface (lit) and a front face (shaded)
const TOP = (g, x, y, w, h, r, c) => { rrp(g, x, y, w, h, r); g.fillStyle = grad(g, y, y + h, tint(c, 1.18), c); g.fill(); ln(g); g.save(); rrp(g, x, y, w, h, r); g.clip(); g.strokeStyle = 'rgba(255,248,230,.4)'; g.lineWidth = 3; rrp(g, x + 2, y + 2.5, w - 4, h, r); g.stroke(); g.restore(); };
const FRONT = (g, x, y, w, h, r, c) => { rrp(g, x, y, w, h, r); g.fillStyle = grad(g, y, y + h, tint(c, 0.86), tint(c, 0.7)); g.fill(); ln(g); };
const SH = (g, x, y, w, h, r = 18) => { for (const [o, a] of [[0, 0.1], [3, 0.1], [6, 0.08]]) { rrp(g, x + o, y + o, w - o, h - o + 4, r); g.fillStyle = `rgba(55,25,8,${a})`; g.fill(); } };
const SHE = (g, x, y, rx, ry) => { for (const k of [1.12, 0.95, 0.75]) { el(g, x + 4, y + 3, rx * k, ry * k); g.fillStyle = 'rgba(55,25,8,.09)'; g.fill(); } };
const LEG = (g, x, y, h, w = 11, c = '#8a5c3e') => { poly(g, [[x - w / 2, y], [x + w / 2, y], [x + w * 0.3, y + h], [x - w * 0.3, y + h]]); fl(g, grad(g, y, y + h, c, tint(c, 0.7))); };
const piping = (g, x, y, w, h, r) => { g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,248,230,.5)'; g.lineWidth = 1.2; rrp(g, x + 6, y + 6, w - 12, h - 12, Math.max(2, r - 4)); g.stroke(); g.setLineDash([]); };
const button = (g, x, y, c) => { el(g, x, y, 3.6, 3); fl(g, tint(c, 0.8), 1); g.strokeStyle = 'rgba(40,20,15,.18)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 11, y - 7); g.quadraticCurveTo(x - 6, y - 2, x - 3, y); g.moveTo(x + 11, y - 7); g.quadraticCurveTo(x + 6, y - 2, x + 3, y); g.moveTo(x - 9, y + 8); g.lineTo(x - 3, y + 1); g.moveTo(x + 9, y + 8); g.lineTo(x + 3, y + 1); g.stroke(); };
const pillow = (g, x, y, s, c) => { g.beginPath(); g.moveTo(x - s, y - s * 0.8); g.quadraticCurveTo(x, y - s * 0.55, x + s, y - s * 0.8); g.quadraticCurveTo(x + s * 0.75, y, x + s, y + s * 0.8); g.quadraticCurveTo(x, y + s * 0.55, x - s, y + s * 0.8); g.quadraticCurveTo(x - s * 0.75, y, x - s, y - s * 0.8); fl(g, grad(g, y - s, y + s, tint(c, 1.2), tint(c, 0.85))); button(g, x, y, c); };
const grain = (g, x, y, w, h, seed) => { const r = U.rng(seed); g.save(); rrp(g, x, y, w, h, 6); g.clip(); g.strokeStyle = 'rgba(105,58,22,.14)'; g.lineWidth = 1.2; for (let i = 0; i < h / 13; i++) { const yy = y + 6 + r() * (h - 12), x0 = x + r() * w * 0.6, len = w * (0.2 + r() * 0.4); g.beginPath(); g.moveTo(x0, yy); g.bezierCurveTo(x0 + len * 0.3, yy - 3, x0 + len * 0.6, yy + 3, x0 + len, yy); g.stroke(); } g.restore(); };
const WD = '#bd8a60', WDF = '#a5714c';

function pouf(g, x, y, w, d, c = '#c294a6') {
  SH(g, x + 2, y + 10, w + 4, d + 20);
  for (const lx of [x + 13, x + w - 13]) LEG(g, lx, y + d + 20, 13, 10);
  FRONT(g, x, y + d - 18, w, 40, 14, c); TOP(g, x, y, w, d, 18, c); piping(g, x, y, w, d, 18);
  for (let i = 1; i < 4; i++) { el(g, x + w * i / 4, y + d + 11, 2.6, 2.6); fl(g, tint(c, 1.25), 0.8); }
}
function catbed(g, cx, cy, rx, ry, c = '#cf7350') {
  SHE(g, cx, cy + 20, rx + 4, ry);
  g.beginPath(); g.moveTo(cx - rx, cy); g.lineTo(cx - rx, cy + 20); g.ellipse(cx, cy + 20, rx, ry, 0, Math.PI, 0, true); g.lineTo(cx + rx, cy); g.closePath(); fl(g, grad(g, cy, cy + ry + 20, tint(c, 0.9), tint(c, 0.66)));
  el(g, cx, cy, rx, ry); fl(g, grad(g, cy - ry, cy + ry, tint(c, 1.22), c));
  el(g, cx, cy + 2, rx - 17, ry - 14); fl(g, tint(c, 0.55));
  g.save(); el(g, cx, cy + 2, rx - 17, ry - 14); g.clip(); el(g, cx, cy + 13, rx - 18, ry - 15); g.fillStyle = grad(g, cy - ry / 2, cy + ry, '#e8d5b8', '#f6ead4'); g.fill(); g.restore();
  g.setLineDash([4, 5]); el(g, cx, cy, rx - 8, ry - 7); g.strokeStyle = 'rgba(255,245,225,.55)'; g.lineWidth = 1.3; g.stroke(); g.setLineDash([]);
}
function tableLegs(g, x, y, w, d, h) { for (const lx of [x + 28, x + w - 28]) LEG(g, lx, y + 10, d + h - 14, 10, '#6e4930'); for (const lx of [x + 13, x + w - 13]) LEG(g, lx, y + d + 10, h, 15); }
function table(g, x, y, w, d, h = 36, seed = 3) { SH(g, x + 6, y + 18, w, d + h - 6); tableLegs(g, x, y, w, d, h); FRONT(g, x + 4, y + d - 6, w - 8, 22, 4, WDF); TOP(g, x, y, w, d, 9, WD); grain(g, x, y, w, d, seed); }
function chair(g, x, y, dir) {
  const c = '#b07a52', seat = () => { FRONT(g, x - 24, y + 10, 48, 11, 3, c); TOP(g, x - 24, y - 20, 48, 32, 8, c); rrp(g, x - 18, y - 15, 36, 22, 9); fl(g, grad(g, y - 15, y + 7, '#e0a07c', '#c47e5c')); };
  SHE(g, x, y + 42, 28, 11);
  for (const lx of [x - 20, x + 20]) { LEG(g, lx, y - 8, 40, 6, '#6e4930'); LEG(g, lx, y + 18, 26, 7); }
  if (dir === 0) { for (const px of [x - 22, x + 16]) FRONT(g, px, y - 58, 6, 46, 2, c); for (const px of [x - 8, x + 3]) FRONT(g, px, y - 52, 5, 38, 2, c); TOP(g, x - 25, y - 66, 50, 9, 4, c); FRONT(g, x - 25, y - 59, 50, 10, 3, c); seat(); }
  else if (dir === 2) { g.save(); g.translate(0, -14); seat(); g.restore(); for (const px of [x - 22, x + 16]) FRONT(g, px, y - 2, 6, 34, 2, c); TOP(g, x - 23, y - 6, 46, 9, 4, c); FRONT(g, x - 23, y + 1, 46, 21, 7, c); rrp(g, x - 11, y + 7, 22, 8, 4); ln(g, 0.9); }
  else { seat(); const bx = x + dir * 24 - 5; FRONT(g, bx, y - 22, 10, 34, 3, c); TOP(g, bx - 1, y - 52, 12, 32, 5, c); }
}
function mug(g, x, y) { SHE(g, x, y + 12, 11, 5); g.beginPath(); g.arc(x + 10, y + 3, 6, -1.4, 1.4); g.strokeStyle = '#e8dfd0'; g.lineWidth = 3; g.stroke(); poly(g, [[x - 10, y - 6], [x + 10, y - 6], [x + 8, y + 12], [x - 8, y + 12]]); fl(g, grad(g, y - 6, y + 12, '#f6f0e6', '#d6ccbd')); el(g, x, y - 6, 10, 5); fl(g, '#f6f0e6'); el(g, x, y - 6, 7, 3.2); fl(g, '#6b3f22', 0.6); }
function notebook(g, x, y) { SH(g, x - 14, y - 16, 34, 40, 3); FRONT(g, x - 15, y + 17, 30, 6, 2, '#a9484e'); TOP(g, x - 15, y - 19, 30, 38, 3, '#d96a72'); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x - 7, y - 11, 16, 8); }
function laptop(g, x, y) {
  SH(g, x - 50, y, 106, 64, 8);
  FRONT(g, x - 52, y + 52, 104, 9, 3, '#c9ced6'); TOP(g, x - 52, y, 104, 56, 5, '#d5d9df');
  g.fillStyle = '#878d97'; for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) g.fillRect(x - 45 + i * 8.3, y + 6 + j * 7, 6.6, 5);
  rrp(g, x - 15, y + 36, 30, 15, 3); fl(g, '#c3c8cf', 0.8);
  poly(g, [[x - 52, y + 2], [x + 52, y + 2], [x + 56, y - 56], [x - 56, y - 56]]); fl(g, '#4a4d55');
  poly(g, [[x - 46, y - 4], [x + 46, y - 4], [x + 49, y - 50], [x - 49, y - 50]]); fl(g, grad(g, y - 50, y - 4, '#9cc4e0', '#5d87ab'), 0.8);
  for (const [o, ww, c] of [[-42, 46, '#fff'], [-34, 60, '#ffe08a'], [-26, 38, '#fff'], [-18, 52, '#b5f0c0']]) { g.fillStyle = c; g.globalAlpha = 0.75; g.fillRect(x - 40, y + o, ww, 3.5); } g.globalAlpha = 1;
}
function deskChair(g, x, y) { // a round cushioned stool: reads the same from any side
  SHE(g, x + 3, y + 42, 32, 12);
  for (const [a, b, c] of [[-10, -14, 26], [10, 14, 26], [-20, -27, 40], [20, 27, 40]]) LEG(g, x + (a + b) / 2, y + 6, c, 9, '#6e4930');
  const disc = (cy, rx, ry, h, col) => { g.beginPath(); g.moveTo(x - rx, cy); g.lineTo(x - rx, cy + h); g.ellipse(x, cy + h, rx, ry, 0, Math.PI, 0, true); g.lineTo(x + rx, cy); g.closePath(); fl(g, tint(col, 0.74)); el(g, x, cy, rx, ry); fl(g, grad(g, cy - ry, cy + ry, tint(col, 1.18), col)); };
  disc(y, 32, 17, 11, '#bd8a60'); disc(y - 5, 27, 14, 6, '#c9855f');
  el(g, x, y - 5, 20, 9.5); g.setLineDash([4, 4]); g.strokeStyle = 'rgba(255,245,225,.6)'; g.lineWidth = 1.2; g.stroke(); g.setLineDash([]);
}

// ------------------------------------------------------------ seating and beds. (x, y, w, d) = the surface with icons
// the one seam between two seat cushions runs through a gap between icon columns, never through an icon
const seamX = (icons) => { const xs = [...new Set(icons.map((p) => Math.round(p[0])))].sort((a, b) => a - b), gaps = []; for (let i = 1; i < xs.length; i++) if (xs[i] - xs[i - 1] >= 75) gaps.push((xs[i] + xs[i - 1]) / 2); return gaps.length ? gaps[(gaps.length - 1) >> 1] : null; };
// A = arm width, k = how tall the backrest stands (shrinks where neighbours are close)
function sofa(g, x, y, w, d, c = '#8cb2a7', A = 46, k = 1, seam = null) {
  const rise = Math.min(34, d * 0.4), face = 36, bx = x - A, bw = w + 2 * A, base = y + d + face;
  SH(g, bx + 4, y, bw + 6, d + face + 18);
  for (const lx of [bx + 16, bx + bw - 16]) LEG(g, lx, base - 3, 17, 13);
  TOP(g, bx + 8, y - 94 * k, bw - 16, 36 * k, 17 * k, c); FRONT(g, bx + 8, y - 72 * k, bw - 16, 72 * k + 8, 6, c);
  const n = w > 240 ? 3 : w > 140 ? 2 : 1, cw = w / n;
  for (let i = 0; i < n; i++) { rrp(g, x + i * cw + 3, y - 68 * k, cw - 6, 66 * k, 18 * k); fl(g, grad(g, y - 68 * k, y, tint(c, 1.06), tint(c, 0.8))); button(g, x + i * cw + cw / 2, y - 38 * k, c); }
  TOP(g, x, y, w, d, 8, c); FRONT(g, x, y + d - 2, w, face + 2, 5, c);
  piping(g, x - 2, y - 2, w + 4, d + 4, 12);
  if (seam != null) { g.strokeStyle = 'rgba(30,45,40,.35)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(seam, y + 3); g.lineTo(seam, base - 4); g.stroke(); }
  g.fillStyle = 'rgba(25,40,35,.16)'; g.fillRect(x + 2, y + 2, w - 4, 7);
  g.strokeStyle = 'rgba(255,248,230,.45)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + 6, y + d + 8); g.lineTo(x + w - 6, y + d + 8); g.stroke();
  for (const ax of [bx, x + w]) { // an arm: its top runs from the backrest towards us, its front face hangs under the near end
    FRONT(g, ax, y + d - rise - 10, A, base - (y + d - rise - 10), 9, c);
    TOP(g, ax - 1, y - rise, A + 2, d + 2, A * 0.35, tint(c, 1.07)); piping(g, ax - 1, y - rise, A + 2, d + 2, A * 0.35);
  }
}
function chaise(g, x, y, w, d, k = 1, c = '#d39270') {
  const face = 34, base = y + d + face, A = 30 * k;
  SH(g, x - A * 0.6, y, w + A, d + face + 18);
  for (const lx of [x + 6, x + w - 6]) LEG(g, lx, base - 3, 20, 13);
  TOP(g, x - 2, y - 80 * k, w + 4, 34 * k, 16 * k, c); FRONT(g, x - 2, y - 60 * k, w + 4, 60 * k + 6, 8, c);
  for (let i = 0; i < 3; i++) button(g, x + w * (i + 0.5) / 3, y - 36 * k, c);
  for (let i = 0; i < 2; i++) button(g, x + w * (i + 1) / 3, y - 16 * k, c);
  TOP(g, x, y, w, d, 12, c); FRONT(g, x, y + d - 2, w, face, 8, c); piping(g, x - 2, y - 2, w + 4, d + 4, 14);
  FRONT(g, x - 2, base - 10, w + 4, 11, 4, '#a5714c');
  const ah = d * 0.48; FRONT(g, x - A, y + ah - 38, A, 40, A * 0.45, c); TOP(g, x - A, y - 30 * k, A, ah - 8 + 30 * k - 30, A * 0.46, tint(c, 1.07));
  el(g, x - A / 2, y + ah - 17, 8 * k, 8 * k); fl(g, tint(c, 0.9)); el(g, x - A / 2, y + ah - 17, 3 * k, 3 * k); fl(g, tint(c, 0.65));
  rrp(g, x + 6, y - 22 * k, w - 12, 22 * k, 11 * k); fl(g, grad(g, y - 22 * k, y, '#fbf0da', '#d9c29a'));
  rrp(g, x - 2, y + d - 2, w + 4, 20, 6); fl(g, grad(g, y + d - 2, y + d + 18, '#aecdc2', '#7fa59a')); g.strokeStyle = '#f3e4c6'; g.lineWidth = 2; g.beginPath(); for (let fx = x + 2; fx < x + w; fx += 8) { g.moveTo(fx, y + d + 18); g.lineTo(fx, y + d + 27); } g.stroke(); // folded throw
}
function bed(g, x, y, w, d, c = '#8fadc4') {
  SH(g, x - 14, y - 40, w + 36, d + 100);
  TOP(g, x - 12, y - 108, w + 24, 18, 9, WD); FRONT(g, x - 12, y - 94, w + 24, 62, 4, '#c18d63'); rrp(g, x + 2, y - 84, w - 4, 40, 8); ln(g);
  for (const px of [x - 18, x + w + 4]) { FRONT(g, px, y - 108, 14, 82, 4, '#c18d63'); el(g, px + 7, y - 112, 10, 7); fl(g, tint(WD, 1.15)); }
  TOP(g, x - 8, y - 52, w + 16, d + 58, 12, '#f1e7d6');
  for (let i = 0; i < 2; i++) { const px = x + i * w / 2 + 6, pw = w / 2 - 12; rrp(g, px, y - 48, pw, 36, 15); fl(g, grad(g, y - 48, y - 12, '#fffaf0', '#e4d4ba')); g.strokeStyle = 'rgba(150,120,90,.35)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(px + pw * 0.25, y - 34); g.quadraticCurveTo(px + pw * 0.5, y - 40, px + pw * 0.75, y - 30); g.stroke(); }
  TOP(g, x - 10, y - 4, w + 20, d + 10, 10, c); FRONT(g, x - 10, y + d + 4, w + 20, 24, 6, c);
  const cols = Math.max(3, Math.round(w / 75)), cw = (w + 20) / cols, rows = Math.max(2, Math.round(d / 99)), ch = d / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) if ((i + j) % 2) { g.fillStyle = 'rgba(255,245,225,.16)'; g.fillRect(x - 10 + i * cw, y + 8 + j * ch, cw, ch - 4); }
  TOP(g, x - 11, y - 14, w + 22, 14, 6, '#f8efdf'); // turned-back sheet, above the first row of icons
  TOP(g, x - 14, y + d + 22, w + 28, 14, 7, WD); FRONT(g, x - 14, y + d + 34, w + 28, 24, 4, '#c18d63');
  for (const px of [x - 20, x + w + 6]) { FRONT(g, px, y + d + 16, 14, 52, 4, '#c18d63'); el(g, px + 7, y + d + 14, 10, 7); fl(g, tint(WD, 1.15)); }
}
// ------------------------------------------------------------ tables
function dining(g, x, y, w, d) {
  const at = w > 220 ? [0.28, 0.72] : [0.5];
  for (const t of at) chair(g, x + w * t, y - 6, 0);
  chair(g, x - 26, y + d * 0.55, -1); chair(g, x + w + 26, y + d * 0.55, 1);
  table(g, x, y, w, d);
  
}
function round(g, rx, ry) { // centred on (0, 0)
  chair(g, 0, -ry - 4, 0); chair(g, -rx - 14, 0, -1); chair(g, rx + 14, 0, 1);
  SHE(g, 0, 46, rx * 0.8, ry * 0.5);
  for (const lx of [-rx * 0.55, rx * 0.55]) LEG(g, lx, ry * 0.3, ry * 0.7 + 30, 13);
  g.beginPath(); g.moveTo(-rx, 0); g.lineTo(-rx, 15); g.ellipse(0, 15, rx, ry, 0, Math.PI, 0, true); g.lineTo(rx, 0); g.closePath(); fl(g, grad(g, 0, ry + 15, WDF, tint(WDF, 0.72)));
  el(g, 0, 0, rx, ry); fl(g, grad(g, -ry, ry, tint(WD, 1.15), WD));
  el(g, 0, 0, rx - 12, ry - 10); g.strokeStyle = 'rgba(246,234,212,.55)'; g.lineWidth = 3; g.stroke(); // inlaid ring, outside the icons
}
function pool(g, x, y, w, d, R) { // (x, y, w, d) = the felt, R = rail width
  SH(g, x - R + 6, y, w + 2 * R, d + R + 38);
  for (const lx of [x - 2, x + w + 2]) LEG(g, lx, y + d + R + 16, 36, 24);
  FRONT(g, x - R + 6, y + d + R - 14, w + 2 * R - 12, 36, 7, WDF); rrp(g, x - 8, y + d + R, w + 16, 14, 4); ln(g);
  TOP(g, x - R, y - R, w + 2 * R, d + 2 * R, 20, WD); grain(g, x - R, y - R, w + 2 * R, d + 2 * R, 13);
  rrp(g, x - 4, y - 4, w + 8, d + 8, 6); const q = g.createRadialGradient(x + w / 2, y + d / 2, 10, x + w / 2, y + d / 2, Math.max(40, w * 0.65)); q.addColorStop(0, '#579970'); q.addColorStop(1, '#356b4d'); fl(g, q);
  g.fillStyle = 'rgba(0,30,15,.28)'; g.fillRect(x - 3, y - 3, w + 6, 6);
  const pr = R * 0.46;
  for (const [px, py] of [[x - 5, y - 5], [x + w / 2, y - 7], [x + w + 5, y - 5], [x - 5, y + d + 5], [x + w / 2, y + d + 7], [x + w + 5, y + d + 5]]) { el(g, px, py, pr, pr * 0.85); fl(g, '#c9a25a'); el(g, px, py, pr * 0.7, pr * 0.58); fl(g, '#17120e', 0.6); }
  for (const t of [0.2, 0.35, 0.65, 0.8]) for (const py of [y - R * 0.62, y + d + R * 0.62]) { el(g, x + w * t, py, 2.4, 2); g.fillStyle = '#f6ead4'; g.fill(); }
}
function balls(g, x, y, w, d, free) { for (const [bx, by, c] of [[x + 14, y + d - 12, '#e8c24e'], [x + 28, y + d - 16, '#c4483c'], [x + w - 14, y + 14, '#2d2a30'], [x + w - 16, y + d - 12, '#f6f2e8']]) if (free(bx, by, 8)) { el(g, bx + 2, by + 5, 7, 3.5); g.fillStyle = 'rgba(0,25,10,.4)'; g.fill(); el(g, bx, by, 7.5, 7.5); fl(g, c, 0.8); el(g, bx - 2.5, by - 2.5, 2.2, 2.2); g.fillStyle = 'rgba(255,255,255,.8)'; g.fill(); } }
function dresser(g, x, y, w, d) {
  const h = 66; SH(g, x + 6, y + 18, w, d + h);
  for (const lx of [x + 14, x + w - 14]) LEG(g, lx, y + d + h - 4, 13, 14);
  FRONT(g, x + 2, y + d - 6, w - 4, h + 6, 6, WDF);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const dx = x + 10 + i * (w - 20) / 2, dy = y + d + 6 + j * 28, dw = (w - 20) / 2 - 6; rrp(g, dx + 3, dy, dw, 24, 4); fl(g, grad(g, dy, dy + 24, '#b5835a', '#946342')); el(g, dx + 3 + dw / 2, dy + 12, 9, 3.4); fl(g, '#e0c35a', 0.8); }
  TOP(g, x - 4, y, w + 8, d, 8, WD); grain(g, x, y, w, d, 11);
}
// a glass terrarium on a low wooden stand: the icons lie on its mesh lid, the jungle shows through the front glass
function terrarium(g, x, y, w, d, seed) {
  const gh = 60, sh = 20, R = U.rng(seed + 11), gy = y + d - 2, by = gy + gh;
  SH(g, x + 2, y + 12, w + 6, d + gh + sh + 6, 10);
  for (const lx of [x + 12, x + w - 12]) LEG(g, lx, by + sh - 2, 12, 10);
  rrp(g, x - 7, by - 4, w + 14, 8, 3); fl(g, grad(g, by - 4, by + 4, tint(WD, 1.15), WD));
  FRONT(g, x - 5, by + 3, w + 10, sh - 2, 4, WDF);
  g.save(); rrp(g, x, gy, w, gh, 3); g.clip();
  g.fillStyle = grad(g, gy, by, '#355f4c', '#1f3a30'); g.fillRect(x, gy, w, gh);
  // back leaves, a branch, front plants, moss and soil
  for (let i = 0; i < Math.max(4, w / 14); i++) { const lx = x + R() * w, ly = gy + 14 + R() * gh * 0.5, a = -1.6 + (R() - 0.5) * 1.6; el(g, lx, ly, 13 + R() * 9, 4.5 + R() * 2.5, a); g.fillStyle = ['#3f7a4a', '#4f8c46', '#2f6a48'][i % 3]; g.fill(); }
  g.strokeStyle = '#6a4630'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + w * 0.1, by - 12); g.quadraticCurveTo(x + w * 0.45, gy + gh * 0.3, x + w * 0.85, gy + gh * 0.42); g.stroke();
  g.strokeStyle = 'rgba(255,230,190,.25)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + w * 0.12, by - 14); g.quadraticCurveTo(x + w * 0.45, gy + gh * 0.27, x + w * 0.84, gy + gh * 0.39); g.stroke();
  for (let i = 0; i < Math.max(3, w / 22); i++) { const fx = x + 8 + R() * (w - 16), fy = by - 10; for (let k = -2; k <= 2; k++) { el(g, fx + k * 5, fy - 9 - Math.abs(k) * -2, 3.2, 10, k * 0.35); g.fillStyle = k % 2 ? '#6fae4c' : '#82c058'; g.fill(); } }
  g.fillStyle = '#5c3e2a'; g.fillRect(x, by - 9, w, 9);
  g.fillStyle = '#6e9a3c'; g.beginPath(); g.moveTo(x, by - 8); for (let px = x; px <= x + w + 8; px += 8) g.quadraticCurveTo(px + 4, by - 13 - R() * 3, px + 8, by - 8); g.lineTo(x + w, by); g.lineTo(x, by); g.fill();
  { const fx = x + w * (0.3 + R() * 0.4), fy = gy + gh * 0.42 - 4; el(g, fx, fy, 6, 3.6); g.fillStyle = '#e8622a'; g.fill(); el(g, fx - 1.5, fy - 1, 2.4, 1.2); g.fillStyle = '#222a3a'; g.fill(); el(g, fx + 4, fy - 2.6, 1.6, 1.6); g.fillStyle = '#16141c'; g.fill(); } // a dart frog on the branch
  g.fillStyle = 'rgba(210,240,255,.12)'; g.fillRect(x, gy, w, gh);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + w * 0.12, gy + gh); g.lineTo(x + w * 0.12 + gh * 0.6, gy); g.moveTo(x + w * 0.2, gy + gh); g.lineTo(x + w * 0.2 + gh * 0.35, gy + gh * 0.4); g.stroke();
  g.restore();
  rrp(g, x, gy, w, gh, 3); g.strokeStyle = '#3a3c44'; g.lineWidth = 2.4; g.stroke(); ln(g, 1);
  for (const cx of [x + 1.5, x + w - 1.5]) { g.fillStyle = '#4a4d56'; g.fillRect(cx - 2, gy, 4, gh); }
  // the lid: glass in a thin dark frame, the canopy seen through it, a mesh vent strip at the back
  rrp(g, x - 3, y - 3, w + 6, d + 6, 5); g.fillStyle = '#4a4d56'; g.fill(); ln(g);
  g.save(); rrp(g, x + 2, y + 2, w - 4, d - 4, 3); g.clip();
  g.fillStyle = grad(g, y, y + d, '#4f7d58', '#3c6a4c'); g.fillRect(x, y, w, d);
  for (let i = 0; i < w * d / 420; i++) { el(g, x + R() * w, y + R() * d, 9 + R() * 10, 5 + R() * 5, R() * 3); g.fillStyle = ['rgba(98,150,84,.55)', 'rgba(70,120,72,.55)', 'rgba(124,170,96,.4)'][i % 3]; g.fill(); }
  g.fillStyle = 'rgba(215,240,255,.16)'; g.fillRect(x, y, w, d);
  g.fillStyle = '#3c3f47'; g.fillRect(x, y, w, 9); g.strokeStyle = 'rgba(190,200,215,.25)'; g.lineWidth = 1; g.beginPath(); for (let px = x + 3; px < x + w; px += 3) { g.moveTo(px, y); g.lineTo(px, y + 9); } g.stroke();
  g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x + w * 0.62, y + d); g.lineTo(x + w * 0.62 + d * 0.5, y + 9); g.stroke();
  g.restore();
  rrp(g, x - 3, y - 3, w + 6, d + 6, 5); g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1.2; g.stroke();
}
// ------------------------------------------------------------ layout of every kind
const PAD = 14, SOFAS = ['#8cb2a7', '#b3a3c4', '#a6b98a', '#d3a08c'];
const soften = (m) => 0.45 + 0.55 * m;
// returns the surface (x, y, w, d) that holds the icons and ext = [left, top, right, bottom] of the whole piece
function geom(kind, hw, hd, m = 1) {
  const P = PAD * m, k = soften(m), x = -hw - P, w = 2 * (hw + P), y = -hd - P * 0.6, d = 2 * hd + P * 1.2;
  const G = (sx, sy, sw, sd, l, t, r, b, more) => ({ x: sx, y: sy, w: sw, d: sd, ext: [sx - l, sy - t, sx + sw + r, sy + sd + b], ...more });
  switch (kind) {
    case 'sofa': { const A = 46 * k; return G(x, y, w, d, A + 2, 94 * k + 2, A + 6, 56, { A, k }); }
    case 'chaise': return G(x, y, w, d + 8, 30 * k + 2, 80 * k + 2, 8, 58, { k });
    case 'bed': return G(x, -hd - 6, w, 2 * hd + 12, 22, 120, 24, 74);
    case 'pool': { const R = 16 + 12 * m; return G(-hw - 12 * m, -hd - 8 * m, 2 * hw + 24 * m, 2 * hd + 16 * m, R + 2, R + 2, R + 6, R + 42, { R }); }
    case 'cushion': return G(x, y, w, d, 4, 4, 10, 36);
    case 'terrarium': return G(x, y, w, d, 10, 4, 14, 90);
    case 'catbed': { const rx = hw + 34 * m, ry = hd + 28 * m; return { rx, ry, ext: [-rx - 6, -ry - 4, rx + 8, ry + 38] }; }
    case 'round': { const rx = hw * 1.3 + 14 * m, ry = Math.max(hd * 1.3 + 10 * m, rx * 0.66); return { rx, ry, ext: [-rx - 46, -ry - 74, rx + 46, ry + 54] }; }
    case 'dining': return G(x, y, w, d, 56, 68, 56, 52);
    case 'desk': { const dd = Math.max(d, 172); return G(x, y, w + 150, dd, 4, 4, 10, 116); } // icons left, a strip for the laptop
    case 'coffee': return G(x, y, w + 60 * m, d, 4, 4, 10, 32);
    default: return G(x, y, w, d, 8, 4, 12, 84); // dresser
  }
}
// draw(g, kind, hw, hd, m, free(x, y, r), seed, fab, icons [[x, y]]) -> napping spots [[x, y, tag]] (local).
// Only soft things give spots: nobody naps on a table, a desk or the clutter on it.
function draw(g, kind, hw, hd, m, free, seed, fab, icons = []) {
  const G = geom(kind, hw, hd, m), { x, y, w, d } = G, sp = [], R = U.rng(seed);
  const sample = (x0, y0, ww, hh, tag) => { for (let px = x0 + 22; px < x0 + ww - 14; px += 34) for (let py = y0 + 22; py < y0 + hh - 10; py += 34) sp.push([px, py, tag]); };
  if (kind === 'sofa') { sofa(g, x, y, w, d, SOFAS[(seed >>> 3) % SOFAS.length], G.A, G.k, seamX(icons)); for (const s of [x - G.A / 2, x + w + G.A / 2]) sp.push([s, y + d * 0.25, 'sofa'], [s, y + d * 0.6, 'sofa']); sample(x, y, w, d, 'sofa'); }
  else if (kind === 'chaise') { chaise(g, x, y, w, d, G.k); sample(x, y, w, d, 'sofa'); }
  else if (kind === 'bed') { bed(g, x, y, w, d, (fab && fab[0]) || '#8fadc4'); sample(x, y, w, d + 24, 'bed'); }
  else if (kind === 'cushion') { pouf(g, x, y, w, d, (fab && fab[0]) || '#c294a6'); sample(x, y, w, d, 'cushion'); }
  else if (kind === 'terrarium') terrarium(g, x, y, w, d, seed);
  else if (kind === 'catbed') { catbed(g, 0, 0, G.rx, G.ry, (fab && fab[0]) || '#cf7350'); for (let i = 0; i < 20; i++) { const a = R() * TAU, q = 0.3 + R() * 0.45; sp.push([Math.cos(a) * q * (G.rx - 17), 4 + Math.sin(a) * q * (G.ry - 14), 'catbed']); } }
  else if (kind === 'round') { round(g, G.rx, G.ry); const c = [[G.rx * 0.6, 0], [-G.rx * 0.6, 0], [0, -G.ry * 0.55]].find(([px, py]) => free(px, py, 24)); if (c) mug(g, c[0], c[1]); }
  else if (kind === 'dining') { dining(g, x, y, w, d); const c = [[0, 0], [w * 0.25, 0], [-w * 0.25, 0]].find(([px, py]) => free(px, py, 24)); if (c) mug(g, c[0], c[1]); }
  else if (kind === 'desk') { table(g, x, y, w, d, 36, seed); laptop(g, x + w - 72, y + d - 84); mug(g, x + w - 30, y + 24); notebook(g, x + w - 100, y + 30); deskChair(g, x + w - 72, y + d + 66); }
  else if (kind === 'coffee') { table(g, x, y, w, d, 16, seed); if (free(x + w - 32, y + d - 30, 18)) mug(g, x + w - 32, y + d - 30); if (free(x + w - 32, y + 32, 20)) notebook(g, x + w - 32, y + 32); }
  else if (kind === 'pool') { pool(g, x, y, w, d, G.R); balls(g, x, y, w, d, free); }
  else dresser(g, x, y, w, d);
  return sp;
}
window.Furniture = { geom, draw, sofa, kit: { tint, ln, grad, rrp, el, poly, fl, TOP, FRONT, SH, SHE, LEG, pillow, WD, WDF }, kinds: ['sofa', 'chaise', 'bed', 'pool', 'cushion', 'terrarium', 'catbed', 'round', 'dining', 'desk', 'coffee', 'dresser'] };
})();

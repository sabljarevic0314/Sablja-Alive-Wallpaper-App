'use strict';
// Cat Laser's cats: drawn live every frame so tails lag and swish, ears flick, eyes blink and paws step. Eight looks
// (short, soft and long fur; Siamese, Persian, a chonk). Gradients are cached per coat; the single outline round each
// cat comes from drawing the body twice (strokes first, then fills) - no blur, no off-screen buffers.
(function () {
const TAU = Math.PI * 2;
let g = null, RIM = false, FACE = 1, TOY = true;
// fur: 0 short and sleek, 1 soft, 2 long and fluffy.  w/h = build, ear = ear size, tw = tail thickness
const COATS = [
  { name: 'orange', label: 'Ginger tabby', base: '#f2a456', hi: '#ffd7a0', lo: '#cf7a2e', belly: '#fff1da', mark: '#c9702a', eye: '#7fbf45', stripe: true, fur: 1 },
  { name: 'black', label: 'Black shorthair', base: '#45414f', hi: '#716c80', lo: '#2a2733', belly: '#5c5767', mark: '#2a2733', eye: '#f3c53a', fur: 0, w: 0.94, h: 0.92, ear: 1.12, tw: 0.72 },
  { name: 'white', label: 'White fluffball', base: '#f7f2ea', hi: '#ffffff', lo: '#d8cdc2', belly: '#ffffff', mark: '#d8cdc2', eye: '#5fb0e8', fur: 2 },
  { name: 'grey', label: 'Silver tabby', base: '#a7abb8', hi: '#d6d9e2', lo: '#747889', belly: '#f1f0f2', mark: '#5f6374', eye: '#e0bb3c', stripe: true, fur: 0, tw: 0.8 },
  { name: 'calico', label: 'Calico', base: '#fbf3e6', hi: '#ffffff', lo: '#dccbb2', belly: '#ffffff', mark: '#dccbb2', eye: '#7fbb5c', calico: true, fur: 0, tw: 0.82 },
  { name: 'siamese', label: 'Siamese', base: '#efe0c6', hi: '#fff6e4', lo: '#cdb593', belly: '#f8eeda', mark: '#5a3d31', eye: '#46a6f0', points: '#5a3d31', fur: 0, w: 0.9, h: 0.86, ear: 1.36, tw: 0.62 },
  { name: 'persian', label: 'Persian', base: '#e9cfa8', hi: '#fff0d6', lo: '#c4a074', belly: '#fff4e0', mark: '#c4a074', eye: '#e8892a', fur: 2, flat: true, w: 1.14, h: 1.12, ear: 0.7, tw: 1.3 },
  { name: 'fat', label: 'Chonk', base: '#8d93a6', hi: '#bcc1cf', lo: '#62687c', belly: '#fbf8f2', mark: '#62687c', eye: '#c9d94a', fat: true, fur: 0, w: 1.42, h: 1.3, ear: 0.86, speed: 0.6 },
];
const GAITS = { black: 'sneak', white: 'prance', calico: 'hop', siamese: 'catwalk', persian: 'glide', fat: 'waddle' }; // the others trot
for (const C of COATS) { C.gait = GAITS[C.name] || 'trot'; C.w = C.w || 1; C.h = C.h || 1; C.ear = C.ear || 1; C.tw = C.tw || 1; C.speed = C.speed || 1; }
const LINE = 'rgba(95,52,35,.42)';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);
const el = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); };
const stroke = (w = 1, c = LINE) => { g.lineWidth = w; g.strokeStyle = c; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
// an ellipse whose edge breaks into soft tufts: the fluff
function fluff(cx, cy, rx, ry, n, len, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot), P = (a, k) => { const x = Math.cos(a) * (rx + k), y = Math.sin(a) * (ry + k); return [cx + x * c - y * s, cy + x * s + y * c]; };
  g.beginPath(); g.moveTo(...P(0, 0));
  for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, am = lerp(a0, a1, 0.72), tip = P(am + 0.06, len * (0.7 + 0.5 * ((i * 7) % 3) / 2)); g.quadraticCurveTo(...P(lerp(a0, a1, 0.35), len * 0.5), ...tip); g.quadraticCurveTo(...P(lerp(a0, a1, 0.8), 0), ...P(a1, 0)); }
  g.closePath();
}
// gradients are built once per coat and reused every frame
function coatFill(C, x, y, r) { let q = C.gHead; if (!q) { q = C.gHead = g.createRadialGradient(x - r * 0.35, y - r * 0.5, 1, x, y, r * 1.35); q.addColorStop(0, C.hi); q.addColorStop(0.5, C.base); q.addColorStop(1, C.lo); } g.fillStyle = q; g.fill(); }
// paint the current body part: in the rim pass only its outline, in the fill pass only its inside
const part = (style) => { if (RIM) { g.lineWidth = 2.6; g.strokeStyle = LINE; g.lineJoin = 'round'; g.stroke(); } else { g.fillStyle = style; g.fill(); } };
// every body part shares one top-to-bottom coat gradient, so overlapping parts melt into a single animal
function skin(C) { let q = C.gSkin; if (!q) { q = C.gSkin = g.createLinearGradient(0, -52, 0, 4); q.addColorStop(0, C.hi); q.addColorStop(0.45, C.base); q.addColorStop(1, C.lo); } return q; }
function markings(C, cx, cy, rx, ry, path) {
  if (RIM || (!C.stripe && !C.calico && !C.fat)) return;
  g.save(); path(); g.clip();
  if (C.stripe) { g.strokeStyle = C.mark; g.globalAlpha = 0.6; g.lineCap = 'round'; for (let k = -2; k <= 2; k++) { g.lineWidth = 3.8 - Math.abs(k) * 0.6; g.beginPath(); g.moveTo(cx + k * rx * 0.34, cy - ry - 4); g.quadraticCurveTo(cx + k * rx * 0.34 + 5, cy - ry * 0.5, cx + k * rx * 0.32, cy - ry * 0.05); g.stroke(); } g.globalAlpha = 1; }
  if (C.calico) { g.fillStyle = '#ec9a45'; el(cx - rx * 0.5, cy - ry * 0.55, rx * 0.46, ry * 0.62, 0.4); g.fill(); g.fillStyle = '#4b4552'; el(cx + rx * 0.5, cy - ry * 0.4, rx * 0.36, ry * 0.5, -0.5); g.fill(); }
  if (C.fat) { g.fillStyle = C.belly; el(cx + rx * 0.2, cy + ry * 0.62, rx * 0.82, ry * 0.66); g.fill(); }
  g.restore();
}
function puff(C, cx, cy, rx, ry, rot = 0, n = 18) {
  rx *= C.w; ry *= C.h; const len = [0.5, 2.8, 4.2][C.fur];
  const path = () => { if (C.fur) fluff(cx, cy, rx, ry, n + (C.fur === 2 ? 10 : 0), len, rot); else el(cx, cy, rx, ry, rot); };
  path(); part(skin(C)); markings(C, cx, cy, rx, ry, path);
}
// tail: a chain of discs along a curve that follows through, each part lagging behind the one before
function tail(C, x, y, dir, up, t, amp, speed, len = 46) {
  const pts = []; let px = x, py = y; const base = 7 * C.tw;
  for (let i = 0; i <= 16; i++) { const k = i / 16, a = dir + up * k + Math.sin(t * speed - k * 3.2) * amp * (0.25 + k); if (i) { px += Math.cos(a) * len / 16; py += Math.sin(a) * len / 16; } pts.push([px, py, base + Math.sin(k * Math.PI) * 2.4 * C.tw * (C.fur + 0.4) / 1.4 - k * 1.4 * C.tw]); }
  pts.forEach(([qx, qy, r], i) => { const k = i / 16, col = C.points ? (k < 0.2 ? C.base : C.points) : C.stripe && i % 4 === 3 ? C.mark : C.calico ? (k > 0.65 ? '#4b4552' : k > 0.35 ? '#ec9a45' : C.base) : (C.stripe || C.fat) && k > 0.84 ? C.belly : C.base;
    if (C.fur === 2) fluff(qx, qy, r, r, 9, 2.4, i); else el(qx, qy, r, r); part(col); });
}
function paw(C, x, y, rx = 7.5, ry = 5.5, far = false, beans = false) {
  el(x, y, rx, ry); part(C.points || (far ? C.lo : (C.stripe || C.calico || C.fat ? C.belly : C.base)));
  if (RIM) return;
  if (beans) { g.fillStyle = '#ef9aa8'; el(x, y + 1.2, rx * 0.42, ry * 0.38); g.fill(); for (const d of [-0.55, 0, 0.55]) { el(x + d * rx, y - ry * 0.45, rx * 0.17, ry * 0.2); g.fill(); } return; }
  if (!far) { g.beginPath(); for (const d of [-2, 2.2]) { g.moveTo(x + d, y + ry * 0.25); g.lineTo(x + d, y + ry * 0.75); } stroke(0.7); }
}
// a leg is a soft cone: broad where it leaves the body, narrow at the ankle, ending in a paw
function stub(C, x0, y0, x1, y1, far, w = 7) {
  const r0 = w * 1.45 * (C.fat ? 1.2 : C.w), r1 = w * 0.72 * (C.fat ? 1.25 : C.tw < 0.7 ? 0.82 : 1), ax = x1, ay = y1 - 4;
  const a = Math.atan2(ay - y0, ax - x0), off = Math.acos(clamp((r0 - r1) / Math.max(1, Math.hypot(ax - x0, ay - y0)), -1, 1));
  g.beginPath(); g.arc(x0, y0, r0, a + off, a - off + TAU); g.arc(ax, ay, r1, a - off, a + off); g.closePath();
  part(far ? C.lo : skin(C));
  if (C.points && !RIM) { g.beginPath(); g.moveTo(lerp(x0, ax, 0.55), lerp(y0, ay, 0.55)); g.lineTo(ax, ay); g.lineWidth = r1 * 2; g.lineCap = 'round'; g.strokeStyle = C.points; g.stroke(); }
  paw(C, ax + 1, y1 - 3, r1 + 2, r1 * 0.92 + 0.6, far);
}
// Catlike head: almond eyes tipped up at the outer corners with slit pupils, tall ears, whisker pads, nose and chin.
// eyes: open | closed | happy | half | wide | wink.  mouth: w | open | yawn | blep
function head(C, x, y, o) {
  if (RIM) return;
  const { eyes = 'open', mouth = 'w', rot = 0, flick = 0, look = [0, 0], flat = 0 } = o;
  g.save(); g.translate(x, y); g.rotate(rot); if (C.fat) g.scale(1.06, 0.97);
  const dark = C.name === 'black' || C.points ? '#d9d0de' : '#4a2c22';
  // ears: tall triangles with a dark rim and tufted inside
  for (const d of [-1, 1]) { g.save(); g.translate(d * 14.5, -12); g.scale(C.ear, C.ear * 1.04); g.rotate(d * (0.16 + flat * 0.9) + (d > 0 ? flick : -flick * 0.3));
    g.beginPath(); g.moveTo(-9.5, 5); g.quadraticCurveTo(-5, -9, d * 1.5, -20); g.quadraticCurveTo(6, -9, 9.5, 5); g.closePath(); g.fillStyle = C.points || (C.calico ? (d < 0 ? '#ec9a45' : '#4b4552') : C.base); g.fill(); stroke(1);
    g.beginPath(); g.moveTo(-5, 3); g.quadraticCurveTo(-2.5, -7, d * 1.2, -14.5); g.quadraticCurveTo(3.5, -6, 5.5, 3); g.closePath(); g.fillStyle = C.name === 'black' ? '#7d5c6c' : '#dd9a9a'; g.fill();
    g.strokeStyle = 'rgba(255,248,236,.85)'; g.lineWidth = 0.8; g.beginPath(); for (const [a, b] of [[-d * 3.5, -7], [-d * 1.5, -9], [0, -6]]) { g.moveTo(-d * 4, 3); g.quadraticCurveTo(a, 0, a * 0.7, b); } g.stroke(); g.restore(); }
  // skull: flat crown, wide cheeks, narrowing to the chin
  const W = C.fat ? 26 : C.flat ? 25 : C.points ? 21 : 23, FL = [0, 2.6, 3.6][C.fur];
  const shape = () => { g.beginPath(); g.moveTo(0, -17); g.bezierCurveTo(12, -17.5, 19, -12, 20.5, -3); g.bezierCurveTo(W + 1, 2, W + 2, 8, W - 3, 10.5); if (C.points) { g.quadraticCurveTo(10, 15, 0, 21); g.quadraticCurveTo(-10, 15, -W + 3, 10.5); } else { g.bezierCurveTo(13, 17, 8, 19, 0, 19.5); g.bezierCurveTo(-8, 19, -13, 17, -W + 3, 10.5); } g.bezierCurveTo(-W - 2, 8, -W - 1, 2, -20.5, -3); g.bezierCurveTo(-19, -12, -12, -17.5, 0, -17); g.closePath(); };
  if (C.fur || C.fat) for (const d of [-1, 1]) for (const [dy, l] of [[2, 8], [7, 9], [11, 6]]) { const L = l * (C.fur === 2 ? 1.35 : 0.8); g.beginPath(); g.moveTo(d * (W - 6), dy - 4); g.quadraticCurveTo(d * (W + 2), dy, d * (W - 2 + L), dy + 4); g.quadraticCurveTo(d * (W - 1), dy + 3, d * (W - 8), dy + 4); g.fillStyle = C.base; g.fill(); }
  shape(); coatFill(C, 0, 0, 25); stroke(1);
  g.save(); shape(); g.clip();
  if (C.calico) { g.fillStyle = '#ec9a45'; el(-17, -10, 14, 13); g.fill(); g.fillStyle = '#4b4552'; el(18, -13, 11, 12); g.fill(); }
  if (C.stripe) { g.strokeStyle = C.mark; g.globalAlpha = 0.75; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); // the tabby "M", cheek bars
    g.moveTo(-9, -8); g.lineTo(-7.5, -15.5); g.lineTo(-3.5, -9.5); g.lineTo(0, -16); g.lineTo(3.5, -9.5); g.lineTo(7.5, -15.5); g.lineTo(9, -8); for (const d of [-1, 1]) { g.moveTo(d * 15, 2); g.quadraticCurveTo(d * 20, 3, d * 26, 1); g.moveTo(d * 14, 7); g.quadraticCurveTo(d * 19, 9, d * 25, 8); } g.stroke(); g.globalAlpha = 1; }
  if (C.points) { let q = C.gMask; if (!q) { q = C.gMask = g.createRadialGradient(0, 7, 3, 0, 5, 20); q.addColorStop(0, C.points); q.addColorStop(0.55, C.points); q.addColorStop(1, 'rgba(90,61,49,0)'); } g.fillStyle = q; el(0, 5, 21, 19); g.fill(); }
  else { // nose bridge, muzzle and chin in the lighter coat
    g.fillStyle = C.name === 'black' ? '#4d4859' : C.belly; g.globalAlpha = 0.95; g.beginPath(); g.moveTo(-2, -4); g.quadraticCurveTo(-3, 4, -11, 8); g.quadraticCurveTo(-13, 18, 0, 20); g.quadraticCurveTo(13, 18, 11, 8); g.quadraticCurveTo(3, 4, 2, -4); g.closePath(); g.fill(); g.globalAlpha = 1; }
  g.restore();
  // whisker pads
  for (const d of [-1, 1]) { el(d * 4.6, C.flat ? 8 : 10, 5.4, 4.2); g.fillStyle = C.points ? C.points : C.name === 'black' ? '#585264' : C.belly; g.fill(); g.fillStyle = 'rgba(80,45,30,.55)'; for (const [dx, dy] of [[3, 9], [5.8, 9.4], [4, 11.4], [7, 11.6]]) { el(d * dx, dy - (C.flat ? 2 : 0), 0.55, 0.55); g.fill(); } }
  el(0, C.flat ? 12 : 15.4, 3.4, 2.4); g.fillStyle = C.points ? C.points : C.name === 'black' ? '#4d4859' : C.belly; g.fill(); // chin
  // eyes
  for (const d of [-1, 1]) { const mode = eyes === 'wink' ? (d > 0 ? 'happy' : 'open') : eyes, ex = d * (C.flat ? 11.5 : 9.8), ey = C.flat ? 1 : -0.5;
    g.save(); g.translate(ex, ey); g.scale(d, 1); g.rotate(-0.2); // outer corner higher
    const rx = 6.4, ry = 4.9 * (mode === 'wide' ? 1.3 : mode === 'half' ? 0.55 : 1);
    if (mode === 'closed' || mode === 'happy') { g.beginPath(); g.moveTo(-rx, 0); g.quadraticCurveTo(0, mode === 'happy' ? -4 : 3.4, rx, -1); stroke(1.6, dark); g.restore(); continue; }
    const lens = () => { g.beginPath(); g.moveTo(-rx, 1.2); g.bezierCurveTo(-rx * 0.45, -ry * 1.2, rx * 0.55, -ry * 1.25, rx, -1.2); g.bezierCurveTo(rx * 0.5, ry * 1.05, -rx * 0.5, ry * 1.15, -rx, 1.2); g.closePath(); };
    lens(); g.fillStyle = C.eye; g.fill(); g.save(); lens(); g.clip(); g.fillStyle = 'rgba(255,248,170,.55)'; el(0, ry * 0.7, rx * 0.8, ry * 0.6); g.fill(); g.fillStyle = 'rgba(30,40,10,.35)'; el(0, -ry * 0.95, rx, ry * 0.55); g.fill();
    el(look[0] * 1.5 * d, look[1], mode === 'wide' ? rx * 0.5 : 2, ry * 0.95); g.fillStyle = '#120a0c'; g.fill(); // slit pupil
    g.fillStyle = '#fff'; el(-1.8, -1.6, 1.25, 1.25); g.fill(); g.restore();
    lens(); stroke(1.3, 'rgba(45,22,16,.85)');
    g.beginPath(); g.moveTo(-rx, 1.2); g.lineTo(-rx - 1.8, 2.6); stroke(1.1, 'rgba(45,22,16,.7)'); // tear line at the inner corner
    g.restore(); }
  // nose and mouth
  const ny = C.flat ? 4.4 : 6.4;
  g.beginPath(); g.moveTo(-3, ny); g.quadraticCurveTo(0, ny - 1.2, 3, ny); g.quadraticCurveTo(1.4, ny + 2.6, 0, ny + 3); g.quadraticCurveTo(-1.4, ny + 2.6, -3, ny); g.fillStyle = C.name === 'black' || C.points ? '#8a5a64' : '#d9808a'; g.fill(); stroke(0.7, 'rgba(90,35,35,.6)');
  const my = ny + 3;
  if (mouth === 'yawn' || mouth === 'open') { const h = mouth === 'yawn' ? 8 : 3.4; el(0, my + 2 + h * 0.6, h * 0.8, h); g.fillStyle = '#6e2433'; g.fill(); g.fillStyle = '#e9828e'; el(0, my + 2 + h, h * 0.55, h * 0.4); g.fill(); g.fillStyle = '#fff'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 1.6, my + 1); g.lineTo(d * 3.6, my + 1); g.lineTo(d * 2.5, my + 4.6); g.fill(); } }
  else { g.beginPath(); g.moveTo(0, my); g.lineTo(0, my + 2.2); g.moveTo(0, my + 2.2); g.quadraticCurveTo(-1.6, my + 4.4, -4.6, my + 3); g.moveTo(0, my + 2.2); g.quadraticCurveTo(1.6, my + 4.4, 4.6, my + 3); stroke(1, dark);
    if (mouth === 'blep') { el(0, my + 5, 2.2, 2.8); g.fillStyle = '#e9828e'; g.fill(); } }
  // long whiskers and brow hairs
  g.strokeStyle = C.name === 'white' || C.name === 'persian' || C.calico ? 'rgba(130,110,105,.65)' : 'rgba(255,250,240,.88)'; g.lineWidth = 0.75; g.beginPath();
  for (const d of [-1, 1]) { for (const [a, b] of [[8.4, 2], [10, 8], [11.4, 14]]) { g.moveTo(d * 7, a); g.quadraticCurveTo(d * 24, a - 4, d * 38, b); } for (const k of [0, 3]) { g.moveTo(d * (8 + k), -7); g.quadraticCurveTo(d * (11 + k), -13, d * (17 + k), -14); } }
  g.stroke();
  g.restore();
}

const shadow = (x, y, rx) => { if (RIM) return; el(x, y, rx, rx * 0.26); g.fillStyle = 'rgba(55,25,8,.16)'; g.fill(); };
const chest = (C, x, y) => { if (!C.fur || RIM) return; g.fillStyle = C.belly; g.globalAlpha = C.name === 'black' ? 0.8 : 1; fluff(x, y, 10, 11, 12, 4); g.fill(); g.globalAlpha = 1; };
// blinking and ear flicks run on every cat's own clock
const blink = (t, seed, base = 'open') => { const k = (t * 0.9 + seed * 1.7) % 3.4; return k < 0.14 ? 'closed' : k > 1.9 && k < 2.0 && seed % 2 ? 'closed' : base; };
const flick = (t, seed) => { const k = (t + seed * 2.3) % 4.2; return k < 0.35 ? Math.sin(k / 0.35 * Math.PI * 2) * 0.3 : 0; };

// one stepping leg: hx = hip, phase, reach = stride, up = how high the paw lifts
const stepLeg = (C, hx, hy, phase, far, reach, up, base = 0, w = 6.5) => stub(C, hx, hy, hx + Math.sin(phase) * reach, (far ? -2 : 1) - Math.max(0, Math.cos(phase)) * up + base, far, w);
const WALK = {
  trot(C, t, s) { // bouncy
    const p = t * 9 * C.speed, b = Math.abs(Math.sin(p)), sq = (1 - b) * 0.08;
    shadow(0, 0, (36 - b * 5) * C.w);
    tail(C, -24 * C.w, -30 - b * 6, Math.PI * 1.12, 1.25, t, 0.28, 9);
    stepLeg(C, -11, -21 - b * 6, p + Math.PI, true, 9, 7); stepLeg(C, 15, -21 - b * 6, p, true, 9, 7);
    g.save(); g.translate(0, -27 - b * 6); g.rotate(Math.sin(p) * 0.06); g.scale(1 + sq, 1 - sq); g.translate(0, 27); puff(C, -2, -27, 28, 19, 0, 22); g.restore();
    stepLeg(C, -17, -21 - b * 6, p, false, 9, 7); stepLeg(C, 10, -21 - b * 6, p + Math.PI, false, 9, 7);
    chest(C, 17, -27 - b * 6);
    head(C, 22, -50 - b * 6 + Math.sin(p * 2 - 1.2) * 2.4, { eyes: blink(t, s), rot: Math.sin(p - 0.8) * 0.09, flick: Math.sin(p * 2 - 2) * 0.12, mouth: 'w' });
  },
  sneak(C, t, s) { // slinking low, one careful paw at a time, tail trailing, ears half back
    const p = t * 7, sh = Math.sin(p * 0.5) * 1.5;
    shadow(0, 0, 40);
    tail(C, -26, -19, Math.PI * 0.97, -0.35, t, 0.2, 2.6, 52);
    stepLeg(C, -12, -17, p + Math.PI, true, 11, 6); stepLeg(C, 15, -16, p + Math.PI / 2, true, 11, 6);
    puff(C, -4, -20 + sh * 0.4, 31, 14, -0.04, 22);
    puff(C, -17, -24 - sh, 13, 12, 0, 14); // shoulders and hips rolling
    stepLeg(C, -18, -17, p, false, 11, 6); stepLeg(C, 11, -16, p + Math.PI * 1.5, false, 11, 6);
    head(C, 27, -30 + sh * 0.5, { eyes: blink(t, s, 'half'), flat: 0.22, look: [1, 0], rot: 0.05 });
  },
  prance(C, t, s) { // high stepping and very pleased, tail straight up with a waving tip
    const p = t * 9, b = Math.abs(Math.cos(p)) * 3;
    shadow(0, 0, 34 * C.w);
    tail(C, -22, -34 - b, -1.72, 0.25, t, 0.22, 4.5, 46);
    stepLeg(C, -11, -22 - b, p + Math.PI, true, 6, 13); stepLeg(C, 14, -22 - b, p, true, 6, 13);
    puff(C, -2, -29 - b, 26, 19, -0.07, 22);
    stepLeg(C, -16, -22 - b, p, false, 6, 13); stepLeg(C, 10, -22 - b, p + Math.PI, false, 6, 13);
    chest(C, 17, -30 - b);
    head(C, 21, -54 - b, { eyes: (t + s) % 5 < 1.4 ? 'happy' : blink(t, s), rot: -0.08 + Math.sin(p) * 0.04 });
  },
  hop(C, t, s) { // little bunny hops: gather, spring, land with a squash
    const p = t * 7, h = Math.max(0, Math.sin(p)), land = Math.max(0, -Math.sin(p)), up = h * 8;
    shadow(0, 0, 34 - h * 7);
    tail(C, -22, -30 - up, Math.PI * 1.2, 1.5, t, 0.35, 7, 44);
    const reach = Math.cos(p) * 9;
    stub(C, -11, -21 - up, -14 - reach, -2 - up * 0.8, true, 6.5); stub(C, 14, -21 - up, 18 + reach, -2 - up * 0.8, true, 6.5);
    g.save(); g.translate(0, -27 - up); g.rotate(-Math.cos(p) * 0.14); g.scale(1 + land * 0.12 - h * 0.04, 1 - land * 0.13 + h * 0.05); g.translate(0, 27); puff(C, -2, -27, 26, 19, 0, 22); g.restore();
    stub(C, -17, -21 - up, -20 - reach, 1 - up * 0.8, false, 6.5); stub(C, 10, -21 - up, 14 + reach, 1 - up * 0.8, false, 6.5);
    chest(C, 17, -27 - up);
    head(C, 21, -50 - up + land * 3, { eyes: h > 0.6 ? 'happy' : blink(t, s), flick: -h * 0.25, mouth: h > 0.7 ? 'open' : 'w' });
  },
  catwalk(C, t, s) { // long elegant stride, head high, tail up with a hook at the tip
    const p = t * 6.5, sway = Math.sin(p) * 1.5;
    shadow(0, 0, 36);
    tail(C, -24, -32, -2.25, 2.0, t, 0.12, 3, 54);
    stepLeg(C, -12, -24, p + Math.PI, true, 13, 6, 0, 6); stepLeg(C, 15, -24, p, true, 13, 6, 0, 6);
    puff(C, -2, -29 + sway * 0.5, 29, 16, -0.03, 22);
    stepLeg(C, -18, -24, p, false, 13, 6, 0, 6); stepLeg(C, 11, -24, p + Math.PI, false, 13, 6, 0, 6);
    chest(C, 18, -31);
    head(C, 23, -55 + sway * 0.4, { eyes: blink(t, s), rot: -0.05, look: [0.6, 0] });
  },
  glide(C, t, s) { // tiny shuffling steps under a great deal of fur, looking down its nose at you
    const p = t * 13 * C.speed;
    shadow(0, 0, 36 * C.w);
    tail(C, -26 * C.w, -30, -2.0, -0.5, t, 0.14, 1.8, 46);
    stepLeg(C, -11, -18, p + Math.PI, true, 4, 3); stepLeg(C, 14, -18, p, true, 4, 3);
    puff(C, -2, -24 + Math.sin(p * 2) * 0.6, 28, 19, 0, 22);
    stepLeg(C, -16, -18, p, false, 4, 3); stepLeg(C, 10, -18, p + Math.PI, false, 4, 3);
    chest(C, 17, -25);
    head(C, 21, -49 + Math.sin(p * 2) * 0.5, { eyes: (t + s) % 6 < 3.5 ? 'half' : blink(t, s), rot: -0.1 });
  },
  waddle(C, t, s) { // a heavy side-to-side roll, belly nearly brushing the floor
    const p = t * 9 * C.speed, roll = Math.sin(p), step = Math.abs(Math.cos(p));
    shadow(0, 0, 40 * C.w);
    tail(C, -26 * C.w, -30 - step * 2, Math.PI * 1.18, 1.35, t, 0.18, 4, 42);
    stepLeg(C, -12, -15, p + Math.PI, true, 7, 6, 0, 6); stepLeg(C, 16, -15, p, true, 7, 6, 0, 6);
    g.save(); g.translate(0, -22 - step * 2.5); g.rotate(roll * 0.13); g.scale(1 + (1 - step) * 0.07, 1 - (1 - step) * 0.08); g.translate(0, 22); puff(C, -2, -22, 28, 19, 0, 22); g.restore();
    stepLeg(C, -19, -15, p, false, 7, 6, 0, 6); stepLeg(C, 12, -15, p + Math.PI, false, 7, 6, 0, 6);
    head(C, 25, -45 - step * 2 + Math.abs(roll) * 1.5, { eyes: blink(t, s), rot: roll * 0.12, mouth: s % 2 ? 'blep' : 'w' });
  },
};
// ------------------------------------------------------------ behaviours. Feet on (0, 0), facing right.
const ACT = {
  // walking: every breed has its own way. In all of them a lifted paw swings forward, a planted paw slides back.
  trot(C, t, s) { return (WALK[C.gait] || WALK.trot)(C, t, s); },
  sit(C, t, s) {
    const br = Math.sin(t * 2.2) * 0.8, tilt = Math.sin(t * 0.7 + s) * 0.12;
    shadow(0, 0, 30);
    for (const d of [-1, 1]) { puff(C, d * 15, -12, 13, 13, d * 0.4, 14, 3.5); paw(C, d * 21, -3, 9, 5); }
    puff(C, 0, -25, 20 + br * 0.4, 24 + br * 0.5, 0, 20, 4.5); chest(C, 0, -31);
    for (const d of [-1, 1]) stub(C, d * 7, -24, d * 7, 1, false, 6);
    tail(C, 18, -8, 0.25, 2.7, t, 0.22, 2.6, 52);
    head(C, 0, -58 - br, { eyes: blink(t, s), rot: tilt, flick: flick(t, s), look: [Math.sin(t * 0.6), 0] });
  },
  purr(C, t, s) {
    const buzz = Math.sin(t * 60) * 0.5, br = Math.sin(t * 3.2);
    shadow(0, 0, 38);
    tail(C, -26, -10, Math.PI * 0.86, -2.0, t, 0.14, 1.8, 52);
    puff(C, -2 + buzz * 0.4, -20 - br * 0.8, 33, 20 + br, 0, 24, 5);
    for (const d of [-1, 1]) paw(C, 12 + d * 10, -3, 8.5, 5.5);
    head(C, 12 + buzz, -37 - br * 1.5, { eyes: 'happy', rot: Math.sin(t * 1.4) * 0.13, blush: 0.8, flick: flick(t, s) });
    if (RIM) return;
    for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; g.globalAlpha = Math.sin(k * Math.PI); const hx = 36 + Math.sin(k * 7 + i) * 7 + i * 4, hy = -58 - k * 40; g.fillStyle = '#f0627e'; g.beginPath(); g.moveTo(hx, hy + 5); g.bezierCurveTo(hx - 9, hy - 2, hx - 4, hy - 9, hx, hy - 3); g.bezierCurveTo(hx + 4, hy - 9, hx + 9, hy - 2, hx, hy + 5); g.fill(); g.globalAlpha = 1; }
    g.save(); g.translate(-38 + buzz * 2, -46 + br * 2); g.scale(FACE, 1); g.textAlign = 'center'; g.font = 'italic 700 13px "Segoe UI"'; g.fillStyle = 'rgba(90,45,30,.8)'; g.fillText('prrrr', 0, 0); g.restore(); // never mirrored
  },
  run(C, t) { // flat-out gallop: stretched long, then gathered; ears back, tail streaming
    const p = t * 14, s = Math.sin(p), k = Math.cos(p), lift = Math.abs(s) * 4;
    shadow(0, 0, (40 + s * 8) * C.w);
    if (!RIM) { g.fillStyle = 'rgba(235,215,185,.45)'; for (let i = 0; i < 3; i++) { const q = (t * 3 + i / 3) % 1; g.globalAlpha = 1 - q; el(-40 - q * 34, -3 - q * 8, 3 + q * 6, 2 + q * 4); g.fill(); } g.globalAlpha = 1; }
    g.save(); g.translate(0, -lift);
    tail(C, -28 * C.w, -28, Math.PI * 1.03, 0.25, t, 0.22, 14, 48);
    const front = (hx, ph, far) => stub(C, hx, -21, hx + 6 + Math.sin(ph) * 22, (far ? -2 : 1) - Math.max(0, Math.cos(ph)) * 11 + lift, far, 6);
    const hind = (hx, ph, far) => stub(C, hx, -22, hx - 4 - Math.sin(ph) * 22, (far ? -2 : 1) - Math.max(0, -Math.cos(ph)) * 11 + lift, far, 6.5);
    hind(-13, p + 0.5, true); front(13, p + 0.5, true);
    g.save(); g.translate(0, -25); g.rotate(k * 0.07); g.scale(1.06 + s * 0.12, 0.92 - s * 0.07); g.translate(0, 25); puff(C, -2, -25, 30, 17, 0, 22); g.restore();
    hind(-19, p, false); front(12, p, false);
    chest(C, 18 + s * 4, -24);
    head(C, 28 + s * 5, -38 + k * 2.5, { eyes: 'wide', flat: 0.42, look: [1, 0], rot: 0.05 + k * 0.05, mouth: k > 0.5 ? 'open' : 'w' });
    g.restore();
  },
  crouch(C, t) { // flat to the floor, bum wiggling, about to pounce
    const wig = Math.sin(t * 24) * 4;
    shadow(0, 0, 34 * C.w);
    tail(C, -22 + wig, -27, Math.PI * 1.05, 0.9, t, 0.5, 14, 44);
    puff(C, -10 + wig, -24, 20, 18, 0, 18); puff(C, 8, -14, 24, 13, 0, 18);
    for (const d of [-1, 1]) paw(C, 16 + d * 12, -3, 8.5, 5.5);
    head(C, 18, -24, { eyes: 'wide', flat: 0.25, look: [1, 0] });
  },
  air(C, t) { // mid-leap, stretched out
    shadow(0, 0, 26);
    g.save(); g.translate(0, -26); g.rotate(-0.08);
    tail(C, -30, -2, Math.PI * 1.02, 0.35, t, 0.3, 12, 46);
    stub(C, -18, 4, -34, 20, true); stub(C, 16, 4, 34, 14, true); puff(C, 0, 0, 33, 16, 0, 24); stub(C, -22, 6, -40, 18, false); stub(C, 20, 6, 42, 10, false);
    head(C, 28, -16, { eyes: 'wide', mouth: 'open', flick: -0.25 });
    g.restore();
  },
  groom(C, t, s) {
    const lick = Math.sin(t * 9), rest = (t + s) % 6 > 4.2;
    shadow(0, 0, 30);
    for (const d of [-1, 1]) { puff(C, d * 15, -12, 13, 13, d * 0.4, 14, 3.5); paw(C, d * 21, -3, 9, 5); }
    puff(C, 0, -25, 20, 24, 0, 20, 4.5); chest(C, 0, -31); stub(C, -7, -24, -7, 1, false, 6);
    tail(C, 18, -8, 0.25, 2.7, t, 0.25, 3, 52);
    head(C, rest ? 0 : 3, rest ? -58 : -52 + lick * 2, { eyes: rest ? blink(t, s) : 'happy', rot: rest ? 0 : 0.2 + lick * 0.05, mouth: rest ? 'blep' : 'w', flick: flick(t, s) });
    if (rest) stub(C, 7, -24, 7, 1, false, 6); else { stub(C, 14, -22, 14 + lick, -38 + lick * 3, false, 6.5); paw(C, 14 + lick, -42 + lick * 3, 8, 6.5, false, true); if (!RIM) { g.fillStyle = '#f08a96'; el(8, -39 + lick * 2.5, 3, 4, 0.5); g.fill(); } }
  },
  stretch(C, t, s) { // bum up, paws out, big yawn
    const k = (t * 0.45 + s) % 2, u = ease(clamp(k < 1 ? k * 2 : (2 - k) * 2, 0, 1));
    shadow(0, 0, 44);
    tail(C, -24, -30 - u * 18, -1.9, -0.8, t, 0.25, 5, 46);
    stub(C, -20, -26 - u * 14, -22, 1, true); puff(C, -16, -28 - u * 14, 19, 18, 0, 18, 5);
    puff(C, 5, -22 + u * 7, 26, 14, 0.2 + u * 0.3, 20, 4);
    stub(C, -12, -24 - u * 12, -10, 1, false);
    stub(C, 18, -14 + u * 6, 32 + u * 18, -1, true); stub(C, 14, -12 + u * 6, 24 + u * 18, 2, false);
    head(C, 25 + u * 4, -42 + u * 20, { eyes: u > 0.6 ? 'closed' : 'half', mouth: u > 0.75 ? 'yawn' : 'w', flat: u * 0.35, rot: -u * 0.12 });
  },
  roll(C, t, s) { // on the back, paws kneading the air
    const r = Math.sin(t * 2.4) * 0.28, p = Math.sin(t * 6);
    shadow(0, 0, 44);
    tail(C, -30, -12, Math.PI * 0.95, -0.7, t, 0.5, 5, 46);
    g.save(); g.translate(0, -20); g.rotate(r * 0.5);
    puff(C, -2, 0, 32, 19, 0, 24, 5); if (!RIM) { g.fillStyle = C.belly; fluff(-2, -3, 22, 12, 18, 4); g.fill(); }
    for (const [x, ph] of [[-22, 0], [-8, 1.7], [8, 3.1], [19, 4.6]]) { const yy = -22 + Math.sin(t * 6 + ph) * 5; stub(C, x, -8, x + Math.sin(t * 3 + ph) * 4, yy + 5, false, 5.5); paw(C, x + Math.sin(t * 3 + ph) * 4, yy, 7.5, 6.5, false, true); }
    g.restore();
    head(C, 36, -24 + p * 0.8, { eyes: (t % 5) < 2.5 ? 'happy' : 'wink', rot: 1.0 + r, mouth: 'blep', blush: 0.7 });
  },
  knead(C, t, s) {
    const p = Math.sin(t * 5);
    shadow(0, 0, 34);
    tail(C, -22, -34, Math.PI * 1.28, 1.5, t, 0.18, 2.5, 48);
    puff(C, -10, -26, 21, 21, 0, 20, 5); puff(C, 4, -20, 21, 17, 0, 18, 4);
    stub(C, 4, -18, 6, 1 - Math.max(0, p) * 9, false, 6.5); stub(C, 20, -18, 22, 1 - Math.max(0, -p) * 9, false, 6.5);
    head(C, 14, -47 + Math.abs(p) * 2, { eyes: 'happy', rot: p * 0.1, blush: 0.75 });
  },
  sleep(C, t, s) {
    const br = Math.sin(t * 1.7), tw = (t + s) % 5 < 0.4 ? Math.sin(t * 28) * 0.25 : 0;
    shadow(0, 0, 40);
    puff(C, -2, -19 - br, 33, 21 + br * 1.3, 0, 24, 4.5);
    head(C, 13, -18 - br * 0.6, { eyes: 'closed', rot: 0.18, flick: tw, blush: 0.55 });
    tail(C, -30, -11, 1.9, -1.95, t, 0.05 + Math.abs(tw) * 0.4, 1.4, 58);
  },
  play(C, t, s) { // batting a dangling toy
    const sw = Math.sin(t * 3.2), hit = Math.max(0, sw);
    shadow(0, 0, 30);
    tail(C, -16, -10, Math.PI * 0.98, 1.3, t, 0.55, 7, 50);
    for (const d of [-1, 1]) { puff(C, d * 14, -12, 12.5, 12.5, d * 0.4, 14, 3.5); paw(C, d * 19, -3, 9, 5); }
    puff(C, 0, -28, 18, 25, 0.18, 20, 4.5); chest(C, 3, -34);
    stub(C, -4, -28, -6, 1, false, 6);
    const tx = 38 - hit * 6 + sw * 4, ty = -56 - (1 - Math.abs(sw)) * 6; 
    if (!RIM && TOY) { g.strokeStyle = 'rgba(90,50,30,.6)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(34, -105); g.quadraticCurveTo(36 + sw * 4, -80, tx, ty); g.stroke(); el(tx, ty, 7, 7); g.fillStyle = '#e4637f'; g.fill(); stroke(0.9); }
    const px = 14 + hit * 17, py = -34 - hit * 20; stub(C, 8, -32, px, py + 4, false, 6); paw(C, px, py, 8, 6.5, false, true);
    head(C, 2, -60, { eyes: 'wide', rot: sw * 0.08, look: [0.8 + sw * 0.4, -0.2], flick: sw * 0.15, mouth: hit > 0.7 ? 'open' : 'w' });
  },
};

// draw(ctx, coat index, animation, time, x, y (paws), facing +-1, scale, seed, toy)
function draw(ctx, coat, anim, t, x, y, face = 1, scale = 1, seed = 0, toy = false) {
  g = ctx; FACE = face; TOY = toy;
  g.save(); g.translate(x, y); g.scale(face * scale, scale);
  const C = COATS[coat], act = ACT[anim === 'scratch' ? 'play' : anim];
  for (const rim of [true, false]) { RIM = rim; g.save(); act(C, anim === 'scratch' ? t * 2.6 : t, seed); g.restore(); }
  g.restore(); RIM = false;
}
window.CatRig = { draw, coats: COATS };
})();

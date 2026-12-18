'use strict';
// Zen Garden life: the red-crowned cranes and the boatman who poles his sampan across the lake (modes/zen.js moves
// them). Wing positions and the boat are painted once into sprites, so each frame is only a few image draws.
const ZenLife = (() => {
  const TAU = Math.PI * 2;
  const paths = new Map();
  const path = (d) => { let p = paths.get(d); if (!p) { p = new Path2D(d); paths.set(d, p); } return p; };
  const curve = (c, t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * c[0][k] + 3 * u * u * t * c[1][k] + 3 * u * t * t * c[2][k] + t * t * t * c[3][k]); };
  function ribbon(g, c, w0, w1, col) {
    const L = [], R = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20, p = curve(c, t), a = curve(c, Math.max(0, t - 0.02)), b = curve(c, Math.min(1, t + 0.02)), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2; L.push([p[0] - dy / l * w, p[1] + dx / l * w]); R.push([p[0] + dy / l * w, p[1] - dx / l * w]); }
    g.fillStyle = col; g.beginPath(); L.concat(R.reverse()).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill();
    g.beginPath(); g.arc(c[0][0], c[0][1], w0 / 2, 0, TAU); g.fill(); g.beginPath(); g.arc(c[3][0], c[3][1], w1 / 2, 0, TAU); g.fill();
  }
  const fill = (g, d, col) => { g.fillStyle = col; g.fill(path(d)); };
  const line = (g, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(path(d)); };
  const dot = (g, x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };

  const C = { body: '#f4eef0', shade: '#d6cbdf', far: '#b4a8c8', tip: '#675a86', cap: '#e0675c', beak: '#d9b98a', leg: '#8d7fa8' };
  // one soft wing: curved leading edge, rounded dusky tip, smooth trailing edge
  function wing(g, f, far) {
    const h = f * 78;
    const shape = () => { g.beginPath(); g.moveTo(22, -3);
      g.bezierCurveTo(32, -8 - h * 0.45, 6, -8 - h * 0.92, -34, -4 - h);
      g.bezierCurveTo(-40, 2 - h * 0.86, -30, 4 - h * 0.55, -28, 6 - h * 0.34);
      g.bezierCurveTo(-30, 10 - h * 0.12, -22, 12, -14, 7); g.closePath(); };
    shape(); g.fillStyle = far ? C.far : C.body; g.fill();
    if (far) return;
    g.save(); shape(); g.clip();
    g.fillStyle = C.shade; g.beginPath(); g.ellipse(-30, -h * 0.5 + 6, 22, Math.abs(h) * 0.5 + 8, 0, 0, TAU); g.fill();
    g.fillStyle = C.tip; g.beginPath(); g.ellipse(-26, -4 - h, 30, Math.abs(h) * 0.3 + 3, 0, 0, TAU); g.fill();
    g.restore();
  }
  function paintCrane(g, f) {
    line(g, 'M -28 7 C -48 11 -66 12 -86 16', C.leg, 4);
    g.save(); g.translate(10, -3); wing(g, f * 0.86 + 0.1, true); g.restore();
    ribbon(g, [[-22, 2], [-34, 2], [-44, 6], [-56, 10]], 12, 3, C.tip);
    fill(g, 'M 30 -3 C 22 -15 0 -16 -18 -9 C -30 -5 -38 2 -40 7 C -24 13 -6 16 10 13 C 24 11 32 4 30 -3 Z', C.body);
    fill(g, 'M -40 7 C -24 13 -6 16 10 13 C 20 12 27 8 29 3 C 12 9 -14 9 -40 7 Z', C.shade);
    ribbon(g, [[22, 0], [42, 2], [46, -19], [67, -19]], 14, 8, C.body);
    dot(g, 69, -19, 6.5, C.body); dot(g, 69, -22, 3.8, C.cap);
    ribbon(g, [[73, -18.5], [78, -18], [83, -17], [90, -15.5]], 5, 2, C.beak);
    wing(g, f, false);
  }
  function hull(g) {
    fill(g, 'M -70 -14 C -46 -6 36 -5 62 -13 C 70 -16 77 -22 84 -27 C 80 -10 66 6 42 10 C 12 13 -28 13 -48 8 C -60 4 -68 -4 -70 -14 Z', '#4a3047');
    fill(g, 'M -70 -14 C -46 -6 36 -5 62 -13 C 70 -16 77 -22 84 -27 C 81 -20 70 -8 58 -6 C 30 0 -40 0 -64 -7 Z', '#8a5a62');
    line(g, 'M -70 -14 C -46 -6 36 -5 62 -13 C 70 -16 77 -22 84 -27', '#e8a98c', 2.2);
    line(g, 'M -58 1 C -30 6 34 6 62 -2 M -46 7 C -20 10 26 10 48 6', '#2f1d33', 1.2);
    for (const x of [-46, -22, 4, 30, 52]) dot(g, x, -3, 1.3, '#d99a86');
  }
  // straw-hatted figure; seated = sitting cross-legged
  function person(g, x, y, robe) {
    g.save(); g.translate(x, y);
    fill(g, 'M -8 0 L -5 -16 L 5 -16 L 10 0 L 4 0 L 1 -10 L -3 0 Z', '#332544'); fill(g, 'M -10 -10 C -7 -20 -8 -34 -3 -39 C 2 -42 8 -39 8 -33 C 9 -24 11 -16 13 -10 C 5 -7 -3 -7 -10 -10 Z', robe); line(g, 'M -7 -20 C -1 -18 4 -18 9 -20', '#e8b24a', 2.4);
    const hy = -44;
    dot(g, 2, hy, 6.4, '#eab99c');
    fill(g, `M -17 ${hy - 1} C -8 ${hy - 6} -3 ${hy - 14} 2 ${hy - 15} C 7 ${hy - 14} 12 ${hy - 6} 21 ${hy - 1} C 8 ${hy + 2} -4 ${hy + 2} -17 ${hy - 1} Z`, '#d9a85c');
    line(g, `M 2 ${hy - 14} L -8 ${hy - 1} M 2 ${hy - 14} L 3 ${hy} M 2 ${hy - 14} L 12 ${hy - 1}`, '#a8763e', 0.9);
    g.restore();
  }
  // sprites at twice the size they are shown at most; width 0 = freed when the world was switched off
  const sprites = new Map();
  function sprite(key, box, res, paint) {
    let c = sprites.get(key); if (c && c.width) return c;
    c = U.shared(() => U.cache(Math.ceil(box.w * res), Math.ceil(box.h * res), (g) => { g.scale(res, res); g.translate(-box.x, -box.y); paint(g); }, true));
    sprites.set(key, c); return c;
  }
  const CRANE = { x: -104, y: -108, w: 206, h: 212 }, STEPS = 24;
  // f = wing position -1 (down) .. 1 (up); (x, y) = middle of the body; dir = flight direction. The sprite is painted
  // at exactly the size it lands on screen: shrinking a bigger one made the edges jagged.
  function crane(g, x, y, k, f, dir) {
    const n = Math.round((f + 1) / 2 * STEPS), res = Math.round(k * g.getTransform().a * 100) / 100;
    const s = sprite('c' + n + '@' + res, CRANE, res, (q) => paintCrane(q, n / STEPS * 2 - 1));
    g.save(); g.translate(x, y); g.scale(k * dir, k); g.drawImage(s, CRANE.x, CRANE.y, s.width / res, s.height / res); g.restore();
  }

  function paintBoat(g) {
    hull(g);
    line(g, 'M 62 -12 C 64 -34 66 -48 74 -56', '#5a3a2c', 2.6);
    fill(g, 'M 14 -9 C 14 -20 34 -20 36 -9 Z', '#7a4a52'); fill(g, 'M 30 -9 C 30 -17 46 -17 46 -9 Z', '#a8763e');
    person(g, -32, -7, '#5b5fa0');
    // red paper lantern
    fill(g, 'M 71 -44 C 71 -55 85 -55 85 -44 C 85 -33 71 -33 71 -44 Z', '#e0574a'); fill(g, 'M 75 -44 C 75 -53 81 -53 81 -44 C 81 -35 75 -35 75 -44 Z', '#ffe2a0');
    g.fillStyle = '#3a2438'; g.fillRect(74, -55, 8, 3); g.fillRect(74, -36, 8, 3); line(g, 'M 78 -33 L 78 -27', '#e8b24a', 1.6);
  }
  // the pole and both arms move with each stroke, so they are drawn live
  function pole(g, t) {
    const s = Math.sin(t * 1.5) * 5;
    line(g, `M ${-19 - s * 0.4} -52 L ${-62 + s} 24`, '#c08a54', 2.8);
    const at = (u) => [-19 - s * 0.4 + (-43 + s * 1.4) * u, -52 + 76 * u];
    for (const [sx, sy, u] of [[-30, -36, 0.32], [-28, -38, 0.09]]) { const [hx, hy] = at(u); g.strokeStyle = '#5b5fa0'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.quadraticCurveTo((sx + hx) / 2, (sy + hy) / 2 + 5, hx, hy); g.stroke(); g.fillStyle = '#eab99c'; g.beginPath(); g.arc(hx, hy, 2.8, 0, TAU); g.fill(); }
  }
  const BOAT = { x: -74, y: -64, w: 164, h: 80 };
  // BOX = everything the boat can cover, around its waterline centre at size 1 (bow toward +x)
  const BOX = { x0: -80, y0: -66, x1: 100, y1: 40 };
  function boat(g, x, y, k, t, dir, alpha, res) {
    if (alpha <= 0.01) return;
    const s = sprite('boat@' + res, BOAT, res, paintBoat), bob = Math.sin(t * 1.4) * 1.5 * k;
    g.save();
    // reflection and a quiet wake
    g.save(); g.globalAlpha = 0.22 * alpha; g.translate(x, y + 20 * k); g.scale(k * dir, -k * 0.7); g.drawImage(s, BOAT.x, BOAT.y, BOAT.w, BOAT.h); g.restore();
    g.globalAlpha = alpha;
    g.strokeStyle = 'rgba(255,235,225,.5)'; g.lineWidth = 1.2; g.beginPath(); for (const [ox, oy, w] of [[-8, 14, 84], [-62, 19, 40], [30, 22, 34]]) { g.moveTo(x + (ox - w / 2) * k * dir, y + oy * k); g.lineTo(x + (ox + w / 2) * k * dir, y + oy * k); } g.stroke();
    g.translate(x, y + bob); g.scale(k * dir, k);
    g.drawImage(s, BOAT.x, BOAT.y, BOAT.w, BOAT.h);
    pole(g, t);
    g.globalCompositeOperation = 'lighter'; U.glow(g, 78, -44, 30, 'rgba(255,140,90,A)', 0.3); U.glow(g, 78, 44, 22, 'rgba(255,180,100,A)', 0.3);
    g.restore();
  }
  return { crane, boat, BOX };
})();

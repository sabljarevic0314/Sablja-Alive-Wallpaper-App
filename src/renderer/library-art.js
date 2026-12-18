'use strict';
// Wizard's Library art: the star-dome hall with its endless archive, icon holders, hall life and the Astral Breach.
// Design space for the hall is 1920x1032; holders are drawn in screen space around the real icons.
window.LibraryArt = (function () {
const W = 1920, H = 1080, TAU = Math.PI * 2;
let g = null;
const Cast = window.LibraryCast;
let seed = 11;
const R = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const r = seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); };
const pick = (l) => l[Math.floor(R(l.length - .001))];
const rgbMemo = new Map();   // colours are parsed thousands of times a frame: parse each once
const rgb = (h) => { let v = rgbMemo.get(h); if (!v) { v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); if (rgbMemo.size < 4000) rgbMemo.set(h, v); } return v; };
const A = (h, a) => `rgba(${rgb(h)},${a})`;
const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const lin = (x0, y0, x1, y1, s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([o, c]) => q.addColorStop(o, c)); return q; };
const path = (p) => { g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); };
const poly = (p, c) => { path(p); g.fillStyle = c; g.fill(); };
const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const ell = (x, y, rx, ry, c, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU); g.fill(); };
const ring = (x, y, rx, ry, c, lw, rot = 0, a0 = 0, a1 = TAU) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, a0, a1); g.stroke(); };
const line = (p, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
const clip = (fnPath, fn) => { g.save(); fnPath(); g.clip(); fn(); g.restore(); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

const glowCache = {};
function glowSprite(col) {
  return glowCache[col] && glowCache[col].width ? glowCache[col] : (glowCache[col] = U.shared(() => U.cache(128, 128, (c) => {
    const q = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    q.addColorStop(0, A(col, 1)); q.addColorStop(.35, A(col, .38)); q.addColorStop(1, A(col, 0));
    c.fillStyle = q; c.fillRect(0, 0, 128, 128);
  })));
}
function glow(x, y, r, col, a = 1) { if (r < .5 || a <= 0) return; const old = g.globalAlpha; g.globalAlpha = old * Math.min(1, a); g.drawImage(glowSprite(col), x - r, y - r, r * 2, r * 2); g.globalAlpha = old; }
// ---------- shared art ----------
const BOOKS = ['#8c3b46', '#a8603a', '#c79a4b', '#3f6e5c', '#35607e', '#4b4682', '#6d3f6e', '#7a5240', '#2f4a5c', '#b4784c'];
// a run of book spines along a shelf quad: bl, br = shelf line; hl, hr = usable height at each end
function shelfRun(bl, br, hl, hr, haze, hz, wscale) {
  const len = Math.hypot(br[0] - bl[0], br[1] - bl[1]);
  if (len < 4) return;
  let d = 1.5;
  while (d < len - 2) {
    const u = d / len, h = lerp(hl, hr, u), w = Math.max(1.4, R(3.2, 7.5) * wscale), u1 = Math.min(1, (d + w) / len);
    const gap = R() < .06;
    if (!gap) {
      const bh = h * R(.55, .93), col = mix(pick(BOOKS), haze, hz), p0 = lerp2(bl, br, u), p1 = lerp2(bl, br, u1);
      const lean = R() < .05 ? w * .9 : 0;
      poly([p0, [p0[0] + lean, p0[1] - bh], [p1[0] + lean, p1[1] - bh], p1], col);
      line([[p0[0] + .6 + lean, p0[1] - bh + 1], [p0[0] + .6, p0[1] - 1]], A('#ffe2b0', .22 * (1 - hz)), 1);
      if (w > 3.5 && R() < .6) line([[p0[0] + lean * .75, p0[1] - bh * .74], [p1[0] + lean * .75, p1[1] - bh * .74]], A('#f0cd7a', .75 * (1 - hz)), 1.2);
    } else if (R() < .5) { const p = lerp2(bl, br, u1); ell(p[0], p[1] - h * .16, h * .13, h * .16, mix('#4a8c86', haze, hz)); ell(p[0] - h * .04, p[1] - h * .2, h * .04, h * .05, A('#d8fff4', .6 * (1 - hz))); }
    d += (gap ? w * 2.2 : w) + .5;
  }
}
// little robed wizard / librarian, feet at x,y
function wizard(x, y, s, dir, robe, hat, step) {
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  const k = Math.sin(step) * 2.5;
  rect(-4 + k, -3, 4, 3, '#2a1c24'); rect(1 - k, -3, 4, 3, '#2a1c24');
  poly([[-9, -2], [-5, -24], [5, -24], [9, -2]], robe);
  poly([[-1, -2], [0, -22], [5, -24], [9, -2]], mix(robe, '#10081c', .3));
  ell(0, -28, 4.6, 4.8, '#f0c8a0');
  poly([[-4.5, -27], [4.5, -27], [2, -16], [0, -13]], '#e8e4f0');
  poly([[-9, -30], [9, -30], [7, -32.5], [-7, -32.5]], hat);
  poly([[-5.5, -32], [5.5, -32], [1, -43], [-6, -47]], hat);
  ell(0, -36, 1.2, 1.2, '#ffd978');
  line([[7, -2], [10, -34]], '#8a6038', 2);
  ell(10, -36, 2.4, 2.4, '#aef2ff');
  g.restore();
  glow(x + 10 * s * dir, y - 36 * s, 16 * s, '#7ee6ff', .8);
}
// flying book: flapping covers like wings
function flyingBook(x, y, s, t, ph, col, tilt = 0) {
  const f = Math.sin(t * 7 + ph);
  g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
  for (const d of [-1, 1]) {
    const tipx = d * (15 - Math.abs(f) * 3), tipy = -f * 10;
    poly([[0, 2], [tipx, tipy + 3], [tipx, tipy - 8], [0, -6]], col);
    poly([[0, .5], [tipx * .88, tipy + 1], [tipx * .88, tipy - 6.5], [0, -5.5]], d < 0 ? '#f6e8c8' : '#ead6ac');
    line([[d * 3, -2.5], [tipx * .68, tipy - 2.4]], '#b89a72', .8);
  }
  line([[0, -6.5], [0, 2.5]], col, 2);
  g.restore();
}
function candle(x, y, s, t, ph) {
  const yy = y + Math.sin(t * 1.3 + ph) * 4 * s, fl = 1 + Math.sin(t * 13 + ph * 7) * .12 + Math.sin(t * 7.3 + ph) * .1;
  glow(x, yy - 11 * s, 26 * s * fl, '#ffb55a', .5);
  rect(x - 2.2 * s, yy - 6 * s, 4.4 * s, 15 * s, '#f1dfb8'); rect(x + .4 * s, yy - 6 * s, 1.8 * s, 15 * s, '#c9ad85');
  ell(x, yy - 10.5 * s, 2.1 * s, 5 * s * fl, '#ffb23e'); ell(x, yy - 9.2 * s, 1.1 * s, 2.7 * s, '#fff3c0');
}
function owl(x, y, s, t, dir) {
  const f = Math.sin(t * 5.5);
  g.save(); g.translate(x, y); g.scale(s * dir, s);
  for (const [d, c] of [[-1, '#8d6c58'], [1, '#b8967a']]) {
    const lift = -f * 16 * (d < 0 ? .85 : 1);
    poly([[-2, -3], [-10 + d * 2, -8 + lift], [-30 + d * 3, -4 + lift * 1.4], [-24, 1 + lift], [-17, 0 + lift * .7], [-12, 4 + lift * .4], [4, 3]], c);
  }
  ell(0, 2, 11, 7.5, '#c9a888'); poly([[-9, 0], [-20, 3], [-19, 8], [-8, 6]], '#8d6c58');
  ell(10, -3, 7, 6.5, '#d9bc9a'); ell(12, -3, 4.5, 5, '#f4e4cc');
  poly([[6, -8], [7, -13], [10, -9]], '#8d6c58'); poly([[11, -9], [15, -13], [15, -7]], '#8d6c58');
  ell(11, -4, 1.7, 1.7, '#2a1a10'); ell(15, -4, 1.4, 1.6, '#2a1a10'); poly([[13.5, -2], [15, 1], [12.5, 0]], '#e0a040');
  g.restore();
}
function motes(list, t, col) {
  for (const m of list) {
    const x = (m.x + Math.sin(t * .21 + m.p) * 26 + t * m.v) % W, y = m.y + Math.cos(t * .33 + m.p * 2) * 18;
    const a = .35 + .35 * Math.sin(t * 1.7 + m.p * 3);
    glow(x, y, m.r * 4, col, a * .7); rect(x - m.r / 2, y - m.r / 2, m.r, m.r, A('#fff4d0', a));
  }
}
const makeMotes = (n, x0, x1, y0, y1) => Array.from({ length: n }, () => ({ x: R(x0, x1), y: R(y0, y1), p: R(TAU), r: R(1.2, 2.8), v: R(-3, 5) }));
function sky(x, y, w, h, stops, stars) {
  rect(x, y, w, h, lin(0, y, 0, y + h, stops));
  for (let i = 0; i < stars; i++) { const s = R() < .08 ? 2.4 : R(.7, 1.6); rect(x + R(w), y + R(h * .82), s, s, A('#fff6e8', R(.3, .95))); }
}
function ridge(x0, x1, base, hgt, n, col, rim) {
  const pts = [[x0, base]];
  for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), base - (i % 2 ? R(.55, 1) : R(.12, .45)) * hgt]);
  pts.push([x1, base]); poly(pts, col);
  for (let i = 2; i < pts.length - 2; i += 2) poly([pts[i], [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * .35, base], [pts[i + 1][0], pts[i + 1][1]]], A(rim, .28));
  line(pts.slice(1, -1), A(rim, .6), 1.5);
}
function spire(x, y, s, body, roof, lit) {
  poly([[x - 9 * s, y], [x - 6 * s, y - 70 * s], [x + 6 * s, y - 70 * s], [x + 9 * s, y]], body);
  rect(x - 10 * s, y - 74 * s, 20 * s, 5 * s, body);
  poly([[x - 11 * s, y - 74 * s], [x, y - 108 * s], [x + 11 * s, y - 74 * s]], roof);
  for (let k = 0; k < 4; k++) rect(x - 2 * s + (k % 2 ? 2 : -2) * s, y - (18 + k * 14) * s, 3 * s, 6 * s, lit);
}

function sceneA() {
  const view = sceneC();
  const intoWindow = (fn) => { g.save(); winPath(-2); g.clip(); g.translate(winX, winTop); g.scale(winW / 1143, winW / 1143); g.translate(-388, 0); fn(); g.restore(); };
  const CX = 960;
  const baseY = (x) => 716 + Math.pow(Math.abs(x - CX) / 960, 2) * 112;       // wall meets floor
  const sc = (x) => .8 + Math.pow(Math.abs(x - CX) / 960, 2) * .46;           // nearer at the sides
  const TIER = 150, HAZE = '#4c3f7c';
  const winX = 640, winW = 640, winTop = 118, spring = 420, winBot = 716;
  const winPath = (grow = 0) => { g.beginPath(); g.moveTo(winX - grow, winBot); g.lineTo(winX - grow, spring); g.bezierCurveTo(winX - grow, 250 - grow, CX - 150, winTop + 8 - grow, CX, winTop - grow * 1.4); g.bezierCurveTo(CX + 150, winTop + 8 - grow, winX + winW + grow, 250 - grow, winX + winW + grow, spring); g.lineTo(winX + winW + grow, winBot); g.closePath(); };
  const back = () => {
    rect(0, 0, W, H, lin(0, 0, 0, 760, [[0, '#120f2c'], [.55, '#2a2252'], [1, '#4a3566']]));
    // dome: ribs and painted star bands
    for (let k = 0; k < 5; k++) ring(CX, 520, 560 + k * 150, 400 + k * 92, A('#b9953f', .34 - k * .04), k % 2 ? 2 : 5);
    for (const x of [-120, 170, 420, 620]) for (const px of [x, W - x]) { g.strokeStyle = '#3c2c58'; g.lineWidth = 20; g.beginPath(); g.moveTo(px, 250); g.quadraticCurveTo(lerp(px, CX, .2), 20, CX, -30); g.stroke(); g.strokeStyle = A('#d8b45c', .5); g.lineWidth = 3; g.stroke(); }
    for (let i = 0; i < 260; i++) rect(R(W), R(250), R(1, 2.2), R(1, 2.2), A('#ffdf9a', R(.15, .6)));
    // night outside the great window
    clip(() => winPath(), () => {
      sky(winX, winTop, winW, winBot - winTop, [[0, '#101a4a'], [.55, '#34428c'], [.82, '#8a67a8'], [1, '#e79a8e']], 240);
      for (let i = 0; i < 90; i++) { const u = R(), x = winX + u * winW, y = lerp(470, 160, u) + R(-46, 46); glow(x, y, R(14, 46), pick(['#8f7bff', '#58c8e8', '#e88ad0']), R(.05, .14)); rect(x + R(-20, 20), y + R(-20, 20), 1.3, 1.3, A('#ffffff', .8)); }
      glow(1062, 292, 190, '#cfe0ff', .55);
      ell(1062, 292, 82, 82, lin(1000, 220, 1130, 370, [[0, '#fff9e6'], [1, '#d9d2f0']]));
      for (const [dx, dy, r] of [[-28, -20, 17], [22, 14, 24], [-14, 36, 11], [34, -34, 9]]) ell(1062 + dx, 292 + dy, r, r * .9, A('#b9aed8', .5));
      ridge(winX, winX + winW, 672, 150, 12, '#5a4a8c', '#c9a4e0');
      ridge(winX, winX + winW, 706, 100, 16, '#3a3068', '#9a7ccc');
      // far wizard academy on a crag
      poly([[742, 706], [772, 590], [806, 566], [852, 578], [880, 706]], '#2b2354');
      spire(790, 580, 1.05, '#2b2354', '#463872', '#ffd887'); spire(824, 574, 1.5, '#241d4a', '#3d3068', '#ffd887'); spire(856, 590, .8, '#2b2354', '#463872', '#ffd887');
      ridge(winX, winX + winW, winBot + 4, 46, 26, '#1d1a44', '#6c5aa6');
    });
    // window tracery and stone frame
    clip(() => winPath(), () => {
      for (const x of [CX - 160, CX, CX + 160]) rect(x - 4, winTop, 8, winBot - winTop, '#241a3c');
      rect(winX, spring - 4, winW, 9, '#241a3c');
      for (const x of [CX - 240, CX - 80, CX + 80, CX + 240]) ring(x, spring, 80, 112, '#241a3c', 6, 0, Math.PI, TAU);
    });
    g.lineWidth = 34; g.strokeStyle = '#3b2c55'; winPath(14); g.stroke();
    g.lineWidth = 7; g.strokeStyle = '#d3a950'; winPath(0); g.stroke();
    g.lineWidth = 3; g.strokeStyle = A('#d3a950', .7); winPath(30); g.stroke();
    // curved galleries on both sides
    for (const side of [-1, 1]) {
      const xs = [600, 486, 358, 214, 50, -140].map((x) => side < 0 ? x : W - x);
      for (let i = xs.length - 2; i >= 0; i--) {
        const xa = side < 0 ? xs[i + 1] : xs[i], xb = side < 0 ? xs[i] : xs[i + 1];
        const hz = i === 0 ? .46 : i === 1 ? .34 : i === 2 ? .22 : i === 3 ? .12 : .04;
        const yl = baseY(xa), yr = baseY(xb), sl = sc(xa), sr = sc(xb);
        for (let t = 0; t < 4; t++) {
          const bl = [xa, yl - t * TIER * sl], br = [xb, yr - t * TIER * sr], tl = [xa, yl - (t + 1) * TIER * sl], tr = [xb, yr - (t + 1) * TIER * sr];
          poly([bl, br, tr, tl], mix('#3c2338', HAZE, hz));
          const pl = (u, v) => lerp2(lerp2(bl, br, u), lerp2(tl, tr, u), v);
          poly([pl(.07, .09), pl(.93, .09), pl(.93, .84), pl(.5, .95), pl(.07, .84)], mix('#1c1020', HAZE, hz * .85));
          for (let s = 0; s < 3; s++) {
            const v = .1 + s * .245;
            shelfRun(pl(.08, v), pl(.92, v), TIER * sl * .21, TIER * sr * .21, HAZE, hz, (sl + sr) / 2);
            line([pl(.07, v), pl(.93, v)], mix('#8a5a3c', HAZE, hz), 3);
          }
          line([pl(.07, .84), pl(.5, .95), pl(.93, .84)], mix('#c79a4b', HAZE, hz), 2.5);
          // balcony walk + railing
          if (t > 0) {
            const hl = 9 * sl, hr = 9 * sr;
            poly([bl, br, [br[0], br[1] + hr], [bl[0], bl[1] + hl]], mix('#6c4234', HAZE, hz));
            line([bl, br], mix('#e0b868', HAZE, hz), 2.5);
            for (let u = .03; u < 1; u += .09) { const p = lerp2(bl, br, u), h = lerp(24 * sl, 24 * sr, u); line([p, [p[0], p[1] - h]], mix('#b9914c', HAZE, hz), 1.8); }
            line([[bl[0], bl[1] - 24 * sl], [br[0], br[1] - 24 * sr]], mix('#e8c374', HAZE, hz), 3);
          }
        }
        // pillar at the near edge with lamps
        const px = side < 0 ? xa : xb, py = baseY(px), s = sc(px), pw = 26 * s;
        rect(px - pw / 2, py - TIER * 4 * s, pw, TIER * 4 * s, lin(px - pw / 2, 0, px + pw / 2, 0, [[0, mix('#4a2f4c', HAZE, hz)], [.45, mix('#85586a', HAZE, hz)], [1, mix('#2e1c34', HAZE, hz)]]));
        for (let t = 0; t < 4; t++) { const y = py - t * TIER * s; rect(px - pw * .72, y - 8 * s, pw * 1.44, 8 * s, mix('#c79a4b', HAZE, hz)); }
      }
    }
    // push the shelves back so holders and little figures read against them
    for (const [x, w] of [[0, 604], [1316, 604]]) rect(x, 0, w, 735, A('#1a1448', .26));
    // shade where the dome overhangs
    rect(0, 0, W, 230, lin(0, 0, 0, 230, [[0, A('#0b0920', .92)], [1, A('#0b0920', 0)]]));
    // polished floor in perspective
    const floor = () => { g.beginPath(); g.moveTo(0, baseY(0)); for (let x = 0; x <= W; x += 60) g.lineTo(x, baseY(x)); g.lineTo(W, H); g.lineTo(0, H); g.closePath(); };
    clip(floor, () => {
      rect(0, 700, W, 380, lin(0, 716, 0, H, [[0, '#6a4a74'], [.35, '#43304f'], [1, '#1d1630']]));
      for (let i = -16; i <= 16; i++) line([[CX + i * 62, 700], [CX + i * 250, H]], A('#e8c374', .13), 1.5);
      for (let k = 0, y = 724; y < H; k++, y += 10 + k * 7) line([[0, y], [W, y]], A('#e8c374', .1), 1.5);
      // moonlight pool and the inlaid star seal
      glow(CX, 790, 360, '#9fb4ff', .38);
      for (const [r, lw] of [[330, 5], [300, 2], [200, 2], [110, 3]]) ring(CX, 880, r, r * .27, A('#d8b45c', .62), lw);
      for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = (i + 3) / 8 * TAU; line([[CX + Math.cos(a) * 300, 880 + Math.sin(a) * 81], [CX + Math.cos(b) * 300, 880 + Math.sin(b) * 81]], A('#d8b45c', .35), 2); }
    });
    line(Array.from({ length: 33 }, (_, i) => [i * 60, baseY(i * 60)]), A('#e8c374', .75), 3);
    // reading desks tucked against the walls
    for (const [x, y, s] of []) {
      ell(x, y + 2, 52 * s, 8 * s, A('#0c0716', .5));
      rect(x - 40 * s, y - 24 * s, 7 * s, 24 * s, '#3c2230'); rect(x + 33 * s, y - 24 * s, 7 * s, 24 * s, '#3c2230');
      rect(x - 46 * s, y - 31 * s, 92 * s, 8 * s, '#8a5440'); rect(x - 46 * s, y - 31 * s, 92 * s, 2.5 * s, '#c98a5c');
      for (let k = 0; k < 3; k++) rect(x - 36 * s + k, y - (37 + k * 6) * s, (30 - k * 4) * s, 6 * s, pick(BOOKS));
      ell(x + 22 * s, y - 42 * s, 10 * s, 10 * s, '#5fb4c8'); ell(x + 19 * s, y - 45 * s, 3 * s, 3 * s, '#e8ffff'); rect(x + 17 * s, y - 33 * s, 10 * s, 3 * s, '#c79a4b');
    }
    // the rune seal, inlaid and softly lit
    for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, x = CX + Math.cos(a) * 252, y = 880 + Math.sin(a) * 68, al = .5 + .3 * Math.sin(i * 2.3); glow(x, y, 15, '#7ee6ff', al * .7); line([[x - 4, y + 3], [x, y - 5], [x + 4, y + 2], [x - 3, y - 1]].slice(0, 3 + (i % 2)), A('#c8f8ff', al), 1.6); }
    intoWindow(() => view.paint());
    clip(() => winPath(-2), () => { rect(winX, winTop, winW, winBot - winTop, A('#6a6ab8', .1)); });
    g.lineWidth = 7; g.strokeStyle = '#d3a950'; winPath(0); g.stroke();
  };
  const sconces = [];
  for (const x of [600, 486, 358, 214, 50]) for (const px of [x, W - x]) sconces.push({ x: px, y: baseY(px) - TIER * 1.55 * sc(px), s: sc(px) });
  const dust = makeMotes(70, 0, W, 200, 900);
  const books = Array.from({ length: 4 }, (_, i) => ({ cx: i % 2 ? R(150, 640) : R(1280, 1780), cy: R(190, 620), rx: R(60, 170), ry: R(20, 60), sp: R(.18, .4) * (i % 2 ? 1 : -1), p: R(TAU), s: R(.65, 1.15), c: pick(BOOKS) }));
  const candles = Array.from({ length: 12 }, (_, i) => { const x = i % 2 ? R(60, 620) : R(1300, 1860); return { x, y: R(150, 520), s: R(.55, 1), p: R(TAU) }; });
  const walkers = [];
  const dyn = (t, gone) => {
    intoWindow(() => view.dyn(t, gone));
    // mullions over the view
    clip(() => winPath(-2), () => {
      for (const x of [CX - 214, CX + 214]) rect(x - 3, winTop, 6, winBot - winTop, '#241a3c');
      for (const x of [CX - 267, CX, CX + 267]) ring(x, 300, x === CX ? 214 : 53, x === CX ? 168 : 90, A('#241a3c', .95), 5, 0, Math.PI, TAU);
    });
    sconces.forEach((l, i) => { const f = 1 + Math.sin(t * 8 + i * 2.7) * .07, s = l.s; glow(l.x, l.y, 74 * s * f, '#ffab50', .8); rect(l.x - 7 * s, l.y - 11 * s, 14 * s, 20 * s, '#ffd98c'); rect(l.x - 2 * s, l.y - 11 * s, 4 * s, 20 * s, '#fff3c8'); poly([[l.x - 11 * s, l.y - 11 * s], [l.x, l.y - 22 * s], [l.x + 11 * s, l.y - 11 * s]], '#c79a4b'); rect(l.x - 9 * s, l.y + 9 * s, 18 * s, 4 * s, '#c79a4b'); });
    CANDLE_POOL = candles;
    candles.forEach((c, i) => { const a = mover('candle' + i, CANDLES_ON ? CANDLES_ON.includes(i) : i < 6); if (a) faded(a, () => candle(c.x, c.y, c.s, t, c.p)); });


    motes(dust.slice(0, 28), t, '#ffd98a');
  };
  return { paint: back, dyn };
}

function sceneC() {
  const gate = { x: 960, y: 372, r: 196 };
  // one hanging/standing bookshelf tower
  function tower(x, yTop, yBot, w, hz, HAZE, roof) {
    const c = (a) => mix(a, HAZE, hz), floorH = w * .62;
    poly([[x - w / 2, yBot], [x - w * .2, yBot + w * .7], [x - w * .04, yBot + w * 1.25], [x + w * .22, yBot + w * .6], [x + w / 2, yBot]], c('#241c40'));
    poly([[x - w * .04, yBot + w * 1.25], [x + w * .22, yBot + w * .6], [x + w / 2, yBot], [x + w * .05, yBot]], c('#171030'));
    rect(x - w / 2, yTop, w, yBot - yTop, c('#4a2c44'));
    rect(x + w * .22, yTop, w * .28, yBot - yTop, c('#33203c'));
    for (let y = yBot - floorH; y >= yTop - 2; y -= floorH) {
      for (const [dx, bw] of [[-.45, .31], [-.11, .31], [.25, .21]]) {
        const bx = x + dx * w, ww = bw * w;
        g.fillStyle = c('#180e22'); g.beginPath(); g.moveTo(bx, y + floorH * .9); g.lineTo(bx, y + floorH * .3); g.quadraticCurveTo(bx + ww / 2, y - floorH * .02, bx + ww, y + floorH * .3); g.lineTo(bx + ww, y + floorH * .9); g.fill();
        for (const v of [.58, .88]) { shelfRun([bx + 1, y + floorH * v], [bx + ww - 1, y + floorH * v], floorH * .24, floorH * .24, HAZE, hz, w / 150); rect(bx, y + floorH * v, ww, Math.max(1, w * .012), c('#a8744c')); }
      }
      rect(x - w * .57, y + floorH * .92, w * 1.14, floorH * .1, c('#8c5c50')); rect(x - w * .57, y + floorH * .92, w * 1.14, 2, c('#f0c478'));
    }
    rect(x - w * .58, yTop - w * .07, w * 1.16, w * .09, c('#a87050'));
    if (roof) {
      poly([[x - w * .6, yTop - w * .07], [x - w * .2, yTop - w * .45], [x, yTop - w * .95], [x + w * .2, yTop - w * .45], [x + w * .6, yTop - w * .07]], c(roof));
      poly([[x, yTop - w * .95], [x + w * .2, yTop - w * .45], [x + w * .6, yTop - w * .07], [x + w * .05, yTop - w * .07]], A('#10081c', .28));
      line([[x, yTop - w * .95], [x, yTop - w * 1.16]], c('#f0c478'), 2); ell(x, yTop - w * 1.17, w * .035, w * .035, c('#ffe9a0'));
    }
  }
  function bridge(a, b, sag, col, lit, th) {
    const n = 24, pts = Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag]; });
    line(pts, col, th);
    for (let i = 1; i < n; i += 2) line([pts[i], [pts[i][0], pts[i][1] - th * 2]], col, th * .22);
    line(pts.map(([x, y]) => [x, y - th * 2]), lit, th * .3);
    for (let i = 3; i < n; i += 6) glow(pts[i][0], pts[i][1] - th * 3, th * 3.4, '#ffd080', .8);
  }
  function gateArt(t) {
    const { x, y, r } = gate;
    glow(x, y, r * 1.5, '#d8fff0', .55 + Math.sin(t * .8) * .1);
    ell(x, y, r * .62, r * .62, '#a8ecd8');
    for (let i = 0; i < 4; i++) ring(x, y, r * (.14 + i * .13), r * (.1 + i * .11), A('#ffffff', .42), 2.5, t * (.5 - i * .1) + i);
    ring(x, y, r, r, '#c9a058', 14); ring(x, y, r - 11, r - 11, A('#ffe9a8', .8), 2); ring(x, y, r + 11, r + 11, A('#ffe9a8', .8), 2);
    ring(x, y, r * .74, r * .74, '#a8844c', 6);
    for (let i = 0; i < 24; i++) { const a = t * .07 + i / 24 * TAU, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; line([[px - 3, py + 4], [px, py - 4], [px + 3, py + 3]], A('#3c2438', .9), 2); if (i % 3 === 0) glow(px, py, 20, '#9ffce0', .8); }
    for (let i = 0; i < 12; i++) { const a = -t * .13 + i / 12 * TAU, px = x + Math.cos(a) * r * .74, py = y + Math.sin(a) * r * .74; ell(px, py, 4.5, 4.5, '#ffe9a8'); }
  }
  const back = () => {
    sky(0, 0, W, H, [[0, '#0b1030'], [.34, '#173c62'], [.62, '#2c7c84'], [.78, '#4a8c94'], [1, '#141438']], 520);
    for (let i = 0; i < 180; i++) { const u = R(), x = u * W, y = 160 + Math.sin(u * 5) * 120 + R(-90, 90); glow(x, y, R(30, 100), pick(['#5ad0c0', '#8a70f0', '#d070c8']), R(.03, .09)); }
    glow(gate.x, gate.y, 460, '#bff8e8', .5);
    // far towers
    for (const [x, yt, w] of [[600, 420, 58], [700, 500, 42], [800, 560, 34], [1130, 548, 36], [1230, 470, 46], [1350, 398, 60], [500, 520, 40], [1440, 520, 40]]) tower(x, yt, yt + R(150, 230), w, .68, '#4f98a0', pick(['#2c5c74', '#4c4884']));
    rect(0, 600, W, 220, lin(0, 600, 0, 820, [[0, A('#6cc0bc', 0)], [.6, A('#6cc0bc', .34)], [1, A('#6cc0bc', 0)]]));
    // middle towers
    bridge([262, 590], [468, 640], 26, '#33385c', '#a8c8c0', 5); bridge([1452, 640], [1660, 580], 26, '#33385c', '#a8c8c0', 5);
    tower(468, 330, 770, 112, .34, '#3f7c90', '#2f6874'); tower(1452, 296, 760, 118, .34, '#3f7c90', '#574890');
    // near towers frame the view
    tower(158, 210, 900, 230, .06, '#2c4c74', '#6c3c70'); tower(1762, 250, 890, 224, .06, '#2c4c74', '#2f6c70');
    tower(-40, -60, 700, 150, 0, '#000000', null); tower(1966, -60, 660, 150, 0, '#000000', null);
    // cloud sea in the abyss: flat wind-drawn layers
    ['#427c94', '#33618a', '#27467a', '#1b2c5c'].forEach((col, k) => {
      const y0 = 872 + k * 46;
      g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, y0);
      for (let x = 0; x < W;) { const w = R(160, 340); g.bezierCurveTo(x + w * .2, y0 - R(14, 46), x + w * .65, y0 - R(10, 40), x + w, y0 + R(-8, 12)); x += w; }
      g.lineTo(W + 200, H); g.fill();
      for (let i = 0; i < 16; i++) { const x = R(W), y = y0 + R(-6, 34), w = R(60, 190); poly([[x, y], [x + w * .5, y - R(2, 6)], [x + w, y], [x + w * .5, y + 2]], A('#a8e0d8', .3 - k * .05)); }
    });
    // stone causeway leading to the gate
    poly([[830, H], [940, 680], [980, 680], [1090, H]], lin(0, 680, 0, H, [[0, A('#8ccac0', .7)], [1, '#3a3458']]));
    for (let k = 0, y = 690; y < H; k++, y += 8 + k * 4) { const u = (y - 680) / (H - 680), hw = lerp(20, 130, u); line([[960 - hw, y], [960 + hw, y]], A('#d8f4e0', .28), 1.5); for (const s of [-1, 1]) if (k % 2) { rect(960 + s * hw - 2 - u * 3, y - 10 - u * 40, 4 + u * 6, 10 + u * 40, '#2c2848'); ell(960 + s * hw, y - 12 - u * 42, 2 + u * 6, 2 + u * 6, '#ffe9a0'); glow(960 + s * hw, y - 12 - u * 42, 12 + u * 34, '#ffd080', .75); } }
    // landing dais below the gate
    for (let k = 0; k < 4; k++) { const w = 150 - k * 28, y = 682 - k * 13; poly([[960 - w, y], [960 - w + 14, y - 13], [960 + w - 14, y - 13], [960 + w, y]], '#a8d4c4'); rect(960 - w, y, w * 2, 8, '#4c5474'); }
    for (const s of [-1, 1]) { const x = 960 + s * 108; rect(x - 6, 590, 12, 92, '#3a3c64'); rect(x - 10, 586, 20, 8, '#c9a058'); ell(x, 576, 10, 12, '#d8fff0'); glow(x, 576, 54, '#9ffce0', .9); }
    gateArt(0);
  };
  const dust = makeMotes(30, 0, W, 150, 1000);
  const pages = Array.from({ length: 50 }, () => ({ p: R(1), off: R(-1, 1), s: R(.6, 1.4), sp: R(.8, 1.2), ph: R(TAU) }));
  const books = Array.from({ length: 12 }, (_, i) => ({ cx: R(280, 1640), cy: R(180, 760), rx: R(60, 190), ry: R(20, 60), sp: R(.15, .38) * (i % 2 ? 1 : -1), p: R(TAU), s: R(.6, 1.15), c: pick(BOOKS) }));
  const islands = [{ x: 676, y: 668, s: 1, p: 0, robe: '#6a4fb0', hat: '#4b3688' }, { x: 1262, y: 628, s: .85, p: 2.4, robe: '#b0603c', hat: '#7c3c28' }];
  const dyn = (t, gone) => {
    for (let i = 0; i < 24; i++) { const x = (i * 197.3) % W, y = (i * 71.9) % 420; glow(x, y, 8, '#ffffff', .5 + .5 * Math.sin(t * 1.8 + i * 2.3)); }
    // the astral gate is painted into the backdrop; only its light breathes
    const { x, y } = gate;
    glow(gate.x, gate.y, gate.r * 1.3, '#d8fff0', .1 + Math.sin(t * .8) * .08);
    // a river of loose pages spiralling from the left tower into the gate
    for (const p of pages.slice(0, 10)) {
      const u = (t * .045 * p.sp + p.p) % 1, v = 1 - u;
      const px = v * v * v * 190 + 3 * v * v * u * 520 + 3 * v * u * u * 560 + u * u * u * x, py = v * v * v * 800 + 3 * v * v * u * 930 + 3 * v * u * u * 300 + u * u * u * y;
      const s = p.s * (1.25 - u), fl = Math.cos(t * 4 + p.ph), off = p.off * 46 * Math.sin(u * Math.PI);
      g.save(); g.translate(px + off, py + off * .6 + Math.sin(t * 2 + p.ph) * 6); g.rotate(Math.sin(t + p.ph) * .8); g.globalAlpha = Math.min(1, u * 9, v * 7);
      rect(-6 * s * fl, -7 * s, 12 * s * fl, 14 * s, fl > 0 ? '#f8ecd0' : '#d8c4a0'); g.restore(); g.globalAlpha = 1;
    }
    // drifting reading rocks with scholars
    for (const [n, i] of islands.entries()) {
      const iy = i.y + Math.sin(t * .55 + i.p) * 10, s = i.s, away = gone && gone[n];
      Cast.scholarIsland(g, i.x, iy, s, i.robe, i.hat, away && away.empty); candle(i.x - 48 * s, iy - 10 * s, s, t, i.p);
      if (away && away.flash > 0) glow(i.x - 12 * s, iy - 34 * s, 46 * s, '#e8fcff', away.flash); // teleporting out / back
    }


    motes(dust.slice(0, 14), t, '#a8ffe0');
  };
  return { paint: back, dyn };
}

const box = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
function sparkle(x, y, r, c, a) { glow(x, y, r * 3.5, c, a); poly([[x, y - r * 1.8], [x + r * .35, y - r * .35], [x + r * 1.8, y], [x + r * .35, y + r * .35], [x, y + r * 1.8], [x - r * .35, y + r * .35], [x - r * 1.8, y], [x - r * .35, y - r * .35]], A('#ffffff', Math.max(0, Math.min(1, a)))); }
function rise(x, y, n, hgt, spread, t, col, k, r = 3) { // bubbles / vapour rising from a mouth
  for (let i = 0; i < n; i++) { const u = (t * (.35 + k * .5) + i / n) % 1, a = (1 - u) * .85; g.globalAlpha = a; ell(x + Math.sin(u * 7 + i * 2) * spread * u, y - u * hgt * (1 + k * .5), r * (.5 + u), r * (.5 + u), col); g.globalAlpha = 1; }
}
let CW = 88, RH = 94, CYCLE = 14, DMG = 0, WORKS = [], AVOID = [];
const WARM = false, drawIcons = () => {};
const BREW = ['#6cf09c', '#ff7ac8', '#64c8ff', '#ffc24a'];
const rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
function masonry(x0, y0, x1, y1, base) {
  if (WARM) base = mix(base, '#8a4c28', .72);
  rect(x0, y0, x1 - x0, y1 - y0, mix(base, '#0c0818', .35));
  for (let r = 0, y = y0; y < y1; r++, y += 17) for (let c = 0, x = x0 - (r % 2) * 17; x < x1; c++) {
    const bw = 26 + Math.floor(rnd(r, c) * 22), a = Math.max(x, x0), b = Math.min(x + bw - 2, x1), h = Math.min(15, y1 - y);
    if (b - a > 3 && h > 3) { const col = mix(base, rnd(c, r) > .5 ? '#a888b8' : '#221838', rnd(r + 9, c) * .3); box(a, y, b - a, h, 3, col); rect(a + 2, y + 1, b - a - 4, 1.5, A('#f0d8ff', .14)); }
    x += bw;
  }
}
function beam(x0, x1, y, h) {
  rect(x0, y, x1 - x0, h, '#7a4a38'); rect(x0, y, x1 - x0, 2.5, '#c08860'); rect(x0, y + h - 2.5, x1 - x0, 2.5, '#40222c');
  for (let x = x0 + 8; x < x1 - 4; x += 44) { ell(x, y + h / 2, 2.4, 2.4, '#e8c374'); }
}
function niche(x, y) {
  const p = (g0) => { g.beginPath(); g.moveTo(x - 41 - g0, y + 40 + g0); g.lineTo(x - 41 - g0, y - 18); g.quadraticCurveTo(x - 41 - g0, y - 36 - g0, x, y - 38 - g0); g.quadraticCurveTo(x + 41 + g0, y - 36 - g0, x + 41 + g0, y - 18); g.lineTo(x + 41 + g0, y + 40 + g0); g.closePath(); };
  p(2.5); g.fillStyle = '#9c7c9c'; g.fill();
  p(0); g.fillStyle = lin(0, y - 38, 0, y + 40, [[0, '#17102a'], [1, '#2c1e46']]); g.fill();
  rect(x - 42, y + 39, 84, 4, '#b894a8');
}
function pipe(pts, col, flow, t, th = 8) {
  line(pts, '#5c3428', th + 4); line(pts, '#d08858', th); line(pts.map(([x, y]) => [x - 1.5, y - 1.5]), '#ffd0a0', th * .25);
  for (const [x, y] of pts.slice(1, -1)) { ell(x, y, th * .85, th * .85, '#e8b870'); ell(x, y, th * .35, th * .35, '#6c3c28'); }
  if (flow > 0 && flow < 1) { // a slug of potion travelling along the pipe
    const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), total = len.reduce((a, b) => a + b, 0);
    for (let k = 0; k < 9; k++) {
      let d = (flow * 1.3 - k * .033) * total; if (d < 0 || d > total) continue;
      let i = 0; while (d > len[i]) d -= len[i++];
      const p = lerp2(pts[i], pts[i + 1], len[i] ? d / len[i] : 0);
      glow(p[0], p[1], th * 2.6, col, .85 - k * .08); ell(p[0], p[1], th * .34, th * .34, col);
    }
  }
}
function fire(x, y, w, h, t) {
  glow(x, y - h * .4, w * 1.5, '#ff8030', .75);
  for (let i = 0; i < 5; i++) { const u = i / 4 - .5, f = .75 + .25 * Math.sin(t * 11 + i * 2.3) + .15 * Math.sin(t * 7 + i); const px = x + u * w * .8, hh = h * f * (1 - Math.abs(u) * .7); poly([[px - w * .13, y], [px - w * .06, y - hh * .5], [px + Math.sin(t * 9 + i) * 3, y - hh], [px + w * .08, y - hh * .45], [px + w * .13, y]], '#ff7a28'); poly([[px - w * .07, y], [px, y - hh * .55], [px + w * .07, y]], '#ffd85a'); }
}
function cauldron(x, y, s, col, t, boil) {
  g.save(); if (DMG > 0) { g.translate(x, y); g.rotate(.75 * DMG); g.translate(-x, -y); ell(x + 38 * s, y - 1, 30 * s * DMG, 5 * s, col); }
  ell(x, y + 1, 36 * s, 6 * s, A('#06030c', .5));
  for (const d of [-1, 1]) line([[x + d * 20 * s, y - 16 * s], [x + d * 28 * s, y]], '#232038', 5 * s);
  fire(x, y, 34 * s, 22 * s, t);
  g.fillStyle = '#35324e'; g.beginPath(); g.moveTo(x - 30 * s, y - 52 * s); g.bezierCurveTo(x - 46 * s, y - 28 * s, x - 28 * s, y - 10 * s, x, y - 10 * s); g.bezierCurveTo(x + 28 * s, y - 10 * s, x + 46 * s, y - 28 * s, x + 30 * s, y - 52 * s); g.closePath(); g.fill();
  line([[x - 26 * s, y - 40 * s], [x - 22 * s, y - 22 * s]], A('#b8b4f0', .6), 4 * s);
  box(x - 36 * s, y - 33 * s, 72 * s, 6 * s, 3, '#c79a4b'); for (let i = -2; i <= 2; i++) ell(x + i * 14 * s, y - 30 * s, 2 * s, 2 * s, '#6c4a28');
  ell(x, y - 53 * s, 35 * s, 9 * s, '#58547c'); ell(x, y - 53 * s, 29 * s, 6.5 * s, col);
  glow(x, y - 60 * s, 66 * s, col, .5 + boil * .4);
  for (let i = 0; i < 5; i++) { const u = (t * (.9 + boil) + i * .2) % 1; ell(x + (rnd(i, 3) - .5) * 44 * s, y - 53 * s - u * 5 * s, (2 + u * 5) * s, (1.5 + u * 4) * s, A(col, 1 - u)); }
  rise(x, y - 58 * s, 8, 60 * s, 18 * s, t, col, boil, 4 * s);
  g.restore();
}
function alembic(x, y, s, col, t, heat) { // copper still with swan neck; outlet at x+52s, y-40s
  ell(x, y + 1, 30 * s, 5 * s, A('#06030c', .5));
  box(x - 24 * s, y - 16 * s, 48 * s, 16 * s, 4, '#4c3c58'); fire(x, y - 1, 26 * s, 13 * s, t + 2);
  ell(x, y - 38 * s, 27 * s, 24 * s, '#c8744c'); ell(x + 8 * s, y - 34 * s, 17 * s, 19 * s, A('#7c3428', .55)); ell(x - 11 * s, y - 47 * s, 7 * s, 10 * s, A('#ffd8b0', .8));
  box(x - 28 * s, y - 38 * s, 56 * s, 5 * s, 2, '#e8c374');
  poly([[x - 14 * s, y - 56 * s], [x - 8 * s, y - 76 * s], [x + 8 * s, y - 76 * s], [x + 14 * s, y - 56 * s]], '#d8885c'); ell(x, y - 77 * s, 11 * s, 6 * s, '#e8c374');
  line([[x + 2 * s, y - 79 * s], [x + 22 * s, y - 84 * s], [x + 40 * s, y - 66 * s], [x + 52 * s, y - 40 * s]], '#d8885c', 6 * s);
  ell(x, y - 30 * s, 8 * s, 8 * s, '#2a1830'); ell(x, y - 30 * s, 6 * s, 6 * s, col); glow(x, y - 30 * s, 20 * s, col, .6 + heat * .4);
  if (heat > .2) rise(x - 4 * s, y - 84 * s, 6, 34 * s, 10 * s, t, '#e8e0ff', heat, 3.5 * s);
}
// a young alchemist, ~58px tall. carry: null | 'herbs' | 'bottle'. pose: 'walk' | 'work' | 'idle'
function apprentice(x, y, dir, t, o = {}) {
  if (DMG > .3) o = { ...o, soot: true, carry: null, pose: 'idle' };
  const walk = o.pose === 'walk', st = walk ? Math.sin(t * 9) : 0, bob = walk ? Math.abs(Math.cos(t * 9)) * 2 : 0;
  const robe = o.soot ? '#4a3c50' : o.robe || '#3c8cc0', skin = o.soot ? '#6c5058' : '#f4c8a0';
  ell(x, y + 1, 17, 4, A('#06030c', .45));
  g.save(); g.translate(x, y - bob); g.scale(dir, 1);
  box(-9 + st * 4, -7, 10, 7, 3, '#3c2430'); box(0 - st * 4, -7, 10, 7, 3, '#4c3040');
  poly([[-14, -5], [-8, -33], [8, -33], [13, -5]], robe); poly([[1, -5], [2, -31], [8, -33], [13, -5]], mix(robe, '#10081c', .3));
  rect(-10, -21, 20, 4, '#e8c374');
  const reach = o.pose === 'work' ? Math.sin(t * 5) * 7 : 0;
  line([[-5, -29], [-10 + reach * .3, -19]], mix(robe, '#10081c', .2), 6);
  ell(0, -41, 10, 10, skin);
  poly([[-12, -42], [-8, -52], [4, -54], [11, -46], [6, -47], [-4, -46], [-8, -38]], o.soot ? '#241c28' : '#8a4c30');
  poly([[-15, -46], [14, -48], [8, -52], [-9, -52]], mix(robe, '#10081c', .25)); poly([[-9, -51], [8, -52], [0, -64], [-13, -66]], mix(robe, '#10081c', .25));
  ell(4, -41, 1.8, o.soot ? 3 : 2, o.soot ? '#ffffff' : '#241018'); ell(9, -41, 1.5, 1.8, o.soot ? '#ffffff' : '#241018');
  if (o.soot) { ell(4, -41, .9, .9, '#100810'); ell(9, -41, .8, .8, '#100810'); }
  line([[4, -28], [14 + reach, -23 - (o.carry ? 5 : 0)]], robe, 6); ell(15 + reach, -23 - (o.carry ? 5 : 0), 3, 3, skin);
  if (o.pose === 'work') line([[15 + reach, -23], [28 + reach * 1.6, -40]], '#c08860', 3.5);
  if (o.carry === 'herbs') { poly([[12, -30], [32, -30], [29, -18], [15, -18]], '#b0804c'); for (let i = 0; i < 4; i++) ell(15 + i * 5, -33 - (i % 2) * 3, 4, 5, i % 2 ? '#5cc070' : '#e86a8c'); }
  if (o.carry === 'bottle') potion(21, -22, o.col, 1.1);
  g.restore();
}
function imp(x, y, dir, t, pump) {
  g.save(); g.translate(x, y); g.scale(dir, 1);
  ell(0, 1, 14, 3.5, A('#06030c', .45));
  g.strokeStyle = '#c8405c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(-7, -8); g.quadraticCurveTo(-24, -6, -20, -22 - Math.sin(t * 3) * 3); g.stroke();
  const sq = pump * 4;
  box(-8, -6, 6, 6, 2, '#a83450'); box(3, -6, 6, 6, 2, '#a83450'); ell(0, -13 + sq * .5, 10, 10 - sq * .5, '#e05870'); ell(2, -27 + sq, 10, 9, '#f06c7c');
  poly([[-5, -33 + sq], [-9, -43 + sq], [0, -36 + sq]], '#ffe0a0'); poly([[6, -35 + sq], [13, -43 + sq], [11, -31 + sq]], '#ffe0a0');
  ell(3, -28 + sq, 2.4, 2.8, '#fff270'); ell(9, -28 + sq, 2, 2.4, '#fff270'); ell(3.6, -28 + sq, 1, 1.8, '#241018'); ell(9.4, -28 + sq, .9, 1.5, '#241018');
  line([[2, -22 + sq], [6, -20 + sq], [9, -23 + sq]], '#5c1428', 1.4);
  line([[4, -16], [18, -14 + pump * 8]], '#f06c7c', 4);
  g.restore();
}
function potion(x, y, col, s = 1) { // x,y = base
  glow(x, y - 7 * s, 15 * s, col, .55);
  ell(x, y - 6 * s, 6.5 * s, 6.5 * s, A('#e0f4ff', .35)); ell(x, y - 5 * s, 5.2 * s, 4.8 * s, col);
  rect(x - 2.2 * s, y - 16 * s, 4.4 * s, 6 * s, A('#e0f4ff', .7)); rect(x - 3 * s, y - 19 * s, 6 * s, 3.5 * s, '#c08860'); ell(x - 2.5 * s, y - 8 * s, 1.4 * s, 2 * s, A('#ffffff', .9));
}
// potion cabinet: carved crown, glass doors, drawers, clawed feet; fills as batches finish
function rack(x, y, n, cyc) {
  for (const d of [-30, 30]) ell(x + d, y - 2, 7, 4, '#c79a4b');
  box(x - 37, y - 66, 74, 62, 4, '#6c3c34'); box(x - 31, y - 61, 62, 40, 3, '#22142a');
  for (let r = 0; r < 2; r++) { rect(x - 31, y - 43 + r * 20, 62, 3, '#b07c54'); for (let c = 0; c < 4; c++) if (r * 4 + c < n) potion(x - 23 + c * 15.5, y - 43 + r * 20, BREW[(cyc + r + c) % 4], .78); }
  rect(x - 1.5, y - 61, 3, 40, '#b07c54'); for (const d of [-26, 8]) line([[x + d, y - 28], [x + d + 14, y - 56]], A('#e0f4ff', .22), 3);
  for (const d of [-33, 3]) { box(x + d, y - 19, 30, 12, 2, '#8a5440'); ell(x + d + 15, y - 13, 2.6, 2.6, '#e8c374'); }
  g.fillStyle = '#7a4a38'; g.beginPath(); g.moveTo(x - 41, y - 65); g.quadraticCurveTo(x - 20, y - 70, x, y - 84); g.quadraticCurveTo(x + 20, y - 70, x + 41, y - 65); g.fill();
  ell(x, y - 72, 5, 5, '#e8c374'); ell(x, y - 72, 2.6, 2.6, '#7ee6ff'); glow(x, y - 72, 16, '#7ee6ff', .7);
}
// roof deck seen from slightly above, with a rail along its back edge
function deck(x0, x1, y, rail = true) {
  poly([[x0 - 4, y - 22], [x1 + 4, y - 22], [x1 + 16, y], [x0 - 16, y]], '#8c6a8c');
  for (let x = x0 + 8; x < x1; x += 30) line([[x, y - 22], [x + (x - (x0 + x1) / 2) * .05, y]], A('#3c2448', .55), 1.5);
  rect(x0 - 4, y - 23, x1 - x0 + 8, 3, '#5c4268');
  if (rail) for (let x = x0, i = 0; x <= x1; x += 26, i++) { if (DMG > .5 && i % 3 === 1) continue; const lean = DMG * (rnd(i, 5) - .5) * 22; line([[x, y - 22], [x + lean, y - 40]], '#7a4a38', 4); ell(x + lean, y - 41, 3.4, 3.4, '#e8c374'); }
  if (rail && DMG < .5) rect(x0 - 2, y - 38, x1 - x0 + 4, 3, '#b07c54');
  box(x0 - 18, y - 1, x1 - x0 + 36, 11, 3, '#c0989c'); rect(x0 - 17, y + 7, x1 - x0 + 34, 4, '#5c3c58');
}
function turret(x, y, w, h, roof, t) { // corner turret with a moon pennant, base at x,y
  g.save(); if (DMG > 0) { g.translate(x - w / 2, y); g.rotate(-1.2 * DMG); g.translate(w / 2 - x, -y); }
  masonry(x - w / 2, y - h, x + w / 2, y, '#5c4470'); rect(x - w / 2 - 3, y - h, w + 6, 6, '#c0989c');
  glow(x, y - h * .55, w * .9, '#ffc060', .6);
  g.fillStyle = '#ffd888'; g.beginPath(); g.moveTo(x - 7, y - h * .35); g.lineTo(x - 7, y - h * .65); g.arc(x, y - h * .65, 7, Math.PI, TAU); g.lineTo(x + 7, y - h * .35); g.fill(); rect(x - 1, y - h * .72, 2, h * .37, '#5c3430');
  poly([[x - w * .75, y - h], [x - w * .2, y - h - w * .7], [x, y - h - w * 1.3], [x + w * .2, y - h - w * .7], [x + w * .75, y - h]], roof);
  poly([[x, y - h - w * 1.3], [x + w * .2, y - h - w * .7], [x + w * .75, y - h], [x + 2, y - h]], A('#10081c', .3));
  const fy = y - h - w * 1.3; line([[x, fy], [x, fy - 24]], '#e8c374', 2.5);
  const f = Math.sin(t * 3) * 3; poly([[x, fy - 24], [x + 26, fy - 21 + f], [x + 17, fy - 17 + f], [x + 24, fy - 11 + f], [x, fy - 13]], '#d84868'); ell(x + 9, fy - 18 + f * .4, 3.4, 3.4, '#ffe9a0');
  g.restore();
}
// furnace storey under the wall: stone footing, arched fire mouth, rooted on the floor
function footing(w, y0, y1, t, hearthX) {
  ell((w.x0 + w.x1) / 2, y1 + 4, (w.x1 - w.x0) * .62, 13, A('#06030c', .5));
  if (w.kind === 'wide' || w.cols > 5) { // arches carry the long wall; floor shows through them
    const n = Math.max(3, Math.round((w.x1 - w.x0) / 215)), span = (w.x1 - w.x0) / n;
    rect(w.x0, y0, w.x1 - w.x0, 20, '#4c3660');
    for (let i = 0; i < n; i++) { const a = w.x0 + i * span; for (const d of [0, 1]) { const px = a + d * span; g.fillStyle = '#5c4470'; g.beginPath(); g.moveTo(px, y0 + 18); g.lineTo(px + (d ? -1 : 1) * span * .34, y0 + 18); g.quadraticCurveTo(px + (d ? -1 : 1) * 14, y0 + 24, px + (d ? -1 : 1) * 14, y0 + 62); g.lineTo(px, y0 + 62); g.fill(); } }
    for (let i = 0; i <= n; i++) { const px = w.x0 + i * span; masonry(px - 17, y0 + 16, px + 17, y1 - 12, '#5c4470'); box(px - 23, y1 - 14, 46, 14, 4, '#8c6a8c'); }
  } else {
    masonry(w.x0 - 8, y0, w.x1 + 8, y1 - 12, '#584068');
    box(w.x0 - 18, y1 - 14, w.x1 - w.x0 + 36, 14, 4, '#8c6a8c'); rect(w.x0 - 18, y1 - 14, w.x1 - w.x0 + 36, 3, '#c0a4bc');
    const h = Math.min(66, y1 - y0 - 24);
    g.fillStyle = '#c0989c'; g.beginPath(); g.moveTo(hearthX - 36, y1 - 14); g.lineTo(hearthX - 36, y1 - 14 - h * .5); g.quadraticCurveTo(hearthX, y1 - 14 - h * 1.5, hearthX + 36, y1 - 14 - h * .5); g.lineTo(hearthX + 36, y1 - 14); g.fill();
    g.fillStyle = '#1c0a18'; g.beginPath(); g.moveTo(hearthX - 28, y1 - 14); g.lineTo(hearthX - 28, y1 - 14 - h * .48); g.quadraticCurveTo(hearthX, y1 - 14 - h * 1.25, hearthX + 28, y1 - 14 - h * .48); g.lineTo(hearthX + 28, y1 - 14); g.fill();
  }
  beam(w.x0 - 12, w.x1 + 12, y0 - 3, 11);
  const herbs = (x) => { line([[x, y0 + 8], [x, y0 + 18]], '#c08860', 1.5); for (let k = -2; k <= 2; k++) ell(x + k * 3.4, y0 + 27 - Math.abs(k) * 2, 3, 9, k % 2 ? '#6ca870' : '#c87898', k * -.22); rect(x - 4, y0 + 17, 8, 3, '#e8c374'); };
  if (w.kind === 'wide' || w.cols > 5) { const span = (w.x1 - w.x0) / 3; for (const i of [0, 2]) for (const d of [-44, 40]) herbs(w.x0 + span * (i + .5) + d); return; }
  for (let x = hearthX + 52; x < w.x1 - 6; x += 24) herbs(x);
  if (w.kind === 'block') { const x = w.x, y = y0 + 40; ell(x + 8, y, 19, 19, '#c0989c'); glow(x + 8, y, 38, '#ffc060', .5); ell(x + 8, y, 14, 14, '#ffd888'); rect(x + 6.5, y - 14, 3, 28, '#5c3430'); rect(x - 6, y - 1.5, 28, 3, '#5c3430'); }
  if (w.kind === 'tall') for (const [x, n] of [[w.x1 - 34, 3], [w.x0 + 26, 2]]) { beam(x - 24, x + 24, y1 - 54, 6); for (let i = 0; i < n; i++) { box(x - 20 + i * 15, y1 - 72, 12, 18, 3, A('#d8f0ff', .4)); rect(x - 18 + i * 15, y1 - 64, 8, 9, BREW[(i + n) % 4]); rect(x - 20 + i * 15, y1 - 75, 12, 4, '#c08860'); } }
}
function wallBase(w) {
  masonry(w.x0, w.top, w.x1, w.bot, '#4e3a66');
  for (const x of [w.x0, w.x1]) { rect(x - 7, w.top, 14, w.bot - w.top, '#7a4a38'); rect(x - 7, w.top, 3, w.bot - w.top, '#c08860'); }
  for (const [x, y] of w.icons) niche(x, y);
  if (w.cols > 5) for (let c = 3; c < w.cols - 1; c += 3) { const x = w.x + (c - w.cols / 2) * CW; rect(x - 3, w.top, 6, w.bot - w.top, '#8c6a8c'); rect(x - 3, w.top, 2, w.bot - w.top, '#c0a4bc'); }
  for (let r = 1; r < w.rows; r++) beam(w.x0 + 4, w.x1 - 4, w.y + r * RH - 53, 10);
}
// timeline shared by every station: gather, add, brew, flow, bottle; every 4th batch goes wrong
function timeline(w, t) {
  const T = t + w.off, cyc = Math.floor(T / CYCLE), p = T % CYCLE;
  return { cyc, p, col: BREW[cyc % 4], flow: (p - 6) / 3.2, boil: p > 4 && p < 8 ? 1 : 0, fill: Math.max(0, Math.min(1, (p - 8.6) / 2)), bad: cyc % 4 === 3 && p > 4.2 && p < 9.5, rackN: 3 + cyc % 8 };
}
const ease = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// apprentice routine between a herb crate (a) and the pot (b)
function brewer(a, b, y, T, t, robe) {
  const p = T.p, dir = Math.sign(b - a);
  if (p < 3.6) apprentice(lerp(a, b, ease(p / 3.6)), y, dir, t, { pose: 'walk', carry: 'herbs', robe });
  else if (T.bad) apprentice(b - dir * 14, y, dir, t, { pose: 'idle', soot: true });
  else if (p < 4.8) { apprentice(b, y, dir, t, { pose: 'idle', robe }); const u = (p - 3.6) / 1.2; for (let i = 0; i < 6; i++) ell(lerp(b + dir * 18, b + dir * 34, u) + i * 3, y - 34 - Math.sin(u * Math.PI) * 38 + u * u * 24 + i % 3 * 5, 3.2, 4, i % 2 ? '#5cc070' : '#e86a8c'); }
  else if (p < 9) apprentice(b, y, dir, t, { pose: 'work', robe });
  else apprentice(lerp(b, a, ease((p - 9) / 4)), y, -dir, t, { pose: p < 13 ? 'walk' : 'idle', robe });
}
function mishap(x, y, p) { // bang over the pot: smoke mushroom, stars and a very surprised frog
  const u = (p - 4.2) / 5.3;
  glow(x, y, 46 * (1 - u) + 16, '#ffd8ff', Math.max(0, 1 - u * 3));
  g.globalAlpha = Math.max(0, .95 - u * u);
  const up = ease(u * 1.8), cy = y - 18 - up * 52;
  for (let i = 0; i < 4; i++) ell(x + Math.sin(i * 2) * 4, y - 6 - i * (6 + up * 11), 11 - i, 12, i % 2 ? '#8c50b8' : '#a868d0');
  for (const [dx, dy, r] of [[-30, 4, 15], [30, 5, 14], [-16, -9, 20], [17, -8, 19], [0, -17, 23], [0, 3, 21]]) ell(x + dx * (.5 + up * .7), cy + dy * (.5 + up * .6), r * (.6 + up * .5), r * (.5 + up * .4), '#a868d0');
  for (const [dx, dy, r] of [[-18, -14, 11], [3, -23, 13], [22, -11, 9]]) ell(x + dx * (.5 + up * .7), cy + dy * (.5 + up * .6), r * (.6 + up * .5), r * .5, '#dca8f4');
  g.globalAlpha = 1;
  for (let i = 0; i < 10; i++) { const a = -Math.PI * (i / 9), d = ease(u * 2.4) * 78; sparkle(x + Math.cos(a) * d, y + Math.sin(a) * d + u * u * 60, 2.8, '#ffe070', 1 - u); }
  const fx = x + u * 56, fy = y - Math.sin(Math.min(1, u * 1.4) * Math.PI) * 72 + u * 18;
  ell(fx, fy, 9, 7, '#5cc070'); ell(fx - 5, fy - 7, 4, 4, '#fff8d0'); ell(fx + 5, fy - 7, 4, 4, '#fff8d0'); ell(fx - 5, fy - 7, 1.6, 1.6, '#14241c'); ell(fx + 5, fy - 7, 1.6, 1.6, '#14241c'); line([[fx - 9, fy + 4], [fx - 15, fy + 10]], '#3c9458', 3); line([[fx + 9, fy + 4], [fx + 15, fy + 10]], '#3c9458', 3);
}
function crate(x, y) { box(x - 15, y - 22, 30, 22, 3, '#9c6840'); line([[x - 13, y - 20], [x + 13, y - 2]], '#6c4028', 3); rect(x - 15, y - 22, 30, 3, '#c89868'); for (let i = 0; i < 5; i++) ell(x - 11 + i * 5.5, y - 25 - (i % 2) * 4, 4.5, 6, i % 2 ? '#5cc070' : '#3c9c64'); }
function hangLantern(x, y, t) { const s = Math.sin(t * 1.6 + x) * 3; line([[x, y], [x + s, y + 14]], '#c79a4b', 2); glow(x + s, y + 22, 30, '#ffb55a', .75); box(x + s - 6, y + 14, 12, 16, 3, '#ffd888'); rect(x + s - 8, y + 12, 16, 3, '#c79a4b'); rect(x + s - 7, y + 29, 14, 3, '#c79a4b'); }
function lectern(x, y, t) {
  ell(x, y + 2, 30, 6, A('#06030c', .45));
  for (const d of [-1, 1]) line([[x, y - 14], [x + d * 20, y - 2]], '#6c4028', 6);
  box(x - 5, y - 46, 10, 36, 3, '#8a5440'); ell(x, y - 28, 8, 5, '#e8c374');
  poly([[x - 28, y - 42], [x - 24, y - 56], [x + 26, y - 56], [x + 30, y - 42]], '#6c3c30');
  glow(x, y - 62, 38, '#c9a4ff', .6);
  poly([[x - 23, y - 48], [x - 20, y - 62], [x, y - 55], [x + 20, y - 62], [x + 23, y - 48], [x, y - 44]], '#f6e8c8'); line([[x, y - 55], [x, y - 44]], '#a8603a', 1.5);
  const q = Math.sin(t * 6) * 6; line([[x + 6 + q, y - 54], [x + 15 + q, y - 76]], '#e8e4f0', 2); poly([[x + 10 + q, y - 65], [x + 22 + q, y - 86], [x + 15 + q, y - 64]], '#7ee6ff');
  for (let i = 0; i < 3; i++) { const u = (t * .45 + i / 3) % 1; sparkle(x - 14 + i * 12 + Math.sin(u * 6) * 5, y - 64 - u * 30, 3, '#e8d4ff', 1 - u); }
}
// narrow bookshelf bolted to the tall station; zig-zag flights of steps lead from floor to deck
function shelfWing(w, t, T) {
  const x = w.x0 - 44, top = w.top - 14, bot = w.ground - 12;
  box(x - 32, top, 60, bot - top, 4, '#4c2834'); rect(x - 27, top + 6, 50, bot - top - 10, '#1c1020');
  for (let y = top + 46, r = 0; y <= bot; y += 44, r++) { for (let k = 0, bx = x - 25; bx < x + 14; k++) { const bw = 5 + rnd(r, k) * 4, bh = 16 + rnd(k, r) * 12; rect(bx, y - bh, bw, bh, mix(BOOKS[(r * 3 + k) % BOOKS.length], '#1c1020', .35)); bx += bw + 1; } rect(x - 30, y, 56, 4, '#8a5c44'); }
  poly([[x - 38, top], [x - 2, top - 20], [x + 34, top]], '#7a4a38'); ell(x - 2, top - 7, 4, 4, '#ffe9a0');
  box(x - 38, bot, 72, 12, 3, '#8c6a8c');
  const n = Math.max(2, Math.round((bot - w.top) / 130)), pts = Array.from({ length: n + 1 }, (_, i) => [x + (i % 2 ? 12 : -26), lerp(bot, w.top, i / n)]);
  for (let i = 0; i < n; i++) { ladder(...pts[i], ...pts[i + 1], .95); box(pts[i + 1][0] - 16, pts[i + 1][1] - 1, 32, 6, 2, '#c0989c'); }
  const q = (t * .035) % 2, up = q < 1, u = (up ? q : 2 - q) * n, i = Math.min(n - 1, Math.floor(u)), f = u - i, a = pts[i], b = pts[i + 1];
  sideClimber(lerp(a[0], b[0], f), lerp(a[1], b[1], f), 1.05, t, '#f0a848', true, Math.atan2(b[0] - a[0], a[1] - b[1]));
}

// ---------- the four shapes ----------
function stationBase(w, t) {
  if (w.kind === 'single') {
    ell(w.x, w.ground + 3, 66, 11, A('#06030c', .5));
    masonry(w.x0 - 4, w.bot, w.x1 + 4, w.ground - 12, '#584068');
    box(w.x0 - 14, w.ground - 14, w.x1 - w.x0 + 28, 14, 4, '#8c6a8c');
  } else footing(w, w.bot, w.ground, t, w.kind === 'tall' ? w.x : w.x0 + 62);
  wallBase(w);
}
function stationLife(w, t) {
  const T = timeline(w, t), dy = w.top - 4, bf = w.ground - 14, pump = (Math.sin(t * (T.boil ? 9 : 4)) + 1) / 2;
  if (w.kind === 'single') {
    deck(w.x0, w.x1, w.top);
    cauldron(w.x + 8, dy - 6, .78, T.col, t, T.boil);
    imp(w.x - 40, dy - 4, 1, t, pump);
    pipe([[w.x1 + 8, dy - 28], [w.x1 + 24, dy - 22], [w.x1 + 24, bf - 34]], T.col, T.flow, t, 6);
    potion(w.x1 + 24, bf - 8, T.fill > .5 ? T.col : '#5c5c80', 1.5);
    fire(w.x, w.ground - 16, 34, 26, t); box(w.x - 24, w.ground - 44, 48, 4, 2, '#c0989c');
    if (T.bad) mishap(w.x + 8, dy - 56, T.p);
    return;
  }
  deck(w.x0, w.x1, w.top, w.kind !== 'wide');
  if (w.kind === 'block') {
    turret(w.x0 + 18, dy - 12, 36, 62, '#2f7078', t);
    const pot = w.x + 34;
    crate(w.x0 + 56, dy - 4);
    cauldron(pot, dy - 6, 1.05, T.col, t, T.boil);
    pipe([[pot + 34, dy - 56], [w.x1 + 6, dy - 62], [w.x1 + 30, dy - 36], [w.x1 + 30, w.y + 44], [w.x1 + 18, w.y + 60], [w.x1 + 30, w.y + 78], [w.x1 + 30, bf - 62]], T.col, T.flow, t);
    brewer(w.x0 + 70, pot - 52, dy - 2, T, t);
    if (w.cols > 5) { lectern(w.x0 + 190, dy - 4, t); rack(w.x1 - 90, dy - 6, T.rackN, T.cyc); turret(w.x1 - 22, dy - 12, 36, 62, '#6c3c78', t); }
    rack(w.x1 - 40, bf, T.rackN, T.cyc);
    potion(w.x1 + 30, bf - 36, T.fill > 0 ? T.col : '#5c5c80', 1.3 + T.fill * .5); box(w.x1 + 12, bf - 36, 36, 36, 3, '#6c4430'); rect(w.x1 + 12, bf - 36, 36, 4, '#b07c54');
    if (T.fill > 0 && T.fill < 1) line([[w.x1 + 30, bf - 62], [w.x1 + 30, bf - 52]], T.col, 3);
    fire(w.x0 + 62, bf, 46, 36, t * (1 + pump * .3));
    if (w.cols > 5) { box(w.x0 + 36, bf - 8, 52, 8, 2, '#8c6a8c'); lectern(w.x, bf + 8, t); }
    imp(w.x0 + 112, bf, -1, t, pump);
    poly([[w.x0 + 96, bf - 20 + pump * 7], [w.x0 + 78, bf - 12], [w.x0 + 96, bf - 6]], '#8a4c38'); line([[w.x0 + 78, bf - 12], [w.x0 + 70, bf - 10]], '#e8c374', 3);
    hangLantern(w.x0 - 16, w.top + 14, t);
    if (T.bad) mishap(pot, dy - 66, T.p);
  } else if (w.kind === 'wide') {
    turret(w.x0 + 18, dy - 12, 34, 58, '#6c3c78', t);
    alembic(w.x0 + 92, dy - 6, .92, T.col, t, T.boil);
    // finished bottles are levitated along a rune arc into the cabinet
    pipe([[w.x0 + 140, dy - 43], [w.x0 + 166, dy - 40], [w.x0 + 180, dy - 26]], T.col, T.flow * 2.4, t, 6);
    const from = [w.x0 + 190, dy - 12], to = [w.x1 - 40, dy - 52], arc = (u) => [lerp(from[0], to[0], u), lerp(from[1], to[1], u) - Math.sin(u * Math.PI) * 38];
    box(from[0] - 22, dy - 12, 44, 8, 3, '#c79a4b'); ring(from[0], dy - 13, 17, 4, '#7ee6ff', 1.5);
    const casting = T.p > 8.8 && T.p < 13.4, mx = (w.x0 + w.x1) / 2 - 20;
    if (!casting) potion(from[0], dy - 12, T.fill > 0 ? T.col : '#5c5c80', 1.1);
    for (let i = 0; i < 3; i++) { const u = (T.p - 8.8 - i * .9) / 2.6; if (u <= 0 || u >= 1) continue; const [bx, by] = arc(ease(u)); for (let k = 1; k < 5; k++) { const [tx, ty] = arc(ease(u - k * .03)); sparkle(tx, ty - 8, 3 - k * .5, '#aef2ff', .9 - k * .18); } ell(bx, by - 9, 14, 14, A('#aef2ff', .22)); ring(bx, by - 9, 14, 14, A('#e0ffff', .8), 1.2); potion(bx, by, T.col, .95); }
    apprentice(mx, dy - 4, 1, t, { pose: 'idle', robe: '#8c5cc0' });
    line([[mx + 15, dy - 27], [mx + 28, dy - 44]], '#c08860', 3); sparkle(mx + 29, dy - 46, casting ? 6 : 3, '#aef2ff', 1); glow(mx + 29, dy - 46, casting ? 26 : 12, '#7ee6ff', .8);
    rack(w.x1 - 36, dy - 6, T.rackN, T.cyc);
    imp(w.x0 + 36, dy - 4, 1, t, pump);
    const span = (w.x1 - w.x0) / 3, vx = w.x0 + span * 1.5, vy = w.ground - 6;
    ell(vx, vy + 2, 56, 8, A('#06030c', .45));
    box(vx - 44, vy - 56, 88, 56, 12, '#7c4c38'); for (let k = -30; k <= 30; k += 15) rect(vx + k, vy - 54, 2, 52, '#5c3428'); for (const y of [vy - 44, vy - 16]) rect(vx - 46, y, 92, 6, '#e8c374');
    ell(vx, vy - 56, 44, 10, '#a87048'); ell(vx, vy - 56, 37, 7, T.col); glow(vx, vy - 62, 60, T.col, .6);
    rise(vx, vy - 60, 7, 34, 22, t, T.col, T.boil, 4);
    pipe([[vx + 54, w.bot + 6], [vx + 54, vy - 72], [vx + 30, vy - 66]], T.col, T.flow, t, 6);
    imp(vx - 66, w.ground - 4, 1, t, pump); line([[vx - 52, w.ground - 20 + pump * 6], [vx - 22 + Math.sin(t * 3) * 10, vy - 56]], '#c08860', 4);
    for (let i = 0; i < 3; i += 2) hangLantern(w.x0 + span * (i + .5), w.bot + 20, t);
    lectern(w.x0 + 94, w.ground - 4, t);
    orbStand(w.x1 - 104, w.ground - 4, '#9cffb4', t, 4);
    if (T.bad) mishap(w.x0 + 92, dy - 90, T.p);
  } else if (w.kind === 'tall') {
    const pot = w.x + 20;
    crate(w.x0 + 20, dy - 4);
    cauldron(pot + 14, dy - 6, .92, T.col, t, T.boil);
    brewer(w.x0 + 34, pot - 32, dy - 2, T, t, '#3c9c78');
    // fractionating column: the potion drops stage by stage down the right side
    const px = w.x1 + 32, stages = 4, step = (bf - 70 - w.top) / stages;
    const pts = [[pot + 42, dy - 50], [px, dy - 44]];
    for (let i = 0; i < stages; i++) { const y = w.top + 20 + i * step; pts.push([px, y + 10], [px + (i % 2 ? -9 : 9), y + step * .5], [px, y + step - 14]); }
    pts.push([px, bf - 58]);
    pipe(pts, T.col, T.flow * .8, t, 7);
    for (let i = 0; i < stages; i++) { const y = w.top + 20 + i * step, hot = Math.abs(T.flow * .8 * 1.3 * stages - i - .6) < .7; ell(px, y, 13, 13, A('#d8f0ff', .35)); ell(px, y + 3, 10, 8, hot ? T.col : BREW[(i + T.cyc + 1) % 4]); glow(px, y, 28, hot ? T.col : BREW[(i + T.cyc + 1) % 4], hot ? .9 : .35); ring(px, y, 13, 13, '#e8c374', 2); ell(px - 5, y - 5, 3, 4, A('#ffffff', .8)); rect(w.x1 + 6, y - 2, 13, 5, '#c79a4b'); }
    potion(px, bf - 30, T.fill > 0 ? T.col : '#5c5c80', 1.3 + T.fill * .5); box(px - 18, bf - 30, 36, 30, 3, '#6c4430'); rect(px - 18, bf - 30, 36, 4, '#b07c54');
    shelfWing(w, t, T);
    if (w.ground - w.bot > 80) { fire(w.x, bf, 44, 36, t); imp(w.x - 50, bf, 1, t, pump); } // no furnace when icons reach the floor
    if (T.bad) mishap(pot + 14, dy - 60, T.p);
  }
}
const TIER = 150;
const baseY = (x) => 716 + Math.pow(Math.abs(x - 960) / 960, 2) * 112;
const sc = (x) => .8 + Math.pow(Math.abs(x - 960) / 960, 2) * .46;
const floorAt = (x, k) => baseY(x) - k * TIER * sc(x);

// ---------- climbers ----------
// back view, feet at x,y
function climber(x, y, s, t, robe, moving, imp_) {
  const k = moving ? Math.sin(t * 8) : 0;
  g.save(); g.translate(x + k * 1.2, y); g.scale(s, s);
  const limb = imp_ ? '#c8405c' : mix(robe, '#10081c', .25), hand = imp_ ? '#f06c7c' : '#f4c8a0';
  for (const d of [-1, 1]) { const up = k * d * 5; line([[d * 5, -14], [d * 9, -6 - Math.max(0, up)]], limb, 5); ell(d * 9, -3 - Math.max(0, up), 4, 3, '#3c2430'); line([[d * 7, -27], [d * 14, -36 - up]], limb, 4.5); ell(d * 14, -38 - up, 3, 3, hand); }
  if (imp_) {
    g.strokeStyle = '#c8405c'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -12); g.quadraticCurveTo(-18 - k * 6, -2, -10 - k * 8, 10); g.stroke();
    ell(0, -21, 10, 11, '#e05870'); ell(0, -35, 9, 8.5, '#f06c7c');
    for (const d of [-1, 1]) { poly([[d * 4, -40], [d * 11, -49], [d * 9, -37]], '#ffe0a0'); poly([[d * 8, -36], [d * 17, -37], [d * 8, -31]], '#c8405c'); }
  } else {
    poly([[-12, -9], [-8, -31], [8, -31], [12, -9]], robe); poly([[0, -9], [0, -31], [8, -31], [12, -9]], mix(robe, '#10081c', .25));
    box(-7, -27, 14, 13, 4, '#9c6840'); rect(-7, -22, 14, 2.5, '#e8c374'); rect(-4, -31, 4, 6, '#d84868'); rect(1, -30, 4, 5, '#5ac8c0');
    ell(0, -36, 7.5, 7, '#8a4c30');
    ell(0, -40, 13, 4, mix(robe, '#10081c', .25)); poly([[-8, -41], [8, -41], [3, -52], [-7, -57]], mix(robe, '#10081c', .25));
  }
  g.restore();
}
function ladder(x0, y0, x1, y1, s) { // leaning ladder: foot x0,y0 -> top x1,y1
  const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len, ex = x1 + ux * 18 * s, ey = y1 + uy * 18 * s;
  for (const [d, c] of [[-8, '#8a5640'], [8, '#e0aa68']]) line([[x0 + d * s, y0 + d * .15 * s], [ex + d * s, ey + d * .15 * s]], c, 3.6 * s);
  for (let q = 8 * s; q < len + 10 * s; q += 12 * s) line([[x0 + ux * q - 8 * s, y0 + uy * q - 1.2 * s], [x0 + ux * q + 8 * s, y0 + uy * q + 1.2 * s]], '#d89a58', 2.4 * s);
  ring(ex, ey, 6 * s, 6 * s, '#e8c374', 2 * s); ell(x0 - 8 * s, y0, 3.5 * s, 3.5 * s, '#c79a4b'); ell(x0 + 8 * s, y0, 3.5 * s, 3.5 * s, '#c79a4b');
}
// side view climber leaning with the ladder: x,y = feet on the slope, lean in radians (+ = up to the right)
function sideClimber(x, y, s, t, robe, moving, lean) {
  const d = lean >= 0 ? 1 : -1, k = moving ? Math.sin(t * 7) : 0;
  glow(x, y - 24 * s, 30 * s, '#ffd09a', .55);
  g.save(); g.translate(x, y); g.rotate(lean); g.scale(d * s, s); g.translate(-7, 0);
  for (const [f, c] of [[-k, '#2a1830'], [k, '#4c3040']]) { line([[-1, -16], [5, -8 - f * 5], [6, -1 - f * 6]], c, 5); ell(8, -1 - f * 6, 4.5, 2.8, c); }
  line([[1, -29], [13, -38 + k * 6]], mix(robe, '#10081c', .35), 4.5);
  poly([[-10, -11], [-6, -33], [6, -33], [8, -11]], robe);
  box(-13, -31, 8, 14, 3, '#9c6840'); rect(-12, -35, 3, 6, '#d84868'); rect(-8, -34, 3, 5, '#5ac8c0');
  ell(2, -39, 7, 7, '#f4c8a0'); ell(5, -40, 1.3, 1.7, '#241018'); poly([[-6, -40], [-2, -46], [5, -45], [-1, -38]], '#8a4c30');
  poly([[-11, -43], [12, -46], [6, -48], [-8, -47]], mix(robe, '#ffffff', .12)); poly([[-7, -47], [6, -48], [-11, -61]], mix(robe, '#ffffff', .12));
  line([[2, -28], [15, -31 - k * 6]], robe, 5); ell(16, -31 - k * 6, 3, 3, '#f4c8a0'); ell(13, -38 + k * 6, 2.6, 2.6, '#f4c8a0');
  g.restore();
}
// a route is [x, tier] points: same x = climb a ladder, same tier = walk the balcony
const ROUTES = [
  { off: 4, robe: '#2c9c8c', hat: '#1c5450', pts: [[578, 1], [532, 2], [452, 2], [404, 3], [470, 3]] },
];
function routeAt(r, t) {
  const P = r.pts.map(([x, k]) => [x, floorAt(x, k), k]);
  const legs = P.slice(1).map((b, i) => ({ a: P[i], b, climb: P[i][2] !== b[2], d: Math.hypot(b[0] - P[i][0], b[1] - P[i][1]) / (P[i][2] !== b[2] ? 34 : 26) }));
  const PAUSE = 1.4, total = legs.reduce((s, l) => s + l.d + PAUSE, 0);
  let u = (t + r.off) % (total * 2), back = u > total;
  if (back) u = total * 2 - u;
  for (const l of legs) {
    if (u < l.d + PAUSE) {
      const f = Math.min(1, u / l.d), x = lerp(l.a[0], l.b[0], f), y = l.climb ? lerp(l.a[1], l.b[1], f) : floorAt(x, l.a[2]);
      return { x, y, climb: l.climb && f < 1, lean: Math.atan2(l.b[0] - l.a[0], Math.abs(l.b[1] - l.a[1])) * (l.b[2] > l.a[2] ? 1 : -1), moving: u < l.d, tier: l.a[2], dir: (l.b[0] >= l.a[0] ? 1 : -1) * (back ? -1 : 1) };
    }
    u -= l.d + PAUSE;
  }
  const e = P[P.length - 1]; return { x: e[0], y: e[1], climb: false, moving: false, tier: e[2], dir: 1 };
}
// spiral stair wound round a pillar: painted once into the hall
function spiralStair(x) {
  const s = sc(x), y0 = floorAt(x, 0), y1 = floorAt(x, 2.6), N = 30, at = (q) => { const a = q * .62; return [x + Math.cos(a) * 30 * s, lerp(y0, y1, q / N) + Math.sin(a) * 7 * s, Math.sin(a)]; };
  const step = (i) => { const [px, py] = at(i); line([[x, py - 4 * s], [px, py]], '#7a4a38', 6 * s); line([[x, py - 6 * s], [px, py - 2 * s]], '#e0aa68', 2.4 * s); line([[px, py], [px, py - 18 * s]], '#c79a4b', 1.6 * s); if (i < N) { const [qx, qy] = at(i + 1); line([[px, py - 18 * s], [qx, qy - 18 * s]], '#e8c374', 2.4 * s); } };
  for (let i = 0; i <= N; i++) if (at(i)[2] <= 0) step(i);
  rect(x - 8 * s, y1 - 10, 16 * s, y0 - y1 + 10, '#5c3c58'); rect(x - 6 * s, y1 - 10, 3 * s, y0 - y1 + 10, '#9c7090');
  for (let i = 0; i <= N; i++) if (at(i)[2] > 0) step(i);
}
// the balcony railing, redrawn in front of whoever walks behind it
function railing(x, tier, half) {
  for (let dx = -half; dx <= half; dx += 12) { const px = x + dx; line([[px, floorAt(px, tier)], [px, floorAt(px, tier) - 22 * sc(px)]], '#a87f48', 1.6); }
  line([[x - half - 6, floorAt(x - half - 6, tier) - 24 * sc(x)], [x + half + 6, floorAt(x + half + 6, tier) - 24 * sc(x)]], '#d9b16a', 2.6);
}
// the one imp: pads along the right gallery from the window to the spiral stair and back, peeking at the books
const IMP_STOPS = [1336, 1408, 1512, 1618, 1684];
function impWalk(t) {
  const st = moverState('imp'); if (!st.cur || st.a <= 0) return;
  const stops = st.cur, route = stops.concat(stops.slice(0, -1).reverse()), legs = [];
  for (let i = 0; i < route.length - 1; i++) legs.push({ a: route[i], b: route[i + 1], walk: Math.abs(route[i + 1] - route[i]) / 17, rest: i === stops.length - 2 || i === route.length - 2 ? 2.2 : 3.4 });
  const total = legs.reduce((q, l) => q + l.walk + l.rest, 0);
  let u = (t + 7) % total, x = route[0], moving = false, peek = false, dir = 1;
  for (const l of legs) {
    if (u < l.walk + l.rest) { const f = Math.min(1, u / l.walk); x = lerp(l.a, l.b, f); moving = u < l.walk; dir = l.b > l.a ? 1 : -1; peek = !moving && l.rest > 3 && u - l.walk > .5 && u - l.walk < 2.9; break; }
    u -= l.walk + l.rest;
  }
  const y = floorAt(x, 1), s = sc(x) * 1.2;
  faded(st.a, () => { glow(x, y - 20 * s, 34 * s, '#ffd09a', .4); Cast.imp(g, x, y + 1, s, dir, t, moving, peek); railing(x, 1, 18); });
}
// ------------------------------------------------------------------ the old archmage
// He walks a lane across the floor just behind the floor props (so they stand in front of him, never through him) and
// never crosses a holder that reaches the floor: his stretch is the longest free run of that lane. He goes from one
// point of interest to the next - a floor prop, the holder at either end of his stretch, a shelf he fancies - stops,
// looks, sometimes says something about it, then moves on. Speed and stride are tied (the feet never slide).
const ELDER_Y = 928, ELDER_K = 2, ELD = { x: null, tx: null, wait: 1.5, ph: 0, dir: 1, last: '', stop: null };
let SAY = [];
const ELDER_LINES = {
  'Celestial globe': ['The stars have moved again. Rude of them.', 'Ah, my globe. Still spinning the wrong way.'],
  'Reading chair': ['My chair. Do not sit in my chair.', 'Forty winks... later. Duty first.'],
  'Tome stack': ['Who stacked these by colour? Barbarians.', 'I wrote half of these. The good half.'],
  'Great hourglass': ['Still running. Time is so persistent.', 'Turn it once a century. Or when bored.'],
  'Moonflower': ['She only blooms for me, you know.', 'Water at midnight. Never at noon.'],
  'Brass telescope': ['A new comet? No - a smudge.', 'Polish the lens, apprentices. Polish!'],
};
const ELDER_ANY = ['Hm. That will need re-enchanting.', 'Dust. Everywhere. Again.', 'I remember when this was new.', 'Fascinating. Truly. Zzz.'];
function elderRun() { let best = null, run = null; for (let x = 70; x <= 1850; x += 10) { const half = 20 * ELDER_K * sc(x); if (freeBox(x - half, ELDER_Y - 58 * ELDER_K * sc(x), x + half, ELDER_Y + 6, 4)) { if (!run) run = [x, x]; run[1] = x; if (!best || run[1] - run[0] > best[1] - best[0]) best = run.slice(); } else run = null; } return best && best[1] - best[0] >= 260 ? best : null; }
function elderWalk(t, shown) {
  const st = moverState('elder'); if (!st.cur) { ELD.x = null; return; } if (st.a <= 0) return;
  const [a, b] = st.cur, dt = FRAME_DT, E0 = ELD;
  if (E0.x === null || E0.x < a - 2 || E0.x > b + 2) { E0.x = U2(a + 30, b - 30); E0.tx = null; E0.wait = 1.5; }
  const stops = [];
  for (const p of shown) if (p.on && !p.item.sky && p.x > a + 24 && p.x < b - 24) stops.push({ x: p.x, name: p.item.name });
  for (const w of AVOID) if (w.name && w.ext[3] > 1000) { if (Math.abs(w.x1 - a) < 70) stops.push({ x: a + 18, name: w.name }); if (Math.abs(w.x0 - b) < 70) stops.push({ x: b - 18, name: w.name }); }
  for (const f of [0.25, 0.5, 0.75]) stops.push({ x: lerp(a + 30, b - 30, f), name: null });
  if (E0.tx === null && (E0.wait -= dt) <= 0) { const opts = stops.filter((q) => (q.name || '') + Math.round(q.x) !== E0.last && Math.abs(q.x - E0.x) > 40); const q = opts.length ? opts[(Math.random() * opts.length) | 0] : null; if (q) { E0.tx = q.x; E0.stop = q; } else E0.wait = 2; }
  let moving = false;
  if (E0.tx !== null) { const d = E0.tx - E0.x, sp = 32 * sc(E0.x); if (Math.abs(d) > 1) { const dx = Math.sign(d) * Math.min(Math.abs(d), sp * dt); E0.x += dx; E0.dir = Math.sign(d); E0.ph += Math.abs(dx) * TAU / (20 * ELDER_K * sc(E0.x)); moving = true; }
    else { const q = E0.stop; E0.tx = null; E0.wait = 3 + Math.random() * 3.5; E0.last = (q.name || '') + Math.round(q.x);
      const lines = q.name ? ELDER_LINES[q.name] || [`Ah, the ${q.name.toLowerCase()}. Still working, I see.`, `This ${q.name.toLowerCase()} predates me. Barely.`] : ELDER_ANY;
      if (Math.random() < (q.name ? 0.75 : 0.3)) SAY.push({ x: E0.x, y: ELDER_Y - 62 * ELDER_K * sc(E0.x), text: lines[(Math.random() * lines.length) | 0] }); } }
  const s = sc(E0.x) * ELDER_K;
  faded(st.a, () => { glow(E0.x, ELDER_Y - 30 * s, 36 * s, '#ffd09a', .35); Cast.elder(g, E0.x, ELDER_Y, s, E0.dir, E0.ph, moving); });
}
const U2 = (a, b) => a + Math.random() * Math.max(0, b - a);
function drawShelfLife(t) {
  ROUTES.forEach((r, i) => {
    const a = mover('route' + i, LAY.routes ? LAY.routes[i] : true); if (!a) return;
    const p = routeAt(r, t), s = sc(p.x) * 1.15;
    faded(a, () => {
      glow(p.x, p.y - 24 * s, 40 * s, '#ffd09a', .45);
      if (p.climb) Cast.climber(g, p.x, p.y, s * 1.05, t, p.moving, p.lean, r.robe, r.hat);
      else { Cast.wizard(g, p.x, p.y, s * 1.05, p.dir, t, p.moving, r.robe, r.hat); if (p.tier > 0) railing(p.x, p.tier, 24); }
    });
  });
  impWalk(t);
}
// ------------------------------------------------------------------ where the movers may go
// Decided once per icon layout: every mover gets a path that stays clear of all icons and holders for its whole
// length, or sits this layout out. It only fades when the layout changes, never mid-path (no popping, no clipping).
let LAY = {}, PLANS = 0, FRAME_DT = 0, CANDLE_POOL = null, CANDLES_ON = null;
const MOVERS = new Map();
// state of one mover: cur = what is drawn, want = what the layout asks for; a = its fade
function moverState(key) { let m = MOVERS.get(key); if (!m) { m = { cur: null, want: null, a: 0 }; MOVERS.set(key, m); } return m; }
function steer(key, want) {
  const m = moverState(key), same = JSON.stringify(m.want) === JSON.stringify(want);
  m.want = want;
  if (PLANS <= 1 && !same) { m.cur = want; m.a = want ? 1 : 0; }
}
function stepMovers(dt) {
  for (const m of MOVERS.values()) {
    if (JSON.stringify(m.cur) !== JSON.stringify(m.want)) { m.a -= dt / .8; if (m.a <= 0 || !m.cur) { m.cur = m.want; m.a = 0; } }
    else if (m.cur) m.a = Math.min(1, m.a + dt / .8);
  }
}
// on/off movers (candles, the shelf wizard): returns the alpha to draw at
const SEEN = new Set();
function mover(key, on) { const m = moverState(key); if (!SEEN.has(key)) { SEEN.add(key); if (!PLANS) { m.cur = m.want = on ? 1 : 0; m.a = on ? 1 : 0; } } return m.cur ? m.a : 0; }
// free of icons and of every holder's reach (design coords)
function freeBox(x0, y0, x1, y1, pad = 14) { return clear(x0, y0, x1, y1) && !AVOID.some(({ ext: [a, b, c, d] }) => x1 + pad > a && x0 - pad < c && y1 + pad > b && y0 - pad < d); }
const CHASES = [[840, 330, 220], [840, 250, 200], [840, 420, 200], [960, 300, 150], [640, 330, 150], [1200, 330, 150], [960, 480, 150], [420, 260, 140], [1500, 260, 140]];
const BROOMS = [[232, 46], [170, 30], [300, 40], [120, 20], [390, 36], [470, 30]];
function planMovers() {
  PLANS++;
  LAY = {};
  // the chase: the frightened book swings ±amp around cx, the biter trails it
  const chase = CHASES.find(([cx, cy, amp]) => freeBox(cx - amp - 70, cy - 95, cx + amp + 70, cy + 85));
  steer('chase', chase || null);
  // the witch crosses the whole hall: pick a height where nothing is in the way
  const broom = BROOMS.find(([y, amp]) => freeBox(-200, y - amp - 60, 2120, y + amp + 50, 6));
  steer('broom', broom || null);
  // the imp: the longest free stretch of gallery stops (two at least)
  let best = [], run = [];
  for (const x of IMP_STOPS) { const y = floorAt(x, 1); if (freeBox(x - 34, y - 64, x + 34, y + 6)) { run.push(x); if (run.length > best.length) best = run.slice(); } else run = []; }
  steer('imp', best.length >= 2 ? best : null);
  // the shelf wizard's ladder route
  LAY.routes = ROUTES.map((r) => { const xs = r.pts.map((p) => p[0]), ks = r.pts.map((p) => p[1]), x0 = Math.min(...xs) - 30, x1 = Math.max(...xs) + 30; return freeBox(x0, floorAt(x0, Math.max(...ks)) - 80, x1, floorAt(x1, Math.min(...ks)) + 8); });
  ROUTES.forEach((r, i) => steer('route' + i, LAY.routes[i] ? 1 : 0));
  // floating candles: the first six spots that are clear
  if (CANDLE_POOL) { CANDLES_ON = []; CANDLE_POOL.forEach((c, i) => { if (CANDLES_ON.length < 6 && freeBox(c.x - 30 * c.s, c.y - 46 * c.s, c.x + 30 * c.s, c.y + 22 * c.s)) CANDLES_ON.push(i); }); CANDLE_POOL.forEach((c, i) => steer('candle' + i, CANDLES_ON.includes(i) ? 1 : 0)); }
  // the owl's bookcase perch
  steer('owl', perch());
  // the old archmage: the longest clear stretch of floor lane (between the holders that reach the floor)
  steer('elder', elderRun());
}
// the room makes way: how free is this area of icon holders (1 = free, 0 = taken)
function room(x, y, r) { let d = 1e9; for (const w of AVOID) d = Math.min(d, Math.hypot(Math.max(w.x0 - 20 - x, 0, x - w.x1 - 20), Math.max(w.top - 60 - y, 0, y - w.bot - 10))); return Math.max(0, Math.min(1, (d - r) / 40)); }
function clear(x0, y0, x1, y1) { return !AVOID.some((w) => w.icons.some(([x, y]) => x + 44 > x0 && x - 44 < x1 && y + 44 > y0 && y - 36 < y1)); }
function faded(a, fn) { if (a <= 0) return; g.save(); g.globalAlpha *= a; fn(); g.restore(); }
function orb(x, y, r, col, t, ph = 0) {
  glow(x, y, r * 3, col, .6 + Math.sin(t * 2 + ph) * .15);
  ell(x, y, r, r, mix(col, '#140c28', .55)); ell(x, y + r * .15, r * .8, r * .72, A(col, .75));
  for (let i = 0; i < 3; i++) ring(x, y, r * (.72 - i * .18), r * (.3 - i * .05), A('#ffffff', .65), 1.2, t * (1.4 - i * .3) + ph + i * 2, 0, 4);
  ring(x, y, r, r, A('#e8f8ff', .7), 1.5); ell(x - r * .38, y - r * .42, r * .24, r * .17, A('#ffffff', .95), -.6);
}
// brass claw stand with an orb hovering above it and a turning rune ring
function orbStand(x, y, col, t, ph) {
  ell(x, y + 2, 34, 7, A('#06030c', .5));
  for (const d of [-1, 1]) { line([[x + d * 6, y - 30], [x + d * 22, y - 16], [x + d * 24, y - 2]], '#c79a4b', 6); ell(x + d * 25, y - 1, 6, 3, '#e8c374'); }
  box(x - 6, y - 46, 12, 44, 5, '#8a6a34'); ell(x, y - 30, 10, 5, '#e8c374');
  poly([[x - 24, y - 58], [x - 14, y - 44], [x + 14, y - 44], [x + 24, y - 58], [x + 15, y - 52], [x - 15, y - 52]], '#e8c374');
  const hy = y - 86 + Math.sin(t * 1.5 + ph) * 5;
  for (let i = 0; i < 3; i++) { const u = (t * .9 + i / 3) % 1; ell(x + Math.sin(i * 3 + t) * 6, y - 52 - u * 14, 2 - u, 2 - u, A(col, 1 - u)); }
  ring(x, hy, 33, 9, A('#e8c374', .8), 2, .2, Math.PI, TAU);
  orb(x, hy, 21, col, t, ph);
  ring(x, hy, 33, 9, '#e8c374', 2, .2, 0, Math.PI);
  const a = t * 1.1 + ph; orb(x + Math.cos(a) * 33 * Math.cos(.2) - Math.sin(a) * 9 * Math.sin(.2), hy + Math.cos(a) * 33 * Math.sin(.2) + Math.sin(a) * 9 * Math.cos(.2), 5, '#ffc24a', t, 1);
}
function broomRider(t) {
  const st = moverState('broom'); if (!st.cur || st.a <= 0) return;
  const [by, amp] = st.cur, u = (t * .035 + .62) % 1, x = lerp(-120, 2040, u), y = by + Math.sin(u * 14) * amp, tilt = Math.cos(u * 14) * .12 * amp / 46, a = st.a;
  g.save(); g.globalAlpha = a;
  for (let i = 1; i < 7; i++) sparkle(x - 70 - i * 15, y + Math.sin(t * 6 + i) * 5 + i * tilt * 15, 3 - i * .35, '#ffe9a0', 1 - i / 7);
  Cast.witch(g, x, y, 1.2, 1, t, tilt);
  g.restore();
}
// a hungry grimoire snapping after a frightened little book
function bitingChase(t) {
  const st = moverState('chase'); if (!st.cur || st.a <= 0) return;
  const [cx, cy, amp] = st.cur, at = (q) => [cx + Math.sin(q * .4) * amp, cy + Math.sin(q * .9) * 40];
  // facing eases through 0 as each turns round (no flip-pop); the biter leans along its path
  const face = (q) => { const v = Math.max(-1, Math.min(1, Math.cos(q * .4) * 3)); return v * (1.5 - Math.abs(v) * .5); };
  const q = t - 1.5, [x0, y0] = at(t), [bx, by] = at(q), fb = face(q), fs = face(t);
  const tilt = Math.max(-.35, Math.min(.35, Math.atan2(Math.cos(q * .9) * 36, Math.abs(Math.cos(q * .4)) * .4 * amp + 30) * .6));
  const { open, clap, lunge } = chomp(t);
  const x = x0, y = y0 - clap * 5;                                   // the little book jumps at every snap
  faded(st.a, () => { Cast.scaredBook(g, x, y, 1.35, t, Math.sin(t * 3) * .12 - clap * fs * .2); for (let i = 0; i < 2; i++) flyingPage(x - fs * (26 + i * 16), y + 8 + i * 6 + Math.sin(t * 5 + i) * 4, t + i); });
  const hx = bx - fb * (28 - lunge * 12), hy = by + 2;
  faded(st.a, () => {
    Cast.biter(g, hx, hy, 1.05, fb, open, tilt, clap);
    if (clap > .02) for (let i = 0; i < 3; i++) { const k = 1 - clap, a = (i - 1) * .9 - .4; sparkle(hx + fb * (54 + Math.cos(a) * k * 26), hy + Math.sin(a) * k * 22 + k * k * 10, 1.6, '#ffe6c0', clap); }
  });
}
// one bite: a slow wind-up open, a fast snap that claps past shut, a little rebound, then a chewing rest
const smq = (k) => k * k * (3 - 2 * k);
function chomp(t) {
  const p = t * .7 + Math.sin(t * .37) * .12, u = p - Math.floor(p);
  let open;
  if (u < .52) open = .1 + .9 * smq(u / .52);
  else if (u < .6) { const k = (u - .52) / .08; open = 1 - 1.1 * k * k; }
  else if (u < .78) open = .1 - .2 * Math.cos((u - .6) / .18 * Math.PI / 2);
  else open = .1 + .035 * Math.sin((u - .78) / .22 * TAU * 2);
  const clap = u >= .6 ? Math.exp(-(u - .6) * 16) : 0;
  const lunge = (u < .45 ? 0 : u < .6 ? smq((u - .45) / .15) : 1 - smq((u - .6) / .4)) - (u < .5 ? Math.sin(Math.PI * u / .5) * .3 : 0);
  return { open, clap, lunge };
}
function flyingPage(x, y, t) { const f = Math.cos(t * 5); rect(x - 4 * f, y - 5, 8 * f, 10, A('#f6e8c8', .85)); }
function drawMagic(t) { bitingChase(t); broomRider(t); }
// the owl keeps watch from the top of a bookcase; picks a perch away from the desktop's icons
const PERCHES = [1377, 543, 1500, 420];
function perch() { for (const x of PERCHES) { const y = floorAt(x, 4); if (freeBox(x - 40, y - 70, x + 40, y + 20)) return [x, y]; } return null; }
const WD = '#4c2818', WM = '#80482a', WL = '#b8743e', WH = '#e8b070', BR = '#d8a848', BH = '#ffe0a0';
const SD = '#645c8c', SM = '#9c96bc', SL = '#cfcae4', AM = '#a86ce8', AH = '#e0b8ff', AD = '#5c3098';
const pads = (h, rim, fill = '#1d1228', r = 10) => { for (const [x, y] of h.icons) { box(x - 42, y - 36, 84, 80, r + 2, rim); box(x - 39, y - 33, 78, 74, r, fill); } };
const shadow = (h, w) => ell(h.x, h.ground + 3, w, 12, A('#06030c', .5));
const plank = (x, y, w, h_, c = WM) => { box(x, y, w, h_, 3, c); rect(x + 2, y + 1, w - 4, 2, A(BH, .55)); rect(x + 2, y + h_ - 3, w - 4, 2, A('#180804', .5)); };
const stud = (x, y, r = 3) => { ell(x, y, r, r, BR); ell(x - r * .3, y - r * .3, r * .4, r * .4, BH); };
function brazier(x, y, t) { box(x - 4, y, 8, 22, 2, '#8a6a34'); poly([[x - 15, y - 8], [x + 15, y - 8], [x + 8, y + 3], [x - 8, y + 3]], BR); fire(x, y - 7, 24, 26, t + x); }
function shard(x, y, w, h_, up = 1, tilt = 0) {
  const tip = [x + tilt, y - up * h_];
  poly([[x - w / 2, y], [x - w * .35 + tilt * .6, y - up * h_ * .72], tip, [x + w * .35 + tilt * .6, y - up * h_ * .72], [x + w / 2, y]], AM);
  poly([[x, y], [x + tilt * .7, y - up * h_ * .75], tip, [x + w * .35 + tilt * .6, y - up * h_ * .72], [x + w / 2, y]], AD);
  line([[x - w * .28, y], [x - w * .18 + tilt * .6, y - up * h_ * .68]], AH, 2);
}
function underRock(x0, x1, y, depth, t) { // hovering stone belly with amethyst roots and drifting pebbles
  const w = x1 - x0;
  poly([[x0, y], [x1, y], [x1 - w * .12, y + depth * .45], [x0 + w * .62, y + depth * .7], [x0 + w * .5, y + depth], [x0 + w * .34, y + depth * .6], [x0 + w * .1, y + depth * .42]], SD);
  poly([[x0, y], [x0 + w * .5, y], [x0 + w * .5, y + depth], [x0 + w * .34, y + depth * .6], [x0 + w * .1, y + depth * .42]], SM);
  shard(x0 + w * .3, y + depth * .45, 16, depth * .55, -1, -4); shard(x0 + w * .68, y + depth * .5, 12, depth * .45, -1, 4);
  glow(x0 + w / 2, y + depth * .8, depth, AM, .55 + .2 * Math.sin(t * 2));
  for (let i = 0; i < 3; i++) { const px = x0 + w * (.12 + i * .36), py = y + depth * .9 + Math.sin(t * 1.3 + i * 2) * 7; poly([[px - 6, py], [px, py - 5], [px + 7, py - 1], [px + 1, py + 6]], SM); }
}

// ---------- shared craft: open niches (no cards), filled end bays, thick tops ----------
function bookRow(x, y, w, tall, k) { for (let bx = x, i = 0; bx < x + w - 4; i++) { const bw = 5 + rnd(k, i) * 4, bh = tall * (.6 + rnd(i, k) * .4); rect(bx, y - bh, Math.min(bw, x + w - bx), bh, BOOKS[(k + i * 3) % BOOKS.length]); rect(bx, y - bh + 4, bw - 1, 2, '#e8c374'); rect(bx, y - bh, 1.4, bh, A('#ffffff', .22)); bx += bw + .6; } }
function jar(x, y, col, s = 1) { box(x - 7 * s, y - 17 * s, 14 * s, 17 * s, 4 * s, A('#d8f0ff', .3)); box(x - 5.5 * s, y - 11 * s, 11 * s, 10 * s, 3 * s, col); box(x - 5 * s, y - 21 * s, 10 * s, 5 * s, 2, '#c08860'); rect(x - 5 * s, y - 15 * s, 2 * s, 11 * s, A('#ffffff', .6)); }
// narrow side cabinet filled with books and jars; d = which side
function crown(x0, x1, y, wood, light) { // thick cornice with a visible top surface
  poly([[x0 + 6, y - 20], [x1 - 6, y - 20], [x1 + 8, y - 8], [x0 - 8, y - 8]], light);
  box(x0 - 12, y - 9, x1 - x0 + 24, 12, 3, wood); rect(x0 - 11, y - 9, x1 - x0 + 22, 2.5, BH);
  for (let x = x0 - 4; x < x1; x += 14) rect(x, y - 3, 7, 4, mix(wood, '#000000', .4));
}
function stoneWall(x0, y0, x1, y1, base) { rect(x0, y0, x1 - x0, y1 - y0, mix(base, '#000000', .35)); for (let r = 0, y = y0; y < y1; r++, y += 15) for (let x = x0 - (r % 2) * 15, c = 0; x < x1; c++) { const w = 24 + rnd(r, c) * 16, a = Math.max(x, x0), b = Math.min(x + w - 2, x1); if (b - a > 4) { box(a, y, b - a, Math.min(13, y1 - y), 4, mix(base, rnd(c, r) > .5 ? '#ffffff' : '#000000', rnd(r + 3, c) * .18)); rect(a + 3, y + 1, b - a - 6, 1.6, A('#ffffff', .28)); } x += w; } }
function leaf(x, y, a, s = 1) { ell(x, y, 8 * s, 3.5 * s, '#5c9c58', a); line([[x - Math.cos(a) * 7 * s, y - Math.sin(a) * 7 * s], [x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s]], '#a8d880', 1); }
function mossCap(x0, x1, y) { box(x0, y - 6, x1 - x0, 13, 7, '#5c8c4c'); for (let x = x0 + 5, i = 0; x < x1 - 4; x += 9, i++) { ell(x, y - 4 + (i % 3), 7, 5, i % 2 ? '#78a85c' : '#6c9c54'); if (i % 3 === 0) poly([[x - 4, y + 4], [x, y + 13 + (i % 4) * 3], [x + 4, y + 4]], '#5c8c4c'); } }
function island(x0, x1, y, depth, t) { // craggy rock mass with carved runes and crystal roots
  const w = x1 - x0, P = (u, v) => [x0 + w * u, y + depth * v];
  poly([P(0, 0), P(1, 0), P(.95, .3), P(.84, .34), P(.78, .66), P(.64, .6), P(.52, 1), P(.4, .7), P(.28, .8), P(.18, .44), P(.05, .34)], '#5c5078');
  poly([P(0, 0), P(.34, 0), P(.28, .8), P(.18, .44), P(.05, .34)], '#8c80a8'); poly([P(.34, 0), P(.62, 0), P(.52, 1), P(.4, .7), P(.28, .8)], '#74688f'); poly([P(.62, 0), P(.86, 0), P(.84, .34), P(.78, .66), P(.64, .6)], '#665a84');
  for (const [u, v] of [[.16, .18], [.46, .3], [.72, .22]]) { const [px, py] = P(u, v); glow(px, py, 14, '#ffc860', .6 + .3 * Math.sin(t * 2 + u * 9)); ring(px, py, 6, 6, '#ffd878', 1.6); line([[px, py - 6], [px, py + 6]], '#ffd878', 1.4); }
  shard(...P(.3, .72), 13, depth * .4, -1, -5); shard(...P(.66, .56), 10, depth * .38, -1, 4);
  for (let i = 0; i < 3; i++) { const px = x0 + w * (.1 + i * .38), py = y + depth * .92 + Math.sin(t * 1.3 + i * 2) * 6; poly([[px - 6, py], [px, py - 5], [px + 7, py - 1], [px + 1, py + 6]], '#8c80a8'); }
}
function chainLantern(x, y, len, t) { const s = Math.sin(t * 1.5 + x) * 3; for (let k = 0; k < len; k += 7) ring(x + s * k / len, y + k, 2.5, 4, '#c8a868', 1.4); const lx = x + s, ly = y + len; glow(lx, ly + 11, 30, '#ffb55a', .8); poly([[lx - 11, ly + 3], [lx, ly - 5], [lx + 11, ly + 3]], BR); box(lx - 8, ly + 3, 16, 18, 3, '#ffe0a0'); for (const d of [-8, 0, 6]) rect(lx + d, ly + 3, 2, 18, '#8a6a34'); box(lx - 10, ly + 20, 20, 4, 2, BR); }
function strawBroom(x0, x1, y, dir) { // handle from x0 to x1, bristles at the dir end
  const a = dir > 0 ? x0 : x1, b = dir > 0 ? x1 : x0;
  line([[a, y], [b, y]], '#5c3418', 11); line([[a, y - 2], [b, y - 2]], '#b8783c', 5); for (let x = x0 + 30; x < x1 - 20; x += 70) ell(x, y + 1, 5, 2.5, '#5c3418');
  poly([[b, y - 7], [b + dir * 26, y - 17], [b + dir * 58, y - 20], [b + dir * 50, y - 6], [b + dir * 62, y + 2], [b + dir * 52, y + 8], [b + dir * 58, y + 20], [b + dir * 24, y + 16], [b, y + 7]], '#d8a444');
  for (let k = -4; k <= 4; k++) line([[b + dir * 6, y + k], [b + dir * (46 + (k % 2) * 8), y + k * 4.4]], k % 2 ? '#a87428' : '#f0cc70', 1.4);
  box(b - 4, y - 9, 10, 18, 2, '#7c2c58'); rect(b - 2, y - 9, 2.5, 18, BH);
}
const FAM = {
  // ================= floor =================
  altar: { // rune-carved stone altar
    base(h) {
      shadow(h, (h.x1 - h.x0) * .85);
      const x0 = h.x0 - 30, x1 = h.x1 + 30;
      stoneWall(h.x0 - 8, h.top - 8, h.x1 + 8, h.bot, '#8c7c88'); bay(h, '#241824', '#a8949c', '#e0d0d4', null);
      crown(h.x0 - 4, h.x1 + 4, h.top - 8, '#8c7c88', '#c4b4bc');
      poly([[x0, h.bot], [x1, h.bot], [x1 + 8, h.bot + 14], [x0 - 8, h.bot + 14]], '#c4b4bc');
      stoneWall(x0 - 2, h.bot + 14, x1 + 2, h.ground - 20, '#74646c'); box(x0 - 16, h.ground - 22, x1 - x0 + 32, 12, 3, '#a8949c'); box(x0 - 24, h.ground - 12, x1 - x0 + 48, 12, 3, '#8c7c88');
    },
    life(h, t) {
      const y = (h.bot + 14 + h.ground - 20) / 2;
      for (let i = 0, n = h.cols + 3; i < n; i++) { const x = h.x0 - 16 + i * (h.x1 - h.x0 + 32) / (n - 1), a = .45 + .55 * Math.max(0, Math.sin(t * 2 - i * .8)); glow(x, y, 15, '#7ee6ff', a); ring(x, y, 6, 8, A('#d8fcff', a), 1.8, 0, i, i + 4.6); line([[x - 4, y + 5], [x + 3, y - 6]], A('#d8fcff', a), 1.8); }
      for (const x of [h.x0 - 28, h.x1 + 28]) { poly([[x - 16, h.bot - 20], [x + 16, h.bot - 20], [x + 8, h.bot - 6], [x - 8, h.bot - 6]], BR); rect(x - 5, h.bot - 6, 10, 8, '#8a6a34'); fire(x, h.bot - 20, 20, 30, t + x); }
      const cy = h.top - 52 + Math.sin(t * 1.5) * 4; glow(h.x, cy, 34, '#7ee6ff', .8); poly([[h.x - 10, cy], [h.x, cy - 18], [h.x + 10, cy], [h.x, cy + 14]], '#8ce8f8'); poly([[h.x, cy - 18], [h.x + 10, cy], [h.x, cy + 14]], '#48a8d0');
    },
  },
  hearth: { // enchanted fireplace with a bookcase for a chimney breast
    base(h) {
      shadow(h, (h.x1 - h.x0) * .82);
      const x0 = h.x0 - 40, x1 = h.x1 + 40;
      endCap(h, -1, WM, WH); endCap(h, 1, WM, WH);
      box(h.x0 - 6, h.top - 4, h.x1 - h.x0 + 12, h.bot - h.top + 6, 2, WM); bay(h, '#2a140e', WL, WH, WD);
      crown(x0 + 2, x1 - 2, h.top - 4, WM, WL);
      stoneWall(x0 - 6, h.bot + 12, x1 + 6, h.ground - 8, '#9c7466');
      poly([[x0 - 4, h.bot + 1], [x1 + 4, h.bot + 1], [x1 + 18, h.bot + 13], [x0 - 18, h.bot + 13]], '#d0a890'); box(x0 - 18, h.bot + 12, x1 - x0 + 36, 9, 3, '#8c6456');
      box(x0 - 16, h.ground - 9, x1 - x0 + 32, 10, 3, '#b08c7c');
      const m = Math.min((x1 - x0) * .6, 200), ay = h.bot + 26;
      const arch = (grow) => { g.beginPath(); g.moveTo(h.x - m / 2 - grow, h.ground - 8); g.lineTo(h.x - m / 2 - grow, ay + 30); g.quadraticCurveTo(h.x, ay - 22 - grow * 1.6, h.x + m / 2 + grow, ay + 30); g.lineTo(h.x + m / 2 + grow, h.ground - 8); g.closePath(); };
      arch(11); g.fillStyle = '#d0a890'; g.fill(); arch(0); g.fillStyle = '#1c080c'; g.fill();
    },
    life(h, t) {
      const x0 = h.x0 - 40, x1 = h.x1 + 40, y = h.top - 22;
      const fh = Math.min(44, h.ground - h.bot - 56);
      fire(h.x, h.ground - 13, 48, fh, t);
      for (const d of [-1, 1]) { line([[h.x - d * 36, h.ground - 11], [h.x + d * 26, h.ground - 18]], '#4c2410', 9); ell(h.x - d * 36, h.ground - 11, 4.5, 4.5, WH); }
      for (const [x, k] of [[x0 + 24, 0], [x0 + 62, 3]]) for (let i = 0; i < 3 - k / 3; i++) box(x - 20 + (i % 2) * 4, y - 9 - i * 9, 36 - i * 4, 9, 2, BOOKS[(i + k) % BOOKS.length]);
      for (const x of [x1 - 20, x1 - 8]) candle(x, y - 10, .95, 0, x);
      orb(x1 - 46, y - 17, 10, '#ff7ac8', t, 2); box(x1 - 54, y - 8, 16, 8, 2, BR);
      if (h.cols > 2) { const x = h.x, b = Math.sin(t * 1.6) * 1.2; ell(x, y - 10 - b, 22, 11 + b, '#2c2440'); ell(x - 17, y - 12, 10, 9, '#3c3256'); poly([[x - 25, y - 17], [x - 23, y - 28], [x - 17, y - 20]], '#3c3256'); poly([[x - 15, y - 20], [x - 9, y - 28], [x - 8, y - 15]], '#3c3256'); line([[x - 22, y - 12], [x - 18, y - 12]], BH, 1.4); line([[x + 19, y - 6], [x + 28, y - 1], [x + 34, y - 8 + Math.sin(t) * 3]], '#2c2440', 5); }
      for (const x of [x0 - 14, x1 + 14]) chainLantern(x, h.top - 8, 22, t);
    },
  },
  bench: { // potion-brewing workbench with a flask rack
    base(h) {
      shadow(h, (h.x1 - h.x0) * .66);
      const x0 = h.x0 - 14, x1 = h.x1 + 14;
      for (let i = 0, n = Math.max(1, Math.ceil(h.cols / 2)); i <= n; i++) { const x = lerp(x0 + 8, x1 - 8, i / n); box(x - 8, h.bot, 16, h.ground - h.bot, 3, WM); for (const [dy, w] of [[12, 26], [46, 20], [h.ground - h.bot - 12, 28]]) { box(x - w / 2, h.bot + dy, w, 10, 5, WL); rect(x - w / 2 + 3, h.bot + dy + 2, w - 6, 2, WH); } }
      box(x0, h.top - 2, x1 - x0, h.bot - h.top + 4, 4, WM); bay(h, '#2a140e', WL, WH, WD);
      poly([[x0, h.ground - 46], [x1, h.ground - 46], [x1 + 8, h.ground - 36], [x0 - 8, h.ground - 36]], WL); box(x0 - 8, h.ground - 37, x1 - x0 + 16, 8, 2, WD);
      for (const x of [h.x0 + 56, h.x1 - 4]) box(x - 4, h.top - 82, 8, 70, 2, WD);
      box(h.x0 + 50, h.top - 56, h.x1 - h.x0 - 48, 6, 2, WL);
    },
    life(h, t) {
      const x0 = h.x0 - 14, x1 = h.x1 + 14, y = h.top - 14;
      crown(x0 - 4, x1 + 4, h.top - 4, WM, WL);
      const rk = h.top - 56;
      spread(['tallbottle', 'cage', 'scroll', 'mushrooms', 'teapot', 'crystals'], h.x0 + 74, h.x1 - 20, rk, t, 58);
      for (const [u, c] of [[.3, '#6ca870'], [.74, '#c87898']]) if (h.cols > 3) { const x = lerp(h.x0 + 56, h.x1 - 4, u); line([[x, rk + 6], [x, rk + 14]], '#c8a868', 1.4); for (let k = -1; k < 2; k++) ell(x + k * 4, rk + 21 - Math.abs(k) * 2, 3, 9, c, k * -.25); }
      cauldron(h.x0 + 20, y, .74, BREW[Math.floor(t / 9) % 4], t, 1);
      spread(['bigflask', 'mortar', 'books', 'skull', 'scales', 'fern', 'globe'], h.x0 + 74, h.x1 - 12, y, t, 46);
      spread(['barrel', 'leaners', 'sack', 'bigflask', 'books'], h.x0 + 28, h.x1 - 24, h.ground - 46, t, 70);
    },
  },
  arcade: { // grand gothic archway bridge
    base(h) {
      shadow(h, (h.x1 - h.x0) * .66);
      const stone = '#a08c80', x0 = h.x0 - 20, x1 = h.x1 + 20;
      for (const x of [x0 - 4, x1 + 4]) { stoneWall(x - 20, h.top - 44, x + 20, h.ground - 12, stone); poly([[x - 28, h.top - 44], [x, h.top - 100], [x + 28, h.top - 44]], '#5c3c78'); poly([[x, h.top - 100], [x + 28, h.top - 44], [x + 2, h.top - 44]], A('#000000', .25)); box(x - 26, h.top - 48, 52, 8, 2, '#d0bcac'); box(x - 26, h.ground - 14, 52, 14, 3, '#d0bcac'); ell(x, h.top - 101, 4, 4, BH); }
      stoneWall(x0, h.top - 10, x1, h.bot + 26, stone);
      for (const [x, y] of h.icons) { const p = (gr) => { g.beginPath(); g.moveTo(x - 41 - gr, y + 44); g.lineTo(x - 41 - gr, y - 14); g.quadraticCurveTo(x - 34 - gr, y - 40, x, y - 48 - gr); g.quadraticCurveTo(x + 34 + gr, y - 40, x + 41 + gr, y - 14); g.lineTo(x + 41 + gr, y + 44); g.closePath(); }; p(4); g.fillStyle = '#d0bcac'; g.fill(); p(0); g.fillStyle = '#221620'; g.fill(); box(x - 46, y + 40, 92, 9, 2, '#d0bcac'); }
      const n = Math.max(1, Math.round(h.cols / 2)), span = (x1 - x0) / n, y0 = h.bot + 26;
      for (let i = 0; i < n; i++) { const a = x0 + i * span + 12, b = x0 + (i + 1) * span - 12, m = (a + b) / 2; g.fillStyle = stone; g.beginPath(); g.moveTo(a, y0); g.lineTo(b, y0); g.lineTo(b, h.ground - 30); g.quadraticCurveTo(b - 6, y0 + 22, m, y0 + 8); g.quadraticCurveTo(a + 6, y0 + 22, a, h.ground - 30); g.fill(); g.strokeStyle = '#d0bcac'; g.lineWidth = 6; g.beginPath(); g.moveTo(a, h.ground - 30); g.quadraticCurveTo(a + 6, y0 + 22, m, y0 + 8); g.quadraticCurveTo(b - 6, y0 + 22, b, h.ground - 30); g.stroke(); }
      for (let i = 0; i <= n; i++) { const x = x0 + i * span; stoneWall(x - 14, y0, x + 14, h.ground - 10, stone); box(x - 20, h.ground - 12, 40, 12, 3, '#d0bcac'); }
      box(x0 - 4, y0 - 6, x1 - x0 + 8, 9, 2, '#d0bcac');
    },
    life(h, t) {
      const x0 = h.x0 - 20, x1 = h.x1 + 20, y = h.top - 12;
      for (let x = x0 + 30; x < x1 - 24; x += 24) { box(x - 7, y - 17, 14, 17, 2, '#a08c80'); rect(x - 7, y - 17, 14, 3, '#d0bcac'); }
      box(x0 + 14, y - 2, x1 - x0 - 28, 7, 2, '#d0bcac');
      for (const x of [x0 - 4, x1 + 4]) { const f = Math.sin(t * 2.4 + x) * 3; box(x - 13, h.top - 30, 26, 4, 1, BR); poly([[x - 11, h.top - 26], [x + 11, h.top - 26], [x + 11 + f, h.top + 26], [x + f, h.top + 18], [x - 11 + f, h.top + 26]], '#6c3c90'); ell(x + f * .4, h.top - 6, 5, 5, BH); }
      const u = (Math.sin(t * .24) + 1) / 2, d = Math.cos(t * .24) > 0 ? 1 : -1, x = lerp(x0 + 60, x1 - 60, u);
      apprentice(x, y - 14, d, t, { pose: 'walk', carry: 'bottle', col: BREW[2], robe: '#a4485a' });
      for (let i = 0, n = Math.max(1, Math.round(h.cols / 2)); i < n; i++) { const ax = x0 + (i + .5) * (x1 - x0) / n, k = i % 4; if (k === 0) chainLantern(ax, h.bot + 36, 18, t); else if (k === 1) orb(ax + Math.sin(t) * 5, h.bot + 62 + Math.sin(t * 1.7) * 5, 10, '#7ee6ff', t, i); else if (k === 2) { line([[ax, h.bot + 36], [ax, h.bot + 48]], '#c8a868', 1.6); PROPS.cage(ax, h.bot + 80, t); } else { flyingBook(ax, h.bot + 62 + Math.sin(t * 1.5) * 6, 1.1, t, i, '#3f6e5c'); } }
    },
  },
  balcony: { // observatory balcony: domed window, great telescope, carved brackets
    base(h) {
      const w = h.x1 - h.x0, dx = h.x;
      g.fillStyle = WM; g.beginPath(); g.arc(dx, h.top - 20, 96, Math.PI, TAU); g.fill();
      g.fillStyle = '#18204c'; g.beginPath(); g.arc(dx, h.top - 20, 84, Math.PI, TAU); g.fill();
      for (let i = 0; i < 26; i++) rect(dx - 60 + rnd(i, 1) * 120, h.top - 24 - rnd(i, 2) * 56, 2, 2, '#fff4d0');
      for (let i = 1; i < 6; i++) { const a = Math.PI * (1 + i / 6); line([[dx, h.top - 20], [dx + Math.cos(a) * 88, h.top - 20 + Math.sin(a) * 88]], BR, 2.5); }
      ring(dx, h.top - 20, 52, 52, BR, 2.5, 0, Math.PI, TAU); ring(dx, h.top - 20, 96, 96, BR, 3, 0, Math.PI, TAU); stud(dx, h.top - 118, 7);
      const n = Math.max(2, Math.round(w / 130) + 1);
      for (let i = 0; i < n; i++) { const x = lerp(h.x0 + 4, h.x1 - 4, i / (n - 1)); g.fillStyle = WD; g.beginPath(); g.moveTo(x - 12, h.bot + 8); g.lineTo(x + 12, h.bot + 8); g.quadraticCurveTo(x + 16, h.bot + 46, x, h.bot + 66); g.quadraticCurveTo(x - 16, h.bot + 46, x - 12, h.bot + 8); g.fill(); ring(x, h.bot + 30, 8, 10, BR, 2.5, 0, 0, 5); stud(x, h.bot + 66, 5); }
      endCap(h, -1, WM, WH); endCap(h, 1, WM, WH);
      box(h.x0 - 6, h.top - 2, w + 12, h.bot - h.top + 4, 3, WM); bay(h, '#2a140e', WL, WH, WD);
      crown(h.x0 - 42, h.x1 + 42, h.bot + 12, WM, WL);
    },
    life(h, t) {
      const y = h.top - 20;
      crown(h.x0 - 42, h.x1 + 42, h.top - 2, WM, WL);
      for (let x = h.x0 - 38; x <= h.x1 + 38; x += 19) { box(x - 2.5, y - 20, 5, 20, 2, WL); ell(x, y - 10, 4.5, 5, WL); }
      box(h.x0 - 44, y - 25, h.x1 - h.x0 + 88, 6, 3, BR);
      const x = h.x + 30, a = -.6 + Math.sin(t * .25) * .18;
      line([[x - 16, y - 2], [x, y - 40], [x + 16, y - 2]], '#8a6a34', 5);
      g.save(); g.translate(x, y - 44); g.rotate(a); box(-36, -7, 40, 14, 4, BR); box(0, -10, 40, 20, 4, WL); box(36, -13, 18, 26, 3, BR); rect(52, -13, 5, 26, BH); for (const k of [-14, 6, 30]) rect(k, -11, 4, 22, '#8a6a34'); glow(58, 0, 22, '#aef2ff', .8); g.restore();
      apprentice(x - 62, y - 3, 1, t, { pose: 'idle', robe: '#4c4cb0' });
      orb(h.x0 - 18, y - 38, 14, '#ffc24a', t, 1); box(h.x0 - 24, y - 24, 12, 22, 3, BR);
      for (const x of [h.x0 - 56, h.x1 + 56]) chainLantern(x, h.top - 4, 20, t);
    },
  },
  // ================= floating =================
  slab: { // floating runestone island with a great crystal and hanging lanterns
    base(h, t) {
      glow(h.x, h.top - 20, (h.x1 - h.x0) * .5 + 40, AM, .45);
      shard(h.x, h.top + 4, 46, 90); shard(h.x - 30, h.top + 4, 24, 52, 1, -14); shard(h.x + 30, h.top + 4, 22, 46, 1, 14);
      island(h.x0 - 34, h.x1 + 34, h.bot + 8, 84, t);
      stoneWall(h.x0 - 10, h.top - 2, h.x1 + 10, h.bot + 2, '#8c80a8'); bay(h, '#1e1634', '#b4a8cc', '#e4dcf4', '#8c80a8');
    },
    life(h, t) {
      mossCap(h.x0 - 16, h.x1 + 16, h.top - 8); mossCap(h.x0 - 38, h.x1 + 38, h.bot + 10);
      for (const x of [h.x0 - 28, h.x1 + 28]) chainLantern(x, h.bot + 18, 22, t);
      for (let i = 0; i < 4; i++) { const a = t * .8 + i * TAU / 4; sparkle(h.x + Math.cos(a) * 44, h.top - 40 + Math.sin(a) * 12, 4, '#aef2ff', 1); }
    },
  },
  brooms: { // witch's broom rack: two straw brooms lashed with rope, planks between
    base(h) {
      const x0 = h.x0 - 24, x1 = h.x1 + 24;
      for (let c = 0; c <= h.cols; c++) { const x = h.x0 + c * CW; line([[x, h.top - 22], [x, h.bot + 18]], '#c8a878', 4); }
      box(h.x0 - 6, h.top - 2, h.x1 - h.x0 + 12, h.bot - h.top + 2, 3, WM); bay(h, '#2a1810', WL, WH, WD);
      strawBroom(x0, x1, h.top - 20, 1); strawBroom(x0, x1, h.bot + 18, -1);
      for (let c = 0; c <= h.cols; c++) for (const y of [h.top - 20, h.bot + 18]) { const x = h.x0 + c * CW; box(x - 6, y - 7, 12, 14, 3, '#c8a878'); line([[x - 6, y - 2], [x + 6, y - 2]], '#8c6c44', 1.4); line([[x - 6, y + 3], [x + 6, y + 3]], '#8c6c44', 1.4); }
    },
    life(h, t) {
      for (const x of [h.x0 + 4, h.x1 - 4]) chainLantern(x, h.bot + 26, 20, t);
      for (let i = 0; i < 10; i++) { const u = (t * .25 + i / 10) % 1, x = lerp(h.x1 + 70, h.x0 - 60, u), y = h.bot + 56 + Math.sin(u * 12) * 8; sparkle(x, y, 2 + (i % 3), i % 2 ? AH : BH, Math.sin(u * Math.PI)); }
    },
  },
  orrery: { // orrery sky bridge: planked deck, brass arch beneath, ringed worlds on posts
    base(h) {
      const x0 = h.x0 - 24, x1 = h.x1 + 24, y = h.bot + 14;
      g.strokeStyle = WD; g.lineWidth = 16; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(h.x, y + 84, x1, y); g.stroke(); g.strokeStyle = BR; g.lineWidth = 5; g.stroke();
      for (let i = 1; i < h.cols * 2; i++) { const u = i / (h.cols * 2), x = lerp(x0, x1, u); line([[x, y], [x, y + 168 * u * (1 - u)]], WM, 5); stud(x, y + 168 * u * (1 - u), 3.5); }
      box(h.x0 - 6, h.top - 2, h.x1 - h.x0 + 12, h.bot - h.top + 4, 3, WM); bay(h, '#2a1810', WL, WH, WD);
      crown(x0, x1, h.top - 2, WM, WL);
      poly([[x0, h.bot], [x1, h.bot], [x1 + 14, h.bot + 12], [x0 - 14, h.bot + 12]], WL); for (let x = x0 + 14; x < x1; x += 24) line([[x, h.bot + 1], [x + (x - h.x) * .03, h.bot + 12]], WD, 2); box(x0 - 14, h.bot + 11, x1 - x0 + 28, 8, 2, WD);
    },
    life(h, t) {
      for (const [x, col, p] of [[h.x0 - 44, '#ff8a6a', 0], [h.x1 + 44, '#5ac8e8', 3]]) {
        box(x - 6, h.y - 4, 12, h.bot - h.y + 20, 3, WM); box(x - 11, h.y - 6, 22, 8, 3, BR);
        const cy = h.y - 34; ring(x, cy, 28, 28, BR, 2.5); ring(x, cy, 30, 9, BR, 2.5, .35); ring(x, cy, 9, 28, A(BR, .8), 1.8, .35);
        orb(x, cy, 14, col, t, p); const a = t * .9 + p; ell(x + Math.cos(a) * 30, cy + Math.sin(a) * 10, 5, 5, BH); stud(x, cy - 31, 4);
      }
      for (let i = 0; i < h.cols; i++) { const x = h.x0 + (i + .5) * CW, u = (i + .5) / h.cols, y = h.bot + 18 + 160 * u * (1 - u), len = 16 + (i % 2) * 12, s = Math.sin(t * 1.3 + i) * 2; line([[x, y], [x + s, y + len]], '#c8a868', 1.4); glow(x + s, y + len + 6, 16, '#ffd878', .8); sparkle(x + s, y + len + 6, 7, '#ffe9a0', 1); }
    },
  },
  stack: { // floating book-stack tower: thick leather volumes, owl on top, a ribbon of magic
    base(h, t) {
      glow(h.x, h.bot + 24, (h.x1 - h.x0) * .8, AM, .8);
      for (let r = h.rows - 1; r >= 0; r--) {
        const y = h.y + r * RH, off = [7, -8, 4, -5, 9][r % 5], x0 = h.x0 - 26 + off, w = h.x1 - h.x0 + 52, col = ['#8c2c44', '#2f6c60', '#3c4c90', '#6c3488', '#9c5c30'][r % 5], dk = mix(col, '#000000', .4);
        box(x0 - 6, y + 36, w + 8, 12, 4, dk);
        rect(x0 + 6, y - 34, w - 10, 70, '#eadfc4'); for (let k = -30; k < 34; k += 5) rect(x0 + 8, y + k, w - 14, 1.1, '#bca880');
        box(x0 - 8, y - 38, 22, 80, 10, col); rect(x0 - 3, y - 34, 3, 72, A('#ffffff', .3)); for (const k of [-24, 22]) rect(x0 - 8, y + k, 22, 5, BR);
        box(x0 - 6, y - 46, w + 8, 14, 5, col); rect(x0 - 2, y - 44, w, 3, A('#ffffff', .35));
        for (const [cx, cy] of [[x0 + w - 12, y - 46], [x0 + w - 12, y + 36]]) { box(cx, cy, 14, 12, 3, BR); rect(cx + 2, cy + 2, 10, 2, BH); }
      }
      for (const [[x, y], i] of h.icons.map((p, i) => [p, i])) { const r = [6, 30, 3, 18][i % 4]; box(x - 41, y - 32, 82, 69, r, BR); box(x - 38, y - 29, 76, 63, Math.max(2, r - 3), '#1e1230'); for (const [dx, dy] of [[-39, -30], [39, 34]]) if (i % 2) stud(x + dx, y + dy, 3.5); }
    },
    life(h, t) {
      owl(h.x - 2, h.top - 14 + Math.sin(t * 1.2) * 1.5, 1.5, 0, 1);
      const half = (h.x1 - h.x0) / 2;
      for (let i = 0; i < 26; i++) { const u = i / 26, a = t * .6 + u * 11, x = h.x + Math.cos(a) * (half + 52), y = lerp(h.bot + 30, h.top - 10, u) + Math.sin(a) * 10; if (Math.abs(x - h.x) > half + 36) sparkle(x, y, 2 + u * 2, i % 3 ? AH : BH, .5 + .5 * Math.sin(t * 4 + i)); }
      flyingBook(h.x1 + 54, h.top + 6 + Math.sin(t * 1.4) * 8, 1.1, t, 1, '#c79a4b', .2);
    },
  },
  spire: { // crystal spire rising from a mossy rock
    base(h, t) {
      glow(h.x, (h.top + h.bot) / 2, 110, AM, .5);
      shard(h.x, h.top + 40, 76, 138);
      const w = (h.x1 - h.x0) / 2;
      for (let r = 0; r < h.rows; r++) { const y = h.y + r * RH; for (const d of [-1, 1]) { shard(h.x + d * (w + 2), y + 44, 30, 66 + ((r + (d > 0)) % 2) * 26, 1, d * 18); shard(h.x + d * (w + 8), y + 40, 16, 34, -1, d * 18); } }
      island(h.x0 - 30, h.x1 + 30, h.bot + 10, 64, t);
      poly([[h.x0 - 6, h.top + 8], [h.x, h.top - 12], [h.x1 + 6, h.top + 8], [h.x1 + 6, h.bot], [h.x0 - 6, h.bot]], AD);
      for (const [[x, y], i] of h.icons.map((p, i) => [p, i])) { if (i % 3 === 1) { ell(x, y + 3, 45, 40, '#a870e0'); ell(x, y + 3, 41, 36, '#1e1230'); box(x - 40, y + 40, 80, 8, 3, '#e0b8ff'); continue; } if (i % 3 === 2) { poly([[x, y - 46], [x + 46, y - 8], [x + 40, y + 40], [x - 44, y + 38], [x - 45, y - 14]], '#d8a8ff'); poly([[x, y - 40], [x + 41, y - 7], [x + 36, y + 36], [x - 40, y + 34], [x - 41, y - 12]], '#241640'); continue; } poly([[x - 38, y - 34], [x + 38, y - 34], [x + 45, y - 22], [x + 45, y + 30], [x + 36, y + 40], [x - 36, y + 40], [x - 45, y + 30], [x - 45, y - 22]], '#c890f8'); poly([[x - 36, y - 30], [x + 36, y - 30], [x + 41, y - 21], [x + 41, y + 29], [x + 34, y + 36], [x - 34, y + 36], [x - 41, y + 29], [x - 41, y - 21]], '#1e1230'); poly([[x - 48, y + 40], [x + 48, y + 40], [x + 40, y + 50], [x - 40, y + 50]], '#e0b8ff'); }
    },
    life(h, t) {
      mossCap(h.x0 - 34, h.x1 + 34, h.bot + 12);
      for (let i = 0; i < 3; i++) { const a = t * .9 + i * TAU / 3, x = h.x + Math.cos(a) * 62, y = h.top - 62 + Math.sin(a) * 15; shard(x, y + 8, 9, 18); sparkle(x, y - 11, 3, AH, .8); }
    },
  },
  rig: { // hanging lantern rig: wooden shelves on chains from a levitating crystal
    base(h) {
      const ty = h.top - 66, x0 = h.x0 - 14, x1 = h.x1 + 14;
      for (const x of [x0, x1]) { for (let i = 0; i < 12; i++) { const p = lerp2([h.x, ty], [x, h.top - 4], i / 12); ring(p[0], p[1], 3, 5, '#c8a868', 1.8, (x < h.x ? 1 : -1) * 1.1); } for (let y = h.top; y < h.bot + 10; y += 9) ring(x, y, 3, 5.5, '#c8a868', 1.8); }
      box(h.x0 - 6, h.top - 2, h.x1 - h.x0 + 12, h.bot - h.top + 2, 3, WM); bay(h, '#2a1810', WL, WH, WD);
      crown(h.x0 - 8, h.x1 + 8, h.top - 2, WM, WL);
      for (let r = 0; r < h.rows; r++) { const y = h.y + r * RH + 41; box(x0 - 10, y, x1 - x0 + 20, 11, 3, WL); rect(x0 - 8, y + 1, x1 - x0 + 16, 2.5, WH); for (const x of [x0, x1]) { box(x - 5, y - 2, 10, 15, 2, BR); stud(x, y + 5, 3); } }
    },
    life(h, t) {
      const ty = h.top - 66 + Math.sin(t * 1.2) * 2;
      glow(h.x, ty, 50, AM, .8); ring(h.x, ty, 30, 8, BR, 2.5); shard(h.x, ty + 6, 24, 36); shard(h.x, ty + 6, 24, 20, -1);
      for (const x of [h.x0 - 46, h.x1 + 46]) {
        const d = x < h.x ? 1 : -1, y = h.top + 10, by = h.bot - 56;
        line([[x + d * 30, y - 14], [x, y - 8]], BR, 3.5); chainLantern(x, y - 8, 14, t);
        line([[x, y + 40], [x, by]], '#c8a868', 1.6); glow(x, by + 24, 24, '#ffb55a', .6);
        g.fillStyle = A('#ffe0a0', .28); g.beginPath(); g.moveTo(x - 17, by + 48); g.lineTo(x - 17, by + 16); g.arc(x, by + 16, 17, Math.PI, TAU); g.lineTo(x + 17, by + 48); g.fill();
        candle(x, by + 36, .9, 0, x); for (let k = -17; k <= 17; k += 8.5) line([[x + k, by + 48], [x + k * .9, by + 16], [x, by - 2]], BR, 1.6); box(x - 20, by + 46, 40, 7, 2, BR);
      }
    },
  },
  grimoire: { // levitating grimoire: leather boards, curved pages, shelf ledges
    base(h) {
      const x0 = h.x0 - 40, x1 = h.x1 + 40, y0 = h.top - 14, y1 = h.bot + 14;
      glow(h.x, y1 + 20, (x1 - x0) * .45, AM, .8);
      box(x0 - 14, y0 - 2, x1 - x0 + 28, y1 - y0 + 22, 14, '#5c2438'); box(x0 - 10, y0 + 2, x1 - x0 + 20, y1 - y0 + 14, 11, '#7c3048');
      for (const [x, y] of [[x0 - 12, y0], [x1 - 6, y0], [x0 - 12, y1 + 2], [x1 - 6, y1 + 2]]) { box(x, y, 18, 18, 4, BR); stud(x + 9, y + 9, 4); }
      for (let k = 3; k >= 0; k--) for (const d of [-1, 1]) { const e = (d < 0 ? x0 : x1) + d * k * 2; g.fillStyle = k % 2 ? '#d8c49c' : k ? '#ecdcb8' : '#f8ecd0'; g.beginPath(); g.moveTo(h.x, y0 + 12 + k * 2); g.quadraticCurveTo(lerp(h.x, e, .5), y0 - 20 + k * 3, e, y0 + 4 + k * 2); g.lineTo(e, y1 - 4 + k * 3); g.quadraticCurveTo(lerp(h.x, e, .5), y1 - 20 + k * 3, h.x, y1 + 6 + k * 2); g.fill(); }
      for (let y = y0 + 20; y < y1 - 18; y += 11) { rect(x0 + 10, y, 14 + rnd(y, 1) * 8, 2, A('#7c5c3c', .6)); rect(x1 - 32, y, 16 + rnd(y, 2) * 8, 2, A('#7c5c3c', .6)); }
      const mid = h.x, wash = (a, b, k) => { if (b - a < 20) return; g.fillStyle = '#2a1830'; g.beginPath(); g.moveTo(a, h.top + 14); g.bezierCurveTo(a + (b - a) * .3, h.top - 8 + k * 6, a + (b - a) * .7, h.top + 8 - k * 5, b, h.top + 4 + k * 4); g.bezierCurveTo(b + 7, h.y + 10, b - 5, h.bot - 30, b + 2, h.bot - 6); g.bezierCurveTo(a + (b - a) * .65, h.bot + 10 - k * 6, a + (b - a) * .3, h.bot - 6 + k * 6, a, h.bot + 2); g.bezierCurveTo(a - 7, h.bot - 40, a + 5, h.y, a, h.top + 14); g.fill(); };
      if (h.cols % 2) wash(h.x0 - 4, h.x1 + 4, 0); else { wash(h.x0 - 4, mid - 1, 0); wash(mid + 1, h.x1 + 4, 1); }
      for (const [[x, y], i] of h.icons.map((p, i) => [p, i])) { const w = [70, 52, 62, 76][(i * 3 + 1) % 4]; line([[x - w / 2, y + 42 + (i % 3)], [x + w / 2, y + 40 + ((i + 1) % 3)]], '#c8a050', 2.2); sparkle(x + (i % 2 ? w / 2 + 5 : -w / 2 - 5), y + 41, 3, '#ffd878', .9); }
      poly([[h.x - 8, y1 + 14], [h.x + 8, y1 + 14], [h.x + 11, y1 + 56], [h.x, y1 + 44], [h.x - 11, y1 + 56]], '#d84878');
    },
    life(h, t) {
      const qx = h.x1 + 24 + Math.sin(t * 5) * 5, qy = h.top + 2;
      line([[qx, qy], [qx + 20, qy - 44]], '#ffffff', 3); poly([[qx + 8, qy - 18], [qx + 38, qy - 74], [qx + 22, qy - 16]], AM); poly([[qx + 12, qy - 24], [qx + 38, qy - 74], [qx + 19, qy - 38]], AH); glow(qx, qy, 14, AH, .9);
      const ry = h.top - 54; ring(h.x, ry, 22, 22, BR, 2.5); ring(h.x, ry, 15, 15, A(BH, .8), 1.5); glow(h.x, ry, 34, '#ffd878', .5 + .3 * Math.sin(t * 2)); for (let i = 0; i < 3; i++) { const a = t * .5 + i * TAU / 3; line([[h.x, ry], [h.x + Math.cos(a) * 15, ry + Math.sin(a) * 15]], BH, 1.8); }
      for (let i = 0; i < 8; i++) { const a = t * .5 + i * TAU / 8; sparkle(h.x + Math.cos(a) * ((h.x1 - h.x0) / 2 + 20), h.top - 40 + Math.sin(a) * 10, 3.5, AH, .8); }
    },
  },
};
const PROPS = {
  skull(x, y) { ell(x, y - 13, 11, 10, '#e8e0cc'); box(x - 7, y - 8, 14, 8, 2, '#d8d0bc'); for (const d of [-4.5, 4.5]) ell(x + d, y - 13, 3, 3.4, '#2a1c20'); for (let i = -4; i <= 4; i += 4) rect(x + i, y - 5, 1.4, 5, '#6c5c54'); candle(x, y - 28, .6, 0, 1); },
  mortar(x, y) { poly([[x - 12, y - 15], [x + 12, y - 15], [x + 8, y], [x - 8, y]], '#8c8c9c'); rect(x - 13, y - 17, 26, 4, '#b8b8c8'); line([[x + 2, y - 14], [x + 13, y - 29]], '#c8a070', 5); ell(x + 14, y - 30, 4, 4, '#e0bc8c'); },
  scales(x, y) { rect(x - 1.5, y - 30, 3, 30, BR); box(x - 8, y - 4, 16, 4, 2, BR); line([[x - 15, y - 27], [x + 15, y - 31]], BR, 2.5); for (const [d, k] of [[-15, -27], [15, -31]]) { line([[x + d - 7, y + k + 13], [x + d, y + k], [x + d + 7, y + k + 13]], BH, 1); poly([[x + d - 8, y + k + 13], [x + d + 8, y + k + 13], [x + d + 4, y + k + 17], [x + d - 4, y + k + 17]], BR); } ell(x - 15, y - 15, 3.5, 3.5, '#9cffb4'); },
  globe(x, y) { box(x - 8, y - 5, 16, 5, 2, WL); rect(x - 1.5, y - 9, 3, 5, BR); ell(x, y - 21, 12, 12, '#3c7ca8'); ell(x - 3, y - 24, 6, 4, '#8cb068', .5); ell(x + 4, y - 17, 4, 5, '#8cb068', -.4); ring(x, y - 21, 14, 14, BR, 1.8, .4, -.6, 2.6); },
  fern(x, y) { poly([[x - 9, y - 12], [x + 9, y - 12], [x + 6, y], [x - 6, y]], '#b8603c'); rect(x - 10, y - 14, 20, 4, '#d8805c'); for (const [a, l] of [[-2.6, 17], [-2.1, 22], [-1.5, 19], [-1, 23], [-.5, 15]]) { const ex = x + Math.cos(a) * l, ey = y - 13 + Math.sin(a) * l; line([[x, y - 13], [ex, ey]], '#4c8c50', 1.8); leaf(ex, ey, a, .8); } },
  books(x, y, k = 0) { k = Math.abs(Math.floor(k)); for (let i = 0; i < 3; i++) { box(x - 14 + i * 2 + (i % 2) * 3, y - 8 - i * 8, 28 - i * 5, 8, 2, BOOKS[(k + i * 4) % BOOKS.length]); rect(x - 10 + i * 3, y - 5 - i * 8, 18 - i * 4, 1.6, BH); } },
  leaners(x, y, k = 1) { k = Math.abs(Math.floor(k)); bookRow(x - 14, y, 19, 29, k); poly([[x + 6, y], [x + 14, y - 24], [x + 20, y - 22], [x + 12, y]], BOOKS[(k + 5) % BOOKS.length]); },
  scroll(x, y) { box(x - 15, y - 9, 30, 9, 4, '#ecdcb8'); box(x - 10, y - 17, 26, 8, 4, '#d8c49c'); for (const d of [-15, 15]) ell(x + d, y - 4.5, 2.5, 4.5, '#b89868'); rect(x - 2, y - 9, 4, 9, '#a4344c'); },
  bigflask(x, y) { glow(x, y - 13, 24, '#9cffb4', .55); ell(x, y - 12, 12, 12, A('#d8f0ff', .35)); ell(x, y - 10, 10, 9, '#5cd89c'); box(x - 3.5, y - 32, 7, 11, 2, A('#d8f0ff', .6)); box(x - 5, y - 35, 10, 5, 2, WL); ell(x - 5, y - 16, 2.5, 4, '#ffffff'); },
  tallbottle(x, y) { box(x - 6, y - 24, 12, 24, 4, '#7c4cb0'); box(x - 3, y - 33, 6, 11, 2, '#9c6cd0'); box(x - 4, y - 36, 8, 5, 2, '#c8a070'); box(x - 5, y - 17, 10, 9, 1, '#ecdcb8'); rect(x - 4, y - 21, 2, 18, A('#ffffff', .4)); },
  teapot(x, y) { ell(x, y - 10, 12, 10, '#5c8cb8'); line([[x + 10, y - 11], [x + 18, y - 19]], '#5c8cb8', 4); ring(x - 12, y - 11, 5, 6, '#5c8cb8', 3); ell(x, y - 20, 7, 3, '#8cb4d8'); ell(x, y - 24, 2.5, 2.5, BR); },
  mushrooms(x, y) { for (const [d, h_, r] of [[-8, 16, 8], [4, 24, 10], [13, 10, 5]]) { box(x + d - 2.5, y - h_, 5, h_, 2, '#ecdcc8'); glow(x + d, y - h_, r * 2.2, '#c878ff', .6); g.fillStyle = '#b05cd8'; g.beginPath(); g.ellipse(x + d, y - h_, r, r * .75, 0, Math.PI, TAU); g.fill(); ell(x + d - r * .3, y - h_ - r * .35, 1.6, 1.6, '#ffffff'); } },
  crystals(x, y) { glow(x, y - 12, 26, '#7ee6ff', .5); for (const [d, w, h_, tl] of [[-9, 10, 18, -4], [0, 13, 29, 1], [10, 9, 15, 5]]) { poly([[x + d - w / 2, y], [x + d + tl, y - h_], [x + d + w / 2, y]], '#7cd8f0'); poly([[x + d, y], [x + d + tl, y - h_], [x + d + w / 2, y]], '#3c90c0'); } },
  cage(x, y, t) { g.fillStyle = A('#ffe0a0', .2); g.beginPath(); g.moveTo(x - 11, y); g.lineTo(x - 11, y - 20); g.arc(x, y - 20, 11, Math.PI, TAU); g.lineTo(x + 11, y); g.fill(); const fx = x + Math.sin(t * 2) * 4, fy = y - 15 + Math.cos(t * 3) * 4; glow(fx, fy, 13, '#fff08c', .95); ell(fx, fy, 2.5, 2.5, '#ffffff'); for (let k = -11; k <= 11; k += 5.5) line([[x + k, y], [x + k * .9, y - 20], [x, y - 32]], BR, 1.2); box(x - 13, y - 3, 26, 4, 1, BR); },
  sack(x, y) { box(x - 13, y - 23, 26, 23, 10, '#b89868'); poly([[x - 7, y - 21], [x - 10, y - 31], [x, y - 27], [x + 9, y - 31], [x + 7, y - 21]], '#c8a878'); rect(x - 8, y - 23, 16, 3, '#7c5c34'); },
  barrel(x, y) { box(x - 13, y - 29, 26, 29, 8, '#8a5230'); for (const dy of [-23, -8]) rect(x - 14, y + dy, 28, 3.5, BR); ell(x, y - 29, 11, 3.5, '#b8743e'); rect(x - 4, y - 27, 1.5, 27, WD); rect(x + 5, y - 27, 1.5, 27, WD); },
};
// every prop appears at most once per holder; wide shelves simply keep some empty wood
function spread(names, x0, x1, y, t, gap = 44) {
  const n = Math.min(names.length, Math.floor((x1 - x0) / gap) + 1);
  if (n < 1) return;
  const free = (x1 - x0) - (n - 1) * gap;
  let x = x0 + free * .3;
  for (let i = 0; i < n; i++) { PROPS[names[i]](x + (rnd(i, n) - .5) * 9, y, t); x += gap + (i % 3 === 1 ? free * .4 / Math.max(1, Math.floor(n / 3)) : 0); }
}

// ---------- organic shelving: one recess, crooked boards, odd dividers; icons keep their grid cells ----------
function bay(h, back, ledge, lip, post) {
  const x0 = h.x0 - 2, x1 = h.x1 + 2;
  g.fillStyle = back; g.beginPath(); g.moveTo(x0, h.bot); g.lineTo(x0, h.top + 12);
  for (let c = 0; c < h.cols; c++) { const a = h.x0 + c * CW, lift = [2, 10, -1, 7, 4][(c + h.cols) % 5]; g.quadraticCurveTo(a + CW / 2, h.top - lift, a + CW, h.top + 8 + (c % 2) * 4); }
  g.lineTo(x1, h.bot); g.fill();
  rect(x0, h.top + 8, x1 - x0, 6, A('#000000', .25));
  for (let r = 0; r < h.rows; r++) {
    const y = h.y + r * RH;
    // dividers only here and there, each one different
    for (let c = 1; c < h.cols; c++) {
      const x = h.x0 + c * CW, k = Math.floor(rnd(r * 7 + c, h.cols) * 5);
      if (k === 0 && post) { box(x - 3.5, y - 34, 7, 76, 3, post); rect(x - 2.5, y - 32, 1.8, 72, A('#ffe0a0', .4)); }
      else if (k === 1 && post) { g.strokeStyle = post; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 3, y + 40); g.bezierCurveTo(x + 7, y + 14, x - 7, y - 2, x + 2, y - 28); g.stroke(); ell(x + 2, y - 29, 4, 4, BR); }
      else if (k === 2) { line([[x, y - 36], [x, y - 20]], '#c8a868', 1.4); ell(x, y - 15, 4, 6, '#ffd878'); glow(x, y - 15, 13, '#ffb55a', .6); }
    }
    // boards: broken into runs of one or two cells, each sitting a little differently
    let c = 0, i = 0;
    while (c < h.cols) {
      const len = Math.min(h.cols - c, 1 + Math.floor(rnd(r + 2, c + h.cols) * 2.4)), a = h.x0 + c * CW - (i % 2 ? 1 : 7), b = h.x0 + (c + len) * CW + (i % 2 ? 6 : 1), dy = [0, 3, 1, 4][(r + i) % 4];
      box(a, y + 38 + dy, b - a, 8, 3, ledge); rect(a + 2, y + 38 + dy, b - a - 4, 2.2, lip); rect(a + 3, y + 45 + dy, b - a - 6, 2, A('#000000', .4));
      if ((r + i) % 3 === 0) { const bx = a + 8; poly([[bx, y + 46 + dy], [bx + 11, y + 46 + dy], [bx, y + 57 + dy]], ledge); }
      c += len; i++;
    }
  }
  // bits that spill over the frame so the outline is not a rectangle
  for (let r = 0; r < h.rows; r++) {
    const y = h.y + r * RH + 46;
    if (r % 2 === 0) { line([[x0 - 2, y - 8], [x0 - 9, y + 10], [x0 - 5, y + 28]], '#4c7c48', 2.5); for (let k = 0; k < 4; k++) leaf(x0 - 7 - (k % 2) * 4, y - 2 + k * 9, k % 2 ? 2.4 : .6, .8); }
    else { for (let k = 0; k < 3; k++) box(x1 - 2 + k * 3, y - 4 + k * 2, 4, 16 - k * 4, 2, '#f1dfb8'); }
  }
}
// side cabinet with a different thing on every shelf
function endCap(h, d, wood, light) {
  const x = d < 0 ? h.x0 - 40 : h.x1 + 4, top = h.top - 2, H_ = h.bot - h.top + 4;
  g.fillStyle = wood; g.beginPath(); g.moveTo(x, top + H_); g.lineTo(x, top + (d < 0 ? 16 : -6)); g.quadraticCurveTo(x + 18, top - 16, x + 36, top + (d < 0 ? -6 : 16)); g.lineTo(x + 36, top + H_); g.fill();
  rect(x + 3, top + 14, 30, H_ - 18, '#190c14');
  const names = d < 0 ? ['leaners', 'tallbottle', 'mushrooms', 'scroll', 'books', 'mortar', 'fern'] : ['crystals', 'books', 'cage', 'bigflask', 'leaners', 'skull', 'teapot'];
  let y = h.bot - 2, i = 0;
  while (y - 36 > top + 8) { PROPS[names[i % names.length]](x + 18, y, h.off * 3 + i, i + 2); rect(x + 2, y, 32, 4, light); y -= i % 2 ? 52 : 40; i++; }
}

// ---------- 20 pieces: each draws itself standing on x,y ----------
const claw = (x, y, d) => { line([[x, y - 14], [x + d * 8, y - 6], [x + d * 6, y - 2]], BR, 5); for (const k of [-3, 2, 7]) ell(x + d * k, y - 1, 2.4, 2, BH); };
const floorShadow = (x, y, w) => ell(x, y + 2, w, 8, A('#06030c', .45));
const ITEMS = [
  // ----- furniture -----
  ['Memory basin', 'Furniture', (x, y, t) => {
    floorShadow(x, y, 44); box(x - 22, y - 10, 44, 10, 3, '#8c84a8'); poly([[x - 14, y - 10], [x - 8, y - 54], [x + 8, y - 54], [x + 14, y - 10]], '#a8a0c0'); ring(x, y - 32, 12, 4, BR, 2);
    poly([[x - 46, y - 74], [x + 46, y - 74], [x + 24, y - 52], [x - 24, y - 52]], '#9c94b8'); ell(x, y - 74, 46, 12, '#d0cae4'); ell(x, y - 74, 38, 8.5, '#5c7cb8'); glow(x, y - 80, 56, '#b8e0ff', .6);
    for (let i = 0; i < 3; i++) ring(x, y - 74, 30 - i * 9, 6.5 - i * 1.8, A('#e8f8ff', .85), 1.5, 0, t * (1.5 + i * .4) + i * 2, t * (1.5 + i * .4) + i * 2 + 3.6);
    for (let i = 0; i < 12; i++) { const u = (t * .22 + i / 12) % 1; ell(x + Math.sin(u * 9 + i) * 15 * u, y - 76 - u * 56, 3 - u * 2, 3 - u * 2, A('#e0f0ff', 1 - u)); }
    const a = .45 + .3 * Math.sin(t); ell(x + Math.sin(t * .7) * 6, y - 112, 8, 10, A('#d8ecff', a)); for (const d of [-3, 3]) ell(x + Math.sin(t * .7) * 6 + d, y - 114, 1.3, 1.8, A('#2c3c6c', a));
  }],
  ['Talking mirror', 'Furniture', (x, y, t) => {
    floorShadow(x, y, 40); for (const d of [-1, 1]) { line([[x + d * 22, y - 22], [x + d * 34, y - 2]], BR, 6); line([[x + d * 36, y - 100], [x + d * 36, y - 4]], WM, 5); stud(x + d * 36, y - 102, 5); }
    ell(x, y - 82, 36, 60, BR); ell(x, y - 82, 29, 52, '#2c3468'); ell(x - 8, y - 100, 9, 22, A('#c8e0ff', .22), .4);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; ell(x + Math.cos(a) * 32.5, y - 82 + Math.sin(a) * 56, 3.4, 3.4, BH); }
    poly([[x - 12, y - 140], [x, y - 160], [x + 12, y - 140]], BR); ell(x, y - 144, 4, 4, '#d84878');
    const f = Math.max(0, Math.sin(t * .6)) * .85 + .15; glow(x, y - 86, 30, '#9cffe0', f * .7);
    for (const d of [-9, 9]) ell(x + d, y - 94, 4, 2 + Math.abs(Math.sin(t * .9)), A('#c8fff0', f)); ell(x, y - 70, 8, 2 + Math.abs(Math.sin(t * 7)) * 4, A('#c8fff0', f)); line([[x, y - 88], [x - 3, y - 80], [x + 2, y - 79]], A('#c8fff0', f * .7), 1.5);
  }],
  ['Self-serving tea table', 'Furniture', (x, y, t) => {
    floorShadow(x, y, 46); for (const d of [-1, 1]) { line([[x, y - 30], [x + d * 24, y - 12]], WM, 5); claw(x + d * 24, y, d); } box(x - 4, y - 50, 8, 34, 3, WM);
    ell(x, y - 52, 46, 10, WL); ell(x, y - 55, 46, 9, '#e8dcc8'); for (let k = -36; k <= 36; k += 12) ell(x + k, y - 47, 5, 5, '#e8dcc8');
    const tip = .45 + Math.sin(t * 1.4) * .12, px = x - 14, py = y - 100 + Math.sin(t * 1.1) * 3;
    g.save(); g.translate(px, py); g.rotate(tip); PROPS.teapot(0, 12); g.restore();
    line([[px + 20, py + 4], [x + 15, py + 18], [x + 17, y - 68]], '#c88c54', 2.2);
    for (const [d, dy] of [[17, 0], [-26, Math.sin(t * 2) * 3 - 6]]) { const cy = y - 58 + dy; poly([[x + d - 9, cy - 11], [x + d + 9, cy - 11], [x + d + 5, cy], [x + d - 5, cy]], '#f4ecdc'); ring(x + d + 10, cy - 7, 3, 3.5, '#f4ecdc', 2); rect(x + d - 8, cy - 8, 16, 2, '#5c8cb8'); rise(x + d, cy - 13, 3, 18, 4, t, '#e8e8f8', 1, 2.5); }
  }],
  ['Restless armchair', 'Furniture', (x, y, t) => {
    const step = Math.sin(t * 2.2), bob = Math.abs(step) * 3; floorShadow(x, y, 48);
    claw(x - 26, y - Math.max(0, step) * 7, -1); claw(x + 26, y - Math.max(0, -step) * 7, 1);
    g.save(); g.translate(x, y - bob); g.rotate(step * .03);
    box(-30, -108, 60, 76, 24, '#7c2c4c'); box(-24, -102, 48, 62, 20, '#a4405c'); for (const [a, b] of [[-10, -84], [10, -84], [0, -68]]) ell(a, b, 2.6, 2.6, BH);
    box(-36, -40, 72, 24, 8, '#8c3454'); box(-34, -46, 68, 14, 7, '#b85470');
    for (const d of [-1, 1]) { box(d * 38 - 10, -62, 20, 42, 9, '#7c2c4c'); ell(d * 38, -61, 12, 9, '#a4405c'); ell(d * 38, -61, 5, 4, WL); }
    box(-34, -20, 68, 8, 3, WD); box(-20, -54, 26, 12, 5, '#ecdcb8'); g.restore();
  }],
  ['Vanishing wardrobe', 'Furniture', (x, y, t) => {
    const o = Math.max(0, Math.sin(t * .8)); floorShadow(x, y, 46);
    box(x - 36, y - 134, 72, 126, 5, WD); g.fillStyle = WM; g.beginPath(); g.moveTo(x - 42, y - 132); g.quadraticCurveTo(x - 22, y - 138, x, y - 160); g.quadraticCurveTo(x + 22, y - 138, x + 42, y - 132); g.fill(); stud(x, y - 142, 6);
    rect(x - 30, y - 128, 60, 112, '#0c0620'); glow(x, y - 72, 60, '#a878ff', o);
    for (let i = 0; i < 7; i++) sparkle(x + Math.sin(i * 2.4 + t * 2) * 20 * o, y - 30 - i * 13, 3.5, '#d8c0ff', o);
    for (const d of [-1, 1]) { const w = 30 * (1 - o * .6), a = x + d * 31; poly([[a, y - 128], [a - d * w, y - 128 + o * 9], [a - d * w, y - 16 - o * 9], [a, y - 16]], WL); poly([[a - d * 4, y - 118], [a - d * (w - 4), y - 118 + o * 8], [a - d * (w - 4), y - 82], [a - d * 4, y - 82]], WM); ell(a - d * (w - 4), y - 66, 2.8, 2.8, BH); }
    for (const d of [-30, 30]) claw(x + d, y, d < 0 ? -1 : 1);
    if (o > .7) { ell(x + 6, y - 26, 4, 8, '#d84868', .5); ell(x + 11, y - 20, 5, 4, '#d84868'); }
  }],
  ['Drawer cabinet of oddments', 'Furniture', (x, y, t) => {
    floorShadow(x, y, 50); box(x - 44, y - 118, 88, 110, 8, WM); crown(x - 40, x + 40, y - 116, WM, WL); for (const d of [-34, 34]) claw(x + d, y, d < 0 ? -1 : 1);
    const D = [[-39, -110, 34, 26], [-2, -110, 41, 16], [-2, -91, 19, 34], [20, -91, 19, 34], [-39, -81, 34, 15], [-39, -63, 22, 28], [-14, -54, 53, 19], [-14, -32, 25, 20], [14, -32, 25, 20], [-39, -32, 22, 20]];
    D.forEach(([a, b, w, h_], i) => { const open = Math.max(0, Math.sin(t * 1.3 + i * 2.2) - .82) * 60; box(x + a, y + b, w, h_, 3, '#2c160c'); box(x + a + 1, y + b + 1 + open * .5, w - 2, h_ - 2, 3, i % 3 === 1 ? '#a8663a' : WL); ell(x + a + w / 2, y + b + h_ / 2 + open * .5, 2.6, 2.6, BH); if (open > 3) { glow(x + a + w / 2, y + b, 18, '#9cffb4', .9); sparkle(x + a + w / 2, y + b - open, 4, '#d8ffe0', 1); } });
  }],
  ['Owl post stand', 'Furniture', (x, y, t) => {
    floorShadow(x, y, 40); for (const d of [-1, 1]) line([[x, y - 18], [x + d * 22, y - 2]], WM, 6); box(x - 4, y - 124, 8, 108, 3, WM); stud(x, y - 128, 6);
    line([[x - 36, y - 90], [x + 34, y - 90]], WL, 6); line([[x - 4, y - 56], [x + 38, y - 62]], WL, 5);
    for (const [ox, oy, d, c] of [[-24, -104, 1, '#8c6c58'], [22, -104, -1, '#d8d0c0']]) { const b = Math.sin(t * 1.3 + ox) * 1; ell(x + ox, y + oy + b, 11, 14, c); ell(x + ox + d * 2, y + oy + 4 + b, 7, 8, A('#ffffff', .4)); for (const e of [-4, 4]) { ell(x + ox + e + d, y + oy - 4 + b, 4, 4, '#ffd860'); ell(x + ox + e + d * 2, y + oy - 4 + b, 1.8, Math.sin(t * .8 + ox) > .94 ? .5 : 2.2, '#24140c'); } poly([[x + ox + d - 2, y + oy + b], [x + ox + d + 2, y + oy + b], [x + ox + d, y + oy + 5 + b]], '#e0a040'); for (const e of [-8, 8]) poly([[x + ox + e * .4, y + oy - 11 + b], [x + ox + e, y + oy - 20 + b], [x + ox + e, y + oy - 8 + b]], c); }
    box(x + 14, y - 60, 28, 20, 4, '#a4344c'); poly([[x + 14, y - 60], [x + 28, y - 49], [x + 42, y - 60]], '#c4546c'); const u = (t * .25) % 1; g.save(); g.translate(x - 20 - u * 20, y - 66 + u * 58); g.rotate(Math.sin(u * 14) * .7); box(-9, -6, 18, 12, 1, '#f4ecd0'); ell(0, 0, 2.5, 2.5, '#a4344c'); g.restore();
  }],
  ['Living chess table', 'Furniture', (x, y, t) => {
    floorShadow(x, y, 48); for (const d of [-30, 30]) { box(x + d - 4, y - 48, 8, 46, 3, WM); claw(x + d, y, d < 0 ? -1 : 1); }
    poly([[x - 36, y - 66], [x + 36, y - 66], [x + 50, y - 48], [x - 50, y - 48]], WL); box(x - 50, y - 49, 100, 9, 2, WD);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) if ((r + c) % 2) { const a = r / 3, b = (r + 1) / 3, w0 = 32 + a * 13, w1 = 32 + b * 13; poly([[x - w0 + c * w0 / 3, y - 66 + a * 18], [x - w0 + (c + 1) * w0 / 3, y - 66 + a * 18], [x - w1 + (c + 1) * w1 / 3, y - 66 + b * 18], [x - w1 + c * w1 / 3, y - 66 + b * 18]], '#5c2c18'); }
    const man = (px, py, c, kind) => { poly([[px - 6, py], [px - 3, py - 13], [px + 3, py - 13], [px + 6, py]], c); if (kind === 0) ell(px, py - 17, 4.5, 4.5, c); else if (kind === 1) { box(px - 6, py - 20, 12, 8, 1, c); for (const d of [-4, 4]) rect(px + d - 1, py - 24, 3, 5, c); } else poly([[px - 5, py - 13], [px - 6, py - 25], [px, py - 18], [px + 6, py - 25], [px + 5, py - 13]], c); };
    const u = (t * .4) % 2, f = ease(Math.min(1, u));
    man(x - 30, y - 56, '#f4ecdc', 1); man(x - 8, y - 61, '#f4ecdc', 2); man(x + 30, y - 56, '#3c2c54', 1); man(x + 12, y - 61, '#3c2c54', 0);
    man(x - 18 + f * 26, y - 50 - Math.sin(f * Math.PI) * 20 - f * 6, '#f4ecdc', 0); if (u > 1) for (let i = 0; i < 5; i++) sparkle(x + 8 + Math.cos(i * 1.3) * (u - 1) * 26, y - 62 - Math.sin(i * 1.3) * (u - 1) * 26, 3.5, '#ffe9a0', 2 - u);
  }],
  // ----- tools -----
  ['Time hourglass', 'Tool', (x, y, t) => {
    floorShadow(x, y, 38); const cy = y - 76, c = (t % 8) / 8, flip = c > .88 ? (c - .88) / .12 * Math.PI : 0, f = Math.min(1, c / .88);
    for (const d of [-1, 1]) { line([[x + d * 42, y - 2], [x + d * 44, cy]], BR, 6); stud(x + d * 44, cy, 6); box(x + d * 42 - 9, y - 7, 18, 7, 3, WL); }
    g.save(); g.translate(x, cy); g.rotate(flip);
    ring(0, 0, 44, 44, A(BR, .6), 2); g.fillStyle = A('#d8f0ff', .25); g.beginPath(); g.moveTo(-22, -46); g.bezierCurveTo(-22, -16, -4, -10, -4, 0); g.bezierCurveTo(-4, 10, -22, 16, -22, 46); g.lineTo(22, 46); g.bezierCurveTo(22, 16, 4, 10, 4, 0); g.bezierCurveTo(4, -10, 22, -16, 22, -46); g.fill();
    const top = (1 - f) * 28; if (top > 1) poly([[-top * .65, -6 - top], [top * .65, -6 - top], [2, -3], [-2, -3]], '#ffd878');
    poly([[-20, 44], [20, 44], [0, 44 - f * 30]], '#ffd878'); line([[0, -3], [0, 42 - f * 28]], '#ffe9a0', 1.6);
    for (const d of [-50, 44]) { box(-28, d, 56, 8, 3, WL); rect(-26, d + 1, 52, 2, BH); }
    g.restore(); glow(x, cy, 40, '#ffd878', .4);
    for (let i = 0; i < 6; i++) { const a = -t * .8 + i; sparkle(x + Math.cos(a) * 44, cy + Math.sin(a) * 44, 3, '#ffe9a0', .8); }
  }],
  ['Star astrolabe', 'Tool', (x, y, t) => {
    floorShadow(x, y, 38); for (const d of [-1, 1]) { line([[x, y - 30], [x + d * 24, y - 12]], BR, 5); claw(x + d * 24, y, d); } box(x - 4, y - 48, 8, 30, 3, BR);
    const cy = y - 92; ring(x, cy, 46, 46, BR, 5); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; line([[x + Math.cos(a) * 43, cy + Math.sin(a) * 43], [x + Math.cos(a) * 49, cy + Math.sin(a) * 49]], WD, 1.5); }
    for (let i = 0; i < 3; i++) ring(x, cy, 40 - i * 7, Math.abs(Math.cos(t * (.5 + i * .2) + i)) * (40 - i * 7) + 2, i === 1 ? '#a8e0ff' : BH, 2.2, i * 1.05 + t * .15);
    orb(x, cy, 10, '#ffd478', t, 0); for (let i = 0; i < 3; i++) { const a = t * (.7 - i * .15) + i * 2; ell(x + Math.cos(a) * (22 + i * 10), cy + Math.sin(a) * (22 + i * 10), 4, 4, ['#ff7ac8', '#7ee6ff', '#9cffb4'][i]); }
  }],
  ['Dragon-claw seeing orb', 'Tool', (x, y, t) => {
    floorShadow(x, y, 40); box(x - 30, y - 38, 60, 38, 6, '#4c2c64'); poly([[x - 34, y - 38], [x + 34, y - 38], [x + 40, y - 30], [x - 40, y - 30]], '#6c3c8c'); for (let k = -30; k <= 30; k += 15) line([[x + k, y - 30], [x + k, y - 22]], BH, 2);
    const cy = y - 78; glow(x, cy, 70, '#c878ff', .55 + .2 * Math.sin(t * 2));
    ell(x, cy, 31, 31, '#3c2468'); for (let i = 0; i < 4; i++) ell(x + Math.cos(t * .8 + i * 1.7) * 12, cy + Math.sin(t * 1.1 + i * 2) * 10, 11, 7, A(['#c878ff', '#7ee6ff', '#ff7ac8', '#a8a0ff'][i], .5), t + i);
    ring(x, cy, 31, 31, A('#e8f8ff', .7), 2); ell(x - 11, cy - 13, 7, 5, A('#ffffff', .85), -.6);
    for (const d of [-1, 0, 1]) { line([[x + d * 10, y - 38], [x + d * 36, y - 56], [x + d * 28 + (d ? 0 : 4), y - 74 + (d ? 0 : 26)]], '#6c8c5c', 7); ell(x + d * 28 + (d ? 0 : 4), y - 75 + (d ? 0 : 26), 3, 5, '#ecdcb8'); }
  }],
  ['Floating crystal conduit', 'Tool', (x, y, t) => {
    floorShadow(x, y, 44); box(x - 38, y - 14, 76, 14, 4, '#8c84a8'); box(x - 26, y - 24, 52, 11, 3, '#b0a8c8'); ring(x, y - 25, 22, 5, '#7ee6ff', 2);
    const cy = y - 92 + Math.sin(t * 1.4) * 5;
    line([[x, y - 26], [x + Math.sin(t * 9) * 2, cy + 30]], A('#a8f0ff', .85), 4 + Math.sin(t * 7)); glow(x, cy, 62, '#7ee6ff', .65);
    poly([[x - 17, cy], [x, cy - 34], [x + 17, cy], [x, cy + 32]], '#8ce8f8'); poly([[x, cy - 34], [x + 17, cy], [x, cy + 32]], '#3c90c8'); poly([[x - 17, cy], [x, cy - 34], [x - 3, cy]], '#d8fcff');
    for (let i = 0; i < 4; i++) { const a = t * 1.1 + i * TAU / 4, px = x + Math.cos(a) * 36, py = cy + Math.sin(a) * 10; poly([[px - 5, py], [px, py - 11], [px + 5, py], [px, py + 9]], '#b880f0'); if (Math.sin(a) > .6) line([[px, py], [x, cy]], A('#e0c0ff', .7), 1.5); }
    for (const d of [-34, 34]) { box(x + d - 5, y - 52, 10, 38, 3, '#8c84a8'); orb(x + d, y - 58, 6, '#b880f0', t, d); }
  }],
  ['Quill and endless scroll', 'Tool', (x, y, t) => {
    floorShadow(x, y, 46); for (const d of [-30, 30]) box(x + d - 4, y - 66, 8, 66, 3, WM); line([[x - 30, y - 24], [x + 30, y - 24]], WD, 5);
    poly([[x - 42, y - 62], [x + 38, y - 78], [x + 42, y - 68], [x - 38, y - 52]], WL);
    poly([[x - 32, y - 72], [x + 18, y - 82], [x + 24, y - 64], [x - 26, y - 56]], '#f4ecd0');
    g.fillStyle = '#ecdcb8'; g.beginPath(); g.moveTo(x - 32, y - 72); g.bezierCurveTo(x - 60, y - 66, x - 54, y - 30, x - 44, y - 8); g.lineTo(x - 28, y - 4); g.bezierCurveTo(x - 38, y - 32, x - 42, y - 54, x - 26, y - 56); g.fill(); ell(x - 36, y - 6, 12, 6, '#d8c49c');
    const u = (t * .25) % 1; for (let i = 0; i < 4; i++) if (u * 4 > i) line([[x - 24 + i * 2, y - 70 + i * 4], [x - 24 + i * 2 + 36 * Math.min(1, u * 4 - i), y - 70 + i * 4 - 7 * Math.min(1, u * 4 - i)]], '#4c3c70', 1.4);
    const i = Math.floor(u * 4), qx = x - 24 + i * 2 + 36 * ((u * 4) % 1), qy = y - 70 + i * 4 - 7 * ((u * 4) % 1) + Math.sin(t * 22);
    line([[qx, qy], [qx + 14, qy - 34]], '#ffffff', 2); poly([[qx + 5, qy - 12], [qx + 28, qy - 56], [qx + 17, qy - 14]], '#5ac8c0'); box(x + 22, y - 94, 14, 15, 4, '#2c2c4c'); rect(x + 24, y - 96, 10, 4, BR);
  }],
  ['Rune forge', 'Tool', (x, y, t) => {
    floorShadow(x, y, 46); box(x - 30, y - 22, 60, 22, 4, '#5c5470');
    poly([[x - 40, y - 56], [x + 28, y - 56], [x + 48, y - 50], [x + 24, y - 42], [x + 12, y - 38], [x + 18, y - 22], [x - 22, y - 22], [x - 14, y - 38], [x - 32, y - 42]], '#4c4868'); rect(x - 40, y - 58, 68, 4, '#a8a4c8');
    const hit = Math.pow(Math.max(0, Math.sin(t * 2.6)), .4), ang = -1.3 + (1 - hit) * 1.1;
    poly([[x - 12, y - 59], [x + 14, y - 59], [x + 10, y - 66], [x - 8, y - 66]], '#ff9c4c'); glow(x, y - 62, 30 + (hit < .1 ? 30 : 0), '#ffb040', .8); line([[x - 6, y - 62], [x + 8, y - 62]], '#fff0a0', 2);
    g.save(); g.translate(x + 50, y - 100); g.rotate(Math.PI + ang * .9 + .5); line([[0, 0], [44, 0]], WL, 6); box(40, -14, 18, 28, 4, '#8c88a8'); rect(42, -12, 4, 24, '#d0cce4'); ring(49, 0, 5, 5, '#7ee6ff', 1.8); g.restore(); glow(x + 50, y - 100, 20, '#7ee6ff', .6);
    if (hit < .35) for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI, d = (1 - hit / .35) * 34; sparkle(x + Math.cos(a) * d, y - 62 + Math.sin(a) * d, 3.5, '#ffd860', 1); }
  }],
  // ----- spells -----
  ['Portal arch', 'Spell', (x, y, t) => {
    floorShadow(x, y, 56);
    ell(x, y - 74, 40, 62, '#1c0c40'); glow(x, y - 74, 80, '#8c6cff', .65);
    for (let i = 0; i < 6; i++) ring(x, y - 74, 36 - i * 5.5, 56 - i * 8.5, ['#c8a8ff', '#7ee6ff', '#8c6cff'][i % 3], 3.5 - i * .4, Math.sin(t * .6 + i) * .15, t * (2 + i * .3) + i, t * (2 + i * .3) + i + 4);
    ell(x, y - 74, 6, 9, '#ffffff');
    for (let i = 0; i <= 12; i++) { const a = Math.PI * (.9 + i * 1.2 / 12), px = x + Math.cos(a) * 46, py = y - 74 + Math.sin(a) * 68; ell(px, py, 10, 9, i % 2 ? '#8c84a8' : '#a8a0c0', a); if (i % 3 === 0) { glow(px, py, 12, '#7ee6ff', .9); sparkle(px, py, 3.5, '#d8fcff', 1); } }
    for (const d of [-1, 1]) { stoneWall(x + d * 45 - 10, y - 56, x + d * 45 + 10, y - 8, '#8c84a8'); box(x + d * 45 - 15, y - 10, 30, 10, 3, '#b0a8c8'); }
    for (let i = 0; i < 8; i++) { const u = (t * .5 + i / 8) % 1, a = i * 2.2 + u * 5; sparkle(x + Math.cos(a) * 52 * (1 - u), y - 74 + Math.sin(a) * 66 * (1 - u), 4 * (1 - u) + 1, '#d8c0ff', u); }
  }],
  ['Polymorph mishap', 'Spell', (x, y, t) => {
    const c = t % 8, sheep = c > 3 && c < 6.6; floorShadow(x, y, 52);
    wizard(x - 40, y, 1.9, 1, '#4c6cc0', '#34489c', 0);
    if (c > 2 && c < 3.2) { const u = (c - 2) / 1.2; for (let i = 0; i < 9; i++) sparkle(lerp(x - 20, x + 28, u - i * .04), y - 68 + Math.sin(u * 8 + i) * 8 + u * 36, 6 - i * .5, '#ff9ce0', 1); }
    const px = x + 30;
    if (!sheep) apprentice(px, y, -1, t, { pose: 'idle', robe: '#c8783c' });
    else { const hop = Math.abs(Math.sin(t * 6)) * 4; for (const d of [-11, -3, 7, 15]) box(px + d - 2, y - 13, 4, 13, 2, '#3c2c30'); for (const [a, b, r] of [[-10, -22, 12], [4, -26, 14], [15, -20, 11], [0, -17, 13]]) ell(px + a, y + b - hop, r, r * .85, '#f4f0f8'); ell(px - 18, y - 29 - hop, 8, 9, '#4c3840'); ell(px - 21, y - 31 - hop, 1.8, 2.2, '#ffffff'); ell(px - 15, y - 31 - hop, 1.8, 2.2, '#ffffff'); ell(px - 10, y - 34 - hop, 6, 3, '#4c3840', .5); poly([[px - 24, y - 36 - hop], [px - 16, y - 50 - hop], [px - 12, y - 36 - hop]], '#c8783c'); }
    const puff = sheep ? (c - 3) : c - 6.6; if (puff > 0 && puff < .7) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ell(px + Math.cos(a) * puff * 46, y - 28 + Math.sin(a) * puff * 36, 12 - puff * 10, 12 - puff * 10, A('#ffc8f0', 1 - puff)); }
  }],
  ['Levitation lesson', 'Spell', (x, y, t) => {
    floorShadow(x, y, 52); apprentice(x - 40, y, 1, t, { pose: 'idle', robe: '#8c5cc0' }); line([[x - 25, y - 24], [x - 8, y - 42]], WL, 3); sparkle(x - 7, y - 43, 6, '#ffe9a0', 1);
    const lift = 46 + Math.sin(t * 1.1) * 18, wob = Math.sin(t * 2.4) * .12;
    line([[x - 7, y - 43], [x + 26, y - lift - 8]], A('#ffe9a0', .45), 2);
    g.save(); g.translate(x + 28, y - lift - 20); g.rotate(wob);
    ['#8c3b46', '#3f6e5c', '#4b4682', '#c79a4b'].forEach((col, i) => { const off = Math.sin(t * 2 + i * 1.7) * 6; box(-22 + off + i * 2, 12 - i * 15, 42 - i * 4, 11, 3, col); rect(-18 + off + i * 2, 15 - i * 15, 34 - i * 4, 5, '#f1dfb8'); });
    PROPS.teapot(2, -37); g.restore();
    ring(x + 28, y - 3, 30, 7, A('#ffe9a0', .8), 1.8); for (let i = 0; i < 6; i++) { const u = (t * .7 + i / 6) % 1; ell(x + 8 + i * 8, y - 4 - u * lift * .7, 2, 2, A('#ffe9a0', 1 - u)); }
  }],
  ['Frost charm', 'Spell', (x, y, t) => {
    floorShadow(x, y, 48); ell(x, y, 46, 8, A('#c8ecff', .7));
    for (const [d, h_, w] of [[-34, 38, 18], [-18, 60, 22], [30, 46, 20], [42, 24, 14]]) { poly([[x + d - w / 2, y], [x + d + d * .15, y - h_], [x + d + w / 2, y]], A('#a8e0ff', .85)); poly([[x + d, y], [x + d + d * .15, y - h_], [x + d + w / 2, y]], A('#5ca8e0', .8)); }
    PROPS.barrel(x + 6, y - 2); g.save(); g.translate(x + 6, y - 2); box(-20, -46, 40, 46, 8, A('#c8f0ff', .45)); line([[-14, -40], [-14, -12]], A('#ffffff', .8), 3); g.restore();
    for (const [a, b, r] of [[-20, -112, 18], [2, -122, 24], [24, -112, 17], [0, -106, 20]]) ell(x + a, y + b, r, r * .65, '#8c9cc8');
    ell(x, y - 126, 16, 9, '#c0ccec');
    for (let i = 0; i < 12; i++) { const u = (t * .35 + i / 12) % 1, px = x - 36 + rnd(i, 2) * 72 + Math.sin(u * 8 + i) * 4, py = y - 100 + u * 94; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + t; line([[px - Math.cos(a) * 4, py - Math.sin(a) * 4], [px + Math.cos(a) * 4, py + Math.sin(a) * 4]], A('#ffffff', 1 - u * .5), 1.2); } }
  }],
  ['Summoning circle', 'Spell', (x, y, t) => {
    const c = (t % 7) / 7, up = ease((c - .25) * 3) - ease((c - .82) * 6);
    glow(x, y - 10, 76, '#ff7a5c', .35 + up * .4); ell(x, y - 6, 56, 17, A('#2c0c20', .7)); ring(x, y - 6, 56, 17, '#ff9c6c', 3); ring(x, y - 6, 42, 12.5, '#ffd078', 1.6);
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + t * .4, b = (i + 2) * TAU / 5 + t * .4; line([[x + Math.cos(a) * 42, y - 6 + Math.sin(a) * 12.5], [x + Math.cos(b) * 42, y - 6 + Math.sin(b) * 12.5]], '#ffb06c', 1.6); }
    for (let i = 0; i < 5; i++) { const a = i * TAU / 5 + .3; candle(x + Math.cos(a) * 58, y - 14 + Math.sin(a) * 17, .75, t, i); }
    if (up > .02) { for (let i = 0; i < 12; i++) { const u = (t * .8 + i / 12) % 1; ell(x - 30 + rnd(i, 5) * 60, y - 8 - u * 90 * up, 3 - u * 2, 7 - u * 4, A('#ff9c6c', (1 - u) * up)); } g.save(); g.translate(x, y - 8 - up * 34); g.scale(up, up); imp(0, 0, 1, t, .3); g.restore(); }
  }],
  ['Phoenix rebirth', 'Spell', (x, y, t) => {
    floorShadow(x, y, 38); for (const d of [-1, 1]) line([[x, y - 20], [x + d * 22, y - 2]], BR, 5); box(x - 3, y - 52, 6, 36, 2, BR);
    poly([[x - 34, y - 62], [x + 34, y - 62], [x + 20, y - 48], [x - 20, y - 48]], BR); ell(x, y - 62, 34, 8, BH); ell(x, y - 63, 28, 6, '#5c4c54');
    const c = (t % 9) / 9, rise_ = ease(c * 2.4), cy = y - 70 - rise_ * 40, f = Math.sin(t * 5);
    fire(x, y - 62, 40, 30 * (1 - rise_ * .6), t); glow(x, cy, 60, '#ff9030', .7 * rise_);
    if (rise_ > .1) { g.save(); g.translate(x, cy); g.scale(rise_, rise_);
      for (const d of [-1, 1]) { poly([[d * 6, -4], [d * 30, -26 - f * 14], [d * 52, -20 - f * 20], [d * 40, -10 - f * 12], [d * 44, -2 - f * 8], [d * 26, 0 - f * 4], [d * 8, 8]], '#ff6c28'); poly([[d * 6, -2], [d * 28, -18 - f * 12], [d * 36, -8 - f * 10], [d * 8, 5]], '#ffc040'); }
      for (const [d, l] of [[-8, 34], [0, 46], [8, 32]]) line([[0, 10], [d, 10 + l * .6], [d * 1.6 + Math.sin(t * 4 + d) * 4, 10 + l]], d ? '#ff8c30' : '#ffd050', 4);
      ell(0, 2, 10, 14, '#ffa030'); ell(0, -14, 8, 8, '#ffc850'); poly([[-4, -20], [0, -34], [3, -22], [9, -28], [6, -17]], '#ff6c28'); ell(3, -15, 1.8, 2, '#3c1008'); poly([[6, -13], [15, -11], [6, -8]], '#ffe9a0'); g.restore(); }
    for (let i = 0; i < 10; i++) { const u = (t * .5 + i / 10) % 1; sparkle(x - 30 + rnd(i, 8) * 60, y - 64 - u * 80, 3.5 * (1 - u), '#ffb040', 1 - u); }
  }],
];
  // ================================================================ app API
  // Static art is painted into caches by the world; everything below draws only what moves.
  const use = (ctx) => { g = ctx; };
  const SKY_SLOTS = [[300, 400, 1], [1620, 400, 1], [560, 250, .85], [1360, 250, .85], [180, 690, .95], [1740, 690, .95], [710, 690, .8], [1210, 690, .8]];
  const ITEM_SLOTS = [[150, 1010, 1.1], [520, 962, .95], [668, 1008, 1.1], [1262, 1008, 1.1], [1520, 962, .95], [1782, 1006, 1.05]];

  // a small holder with no overhang, used wherever a bigger piece would reach another icon
  FAM.compact = {
    base(h) {
      const stone_ = h.floating, wood = stone_ ? '#8c80a8' : WM, light = stone_ ? '#cfc4e8' : WH;
      if (stone_) glow(h.x, h.bot + 4, (h.x1 - h.x0) * .6, AM, .6);
      box(h.x0 - 6, h.top - 6, h.x1 - h.x0 + 12, h.bot - h.top + 10, 12, wood);
      bay(h, stone_ ? '#1e1634' : '#2a140e', stone_ ? '#b4a8cc' : WL, light, null);
    },
    life() {},
  };
  const STATION = { tall: 1, block: 1, wide: 1, single: 1 };

  function setCell(h) { CW = h.cw; RH = h.rh; }
  function holderBase(ctx, h, t) { g = ctx; setCell(h); if (STATION[h.fam]) stationBase(h, t); else FAM[h.fam].base(h, t); }
  function holderLife(ctx, h, t, dmg) { g = ctx; setCell(h); DMG = dmg; if (STATION[h.fam]) stationLife(h, t); else FAM[h.fam].life(h, t); DMG = 0; }

  function makeHall() {
    seed = 11;
    const hall = sceneA();
    return {
      paint(ctx) { g = ctx; seed = 11; hall.paint(); for (const r of ROUTES) for (let i = 1; i < r.pts.length; i++) { const [x, a] = r.pts[i - 1], [x2, b] = r.pts[i]; if (a !== b) ladder(x, floorAt(x, a), x2, floorAt(x2, b), sc(x)); } spiralStair(1706); },
      dyn(ctx, t, gone) { g = ctx; hall.dyn(t, gone); },
    };
  }
  const HOLDER_TWINS = new Set(['Memory basin', 'Talking mirror', 'Owl post stand', 'Living chess table', 'Floating crystal conduit', 'Quill and endless scroll', 'Rune forge', 'Portal arch', 'Summoning circle']);
  // creatures and magic, then at most two furniture pieces for depth. Pieces are only chosen when the icon layout
  // changes (never on a timer), never on an empty desktop, and they fade in and out instead of popping.
  let planned = null, owlAt = null, lastT = null;
  const shown = [];
  function planProps() {
    owlAt = perch();
    const want = [];
    const pool = window.LibraryProps ? window.LibraryProps.list : [];   // the new floor pieces (library-props.js)
    if (!AVOID.length || !pool.length) return want;
    let h = 0; for (const w of AVOID) for (const [x, y] of w.icons) h = (h * 31 + Math.round(x / 40) * 7 + Math.round(y / 40)) % 100003;
    const order = ITEM_SLOTS.map((v, i) => i).sort((a, b) => rnd(h, a) - rnd(h, b));
    for (const i of order) {
      const [x, y, s0] = ITEM_SLOTS[i], s = s0 * 1.2;
      if (want.length >= 2 || want.some((w) => Math.abs(w.x - x) < 600)) continue;
      const kept = shown.find((p) => p.slot === i && p.on);   // a piece already standing here stays as it is
      const free_ = pool.filter((q) => !want.some((w) => w.item === q)), item = kept ? kept.item : free_[(((h + i) % free_.length) + free_.length) % free_.length];
      if (!item) continue;
      const hw = item.hw * s, ht = item.ht * s;
      if (!clear(x - hw, y - ht, x + hw, y) || AVOID.some(({ ext: [a, b, c, d] }) => x + hw > a && x - hw < c && y > b && y - ht < d)) continue;
      want.push({ slot: i, x, y, s, item });
    }
    // and one or two pieces drifting in the open air (in front of the shelves, never over the window's moon)
    const skyPool = window.LibraryProps.sky || [], nSky = 1 + (h % 2);
    for (const i of SKY_SLOTS.map((v, k) => k).sort((a, b) => rnd(h + 7, a) - rnd(h + 7, b))) {
      if (want.filter((w) => w.item.sky).length >= nSky) break;
      const [x, y, s] = SKY_SLOTS[i], slot = 100 + i;
      if (want.some((w) => w.item.sky && Math.hypot(w.x - x, w.y - y) < 500)) continue;
      const kept = shown.find((p) => p.slot === slot && p.on), free_ = skyPool.filter((q) => !want.some((w) => w.item === q));
      const item = kept ? kept.item : free_[(((h + i * 3) % free_.length) + free_.length) % free_.length];
      if (!item) continue;
      const hw = item.hw * s + 10, ht = item.ht * s + 14;
      if (!clear(x - hw, y - ht, x + hw, y + 10) || AVOID.some(({ ext: [a, b, c, d] }) => x + hw > a && x - hw < c && y + 10 > b && y - ht < d)) continue;
      want.push({ slot, x, y, s, item });
    }
    return want;
  }
  function life(ctx, t, avoid) {
    g = ctx; AVOID = avoid;
    if (avoid !== planned) {
      planned = avoid; planMovers();
      const want = planProps();
      for (const p of shown) p.on = want.some((w) => w.slot === p.slot && w.item === p.item);
      for (const w of want) if (!shown.some((p) => p.on && p.slot === w.slot)) shown.push(Object.assign(w, { on: true, a: 0 }));
    }
    const dt = lastT === null ? 0 : Math.max(0, Math.min(.1, t - lastT)); lastT = t; FRAME_DT = dt; stepMovers(dt);
    { const o = moverState('owl'); if (o.cur && o.a > 0) faded(o.a, () => Cast.owl(g, o.cur[0], o.cur[1] + 1, sc(o.cur[0]) * 1.2, t)); }
    drawShelfLife(t); elderWalk(t, shown); drawMagic(t);
    for (let k = shown.length - 1; k >= 0; k--) {
      const p = shown[k];
      p.a = Math.max(0, Math.min(1, p.a + (p.on ? dt : -dt) / 1.2));
      if (!p.on && p.a <= 0) { shown.splice(k, 1); continue; }
      faded(p.a, () => p.item.draw(g, p.x, p.y, p.s, t + p.slot * 3));
    }
  }

  // the two figures the big events borrow
  const mage = (ctx, x, y) => { g = ctx; wizard(x, y, 2.3, 1, '#2c4c9c', '#1c2c6c', 0); };
  const mender = (ctx, x, y, t) => { g = ctx; const swing = Math.abs(Math.sin(t * 9)); imp(x, y, -1, t, swing); box(x - 34, y - 36 + swing * 14, 14, 10, 2, '#8c88a8'); };
  // the cursor: a wizard's wand held from the lower right, its crystal tip (the hotspot) glowing; trail = recent tip points
  function cursor(ctx, x, y, t, power, trail) {
    g = ctx;
    if (trail) for (const p of trail) { const k = 1 - p.t / .55; if (k > 0) sparkle(p.x + p.dx * p.t * 30, p.y + p.dy * p.t * 30 + p.t * 14, 1.5 * k + .5, '#ffe9a0', .6 * k * power); }
    const old = g.globalAlpha; g.globalAlpha = old * power;
    g.save(); g.translate(x, y); g.scale(1.35, 1.35);
    poly([[1.2, -.6], [24, 21.6], [21.6, 24], [-.6, 1.2]], '#6a4430');                     // shaft, tapering to the tip
    poly([[.8, .8], [22.8, 22.8], [21.6, 24], [-.6, 1.2]], '#432a20');
    line([[2.4, .9], [21.8, 20.4]], A('#e6b88a', .55), .9);
    poly([[21.4, 19.2], [33.6, 31.4], [30.2, 34.8], [18, 22.6]], '#2a1824');                 // handle
    line([[20.4, 21.4], [23, 18.8]], '#d8b060', 2.2); line([[30.6, 31.6], [33, 29.2]], '#d8b060', 2);
    line([[22.4, 20.6], [31.6, 29.8]], A('#8a6a9a', .6), .9);
    g.restore(); g.globalAlpha = old;
    const fl = .85 + Math.sin(t * 9) * .1;
    glow(x, y, 54, '#ffd878', .3 * power * fl); glow(x, y, 12, '#fff2c0', .9 * power);
    ell(x, y, 2.6, 2.6, A('#fffbe8', power));
    for (let i = 0; i < 3; i++) { const a = t * 2.6 + i * TAU / 3; sparkle(x + Math.cos(a) * 11, y + Math.sin(a) * 8, 1.6, '#ffe9a0', .6 * power); }
  }
  // a click spell: a golden ring flashes and a small flock of books wakes, circles the spot, then flies off to the shelves
  function spell(ctx, s, t, icons) {
    g = ctx; const k = s.t;
    if (k < .7) { const q = k / .7; ring(s.x, s.y, 14 + q * 90, (14 + q * 90) * .42, A('#ffd878', .8 * (1 - q)), 2.2); ring(s.x, s.y, 8 + q * 54, (8 + q * 54) * .42, A('#fff2c0', .6 * (1 - q)), 1.2); glow(s.x, s.y, 70, '#ffd878', .55 * (1 - q)); }
    for (const b of s.books) {
      const u = k - b.d; if (u < 0) continue;
      let x, y, sz = 1.8, a = 1, tilt = 0;
      const orbit = b.a0 + u * 2.3 * b.dir, r = Math.min(1, u / .5) * b.r;
      x = s.x + Math.cos(orbit) * r; y = s.y + Math.sin(orbit) * r * .5 - Math.min(1, u / .5) * 34 + Math.sin(u * 3 + b.ph) * 4;
      if (u < .35) { sz *= u / .35; a = u / .35; }
      if (u > 2) { const v = u - 2, e = v * v * 140; x += Math.cos(b.out) * e; y += Math.sin(b.out) * e; tilt = Math.cos(b.out) * .4; a = Math.max(0, 1 - v / 1.4); }
      else tilt = -Math.sin(orbit) * .25 * b.dir;
      if (a <= 0) continue;
      if (icons && U.onIcon(icons, x, y, 18)) a *= .25;           // never sit over an icon
      const o = g.globalAlpha; g.globalAlpha = o * a; glow(x, y, 34, '#ffd878', .3); flyingBook(x, y, sz, t * 1.3, b.ph, b.col, tilt); g.globalAlpha = o;
      if (u > .3 && ((t * 20 + b.ph * 7) | 0) % 3 === 0) sparkle(x - Math.cos(orbit) * 10, y + 8, 1.2, '#ffe9a0', .5 * a);
    }
  }
  const spellBooks = (n) => Array.from({ length: n }, (_, i) => ({ d: i * .09, a0: i * TAU / n + Math.random() * .4, r: 58 + Math.random() * 26, dir: Math.random() < .5 ? -1 : 1, ph: Math.random() * TAU, col: BOOKS[(Math.random() * BOOKS.length) | 0], out: -Math.PI / 2 + (i / (n - 1) - .5) * 2.6 + (Math.random() - .5) * .4 }));
  return { takeSay: () => { const q = SAY; SAY = []; return q; }, make: () => ({ hall: makeHall() }), holderBase, holderLife, life, mage, mender, cursor, spell, spellBooks, use, movers: () => Object.fromEntries([...MOVERS].map(([k, m]) => [k, m.cur])) };
})();

'use strict';
// Art for Cat Laser (modes/cats.js) in one camera: floor from above, everything that stands is upright with its feet on
// the floor. Soft fluffy cats and dog, free-standing furniture, toys. Everything with gradients is painted once into
// offscreen sprites (CatsArt.create() owns the cache, so it is freed with the world); per frame only blits and flat fills.
(function () {
  const TAU = Math.PI * 2;
  const { tint, ln, grad, poly, fl, TOP, FRONT, SH, SHE, LEG, pillow, WD, WDF, rrp } = Furniture.kit;
  const CAT_S = 0.78, DOG_S = 1.18;
  const el = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), rot, 0, TAU); };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, Math.max(0.5, w), Math.max(0.5, h), Math.max(0, Math.min(r, w / 2, h / 2))); };
  const lg = (g, y0, y1, a, b) => { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const edge = (g, w = 1.2) => { g.lineWidth = w; g.strokeStyle = 'rgba(70,38,22,.5)'; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const fill = (g, c, w) => { g.fillStyle = c; g.fill(); edge(g, w); };
  const shade = (g, x, y, rx, ry, a = 0.22) => { g.fillStyle = `rgba(55,25,8,${a})`; el(g, x, y, rx, ry); g.fill(); };
  const can = (g, x, y, rx, ry, h, side, lo, top) => { g.beginPath(); g.moveTo(x - rx, y - h); g.lineTo(x - rx, y); g.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); g.lineTo(x + rx, y - h); g.closePath(); fill(g, lg(g, y - h, y + ry, side, lo)); el(g, x, y - h, rx, ry); fill(g, top); };

  // ------------------------------------------------------------------ the room: worn boards and a Persian rug
  function room(g, w, h) {
    const r = U.rng(71), row = 44;
    for (let y = 0; y < h; y += row) for (let x = -r() * 260; x < w;) { const len = 170 + r() * 300, l = 38 + (r() - 0.5) * 9, hue = 24 + (r() - 0.5) * 8;
      g.fillStyle = `hsl(${hue},40%,${l}%)`; g.fillRect(x, y, len, row);
      g.fillStyle = 'rgba(255,205,150,.09)'; g.fillRect(x + 2, y + 1, len - 4, 2); g.fillStyle = 'rgba(35,16,6,.45)'; g.fillRect(x, y + row - 2, len, 2); g.fillRect(x, y, 2.5, row);
      g.strokeStyle = 'rgba(15,6,2,.28)'; g.lineWidth = 1.2; for (let k = 0; k < 4; k++) { const gy = y + 7 + r() * (row - 14), gx = x + r() * len * 0.5, gl = 40 + r() * len * 0.5; g.beginPath(); g.moveTo(gx, gy); g.bezierCurveTo(gx + gl * 0.3, gy - 5, gx + gl * 0.6, gy + 5, gx + gl, gy); g.stroke(); }
      if (r() < 0.22) { const kx = x + 20 + r() * (len - 40); for (const q of [2.5, 5.5, 9]) { el(g, kx, y + row / 2, q * 1.7, q * 0.75); g.stroke(); } }
      g.fillStyle = 'rgba(10,4,2,.55)'; for (const nx of [x + 7, x + len - 7]) for (const ny of [y + 9, y + row - 10]) { el(g, nx, ny, 1.6, 1.6); g.fill(); }
      if (r() < 0.3) { g.strokeStyle = 'rgba(255,215,170,.14)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { const sx = x + r() * len, sy = y + 8 + r() * 26; g.beginPath(); g.moveTo(sx, sy + k * 3); g.lineTo(sx + 18 + r() * 20, sy + k * 3 - 6); g.stroke(); } } // claw marks
      x += len; }
    for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, R = 60 + r() * 170, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < 0.55 ? 'rgba(255,190,125,.07)' : 'rgba(10,3,0,.09)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); }
    // a worn Persian rug
    const cx = w * 0.5, cy = h * 0.53, W = w * 0.54, H = h * 0.52, x0 = cx - W / 2, y0 = cy - H / 2;
    g.strokeStyle = '#cdb48a'; g.lineWidth = 2.2; g.beginPath(); for (let y = y0 + 6; y < y0 + H - 4; y += 8) for (const [sx, d] of [[x0, -1], [x0 + W, 1]]) { g.moveTo(sx, y); g.lineTo(sx + d * (14 + r() * 9), y + (r() - 0.5) * 7); } g.stroke();
    g.fillStyle = 'rgba(10,3,0,.35)'; rr(g, x0 + 6, y0 + 9, W, H, 8); g.fill();
    const band = (m, c) => { rr(g, x0 + m, y0 + m, W - 2 * m, H - 2 * m, 7); g.fillStyle = c; g.fill(); g.strokeStyle = 'rgba(20,6,4,.5)'; g.lineWidth = 2; g.stroke(); };
    band(0, '#8a3a38'); band(16, '#c29a62'); band(23, '#37606a'); band(62, '#c29a62'); band(69, '#a0463f');
    const dia = (x, y, s, a, b) => { U.poly(g, [[x, y - s], [x + s, y], [x, y + s], [x - s, y]]); g.fillStyle = a; g.fill(); U.poly(g, [[x, y - s * 0.5], [x + s * 0.5, y], [x, y + s * 0.5], [x - s * 0.5, y]]); g.fillStyle = b; g.fill(); };
    for (let x = x0 + 43; x < x0 + W - 30; x += 38) for (const y of [y0 + 43, y0 + H - 43]) { dia(x, y, 13, '#b8734a', '#e0c28a'); dia(x + 19, y, 5, '#e0c28a', '#8c3b34'); }
    for (let y = y0 + 81; y < y0 + H - 66; y += 38) for (const x of [x0 + 43, x0 + W - 43]) { dia(x, y, 13, '#b8734a', '#e0c28a'); dia(x, y + 19, 5, '#e0c28a', '#8c3b34'); }
    for (let k = 4; k >= 0; k--) dia(cx, cy, 55 + k * 44, ['#d9b274', '#37606a'][k % 2], ['#b4554a', '#a0463f'][k % 2]);
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { dia(cx + dx * W * 0.33, cy + dy * H * 0.28, 40, '#23414c', '#c29a62'); dia(cx + dx * W * 0.19, cy + dy * H * 0.36, 18, '#c29a62', '#23414c'); }
    for (let i = 0; i < W * H / 120; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,230,190,.07)' : 'rgba(0,0,0,.12)'; g.fillRect(x0 + r() * W, y0 + r() * H, 2, 2); }
    for (let i = 0; i < 12; i++) { const x = x0 + r() * W, y = y0 + r() * H, R = 40 + r() * 90, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(215,180,140,.12)'); q.addColorStop(1, 'rgba(215,180,140,0)'); g.save(); rr(g, x0, y0, W, H, 8); g.clip(); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore(); } // worn patches
    const v = g.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.65); v.addColorStop(0, 'rgba(8,2,0,0)'); v.addColorStop(1, 'rgba(8,2,0,.28)'); g.fillStyle = v; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,20,30,.10)'; g.fillRect(0, 0, w, h); // evening
  }

  // ------------------------------------------------------------------ the dog, drawn like the cats
  const DG = { hi: '#ffe0a8', base: '#e8ac5c', lo: '#c07f38', ear: '#c9863c', earLo: '#9a5f27', cream: '#fff0d3', line: 'rgba(100,55,20,.4)' };
  const thinD = (g) => { g.strokeStyle = DG.line; g.lineWidth = 1; g.lineJoin = 'round'; g.stroke(); };
  const softD = (g, path, x, y, rx, ry, a = DG.hi, b = DG.base, c = DG.lo) => { path(); const q = g.createRadialGradient(x - rx * 0.35, y - ry * 0.5, 1, x, y, Math.max(rx, ry) * 1.3); q.addColorStop(0, a); q.addColorStop(0.5, b); q.addColorStop(1, c); g.fillStyle = q; g.fill(); thinD(g); };
  const tuftD = (g, x, y, a, len, c, w = 3) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - Math.sin(a) * w, y + Math.cos(a) * w); g.quadraticCurveTo(x + Math.cos(a) * len * 0.6, y + Math.sin(a) * len * 0.6, x + Math.cos(a) * len, y + Math.sin(a) * len); g.quadraticCurveTo(x + Math.cos(a) * len * 0.3, y + Math.sin(a) * len * 0.3, x + Math.sin(a) * w, y - Math.cos(a) * w); g.closePath(); g.fill(); };
  const dtail = (g, p, w0 = 7, w1 = 3.5) => { const at = (t) => { const u = 1 - t; return [u * u * u * p[0] + 3 * u * u * t * p[2] + 3 * u * t * t * p[4] + t * t * t * p[6], u * u * u * p[1] + 3 * u * u * t * p[3] + 3 * u * t * t * p[5] + t * t * t * p[7]]; };
    for (let i = 2; i < 24; i += 3) { const [x, y] = at(i / 24), [nx, ny] = at((i + 1) / 24), a = Math.atan2(ny - y, nx - x); for (const d of [-1, 1]) tuftD(g, x, y, a + d * 0.7, 18 - i * 0.25, DG.hi, 4.5); }
    for (const rim of [true, false]) for (let i = 0; i <= 30; i++) { const t = i / 30, [x, y] = at(t), r = w0 + (w1 - w0) * t + Math.sin(t * Math.PI) * 2; g.fillStyle = rim ? DG.line : t > 0.82 ? DG.cream : DG.base; g.beginPath(); g.arc(x, y, r + (rim ? 1 : 0), 0, TAU); g.fill(); } };
  const dleg = (g, x0, y0, x1, y1, far) => { const c = far ? DG.lo : DG.base;
    g.beginPath(); g.moveTo(x0 - 8, y0); g.bezierCurveTo(x0 - 7, (y0 + y1) / 2, x1 - 6, y1 - 9, x1 - 5.5, y1 - 3); g.quadraticCurveTo(x1, y1 + 2, x1 + 7, y1 - 3); g.bezierCurveTo(x1 + 5, y1 - 12, x0 + 8, (y0 + y1) / 2, x0 + 8, y0);
    const q = g.createLinearGradient(0, y0, 0, y1 + 0.1); q.addColorStop(0, c + '00'); q.addColorStop(0.45, c); g.fillStyle = q; g.fill(); thinD(g);
    g.beginPath(); g.ellipse(x1 + 1, y1 - 3, 7.5, 4.6, 0, 0, TAU); g.fillStyle = far ? DG.base : DG.cream; g.fill(); thinD(g); g.beginPath(); for (const d of [-1.5, 3]) { g.moveTo(x1 + d, y1 - 3.5); g.lineTo(x1 + d, y1); } thinD(g); };
  const dhead = (g, x, y, view = 'front', closed = false, tongue = true) => {
    g.save(); g.translate(x, y); const side = view === 'side' ? 1 : 0, ex = side * 4, back = view === 'back';
    const skull = () => { g.beginPath(); g.moveTo(0, -22); g.bezierCurveTo(15, -23, 24, -12, 23, 0); g.bezierCurveTo(25, 9, 18, 17, 9, 19); g.quadraticCurveTo(0, 22, -9, 19); g.bezierCurveTo(-18, 17, -25, 9, -23, 0); g.bezierCurveTo(-24, -12, -15, -23, 0, -22); g.closePath(); };
    for (const d of [-1, 1]) for (const [a, l] of [[0.35, 9], [0.65, 8], [0.95, 7]]) tuftD(g, d * 18, 7 + a * 5, d > 0 ? a : Math.PI - a, l, DG.base, 4);
    softD(g, skull, 0, -2, 24, 21);
    for (const a of [-2.0, -1.57, -1.15]) tuftD(g, ex * 0.3, -19, a, 9, DG.hi, 3);
    if (!back) {
      const muzzle = () => { g.beginPath(); g.ellipse(ex, 9, 13.5, 10.5, 0, 0, TAU); };
      softD(g, muzzle, ex, 9, 14, 11, '#fffaf0', DG.cream, '#eccd96');
      g.fillStyle = DG.cream; g.beginPath(); g.ellipse(ex, -4, 4.2, 12, 0, 0, TAU); g.globalAlpha = 0.8; g.fill(); g.globalAlpha = 1;
      if (tongue && !closed) { g.beginPath(); g.moveTo(ex - 6, 13); g.quadraticCurveTo(ex - 6, 26, ex, 26); g.quadraticCurveTo(ex + 6, 26, ex + 6, 13); g.closePath(); g.fillStyle = '#f08a96'; g.fill(); thinD(g); g.beginPath(); g.moveTo(ex, 15); g.lineTo(ex, 22); g.strokeStyle = 'rgba(160,50,70,.45)'; g.lineWidth = 1; g.stroke(); }
      g.strokeStyle = 'rgba(90,50,35,.75)'; g.lineWidth = 1.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(ex, 8); g.lineTo(ex, 11.5); g.quadraticCurveTo(ex - 3, 15.5, ex - 8, 12); g.moveTo(ex, 11.5); g.quadraticCurveTo(ex + 3, 15.5, ex + 8, 12); g.stroke();
      g.beginPath(); g.moveTo(ex - 6, 3.5); g.quadraticCurveTo(ex, 0.5, ex + 6, 3.5); g.quadraticCurveTo(ex + 4, 9, ex, 9); g.quadraticCurveTo(ex - 4, 9, ex - 6, 3.5); g.fillStyle = '#3c2620'; g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(ex - 1.8, 3.6, 2.2, 1.1, 0, 0, TAU); g.fill();
      for (const d of [-1, 1]) { const px = ex + d * 9.5;
        if (closed) { g.strokeStyle = '#5a3420'; g.lineWidth = 1.6; g.beginPath(); g.arc(px, -7, 4, 0.35, Math.PI - 0.35); g.stroke(); continue; }
        g.beginPath(); g.ellipse(px, -5.5, 4.6, 5, 0, 0, TAU); g.fillStyle = '#4a2a18'; g.fill(); g.beginPath(); g.ellipse(px, -4.8, 3, 3.4, 0, 0, TAU); g.fillStyle = '#1c0f0a'; g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(px - 1.6, -7.3, 1.8, 0, TAU); g.fill(); g.beginPath(); g.arc(px + 1.6, -3.8, 0.8, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(150,90,40,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(px - 4, -13.5 + d); g.quadraticCurveTo(px, -16, px + 4, -13.5 - d); g.stroke(); }
    }
    for (const d of [-1, 1]) { const ear = () => { g.beginPath(); g.moveTo(d * 13, -18); g.bezierCurveTo(d * 28, -20, d * 34, -2, d * 33, 12); g.bezierCurveTo(d * 33, 23, d * 24, 27, d * 20, 19); g.bezierCurveTo(d * 17, 10, d * 18, -2, d * 13, -18); g.closePath(); };
      softD(g, ear, d * 24, 0, 11, 22, '#e0a258', DG.ear, DG.earLo); for (const [a, l] of [[1.35, 8], [1.75, 9]]) tuftD(g, d * 27, 20, a, l, DG.earLo, 3); }
    g.restore();
  };
  const collar = (g, x, y, w) => { g.strokeStyle = '#c4463e'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x, y + 9, x + w, y); g.stroke(); g.beginPath(); g.arc(x, y + 10, 4.5, 0, TAU); g.fillStyle = '#f2ca50'; g.fill(); thinD(g); };
  const bib = (g, x, y, n = 6, w = 20) => { for (let i = 0; i < n; i++) { const k = i / (n - 1) - 0.5; tuftD(g, x + k * w, y - Math.abs(k) * 5, Math.PI / 2 - k * 0.8, 15 - Math.abs(k) * 9, DG.cream, 4); } };
  const dshade = (g, x, rx) => { g.fillStyle = 'rgba(55,25,8,.2)'; g.beginPath(); g.ellipse(x, -2, rx, rx * 0.27, 0, 0, TAU); g.fill(); };
  const DOG3 = {
    walk(g, ph = 0.9, dip = 0) { const s = Math.sin(ph) * 6; dshade(g, 0, 50);
      dtail(g, [-32, -46, -52, -48, -54, -78, -40, -88]);
      dleg(g, -18, -34, -14 - s, -7, true); dleg(g, 24, -34, 28 + s, -7, true);
      const body = () => { g.beginPath(); g.moveTo(-40, -42); g.bezierCurveTo(-39, -64, -12, -60, 6, -56); g.bezierCurveTo(24, -64, 44, -56, 40, -38); g.bezierCurveTo(37, -22, 18, -22, 0, -25); g.bezierCurveTo(-18, -19, -41, -22, -40, -42); g.closePath(); };
      softD(g, body, 0, -42, 42, 22);
      dleg(g, -26, -36, -28 + s, -1, false); dleg(g, 17, -36, 18 - s, -1, false);
      bib(g, 28, -50); collar(g, 28, -56 + dip * 0.5, 17); dhead(g, 30 + dip * 0.2, -76 + dip, 'side', false, !dip); },
    front(g, ph = 0) { const s = Math.sin(ph); dshade(g, 0, 34); dtail(g, [10, -40, 40, -46, 46 + s * 6, -72, 30 + s * 10, -86]);
      for (const d of [-1, 1]) dleg(g, d * 17, -30, d * 19, -9, true);
      softD(g, () => { g.beginPath(); g.moveTo(-18, -62); g.bezierCurveTo(-34, -46, -30, -14, 0, -16); g.bezierCurveTo(30, -14, 34, -46, 18, -62); g.closePath(); }, 0, -38, 28, 26);
      for (const d of [-1, 1]) dleg(g, d * 12, -34, d * 11, -1 - Math.max(0, s * d) * 5, false);
      bib(g, 0, -48, 7, 26); collar(g, 0, -56, 18); dhead(g, 0, -76); },
    back(g, ph = 0) { const s = Math.sin(ph); dshade(g, 0, 34); for (const d of [-1, 1]) dleg(g, d * 12, -36, d * 13, -11, true);
      dhead(g, 0, -76, 'back');
      softD(g, () => { g.beginPath(); g.moveTo(-17, -60); g.bezierCurveTo(-36, -46, -36, -10, 0, -13); g.bezierCurveTo(36, -10, 36, -46, 17, -60); g.quadraticCurveTo(0, -68, -17, -60); g.closePath(); }, 0, -38, 30, 28);
      for (const d of [-1, 1]) dleg(g, d * 20, -28, d * 20, -1 - Math.max(0, s * d) * 5, false);
      dtail(g, [4, -24, 34, -20, 48 + s * 7, -52, 34 + s * 12, -70]); },
    sit(g, ph = 0) { const s = Math.sin(ph); dshade(g, 2, 40); dtail(g, [-24, -10, -48, -14, -54, 2 - s * 6, -30, 2 - s * 8]);
      for (const d of [-1, 1]) { softD(g, () => { g.beginPath(); g.ellipse(d * 21, -18, 16, 19, d * 0.35, 0, TAU); }, d * 21, -18, 16, 19); g.beginPath(); g.ellipse(d * 27, -3, 11, 5.5, 0, 0, TAU); g.fillStyle = DG.cream; g.fill(); thinD(g); }
      softD(g, () => { g.beginPath(); g.moveTo(-17, -66); g.bezierCurveTo(-28, -50, -30, -12, -20, -7); g.quadraticCurveTo(0, 1, 20, -7); g.bezierCurveTo(30, -12, 28, -50, 17, -66); g.closePath(); }, 0, -36, 26, 32);
      for (const d of [-1, 1]) dleg(g, d * 10, -36, d * 10, 0, false);
      bib(g, 0, -52, 7, 28); collar(g, 0, -60, 19); dhead(g, 0, -81); },
    lie(g, sleep, br = 0) { dshade(g, -4, 54); dtail(g, [-40, -16, -62, -20, -70, -2, -46, 0]);
      softD(g, () => { g.beginPath(); g.moveTo(-48, -18); g.bezierCurveTo(-48, -46, -14, -48, 6, -42); g.bezierCurveTo(30, -48, 40, -28, 34, -10); g.bezierCurveTo(26, 1, -8, -1, -26, -1); g.bezierCurveTo(-44, 0, -48, -8, -48, -18); g.closePath(); }, -6, -22, 42, 24);
      softD(g, () => { g.beginPath(); g.ellipse(-30, -17, 20, 17, -0.2, 0, TAU); }, -30, -17, 20, 17); g.beginPath(); g.ellipse(-17, -3, 12, 5.5, 0, 0, TAU); g.fillStyle = DG.cream; g.fill(); thinD(g);
      for (const x of [4, 28]) { softD(g, () => { g.beginPath(); g.roundRect(x - 8, -17, 16, 20, 8); }, x, -8, 9, 11); g.beginPath(); g.ellipse(x, 1, 9, 5.5, 0, 0, TAU); g.fillStyle = DG.cream; g.fill(); thinD(g); g.beginPath(); for (const d of [-3, 3]) { g.moveTo(x + d, 1); g.lineTo(x + d, 5); } thinD(g); }
      if (sleep) { g.save(); g.translate(16, -20 + br); g.rotate(0.14); dhead(g, 0, 0, 'front', true, false); g.restore(); }
      else { bib(g, 16, -32, 6, 22); collar(g, 16, -36, 17); dhead(g, 16, -57); } },
  };
  const DOG_FRAMES = { walk: [0, 8], sniff: [8, 4], front: [12, 4], back: [16, 4], sit: [20, 4], lie: [24, 4], sleep: [28, 4] };
  const paintDog = (q, pose, a) => {
    if (pose === 'walk') DOG3.walk(q, a); else if (pose === 'sniff') DOG3.walk(q, 0, 14 + Math.sin(a) * 4); else if (pose === 'lie') DOG3.lie(q, false); else if (pose === 'sleep') DOG3.lie(q, true, Math.sin(a) * 1.2); else DOG3[pose](q, a);
  };

  // ------------------------------------------------------------------ free-standing furniture and toys, floor anchor (0, 0)
  const drum = (g, x, y, rx, ry, h, c, top) => { g.beginPath(); g.moveTo(x - rx, y - h); g.lineTo(x - rx, y); g.ellipse(x, y, rx, ry, 0, Math.PI, 0, true); g.lineTo(x + rx, y - h); g.closePath(); fl(g, grad(g, y - h, y + ry, tint(c, 0.95), tint(c, 0.68))); el(g, x, y - h, rx, ry); fl(g, grad(g, y - h - ry, y - h + ry, tint(top || c, 1.2), top || c)); };
  const leaf = (g, x, y, a, s, c) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(s * 0.25, -s * 0.55, s * 0.9, -s * 0.45, s, 0); g.bezierCurveTo(s * 0.9, s * 0.45, s * 0.25, s * 0.55, 0, 0); fl(g, c, 1); g.strokeStyle = 'rgba(220,255,200,.45)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(3, 0); g.lineTo(s * 0.9, 0); for (const k of [0.3, 0.55]) { g.moveTo(s * k, 0); g.lineTo(s * (k + 0.18), -s * 0.2); g.moveTo(s * k, 0); g.lineTo(s * (k + 0.18), s * 0.2); } g.stroke(); g.restore(); };
  function box(g, x, y) { const k = '#cf9f62';
    SH(g, x - 40, y - 8, 90, 46, 6);
    poly(g, [[x - 36, y - 24], [x + 36, y - 24], [x + 32, y - 46], [x - 32, y - 46]]); fl(g, grad(g, y - 46, y - 24, tint(k, 1.18), k));
    TOP(g, x - 36, y - 24, 72, 30, 2, k); rrp(g, x - 32, y - 21, 64, 25, 2); fl(g, grad(g, y - 21, y + 4, '#4f3519', '#8a6136'));
    poly(g, [[x - 36, y - 24], [x - 56, y - 16], [x - 56, y + 14], [x - 36, y + 4]]); fl(g, tint(k, 1.05)); poly(g, [[x + 36, y - 24], [x + 56, y - 16], [x + 56, y + 14], [x + 36, y + 4]]); fl(g, tint(k, 0.92));
    boxFront(g, x, y); }
  function basket(g, x, y) { SHE(g, x, y + 22, 46, 15);
    el(g, x, y - 12, 42, 18); fl(g, '#dcaa6c'); el(g, x, y - 12, 35, 13); fl(g, '#6e4a28', 1);
    U.blob(g, x - 10, y - 15, 16, 5, 0.3, 16); fl(g, '#8aa9c0', 1); U.blob(g, x + 13, y - 13, 13, 9, 0.3, 14); fl(g, '#ecc87e', 1);
    basketFront(g, x, y);
    poly(g, [[x + 14, y - 8], [x + 30, y - 2], [x + 34, y + 16], [x + 22, y + 18], [x + 18, y + 2], [x + 8, y - 4]]); fl(g, '#cc7152', 1); }
  function tree(g, x, y) { SHE(g, x, y + 8, 52, 20);
    drum(g, x, y, 48, 24, 10, '#d3bd99');
    const post = (px, y0, y1) => { rrp(g, px - 8, y1, 16, y0 - y1, 4); fl(g, grad(g, y1, y0, '#dcba7e', '#a98550')); g.strokeStyle = 'rgba(110,75,35,.55)'; g.lineWidth = 1.2; g.beginPath(); for (let yy = y1 + 5; yy < y0 - 2; yy += 5) { g.moveTo(px - 8, yy); g.quadraticCurveTo(px, yy + 4, px + 8, yy + 1); } g.stroke(); };
    post(x - 22, y - 10, y - 80); post(x + 24, y - 4, y - 46);
    TOP(g, x - 18, y - 42, 36, 12, 5, '#c9ae88'); FRONT(g, x - 18, y - 32, 36, 32, 5, '#c9ae88'); el(g, x, y - 15, 10, 11); fl(g, '#3a261a', 1);
    drum(g, x + 26, y - 46, 28, 14, 8, '#d3bd99'); post(x - 22, y - 80, y - 122);
    drum(g, x - 14, y - 122, 36, 18, 10, '#d3bd99'); el(g, x - 14, y - 132, 27, 12); g.strokeStyle = '#fbf2de'; g.lineWidth = 4; g.stroke(); }
  function tv(g, x, y) { SH(g, x - 100, y - 12, 210, 66, 8);
    for (const lx of [x - 88, x + 88]) LEG(g, lx, y + 36, 14, 12);
    TOP(g, x - 100, y - 18, 200, 30, 6, WD); FRONT(g, x - 100, y + 10, 200, 28, 5, WDF);
    for (const [dx, dw] of [[-94, 56], [38, 56]]) { rrp(g, x + dx, y + 15, dw, 19, 3); fl(g, '#c6956a', 1); el(g, x + dx + dw / 2, y + 24, 7, 3); fl(g, '#6e472f', 0.6); }
    rrp(g, x - 32, y + 15, 64, 19, 3); fl(g, '#4a2e1a', 1); rrp(g, x - 22, y + 23, 44, 8, 2); fl(g, '#d8d4cc', 0.8); el(g, x + 14, y + 27, 2, 2); g.fillStyle = '#6fb7e8'; g.fill();
    for (const sx of [x - 82, x + 82]) { TOP(g, sx - 15, y - 76, 30, 14, 4, '#a5744e'); FRONT(g, sx - 15, y - 64, 30, 62, 4, '#a5744e'); for (const [oy, r] of [[-48, 6], [-22, 10]]) { el(g, sx, y + oy, r, r); fl(g, '#34353a', 1); el(g, sx, y + oy, r * 0.4, r * 0.4); g.fillStyle = '#8b8e95'; g.fill(); } }
    TOP(g, x - 18, y - 12, 36, 12, 4, '#55565d');  FRONT(g, x - 7, y - 20, 14, 14, 2, '#55565d');
    TOP(g, x - 58, y - 100, 116, 9, 4, '#55565d'); rrp(g, x - 58, y - 94, 116, 76, 5); fl(g, '#34353b'); const sy = y - 88;
    rrp(g, x - 52, sy, 104, 64, 3); fl(g, grad(g, sy, sy + 64, '#8fd0dc', '#356f92'), 0.8); g.fillStyle = '#e3c98f'; g.fillRect(x - 52, sy + 53, 104, 11);
    for (const [fx, fy, s, d, c] of [[-14, 26, 1, 1, '#f08a3c'], [24, 16, 0.65, -1, '#f4c648'], [22, 40, 0.55, -1, '#e8697a']]) { g.save(); g.translate(x + fx, sy + fy); g.scale(s * d, s); poly(g, [[-12, 0], [-24, -10], [-24, 10]]); g.fillStyle = c; g.fill(); el(g, 0, 0, 17, 11); g.fill(); el(g, 9, -3, 2.4, 2.4); g.fillStyle = '#222'; g.fill(); g.restore(); }
    g.fillStyle = 'rgba(255,255,255,.14)'; poly(g, [[x - 52, sy], [x - 16, sy], [x - 40, sy + 64], [x - 52, sy + 64]]); g.fill(); }
  function shelf(g, x, y) { SH(g, x - 50, y - 8, 108, 34, 6);
    TOP(g, x - 56, y - 146, 112, 22, 6, WD); FRONT(g, x - 52, y - 126, 104, 146, 4, WDF);
    const r = U.rng(6); for (const by of [y - 84, y - 38, y + 8]) { rrp(g, x - 44, by - 38, 88, 38, 2); fl(g, '#4e3224', 0.8); for (let bx = x - 41; bx < x + 34;) { const bw = 7 + r() * 6, bh = 20 + r() * 13, c = ['#c46a5c', '#7f8fae', '#8fa77e', '#d3a04a', '#93677d', '#e3d3b6'][r() * 6 | 0]; if (r() < 0.84) { rrp(g, bx, by - bh, bw, bh, 1.5); fl(g, c, 0.8); g.fillStyle = 'rgba(255,244,215,.6)'; g.fillRect(bx + 1.5, by - bh + 5, bw - 3, 2.4); } bx += bw + 1; } TOP(g, x - 46, by - 2, 92, 8, 2, WD); }
    for (const lx of [x - 42, x + 42]) LEG(g, lx, y + 20, 9, 13);
    drum(g, x + 28, y - 136, 11, 5, 11, '#c9774a'); for (const [a, s] of [[-2.3, 20], [-1.6, 24], [-0.7, 21]]) leaf(g, x + 28, y - 148, a, s, '#5aa04c'); }
  function tank(g, x, y) { SH(g, x - 56, y - 6, 120, 46, 6);
    TOP(g, x - 62, y - 18, 124, 24, 5, WD); FRONT(g, x - 62, y + 4, 124, 38, 5, WDF); for (const dx of [-56, 4]) { rrp(g, x + dx, y + 10, 52, 26, 3); fl(g, '#c6956a', 1); el(g, x + (dx < 0 ? -12 : 12), y + 23, 2.6, 2.6); fl(g, '#e0c35a', 0.6); }
    TOP(g, x - 54, y - 86, 108, 18, 4, '#bfe6ee'); rrp(g, x - 54, y - 70, 108, 66, 3); fl(g, grad(g, y - 70, y - 4, '#90d3df', '#3f7f9e'));
    g.fillStyle = '#e3c98f'; g.fillRect(x - 52, y - 15, 104, 9);
    g.save(); g.beginPath(); g.rect(x - 52, y - 68, 104, 62); g.clip(); for (const [px, a, s] of [[-40, -1.7, 30], [-34, -1.4, 22], [36, -1.6, 34], [42, -1.9, 24]]) leaf(g, x + px, y - 10, a, s, '#4f9a62'); g.restore();
    TOP(g, x - 56, y - 90, 112, 20, 5, '#6a574c'); FRONT(g, x - 56, y - 74, 112, 8, 3, '#6a574c'); }
  function lamp(g, x, y) { SHE(g, x, y + 3, 24, 10); drum(g, x, y, 21, 10, 6, '#8a5c3e'); rrp(g, x - 3, y - 118, 6, 114, 3); fl(g, grad(g, y - 118, y, '#c6956a', '#7d5237'));
    const q = g.createRadialGradient(x, y - 116, 6, x, y - 116, 60); q.addColorStop(0, 'rgba(255,226,150,.5)'); q.addColorStop(1, 'rgba(255,226,150,0)'); g.fillStyle = q; el(g, x, y - 116, 60, 60); g.fill();
    g.beginPath(); g.moveTo(x - 18, y - 146); g.lineTo(x - 32, y - 106); g.ellipse(x, y - 106, 32, 12, 0, Math.PI, 0, true); g.lineTo(x + 18, y - 146); g.closePath(); fl(g, grad(g, y - 146, y - 96, '#fff4da', '#e6c486')); el(g, x, y - 146, 18, 7); fl(g, '#d4b074'); }
  function plant(g, x, y) { SHE(g, x, y + 4, 34, 14);
    poly(g, [[x - 26, y - 34], [x + 26, y - 34], [x + 18, y + 2], [x - 18, y + 2]]); fl(g, grad(g, y - 34, y + 2, '#d2835a', '#9c5232')); el(g, x, y + 2, 18, 6); g.fillStyle = '#9c5232'; g.fill(); drum(g, x, y - 34, 30, 12, 9, '#d98c5c'); el(g, x, y - 43, 24, 8.5); fl(g, '#4a2e1c', 0.8);
    const r = U.rng(8), L = []; for (let i = 0; i < 18; i++) L.push([-Math.PI * (i / 17) * 1.3 + 0.45 + (r() - 0.5) * 0.3, 32 + r() * 30, i % 3]);
    for (const [a, s, k] of L.sort((p, q) => Math.abs(q[0] + 1.57) - Math.abs(p[0] + 1.57))) { const sx = x + Math.cos(a) * s * 0.55, sy = y - 52 + Math.sin(a) * s * 0.8; g.strokeStyle = '#356b32'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y - 44); g.quadraticCurveTo(x + (sx - x) * 0.3, sy - 8, sx, sy); g.stroke(); leaf(g, sx, sy, a * 0.7 + (a < -1.57 ? -0.4 : 0.4) - 0.3, 24 + r() * 9, ['#3f8038', '#549a45', '#6db055'][k]); } }
  function bowl(g, x, y) { SHE(g, x, y + 5, 30, 12); drum(g, x, y, 28, 14, 13, '#6a9ccc'); el(g, x, y - 13, 21, 9.5); fl(g, '#5a3a20', 1); const r = U.rng(7); for (let i = 0; i < 24; i++) { const a = r() * TAU, d = Math.sqrt(r()); el(g, x + Math.cos(a) * d * 16, y - 14 + Math.sin(a) * d * 6 - (1 - d) * 4, 3.2, 2.4); fl(g, i % 3 ? '#b07a42' : '#d9a35f', 0.5); } }
  function fountain(g, x, y) { SHE(g, x, y + 6, 46, 20); drum(g, x, y, 42, 21, 15, '#cdd7de'); el(g, x, y - 15, 33, 15.5); fl(g, grad(g, y - 30, y, '#8fd0e6', '#4f9cc0'), 1); drum(g, x, y - 16, 7, 3.5, 20, '#cdd7de'); for (let i = 0; i < 5; i++) { const a = i * TAU / 5; el(g, x + Math.cos(a) * 5, y - 38 + Math.sin(a) * 2.6, 4.6, 2.8, a); fl(g, '#f6f8fa', 0.6); } el(g, x, y - 38.5, 3, 2); g.fillStyle = '#f6c445'; g.fill(); }
  function boxFront(g, x, y) { const k = '#cf9f62';
    FRONT(g, x - 36, y + 3, 72, 32, 2, '#e6b877');
    poly(g, [[x - 36, y + 3], [x + 36, y + 3], [x + 30, y + 14], [x - 30, y + 14]]); fl(g, tint(k, 1.12));
    g.fillStyle = 'rgba(245,235,200,.85)'; g.fillRect(x - 8, y + 4, 16, 30); g.strokeStyle = 'rgba(90,55,25,.75)'; g.lineWidth = 1.6; for (const px of [x - 22, x + 22]) { g.beginPath(); g.moveTo(px, y + 30); g.lineTo(px, y + 19); g.moveTo(px - 4, y + 23); g.lineTo(px, y + 18); g.lineTo(px + 4, y + 23); g.stroke(); }
  }
  function basketFront(g, x, y) {
    const wall = () => { g.beginPath(); g.moveTo(x - 42, y - 12); g.quadraticCurveTo(x - 40, y + 18, x - 30, y + 24); g.quadraticCurveTo(x, y + 38, x + 30, y + 24); g.quadraticCurveTo(x + 40, y + 18, x + 42, y - 12); g.ellipse(x, y - 12, 42, 18, 0, 0, Math.PI); g.closePath(); };
    wall(); fl(g, grad(g, y, y + 30, '#d6a263', '#9c6d3a')); g.save(); wall(); g.clip(); g.strokeStyle = 'rgba(105,62,25,.55)'; g.lineWidth = 1.5; for (let j = 2; j < 34; j += 8) { g.beginPath(); g.moveTo(x - 42, y - 8 + j); g.quadraticCurveTo(x, y + 16 + j, x + 42, y - 8 + j); g.stroke(); } g.beginPath(); for (let i = -36; i <= 36; i += 9) { g.moveTo(x + i, y); g.lineTo(x + i * 0.86, y + 34); } g.stroke(); g.restore();
  }
  function fireplace(g) {
    // sheepskin in front
    SHE(g, 0, 62, 96, 26); g.save(); g.translate(0, 56); g.scale(1.3, 0.55); U.blob(g, 0, 0, 74, 9, 0.18, 40); fl(g, '#d9cdb8'); g.restore();
    SH(g, -128, -20, 262, 56, 10);
    FRONT(g, -118, -150, 236, 156, 6, '#9a5a45');
    g.strokeStyle = 'rgba(40,15,10,.45)'; g.lineWidth = 1.6; g.beginPath(); for (let j = 0; j < 9; j++) { const yy = -144 + j * 17; g.moveTo(-117, yy); g.lineTo(117, yy); for (let i = -110 + (j % 2) * 18; i < 112; i += 36) { g.moveTo(i, yy); g.lineTo(i, yy + 17); } } g.stroke();
    g.beginPath(); g.moveTo(-66, 4); g.lineTo(-66, -62); g.bezierCurveTo(-66, -118, 66, -118, 66, -62); g.lineTo(66, 4); g.closePath(); fl(g, '#160b08', 2);
    // logs and flames
    for (const [lx, a] of [[-16, 0.22], [16, -0.2], [0, 0.02]]) { g.save(); g.translate(lx, -8); g.rotate(a); rr(g, -34, -7, 68, 13, 6); fl(g, '#5c3a22'); el(g, 33, -0.5, 5, 6.5); fl(g, '#a5744e', 0.7); g.restore(); }
    // hearth stone, mantel shelf and what lives on it
    TOP(g, -134, 2, 268, 28, 6, '#8d847c'); FRONT(g, -134, 26, 268, 14, 4, '#6f665f');
    TOP(g, -136, -186, 272, 28, 6, '#8a5c3e'); FRONT(g, -136, -162, 272, 18, 4, '#74492f');
    for (const [cx, h] of [[-112, 26], [-96, 18]]) { rr(g, cx - 5, -174 - h, 10, h, 3); fl(g, '#f0e2c4'); }
    rr(g, -46, -214, 40, 42, 3); fl(g, '#c9a25a'); rr(g, -41, -209, 30, 32, 2); fl(g, '#bfdce4', 0.8); poly(g, [[-36, -190], [-35, -204], [-30, -198], [-22, -198], [-17, -204], [-16, -190], [-26, -180]]); fl(g, '#e8954a', 0.8);
    el(g, 30, -190, 17, 17); fl(g, '#8a5c3e'); el(g, 30, -190, 12.5, 12.5); fl(g, '#f4ead2', 0.8); g.strokeStyle = '#3a2418'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, -198); g.lineTo(30, -190); g.lineTo(36, -187); g.stroke();
    poly(g, [[88, -190], [112, -190], [108, -172], [92, -172]]); fl(g, '#4f7d7a'); for (const [a, s] of [[-2.4, 22], [-1.6, 28], [-0.7, 23]]) { g.save(); g.translate(100, -190); g.rotate(a); el(g, s * 0.55, 0, s * 0.55, 6); fl(g, '#5aa04c', 0.8); g.restore(); }
    // log basket and poker beside it
    FRONT(g, 138, -14, 44, 40, 10, '#9c6d3a'); for (const [dx, dy] of [[150, -18], [168, -20], [159, -30]]) { el(g, dx, dy, 10, 9); fl(g, '#a5744e'); el(g, dx, dy, 4, 3.6); fl(g, '#7a5232', 0.6); }
    g.strokeStyle = '#2b2624'; g.lineWidth = 4; g.beginPath(); g.moveTo(-150, 24); g.lineTo(-150, -62); g.moveTo(-158, -62); g.lineTo(-142, -62); g.moveTo(-160, 26); g.lineTo(-140, 26); g.stroke();
  }
  function flames(g, t) {
    for (const [fx, h, c, p] of [[-24, 46, '#e8602a', 0], [22, 52, '#e8602a', 2], [0, 68, '#f08a2c', 4], [-10, 44, '#ffc044', 1], [13, 36, '#ffc044', 3], [0, 28, '#fff0a8', 5]]) { const k = Math.sin(t * 7 + p) * 5, hh = h + Math.sin(t * 9 + p * 2) * 7; g.beginPath(); g.moveTo(fx - 15, -10); g.bezierCurveTo(fx - 18, -10 - hh * 0.4, fx + k * 0.4 - 4, -10 - hh * 0.55, fx + k, -10 - hh); g.bezierCurveTo(fx + 5, -10 - hh * 0.55, fx + 19, -10 - hh * 0.4, fx + 15, -10); g.closePath(); g.fillStyle = c; g.fill(); }
    for (const [cx, h] of [[-112, 26], [-96, 18]]) { g.fillStyle = '#ffd36a'; el(g, cx, -179 - h + Math.sin(t * 8 + cx) * 0.8, 2.6, 5); g.fill(); }
  }

  // flat odds and ends on the boards (baked into the floor)
  const CLUTTER = {
    slippers(g) { for (const [x, a] of [[-14, -0.25], [14, 0.1]]) { g.save(); g.translate(x, 0); g.rotate(a); SHE(g, 0, 4, 14, 20); el(g, 0, 2, 12, 20); fl(g, '#8c5a6e'); el(g, 0, -7, 10.5, 9.5); fl(g, '#c99aa8'); el(g, 0, 8, 7, 9); fl(g, '#5c3446', 0.8); g.restore(); } },
    book(g) { SHE(g, 0, 8, 34, 15); poly(g, [[-34, -14], [0, -9], [0, 16], [-34, 11]]); fl(g, '#e9dcc0'); poly(g, [[34, -14], [0, -9], [0, 16], [34, 11]]); fl(g, '#f4e9d0'); g.strokeStyle = 'rgba(90,60,40,.45)'; g.lineWidth = 1; g.beginPath(); for (let j = -6; j < 9; j += 4) { g.moveTo(-28, j - 2); g.lineTo(-6, j + 1); g.moveTo(6, j + 1); g.lineTo(28, j - 2); } g.stroke(); g.strokeStyle = '#b8453c'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(8, 14, 5, 26); g.stroke(); },
    blanket(g) { SHE(g, 0, 10, 52, 26); U.blob(g, 0, 0, 40, 5, 0.34, 18); fl(g, '#8a4f45'); g.save(); U.blob(g, 0, 0, 40, 5, 0.34, 18); g.clip(); g.strokeStyle = 'rgba(240,215,170,.45)'; g.lineWidth = 5; for (let i = -70; i < 70; i += 17) { g.beginPath(); g.moveTo(i, -50); g.lineTo(i + 30, 50); g.stroke(); } g.restore(); g.strokeStyle = 'rgba(40,15,10,.4)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-24, -6); g.quadraticCurveTo(0, 12, 26, -2); g.moveTo(-16, 12); g.quadraticCurveTo(4, 22, 22, 14); g.stroke(); },
    mug(g) { SHE(g, 0, 12, 13, 6); g.strokeStyle = '#d8cdbb'; g.lineWidth = 3; g.beginPath(); g.arc(11, 3, 6, -1.4, 1.4); g.stroke(); poly(g, [[-11, -7], [11, -7], [9, 13], [-9, 13]]); fl(g, '#4f7d7a'); el(g, 0, -7, 11, 5.5); fl(g, '#6a9a96'); el(g, 0, -7, 8, 3.6); fl(g, '#5a3320', 0.6); },
    mags(g) { SHE(g, 0, 8, 30, 16); for (const [a, c] of [[-0.3, '#c46a5c'], [0.18, '#7f8fae'], [-0.04, '#e3d3b6']]) { g.save(); g.rotate(a); rr(g, -22, -15, 44, 30, 2); fl(g, c); g.fillStyle = 'rgba(60,35,25,.5)'; g.fillRect(-15, -9, 22, 4); g.fillRect(-15, 0, 30, 2.5); g.restore(); } },
  };
  // box: what the sprite covers; foot: the floor it blocks; r: its round clearance
  const PROPS = {
    fireplace: { box: [-166, -222, 188, 86], foot: [-160, -60, 182, 38], r: 150, draw: (g) => fireplace(g), live: flames },
    food: { box: [-34, -26, 38, 22], foot: [-28, -14, 28, 14], r: 32, draw: (g) => bowl(g, 0, 0) },
    fountain: { box: [-50, -52, 56, 30], foot: [-42, -22, 42, 20], r: 44, draw: (g) => fountain(g, 0, 0),
      live(g, t) { for (let i = 0; i < 3; i++) { const q = (t * 0.55 + i / 3) % 1; g.strokeStyle = `rgba(235,250,255,${0.8 * (1 - q)})`; g.lineWidth = 1.5; el(g, 0, -15, 9 + q * 22, 4 + q * 10); g.stroke(); }
        g.strokeStyle = 'rgba(225,248,255,.95)'; g.lineWidth = 2.4; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 3, -37); g.quadraticCurveTo(s * 14, -46, s * 20, -16); g.stroke(); const q = (t * 1.6 + s * 0.25 + 1) % 1; g.fillStyle = '#fff'; el(g, s * (3 + q * 17), -37 - Math.sin(q * Math.PI) * 7 + q * q * 21, 1.8, 1.8); g.fill(); } } },
    tree: { box: [-56, -150, 70, 38], foot: [-50, -22, 52, 28], r: 54, draw: (g) => tree(g, 0, 0),
      live(g, t) { const sw = Math.sin(t * 2.1) * 5; g.strokeStyle = '#fbf2de'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(18, -122); g.quadraticCurveTo(28 + sw * 0.5, -102, 28 + sw, -87); g.stroke(); el(g, 28 + sw, -80, 7, 7); fl(g, '#e4637f', 1); } },
    box: { box: [-62, -52, 66, 44], foot: [-44, -22, 44, 34], r: 48, draw: (g) => box(g, 0, 0), front: boxFront },
    basket: { box: [-50, -36, 56, 44], foot: [-42, -16, 42, 36], r: 44, draw: (g) => basket(g, 0, 0), front: basketFront },
    plant: { box: [-60, -122, 62, 22], foot: [-30, -14, 30, 16], r: 40, draw: (g) => plant(g, 0, 0) },
    armchair: { box: [-68, -134, 76, 78], foot: [-64, -22, 64, 66], r: 66, draw(g, seed) { const c = ['#d9a05a', '#8aa6c0', '#c98f9e'][seed % 3]; Furniture.sofa(g, -35, -36, 70, 52, c, 28); pillow(g, 0, -54, 19, '#8fb3a8'); } },
    shelf: { box: [-62, -178, 70, 38], foot: [-54, -10, 54, 28], r: 58, draw: (g) => shelf(g, 0, 0) },
    tank: { box: [-68, -94, 76, 54], foot: [-62, -16, 62, 42], r: 64, draw: (g) => tank(g, 0, 0),
      live(g, t) { for (const [y, sp, s, c, o] of [[-46, 0.55, 1, '#f08a3c', 0], [-30, 0.75, 0.8, '#f4c648', 2.1], [-56, 0.4, 0.65, '#e8697a', 4]]) { const a = t * sp + o, dir = Math.cos(a) >= 0 ? 1 : -1; g.save(); g.translate(Math.sin(a) * 30, y + Math.sin(a * 2.3) * 2); g.scale(s * dir, s); poly(g, [[-8, 0], [-17, -7], [-17, 7]]); g.fillStyle = c; g.fill(); el(g, 0, 0, 12, 7.5); g.fill(); el(g, 6, -2, 1.6, 1.6); g.fillStyle = '#222'; g.fill(); g.restore(); }
        g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 3; i++) { const q = (t * 0.35 + i / 3) % 1; el(g, 34 + Math.sin(q * 9) * 2, -14 - q * 50, 1.8, 1.8); g.fill(); } } },
    tv: { box: [-162, -162, 174, 90], foot: [-150, -18, 150, 75], r: 156, draw: (g) => { g.save(); g.scale(1.5, 1.5); tv(g, 0, 0); g.restore(); } },
    lamp: { box: [-62, -180, 62, 18], foot: [-22, -10, 22, 12], r: 26, draw: (g) => lamp(g, 0, 0) },
  };

  // ------------------------------------------------------------------ the mouse, feet on (0, 0)
  let mouseFur = null;
  function drawMouse(g2, x, y, s, pose, t, face) {
    const E2 = (a, b, rx, ry, r = 0) => { g2.beginPath(); g2.ellipse(a, b, rx, ry, r, 0, TAU); };
    const ink = (w = 0.9, c = 'rgba(70,40,35,.6)') => { g2.lineWidth = w; g2.strokeStyle = c; g2.lineCap = 'round'; g2.lineJoin = 'round'; g2.stroke(); };
    const fur = () => { if (!mouseFur) { mouseFur = g2.createLinearGradient(0, -18, 0, 2); mouseFur.addColorStop(0, '#c4bbb6'); mouseFur.addColorStop(1, '#8c8280'); } return mouseFur; };
    g2.save(); g2.translate(x, y); g2.scale(s * face, s);
    E2(0, 0, 17, 4); g2.fillStyle = 'rgba(55,25,8,.2)'; g2.fill();
    const up = pose === 'sit', st = Math.sin(t * 18), tw = Math.sin(t * 3);
    g2.beginPath(); g2.moveTo(-13, -4); g2.bezierCurveTo(-24, -1, -23, -13 + tw * 3, -34, -8 + tw * 4); ink(2.6, '#d99a9c'); ink(0.6, 'rgba(130,70,75,.5)');
    if (!up) for (const [fx, p] of [[-7, 1], [8, -1]]) { E2(fx + st * 3 * p, -1, 3.6, 1.8); g2.fillStyle = '#e9aeb0'; g2.fill(); ink(0.6); }
    g2.beginPath();
    if (up) { g2.moveTo(-14, -3); g2.bezierCurveTo(-16, -18, -2, -25, 6, -20); g2.bezierCurveTo(11, -14, 9, -4, 4, -1); g2.bezierCurveTo(-3, 1, -12, 1, -14, -3); }
    else { g2.moveTo(-14, -4); g2.bezierCurveTo(-13, -17, 3, -17, 9, -11); g2.bezierCurveTo(8, -3, 4, -1, -3, -1); g2.bezierCurveTo(-9, -1, -14, -1, -14, -4); }
    g2.closePath(); g2.fillStyle = fur(); g2.fill(); ink();
    E2(-5, -6, 6, 5); ink(0.7, 'rgba(70,40,35,.28)'); // haunch
    g2.save(); g2.translate(up ? 6 : 9, up ? -21 : -10); g2.rotate(up ? -0.15 : 0.08 + (pose === 'sniff' ? Math.sin(t * 9) * 0.06 : 0));
    E2(-3, -8, 5.4, 6); g2.fillStyle = '#9d928f'; g2.fill(); ink(); E2(-3, -7.6, 3.4, 4); g2.fillStyle = '#eab0b2'; g2.fill(); // far ear
    g2.beginPath(); g2.moveTo(-8, -3); g2.bezierCurveTo(-4, -10, 7, -6, 14, 1); g2.bezierCurveTo(10, 6, -2, 8, -8, 3); g2.closePath(); g2.fillStyle = fur(); g2.fill(); ink();
    E2(3.5, -8, 5.8, 6.4); g2.fillStyle = '#a89e9a'; g2.fill(); ink(); E2(3.5, -7.6, 3.8, 4.4); g2.fillStyle = '#f0bcbd'; g2.fill();
    E2(5, -1.2, 1.9, 2.1); g2.fillStyle = '#160e10'; g2.fill(); E2(4.4, -2, 0.7, 0.7); g2.fillStyle = '#fff'; g2.fill();
    E2(14, 1, 1.8, 1.6); g2.fillStyle = '#d97f88'; g2.fill();
    g2.beginPath(); for (const [a, b] of [[-4, -2], [0, 2], [5, 6]]) { g2.moveTo(11, 2); g2.quadraticCurveTo(17, a, 23, b); } ink(0.5, 'rgba(255,250,244,.85)');
    g2.restore();
    if (up) { g2.beginPath(); g2.moveTo(6, -12); g2.lineTo(16, -15); g2.lineTo(15, -6); g2.closePath(); g2.fillStyle = '#f4c84c'; g2.fill(); ink(); E2(12, -11, 1.4, 1.4); g2.fillStyle = '#d9a72e'; g2.fill(); for (const d of [0, 4]) { E2(7 + d * 0.6, -11 + d, 3, 2); g2.fillStyle = '#e9aeb0'; g2.fill(); ink(0.6); } for (const fx of [-7, 2]) { E2(fx, -1, 3.8, 1.9); g2.fillStyle = '#e9aeb0'; g2.fill(); ink(0.6); } }
    g2.restore();
  }

  function create() {
    const cache = new Map();
    // paint once into an offscreen canvas covering [l, t, r, b] around the floor anchor, at the render resolution
    const sprite = (key, l, t, r, b, scale, fn) => {
      let s = cache.get(key);
      if (!s) { const res = U.bgScale || 1, c = document.createElement('canvas'); c.width = Math.ceil((r - l) * scale * res); c.height = Math.ceil((b - t) * scale * res); const g = c.getContext('2d'); g.scale(scale * res, scale * res); g.translate(-l, -t); fn(g); s = { c, x: l * scale, y: t * scale, w: c.width / res, h: c.height / res }; cache.set(key, s); }
      return s;
    };
    const blit = (g, s, x, y, flip = 1, k = 1) => { g.save(); g.translate(x, y); g.scale(flip * k, k); g.drawImage(s.c, s.x, s.y, s.w, s.h); g.restore(); };
    // animated figures share one sheet each (a grid of frames, painted on first use), so no new canvases appear mid-run
    const cell = (g, key, i, n, [l, t, r, b], scale, x, y, flip, k, fn) => {
      let s = cache.get(key);
      if (!s) { const res = U.bgScale || 1, cw = Math.ceil((r - l) * scale * res), ch = Math.ceil((b - t) * scale * res), cols = Math.ceil(Math.sqrt(n)), c = document.createElement('canvas'); c.width = cw * cols; c.height = ch * Math.ceil(n / cols); s = { c, g: c.getContext('2d'), cw, ch, cols, res, done: new Set() }; cache.set(key, s); }
      const sx = (i % s.cols) * s.cw, sy = Math.floor(i / s.cols) * s.ch;
      if (!s.done.has(i)) { const q = s.g; q.save(); q.beginPath(); q.rect(sx, sy, s.cw, s.ch); q.clip(); q.translate(sx, sy); q.scale(scale * s.res, scale * s.res); q.translate(-l, -t); fn(q); q.restore(); s.done.add(i); }
      g.save(); g.translate(x, y); g.scale(flip * k, k); g.drawImage(s.c, sx, sy, s.cw, s.ch, l * scale, t * scale, s.cw / s.res, s.ch / s.res); g.restore();
    };
    return {
      cat(g, coat, anim, t, x, y, face = 1, k = 1, seed = 0, toy = false) { CatRig.draw(g, coat, anim, t, x, y, face, CAT_S * k, seed, toy); },
      dog(g, pose, phase, x, y, flip) {
        const [off, n] = DOG_FRAMES[pose], i = ((Math.round(phase / TAU * n) % n) + n) % n;
        cell(g, 'd', off + i, 32, [-78, -118, 72, 12], DOG_S, x, y, flip, 1, (q) => paintDog(q, pose, i / n * TAU));
      },
      prop(g, p, t) { const d = PROPS[p.kind], [l, tp, r, b] = d.box; blit(g, sprite(`p${p.kind}/${p.seed}`, l, tp, r, b, 1, (q) => d.draw(q, p.seed)), p.x, p.y); if (d.live) { g.save(); g.translate(p.x, p.y); d.live(g, t); g.restore(); } },
      // the near wall of a box or basket, painted over the cat sitting inside it
      propFront(g, p) { const d = PROPS[p.kind]; if (d.front) blit(g, sprite(`f${p.kind}`, -50, -16, 50, 40, 1, (q) => d.front(q, 0, 0)), p.x, p.y); },
      vacuum(g, v, t) {
        g.save(); g.translate(v.x, v.y);
        blit(g, sprite('vac', -54, -26, 62, 44, 1, (q) => { SHE(q, 0, 10, 50, 25); drum(q, 0, 8, 46, 27, 14, '#e6eaf0'); el(q, 0, -6, 34, 19); ln(q, 0.8); }), 0, 0);
        const a = v.a, bx = Math.cos(a), by = Math.sin(a);
        g.strokeStyle = 'rgba(70,70,82,.85)'; g.lineWidth = 1.5; g.lineCap = 'round'; for (const sd of [-0.7, 0.7]) { const x = Math.cos(a + sd) * 44, y = 10 + Math.sin(a + sd) * 25; g.beginPath(); for (let k = 0; k < 3; k++) { const q = t * 14 * Math.sign(sd) + k * TAU / 3; g.moveTo(x, y); g.lineTo(x + Math.cos(q) * 12, y + Math.sin(q) * 6); } g.stroke(); }
        g.strokeStyle = '#353a46'; g.lineWidth = 6; const m = Math.atan2(by, bx); g.beginPath(); g.ellipse(0, 1, 46, 27, 0, m - 1, m + 1); g.stroke(); // bumper on the side it drives towards
        el(g, -bx * 24, -7 - by * 12, 9, 5); g.fillStyle = '#3d4250'; g.fill(); el(g, -bx * 24 + Math.cos(t * 9) * 5, -7 - by * 12 + Math.sin(t * 9) * 2.5, 1.5, 1.5); g.fillStyle = '#ff5a5a'; g.fill();
        g.globalAlpha = 0.6 + Math.sin(t * 3) * 0.3; g.fillStyle = '#3fe0ff'; el(g, bx * 22, -7 + by * 11, 7, 2.6); g.fill(); g.globalAlpha = 1;
        g.restore();
      },
      mouse(g, mo) { const sp = Math.hypot(mo.vx, mo.vy); drawMouse(g, mo.x, mo.y + 4, 1.3, sp > 40 ? 'run' : 'sit', sp > 40 ? mo.ph / (sp > 220 ? 12 : 18) : mo.t, Math.cos(mo.a) < 0 ? -1 : 1); },
      hole(g, h) { const { x, y } = h; el(g, x, y, 24, 14); fl(g, '#7a4a26'); el(g, x, y + 1.5, 17, 9.5); g.fillStyle = grad(g, y - 8, y + 11, '#0c0604', '#2e1a0e'); g.fill(); g.fillStyle = '#d9a566'; for (let k = 0; k < 7; k++) { const a = k * 0.9; g.save(); g.translate(x + Math.cos(a) * 25, y + Math.sin(a) * 15); g.rotate(a); g.fillRect(-1, -1.3, 7, 2.6); g.restore(); } poly(g, [[x + 22, y + 15], [x + 36, y + 6], [x + 38, y + 17]]); fl(g, '#f2c545', 1); },
      yarn(g, y) { blit(g, sprite('y' + y.c1, -18, -18, 22, 24, 1, (q) => { shade(q, 3, y.r, y.r * 1.15, y.r * 0.45); const gr = q.createRadialGradient(-5, -6, 2, 0, 0, y.r + 2); gr.addColorStop(0, y.c2); gr.addColorStop(0.5, y.c1); gr.addColorStop(1, y.c1); el(q, 0, 0, y.r, y.r); fill(q, gr, 1); }), y.x, y.y);
        g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 1.3; for (let i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(y.x, y.y, y.r * 0.92, y.r * (0.2 + 0.25 * Math.abs(i)), y.rot + i * 0.9, 0, TAU); g.stroke(); } },
    };
  }

  window.CatsArt = { room, create, PROPS, CLUTTER, CAT_S, DOG_S };
})();

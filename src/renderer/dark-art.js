'use strict';
// DARKNESS tree art (window.DarkTrees): every tree is grown from its own seed (variant, silhouette, trunk, colours,
// details). treeShape gives the box that keeps it off icons; drawTree is deterministic and sets perch, gh and hole.
(function () {
  const TAU = Math.PI * 2, LX = -0.6, LY = -0.8;
  const pick = (r, a) => a[(r() * a.length) | 0];
  const R = (r, a, b) => a + r() * (b - a);
  // [dark, base, light, accent]
  const PAL = {
    rust: ['#241209', '#4a2412', '#73391a', '#a85a28'], crimson: ['#210c0d', '#46161a', '#6c2426', '#9c3a34'],
    ochre: ['#22180a', '#46320f', '#6f5018', '#a67a26'], olive: ['#16190b', '#2d3416', '#485222', '#727c36'],
    moss: ['#0d1710', '#1b2e1f', '#2c4730', '#4a6a46'], plum: ['#170f18', '#2f1e31', '#49304a', '#6e4a6a'],
    umber: ['#19120c', '#33251a', '#4f3a28', '#765a3e'], ash: ['#131414', '#282b2a', '#404542', '#667068'],
    teal: ['#0a1416', '#13282b', '#1f4042', '#376260'], blue: ['#0b1118', '#172230', '#25364a', '#40597a'],
    sage: ['#141a14', '#2a362a', '#44543e', '#6e825c'], gold: ['#261c08', '#503c0e', '#7e6016', '#bc9428']
  };
  const FOLIAGE = { oak: ['rust', 'crimson', 'ochre', 'olive', 'umber', 'plum', 'moss'], bushy: ['olive', 'moss', 'rust', 'sage', 'plum'], pine: ['moss', 'teal', 'blue', 'sage', 'ash'], willow: ['sage', 'ash', 'olive', 'teal'], birch: ['gold', 'ochre', 'rust', 'sage'], dead: ['ash', 'umber'] };
  const BARKS = [['#33271d', '#17100b', 'rgba(176,160,136,.55)'], ['#2c2620', '#141110', 'rgba(160,156,146,.5)'], ['#3a241a', '#1b0f0a', 'rgba(186,140,110,.5)'], ['#2a2a22', '#121310', 'rgba(140,156,120,.5)']];
  const VARIANTS = { oak: ['dome', 'wide', 'tall', 'split', 'lop'], bushy: ['multi', 'low'], pine: ['fir', 'spruce', 'scots', 'broken', 'ragged'], willow: ['curtain', 'lean', 'twin'], birch: ['single', 'clump'], dead: ['claw', 'snag', 'twin', 'bent'] };

  function treeShape(type, x, y, Ht, r, variant) {
    const v = variant || pick(r, VARIANTS[type]);
    const t = { type, v, x, y, Ht, lean: (r() - 0.5) * Ht * 0.14 };
    let hw, th, tw;
    if (type === 'oak') { th = Ht * R(r, 0.24, 0.34); tw = Ht * R(r, 0.068, 0.1); hw = Ht * ({ dome: 0.37, wide: 0.5, tall: 0.28, split: 0.45, lop: 0.42 })[v] * R(r, 0.94, 1.06); }
    if (type === 'bushy') { th = Ht * 0.16; tw = Ht * 0.075; hw = Ht * (v === 'low' ? 0.52 : 0.4); }
    if (type === 'pine') { th = Ht * (v === 'scots' ? 0.62 : R(r, 0.1, 0.2)); tw = Ht * (v === 'scots' ? 0.06 : 0.055); hw = Ht * ({ fir: R(r, 0.27, 0.32), spruce: R(r, 0.17, 0.2), scots: 0.31, broken: 0.27, ragged: 0.26 })[v]; }
    if (type === 'willow') { th = Ht * R(r, 0.34, 0.42); tw = Ht * 0.075; hw = Ht * R(r, 0.4, 0.47); if (v === 'lean') t.lean = (r() < 0.5 ? -1 : 1) * Ht * 0.13; }
    if (type === 'birch') { th = Ht * 0.45; tw = Ht * 0.042; hw = Ht * (v === 'clump' ? 0.33 : 0.26); }
    if (type === 'dead') { th = Ht * 0.42; tw = Ht * R(r, 0.08, 0.11); hw = Ht * 0.42; if (v === 'bent') t.lean = (r() < 0.5 ? -1 : 1) * Ht * 0.12; }
    t.th = th; t.tw = tw; t.hw = hw;
    const lw = Math.abs(t.lean); t.box = { x: x - hw - 10 - lw, y: y - Ht - 8, w: hw * 2 + 20 + lw * 2, h: Ht + 20 };
    return t;
  }

  function leaf(c, x, y, l, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(-l, 0); c.quadraticCurveTo(-l * 0.2, -l * 0.75, l, 0); c.quadraticCurveTo(-l * 0.2, l * 0.75, -l, 0); c.fill(); c.restore(); }

  // a tapered limb through points [x, y, width], filled, with a moonlit rim on the upper-left side
  function limb(c, pts, fill, rim, rw = 1.2) {
    const n = pts.length, A = [], B = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[Math.min(i + 1, n - 1)], o = pts[Math.max(i - 1, 0)], a = Math.atan2(q[1] - o[1], q[0] - o[0]); let nx = -Math.sin(a), ny = Math.cos(a); if (nx * LX + ny * LY < 0) { nx = -nx; ny = -ny; } A.push([p[0] + nx * p[2] / 2, p[1] + ny * p[2] / 2]); B.push([p[0] - nx * p[2] / 2, p[1] - ny * p[2] / 2]); }
    c.fillStyle = fill; c.beginPath(); A.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = n - 1; i >= 0; i--) c.lineTo(B[i][0], B[i][1]); c.closePath(); c.fill();
    U.circle(c, pts[n - 1][0], pts[n - 1][1], pts[n - 1][2] / 2); c.fill();
    if (rim) { c.strokeStyle = rim; c.lineWidth = rw; c.beginPath(); A.forEach((p, i) => { const x = p[0] * 0.86 + pts[i][0] * 0.14, y = p[1] * 0.86 + pts[i][1] * 0.14; i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.stroke(); }
  }
  // curved path from a to b, bowed sideways, width w0 -> w1
  function curve(r, ax, ay, bx, by, bow, w0, w1, wob = 0, n = 12) {
    const out = [], dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d, ph = r() * 9;
    for (let i = 0; i <= n; i++) { const f = i / n, o = Math.sin(f * Math.PI) * bow + Math.sin(f * 9 + ph) * wob * Math.sin(f * Math.PI); out.push([ax + dx * f + nx * o, ay + dy * f + ny * o, w0 + (w1 - w0) * f]); }
    return out;
  }

  // trunk: flared roots, bowed stem, bark furrows, and per-tree details (knots, moss, shelf fungi, a cobwebbed fork)
  function trunk(c, r, t, x, y, tx, ty, tw, bk, o = {}) {
    const [fill, dark, rim] = bk, bow = o.bow != null ? o.bow : R(r, -1, 1) * tw * 0.55, pts = curve(r, x, y - tw * 0.35, tx, ty, bow, tw * 1.12, tw * (o.top || 0.62), tw * 0.07);
    const nR = 3 + ((r() * 3) | 0);
    for (let i = 0; i < nR; i++) { const sd = i % 2 ? 1 : -1, len = tw * R(r, 0.8, 1.7), ex = x + sd * len, ey = y + R(r, -1, 4); limb(c, curve(r, x + sd * tw * 0.12, y - tw * R(r, 0.7, 1.2), ex, ey, -sd * tw * 0.3, tw * 0.5, 1.2, 0, 8), fill, i % 2 ? null : rim, 1); }
    limb(c, pts, fill, rim, 1.4);
    const at = (f) => pts[Math.round(U.clamp(f, 0, 1) * (pts.length - 1))];
    c.strokeStyle = dark; c.lineCap = 'round';
    for (let k = 0; k < 6; k++) { const o2 = R(r, -0.34, 0.42), f0 = R(r, 0, 0.6), f1 = f0 + R(r, 0.2, 0.45); c.lineWidth = R(r, 0.9, 1.8); c.beginPath(); for (let i = 0; i <= 5; i++) { const p = at(f0 + (f1 - f0) * i / 5), px = p[0] + o2 * p[2] + Math.sin(i * 2 + k) * 0.9, py = p[1]; i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
    if (r() < 0.55) { const p = at(R(r, 0.2, 0.55)), kx = p[0] + R(r, -0.15, 0.15) * p[2]; c.fillStyle = dark; U.ellipse(c, kx, p[1], tw * 0.14, tw * 0.2); c.fill(); c.strokeStyle = rim; c.lineWidth = 1; U.ellipse(c, kx, p[1], tw * 0.2, tw * 0.28); c.stroke(); }
    if (r() < 0.45) { for (let i = 0; i < 14; i++) { const p = at(R(r, 0, 0.35) * r()); c.fillStyle = r() < 0.6 ? 'rgba(66,92,48,.85)' : 'rgba(104,128,66,.8)'; U.ellipse(c, p[0] - p[2] * R(r, 0.1, 0.45), p[1] + R(r, -3, 3), R(r, 1.5, 3.6), R(r, 1, 2.6)); c.fill(); } }
    if (!o.noFungi && r() < 0.35) { const sd = r() < 0.5 ? -1 : 1, f = R(r, 0.15, 0.4), n = 2 + ((r() * 3) | 0); for (let i = 0; i < n; i++) { const p = at(f + i * 0.09), fx = p[0] + sd * p[2] * 0.48, s = tw * R(r, 0.18, 0.3) * (1 - i * 0.12); c.fillStyle = '#4a3420'; c.beginPath(); c.ellipse(fx, p[1], s * 1.25, s * 0.75, 0, 0, Math.PI); c.fill(); c.fillStyle = '#b08a58'; c.beginPath(); c.ellipse(fx, p[1], s * 1.25, s * 0.45, 0, Math.PI, 0); c.fill(); } }
    t._at = at; return pts;
  }

  // one leaf clump: scalloped leafy outline, three flat tones lit from the upper left, leaf-shaped texture
  function clump(c, r, cx, cy, rx, ry, pal, o = {}) {
    const [D, B, Lt, A] = pal, n = Math.max(9, Math.round((rx + ry) / 7.5)), rot = r() * TAU;
    const P = []; for (let i = 0; i < n; i++) { const a = rot + i / n * TAU, k = R(r, 0.82, 0.96); P.push([a, k]); }
    const path = (ox, oy, s) => { c.beginPath(); for (let i = 0; i <= n; i++) { const [a, k] = P[i % n], px = cx + ox + Math.cos(a) * rx * k * s, py = cy + oy + Math.sin(a) * ry * k * s; if (!i) c.moveTo(px, py); else { const am = a - Math.PI / n; c.quadraticCurveTo(cx + ox + Math.cos(am) * rx * 1.17 * s, cy + oy + Math.sin(am) * ry * 1.17 * s, px, py); } } c.closePath(); };
    for (const [a, k] of P) if (r() < 0.75) leaf(c, cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k, R(r, 4, 7), a + R(r, -0.7, 0.7) + (Math.sin(a) > 0.4 ? 0.5 : 0), D);
    c.fillStyle = D; path(0, 0, 1); c.fill(); c.save(); path(0, 0, 0.98); c.clip();
    c.fillStyle = B; path(LX * rx * 0.2, LY * ry * 0.22, 0.88); c.fill();
    c.fillStyle = Lt; path(LX * rx * 0.5, LY * ry * 0.52, 0.52); c.fill();
    const m = Math.round(rx * ry / 62);
    for (let i = 0; i < m; i++) { const a = r() * TAU, d = Math.sqrt(r()), u = Math.cos(a) * d, v = Math.sin(a) * d, lit = u * LX + v * LY, col = lit > 0.42 ? (r() < 0.3 ? A : Lt) : lit > -0.05 ? (r() < 0.65 ? Lt : B) : lit > -0.45 ? (r() < 0.6 ? B : D) : D; leaf(c, cx + u * rx, cy + v * ry, R(r, 3.2, 5.6), Math.PI / 2 + u * 0.9 + R(r, -0.6, 0.6), col === B && lit > 0.1 ? D : col); }
    c.restore();
    if (!o.noRim) for (let i = 0; i < 5; i++) { const a = R(r, 3.3, 4.7); leaf(c, cx + Math.cos(a) * rx * R(r, 0.7, 0.95), cy + Math.sin(a) * ry * R(r, 0.7, 0.95), R(r, 3, 5), r() * TAU, A); }
  }

  function hanging(c, r, x, y, len) { c.strokeStyle = 'rgba(120,134,108,.55)'; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const sx = x + (i - 1.5) * 3.4, l = len * R(r, 0.4, 1); c.lineWidth = R(r, 1, 2); c.beginPath(); c.moveTo(sx, y); c.quadraticCurveTo(sx + R(r, -4, 4), y + l * 0.5, sx + R(r, -3, 3), y + l); c.stroke(); } }

  function broadleaf(c, r, t, pal, bk) {
    const { x, y, Ht, th, tw, hw, lean, v } = t, bushy = t.type === 'bushy';
    const crownBot = y - th, crownTop = y - Ht, ch = crownBot - crownTop, cx = x + lean * 0.7;
    // clump layout: [u (-1..1 across), w (0 top .. 1 bottom), size]
    const J = (u, w, s) => [u + R(r, -0.09, 0.09), w + R(r, -0.06, 0.06), s * R(r, 0.86, 1.14)];
    let L;
    if (v === 'dome') L = [J(0, 0.2, 0.46), J(-0.45, 0.38, 0.44), J(0.45, 0.36, 0.44), J(-0.62, 0.68, 0.37), J(0.63, 0.7, 0.37), J(-0.2, 0.62, 0.48), J(0.25, 0.66, 0.46), J(0, 0.85, 0.34)];
    if (v === 'wide') L = [J(-0.05, 0.24, 0.34), J(-0.45, 0.32, 0.31), J(0.4, 0.3, 0.33), J(-0.74, 0.6, 0.27), J(0.75, 0.57, 0.27), J(-0.32, 0.64, 0.32), J(0.15, 0.58, 0.35), J(0.48, 0.8, 0.25), J(-0.55, 0.85, 0.2)];
    if (v === 'tall') L = [J(0.05, 0.12, 0.45), J(-0.32, 0.3, 0.52), J(0.34, 0.36, 0.5), J(-0.1, 0.5, 0.62), J(0.36, 0.63, 0.48), J(-0.38, 0.69, 0.5), J(0.02, 0.84, 0.48)];
    if (v === 'split') L = [J(-0.45, 0.17, 0.35), J(-0.7, 0.42, 0.29), J(-0.34, 0.46, 0.33), J(0.5, 0.33, 0.35), J(0.73, 0.57, 0.27), J(0.34, 0.6, 0.31), J(-0.6, 0.68, 0.23), J(0.04, 0.77, 0.23)];
    if (v === 'lop') { const s = r() < 0.5 ? -1 : 1; L = [J(0.26 * s, 0.2, 0.43), J(0.62 * s, 0.4, 0.35), J(-0.1 * s, 0.34, 0.38), J(0.5 * s, 0.7, 0.35), J(0.08 * s, 0.62, 0.42), J(-0.55 * s, 0.6, 0.23), J(-0.72 * s, 0.8, 0.16), J(0.72 * s, 0.86, 0.2)]; }
    if (v === 'multi') L = [J(-0.35, 0.24, 0.43), J(0.34, 0.2, 0.4), J(-0.62, 0.62, 0.35), J(0.62, 0.58, 0.36), J(0, 0.5, 0.48), J(-0.28, 0.82, 0.32), J(0.34, 0.82, 0.3)];
    if (v === 'low') L = [J(0, 0.28, 0.35), J(-0.45, 0.45, 0.32), J(0.46, 0.42, 0.33), J(-0.74, 0.74, 0.25), J(0.75, 0.72, 0.25), J(-0.2, 0.74, 0.33), J(0.28, 0.76, 0.31)];
    const C = L.map(([u, w, s]) => { const rx = Math.min(hw * s * 1.08, hw * 0.9), ry = Math.min(rx * R(r, 0.7, 0.86), ch * 0.34); return { x: cx + U.clamp(u * hw, -(hw - rx * 1.02), hw - rx * 1.02), y: U.clamp(crownTop + w * ch, crownTop + ry * 1.06, crownBot + ry * 0.2), rx, ry }; });
    const forkY = y - th * (bushy ? 0.35 : 0.82), fx = x + lean * 0.35;
    if (v === 'multi') { for (const s of [-1, 0, 1]) limb(c, curve(r, x + s * tw * 0.5, y, cx + s * hw * 0.42, y - th - ch * R(r, 0.3, 0.55), -s * tw * 1.2, tw * 0.75, tw * 0.2, 1.5), bk[0], bk[2]); trunk(c, r, t, x, y, fx, forkY, tw * 1.1, bk, { noFungi: true }); }
    else trunk(c, r, t, x, y, fx, forkY, tw, bk);
    // boughs reach into the clumps, seen below the crown and through its gaps
    C.slice().sort((a, b) => Math.abs(b.x - cx) - Math.abs(a.x - cx)).slice(0, 5).forEach((k) => { const bend = (k.x < fx ? 1 : -1) * R(r, 4, 14); limb(c, curve(r, fx, forkY + R(r, -2, 8), k.x, k.y + k.ry * 0.15, bend, tw * R(r, 0.42, 0.56), tw * 0.13, 2), bk[0], bk[2], 1); });
    const alt = r() < 0.4 ? PAL[pick(r, FOLIAGE[t.type])] : pal; // some trees are caught turning colour
    if (v !== 'split') { const mx = C.reduce((s, k) => s + k.x, 0) / C.length, my = C.reduce((s, k) => s + k.y, 0) / C.length; for (const k of C) clump(c, r, (k.x + mx) / 2, (k.y + my) / 2, k.rx * 0.82, k.ry * 0.82, [pal[0], pal[0], pal[1], pal[1]], { noRim: true }); }
    else for (const s of [-1, 1]) { const g = C.filter((k) => (k.x - cx) * s > hw * 0.15), mx = g.reduce((s, k) => s + k.x, 0) / g.length, my = g.reduce((s, k) => s + k.y, 0) / g.length; for (const k of g) clump(c, r, (k.x + mx) / 2, (k.y + my) / 2, k.rx * 0.8, k.ry * 0.8, [pal[0], pal[0], pal[1], pal[1]], { noRim: true }); }
    C.sort((a, b) => a.y - b.y).forEach((k, i) => clump(c, r, k.x, k.y, k.rx, k.ry, i % 3 === 1 ? alt : pal));
    if (r() < 0.4) { const k = C[C.length - 1 - ((r() * 2) | 0)]; hanging(c, r, k.x, k.y + k.ry * 0.75, Ht * 0.13); }
    for (let i = 0; i < 4; i++) leaf(c, x + R(r, -hw * 0.7, hw * 0.7), y + R(r, -2, 7), R(r, 3.5, 5.5), r() * TAU, i % 2 ? pal[3] : pal[2]);
    const top = C[0]; t.perch = [top.x + top.rx * 0.2, top.y - top.ry * 0.82];
  }

  function pine(c, r, t, pal, bk) {
    const { x, y, Ht, th, tw, hw, lean, v } = t, [D, B, Lt, A] = pal;
    if (v === 'scots') {
      const topY = y - Ht * 0.86, tx = x + lean;
      trunk(c, r, t, x, y, tx, topY, tw * 1.05, BARKS[2], { bow: R(r, -1, 1) * tw * 1.4, top: 0.34, noFungi: true });
      for (let i = 0; i < 3; i++) { const p = t._at(R(r, 0.45, 0.68)), s = i % 2 ? 1 : -1; limb(c, curve(r, p[0], p[1], p[0] + s * R(r, 14, 30), p[1] - R(r, -4, 10), s * 4, tw * 0.22, 1.2), bk[0], null); }
      const pads = [[R(r, -0.2, 0.2), 0.1, 0.55], [-0.52, 0.2, 0.43], [0.5, 0.26, 0.46], [0, 0.3, 0.62], [R(r, -0.6, 0.6), 0.44, 0.34]];
      for (const [u, w, s] of pads.sort((a, b) => a[1] - b[1])) { const rx = hw * s * R(r, 0.88, 1.08), px = tx + U.clamp(u * hw, -(hw - rx), hw - rx), py = y - Ht + w * Ht + rx * 0.1; limb(c, curve(r, t._at(1 - w * 0.6)[0], py + 14, px, py + 3, 3, tw * 0.28, 1.5), bk[0], bk[2], 1); clump(c, r, px, Math.max(py, y - Ht + rx * 0.4), rx, rx * 0.36, pal); }
      t.perch = [tx + hw * 0.2, y - Ht + hw * 0.1]; return;
    }
    const n = v === 'spruce' ? 8 + ((r() * 3) | 0) : v === 'ragged' ? 6 + ((r() * 2) | 0) : 5 + ((r() * 3) | 0), broken = v === 'broken', ragged = v === 'ragged';
    const apex = y - Ht * (broken ? 0.84 : 1), base = y - th, H = base - apex;
    trunk(c, r, t, x, y, x + lean, broken ? y - Ht * 0.98 : apex + H * 0.2, tw * 1.05, bk, { bow: R(r, -0.3, 0.3) * tw, top: 0.16, noFungi: r() < 0.5 });
    if (broken) { const tx = x + lean, ty = y - Ht * 0.98; c.fillStyle = bk[0]; c.beginPath(); c.moveTo(tx - 4, ty + 14); c.lineTo(tx - 2, ty - 1); c.lineTo(tx + 1, ty + 9); c.lineTo(tx + 4, ty + 3); c.lineTo(tx + 4, ty + 16); c.fill(); }
    for (let k = 0; k < n; k++) {
      const f = k / n, yb = base - f * H * 0.86, step = H / n, yt = k === n - 1 && !broken ? apex : yb - step * (ragged ? 1.35 : v === 'spruce' ? 2.3 : 2);
      const cx = x + lean * (0.15 + f * 0.85), w = hw * (1 - f * (broken ? 0.62 : 0.84)) * R(r, 0.86, 1.04), wl = w * (ragged ? R(r, 0.45, 1) : R(r, 0.84, 1)), wr = w * (ragged ? R(r, 0.45, 1) : R(r, 0.84, 1));
      const topY = Math.max(yt, apex), sh = yb - topY, nb = 3 + ((r() * 3) | 0) + (w > 50 ? 1 : 0);
      const tips = []; for (let i = 0; i <= nb; i++) { const u = i / nb * 2 - 1; tips.push([cx + (u < 0 ? u * wl : u * wr), yb + Math.abs(u) * step * 0.18 + R(r, -4, 6) - (1 - Math.abs(u)) * 3]); }
      const shape = () => { c.beginPath(); c.moveTo(cx + lean * 0.06, topY); c.quadraticCurveTo(cx + wr * 0.26, yb - sh * 0.4, tips[nb][0], tips[nb][1]); for (let i = nb - 1; i >= 0; i--) { const p = tips[i + 1], q = tips[i], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; c.quadraticCurveTo(mx + (p[0] - mx) * 0.2, my - step * R(r0, 0.32, 0.5), q[0], q[1]); } c.quadraticCurveTo(cx - wl * 0.26, yb - sh * 0.4, cx + lean * 0.06, topY); c.closePath(); };
      const sd = (r() * 1e6) | 0; let r0 = U.rng(sd); const draw = (col) => { r0 = U.rng(sd); shape(); c.fillStyle = col; };
      draw(D); c.fill(); c.save(); shape(); c.clip();
      c.fillStyle = B; c.beginPath(); c.moveTo(cx + w * 0.12, topY - 4); c.quadraticCurveTo(cx + w * 0.2, yb - sh * 0.4, cx + w * 0.35, yb - 2); c.lineTo(cx - wl * 1.2, yb + 4); c.lineTo(cx - wl, topY); c.closePath(); c.fill();
      // needle sprays fanning down and out along each bough
      c.lineCap = 'round';
      for (const [px, py] of tips) { const side = (px - cx) / (w || 1), col = side < -0.3 ? Lt : side < 0.35 ? B : D; for (let j = 0; j < 9; j++) { const q = R(r, 0.15, 1), bx = cx + (px - cx) * q, by = topY + (py - topY) * (0.25 + q * 0.75), s = R(r, 5, 10); c.strokeStyle = r() < 0.16 && side < 0 ? A : r() < 0.7 ? col : (col === D ? B : Lt); c.lineWidth = R(r, 1, 1.8); c.beginPath(); c.moveTo(bx - side * 2, by - s * 0.8); c.quadraticCurveTo(bx + side * s * 0.3, by - s * 0.2, bx + side * s * 0.9 + R(r, -2, 2), by + s * 0.35); c.stroke(); } }
      c.restore();
      c.strokeStyle = Lt; c.lineWidth = 1.2; c.beginPath(); c.moveTo(cx + lean * 0.06, topY); c.quadraticCurveTo(cx - wl * 0.26, yb - sh * 0.4, tips[0][0], tips[0][1]); c.stroke();
      if (ragged && r() < 0.3) hanging(c, r, tips[1][0], tips[1][1] - 4, 22);
    }
    if (r() < 0.55) for (let i = 0; i < 3; i++) { const px = x + lean * 0.4 + R(r, -hw * 0.45, hw * 0.45), py = base - H * R(r, 0.08, 0.4); c.fillStyle = '#4a321e'; U.ellipse(c, px, py + 5, 2.6, 5.4); c.fill(); c.fillStyle = '#80603c'; U.ellipse(c, px - 0.8, py + 3.5, 1.2, 2.6); c.fill(); }
    t.perch = broken ? [x + lean, y - Ht * 0.985] : [x + lean * 0.8 + hw * 0.3, base - H * 0.52];
  }

  function willow(c, r, t, pal, bk) {
    const { x, y, Ht, th, tw, hw, lean, v } = t, [D, B, Lt, A] = pal;
    const cx = x + lean * 0.8, top = y - Ht, fy = y - th * 0.9;
    const L = [[-0.55, 0.23, 0.42], [0.52, 0.2, 0.43], [0, 0.11, 0.5], [-0.25, 0.3, 0.44], [0.3, 0.33, 0.42]].map(([u, w, s]) => { const rx = hw * s * R(r, 0.84, 1.1); return { x: cx + U.clamp((u + R(r, -0.09, 0.09)) * hw, -(hw - rx), hw - rx), y: top + Math.max(w * R(r, 0.8, 1.3) * Ht, rx * 0.8), rx, ry: rx * R(r, 0.56, 0.68) }; });
    const strands = (k, front) => { const n = Math.round(k.rx / (front ? 3.6 : 3)); for (let i = 0; i < n; i++) { const f = (i + r() * 0.7) / n, u = f * 2 - 1, sx = k.x + u * k.rx * 0.95, sy = k.y + k.ry * (front ? 0.15 : -0.05) + R(r, -4, 5), len = Math.min(y - Ht * R(r, 0.04, 0.24) - sy, Ht * R(r, 0.18, 0.5) * (1 - Math.pow(Math.abs(u), 3) * 0.35)); if (len < 8) continue; if (front && Math.abs(sx - (x + lean * 0.4)) < tw * 0.9 && r() < 0.8) continue;
      const col = !front ? D : u < -0.15 ? (r() < 0.55 ? Lt : B) : u < 0.45 ? (r() < 0.6 ? B : Lt) : (r() < 0.55 ? B : D), sw = u * 7 + R(r, -5, 5), ex = U.clamp(sx + sw * 0.6, cx - hw, cx + hw);
      c.strokeStyle = col; c.lineWidth = 1; c.beginPath(); c.moveTo(sx, sy); c.quadraticCurveTo(sx + sw, sy + len * 0.45, ex, sy + len); c.stroke();
      for (let d = 0.1; d < 1; d += 7 / len) { const q = 1 - d, px = q * q * sx + 2 * q * d * (sx + sw) + d * d * ex, py = sy + 2 * q * d * len * 0.45 + d * d * len; leaf(c, px + (r() < 0.5 ? -1.6 : 1.6), py, R(r, 3.6, 5.4) * (1 - d * 0.35), Math.PI / 2 + R(r, -0.5, 0.5), front && r() < 0.05 ? A : col); } } };
    for (const k of L) strands(k, false);
    if (v === 'twin') { for (const s of [-1, 1]) trunk(c, r, t, x + s * tw * 0.55, y + s, cx + s * hw * 0.33, top + Ht * 0.25, tw * 0.72, bk, { bow: -s * tw * 1.3, top: 0.4 }); }
    else trunk(c, r, t, x, y, x + lean * 0.45, fy, tw, bk, { bow: (lean > 0 ? 1 : -1) * tw * R(r, 0.2, 0.7) });
    for (const k of L) limb(c, curve(r, x + lean * 0.35, fy + 8, k.x, k.y, (k.x < cx ? 1 : -1) * 10, tw * 0.36, tw * 0.12, 2), bk[0], bk[2], 1);
    L.sort((a, b) => a.y - b.y).forEach((k) => { clump(c, r, k.x, k.y, k.rx, k.ry, pal); strands(k, true); });
    t.perch = [L[0].x + L[0].rx * 0.15, L[0].y - L[0].ry * 0.85];
  }

  function birch(c, r, t, pal) {
    const { x, y, Ht, tw, hw, lean, v } = t, pale = ['#8d8d80', '#2a2a24', 'rgba(228,230,214,.75)'];
    const stems = v === 'clump' ? [[-1.1, -0.45, 0.9], [1.1, 0.5, 0.82], [0, 0.04, 1]] : [[0, 0, 1]];
    const tops = [];
    for (const [o, spread, hk] of stems) {
      const bx = x + o * tw * 0.8, tx = x + lean + spread * hw * R(r, 0.75, 0.9), ty = y - Ht * 0.9 * hk, pts = curve(r, bx, y, tx, ty, R(r, -1, 1) * tw * 2, tw * (v === 'clump' ? 0.9 : 1.2), tw * 0.2, tw * 0.3, 16);
      limb(c, pts, pale[0], pale[2], 1.3);
      c.fillStyle = pale[1]; for (let i = 0; i < 16; i++) { const p = pts[(r() * 13) | 0], w = p[2] * R(r, 0.25, 0.85), s = r() < 0.5 ? -1 : 1; U.ellipse(c, p[0] + s * (p[2] - w) * 0.5, p[1] + R(r, -6, 6), w * 0.5, R(r, 0.8, 2)); c.fill(); }
      c.beginPath(); c.moveTo(bx - pts[0][2] * 0.75, y + 2); c.lineTo(bx, y - tw * R(r, 1.2, 2.2)); c.lineTo(bx + pts[0][2] * 0.75, y + 2); c.fill();
      tops.push(pts);
    }
    const C = [];
    for (const pts of tops) { const e = pts[16]; C.push([e[0], e[1], 0.5], [e[0] - hw * 0.28, e[1] + hw * 0.22, 0.34], [e[0] + hw * 0.26, e[1] + hw * 0.3, 0.32]); for (const i of v === 'clump' ? [11, 13] : [8, 10, 12, 14]) { const p = pts[i], s = (i / 1) % 4 < 2 ? -1 : 1, ex = p[0] + s * hw * R(r, 0.3, 0.7), ey = p[1] - R(r, 4, 24); limb(c, curve(r, p[0], p[1], ex, ey, s * -6, p[2] * 0.4, 1, 2, 8), '#4a4a40', null); C.push([ex, ey, R(r, 0.3, 0.44)], [(ex + p[0]) / 2, ey - R(r, -4, 12), R(r, 0.2, 0.3)]); } }
    for (const [px, py, s] of C.sort((a, b) => a[1] - b[1])) { const rx = hw * s * R(r, 0.85, 1.1), ry = rx * R(r, 0.62, 0.85); clump(c, r, U.clamp(px, x + lean - hw + rx * 1.1, x + lean + hw - rx * 1.1), Math.max(py, y - Ht + ry * 1.1), rx, ry, pal); }
    for (let i = 0; i < 9; i++) leaf(c, x + R(r, -hw * 0.8, hw * 0.8), y + R(r, -2, 8), R(r, 3, 5), r() * TAU, i % 2 ? pal[3] : pal[2]);
    const hi = C[0]; t.perch = [hi[0], Math.max(hi[1] - hw * 0.25, y - Ht + 4)];
  }

  function dead(c, r, t, bk) {
    const { x, y, Ht, th, tw, hw, lean, v } = t, limbs = [];
    const inX = (px) => U.clamp(px, x - hw - Math.abs(lean), x + hw + Math.abs(lean)), inY = (py) => Math.max(py, y - Ht);
    const grow = (sx, sy, a, len, w, d) => { len = Math.min(len, Math.max(8, (sy - (y - Ht)) * 0.92 / Math.max(0.35, -Math.sin(a)))); const pts = []; let px = sx, py = sy, aa = a; const kink = 3 + ((r() * 5) | 0); for (let i = 0; i <= 10; i++) { if (i) { aa += (r() - 0.5) * 0.3 - (aa + Math.PI / 2) * 0.025 + (i === kink ? R(r, -0.6, 0.6) : 0); px = inX(px + Math.cos(aa) * len / 10); py = inY(py + Math.sin(aa) * len / 10); } pts.push([px, py, Math.max(0.8, w * (1 - i / 10 * 0.82))]); } limbs.push(pts); limb(c, pts, bk[0], bk[2], 1);
      if (d > 0) { for (const i of [4 + ((r() * 2) | 0), 7 + ((r() * 2) | 0)]) { const p = pts[i], s = r() < 0.5 ? -1 : 1; grow(p[0], p[1], aa + s * R(r, 0.6, 1.15), len * R(r, 0.32, 0.55), p[2] * 0.62, d - 1); } const e = pts[10]; grow(e[0], e[1], aa + R(r, -0.5, 0.5), len * 0.36, e[2], 0); } return pts; };
    const jag = (px, py, w) => { c.fillStyle = bk[0]; c.beginPath(); c.moveTo(px - w / 2, py + 4); for (let i = 0; i <= 4; i++) c.lineTo(px - w / 2 + w * i / 4, py - (i % 2 ? R(r, 10, 24) : R(r, 0, 6))); c.lineTo(px + w / 2, py + 4); c.fill(); c.fillStyle = '#6a5236'; U.ellipse(c, px, py + 2, w * 0.26, 3); c.fill(); };
    let main;
    if (v === 'claw') { const tx = x + lean * 0.5, ty = y - th; main = trunk(c, r, t, x, y, tx, ty, tw, bk, { top: 0.7 }); const n = 3 + ((r() * 2) | 0); for (let i = 0; i < n; i++) grow(tx + (i - n / 2) * 2, ty + R(r, -2, 12), -Math.PI / 2 + (i / (n - 1) - 0.5) * 1.9 + R(r, -0.2, 0.2), Ht * R(r, 0.3, 0.46), tw * R(r, 0.4, 0.56), 1); }
    if (v === 'snag') { const tx = x + lean * 0.5, ty = y - Ht * R(r, 0.6, 0.74); main = trunk(c, r, t, x, y, tx, ty, tw * 1.2, bk, { top: 0.74, bow: R(r, -0.4, 0.4) * tw }); jag(tx, ty, tw * 0.88); const s = r() < 0.5 ? -1 : 1; let p = t._at(0.62); grow(p[0], p[1], -Math.PI / 2 + s * 1.05, Ht * 0.4, tw * 0.55, 1); p = t._at(0.84); grow(p[0], p[1], -Math.PI / 2 - s * 0.9, Ht * 0.22, tw * 0.36, 1); }
    if (v === 'twin') { const fy = y - Ht * 0.16; main = trunk(c, r, t, x, y, x, fy, tw * 1.15, bk, { top: 0.9, noFungi: true }); for (const s of [-1, 1]) { const ex = x + s * hw * R(r, 0.32, 0.46), ey = y - Ht * (s < 0 ? R(r, 0.62, 0.74) : R(r, 0.5, 0.62)), pts = curve(r, x + s * tw * 0.2, fy + 6, ex, ey, -s * tw * R(r, 0.9, 1.6), tw * 0.72, tw * 0.36, tw * 0.3); limb(c, pts, bk[0], bk[2], 1.2); grow(ex, ey, -Math.PI / 2 + s * R(r, 0.1, 0.45), Ht * 0.3, tw * 0.36, 1); const p = pts[6]; grow(p[0], p[1], -Math.PI / 2 + s * R(r, 0.9, 1.3), Ht * 0.22, tw * 0.28, 1); } }
    if (v === 'bent') { const s = Math.sign(lean), tx = x + lean * 1.2, ty = y - Ht * 0.7; main = trunk(c, r, t, x, y, tx, ty, tw, bk, { bow: s * tw * 1.9, top: 0.44 }); grow(tx, ty, -Math.PI / 2 + s * 1.2, Ht * 0.3, tw * 0.42, 1); grow(tx, ty, -Math.PI / 2 - s * 0.15, Ht * 0.32, tw * 0.34, 1); const p = t._at(0.55); grow(p[0], p[1], -Math.PI / 2 - s * 1.15, Ht * 0.34, tw * 0.42, 1); }
    for (const pts of limbs) { const [px, py] = pts[10]; if (r() < 0.12) leaf(c, px, py + 5, 4, Math.PI / 2, r() < 0.5 ? '#8a4a1e' : '#565348'); if (r() < 0.1) hanging(c, r, pts[5][0], pts[5][1], Ht * 0.12); }
    if (r() < 0.6) { const l = limbs[0], o = l[4], p = l[7], gx = o[0], gy = o[1], a0 = Math.atan2(p[1] - o[1], p[0] - o[0]), sd = Math.cos(a0) > 0 ? -1 : 1, rad = U.clamp(Ht * 0.09, 14, 28); c.strokeStyle = 'rgba(200,205,215,.3)'; c.lineWidth = 0.7;
      const sp = [0, 1, 2, 3, 4].map((i) => a0 + sd * i * 0.42);
      for (const a of sp) { c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + Math.cos(a) * rad, gy + Math.sin(a) * rad); c.stroke(); }
      for (const k of [0.4, 0.68, 0.95]) { c.beginPath(); sp.forEach((a, i) => { const px = gx + Math.cos(a) * rad * k, py = gy + Math.sin(a) * rad * k; if (!i) c.moveTo(px, py); else { const m = a - sd * 0.21; c.quadraticCurveTo(gx + Math.cos(m) * rad * k * 0.78, gy + Math.sin(m) * rad * k * 0.78, px, py); } }); c.stroke(); } }
    const hp = t._at(R(r, 0.45, 0.62)); t.hole = [hp[0], v === 'twin' ? y - Ht * 0.09 : hp[1], tw];
    if (v === 'twin') t.hole[0] = x;
    c.fillStyle = '#050403'; U.ellipse(c, t.hole[0], t.hole[1], tw * 0.19, tw * 0.3); c.fill(); c.strokeStyle = bk[2]; c.lineWidth = 1.4; U.ellipse(c, t.hole[0], t.hole[1], tw * 0.24, tw * 0.36); c.stroke();
    const l = limbs.slice().sort((p, q) => p[6][1] - q[6][1]).find((p) => p[6][1] > y - Ht + 24) || limbs[0]; t.perch = [l[6][0], l[6][1] - 3];
  }

  function drawTree(c, t, noShadow) {
    const r = U.rng(t.seed + 3), { x, y, Ht, th, tw, hw, lean, type } = t;
    const pal = PAL[t.palName || pick(r, FOLIAGE[type])], bk = pick(r, BARKS);
    c.save(); c.lineCap = c.lineJoin = 'round';
    if (!noShadow) { c.fillStyle = 'rgba(0,0,0,.4)'; const w = type === 'dead' ? hw * 0.5 : hw * 0.92; U.ellipse(c, x + Ht * 0.13, y + 3, w, Ht * (type === 'dead' ? 0.035 : 0.07), -0.08); c.fill(); }
    if (type === 'oak' || type === 'bushy') broadleaf(c, r, t, pal, bk);
    if (type === 'pine') pine(c, r, t, pal, bk);
    if (type === 'willow') willow(c, r, t, pal, bk);
    if (type === 'birch') birch(c, r, t, pal);
    if (type === 'dead') dead(c, r, t, bk);
    const p = t._at ? t._at(0.3) : null; t.gh = p && type !== 'birch' ? [p[0], y - th * 0.45, tw * 0.9] : [x, y - Math.min(th, Ht * 0.3) * 0.45, tw * 1.2];
    delete t._at;
    c.restore();
  }

  window.DarkTrees = { treeShape, drawTree, VARIANTS, FOLIAGE };
})();

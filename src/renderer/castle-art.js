'use strict';
// Painter for the Mega Castle backdrop, "Storm Coast": teal thunderheads split by a gold horizon, stars and a pale moon,
// a sea between wooded headlands and a long arched causeway out to a beacon tower. Painted ONCE into the cached
// backdrop by modes/castle.js; nothing here runs per frame.
const CastleArt = (() => {
  const TW = Math.PI * 2;
  function kit(g, W, H, seed) {
    const r = U.rng(seed), u = H / 1080, rnd = (a, b) => a + r() * (b - a);
    const poly = (c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
    const vgrad = (y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
    const band = (y0, y1, stops) => { g.fillStyle = vgrad(y0, y1, stops); g.fillRect(0, y0, W, y1 - y0); };
    const disc = (c, x, y, q) => { g.fillStyle = c; U.circle(g, x, y, q); g.fill(); };
    const jag = (a, b, rough, depth = 5) => { if (!depth) return [a, b]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2 + rnd(-0.4, 0.4) * len * rough, (a[1] + b[1]) / 2 + rnd(-0.6, 0.6) * len * rough]; return jag(a, m, rough, depth - 1).concat(jag(m, b, rough, depth - 1).slice(1)); };
    // faceted alpine summit: lit face, shadow face split by a crooked spine, snow with long tongues running down gullies
    const peak = (cx, top, base, wl, wr, c, light = 1, snow = 0.55) => {
      const apex = [cx, top], L = jag(apex, [cx - wl, base], 0.13), R = jag(apex, [cx + wr, base], 0.13);
      const spine = jag(apex, [cx - light * (wl + wr) * 0.06, base], 0.2);
      const body = L.slice().reverse().concat(R.slice(1));
      const dark = (light > 0 ? L : R).concat(spine.slice().reverse());
      const hgt = base - top;
      const sn = []; const n = 22, x0 = cx - wl, x1 = cx + wr;
      for (let i = 0; i <= n; i++) { const x = U.lerp(x0, x1, i / n), near = 1 - Math.abs(x - cx) / Math.max(wl, wr); sn.push([x + rnd(-8, 8) * u, top + hgt * snow * (i % 2 ? rnd(0.85, 1.35) : rnd(0.35, 0.65)) * (0.55 + near * 0.55)]); }
      const cap = [[x0 - 20, top - 20]].concat(sn, [[x1 + 20, top - 20]]);
      const clipTo = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); };
      poly(c.lit, body); poly(c.shade, dark);
      g.save(); clipTo(body); poly(c.snow, cap);
      g.save(); clipTo(dark); poly(c.snowShade, cap); g.restore();
      // rock ribs breaking the snow, and thin snow streaks below it
      for (let i = 0; i < 26; i++) { const f = rnd(0.12, 0.95), side = r() < 0.5 ? -1 : 1, x = cx + side * rnd(0.04, 0.8) * (side < 0 ? wl : wr) * f, y = top + hgt * f, len = rnd(0.05, 0.16) * hgt, inSnow = f < snow * 0.8, isDark = side === -light;
        poly(inSnow ? (isDark ? c.shade : c.lit) : (isDark ? c.snowShade : c.snow), [[x, y], [x + side * len * 0.55, y + len], [x + side * len * 0.18, y + len * 0.55]]); }
      g.restore();
      g.strokeStyle = c.rim; g.lineWidth = 1.8 * u; g.lineJoin = 'round'; g.beginPath(); const lit = light > 0 ? R : L; lit.slice(0, Math.ceil(lit.length * 0.6)).forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    };
    const mist = (y, h, rgb, a) => band(y - h, y + h * 0.6, [[0, `rgba(${rgb},0)`], [0.62, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]);
    const cloud = (x, y, len, th, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - len / 2, y); g.bezierCurveTo(x - len * 0.2, y - th, x + len * 0.1, y - th * 0.4, x + len / 2, y - th * 0.1); g.bezierCurveTo(x + len * 0.18, y + th * 0.25, x - len * 0.15, y + th * 0.55, x - len / 2, y); g.fill(); };
    const moon = (x, y, q, face, mare, glow) => { U.glow(g, x, y, q * 3.4, glow, 0.5); U.glow(g, x, y, q * 1.6, glow, 0.45); disc(face, x, y, q); g.save(); U.circle(g, x, y, q); g.clip();
      for (const [a, b, s] of [[-0.35, -0.25, 0.3], [-0.12, -0.05, 0.22], [0.3, -0.42, 0.16], [0.34, 0.2, 0.27], [0.12, 0.3, 0.18], [-0.45, 0.42, 0.12], [-0.62, 0.08, 0.13], [0.65, -0.1, 0.11], [-0.1, 0.62, 0.15]]) { g.fillStyle = mare; g.beginPath(); for (let i = 0; i <= 14; i++) { const an = i / 14 * TW, d = s * q * rnd(0.72, 1.18); g.lineTo(x + a * q + Math.cos(an) * d, y + b * q + Math.sin(an) * d * 0.85); } g.fill(); }
      for (let i = 0; i < 26; i++) { const an = r() * TW, d = Math.sqrt(r()) * q * 0.9, s = rnd(0.015, 0.05) * q, cx = x + Math.cos(an) * d, cy = y + Math.sin(an) * d; disc(mare, cx, cy, s); disc('rgba(255,255,255,.35)', cx + s * 0.25, cy + s * 0.3, s * 0.6); }
      const sh = g.createRadialGradient(x + q * 0.3, y - q * 0.3, q * 0.35, x, y, q); sh.addColorStop(0, 'rgba(60,90,160,0)'); sh.addColorStop(1, 'rgba(60,90,160,.32)'); g.fillStyle = sh; g.fillRect(x - q, y - q, q * 2, q * 2); g.restore(); };
    const win = (x, y, w, h) => { U.glow(g, x + w / 2, y + h / 2, h * 3, 'rgba(255,185,90,A)', 0.4); g.fillStyle = '#ffcf7a'; g.fillRect(x, y, w, h); };
    const ridgeY = (pts, x) => { const f = x / W; let i = 0; while (i < pts.length - 2 && f > pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1], t = U.clamp((f - a[0]) / (b[0] - a[0]), 0, 1); return H * U.lerp(a[1], b[1], t * t * (3 - 2 * t)); };
    // a fir standing on (x, y): trunk into the ground, the lowest boughs sweeping down to it
    const pine = (x, y, h, col) => { const w = h * 0.3; poly(col, [[x - h * 0.035, y + 2 * u], [x - h * 0.02, y - h * 0.3], [x + h * 0.02, y - h * 0.3], [x + h * 0.035, y + 2 * u]]);
      for (let j = 0; j < 4; j++) { const f = j / 4, ty = y - h * (0.06 + f * 0.62), ww = w * (1 - f * 0.68), tip = ty - h * 0.34; poly(col, [[x - ww, ty], [x, tip], [x + ww, ty], [x + ww * 0.4, ty - h * 0.03], [x, ty + h * 0.02], [x - ww * 0.45, ty - h * 0.03]]); } };
    // a wooded headland: smooth ground through [xFrac, yFrac] points; every fir is rooted on or below its surface
    // (on a slope the base follows the LOWER side of the tree, so no side hangs in the air)
    const wood = (pts, ground, tree, size, rows, gaps = []) => {
      const ln = []; for (let x = -10; x <= W + 10; x += 4) ln.push([x, ridgeY(pts, x)]); poly(ground, [[-10, H]].concat(ln, [[W + 10, H]]));
      for (let row = 0; row < rows; row++) for (let x = -10; x < W + 10; x += size * u * rnd(0.28, 0.62)) { if (gaps.some(([a, b]) => x > a * W && x < b * W)) continue; if (Math.sin(x / (90 * u) + row * 2.3) + Math.sin(x / (37 * u) + row) > 1.05) continue;
        const h = size * u * rnd(0.55, 1.25) * (1 + row * 0.1), s = h * 0.24, foot = Math.max(ridgeY(pts, x - s), ridgeY(pts, x), ridgeY(pts, x + s));
        pine(x, foot + h * 0.04 + (row * size * 0.62 + rnd(0, 5)) * u, h, tree); }
    };
    return { r, u, rnd, poly, vgrad, band, disc, jag, peak, mist, cloud, moon, win, wood };
  }
  function paint(g, W, H) {
    const k = kit(g, W, H, 58), { u, r, rnd, poly, band, jag, mist, peak, cloud, moon, wood, win } = k, ly = H * 0.7;
    band(0, ly, [[0, '#061018'], [0.35, '#0f2c3a'], [0.62, '#245660'], [0.8, '#5c9088'], [0.92, '#e8bc72'], [1, '#ffdf9c']]);
    // stars: as plentiful as the old night sky, fading into the glow at the horizon; the moon and clouds cover them
    for (let i = 0; i < W * H / 2600; i++) { const s = r(), x = r() * W, y = r() * H * 0.62; g.fillStyle = `rgba(255,255,${220 + r() * 35 | 0},${(0.25 + r() * 0.7) * Math.min(1, (H * 0.62 - y) / (H * 0.24))})`; g.fillRect(x, y, s < 0.1 ? 2 : 1, s < 0.1 ? 2 : 1); }
    moon(W * 0.62, H * 0.2, H * 0.085, '#e8fff2', 'rgba(130,180,170,.45)', 'rgba(170,235,215,A)');
    // flat-bottomed storm cumulus: a billowed top, a straight shadowed base, a lit rim underneath
    const heap = (cx, base, w, h, c, hi, rim) => { const top = [[cx - w / 2, base]]; const n = 9; for (let i = 0; i < n; i++) { const f = (i + 0.5) / n; top.push([cx - w / 2 + f * w + rnd(-0.03, 0.03) * w, base - h * Math.pow(Math.sin(f * Math.PI), 0.8) * rnd(0.45, 1)]); } top.push([cx + w / 2, base]);
      const trace = (dy, k) => { g.beginPath(); g.moveTo(top[0][0], base + dy); for (let i = 1; i < top.length; i++) { const [ax, ay] = top[i - 1], [bx, by] = top[i]; g.quadraticCurveTo((ax + bx) / 2 - (by - ay) * 0.15, Math.min(ay, by) - h * 0.22 * k + dy, bx, by + dy); } g.quadraticCurveTo(cx, base + h * 0.1 + dy, top[0][0], base + dy); g.closePath(); };
      g.fillStyle = rim; trace(4 * u, 1); g.fill(); g.fillStyle = hi; trace(0, 1); g.fill(); g.save(); trace(0, 1); g.clip(); g.translate(w * 0.025, h * 0.14); g.fillStyle = c; trace(0, 1); g.fill(); g.restore();
      for (let i = 0; i < 4; i++) cloud(cx + rnd(-0.45, 0.45) * w, base + rnd(0, 0.18) * h, w * rnd(0.35, 0.7), h * 0.055, c); };
    heap(W * 0.1, H * 0.3, W * 0.42, H * 0.2, '#0e2531', '#173642', '#2f6a6c'); heap(W * 0.92, H * 0.35, W * 0.4, H * 0.23, '#102a36', '#1b3e49', '#4a8478'); heap(W * 0.36, H * 0.49, W * 0.34, H * 0.13, '#1c4650', '#2a5a60', '#d8aa6c'); heap(W * 0.7, H * 0.56, W * 0.26, H * 0.085, '#2a5a5e', '#3d6e6c', '#f0c47c'); heap(W * 0.48, H * 0.09, W * 0.55, H * 0.07, '#0a1a23', '#102732', '#1c424a');
    // one forked bolt far out to sea
    { const bolt = jag([W * 0.375, H * 0.5], [W * 0.41, ly], 0.22, 5); g.strokeStyle = 'rgba(190,255,235,.35)'; g.lineWidth = 6 * u; U.poly(g, bolt, false); g.stroke(); g.strokeStyle = '#eafff6'; g.lineWidth = 1.8 * u; U.poly(g, bolt, false); g.stroke(); }
    const far = { lit: '#4f8080', shade: '#3a686e', snow: '#6c9a8e', snowShade: '#447276', rim: 'rgba(255,224,160,.6)' };
    for (const [x, t, l, q] of [[0.03, 0.55, 320, 300], [0.19, 0.64, 220, 200], [0.86, 0.6, 260, 260], [1.0, 0.53, 280, 220]]) peak(W * x, H * t, ly, l * u, q * u, far, x < 0.5 ? 1 : -1, 0.2);
    band(ly, H, [[0, '#d2ac6e'], [0.08, '#4d8380'], [0.4, '#16414c'], [1, '#07171f']]);
    for (let i = 0; i < 520; i++) { const y = ly + Math.pow(r(), 1.4) * (H - ly); g.fillStyle = r() < 0.4 ? `rgba(255,220,150,${rnd(0.1, 0.45)})` : `rgba(140,210,200,${rnd(0.08, 0.3)})`; g.fillRect(r() * W, y, rnd(10, 46) * u, 1.4 * u); }
    mist(ly + 6 * u, H * 0.035, '230,215,170', 0.35);
    // causeway: from the left headland to a beacon rock, solid at both ends
    const y0 = ly - 36 * u, ax = W * 0.07, bx = W * 0.49;
    poly('#1d434c', [[ax, y0], [bx, y0], [bx, y0 + 12 * u], [ax, y0 + 12 * u]]);
    for (let x = ax; x < bx - 10; x += 52 * u) { poly('#1d434c', [[x, y0], [x + 12 * u, y0], [x + 14 * u, ly + 14 * u], [x - 2 * u, ly + 14 * u]]); g.strokeStyle = '#1d434c'; g.lineWidth = 5 * u; g.beginPath(); g.arc(x + 32 * u, y0 + 36 * u, 24 * u, Math.PI, 0); g.stroke(); }
    poly('#173841', jag([bx - 12 * u, y0], [bx - 56 * u, ly + 22 * u], 0.2, 4).reverse().concat(jag([bx + 56 * u, y0], [bx + 104 * u, ly + 22 * u], 0.2, 4)));
    poly('#1d434c', [[bx + 6 * u, y0], [bx + 12 * u, y0 - 130 * u], [bx + 40 * u, y0 - 130 * u], [bx + 46 * u, y0]]); poly('#12303a', [[bx + 2 * u, y0 - 130 * u], [bx + 26 * u, y0 - 180 * u], [bx + 50 * u, y0 - 130 * u]]); U.glow(g, bx + 26 * u, y0 - 112 * u, 90 * u, 'rgba(255,200,110,A)', 0.7); win(bx + 21 * u, y0 - 120 * u, 10 * u, 14 * u); win(bx + 23 * u, y0 - 70 * u, 5 * u, 9 * u);
    wood([[0, 0.65], [0.1, 0.67], [0.15, 0.69], [0.17, 0.74], [0.5, 1.1], [1, 1.1]], '#12303a', '#0e2832', 24, 3, [[0.18, 1]]);
    wood([[0, 1.1], [0.72, 1.1], [0.82, 0.8], [0.9, 0.73], [1, 0.7]], '#0d252f', '#0a1f28', 30, 3, [[0, 0.8]]);
  }
  return { paint };
})();

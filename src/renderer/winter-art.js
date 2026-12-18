'use strict';
// Painters for the Winter Night backdrop: polar dusk, crescent moon, faceted summits, a far castle across its gorge,
// the viaduct over a mirror lake. Painted ONCE into offscreen canvases by modes/winter.js; nothing here runs per frame.
const WinterArt = (() => {
  const TW = Math.PI * 2;
  function kit(g, W, H, seed) {
    const r = U.rng(seed), u = H / 1080, rnd = (a, b) => a + r() * (b - a);
    const poly = (c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
    const vgrad = (y0, y1, stops) => { const l = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
    const band = (y0, y1, stops) => { g.fillStyle = vgrad(y0, y1, stops); g.fillRect(0, y0, W, y1 - y0); };
    const disc = (c, x, y, q) => { g.fillStyle = c; U.circle(g, x, y, q); g.fill(); };
    // jagged line between two points (midpoint displacement)
    const jag = (a, b, rough, depth = 5) => { if (!depth) return [a, b]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2 + rnd(-0.4, 0.4) * len * rough, (a[1] + b[1]) / 2 + rnd(-0.6, 0.6) * len * rough]; return jag(a, m, rough, depth - 1).concat(jag(m, b, rough, depth - 1).slice(1)); };
    const stars = (n, maxY) => { for (let i = 0; i < n; i++) { const s = r(); g.fillStyle = `rgba(${s > 0.9 ? '255,225,190' : '230,240,255'},${rnd(0.2, 0.9)})`; g.fillRect(r() * W, Math.pow(r(), 1.4) * maxY, s < 0.94 ? 1.2 : 2.2, s < 0.94 ? 1.2 : 2.2); } };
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
    const pine = (x, y, h, col, snow) => { const w = h * 0.3; for (let k = 0; k < 4; k++) { const f = k / 4, ty = y - h * (0.1 + f * 0.62), ww = w * (1 - f * 0.68), tip = ty - h * 0.34; poly(col, [[x - ww, ty], [x, tip], [x + ww, ty], [x + ww * 0.4, ty - h * 0.03], [x, ty + h * 0.02], [x - ww * 0.45, ty - h * 0.03]]); if (snow) poly(snow, [[x, tip], [x + ww * 0.72, ty - h * 0.08], [x + ww * 0.2, ty - h * 0.1], [x, tip + h * 0.09]]); } };
    // a wooded ridge: smooth ground through [xFrac, yFrac] points, pines packed along and below it
    const ridgeY = (pts, x) => { const f = x / W; let i = 0; while (i < pts.length - 2 && f > pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1], t = U.clamp((f - a[0]) / (b[0] - a[0]), 0, 1); return H * U.lerp(a[1], b[1], t * t * (3 - 2 * t)); };
    const wood = (pts, ground, tree, snow, size, rows, gaps = []) => {
      const ln = []; for (let x = -10; x <= W + 10; x += 12) ln.push([x, ridgeY(pts, x)]); poly(ground, [[-10, H]].concat(ln, [[W + 10, H]]));
      for (let k = 0; k < rows; k++) for (let x = -10; x < W + 10; x += size * u * rnd(0.28, 0.62)) { if (gaps.some(([a, b]) => x > a * W && x < b * W)) continue; if (Math.sin(x / (90 * u) + k * 2.3) + Math.sin(x / (37 * u) + k) > 1.05) continue; pine(x, ridgeY(pts, x) + (k * size * 0.62 + rnd(-4, 5)) * u, size * u * rnd(0.55, 1.25) * (1 + k * 0.1), tree, r() < 0.55 ? snow : null); }
    };
    const mist = (y, h, rgb, a) => band(y - h, y + h * 0.6, [[0, `rgba(${rgb},0)`], [0.62, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]);
    const cloud = (x, y, len, th, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(x - len / 2, y); g.bezierCurveTo(x - len * 0.2, y - th, x + len * 0.1, y - th * 0.4, x + len / 2, y - th * 0.1); g.bezierCurveTo(x + len * 0.18, y + th * 0.25, x - len * 0.15, y + th * 0.55, x - len / 2, y); g.fill(); };
    const win = (x, y, w, h) => { U.glow(g, x + w / 2, y + h / 2, h * 3, 'rgba(255,185,90,A)', 0.4); g.fillStyle = '#ffcf7a'; g.fillRect(x, y, w, h); };
    return { r, u, rnd, poly, vgrad, band, disc, jag, stars, peak, pine, ridgeY, wood, mist, cloud, win };
  }

  function duskSky(g, W, H, k, mx, my, mq) {
    const { u, band, cloud, disc } = k;
    band(0, H, [[0, '#0b0f31'], [0.22, '#232763'], [0.42, '#59488c'], [0.57, '#b46a92'], [0.68, '#f09c82'], [0.76, '#ffd29a'], [1, '#ffd29a']]);
    k.stars(650, H * 0.34);
    const x = W * mx, y = H * my, q = H * mq;
    U.glow(g, x - q * 0.4, y, q * 3, 'rgba(255,215,200,A)', 0.4); disc('rgba(150,135,190,.22)', x, y, q);
    g.save(); g.beginPath(); g.arc(x, y, q, Math.PI * 0.5, Math.PI * 1.5); g.bezierCurveTo(x - q * 0.62, y - q * 0.85, x - q * 0.62, y + q * 0.85, x, y + q); g.closePath(); g.fillStyle = '#fff0dd'; g.fill(); g.clip(); for (const [a, b, s] of [[-0.78, -0.2, 0.13], [-0.7, 0.28, 0.1], [-0.55, -0.62, 0.09], [-0.85, 0.08, 0.06], [-0.5, 0.7, 0.11]]) disc('rgba(220,180,175,.55)', x + a * q, y + b * q, s * q); g.restore();
    for (const [cx, cy, l, t, c] of [[0.18, 0.2, 0.34, 15, 'rgba(150,95,160,.55)'], [0.35, 0.29, 0.4, 20, 'rgba(235,130,150,.6)'], [0.62, 0.38, 0.3, 14, 'rgba(255,165,145,.7)'], [0.86, 0.33, 0.36, 22, 'rgba(180,100,150,.6)'], [0.08, 0.43, 0.3, 18, 'rgba(255,175,140,.65)'], [0.76, 0.47, 0.24, 9, 'rgba(255,215,165,.8)'], [0.42, 0.51, 0.34, 12, 'rgba(255,200,160,.65)'], [0.56, 0.14, 0.2, 8, 'rgba(120,90,160,.5)']]) { cloud(W * cx, H * cy, W * l, t * u, c); cloud(W * (cx + 0.07), H * cy + t * u * 0.9, W * l * 0.55, t * u * 0.5, c); }
  }

  const DUSK_FAR = { lit: '#c98a9e', shade: '#8a6a9c', snow: '#ffd3c4', snowShade: '#b295c0', rim: 'rgba(255,240,215,.9)' };
  const DUSK_MID = { lit: '#75588e', shade: '#433a70', snow: '#f0b6bc', snowShade: '#7a6ca4', rim: 'rgba(255,225,205,.85)' };

  // the castle from A, small and hazy on a distant crag, with a thread of road bridge beside it
  function farKeep(g, k, cx, cy, s, ground, dir = 1) {
    const { u, poly } = k, v = u * s;
    const crag = (x0, x1, top, wl, wr) => poly('#6b5288', k.jag([x0, top], [x0 - wl, ground], 0.13, 5).reverse().concat(k.jag([x1, top], [x1 + wr, ground], 0.13, 5)));
    // the road bridge: drawn first, piers running all the way down, so both crags close over its ends
    const X = (d) => cx + dir * d * v, deck = cy + 2 * v, n = 3, from = 40, to = 250, span = (to - from) / n;
    g.fillStyle = '#4a3a70'; g.beginPath(); g.moveTo(X(from), deck); g.lineTo(X(to), deck); g.lineTo(X(to), ground);
    for (let i = n - 1; i >= 0; i--) { const p = X(from + i * span + 7), q = X(from + (i + 1) * span - 7), r = Math.abs(q - p) / 2; g.lineTo(q, ground); g.lineTo(q, deck + 12 * v + r); g.ellipse((p + q) / 2, deck + 12 * v + r, r, r, 0, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : 0, true); g.lineTo(p, ground); }
    g.lineTo(X(from), ground); g.closePath(); g.fill();
    g.strokeStyle = '#f3c0c2'; g.lineWidth = 3 * v; g.beginPath(); g.moveTo(X(from), deck); g.lineTo(X(to), deck); g.stroke();
    for (let d = 78; d < 215; d += 27) k.win(X(d) - 1.5 * v, deck - 7 * v, 3 * v, 4 * v);
    // the far side of the gorge: a broad summit of its own, with the gatehouse the road runs into
    const side = (x0, x1, top, near, away) => crag(x0, x1, top, dir > 0 ? near : away, dir > 0 ? away : near);
    const e0 = Math.min(X(215), X(292)), e1 = Math.max(X(215), X(292));
    side(e0, e1, cy + 4 * v, 62 * v, 200 * v);
    poly('#f3c0c2', [[e0, cy + 4 * v], [e1, cy + 4 * v], [e1 + 12 * v, cy + 18 * v], [(e0 + e1) / 2, cy + 11 * v], [e0 - 5 * v, cy + 16 * v]]);
    const gx = X(250) - 15 * v; g.fillStyle = '#4a3a70'; g.fillRect(gx, cy - 40 * v, 30 * v, 46 * v); g.fillStyle = '#8a6798'; g.fillRect(gx, cy - 40 * v, 12 * v, 46 * v);
    poly('#3c3064', [[gx - 5 * v, cy - 40 * v], [gx + 15 * v, cy - 80 * v], [gx + 35 * v, cy - 40 * v]]); poly('#ffd8cc', [[gx + 15 * v, cy - 80 * v], [gx - 5 * v, cy - 40 * v], [gx + 13 * v, cy - 43 * v]]);
    k.win(gx + 12 * v, cy - 31 * v, 5 * v, 8 * v); g.fillStyle = '#251c48'; g.beginPath(); g.moveTo(gx + 8 * v, deck); g.lineTo(gx + 8 * v, cy - 9 * v); g.arc(gx + 15 * v, cy - 9 * v, 7 * v, Math.PI, 0); g.lineTo(gx + 22 * v, deck); g.fill();
    // the castle's own crag, steep on the gorge side
    crag(cx - 62 * v, cx + 62 * v, cy, dir > 0 ? 210 * v : 105 * v, dir > 0 ? 105 * v : 210 * v);
    poly('#8d6a9c', [[cx + 4 * v, cy], [cx - 62 * v, cy], [cx - 120 * v, cy + 100 * v], [cx - 30 * v, cy + 60 * v]]);
    poly('#f3c0c2', [[cx - 62 * v, cy], [cx + 62 * v, cy], [cx + 70 * v, cy + 12 * v], [cx + 20 * v, cy + 7 * v], [cx - 40 * v, cy + 18 * v]]);
    const stone = '#4a3a70', lit = '#8a6798';
    const tower = (x, w, h, roof = 1) => { g.fillStyle = stone; g.fillRect(x, cy - h, w, h + 3 * v); g.fillStyle = lit; g.fillRect(x, cy - h, w * 0.4, h + 3 * v); poly('#3c3064', [[x - 3 * v, cy - h], [x + w / 2, cy - h - w * 2.1 * roof], [x + w + 3 * v, cy - h]]); poly('#ffd8cc', [[x + w / 2, cy - h - w * 2.1 * roof], [x - 3 * v, cy - h], [x + w * 0.42, cy - h - 3 * v]]); k.win(x + w * 0.35, cy - h + 9 * v, 4 * v, 7 * v); };
    g.fillStyle = stone; g.fillRect(cx - 60 * v, cy - 40 * v, 122 * v, 43 * v); for (let x = -60; x < 60; x += 12) g.fillRect(cx + x * v, cy - 48 * v, 7 * v, 9 * v);
    tower(cx - 66 * v, 20 * v, 70 * v); tower(cx - 28 * v, 26 * v, 112 * v, 1.15); tower(cx + 6 * v, 18 * v, 86 * v); tower(cx + 44 * v, 22 * v, 60 * v);
    for (const x of [-44, -14, 24, 34]) k.win(cx + x * v, cy - 24 * v, 4.5 * v, 8 * v);
    U.glow(g, cx, cy - 40 * v, 170 * v, 'rgba(255,190,150,A)', 0.16);
  }

  // B's mirror lake: everything above the waterline reflected, broken by ripples, with plates of ice
  function mirror(g, W, H, k, shore, pal, stretch, floes) {
    const { u, rnd, poly, band } = k;
    const sc = g.getTransform().a, snap = document.createElement('canvas'); snap.width = g.canvas.width; snap.height = Math.round(shore * sc); snap.getContext('2d').drawImage(g.canvas, 0, 0, snap.width, snap.height, 0, 0, snap.width, snap.height);
    band(shore, H, [[0, pal.top], [1, pal.bottom]]);
    for (let y = 0; y < H - shore; y += 3) { const sy = (shore - y * stretch - 3) * sc; if (sy < 0) break; g.globalAlpha = 0.8 * (1 - y / (H - shore) * 0.45); g.drawImage(snap, 0, sy, snap.width, Math.max(1, 3 * stretch * sc), Math.sin(y * 0.55) * (0.6 + y * 0.05), shore + y, W, 3.2); }
    g.globalAlpha = 1; band(shore, H, [[0, 'rgba(40,30,90,.05)'], [1, 'rgba(20,16,60,.45)']]);
    for (let i = 0; i < 170; i++) { const f = k.r(), y = shore + 3 + f * (H - shore), w = rnd(18, 110) * u * (0.35 + f); g.fillStyle = `rgba(${pal.glint},${rnd(0.08, 0.34)})`; g.fillRect(k.r() * W, y, w, 1.4 * u); }
    g.fillStyle = pal.edge; g.fillRect(0, shore - 1.5 * u, W, 2.5 * u);
    for (let i = 0; i < floes; i++) { const f = Math.pow(k.r(), 0.7), y = shore + 24 * u + f * (H - shore) * 0.7, x = k.r() * W, w = (12 + f * 62) * u * rnd(0.6, 1.3), h = w * 0.13; const pts = []; for (let j = 0; j < 8; j++) { const a = j / 8 * TW; pts.push([x + Math.cos(a) * w * rnd(0.7, 1.1), y + Math.sin(a) * h * rnd(0.7, 1.1)]); } poly(pal.iceSide, pts.map(([a, b]) => [a, b + 4 * u])); poly(pal.ice, pts); }
    snap.width = snap.height = 0;
  }

  const DUSK_WATER = { top: '#c98494', bottom: '#1c1a48', glint: '255,214,190', edge: 'rgba(255,220,210,.7)', ice: '#d9c3e4', iceSide: '#6a5590' };

  // one railway carriage / engine, drawn with its wheels on (0,0), heading right
  function car(g, k, x, y, s, engine) {
    const v = k.u * s; g.save(); g.translate(x, y);
    if (!engine) { g.fillStyle = '#5a2340'; g.beginPath(); g.roundRect(0, -31 * v, 76 * v, 26 * v, 5 * v); g.fill(); g.fillStyle = '#f6cdd0'; g.fillRect(3 * v, -33 * v, 70 * v, 4 * v); for (let i = 0; i < 6; i++) k.win((7 + i * 11.5) * v, -23 * v, 7 * v, 9 * v); k.disc('#161230', 15 * v, -6 * v, 4.5 * v); k.disc('#161230', 61 * v, -6 * v, 4.5 * v); }
    else { g.fillStyle = '#1d1838'; g.beginPath(); g.roundRect(0, -30 * v, 70 * v, 25 * v, 6 * v); g.fill(); g.fillRect(0, -42 * v, 28 * v, 18 * v); g.fillRect(52 * v, -44 * v, 10 * v, 16 * v); k.win(7 * v, -38 * v, 12 * v, 9 * v); for (const wx of [14, 38, 60]) k.disc('#100d24', wx * v, -6 * v, 6.5 * v); U.glow(g, 76 * v, -18 * v, 60 * v, 'rgba(255,225,160,A)', 0.85); }
    g.restore();
  }

  // a straight viaduct across the water, feet at `foot`
  function bridge(g, W, k, deck, foot, n, s) {
    const { u } = k, v = u * s, x0 = -W * 0.02, sw = W * 1.04 / n, d = 9 * v, spring = deck + Math.min(foot - deck - 4 * v, sw / 2 + 4 * v);
    g.fillStyle = '#241f48'; g.beginPath(); g.moveTo(x0, foot); g.lineTo(x0, deck); g.lineTo(x0 + n * sw, deck); g.lineTo(x0 + n * sw, foot);
    for (let i = n - 1; i >= 0; i--) { const a = x0 + i * sw + d, b = x0 + (i + 1) * sw - d; g.lineTo(b, foot); g.lineTo(b, spring); g.ellipse((a + b) / 2, spring, (b - a) / 2, spring - deck - 10 * v, 0, 0, Math.PI, true); g.lineTo(a, foot); } g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,175,155,.6)'; g.lineWidth = 2 * v; for (let i = 0; i < n; i++) { const a = x0 + i * sw + d, b = x0 + (i + 1) * sw - d; g.beginPath(); g.ellipse((a + b) / 2, spring, (b - a) / 2, spring - deck - 10 * v, 0, -Math.PI * 0.5, 0); g.lineTo(b, foot); g.stroke(); }
    g.fillStyle = '#f6cdd0'; g.fillRect(x0, deck - 3 * v, n * sw, 5 * v);
  }

  function frame(k, W, H, ground, tree, snow, y = 0.885) {
    k.wood([[0, y - 0.03], [0.07, y + 0.015], [0.13, 0.975], [0.2, 1.06]], ground, tree, snow, 68, 2, [[0.2, 1]]);
    k.wood([[0.78, 1.06], [0.86, 0.95], [0.93, y + 0.005], [1, y - 0.035]], ground, tree, snow, 68, 2, [[0, 0.8]]);
  }

  function range(k, W, H, list, base, col, dir, snow) { for (const [x, t, l, r] of list) k.peak(W * x, H * t, base, l * k.u, r * k.u, col, dir, snow); }

  // the whole backdrop; returns where the live train, its reflection and the water glints go
  function paint(g, W, H) {
    const k = kit(g, W, H, 31), shore = H * 0.69;
    duskSky(g, W, H, k, 0.23, 0.2, 0.1);
    range(k, W, H, [[0.02, 0.47, 260, 240], [0.17, 0.52, 260, 280], [0.37, 0.43, 330, 300], [0.55, 0.54, 230, 230], [0.9, 0.42, 300, 320]], H * 0.7, DUSK_FAR, -1, 0.62);
    k.mist(H * 0.65, H * 0.08, '255,195,170', 0.75);
    farKeep(g, k, W * 0.67, H * 0.49, 0.66, H * 0.72, 1);
    k.mist(H * 0.65, H * 0.07, '245,180,175', 0.65);
    range(k, W, H, [[0.05, 0.44, 330, 330], [0.99, 0.4, 340, 330]], H * 0.72, DUSK_MID, -1, 0.5);
    k.wood([[0, 0.625], [0.12, 0.65], [0.27, 0.678], [0.5, 0.686], [0.7, 0.676], [0.85, 0.652], [1, 0.62]], '#4a3d70', '#2c2756', '#b98fb4', 25, 2);
    bridge(g, W, k, H * 0.64, shore, Math.max(8, Math.round(W * 1.04 / (H * 0.0744))), 0.58);
    mirror(g, W, H, k, shore, DUSK_WATER, 1.15, 34);
    // a snowy islet with a few pines, midway out
    const ix = W * 0.76, iy = H * 0.805, u = k.u;
    k.poly('#3a2f64', [[ix - 130 * u, iy], [ix + 140 * u, iy], [ix + 70 * u, iy + 16 * u], [ix - 80 * u, iy + 14 * u]]); k.poly('#e6c8e0', [[ix - 130 * u, iy], [ix - 60 * u, iy - 18 * u], [ix + 30 * u, iy - 24 * u], [ix + 140 * u, iy], [ix + 20 * u, iy + 4 * u]]);
    for (const [dx, h] of [[-62, 66], [-34, 104], [-6, 82], [24, 58], [64, 40]]) k.pine(ix + dx * u, iy - 10 * u, h * u, '#241f4c', '#d8b0cc');
    frame(k, W, H, '#6a5a96', '#1d1a42', '#d3a9c6');
    return { shore, deck: H * 0.64 - 2 * k.u * 0.58, u: k.u };
  }

  // the night train: seven lit carriages and the engine, heading right, wheels on the sprite's baseline
  const CARS = 7;
  function train(H) {
    const k = kit(null, 1, H, 5), s = 0.58, v = k.u * s, len = (CARS * 82 + 70) * v, w = len + 80 * v, h = 76 * v;
    const c = U.cache(Math.ceil(w), Math.ceil(h), (g) => { const t = kit(g, w, H, 5); let x = 2 * v; for (let i = 0; i < CARS; i++) { car(g, t, x, h - 1, s, false); x += 82 * v; } car(g, t, x, h - 1, s, true); }, true);
    return { c, w, h, len, v, chimney: (CARS * 82 + 57) * v, top: 46 * v };
  }
  // aurora curtains, seamless left to right: a bright hem with rays streaking upward (drawn additively by the mode)
  function auroraTile() {
    return U.cache(1400, 520, (g) => {
      const P = TW / 1400;
      for (const [base, len, low, high, a, ph] of [[300, 250, '70,255,180', '140,80,235', 0.75, 0], [190, 150, '90,230,215', '210,70,190', 0.45, 2.1]]) for (let x = 0; x < 1400; x += 3) {
        const ray = U.clamp(0.55 + 0.28 * Math.sin(x * P * 31 + ph) + 0.22 * Math.sin(x * P * 97 + ph * 3) + 0.2 * Math.sin(x * P * 11), 0.08, 1), env = 0.55 + 0.45 * Math.sin(x * P * 2 + ph * 2), y = base + 46 * Math.sin(x * P + ph) + 14 * Math.sin(x * P * 3), l = len * (0.45 + ray * 0.7), lg = g.createLinearGradient(0, y - l, 0, y + 10);
        lg.addColorStop(0, `rgba(${high},0)`); lg.addColorStop(0.45, `rgba(${high},${a * 0.28 * ray * env})`); lg.addColorStop(0.82, `rgba(${low},${a * 0.6 * ray * env})`); lg.addColorStop(0.95, `rgba(${low},${a * ray * env})`); lg.addColorStop(1, `rgba(${low},0)`); g.fillStyle = lg; g.fillRect(x, y - l, 3, l + 10);
      }
    }, true);
  }
  return { paint, train, auroraTile };
})();

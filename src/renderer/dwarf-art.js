'use strict';
// Painters for Dwarf Hold: the Hall of the Mountain King (colonnade, great gate, twin stone kings, viaduct over a
// lava lake) and the red wyrm asleep on its hoard. Painted into offscreen canvases by modes/dwarf.js; only the small
// dragon head is drawn per frame.
const DwarfArt = (() => {
  const TW = Math.PI * 2;
  function kit(g, W, H, seed) {
    const r = U.rng(seed), u = H / 1032, rnd = (a, b) => a + r() * (b - a), pick = (a) => a[(r() * a.length) | 0];
    const path = (pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
    const poly = (c, pts) => { g.fillStyle = c; path(pts); g.fill(); };
    const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const vgrad = (y0, y1, st) => { const l = g.createLinearGradient(0, y0, 0, y1); st.forEach(([o, c]) => l.addColorStop(o, c)); return l; };
    const band = (y0, y1, st) => rect(vgrad(y0, y1, st), 0, y0, W, y1 - y0);
    const disc = (c, x, y, q) => { g.fillStyle = c; U.circle(g, x, y, Math.max(0.1, q)); g.fill(); };
    const oval = (c, x, y, a, b, rot = 0) => { g.fillStyle = c; U.ellipse(g, x, y, a, b, rot); g.fill(); };
    const line = (c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
    const mix = (a, b, t) => { const p = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
    const glow = (x, y, q, rgb, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, q); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(0.45, `rgba(${rgb},${a * 0.42})`); gr.addColorStop(1, `rgba(${rgb},0)`); rect(gr, x - q, y - q, q * 2, q * 2); };
    const mist = (y, h, rgb, a) => band(y - h, y + h * 0.5, [[0, `rgba(${rgb},0)`], [0.66, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]);
    const jag = (a, b, rough, depth = 4) => { if (!depth) return [a, b]; const len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = [(a[0] + b[0]) / 2 + rnd(-0.5, 0.5) * len * rough, (a[1] + b[1]) / 2 + rnd(-0.5, 0.5) * len * rough]; return jag(a, m, rough, depth - 1).concat(jag(m, b, rough, depth - 1).slice(1)); };
    const stars = (n, x0, y0, x1, y1) => { for (let i = 0; i < n; i++) { const s = r(); rect(`rgba(235,240,255,${rnd(0.25, 0.9)})`, rnd(x0, x1), rnd(y0, y1), s < 0.93 ? 1.3 : 2.5, s < 0.93 ? 1.3 : 2.5); } };
    return { g, r, u, rnd, pick, path, poly, rect, vgrad, band, disc, oval, line, mix, glow, mist, jag, stars };
  }

  // many-arched stone viaduct
  function viaduct(k, x0, x1, deck, base, n, c, rim) {
    const g = k.g, span = (x1 - x0) / n, pw = span * 0.2; g.fillStyle = c; g.beginPath(); g.moveTo(x0, deck); g.lineTo(x1, deck); g.lineTo(x1, base);
    for (let i = n - 1; i >= 0; i--) { const a = x0 + i * span + pw / 2, b = x0 + (i + 1) * span - pw / 2, ry = Math.min((b - a) * 0.62, (base - deck) * 0.7); g.lineTo(b, base); g.lineTo(b, deck + 12 + ry); g.quadraticCurveTo(b, deck + 12, (a + b) / 2, deck + 9); g.quadraticCurveTo(a, deck + 12, a, deck + 12 + ry); g.lineTo(a, base); }
    g.lineTo(x0, base); g.closePath(); g.fill(); k.rect(c, x0, deck - 5, x1 - x0, 6); k.line(rim, 1.5, [[x0, deck - 5], [x1, deck - 5]]);
    for (let x = x0 + 8; x < x1; x += span / 3) k.rect(c, x, deck - 11, 4, 7);
  }
  // the sealed Mithril gate standing inside the great arch: a hold front cut into the cliff, gold inlay, two towers
  // and a stair. Coordinates run from the middle of the arch (x) and up from its floor (y), in px at 1032.
  function holdGate(k, vx, hy, u, fires) {
    const { g, rnd } = k;
    const P = (a) => a.map(([x, y]) => [vx + x * u, hy - y * u]);
    const poly = (c, pts) => k.poly(c, P(pts)), line = (c, w, pts) => k.line(c, w * u, P(pts));
    const rect = (c, x, y, w, h) => k.rect(c, vx + x * u, hy - (y + h) * u, w * u, h * u);
    const glow = (x, y, r, rgb, a) => k.glow(vx + x * u, hy - y * u, r * u, rgb, a);
    const disc = (c, x, y, r) => k.disc(c, vx + x * u, hy - y * u, r * u);
    const S = ['#8e4050', '#6e2c46', '#4c1c38', '#ffbc84'], GOLD = '#ffd27a', BRIGHT = '#fff2c8';
    // a hold tower: battered walls, buttresses, a faceted crown with horns, thin rune slits instead of windows
    const tower = (x, w, h) => {
      poly(S[0], [[x - w * 0.62, 0], [x - w * 0.46, h], [x + w * 0.46, h], [x + w * 0.62, 0]]);
      poly(S[2], [[x + w * 0.1, 0], [x + w * 0.1, h], [x + w * 0.46, h], [x + w * 0.62, 0]]);
      for (const d of [-1, 1]) poly(S[1], [[x + d * w * 0.62, 0], [x + d * w * 0.5, h * 0.55], [x + d * w * 0.36, h * 0.55], [x + d * w * 0.4, 0]]);
      line(S[3], 1.3, [[x - w * 0.62, 0], [x - w * 0.46, h]]);
      poly(S[1], [[x - w * 0.46, h], [x - w * 0.66, h + w * 0.16], [x - w * 0.66, h + w * 0.34], [x + w * 0.66, h + w * 0.34], [x + w * 0.66, h + w * 0.16], [x + w * 0.46, h]]);
      poly(S[2], [[x + w * 0.1, h], [x + w * 0.46, h], [x + w * 0.66, h + w * 0.16], [x + w * 0.66, h + w * 0.34], [x + w * 0.1, h + w * 0.34]]);
      for (const d of [-1, 1]) poly(S[0], [[x + d * w * 0.66, h + w * 0.34], [x + d * w * 0.74, h + w * 0.72], [x + d * w * 0.4, h + w * 0.34]]);
      poly(S[0], [[x - w * 0.28, h + w * 0.34], [x - w * 0.18, h + w * 0.62], [x + w * 0.18, h + w * 0.62], [x + w * 0.28, h + w * 0.34]]);
      line(S[3], 1.2, [[x - w * 0.66, h + w * 0.34], [x + w * 0.66, h + w * 0.34]]);
      for (const d of [-1, 1]) line('#ffc566', 1.6, [[x + d * w * 0.18, h * 0.34], [x + d * w * 0.18, h * 0.72]]);
      for (let i = -1; i <= 1; i++) { const cx = x + i * w * 0.26, cy = h + w * 0.25; poly('#ffc566', [[cx - 2.2, cy], [cx, cy + 3.2], [cx + 2.2, cy], [cx, cy - 3.2]]); }
    };

    g.fillStyle = k.vgrad(hy - 460 * u, hy, [[0, '#2c1536'], [0.35, '#5a2440'], [0.62, '#a8484c'], [0.86, '#ee8550'], [1, '#ffb066']]);
    g.fillRect(vx - 200 * u, hy - 470 * u, 400 * u, 475 * u);
    glow(0, 170, 260, '255,160,90', 0.5);
    for (let i = 0; i < 46; i++) rect(`rgba(255,${170 + (i % 6) * 12},100,${rnd(0.25, 0.8)})`, rnd(-180, 180), rnd(200, 440), 2.2, 2.2); // embers
    // the mountain face
    poly('#5a2440', [[-200, 0], [-200, 250], [-150, 286], [-128, 270], [-86, 344], [-52, 332], [0, 400], [46, 336], [84, 348], [130, 276], [158, 290], [200, 244], [200, 0]]);
    poly('#3c1836', [[0, 400], [46, 336], [84, 348], [130, 276], [158, 290], [200, 244], [200, 0], [40, 0], [66, 170], [20, 280]]);
    line('#ffb078', 1.8, [[-200, 250], [-150, 286], [-128, 270], [-86, 344], [-52, 332], [0, 400]]);
    for (let i = 0; i < 16; i++) { const x = rnd(-180, 170), y = rnd(60, 290), h = rnd(20, 60); poly(i % 2 ? 'rgba(24,6,30,.4)' : 'rgba(255,170,130,.18)', [[x, y], [x + 9, y - h * 0.4], [x + 2, y - h], [x - 6, y - h * 0.45]]); }
    // gable and wall carved out of the rock, with a band of diamonds
    poly(S[1], [[-104, 0], [-104, 210], [0, 268], [104, 210], [104, 0]]); poly(S[2], [[0, 268], [104, 210], [104, 0], [60, 0], [60, 220]]);
    line(S[3], 2.2, [[-104, 210], [0, 268], [104, 210]]); line(S[3], 1.2, [[-94, 206], [0, 258], [94, 206]]);
    for (let x = -93; x < 94; x += 13) { poly('#ffc066', [[x - 4, 190], [x, 195], [x + 4, 190], [x, 185]]); line('#ffc066', 1, [[x + 4.5, 186], [x + 6.5, 190], [x + 4.5, 194]]); }
    tower(-136, 44, 214); tower(136, 44, 214);
    // the angular doorway and its sealed double doors: a mountain, a hammer, a ring of stars
    for (const [q, c] of [[16, '#4c1c38'], [9, '#a4505a'], [0, '#2e1030']]) poly(c, [[-52 - q, 34], [-52 - q, 122.4 + q * 0.4], [-22.9 - q * 0.5, 168 + q], [22.9 + q * 0.5, 168 + q], [52 + q, 122.4 + q * 0.4], [52 + q, 34]]);
    line('#ffd0a0', 1.6, [[-68, 34], [-68, 128.4], [-30.9, 184], [30.9, 184], [68, 128.4], [68, 34]]);
    glow(0, 112, 90, '255,185,90', 0.5);
    line(GOLD, 1.4, [[0, 34], [0, 168]]);
    for (const s of [-1, 1]) { line(GOLD, 1.8, [[s * 44, 40], [s * 44, 118], [s * 20, 154], [s * 6, 156]]); line(GOLD, 1.2, [[s * 36, 46], [s * 36, 112], [s * 18, 140]]); for (let i = 0; i < 4; i++) poly(GOLD, [[s * 28 - 3, 56 + i * 15], [s * 28, 61 + i * 15], [s * 28 + 3, 56 + i * 15], [s * 28, 51 + i * 15]]); }
    line(BRIGHT, 2, [[-22, 82], [-8, 106], [0, 96], [8, 106], [22, 82]]); rect(BRIGHT, -11, 118, 22, 9); line(BRIGHT, 2.2, [[0, 118], [0, 100]]);
    for (let i = 0; i < 7; i++) { const a = Math.PI * (0.12 + i * 0.127); disc(BRIGHT, Math.cos(a) * 25, 132 + Math.sin(a) * 18, 2); }
    // stair up to the threshold, a brazier either side
    for (let i = 0; i < 4; i++) { const w = 70 + (3 - i) * 14; rect(i % 2 ? S[2] : S[0], -w, i * 8.5, w * 2, 8.5); line(S[3], 1, [[-w, i * 8.5 + 8.5], [w, i * 8.5 + 8.5]]); }
    for (const x of [-84, 84]) { rect(S[2], x - 4, 34, 8, 20); poly(S[0], [[x - 11, 54], [x + 11, 54], [x + 7, 62], [x - 7, 62]]); poly('#ffcf66', [[x - 7, 62], [x - 2, 80], [x + 1, 70], [x + 5, 84], [x + 8, 62]]); glow(x, 70, 38, '255,160,70', 0.85); fires.push({ x: vx + x * u, y: hy - 70 * u, r: 26 * u, ph: x * 0.05 }); }
  }
  // seated stone king: wide throne, arms resting on the armrests, both fists closed round the haft of a grounded hammer.
  // Every part stays inside the throne's silhouette, so no limb can cut across the gate or the columns.
  function king(k, x, base, h, c, light) {
    const { poly, rect, line, glow, u } = k, s = h / 100, P = (a) => a.map(([px, py]) => [x + px * s, base - py * s]);
    const side = (d) => (d === light ? c.lit : c.mid), hair = k.mix(c.lit, c.rim, 0.45), hair2 = k.mix(c.lit, c.mid, 0.5);
    poly(c.shade, P([[-42, 0], [42, 0], [41, 8], [-41, 8]])); poly(c.mid, P([[-41, 8], [41, 8], [40, 12], [-40, 12]])); line(c.rim, 1.4 * u, P([[-40, 12], [40, 12]]));
    poly(c.shade, P([[-40, 12], [-40, 82], [-33, 82], [-33, 90], [-22, 90], [-22, 96], [22, 96], [22, 90], [33, 90], [33, 82], [40, 82], [40, 12]])); // throne back
    line(k.mix(c.shade, c.mid, 0.7), 1.4 * s, P([[-35, 42], [-35, 78], [-18, 91], [18, 91], [35, 78], [35, 42]]));
    poly(c.mid, P([[-25, 40], [-23, 66], [-12, 73], [12, 73], [23, 66], [25, 40], [22, 30], [-22, 30]])); // torso
    for (const d of [-1, 1]) { poly(side(d), P([[d * 3, 30], [d * 24, 30], [d * 23, 22], [d * 4, 22]])); poly(c.mid, P([[d * 7, 22], [d * 22, 22], [d * 21, 12], [d * 8, 12]])); poly(side(d), P([[d * 6, 15], [d * 23, 15], [d * 24, 12], [d * 6, 12]])); } // knees, shins, boots
    rect(c.shade, x - 22 * s, base - 33 * s, 44 * s, 3 * s); // belt
    poly(c.lit, P([[-11, 82], [11, 82], [12, 67], [-12, 67]])); poly(c.mid, P(light > 0 ? [[-11, 82], [-2, 82], [-3, 67], [-12, 67]] : [[11, 82], [2, 82], [3, 67], [12, 67]])); // face
    const beard = [[-14, 72], [-7, 69], [0, 71], [7, 69], [14, 72], [16, 60], [11, 50], [12, 44], [6, 47], [3, 39], [0, 44], [-3, 39], [-6, 47], [-12, 44], [-11, 50], [-16, 60]];
    poly(hair, P(beard)); poly(hair2, P(light > 0 ? [[0, 71], [-7, 69], [-14, 72], [-16, 60], [-11, 50], [-12, 44], [-6, 47], [-3, 39], [0, 44]] : [[0, 71], [7, 69], [14, 72], [16, 60], [11, 50], [12, 44], [6, 47], [3, 39], [0, 44]]));
    for (const d of [-1, 1]) { line(c.mid, 1 * s, P([[d * 5, 64], [d * 7, 54], [d * 6, 48]])); line(c.mid, 1 * s, P([[d * 11, 63], [d * 12, 55]])); }
    line(c.mid, 1 * s, P([[0, 63], [0, 47]]));
    poly(c.rim, P([[0, 73], [9, 72], [14, 66], [7, 68], [0, 69], [-7, 68], [-14, 66], [-9, 72]])); poly(c.mid, P([[-3, 77], [0, 79], [3, 77], [2.5, 71.5], [-2.5, 71.5]])); // moustache, nose
    for (const d of [-1, 1]) poly(c.shade, P([[d * 11, 81], [d, 79], [d, 77], [d * 10, 77.5]])); // brows
    poly(c.mid, P([[-13, 81], [13, 81], [14, 86], [9, 84], [6, 92], [2, 86], [0, 94], [-2, 86], [-6, 92], [-9, 84], [-14, 86]])); line(c.rim, 1.4 * s, P([[-13, 81], [13, 81]])); // crown
    for (const d of [-1, 1]) { rect('#ffd27a', x + d * 5 * s - 1.7 * s, base - 77 * s, 3.4 * s, 1.5 * s); glow(x + d * 5 * s, base - 76 * s, 9 * s, '255,190,90', 0.7); }
    for (const d of [-1, 1]) { // armrest, then the arm lying on it
      poly(c.shade, P([[d * 26, 12], [d * 40, 12], [d * 40, 37], [d * 26, 37]])); poly(c.mid, P([[d * 29, 15], [d * 37, 15], [d * 37, 30], [d * 29, 30]]));
      poly(side(d), P([[d * 17, 71], [d * 29, 68], [d * 36, 60], [d * 35, 55], [d * 24, 57]])); // pauldron
      poly(c.mid, P([[d * 26, 57], [d * 35, 56], [d * 37, 42], [d * 27, 44]])); // upper arm
      poly(side(d), P([[d * 37, 45], [d * 28, 47], [d * 8, 40], [d * 8, 31], [d * 31, 36], [d * 38, 38]])); // forearm to the haft
      line(c.rim, 1.1 * s, P([[d * 37, 45], [d * 28, 47], [d * 8, 40]])); line(c.rim, 1.1 * s, P([[d * 17, 71], [d * 29, 68], [d * 36, 60]]));
      poly(c.shade, P([[d * 15, 42.5], [d * 12, 42], [d * 12, 32], [d * 15, 32.5]])); // cuff
    }
    rect(c.shade, x - 2.4 * s, base - 40 * s, 4.8 * s, 20 * s); // haft
    poly(c.mid, P([[-16, 22], [16, 22], [18, 19], [18, 15], [16, 12], [-16, 12], [-18, 15], [-18, 19]])); poly(c.shade, P(light > 0 ? [[-16, 22], [-5, 22], [-5, 12], [-16, 12], [-18, 15], [-18, 19]] : [[16, 22], [5, 22], [5, 12], [16, 12], [18, 15], [18, 19]])); line(c.rim, 1.4 * s, P([[-16, 22], [16, 22]]));
    for (const [y0, y1] of [[39.5, 35.8], [35.4, 31.8]]) { poly(c.lit, P([[-8, y0], [8, y0], [8, y1], [-8, y1]])); line(c.rim, 0.9 * s, P([[-8, y0], [8, y0]])); } // two fists stacked on it
    poly(c.mid, P([[-3, 44], [3, 44], [2.4, 40], [-2.4, 40]])); // pommel
    line(c.rim, 1.5 * u, P(light > 0 ? [[22, 96], [22, 90], [33, 90], [33, 82], [40, 82], [40, 12]] : [[-22, 96], [-22, 90], [-33, 90], [-33, 82], [-40, 82], [-40, 12]]));
  }
  // the red wyrm in two parts, so the body can breathe and the head can stir. (x, y) = middle of the belly, s = scale
  function dragonBody(k, x, y, s) {
    const g = k.g, { poly, oval, disc, line } = k;
    // a tapered tube along a cubic curve
    const tube = (p, w0, w1, c, dy = 0, k0 = 1) => { for (let i = 0; i <= 60; i++) { const t = i / 60, m = 1 - t, X = m * m * m * p[0][0] + 3 * m * m * t * p[1][0] + 3 * m * t * t * p[2][0] + t * t * t * p[3][0], Y = m * m * m * p[0][1] + 3 * m * m * t * p[1][1] + 3 * m * t * t * p[2][1] + t * t * t * p[3][1]; disc(c, x + X * s, y + (Y + dy) * s, U.lerp(w0, w1, t) * k0 * s); } };
    const P = (a) => a.map(([px, py]) => [x + px * s, y + py * s]);
    const tail = [[48, -8], [140, -22], [150, 34], [20, 30]];
    tube(tail, 20, 3, '#4e1320', 3, 1.08); tube(tail, 20, 3, '#8f2630'); tube(tail, 13, 2, '#b23a36', -6);
    poly('#d8a05a', P([[24, 30], [2, 22], [10, 33], [0, 40]]));
    oval('#4e1320', x + 8 * s, y - 14 * s, 66 * s, 35 * s); oval('#8f2630', x + 6 * s, y - 18 * s, 63 * s, 32 * s); oval('#b23a36', x - 2 * s, y - 28 * s, 46 * s, 19 * s);
    for (let i = 0; i < 9; i++) { const px = -44 + i * 12.5, py = -44 - Math.sin(i / 8 * Math.PI) * 9; poly('#e0a860', P([[px - 5, py + 7], [px + 5, py - 7], [px + 8, py + 8]])); }
    // folded wing: bone arm and three membrane panels
    poly('#5c1624', P([[-26, -28], [10, -78], [78, -34], [66, -14], [50, -24], [38, -6], [18, -18], [0, -2]]));
    poly('#74202c', P([[-26, -28], [10, -78], [38, -6], [18, -18], [0, -2]]));
    line('#c8603e', 4.5 * s, P([[-26, -28], [10, -78], [78, -34]])); for (const e of [[66, -14], [38, -6], [0, -2]]) line('#a8442f', 2.2 * s, P([[10, -78], e]));
    poly('#f0d3a0', P([[8, -77], [8, -92], [16, -76]]));
    const neck = [[-36, -20], [-76, -54], [-112, -26], [-100, 4]];
    tube(neck, 23, 12, '#4e1320', 3, 1.07); tube(neck, 23, 12, '#8f2630'); tube(neck, 13, 7, '#b23a36', -7);
    for (const t of [0.18, 0.36, 0.54]) { const m = 1 - t, X = m * m * m * -36 + 3 * m * m * t * -76 + 3 * m * t * t * -112 + t * t * t * -100, Y = m * m * m * -20 + 3 * m * m * t * -54 + 3 * m * t * t * -26 + t * t * t * 4; poly('#e0a860', P([[X - 6, Y - 17], [X + 1, Y - 31], [X + 7, Y - 17]])); }
    oval('#8f2630', x - 46 * s, y + 12 * s, 26 * s, 13 * s); oval('#b23a36', x - 49 * s, y + 8 * s, 19 * s, 8 * s); for (let i = 0; i < 3; i++) poly('#f0d3a0', P([[-70 + i * 9, 18], [-76 + i * 9, 25], [-65 + i * 9, 22]]));
  }
  function dragonHead(k, x, y, s, open) {
    const { poly, oval, disc, line, rect } = k, P = (a) => a.map(([px, py]) => [x + px * s, y + py * s]);
    // head resting on the dais
    poly('#f0d3a0', P([[-100, -10], [-70, -30], [-52, -30], [-88, 0]])); poly('#c99a68', P([[-96, 0], [-66, -8], [-52, -6], [-90, 10]]));
    poly('#8f2630', P([[-84, -4], [-92, -16], [-112, -16], [-126, -6], [-154, 0], [-160, 10], [-150, 18], [-112, 22], [-88, 16]]));
    poly('#b23a36', P([[-84, -4], [-92, -16], [-112, -16], [-126, -6], [-154, 0], [-150, 6], [-112, 6]]));
    line('#4e1320', 2 * s, P([[-158, 11], [-140, 12], [-112, 14], [-98, 10]])); for (let i = 0; i < 4; i++) poly('#fff0d0', P([[-150 + i * 10, 11.5], [-147 + i * 10, 17], [-144 + i * 10, 12]]));
    if (open) { oval('#ffd23f', x - 109 * s, y - 5 * s, 6 * s, 3.8 * s); rect('#1a0508', x - 110 * s, y - 8.4 * s, 2.2 * s, 6.8 * s); } else line('#3a0a14', 2.4 * s, P([[-116, -5], [-110, -2], [-103, -4]])); disc('#3a0a14', x - 151 * s, y + 3 * s, 2 * s);
  }
  // basalt outcrop standing in the lake (its foot at `base`), a heaped hoard on its flat top. The heap is one closed
  // mound lying inside the top face; the sleeper is drawn over it. Returns the spots that may twinkle.
  function dais(k, x, y, s, base) {
    const { g, poly, oval, line, rect, r, rnd, path } = k, TW = Math.PI * 2, P = (a) => a.map(([px, py]) => [x + px * s, y + py * s]), glints = [];
    const foot = Math.max(y + 80 * s, base);
    oval('#ffd060', x, foot + 2 * s, 204 * s, 15 * s); oval('#ff8a2a', x, foot, 190 * s, 11 * s);
    poly('#2a1220', [...P([[-168, 20], [-170, 46]]), [x - 188 * s, foot], [x - 100 * s, foot + 8 * s], [x - 10 * s, foot + 3 * s], [x + 90 * s, foot + 9 * s], [x + 190 * s, foot], ...P([[172, 48], [168, 22]])]);
    poly('#421b28', [...P([[-10, 40]]), [x - 14 * s, foot + 3 * s], [x + 90 * s, foot + 9 * s], [x + 190 * s, foot], ...P([[172, 48], [168, 22]])]);
    for (const [a, b] of [[-128, -142], [-64, -52], [42, 56], [116, 138]]) line('#1a0a14', 2 * s, [[x + a * s, y + 44 * s], [x + b * s, foot]]);
    oval('#6b3438', x, y + 20 * s, 170 * s, 34 * s); oval('#7d4040', x - 3 * s, y + 17 * s, 161 * s, 29 * s);
    const heap = () => { g.beginPath(); g.moveTo(x - 156 * s, y + 24 * s); for (const [cx, cy, px, py] of [[-140, 0, -112, 0], [-84, -20, -50, -14], [-12, -34, 28, -24], [66, -26, 90, -12], [124, -8, 156, 22], [120, 48, 0, 48], [-124, 48, -156, 24]]) g.quadraticCurveTo(x + cx * s, y + cy * s, x + px * s, y + py * s); g.closePath(); };
    const coin = (cx, cy, q) => { oval('#a86a16', cx, cy + 1.3 * s, q, q * 0.5); oval(r() < 0.25 ? '#ffe894' : r() < 0.5 ? '#f6c544' : '#e3a62c', cx, cy, q, q * 0.5); };
    for (let i = 0; i < 70; i++) { const a = r() * TW; coin(x + Math.cos(a) * rnd(150, 162) * s * 0.98, y + 22 * s + Math.sin(a) * rnd(24, 28) * s, 3.4 * s); } // strays on the rock
    heap(); g.fillStyle = k.vgrad(y - 28 * s, y + 48 * s, [[0, '#ffd352'], [0.55, '#e0a028'], [1, '#9a5c14']]); g.fill();
    g.save(); heap(); g.clip(); for (let i = 0; i < 330; i++) { const cx = x + rnd(-156, 156) * s, cy = y + rnd(-26, 48) * s; coin(cx, cy, rnd(3, 5.2) * s); if (i % 26 === 0) glints.push({ x: cx, y: cy }); } g.restore();
    for (const [dx, dy, c] of [[-128, 24, '#ff4d6d'], [64, 38, '#4dd2ff'], [-24, 42, '#7cff9a'], [138, 20, '#c77dff']]) { poly(c, P([[dx - 6, dy], [dx, dy - 7], [dx + 6, dy], [dx, dy + 5]])); glints.push({ x: x + dx * s, y: y + (dy - 3) * s }); }
    return glints;
  }
  // a treasure chest and a goblet standing at the front of the heap (drawn after the dragon)
  function trinkets(k, x, y, s) {
    const { poly, oval, rect, line } = k, P = (a) => a.map(([px, py]) => [x + px * s, y + py * s]);
    oval('rgba(60,25,5,.45)', x + 104 * s, y + 43 * s, 26 * s, 5 * s);
    poly('#5a3420', P([[84, 24], [124, 24], [124, 43], [84, 43]])); poly('#7e4c2a', P([[84, 24], [88, 12], [120, 12], [124, 24]])); for (const dx of [90, 114]) rect('#e8b84c', x + dx * s, y + 12 * s, 4 * s, 31 * s); rect('#e8b84c', x + 84 * s, y + 22 * s, 40 * s, 3 * s); rect('#3a2218', x + 101 * s, y + 24 * s, 6 * s, 7 * s);
    poly('#ffe08a', P([[-66, 26], [-50, 26], [-54, 35], [-62, 35]])); rect('#c8901e', x - 60 * s, y + 35 * s, 4 * s, 6 * s); oval('#c8901e', x - 58 * s, y + 42 * s, 7 * s, 2.4 * s); oval('#8a2030', x - 58 * s, y + 26 * s, 8 * s, 2.2 * s);
  }
  // molten lake: bright horizon edge, crust plates in perspective, streaks
  function lavaLake(k, W, H, y0, c) {
    const { band, rect, poly, line, rnd, r, u } = k; band(y0, H, c);
    for (let i = 0; i < 240; i++) { const f = Math.pow(r(), 1.4), y = y0 + 3 + f * (H - y0 - 4), l = rnd(8, 50) * (0.4 + f * 1.8) * u; rect(`rgba(255,${(190 + r() * 60) | 0},120,${rnd(0.2, 0.6)})`, rnd(-40, W), y, l, 1 + f * 1.8); }
    for (let i = 0; i < 60; i++) { const f = 0.12 + Math.pow(r(), 1.1) * 0.86, y = y0 + f * (H - y0), x = rnd(0, W), w = rnd(14, 60) * f * u + 5, h = w * 0.17; const pts = [[x - w, y], [x - w * 0.5, y - h], [x + w * 0.4, y - h * 0.9], [x + w, y + h * 0.1], [x + w * 0.35, y + h], [x - w * 0.6, y + h * 0.8]]; poly('#3a1018', pts); line('rgba(255,190,90,.85)', 1.2, pts.slice(3).concat([pts[0]])); }
    line('#ffe9a0', 2.5, [[0, y0], [W, y0]]);
  }
  const ceilingRock = (k, W, depth, col, edge, seedStep) => {
    const { poly, rnd } = k, pts = [[-10, -10]];
    for (let x = -10; x <= W + 40; x += seedStep) { const d = depth(x / W); pts.push([x, d * rnd(0.82, 1)]); pts.push([x + seedStep * rnd(0.25, 0.45), d * rnd(1.15, 1.75)]); pts.push([x + seedStep * rnd(0.55, 0.75), d * rnd(0.7, 0.95)]); }
    pts.push([W + 40, -10]); poly(col, pts); k.line(edge, 1.5, pts.slice(1, -1));
  };

    // A "Hall of the Mountain King": a colonnade running into the great gate, twin stone kings, lava chasm
  function hall(k, W, H, fires) {
      const { poly, rect, line, disc, glow, band, vgrad, mix, mist, rnd, u } = k, vx = W * 0.5, hy = H * 0.66;
      band(0, H, [[0, '#120a1e'], [0.3, '#2c1536'], [0.55, '#8a3648'], [0.68, '#ee8550'], [0.8, '#7a2a30'], [1, '#2a0c14']]);
      glow(vx, hy - 150 * u, 620 * u, '255,190,110', 0.75);
      // the great gate: a pointed stone arch framing the sealed Mithril gate
      const gw = 190 * u, gt = hy - 440 * u;
      const archPath = (q) => { k.g.beginPath(); k.g.moveTo(vx - gw - q, hy); k.g.lineTo(vx - gw - q, gt + 170 * u); k.g.quadraticCurveTo(vx - gw - q, gt + 20 * u - q, vx, gt - q * 1.5); k.g.quadraticCurveTo(vx + gw + q, gt + 20 * u - q, vx + gw + q, gt + 170 * u); k.g.lineTo(vx + gw + q, hy); k.g.closePath(); };
      for (const [q, c] of [[46, '#5a2440'], [30, '#8e4050'], [14, '#5a2440'], [0, '#160a18']]) { archPath(q * u); k.g.fillStyle = c; k.g.fill(); }
      k.g.save(); archPath(0); k.g.clip(); holdGate(k, vx, hy, u, fires); k.g.restore();
      // colonnade: four pairs of colossal columns, far to near, each with banded drums and a pointed vault rib
      for (let i = 3; i >= (W / 2 > 1060 * u ? -1 : 0); i--) { // very wide screens get one more pair outside
        const f = i < 0 ? 1.2 : [1, 0.7, 0.45, 0.28][i], off = (i < 0 ? 1120 : [820, 590, 440, 335][i]) * u, w = 112 * u * f + 10, base = hy + 190 * u * f, haze = 1 - f;
        const lit = mix('#4c2442', '#d06a58', haze), mid = mix('#331835', '#a84c54', haze), sh = mix('#200f28', '#7e384c', haze), rim = mix('#c0645a', '#ffc088', haze);
        for (const d of [-1, 1]) {
          const x = vx + d * off, top = -20;
          k.g.strokeStyle = mid; k.g.lineWidth = w * 0.42; k.g.beginPath(); k.g.moveTo(x, H * (0.34 - f * 0.2)); k.g.quadraticCurveTo(x - d * off * 0.12, H * (0.12 - f * 0.2), vx + d * off * 0.2, H * (0.11 - f * 0.2)); k.g.stroke();
          rect(mid, x - w / 2, top, w, base - top); rect(d < 0 ? lit : sh, x + w * 0.16, top, w * 0.34, base - top); rect(d < 0 ? sh : lit, x - w / 2, top, w * 0.34, base - top);
          for (const dx of [-0.16, 0.16]) line(sh, 1.5, [[x + dx * w, top], [x + dx * w, base]]);
          line(rim, 2 * f + 0.6, [[x - d * w / 2, top], [x - d * w / 2, base]]);
          const cap = H * (0.34 - f * 0.2);
          for (const [yy, ww, hh] of [[cap, 1.5, 18], [cap + 22 * f, 1.28, 12], [cap + 38 * f, 1.12, 40], [base - 40 * f, 1.3, 16], [base - 22 * f, 1.62, 26]]) { rect(mid, x - w * ww / 2, yy, w * ww, hh * f * u + 3); rect(rim, x - w * ww / 2, yy, w * ww, 2); }
          for (let j = -2; j <= 2; j++) poly(rim, [[x + j * w * 0.2 - 5 * f, cap + 58 * f], [x + j * w * 0.2, cap + 48 * f], [x + j * w * 0.2 + 5 * f, cap + 58 * f], [x + j * w * 0.2, cap + 68 * f]]);
          const by = cap + 150 * u * f + 60 * u; rect(sh, x - 13 * f - 3, by, 26 * f + 6, 8 * f + 2); poly('#ffcf66', [[x - 10 * f - 2, by], [x - 3 * f, by - 22 * f - 5], [x + 2, by - 12 * f], [x + 6 * f, by - 30 * f - 5], [x + 10 * f + 2, by]]); glow(x, by - 10 * f, 90 * f + 20, '255,160,70', 0.55); fires.push({ x, y: by - 10 * f, r: 40 * f + 14, ph: i * 1.7 + d });
        }
        mist(base, 120 * u, '240,140,100', 0.28 * haze + 0.06);
      }
      const kc = { lit: '#b45a56', mid: '#7a3650', shade: '#4a2040', rim: '#ffb078' };
      king(k, vx - 392 * u, hy + 96 * u, 360 * u, kc, 1); king(k, vx + 392 * u, hy + 96 * u, 360 * u, kc, -1);
      viaduct(k, -10, W + 10, hy + 96 * u, H * 0.87, 13, '#2c1230', '#e0806a');
      // the grand stair: from the threshold of the great gate down onto the bridge, widening as it comes
      { const n = 12, y0 = hy - 2 * u, y1 = hy + 96 * u, sh = (y1 - y0) / n, half = (i) => (168 + 70 * i / n) * u;
        for (let i = 0; i < n; i++) { const y = y0 + i * sh, a = half(i), b = half(i + 1);
          poly(i % 2 ? '#8e4050' : '#9a4a54', [[vx - b, y + sh + 0.5], [vx - a, y], [vx + a, y], [vx + b, y + sh + 0.5]]); rect('#e8a078', vx - a, y, a * 2, 1.6 * u); rect('#4a1c34', vx - b, y + sh - 2.4 * u, b * 2, 2.4 * u); }
        poly('rgba(90,30,50,.55)', [[vx - 34 * u, y0], [vx + 34 * u, y0], [vx + 52 * u, y1], [vx - 52 * u, y1]]); // the worn runner down the middle
        for (const d of [-1, 1]) { const top = [vx + d * (half(0) + 6 * u), y0], bot = [vx + d * (half(n) + 6 * u), y1]; // stone balustrades with a lamp post at the foot
          poly('#5a2440', [[top[0] - d * 8 * u, top[1] - 16 * u], [top[0] + d * 8 * u, top[1] - 16 * u], [bot[0] + d * 8 * u, bot[1] - 16 * u], [bot[0] + d * 8 * u, bot[1]], [bot[0] - d * 8 * u, bot[1]], [top[0] - d * 8 * u, top[1]]]);
          line('#e8a078', 2 * u, [[top[0], top[1] - 16 * u], [bot[0], bot[1] - 16 * u]]);
          for (const [px, py] of [top, bot]) { rect('#6a2c46', px - 9 * u, py - 30 * u, 18 * u, 30 * u); rect('#e8a078', px - 11 * u, py - 33 * u, 22 * u, 3 * u); disc('#ffcf66', px, py - 38 * u, 4.5 * u); glow(px, py - 38 * u, 30 * u, '255,190,90', 0.6); } } }
      mist(H * 0.86, 90 * u, '255,130,70', 0.4);
      const zone = k.g ? k.g.__zone : null; if (k.g) k.g.__zone = null; lavaLake(k, W, H, H * 0.865, [[0, '#ffd45a'], [0.25, '#ff8a26'], [0.7, '#c83c14'], [1, '#6a1810']]); if (k.g) k.g.__zone = zone;
      ceilingRock(k, W, (f) => (50 + 60 * Math.abs(f - 0.5) * 2) * u, '#0c0614', '#5a2844', 58 * u);
    }

  const make = (g, W, H, seed) => kit(g, W, H, seed);
  // sleeper's footprint around (x, y) in units of s: x -205..195, y -115..95
  const SPRITE = { x: -135, y: -125, w: 330, h: 185 };
  return {
    backdrop(g, W, H) { const fires = []; DwarfStone.use(g).__zone = 'back'; hall(make(g, W, H, 21), W, H, fires); g.__zone = null; return fires; },
    dais(g, x, y, s, base) { return dais(make(g, 400, 1032, 5150), x, y, s, base); },
    dragon(s) { return U.cache(SPRITE.w * s, SPRITE.h * s, (g) => dragonBody(make(g, 400, 1032, 7), -SPRITE.x * s, -SPRITE.y * s, s), true); },
    drawBody(g, c, x, y, s, breathe) { const foot = y + 28 * s; g.drawImage(c, x + SPRITE.x * s, foot - (foot - y - SPRITE.y * s) * breathe, SPRITE.w * s, SPRITE.h * s * breathe); },
    head(g, x, y, s, open) { dragonHead(make(g, 400, 1032, 9), x, y, s, open); },
    trinkets(g, x, y, s) { trinkets(make(g, 400, 1032, 3), x, y, s); },
  };
})();

// ---------------------------------------------------------------- mithril silver: the hold's stone and backdrop
// DwarfStone.use(g) lets g.__zone ('back' | 'rock' | 'hall' | null) turn the colours painted on g to silver while the
// scenery is baked. Three steps keep places apart: backdrop (dim) < bare rock (dark) < icon halls (light).
// Saturated colours (gold, fire, banners, timber) stay as they are; null paints furniture untouched.
const DwarfStone = (() => {
  const RAMP = [[0, 11, 13, 16], [50, 47, 52, 59], [105, 102, 110, 120], [180, 170, 180, 189], [255, 242, 246, 250]];
  const at = (l) => { let i = 1; while (i < RAMP.length - 1 && l > RAMP[i][0]) i++; const a = RAMP[i - 1], b = RAMP[i], u = Math.max(0, Math.min(1, (l - a[0]) / (b[0] - a[0]))); return [1, 2, 3].map((k) => Math.round(a[k] + (b[k] - a[k]) * u)); };
  const seen = new Map();
  function tone(c, zone) {
    const key = zone + c; let v = seen.get(key); if (v !== undefined) return v;
    let r, gg, b, a = 1; v = c;
    if (c[0] === '#') { const h = c.length === 4 ? c.replace(/[0-9a-f]/gi, '$&$&') : c; [r, gg, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); }
    else { const m = c.match(/[\d.]+/g); if (m) [r, gg, b, a = 1] = m.map(Number); }
    if (r !== undefined) { const mx = Math.max(r, gg, b), sat = mx ? (mx - Math.min(r, gg, b)) / mx : 0, keep = zone === 'back' ? sat > 0.6 && mx > 200 : sat > 0.6;
      if (!keep) { const l = 0.3 * r + 0.59 * gg + 0.11 * b, [x, y, z] = at(zone === 'back' ? 7 + l * 0.5 : zone === 'hall' ? 30 + l * 1.3 : l * 0.75); v = `rgba(${x},${y},${z},${a})`; } }
    seen.set(key, v); return v;
  }
  function use(g) {
    for (const p of ['fillStyle', 'strokeStyle']) { const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, p); Object.defineProperty(g, p, { configurable: true, get: () => d.get.call(g), set: (v) => d.set.call(g, g.__zone && typeof v === 'string' ? tone(v, g.__zone) : v) }); }
    for (const p of ['createLinearGradient', 'createRadialGradient']) g[p] = (...args) => { const gr = CanvasRenderingContext2D.prototype[p].apply(g, args), zone = g.__zone; if (zone) { const add = gr.addColorStop.bind(gr); gr.addColorStop = (o, c) => add(o, tone(c, zone)); } return gr; };
    return g;
  }
  return { use };
})();

// ---------------------------------------------------------------- dwarf folk: side-view armoured dwarves
// DwarfFolk.draw(g, d): d = {x, y (feet), dir, ph, beard, tunic, k:'lamp|pick|mug|spear|staff|hammer', act:'walk|idle|climb|mine|hammer|drink', f:0..1 swing}
const DwarfFolk = (() => {
  const STEEL = '#808896', HI = '#b6bec9', LO = '#4c5360', GOLD = '#e0b83a', SKIN = '#e8b890', SKIN2 = '#d49a74';
  const circ = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); };
  const ease = (t) => t * t * (3 - 2 * t);
  const cache = new Map();
  const sh = (c, a) => { const key = c + a; let v = cache.get(key); if (v) return v; const n = parseInt(c.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; const f = a < 0 ? 0 : 255, p = Math.abs(a); v = `rgb(${r + (f - r) * p | 0},${gg + (f - gg) * p | 0},${b + (f - b) * p | 0})`; cache.set(key, v); return v; };
  function limb(g, sx, sy, hx, hy, l1, l2, bend, col, w, col2) { let dx = hx - sx, dy = hy - sy, d = Math.hypot(dx, dy) || 1; const mx = l1 + l2 - 0.01; if (d > mx) { hx = sx + dx / d * mx; hy = sy + dy / d * mx; dx = hx - sx; dy = hy - sy; d = mx; }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d, ex = sx + ux * a + (-uy) * h * bend, ey = sy + uy * a + ux * h * bend;
    g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = col2 || col; g.lineWidth = w * 0.92; g.beginPath(); g.moveTo(ex, ey); g.lineTo(hx, hy); g.stroke(); return [hx, hy, ex, ey]; }
  
  function body(g,d,ph,act,f){f=f||0;const k=d.k,wood='#6a4428',sw=Math.sin(ph),walk=act==='walk'||act==='climb',sit=act==='sit'||act==='eat'||act==='drink'||act==='read'||act==='throne',dance=act==='dance',bob=walk?Math.abs(Math.sin(ph))*1.3:dance?Math.abs(sw)*4:0,y=sit?7:-bob; // sitting: the hips drop to seat height
   const hipY=-19+y,shY=-30+y,hy=-39.5+y,hx=1.2,tp=ease(f);
   // ---- legs: long, clearly alternating, knee forward, boots point right
   function leg(front){const s=front?1:-1,climb=act==='climb',p=climb?0:walk?sw*s*0.78:(front?.7:-.7)*(act==='idle'?0:.5),fx=p*6.5+(front?1:-1)*(walk?0:1.2),lift=climb?Math.max(0,sw*s)*7:walk?Math.max(0,Math.cos(ph)*s)*3.4:dance?Math.max(0,sw*s)*6:0;
    const col=front?'#4a382b':'#2e231b';const r=limb(g,0,hipY,sit?(front?10:6.5):dance?s*(3+lift*.8):fx,-.8-lift,9.4,9.4,-1,col,5.6);
    g.fillStyle=front?'#6e5a40':'#54442f';g.fillRect(r[0]-2.9,-9.6-lift,5.8,2.2);
    g.fillStyle=front?'#2a1d15':'#1c130e';g.beginPath();g.moveTo(r[0]-3,-5.6-lift);g.lineTo(r[0]+2.4,-5.6-lift);g.quadraticCurveTo(r[0]+7.2,-4.4-lift,r[0]+7,-.2-lift);g.lineTo(r[0]-3.4,-.2-lift);g.fill()}
   // ---- hand targets
   let HN,HF,tAng=null;
   if(act==='mine'||act==='hammer'){const hx2=-1.5+tp*13,hy2=shY-12+tp*14;HN=[hx2,hy2];tAng=-2.15+tp*2.3;HF=[hx2-Math.cos(tAng)*5,hy2-Math.sin(tAng)*5];}
   else if(act==='drink'||act==='eat'){const u=Math.max(0,Math.min(1,.5+Math.sin(ph)*1.4));HN=[9-u*.5,shY+11-u*(shY+11-hy-6)];HF=[4,shY+11]} // up to the mouth and down again
   else if(act==='read'){HN=[10.5,shY+8];HF=[7,shY+9]}
   else if(sit){HN=[8,shY+11];HF=[3,shY+11]}
   else if(dance){HN=[9,shY-7-sw*6];HF=[-9,shY-7+sw*6]}
   else if(act==='climb'){HN=[6,shY-13-sw*5];HF=[6,shY-13+sw*5]}
   else{const sh2=(Math.abs(sw)*1.5);HN=[3-sw*6.5,shY+13-sh2];HF=[3+sw*6.5,shY+13-sh2];
    if(act!=='climb'&&(k==='spear'||k==='staff')){HN=[7,shY+12];HF=[-2+sw*2,shY+13]}
    if(k==='pick'||k==='hammer'){HN=[7,shY+7];HF=[3+sw*5,shY+13-sh2]}
    if(act==='idle'){HF=[-1.5,shY+13]; if(!(k==='spear'||k==='staff'||k==='pick'||k==='hammer'))HN=[3.5,shY+13]}}
   // ---- cape
   g.fillStyle=sh(d.tunic,-.45);g.beginPath();g.moveTo(-3.5,shY+1);g.quadraticCurveTo(-11.5-(walk?sw*1.2:0),-17,-8-(walk?sw*3.5:0),-3);g.lineTo(-1.5,-5);g.lineTo(-1.5,shY+4);g.fill();
   leg(false);
   // ---- far arm (behind torso)
   const fa=limb(g,-.5,shY+1.2,HF[0],HF[1],7.6,7.4,1,sh(d.tunic,-.42),4.2,sh(d.tunic,-.42));g.fillStyle=sh(SKIN,-.3);circ(g,fa[0],fa[1],2.5);g.fill();
   // ---- torso
   if(!d.fem){
   g.fillStyle=sh(d.tunic,-.18);g.beginPath();g.moveTo(-5.6,hipY);g.lineTo(6.8,hipY);g.lineTo(8.2,-15.5+y);g.lineTo(-6.6,-15.5+y);g.fill();g.fillStyle=GOLD;g.fillRect(-6.6,-16.4+y,14.8,1.1);
   g.fillStyle=d.tunic;g.beginPath();g.moveTo(-5.8,shY+1);g.quadraticCurveTo(0,shY-2.4,6,shY+1);g.quadraticCurveTo(8.4,-25+y,6.8,hipY);g.lineTo(-5.6,hipY);g.closePath();g.fill();
   if(k==='hammer'){g.fillStyle='#6a4428';g.beginPath();g.moveTo(-5.6,shY+3);g.lineTo(8,shY+3);g.lineTo(9.6,-15+y);g.lineTo(-6.6,-15+y);g.fill();g.fillStyle='#3a2212';g.fillRect(-5.6,shY+3,13.6,1.5)}
   else{g.fillStyle=STEEL;g.beginPath();g.moveTo(-5.2,shY+1.2);g.quadraticCurveTo(0,shY-2.3,5.8,shY+1);g.quadraticCurveTo(7.8,-26+y,6.6,-25.5+y);g.lineTo(-5.2,-25.5+y);g.fill();g.fillStyle=HI;g.fillRect(-4.6,shY+1.6,1.8,5);g.fillStyle=LO;g.fillRect(-5.2,-26.5+y,12,1.2)}
   g.fillStyle='#3a2416';g.fillRect(-5.8,hipY-1.8,12.8,3.2);g.fillStyle=GOLD;g.beginPath();g.roundRect(3.4,hipY-2.4,3.6,4.2,.8);g.fill();
   }
   leg(true);
   if(d.fem){ // long flared skirt from a narrow waist, gold hem; only the boots show under it
    const sw2=walk?sw*2.2:0,hem=Math.min(-2.5,(act==='climb'?-8:-4.2)+y),w=act==='climb'?.7:1;
    g.fillStyle=sh(d.tunic,.04);g.beginPath();g.moveTo(-4,hipY-4);g.lineTo(5.2,hipY-4);g.quadraticCurveTo(7.6,hipY+4,11.4*w+sw2,hem);g.quadraticCurveTo(1+sw2,hem+2.6,-10.4*w+sw2,hem);g.quadraticCurveTo(-6.4,hipY+4,-4,hipY-4);g.fill();
    g.fillStyle=sh(d.tunic,-.3);for(const o of[-5.6,4.6]){g.beginPath();g.moveTo(o*.3,hipY);g.lineTo(o+1.6+sw2,hem+.6);g.lineTo(o-1.6+sw2,hem+.6);g.fill()}
    g.strokeStyle=GOLD;g.lineWidth=1.5;g.beginPath();g.moveTo(-10.1*w+sw2,hem-.9);g.quadraticCurveTo(1+sw2,hem+1.7,11.1*w+sw2,hem-.9);g.stroke();
    // bodice: pinched at the waist, open collar
    g.fillStyle=d.tunic;g.beginPath();g.moveTo(-4.8,shY+1);g.quadraticCurveTo(.2,shY-2.2,5.2,shY+1);g.quadraticCurveTo(9,shY+5.5,4.8,hipY-3);g.lineTo(-3.8,hipY-3);g.quadraticCurveTo(-5.4,shY+6,-4.8,shY+1);g.fill();
    g.fillStyle=SKIN2;g.beginPath();g.moveTo(-.4,shY-1);g.lineTo(4.6,shY-.4);g.lineTo(2.6,shY+3.2);g.fill();g.fillStyle=GOLD;circ(g,2.6,shY+3.6,1.1);g.fill();
    g.fillStyle='#3a2416';g.fillRect(-4.2,hipY-4.6,9.6,2.6);g.fillStyle=GOLD;g.fillRect(1.6,hipY-5,3,3.4);
   }
   // ---- head, profile
   g.fillStyle=SKIN;g.beginPath();g.ellipse(hx,hy,6.2,6.9,0,0,7);g.fill();
   g.fillStyle='#e0a07c';circ(g,hx+6.5,hy+.3,2.3);g.fill();g.fillStyle='rgba(255,255,255,.3)';circ(g,hx+6,hy-.5,.75);g.fill();
   g.fillStyle=SKIN2;circ(g,hx-2.8,hy+.6,1.8);g.fill();
   g.fillStyle='rgba(225,110,95,.42)';circ(g,hx+3.2,hy+1.4,1.4);g.fill();
   if(d.fem){ // dwarf women: clean chin, one thick plait swinging well clear of the back
    const sway=walk?Math.sin(ph*2)*.8:0;
    for(let i=0;i<9;i++){const t=i/8,bx=hx-5.4-Math.sin(t*2.6)*6.2-t*1.6+sway*t,by=hy-1+t*(-14.5+y-hy+1);g.fillStyle=i%2?sh(d.beard,.22):d.beard;g.beginPath();g.ellipse(bx,by,3.5-t*1.3,2.5,i%2?.5:-.5,0,7);g.fill();if(i===8){g.fillStyle=GOLD;g.fillRect(bx-2.2,by+1.4,4.4,1.8);g.fillStyle=d.beard;g.beginPath();g.moveTo(bx-1.8,by+3);g.lineTo(bx+1.8,by+3);g.lineTo(bx-1.6+sway,by+8);g.fill()}}
    g.fillStyle='#b8505a';g.beginPath();g.ellipse(hx+5.2,hy+3.2,1.6,.9,0,0,7);g.fill(); }
   else{
   // beard (profile, hangs in front of the chest, ends above the belt)
   g.fillStyle=sh(d.beard,-.22);g.beginPath();g.moveTo(hx-4.4,hy+1.4);g.quadraticCurveTo(hx-4.6,-24+y,hx+3.6,-19.5+y);g.quadraticCurveTo(hx+11,-23+y,hx+8.4,hy+2);g.quadraticCurveTo(hx+3,hy+5,hx-4.4,hy+1.4);g.fill();
   g.fillStyle=d.beard;g.beginPath();g.moveTo(hx-2.6,hy+2);g.quadraticCurveTo(hx-2.4,-24+y,hx+3.8,-20.8+y);g.quadraticCurveTo(hx+3,-28+y,hx+7.6,hy+2);g.quadraticCurveTo(hx+3,hy+4,hx-2.6,hy+2);g.fill();
   g.strokeStyle=sh(d.beard,.3);g.lineWidth=.8;for(const o of[0,2.4,4.8]){g.beginPath();g.moveTo(hx+o,hy+4.4);g.quadraticCurveTo(hx+o+.8,(hy-22)/2,hx+o+.8,-22+y);g.stroke()}
   g.fillStyle=GOLD;g.fillRect(hx+.8,-26+y,4.4,1.5);
   g.fillStyle=d.beard;g.beginPath();g.moveTo(hx+8.6,hy+1.4);g.quadraticCurveTo(hx+5.4,hy+5.4,hx+1.4,hy+3.2);g.quadraticCurveTo(hx+5,hy+1.6,hx+7,hy+.8);g.fill();
   }
   // eye + brow
   if(act==='sleep'){g.strokeStyle='#2a1a10';g.lineWidth=.9;g.beginPath();g.moveTo(hx+2.4,hy-2.4);g.quadraticCurveTo(hx+4,hy-1.2,hx+5.6,hy-2.4);g.stroke()}else{g.fillStyle='#fff';g.beginPath();g.ellipse(hx+3.9,hy-2.6,1.9,1.6,0,0,7);g.fill();g.fillStyle='#2a1a10';circ(g,hx+4.6,hy-2.5,1);g.fill();g.fillStyle='#fff';g.fillRect(hx+4.4,hy-3.1,.7,.7);}
   if(d.fem){g.strokeStyle='#2a1a10';g.lineWidth=.7;g.beginPath();g.moveTo(hx+5.4,hy-3.6);g.lineTo(hx+6.6,hy-4.4);g.stroke()}
   g.strokeStyle=sh(d.beard,-.35);g.lineWidth=1.7;g.lineCap='round';g.beginPath();g.moveTo(hx+1.6,hy-4.3);g.lineTo(hx+6,hy-4.9);g.stroke();
   if(d.fem){ // crown of braids + gold circlet (keeps the miner's lamp below)
    g.fillStyle=d.beard;g.beginPath();g.moveTo(hx+6.2,hy-4.6);g.quadraticCurveTo(hx+6.4,hy-12,hx-.6,hy-11.6);g.quadraticCurveTo(hx-9.4,hy-10.5,hx-8,hy+1);g.quadraticCurveTo(hx-7,hy+7.5,hx-3,hy+6.6);g.quadraticCurveTo(hx-4.6,hy+2,hx-1.6,hy-1);g.quadraticCurveTo(hx-.4,hy-5.6,hx+6.2,hy-4.6);g.fill();
    for(let i=0;i<4;i++){g.fillStyle=i%2?sh(d.beard,.22):d.beard;circ(g,hx-4.4+i*2.9,hy-11.2-(i===1||i===2?1.1:0),2.3);g.fill()}
    g.strokeStyle=GOLD;g.lineWidth=1.5;g.beginPath();g.moveTo(hx-6.8,hy-6.2);g.quadraticCurveTo(hx,hy-9.6,hx+6,hy-6.8);g.stroke();g.fillStyle='#8fe2ff';circ(g,hx+4.6,hy-7.6,1.3);g.fill();
   }else{
   // helmet + horn + crest
   g.fillStyle=STEEL;g.beginPath();g.moveTo(hx-6.8,hy-5);g.quadraticCurveTo(hx-7.4,hy-14.5,hx,hy-15);g.quadraticCurveTo(hx+7.8,hy-14.5,hx+7.4,hy-5);g.closePath();g.fill();
   g.fillStyle=HI;g.beginPath();g.moveTo(hx-6.2,hy-5.8);g.quadraticCurveTo(hx-6.6,hy-13,hx-.5,hy-14);g.quadraticCurveTo(hx-3,hy-10,hx-3,hy-5.8);g.fill();
   g.fillStyle=LO;g.fillRect(hx-7.2,hy-7.4,15.4,2.8);g.fillStyle=GOLD;g.fillRect(hx-7.2,hy-7.4,15.4,1);for(const x of[-4.2,-.8,2.6,5.6]){circ(g,hx+x,hy-5.6,.6);g.fill()}
   g.fillStyle=STEEL;g.fillRect(hx+6,hy-4.8,1.9,4.2);g.fillStyle=HI;g.fillRect(hx+6,hy-4.8,.7,4.2);
   g.fillStyle=d.tunic;g.beginPath();g.moveTo(hx-3.8,hy-14.2);g.quadraticCurveTo(hx-2.8,hy-21.5,hx+4,hy-18);g.quadraticCurveTo(hx,hy-17,hx+1,hy-14.4);g.fill();
   g.fillStyle='#f2ead8';g.beginPath();g.moveTo(hx-1,hy-9.2);g.quadraticCurveTo(hx-8,hy-10.5,hx-6.6,hy-19);g.quadraticCurveTo(hx-3.4,hy-13,hx+1.4,hy-12);g.fill();
   }
   if(k==='lamp'||k==='pick'){g.fillStyle='#ffd36a';circ(g,hx+8,hy-9.6,2.2);g.fill();g.fillStyle=LO;g.fillRect(hx+5.8,hy-10.4,2,1.6);g.save();g.globalCompositeOperation='lighter';U.glow(g,hx+8,hy-9.6,16,'rgba(255,205,110,A)',0.5);g.restore()}
   // ---- near arm + tool (in front of the beard)
   const sp=[1.8,shY+1.2];
   function nearArm(H){const r=limb(g,sp[0],sp[1],H[0],H[1],7.6,7.4,1,sh(d.tunic,.06),4.6,sh(d.tunic,.06));g.fillStyle=STEEL;g.fillRect(r[0]-3,r[1]-4.6,6,3.2);g.fillStyle=SKIN;circ(g,r[0],r[1],2.7);g.fill();return r}
   let r;
   if(act==='mine'||act==='hammer'){const L=act==='mine'?18:14,cx=HN[0],cy=HN[1],a=tAng,ex=cx+Math.cos(a)*L,ey=cy+Math.sin(a)*L;
    g.strokeStyle=wood;g.lineWidth=2.5;g.lineCap='round';g.beginPath();g.moveTo(cx-Math.cos(a)*5,cy-Math.sin(a)*5);g.lineTo(ex,ey);g.stroke();
    const nx=-Math.sin(a),ny=Math.cos(a);
    if(act==='mine'){g.strokeStyle=HI;g.lineWidth=3.4;g.beginPath();g.moveTo(ex-nx*7.5,ey-ny*7.5);g.quadraticCurveTo(ex+Math.cos(a)*5,ey+Math.sin(a)*5,ex+nx*7.5,ey+ny*7.5);g.stroke()}
    else{g.save();g.translate(ex,ey);g.rotate(a);g.fillStyle=LO;g.fillRect(-1,-5,9,10);g.fillStyle=HI;g.fillRect(-1,-5,9,2.2);g.restore()}
    r=nearArm(HN)}
   else if(act==='eat'){r=nearArm(HN);g.strokeStyle='#f3ead8';g.lineWidth=2;g.beginPath();g.moveTo(r[0],r[1]);g.lineTo(r[0]+5,r[1]-4);g.stroke();g.fillStyle='#a0522d';g.beginPath();g.ellipse(r[0]+7,r[1]-5.6,4.2,3,-.7,0,7);g.fill()}
   else if(act==='read'){r=nearArm(HN);g.save();g.translate(r[0]+1,r[1]-3);g.rotate(-.35);g.fillStyle='#6a2424';g.fillRect(-2,-8,11,10);g.fillStyle='#efe4c4';g.fillRect(-.6,-6.8,8.4,7.6);g.fillStyle='#8a7a5a';for(const o of[-5,-2.8,-.6])g.fillRect(.6,o,6,.8);g.restore();g.fillStyle=SKIN;circ(g,r[0],r[1],2.7);g.fill()}
   else if(sit||dance){r=nearArm(HN);if(dance&&d.i%2===0){g.fillStyle='#8a5a2a';g.fillRect(r[0]-3,r[1]-9,7,8);g.fillStyle='#fff3b0';g.fillRect(r[0]-3,r[1]-11,7,3)}}
   else if(act==='drink'){r=nearArm(HN);g.save();g.translate(r[0]+1,r[1]-2);g.rotate(-.5-ease(Math.min(1,f*2))*.5);g.fillStyle='#8a5a2a';g.beginPath();g.roundRect(-1,-9,8.4,9.5,1.4);g.fill();g.fillStyle='#fff3b0';g.fillRect(-1,-11,8.4,3);g.fillStyle=HI;g.fillRect(-1,-5.5,8.4,1);g.restore();g.fillStyle=SKIN;circ(g,r[0],r[1],2.7);g.fill()}
   else{
    if(k==='spear'&&act!=='climb'){const x=HN[0]+.5;g.strokeStyle=wood;g.lineWidth=2;g.beginPath();g.moveTo(x,-1);g.lineTo(x,-53);g.stroke();g.fillStyle=HI;g.beginPath();g.moveTo(x,-64);g.lineTo(x+3.4,-52);g.lineTo(x-3.4,-52);g.fill();g.fillStyle=d.tunic;g.fillRect(x-3,-52,6,2)}
    if(k==='staff'&&act!=='climb'){const x=HN[0]+.5;g.strokeStyle=wood;g.lineWidth=2.3;g.beginPath();g.moveTo(x,-1);g.lineTo(x,-52);g.stroke();g.save();g.globalCompositeOperation='lighter';U.glow(g,x,-55,15,'rgba(120,220,255,A)',0.5);g.restore();g.fillStyle='#8fe2ff';circ(g,x,-55,3.3);g.fill();g.fillStyle='#fff';circ(g,x-1,-56,1);g.fill()}
    if(k==='pick'){g.strokeStyle=wood;g.lineWidth=2.5;g.beginPath();g.moveTo(HN[0]+7,HN[1]+9);g.lineTo(HN[0]-7,HN[1]-17);g.stroke();g.strokeStyle=HI;g.lineWidth=3.4;g.beginPath();g.moveTo(HN[0]-16,HN[1]-13);g.quadraticCurveTo(HN[0]-8,HN[1]-22,HN[0]-.5,HN[1]-16);g.stroke()}
    if(k==='hammer'){g.strokeStyle=wood;g.lineWidth=2.6;g.beginPath();g.moveTo(HN[0]+3,HN[1]+8);g.lineTo(HN[0]-6,HN[1]-9);g.stroke();g.fillStyle=LO;g.beginPath();g.roundRect(HN[0]-14,HN[1]-15,11,8,1);g.fill();g.fillStyle=HI;g.fillRect(HN[0]-14,HN[1]-15,11,2.2)}
    r=nearArm(HN);
    if(k==='lamp'){const ax=r[0],ay=r[1];g.strokeStyle='#4a4a52';g.lineWidth=1;g.beginPath();g.moveTo(ax,ay);g.lineTo(ax,ay+3);g.stroke();g.fillStyle='#4a4a52';g.fillRect(ax-3.2,ay+3,6.4,1.4);g.fillStyle='#ffcf6a';g.fillRect(ax-2.4,ay+4.4,4.8,6);g.fillStyle='#4a4a52';g.fillRect(ax-3.2,ay+10.4,6.4,1.4);g.save();g.globalCompositeOperation='lighter';U.glow(g,ax,ay+7.5,17,'rgba(255,200,100,A)',0.5);g.restore()}
    if(k==='mug'){const ax=r[0],ay=r[1];g.fillStyle='#8a5a2a';g.beginPath();g.roundRect(ax-3,ay-9,8.4,9.5,1.4);g.fill();g.fillStyle='#fff3b0';g.fillRect(ax-3,ay-11,8.4,3);g.fillStyle=SKIN;circ(g,ax,ay,2.7);g.fill()}
   }
   g.fillStyle=STEEL;g.beginPath();g.ellipse(1.6,shY+.8,4,3.1,0,0,7);g.fill();g.fillStyle=HI;g.fillRect(-1.6,shY-1.3,4.4,1);g.fillStyle=GOLD;circ(g,1.6,shY+1.1,.8);g.fill();
  }
  
  return { draw(g, d) { g.save(); g.translate(d.x, d.y); g.scale(0.9 * (d.dir < 0 ? -1 : 1), 0.9); const act = d.act || 'walk';
    if (act === 'sleep') { // lying on their back, head on a pillow, under a blanket
      if (d.prop) { g.fillStyle = '#7a6448'; g.beginPath(); g.roundRect(-25, -5, 50, 6, 3); g.fill(); }
      g.fillStyle = '#e8dcc0'; g.beginPath(); g.roundRect(-25, -11, 15, 8, 4); g.fill();
      g.save(); g.translate(21, -8); g.rotate(-Math.PI / 2); body(g, d, 0, 'sleep', 0); g.restore();
      g.fillStyle = sh(d.tunic, -.15); g.beginPath(); g.moveTo(-9, -1); g.quadraticCurveTo(-10, -18, 2, -18); g.quadraticCurveTo(16, -14, 24, -12); g.quadraticCurveTo(26, -5, 24, -1); g.closePath(); g.fill(); g.fillStyle = GOLD; g.fillRect(-9, -4, 33, 1.4);
    } else {
      if (d.prop && act !== 'dance') { g.fillStyle = '#7a5030'; g.fillRect(-8, -11.5, 14, 4); g.fillStyle = '#4a3020'; g.fillRect(-6, -8, 3, 8); g.fillRect(2, -8, 3, 8); }
      body(g, d, d.ph, act, d.f || 0); }
    g.restore(); } };
})();

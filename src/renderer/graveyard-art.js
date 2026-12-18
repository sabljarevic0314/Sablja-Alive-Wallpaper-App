'use strict';
// Painters for the Haunted Graveyard backdrop: night sky, a gothic cathedral deep in a black forest, a few black houses.
// Painted into offscreen canvases by modes/graveyard.js; only cloud() runs per frame.
const GraveArt = (() => {
  const TAU = Math.PI * 2;
  const grad = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => gr.addColorStop(p, c)); return gr; };
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const poly = (g, pts, fill) => { path(g, pts); g.fillStyle = fill; g.fill(); };
  const circ = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
  const rect = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const mist = (g, W, y, h, rgb, a) => { g.fillStyle = grad(g, y - h, y, [[0, `rgba(${rgb},0)`], [1, `rgba(${rgb},${a})`]]); g.fillRect(0, y - h, W, h); g.fillStyle = grad(g, y, y + h * 0.5, [[0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]); g.fillRect(0, y, W, h * 0.5); };
  function sky(g, W, H, gy, stops, o = {}) {
    const q = U.rng(13); g.fillStyle = grad(g, 0, gy, stops); g.fillRect(0, 0, W, H);
    for (let i = 0; i < W * H / 4200; i++) rect(g, q() * W, q() * gy * 0.78, q() < 0.95 ? 1 : 2, 1, `rgba(220,225,255,${0.15 + q() * 0.6})`);
    for (let i = 0; i < (o.wisps ?? 16); i++) { const x = q() * W, y = H * (0.08 + q() * 0.5), w = 120 + q() * 300, h = 3 + q() * 6; g.fillStyle = `rgba(${o.cloud || '110,112,180'},${0.1 + q() * 0.14})`; g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 0.2, y - h * 2.2, x + w, y - h * 0.6); g.quadraticCurveTo(x + w * 0.1, y + h * 0.6, x - w, y); g.fill(); }
  }
  // faceted far range: irregular broken ridgeline with shaded gullies on the moonlit flank
  function range(g, W, base, hMin, hMax, step, col, lit, seed) {
    const q = U.rng(seed), main = [[-60, base - hMin]]; for (let x = -60 + step * 0.6; x < W + step; x += step * (0.35 + q() * 0.65)) main.push([x, base - (main.length % 2 ? hMin + q() * (hMax - hMin) : hMin * (0.45 + q() * 0.5))]);
    const pts = [[-60, base + 400]]; for (let i = 0; i < main.length - 1; i++) { const [x0, y0] = main[i], [x1, y1] = main[i + 1]; pts.push(main[i]); for (let k = 1; k < 4; k++) pts.push([x0 + (x1 - x0) * k / 4 + (q() - 0.5) * 12, y0 + (y1 - y0) * (k / 4) + (q() - 0.5) * 22]); }
    pts.push(main[main.length - 1], [W + 200, base + 400]); poly(g, pts, col);
    if (!lit) return; g.save(); path(g, pts); g.clip();
    for (let i = 1; i < main.length - 1; i++) { const [x, y] = main[i]; if (y > main[i - 1][1] || y > main[i + 1][1]) continue; const [lx, ly] = main[i - 1]; poly(g, [[x, y - 3], [x + (lx - x) * 0.75, y + (ly - y) * 0.75 - 6], [x - step * 0.12, y + 40 + q() * 20], [x - step * 0.2, y + 88 + q() * 30], [x + 4, y + 46]], lit); }
    g.restore();
  }
  // wind-torn night cloud: a flat-bellied silhouette with a moonlit upper rim
  function cloud(g, c) {
    const q = U.rng(c.seed), w = c.w * 0.85; g.save(); g.translate(c.x, c.y);
    for (const [dx, dy, k] of [[0, 0, 1], [w * 0.42, 15, 0.62], [-w * 0.5, 9, 0.45]]) {
      const s = w * k, h = 20 * k + q() * 8, shape = (off) => { g.beginPath(); g.moveTo(dx - s, dy + off); g.bezierCurveTo(dx - s * 0.55, dy - h * 0.2 + off, dx - s * 0.5, dy - h + off, dx - s * 0.18, dy - h * 0.75 + off); g.bezierCurveTo(dx - s * 0.05, dy - h * 1.5 + off, dx + s * 0.32, dy - h * 1.35 + off, dx + s * 0.38, dy - h * 0.55 + off); g.bezierCurveTo(dx + s * 0.6, dy - h * 0.8 + off, dx + s * 0.72, dy - h * 0.1 + off, dx + s, dy + off); g.quadraticCurveTo(dx, dy + h * 0.45 + off, dx - s, dy + off); g.closePath(); };
      shape(-2.5); g.fillStyle = 'rgba(170,176,232,.42)'; g.fill(); shape(0); g.fillStyle = 'rgba(22,22,52,.9)'; g.fill();
    }
    g.restore();
  }
  function swell(g, W, base, amp, col, seed, rim) { const q = U.rng(seed), p = q() * 9, f = (x) => base - amp * Math.sin(x * 0.0036 + p) - amp * 0.4 * Math.sin(x * 0.0113 + p * 3); g.beginPath(); g.moveTo(0, base + 400); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, f(x)); g.lineTo(W, base + 400); g.fillStyle = col; g.fill(); if (rim) { g.strokeStyle = rim; g.lineWidth = 1.5; g.beginPath(); for (let x = 0; x <= W + 8; x += 8) x ? g.lineTo(x, f(x)) : g.moveTo(x, f(x)); g.stroke(); } return f; }
  function tree(g, x, y, len, w, col, seed, lean = 0) { const q = U.rng(seed); g.strokeStyle = col; g.lineCap = 'round'; const br = (px, py, a, l, wd, d) => { const nx = px + Math.cos(a) * l, ny = py + Math.sin(a) * l, k = (q() - 0.5) * 0.9; g.lineWidth = wd; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a + k) * l * 0.55, py + Math.sin(a + k) * l * 0.55, nx, ny); g.stroke(); if (d > 0) { br(nx, ny, a - 0.3 - q() * 0.55, l * 0.76, wd * 0.64, d - 1); br(nx, ny, a + 0.25 + q() * 0.55, l * 0.7, wd * 0.6, d - 1); } }; br(x, y, -Math.PI / 2 + lean, len, w, 5); }
  function arch(g, x, y, w, h, fill) { g.fillStyle = fill; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x - w / 2, y - h + w * 0.7); g.quadraticCurveTo(x - w / 2, y - h + w * 0.1, x, y - h); g.quadraticCurveTo(x + w / 2, y - h + w * 0.1, x + w / 2, y - h + w * 0.7); g.lineTo(x + w / 2, y); g.fill(); }
  // ------------------------------------------------ round 2: abbey + gargoyles + far black village + green light
  const GREEN = 'rgba(110,255,170,A)';
  function rose(g, x, y, R, col) { U.glow(g, x, y, R * 3.6, GREEN, 0.5); circ(g, x, y, R, '#9fe8c0'); circ(g, x, y, R * 0.62, '#d2fadf'); g.strokeStyle = col; g.lineWidth = R * 0.1; g.beginPath(); g.arc(x, y, R, 0, TAU); g.stroke(); g.lineWidth = R * 0.07; for (let i = 0; i < 12; i++) { const an = i * TAU / 12; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an) * R, y + Math.sin(an) * R); g.stroke(); g.beginPath(); g.arc(x + Math.cos(an + 0.26) * R * 0.76, y + Math.sin(an + 0.26) * R * 0.76, R * 0.17, 0, TAU); g.stroke(); } circ(g, x, y, R * 0.18, col); }
  const night = { purple: [[0, '#06040f'], [0.45, '#1c1540'], [0.82, '#43296a'], [1, '#66396f']], teal: [[0, '#040610'], [0.45, '#101d3a'], [0.85, '#23405c'], [1, '#315668']], violet: [[0, '#050613'], [0.45, '#171a45'], [0.82, '#33316c'], [1, '#4c5084']] };
  // one whole gothic cathedral, x = middle of the front, base = its foot; about 430 wide, 520 tall at s = 1
  function cathedral(g, x, base, s) {
    const body = '#151230', face = '#1e1a40', lit = '#322d60', deep = '#0d0a22', edge = 'rgba(180,170,238,.42)';
    const line = (pts, w = 1.4, c = edge) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke(); };
    const win = (cx, y, w, h) => { arch(g, cx, y + 3, w + 8, h + 8, deep); U.glow(g, cx, y - h * 0.5, h * 0.6, GREEN, 0.28); g.save(); arch(g, cx, y, w, h, '#8cf0bc'); g.fillStyle = grad(g, y - h, y, [[0, '#d8ffe6'], [1, '#3fa978']]); g.fill(); g.restore(); rect(g, cx - 0.9, y - h + 4, 1.8, h - 4, deep); for (let t = 0.3; t < 0.8; t += 0.24) rect(g, cx - w / 2, y - h * t, w, 1.6, deep); };
    const pinnacle = (cx, y, w, h) => { rect(g, cx - w / 2, y - h * 0.45, w, h * 0.45, face); poly(g, [[cx - w * 0.75, y - h * 0.45], [cx, y - h], [cx + w * 0.75, y - h * 0.45]], body); line([[cx - w * 0.75, y - h * 0.45], [cx, y - h]], 1.1); circ(g, cx, y - h - 2, 1.8, lit); };
    g.save(); g.translate(x, base); g.scale(s, s);
    // side aisles with buttresses
    for (const d of [-1, 1]) {
      poly(g, [[d * 118, 0], [d * 214, 0], [d * 214, -128], [d * 118, -176]], body); line([[d * 118, -176], [d * 214, -128]]);
      for (const bx of [146, 184]) win(d * bx, -24, 18, 70);
      for (const [bx, h] of [[126, 190], [165, 160], [212, 138]]) { rect(g, d * bx - 6, -h, 12, h, face); rect(g, d * bx - 6, -h, 3.5, h, lit); rect(g, d * bx - 9, -46, 18, 46, face); pinnacle(d * bx, -h, 13, 52); }
    }
    // towers
    for (const d of [-1, 1]) {
      const cx = d * 90;
      rect(g, cx - 40, -330, 80, 330, body); rect(g, cx - 40, -330, 14, 330, lit); rect(g, cx - 26, -330, 24, 330, face);
      for (const y of [-128, -232, -330]) { rect(g, cx - 45, y, 90, 7, lit); line([[cx - 45, y], [cx + 45, y]], 1.2); }
      for (const dx of [-14, 14]) { win(cx + dx, -244, 15, 68); win(cx + dx, -142, 15, 60); }
      win(cx, -26, 20, 70);
      poly(g, [[cx - 38, -330], [cx, -502], [cx + 38, -330]], body); poly(g, [[cx - 38, -330], [cx, -502], [cx - 10, -330]], lit); line([[cx - 38, -330], [cx, -502], [cx + 38, -330]]);
      for (let t = 0.16; t < 0.9; t += 0.15) for (const e of [-1, 1]) { const px = cx + e * 38 * (1 - t), py = -330 - 172 * t; poly(g, [[px, py - 4], [px + e * 8, py - 7], [px, py + 5]], e < 0 ? lit : body); }
      poly(g, [[cx - 14, -352], [cx, -386], [cx + 14, -352]], face); arch(g, cx, -353, 9, 22, '#7fe0ae');
      for (const e of [-40, 40]) pinnacle(cx + e, -330, 12, 64);
      rect(g, cx - 1.2, -528, 2.4, 28, body); rect(g, cx - 7, -521, 14, 2.4, body);
    }
    // central gable, rose window, portal
    rect(g, -50, -250, 100, 250, face); poly(g, [[-56, -250], [0, -352], [56, -250]], face); poly(g, [[-56, -250], [0, -352], [-34, -250]], lit); line([[-56, -250], [0, -352], [56, -250]], 2);
    rect(g, -1.5, -378, 3, 28, body); rect(g, -9, -370, 18, 3, body); rect(g, -50, -150, 100, 6, lit);
    rose(g, 0, -204, 38, deep); circ(g, 0, -286, 9, deep); circ(g, 0, -286, 5.5, '#9ff3c6');
    for (let i = 0; i < 3; i++) arch(g, 0, 0, 78 - i * 14, 126 - i * 14, [lit, deep, face][i]);
    U.glow(g, 0, -40, 66, GREEN, 0.5); arch(g, 0, 0, 36, 82, '#8cf0bc'); rect(g, -1, -76, 2, 76, deep);
    for (let i = 0; i < 4; i++) rect(g, -56 - i * 14, i * 8, 112 + i * 28, 9, i % 2 ? body : lit);
    g.restore();
  }
  // ------------------------------------------------ round 4: the cathedral alone with a few black houses in a black forest
  // ragged spruce silhouette: drooping boughs, uneven on both sides
  function spruce(g, x, base, h, w, col, q) {
    const n = Math.max(5, Math.round(h / 17)), side = (d) => { const pts = []; for (let i = 1; i <= n; i++) { const t = i / n, bw = w * (0.12 + 0.88 * t) * (0.78 + q() * 0.38), y = base - h + h * 0.93 * t; pts.push([x + d * bw * 0.5, y + h * 0.018 + q() * 3], [x + d * bw * 0.2, y - h * 0.012]); } return pts; };
    const R = side(1), L = side(-1).reverse(); g.beginPath(); g.moveTo(x + (q() - 0.5) * 3, base - h - 5); for (const [px, py] of R) g.lineTo(px, py); g.lineTo(x + w * 0.07, base - h * 0.04); g.lineTo(x + w * 0.07, base + 8); g.lineTo(x - w * 0.07, base + 8); g.lineTo(x - w * 0.07, base - h * 0.04); for (const [px, py] of L) g.lineTo(px, py); g.closePath(); g.fillStyle = col; g.fill();
  }
  // a belt of forest from x0 to x1; height(x) shapes the treeline, ground(x) is where the trunks stand
  function forest(g, x0, x1, ground, height, step, col, seed, o = {}) {
    const q = U.rng(seed);
    g.fillStyle = col; g.beginPath(); g.moveTo(x0, ground(x0) + 220); for (let x = x0; x <= x1; x += 12) g.lineTo(x, ground(x) - Math.min(24, height(x) * 0.22)); g.lineTo(x1, ground(x1) + 220); g.fill();
    for (let x = x0; x <= x1; x += step * (0.55 + q() * 0.8)) {
      const h = height(x) * (0.62 + q() * 0.55); if (h < 10) continue;
      if (o.dead && q() < o.dead) { tree(g, x, ground(x) + 4, h * 0.34, h * 0.075, col, (seed + x) | 0, (q() - 0.5) * 0.3); continue; }
      spruce(g, x, ground(x) + q() * 8, h, h * (0.36 + q() * 0.14), col, q);
    }
  }
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // black house standing on the ground line, lit windows painted into the backdrop
  function cottage(g, x, ground, w, h, tilt, seed, wins) {
    const q = U.rng(seed), col = '#0b0820';
    g.save(); g.translate(x, ground); g.rotate(tilt); const rh = w * (0.75 + q() * 0.4), ax = (q() - 0.5) * w * 0.25;
    poly(g, [[-w / 2, 10], [-w / 2 - 3, -h], [w / 2 + 3, -h], [w / 2, 10]], '#120e2e');
    rect(g, w * 0.2, -h - rh * 0.76, 8, rh * 0.5, col);
    poly(g, [[-w / 2 - 12, -h + 3], [-w * 0.18 + ax * 0.5, -h - rh * 0.5], [ax, -h - rh], [w / 2 + 12, -h + 3]], col);
    poly(g, [[-w / 2 - 12, -h + 3], [-w * 0.18 + ax * 0.5, -h - rh * 0.5], [ax, -h - rh], [-w * 0.22, -h + 3]], 'rgba(165,130,225,.2)');
    g.strokeStyle = 'rgba(180,160,240,.3)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-w / 2 - 12, -h + 3); g.lineTo(-w * 0.18 + ax * 0.5, -h - rh * 0.5); g.lineTo(ax, -h - rh); g.stroke();
    for (const d of [-1, 1]) { const wx = d * w * 0.22, wy = -h * 0.55; if (d > 0 && q() < 0.35) { rect(g, wx - 4, wy - 6, 8, 11, '#06050f'); continue; } if (wins) wins.push({ x: x + wx - wy * Math.sin(tilt), y: ground + wy }); U.glow(g, wx, wy, 20, 'rgba(255,186,96,A)', 0.7); rect(g, wx - 4, wy - 6, 8, 11, '#ffd47c'); rect(g, wx - 0.7, wy - 6, 1.4, 11, col); }
    g.restore();
  }
  // o: cx, s (cathedral scale), lift (ground height above the road), houses [[dx, w, h, tilt]], wall (edge forest height)
  function woods(g, W, H, gy, o) {
    const cx = W * o.cx, level = gy - o.lift;
    range(g, W, gy - 175, 70, 215, 250, '#322458', 'rgba(190,140,220,.13)', 31); mist(g, W, gy - 180, 100, '150,95,170', 0.4);
    forest(g, -20, W + 20, (x) => level - 62 - Math.sin(x * 0.0052) * 22, (x) => 52 + Math.sin(x * 0.011) * 12, 15, '#2b2056', 11);
    mist(g, W, level - 52, 70, '140,98,174', 0.5);
    forest(g, -20, W + 20, (x) => level - 26 - Math.sin(x * 0.0081 + 2) * 14, (x) => 74 + 46 * smooth(180, 620, Math.abs(x - cx)), 22, '#1b1440', 23, { dead: 0.05 });
    mist(g, W, level - 16, 52, '135,96,170', 0.42);
    // the clearing: one solid piece of ground that everything stands on
    const ground = (x) => level + 16 * smooth(260, 900, Math.abs(x - cx));
    g.beginPath(); g.moveTo(0, gy + 60); for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, ground(x)); g.lineTo(W, gy + 60); g.fillStyle = grad(g, level, gy, [[0, '#1c143e'], [1, '#0d0920']]); g.fill();
    // the walls stand ON the ground line (the steps run down over it), on a stone footing as wide as the whole building
    cathedral(g, cx, level + 1, o.s);
    for (const d of [-1, 1]) { poly(g, [[cx + d * 62 * o.s, level - 5], [cx + d * 228 * o.s, level - 5], [cx + d * 240 * o.s, level + 9], [cx + d * 62 * o.s, level + 9]], '#15102f'); rect(g, cx + (d < 0 ? -228 : 62) * o.s, level - 6, 166 * o.s, 1.6, 'rgba(180,170,238,.3)'); }
    const tuft = U.rng(19); g.strokeStyle = '#0e0a22'; g.lineWidth = 1.5; for (let i = 0; i < 90; i++) { const d = i % 2 ? 1 : -1, x = cx + d * (66 + tuft() * 190) * o.s, y = level + 9 + tuft() * 3; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + (tuft() - 0.5) * 7, y - 4 - tuft() * 7); g.stroke(); }
    // path from the doors down to the road, lit green by the open doorway
    const door = level + 33 * o.s; g.beginPath(); g.moveTo(cx - 54 * o.s, door); g.bezierCurveTo(cx - 50, door + 20, cx - 150, gy - 26, cx - 190, gy + 20); g.lineTo(cx + 60, gy + 20); g.bezierCurveTo(cx - 10, gy - 30, cx + 66, door + 20, cx + 54 * o.s, door); g.closePath(); g.fillStyle = grad(g, level, gy, [[0, 'rgba(120,230,175,.3)'], [1, 'rgba(150,130,220,.07)']]); g.fill();
    const q = U.rng(77); for (const [dx] of o.houses) for (const e of [-1, 1]) { const x = cx + dx * o.s + e * (50 + q() * 16); spruce(g, x, ground(x) + 2, 62 + q() * 44, 32 + q() * 12, '#150f33', q); }
    for (const [dx, w, h, tilt] of o.houses) { const x = cx + dx * o.s, k = 1.35 * Math.max(0.85, o.s); cottage(g, x, ground(x) + 14, w * k, h * k, tilt, (dx + 900) | 0, o.wins); }
    // the black forest closing in from both sides, rooted below the road
    const wall = (x) => o.wall * smooth(o.open, o.open + 620, Math.abs(x - cx)) * (1 - 0.72 * Math.exp(-(((x - o.lampX) / 62) ** 2)));
    forest(g, -30, cx - o.open, (x) => gy - 30 + Math.sin(x * 0.013) * 6, wall, 27, '#0f0b28', 41, { dead: 0.08 });
    forest(g, cx + o.open, W + 30, (x) => gy - 30 + Math.sin(x * 0.011) * 6, wall, 27, '#0f0b28', 57, { dead: 0.08 });
    mist(g, W, gy - 28, 44, '135,100,172', 0.24);
    forest(g, -30, cx - o.open - 200, () => gy + 8, (x) => wall(x) * 0.55, 34, '#07050f', 63);
    forest(g, cx + o.open + 200, W + 30, () => gy + 8, (x) => wall(x) * 0.62, 34, '#07050f', 87);
    swell(g, W, gy - 6, 6, '#07050f', 29);
  }
  // the cathedral's place: s = size, lift = ground height above the road, wall / open = edge forest height and clearing
  const SHAPE = { s: 0.74, lift: 122, wall: 250, open: 220, houses: [[-350, 46, 32, -0.05], [-278, 38, 28, 0.04], [292, 42, 30, 0.05]] };
  // o: cx = cathedral x, lampX = the street lamp (the forest parts around it), wins = array that receives lit house windows
  const land = (g, W, H, gy, o) => woods(g, W, H, gy, { ...SHAPE, ...o, cx: o.cx / W }); // woods() takes cx as a fraction
  const backdrop = (g, W, H, gy) => sky(g, W, H, gy, night.purple, { cloud: '150,105,180', wisps: 10 });
  // points that pulse with green light: rose window and doorway
  const lamps = (gy, cx) => { const base = gy - SHAPE.lift + 1; return [{ x: cx, y: base - 204 * SHAPE.s, r: 80 }, { x: cx, y: base - 40 * SHAPE.s, r: 62 }]; };
  return { backdrop, land, cloud, lamps, SHAPE, GREEN };
})();

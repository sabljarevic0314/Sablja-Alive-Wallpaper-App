'use strict';
// The things that fly in the Sky Islands: the three great visitors (island turtle, phoenix, ornithopter), the two
// airships (wind skiff, lantern pavilion) and the balloons (wind-temple silk, paper lantern, koi, silk cluster).
// Every shape is painted once per mood into small sprites; draw() only moves and turns them, plus a few thin
// ribbons, flames and plumes. mood = { n: night 0..1, d: dusk 0..1 }.
const SkyFlyers = (() => {
  const TW = Math.PI * 2;
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
  const poly = (g, c, pts) => { path(g, pts); g.closePath(); g.fillStyle = c; g.fill(); };
  const line = (g, c, pts, w) => { path(g, pts); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
  const disc = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TW); g.fill(); };
  const shape = (g, c, fn) => { g.beginPath(); fn(); g.closePath(); g.fillStyle = c; g.fill(); };
  const edge = (g, fn, c = 'rgba(40,28,66,.6)', w = 1.3) => { g.beginPath(); fn(); g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
  // a pointed feather from a root toward a tip
  const feather = (g, x, y, a, len, w, c, rib) => { const tx = x + Math.cos(a) * len, ty = y + Math.sin(a) * len, nx = -Math.sin(a) * w, ny = Math.cos(a) * w; shape(g, c, () => { g.moveTo(x, y); g.quadraticCurveTo(x + (tx - x) * 0.5 + nx, y + (ty - y) * 0.5 + ny, tx, ty); g.quadraticCurveTo(x + (tx - x) * 0.55 - nx * 0.7, y + (ty - y) * 0.55 - ny * 0.7, x, y); }); if (rib) line(g, rib, [[x, y], [x + (tx - x) * 0.85, y + (ty - y) * 0.85]], 0.8); };

  const hullBoat = (g, x0, x1, y, depth, c, dk) => { const b = () => { g.moveTo(x0 - 18, y - 12); g.quadraticCurveTo(x0 + 6, y + depth, x0 + 44, y + depth); g.lineTo(x1 - 40, y + depth); g.quadraticCurveTo(x1, y + depth * 0.7, x1 + 20, y - 16); g.lineTo(x1 - 14, y); g.lineTo(x0 + 8, y); };
    shape(g, c, b); poly(g, dk, [[x0 + 8, y + depth * 0.5], [x1 - 6, y + depth * 0.42], [x1 - 40, y + depth], [x0 + 44, y + depth]]); edge(g, b); line(g, '#e8b85c', [[x0 - 18, y - 12], [x0 + 8, y], [x1 - 14, y], [x1 + 20, y - 16]], 3);
    for (let x = x0 + 22; x < x1 - 20; x += 19) { disc(g, '#e8b85c', x, y + depth * 0.32, 3.8); disc(g, '#ffe8a8', x, y + depth * 0.32, 2.4); } };
  const pennon = (g, x, y, len, c) => shape(g, c, () => { g.moveTo(x, y); g.bezierCurveTo(x - len * 0.35, y - 8, x - len * 0.6, y + 9, x - len, y); g.bezierCurveTo(x - len * 0.6, y + 15, x - len * 0.3, y + 1, x, y + 8); });
  const envelope = (g, cols, band) => { const o = () => { g.moveTo(-16, 34); g.bezierCurveTo(-92, -14, -78, -112, 0, -112); g.bezierCurveTo(78, -112, 92, -14, 16, 34); };
    shape(g, cols[0], o); g.save(); g.beginPath(); o(); g.clip(); for (let i = 0; i < cols.length; i++) { const k0 = -1 + i * 2 / cols.length, k1 = -1 + (i + 1) * 2 / cols.length; shape(g, cols[i], () => { g.moveTo(0, -114); g.bezierCurveTo(100 * k0, -96, 100 * k0, -10, 16 * k0, 36); g.lineTo(16 * k1, 36); g.bezierCurveTo(100 * k1, -10, 100 * k1, -96, 0, -114); }); }
      poly(g, 'rgba(50,16,60,.26)', [[20, -120], [100, -120], [100, 40], [8, 40], [36, -40]]); if (band) band(); g.restore(); edge(g, o); };
  const basket = (g, y) => { for (const x of [-14, 14]) line(g, '#5c4038', [[x, 33], [x * 0.8, y]], 1.4); poly(g, '#a8723c', [[-16, y], [16, y], [12, y + 22], [-12, y + 22]]); poly(g, '#7c4c34', [[4, y], [16, y], [12, y + 22], [4, y + 22]]); line(g, '#e8c070', [[-18, y], [18, y]], 3.4); for (let k = 1; k < 3; k++) line(g, 'rgba(60,30,20,.5)', [[-14, y + k * 7], [14, y + k * 7]], 1); };
  const flame = (g, y) => { disc(g, 'rgba(255,170,80,.3)', 0, y, 13); poly(g, '#ffb040', [[-5, y + 7], [0, y - 10], [5, y + 7]]); poly(g, '#fff0a0', [[-2.4, y + 7], [0, y - 2], [2.4, y + 7]]); };

  // a little passenger's head looking toward +x: hair, two eyes with a glint, rosy cheek and a smile
  const head = (g, x, y, r, hair = '#5c3428', skin = '#f0c49c') => {
    shape(g, hair, () => { g.moveTo(x + r * 0.2, y - r * 1.15); g.quadraticCurveTo(x - r * 1.45, y - r * 1.1, x - r * 1.2, y + r * 0.2); g.quadraticCurveTo(x - r * 1.5, y + r * 0.9, x - r * 0.6, y + r * 0.8); });
    disc(g, skin, x, y, r);
    shape(g, hair, () => { g.moveTo(x - r, y + r * 0.2); g.quadraticCurveTo(x - r * 1.2, y - r * 1.25, x + r * 0.1, y - r * 1.15); g.quadraticCurveTo(x + r * 1.15, y - r, x + r * 0.95, y - r * 0.35); g.quadraticCurveTo(x + r * 0.4, y - r * 0.75, x - r * 0.1, y - r * 0.5); g.quadraticCurveTo(x - r * 0.55, y - r * 0.35, x - r, y + r * 0.2); });
    for (const ex of [0.12, 0.66]) { disc(g, '#231a2c', x + r * ex, y - r * 0.04, r * 0.17); disc(g, '#fff', x + r * ex + r * 0.06, y - r * 0.1, r * 0.06); }
    disc(g, 'rgba(232,110,100,.5)', x - r * 0.08, y + r * 0.38, r * 0.2);
    g.strokeStyle = '#8a3a3a'; g.lineWidth = Math.max(0.7, r * 0.13); g.lineCap = 'round'; g.beginPath(); g.arc(x + r * 0.45, y + r * 0.3, r * 0.3, 0.3, Math.PI - 0.5); g.stroke();
  };

  // luna moth wing pair (fore + hind wing with long tail), origin at the wing root
  const mothPair = (g, far) => {
    const fore = () => { g.moveTo(0, 0); g.bezierCurveTo(-10, -50, -60, -84, -104, -62); g.bezierCurveTo(-118, -36, -90, -6, -54, 6); };
    const hind = () => { g.moveTo(-6, 2); g.bezierCurveTo(-50, -2, -96, 8, -108, 40); g.bezierCurveTo(-120, 74, -142, 104, -150, 128); g.bezierCurveTo(-110, 124, -74, 86, -46, 40); };
    const gr = g.createLinearGradient(0, -80, -110, 60); gr.addColorStop(0, far ? '#86c4a0' : '#b6e6c0'); gr.addColorStop(1, far ? '#5c9c80' : '#7cc49c');
    for (const [fn, ex, ey] of [[hind, -78, 26], [fore, -70, -34]]) { shape(g, gr, fn); g.save(); g.beginPath(); fn(); g.clip(); for (let i = 0; i < 5; i++) line(g, 'rgba(60,110,80,.3)', [[-4, 0], [ex * 1.5 - i * 8, ey * 1.5 + (i - 2) * 22]], 0.9);
      if (!far) { disc(g, 'rgba(160,60,120,.5)', ex, ey, 15); disc(g, '#f6e8a0', ex, ey, 10.5); disc(g, '#4a2c68', ex + 1, ey, 5.4); disc(g, 'rgba(255,255,255,.8)', ex - 1, ey - 3, 1.8); } g.restore(); edge(g, fn, 'rgba(50,90,70,.6)', 1.2); }
    line(g, 'rgba(170,70,120,.65)', [[0, 0], [-40, -34], [-98, -58]], 2);
  };

  // ---------------- sprite cache: bounds are [left, top, width, height] around the part's own origin
  const PARTS = {
    ornWing: [[-180, -140, 240, 160], (g) => {
    const wing = (dx, dy, canvas, shade, k) => { const root = [dx, dy], tips = [[-150, -96], [-108, -118], [-58, -122], [-8, -108], [34, -82]].map(([x, y]) => [dx + x * k, dy + y * k]);
      const outline = () => { g.moveTo(root[0] - 24, root[1]); g.lineTo(tips[0][0], tips[0][1]); for (let i = 1; i < tips.length; i++) g.quadraticCurveTo((tips[i - 1][0] + tips[i][0]) / 2 + 4, (tips[i - 1][1] + tips[i][1]) / 2 + 20 * k, tips[i][0], tips[i][1]); g.lineTo(root[0] + 28, root[1] - 4); };
      shape(g, canvas, outline); for (let i = 0; i < tips.length - 1; i++) poly(g, shade, [root, tips[i], [(tips[i][0] + tips[i + 1][0]) / 2 + 2, (tips[i][1] + tips[i + 1][1]) / 2 + 10 * k]]);
      edge(g, outline); for (const t of tips) line(g, '#6c4434', [root, t], 2.4 * k); line(g, '#6c4434', [tips[0], tips[2], tips[4]], 1.2); };
      wing(0, 0, '#f4e6c0', '#d8bc94', 0.92); }],
    ornWingFar: [[-180, -140, 240, 160], (g) => {
    const wing = (dx, dy, canvas, shade, k) => { const root = [dx, dy], tips = [[-150, -96], [-108, -118], [-58, -122], [-8, -108], [34, -82]].map(([x, y]) => [dx + x * k, dy + y * k]);
      const outline = () => { g.moveTo(root[0] - 24, root[1]); g.lineTo(tips[0][0], tips[0][1]); for (let i = 1; i < tips.length; i++) g.quadraticCurveTo((tips[i - 1][0] + tips[i][0]) / 2 + 4, (tips[i - 1][1] + tips[i][1]) / 2 + 20 * k, tips[i][0], tips[i][1]); g.lineTo(root[0] + 28, root[1] - 4); };
      shape(g, canvas, outline); for (let i = 0; i < tips.length - 1; i++) poly(g, shade, [root, tips[i], [(tips[i][0] + tips[i + 1][0]) / 2 + 2, (tips[i][1] + tips[i + 1][1]) / 2 + 10 * k]]);
      edge(g, outline); for (const t of tips) line(g, '#6c4434', [root, t], 2.4 * k); line(g, '#6c4434', [tips[0], tips[2], tips[4]], 1.2); };
      wing(0, 0, '#d8c49c', '#bc9c80', 0.8); }],
    ornBody: [[-180, -102, 310, 166], (g) => {
    // fuselage: a slim wooden skiff
    const body = () => { g.moveTo(112, -6); g.quadraticCurveTo(70, 34, 0, 34); g.lineTo(-62, 20); g.lineTo(-122, 0); g.lineTo(-62, -2); g.quadraticCurveTo(20, 6, 112, -6); };
    shape(g, '#9c6440', body); poly(g, '#6c3c38', [[-122, 0], [-62, 20], [0, 34], [60, 26], [0, 20], [-60, 10]]); edge(g, body); line(g, '#e8b85c', [[-122, 0], [-62, -2], [20, 4], [112, -6]], 2.6);
    for (let x = -40; x < 70; x += 22) line(g, 'rgba(60,30,30,.5)', [[x, 8], [x + 6, 28]], 1);
    poly(g, '#c85c48', [[-112, 0], [-168, -40], [-150, -2]]); poly(g, '#9c3c44', [[-112, 2], [-164, 30], [-146, 4]]);
    // the pilot is a fox aviator: warm fur, cream ruff and muzzle, tall ears, bushy tail, goggles on the brow
    const sw = 0, lin = (_g, x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => gr.addColorStop(o, c)); return gr; };
    const solid = (fns, fill, out, w) => { for (const f of fns) { g.beginPath(); f(); g.strokeStyle = out; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } for (const f of fns) { g.beginPath(); f(); g.fillStyle = fill; g.fill(); } };
    g.save(); g.translate(36, 4); g.scale(0.55, 0.55); g.translate(-12, -4); // seated small, sized like the airship passengers
  // tail behind
  const tail = () => { g.moveTo(-4, 2); g.bezierCurveTo(-24, 4, -36, -14 + sw * 4, -30, -34 + sw * 6); g.bezierCurveTo(-24, -44 + sw * 6, -12, -38, -14, -26); g.bezierCurveTo(-10, -14, -2, -10, 4, -14); };
  solid([tail], lin(g, -34, -40, -4, 0, [[0, '#f0904c'], [1, '#c85a28']]), 'rgba(90,40,20,.7)', 2);
  g.save(); g.beginPath(); tail(); g.clip(); disc(g, '#fff4e0', -28, -38 + sw * 6, 11); g.restore();
  // torso: cream shirt + brown vest
  const torso = () => { g.moveTo(-8, 4); g.bezierCurveTo(-12, -12, -6, -26, 4, -30); g.lineTo(24, -30); g.bezierCurveTo(34, -24, 36, -8, 32, 4); };
  solid([torso], lin(g, 0, -30, 0, 4, [[0, '#a8704a'], [1, '#6c4230']]), 'rgba(50,26,18,.8)'); line(g, 'rgba(255,220,170,.4)', [[24, -28], [30, -8]], 1.4);
  for (const y of [-20, -10]) disc(g, '#e8b85c', 20, y, 2.4);
  line(g, 'rgba(50,26,18,.7)', [[22, -24], [38, -14], [52, -12]], 11); line(g, '#f6ecd0', [[22, -24], [38, -14], [52, -12]], 8.6);
  disc(g, '#6c3c28', 55, -12, 5.6); disc(g, '#8c5a3c', 54, -13, 3.6);
  // ears, back one darker
  const earB = () => { g.moveTo(0, -54); g.bezierCurveTo(-6, -66, -10, -76, -14, -88); g.bezierCurveTo(-2, -82, 6, -70, 9, -58); };
  const earF = () => { g.moveTo(8, -58); g.bezierCurveTo(6, -72, 8, -82, 10, -94); g.bezierCurveTo(20, -84, 24, -70, 22, -58); };
  solid([earB], '#b8501f', 'rgba(90,40,20,.75)', 1.8); solid([earF], lin(g, 0, -94, 0, -58, [[0, '#2c1c18'], [0.3, '#f0904c'], [1, '#e8803c']]), 'rgba(90,40,20,.75)', 1.8);
  shape(g, '#f6dcc0', () => { g.moveTo(11, -60); g.bezierCurveTo(10, -70, 11, -78, 13, -84); g.bezierCurveTo(18, -76, 19, -68, 18, -60); });
  // head: skull + snout
  const skull = () => { g.ellipse(12, -46, 15, 13, 0, 0, TW); };
  const snout = () => { g.moveTo(20, -54); g.bezierCurveTo(32, -52, 40, -46, 48, -42); g.bezierCurveTo(46, -38, 36, -34, 22, -33); };
  solid([skull, snout], lin(g, 0, -58, 0, -32, [[0, '#f29a58'], [1, '#d8682c']]), 'rgba(90,40,20,.75)', 2.2);
  // cream muzzle + cheek ruff
  shape(g, '#fff0dc', () => { g.moveTo(24, -39); g.bezierCurveTo(32, -38, 42, -39, 47, -41); g.bezierCurveTo(44, -35, 34, -33, 22, -33); });
  shape(g, '#fff0dc', () => { g.moveTo(-1, -42); g.lineTo(-7, -37); g.lineTo(0, -37); g.lineTo(-5, -31); g.lineTo(6, -33); g.lineTo(10, -31); g.lineTo(18, -33); g.lineTo(14, -40); g.bezierCurveTo(8, -34, 2, -36, -1, -42); });
  disc(g, '#2a1c20', 48, -42, 3.6); disc(g, 'rgba(255,255,255,.55)', 47, -43.4, 1.1);
  line(g, '#2a1c20', [[40, -37.4], [34, -36.4]], 1.4); // mouth line
  // eye: amber almond, black pupil, dark lash line
  shape(g, '#f6f2e8', () => { g.moveTo(22, -47); g.quadraticCurveTo(28, -53, 35, -48); g.quadraticCurveTo(29, -44, 22, -47); });
  g.save(); g.beginPath(); g.moveTo(22, -47); g.quadraticCurveTo(28, -53, 35, -48); g.quadraticCurveTo(29, -44, 22, -47); g.clip(); disc(g, '#e89a2c', 30, -48, 4.4); disc(g, '#1c1424', 31, -48, 2.6); disc(g, '#fff', 29.6, -49.4, 1.1); g.restore();
  line(g, '#2a1c20', [[21, -46.6], [28, -52.6], [36, -48.6]], 1.7);
  line(g, '#7c3c1c', [[22, -54], [30, -55.6], [36, -52]], 2.2);
  // goggles strapped across the brow
  line(g, '#5c3a22', [[-2, -52], [12, -58], [28, -55]], 3.4);
  for (const [x, y, r] of [[16, -61, 6.4]]) { disc(g, 'rgba(50,26,18,.75)', x, y, r + 2); disc(g, '#c8923c', x, y, r + 1); disc(g, '#8cc8e4', x, y, r - 1.4); g.save(); g.beginPath(); g.arc(x, y, r - 1.4, 0, TW); g.clip(); disc(g, 'rgba(255,255,255,.5)', x - 2, y - 2, 3); disc(g, 'rgba(40,80,140,.45)', x + 2, y + 3, 4); g.restore(); }
  g.restore();
    disc(g, '#ffe8a8', 112, -6, 4.6); line(g, '#6c4434', [[-10, 34], [-18, 52], [22, 52], [16, 34]], 2.4);
    }],
    mothWing: [[-160, -95, 170, 235], (g) => mothPair(g, false)],
    mothWingFar: [[-160, -95, 170, 235], (g) => mothPair(g, true)],
    mothBody: [[-70, -48, 140, 76], (g) => {
      const bd = () => { g.moveTo(26, -4); g.quadraticCurveTo(10, -16, -14, -8); g.quadraticCurveTo(-60, 0, -64, 8); g.quadraticCurveTo(-30, 22, 10, 16); g.quadraticCurveTo(30, 12, 26, -4); };
      shape(g, '#f6f2e8', bd); edge(g, bd, 'rgba(100,80,120,.5)'); for (let i = 0; i < 4; i++) line(g, 'rgba(170,150,180,.55)', [[-22 - i * 10, -4], [-22 - i * 10, 10]], 1);
      disc(g, '#f6f2e8', 30, 0, 11); edge(g, () => g.arc(30, 0, 11, 0, TW), 'rgba(100,80,120,.5)'); disc(g, '#2c2038', 35, -2, 4.4); disc(g, '#fff', 36.4, -3.6, 1.5); disc(g, 'rgba(240,120,130,.45)', 30, 5, 3);
      for (const s of [0, 1]) { const ax = 36, ay = -9; line(g, '#b890c8', [[ax, ay], [ax + 10, ay - 16 - s * 4], [ax + 22 + s * 4, ay - 22 - s * 8]], 1.5); for (let i = 0; i < 5; i++) { const px = ax + 6 + i * 3.6 + s * 1.2, py = ay - 10 - i * 2.6 - s * i; line(g, '#d8b8e4', [[px, py], [px + 3.4, py - 6]], 1); } } }],
    phoWing: [[-180, -180, 220, 200], (g) => {
    const wing = (dx, dy, k, cols) => { for (const [row, c, len] of [[0, cols[0], 1], [1, cols[1], 0.74], [2, cols[2], 0.46]]) for (let i = 0; i < 9; i++) { const t = i / 8; feather(g, dx - t * 22 * k, dy - t * 4, -Math.PI / 2 - 0.1 - t * 1.15, (150 - t * 70 - Math.abs(t - 0.25) * 30) * len * k, 14 * k * (1 - row * 0.2), c, row === 0 ? 'rgba(120,30,50,.45)' : null); }
      shape(g, cols[2], () => { g.moveTo(dx + 14, dy + 4); g.quadraticCurveTo(dx - 4, dy - 40 * k, dx - 52 * k, dy - 30 * k); g.quadraticCurveTo(dx - 30, dy, dx - 24, dy + 10); }); };
      wing(0, 0, 1, ['#d8483c', '#f08038', '#ffc458']); }],
    phoWingFar: [[-180, -180, 220, 200], (g) => {
    const wing = (dx, dy, k, cols) => { for (const [row, c, len] of [[0, cols[0], 1], [1, cols[1], 0.74], [2, cols[2], 0.46]]) for (let i = 0; i < 9; i++) { const t = i / 8; feather(g, dx - t * 22 * k, dy - t * 4, -Math.PI / 2 - 0.1 - t * 1.15, (150 - t * 70 - Math.abs(t - 0.25) * 30) * len * k, 14 * k * (1 - row * 0.2), c, row === 0 ? 'rgba(120,30,50,.45)' : null); }
      shape(g, cols[2], () => { g.moveTo(dx + 14, dy + 4); g.quadraticCurveTo(dx - 4, dy - 40 * k, dx - 52 * k, dy - 30 * k); g.quadraticCurveTo(dx - 30, dy, dx - 24, dy + 10); }); };
      wing(0, 0, 0.82, ['#b83850', '#d8603c', '#f4a044']); }],
    phoBody: [[-50, -100, 180, 140], (g) => {
    const body = () => { g.moveTo(52, -14); g.quadraticCurveTo(20, -18, -34, 2); g.quadraticCurveTo(-4, 30, 38, 18); g.quadraticCurveTo(56, 10, 52, -14); };
    shape(g, '#e86c34', body); shape(g, '#f8b84c', () => { g.moveTo(52, -2); g.quadraticCurveTo(30, 26, -6, 20); g.quadraticCurveTo(24, 6, 52, -2); });
    // neck, head, crest, beak
    shape(g, '#e86c34', () => { g.moveTo(38, -12); g.bezierCurveTo(70, -26, 66, -52, 88, -56); g.lineTo(98, -44); g.bezierCurveTo(78, -40, 84, -8, 52, 8); });
    disc(g, '#f08038', 94, -52, 11); for (const [a, len] of [[-2.7, 44], [-2.4, 34], [-3.0, 30]]) feather(g, 90, -58, a, len, 6, '#f8c058'); poly(g, '#ffd878', [[102, -56], [122, -48], [103, -44]]); disc(g, '#401828', 98, -54, 2.2); disc(g, '#fff4c0', 98.6, -54.6, 0.8);
    }],
    flipFront: [[-60, -8, 90, 92], (g) => {
    const flipper = (x, y, a, len, w, c, rim) => { g.save(); g.translate(x, y); g.rotate(a); shape(g, c, () => { g.moveTo(-w, 0); g.quadraticCurveTo(-w * 0.4, len * 0.7, -len * 0.5, len); g.quadraticCurveTo(w * 0.9, len * 0.7, w, 0); }); line(g, rim, [[w, 0], [w * 0.5, len * 0.55], [-len * 0.45, len * 0.98]], 1.6); for (let i = 1; i < 5; i++) disc(g, 'rgba(30,50,70,.3)', -i * len * 0.07, i * len * 0.17, w * 0.2); g.restore(); };
      flipper(0, 0, 0, 74, 19, '#6c9888', '#c8ecc8'); }],
    flipFrontFar: [[-60, -8, 90, 88], (g) => {
    const flipper = (x, y, a, len, w, c, rim) => { g.save(); g.translate(x, y); g.rotate(a); shape(g, c, () => { g.moveTo(-w, 0); g.quadraticCurveTo(-w * 0.4, len * 0.7, -len * 0.5, len); g.quadraticCurveTo(w * 0.9, len * 0.7, w, 0); }); line(g, rim, [[w, 0], [w * 0.5, len * 0.55], [-len * 0.45, len * 0.98]], 1.6); for (let i = 1; i < 5; i++) disc(g, 'rgba(30,50,70,.3)', -i * len * 0.07, i * len * 0.17, w * 0.2); g.restore(); };
      flipper(0, 0, 0, 70, 17, '#4c7478', '#a8d0b8'); }],
    flipBack: [[-40, -8, 64, 62], (g) => {
    const flipper = (x, y, a, len, w, c, rim) => { g.save(); g.translate(x, y); g.rotate(a); shape(g, c, () => { g.moveTo(-w, 0); g.quadraticCurveTo(-w * 0.4, len * 0.7, -len * 0.5, len); g.quadraticCurveTo(w * 0.9, len * 0.7, w, 0); }); line(g, rim, [[w, 0], [w * 0.5, len * 0.55], [-len * 0.45, len * 0.98]], 1.6); for (let i = 1; i < 5; i++) disc(g, 'rgba(30,50,70,.3)', -i * len * 0.07, i * len * 0.17, w * 0.2); g.restore(); };
      flipper(0, 0, 0, 46, 13, '#6c9888', '#c8ecc8'); }],
    flipBackFar: [[-44, -8, 70, 68], (g) => {
    const flipper = (x, y, a, len, w, c, rim) => { g.save(); g.translate(x, y); g.rotate(a); shape(g, c, () => { g.moveTo(-w, 0); g.quadraticCurveTo(-w * 0.4, len * 0.7, -len * 0.5, len); g.quadraticCurveTo(w * 0.9, len * 0.7, w, 0); }); line(g, rim, [[w, 0], [w * 0.5, len * 0.55], [-len * 0.45, len * 0.98]], 1.6); for (let i = 1; i < 5; i++) disc(g, 'rgba(30,50,70,.3)', -i * len * 0.07, i * len * 0.17, w * 0.2); g.restore(); };
      flipper(0, 0, 0, 52, 13, '#4c7478', '#a8d0b8'); }],
    turHead: [[74, -44, 102, 80], (g) => {
    // head and neck
    shape(g, '#7ca890', () => { g.moveTo(80, -4); g.bezierCurveTo(104, -10, 112, -38, 140, -36); g.bezierCurveTo(166, -34, 170, -8, 150, -2); g.bezierCurveTo(128, 6, 114, 22, 80, 28); });
    shape(g, '#c8d8a8', () => { g.moveTo(80, 18); g.bezierCurveTo(114, 14, 128, 0, 152, -3); g.bezierCurveTo(130, 8, 116, 26, 80, 28); });
    disc(g, '#20303c', 148, -22, 4); disc(g, '#fff', 149.4, -23.4, 1.3); line(g, '#3c5c5c', [[166, -13], [150, -9]], 1.6); for (const [x, y] of [[122, -22], [112, -10], [100, 2], [134, -28]]) disc(g, 'rgba(40,80,80,.35)', x, y, 4);
    }],
    turShell: [[-130, -130, 240, 190], (g) => {
    poly(g, '#7ca890', [[-92, 14], [-124, 24], [-90, 26]]);
    // shell: faceted plates and a ridged skirt
    const shell = () => { g.moveTo(-104, 18); g.bezierCurveTo(-92, -58, 60, -70, 98, 12); g.quadraticCurveTo(2, 40, -104, 18); };
    shape(g, '#8c6c54', shell); g.save(); g.beginPath(); shell(); g.clip(); poly(g, '#6c4c4c', [[10, -70], [110, -20], [110, 50], [30, 50], [44, -4]]);
    for (const [x, y, r] of [[-62, -8, 24], [-14, -26, 28], [38, -18, 24], [74, 4, 16], [-88, 12, 16]]) { const hex = []; for (let i = 0; i < 6; i++) hex.push([x + Math.cos(i * TW / 6) * r, y + Math.sin(i * TW / 6) * r * 0.76]); poly(g, 'rgba(255,214,160,.22)', hex); line(g, 'rgba(50,28,40,.55)', hex.concat([hex[0]]), 1.6); } g.restore();
    shape(g, '#c8a878', () => { g.moveTo(-108, 17); g.quadraticCurveTo(2, 40, 102, 11); g.quadraticCurveTo(4, 56, -108, 17); }); for (let x = -88; x < 90; x += 20) line(g, 'rgba(80,50,50,.45)', [[x, 24 + Math.cos(x / 70) * 5], [x + 2, 34 + Math.cos(x / 70) * 6]], 1.2);
    edge(g, shell);
    // the little isle it carries: turf, pines, a shrine with a lantern, a trickle off the side
    shape(g, '#6c8c4c', () => { g.moveTo(-76, -28); g.quadraticCurveTo(-40, -58, 0, -54); g.quadraticCurveTo(46, -52, 64, -26); g.quadraticCurveTo(0, -40, -76, -28); });
    for (const [x, y, h] of [[-56, -36, 30], [-40, -45, 40], [36, -42, 34], [50, -34, 22]]) for (let k = 0; k < 3; k++) { const w = h * 0.28 * (1 - k * 0.22), yy = y - k * h * 0.24; poly(g, k === 2 ? '#5c8c58' : '#2c5444', [[x - w, yy], [x, yy - h * 0.45], [x + w, yy]]); }
    g.fillStyle = '#f6e6c8'; g.fillRect(-16, -72, 30, 21); g.fillStyle = '#c4a894'; g.fillRect(2, -72, 12, 21); poly(g, '#3c5a80', [[-26, -70], [-12, -82], [10, -82], [24, -70]]); g.fillStyle = '#f6e6c8'; g.fillRect(-9, -94, 16, 12); poly(g, '#3c5a80', [[-18, -92], [-5, -108], [3, -108], [16, -92]]); line(g, '#e8b85c', [[-1, -108], [-1, -120]], 1.8); disc(g, '#e8b85c', -1, -121, 2.6);
    g.fillStyle = '#4c3860'; g.fillRect(-5, -64, 7, 13); disc(g, '#ffe0a0', -1, -88, 2.6);
    }],
    skiffSail: [[-152, -140, 304, 96], (g) => {
    const wing = () => { g.moveTo(-146, -50); g.bezierCurveTo(-80, -134, 60, -136, 146, -78); g.quadraticCurveTo(100, -72, 74, -54); g.quadraticCurveTo(46, -78, 6, -56); g.quadraticCurveTo(-24, -80, -62, -52); g.quadraticCurveTo(-96, -74, -146, -50); };
    shape(g, '#e8845c', wing); g.save(); g.beginPath(); wing(); g.clip(); poly(g, '#f4c45c', [[-30, -150], [36, -150], [56, -40], [-40, -40]]); poly(g, 'rgba(110,40,70,.28)', [[60, -150], [160, -150], [160, -30], [80, -40]]); for (const x of [-96, -42, 14, 70, 116]) line(g, '#7c4c44', [[0, -122], [x, -52]], 1.8); g.restore(); edge(g, wing); line(g, '#ffe8b0', [[-140, -55], [-60, -112], [30, -122], [108, -100]], 2);
    }],
    skiffHull: [[-130, -112, 280, 164], (g) => {
    for (const [a, b] of [[-62, -52], [6, -56], [74, -54]]) line(g, '#6c4c3c', [[a, b], [a * 0.4, 20]], 1.4); line(g, '#5c3830', [[0, 24], [0, -108]], 4);
    const hull = () => { g.moveTo(-124, -2); g.quadraticCurveTo(-60, 48, 20, 46); g.quadraticCurveTo(100, 42, 142, -8); g.quadraticCurveTo(132, -16, 126, -2); g.quadraticCurveTo(40, 22, -70, 16); g.quadraticCurveTo(-104, 10, -124, -2); };
    shape(g, '#f4ecd8', hull); poly(g, '#4c8cb4', [[-92, 24], [-40, 34], [30, 34], [104, 18], [80, 36], [20, 46], [-50, 40]]); edge(g, hull); line(g, '#e8b85c', [[-124, -2], [-70, 16], [40, 22], [126, -2], [142, -8]], 2.6);
    for (const [x, y, hair, robe] of [[-30, 16, '#3c2430', '#e8845c'], [34, 18, '#8c5428', '#c8604c']]) { poly(g, robe, [[x - 8, y], [x - 5, y - 17], [x + 5, y - 17], [x + 8, y]]); line(g, '#f4c45c', [[x - 6, y - 8], [x + 6, y - 8]], 2.2); line(g, robe, [[x + 1, y - 14], [x + 9, y - 9]], 3.4); disc(g, '#f0c49c', x + 10, y - 8, 2.2); head(g, x, y - 24, 7.5, hair); }
    }],
    pavilion: [[-130, -152, 260, 246], (g) => {
    const bag = () => { g.moveTo(0, -140); g.bezierCurveTo(96, -138, 142, -86, 118, -50); g.quadraticCurveTo(80, -14, 0, -12); g.quadraticCurveTo(-80, -14, -118, -50); g.bezierCurveTo(-142, -86, -96, -138, 0, -140); };
    shape(g, '#b83c4c', bag); g.save(); g.beginPath(); bag(); g.clip(); for (const k of [-0.85, -0.45, 0, 0.45, 0.85]) { edge(g, () => { g.moveTo(0, -142); g.bezierCurveTo(150 * k, -120, 150 * k, -40, 40 * k, -10); }, '#ecc06c', 4); } poly(g, 'rgba(60,16,50,.3)', [[36, -150], [160, -150], [160, 0], [52, 0]]); g.fillStyle = 'rgba(255,210,160,.28)'; g.beginPath(); g.ellipse(-46, -100, 26, 34, 0.5, 0, TW); g.fill(); g.restore(); edge(g, bag); line(g, '#ecc06c', [[-112, -46], [-60, -24], [0, -18], [60, -24], [112, -46]], 5); disc(g, '#ecc06c', 0, -142, 6);
    for (const x of [-92, -40, 40, 92]) line(g, '#6c4c3c', [[x, -30], [x * 0.7, 30]], 1.4);
    poly(g, '#ecd8b0', [[-50, 56], [-50, 28], [50, 28], [50, 56]]); poly(g, '#35295c', [[-72, 30], [-48, 14], [48, 14], [72, 30], [56, 28], [-56, 28]]); line(g, '#e8b85c', [[-72, 30], [-48, 14], [48, 14], [72, 30]], 2);
    for (let x = -38; x <= 38; x += 19) { g.fillStyle = '#ffd880'; g.fillRect(x - 4.5, 36, 9, 13); line(g, '#6c4c3c', [[x, 36], [x, 49]], 1); }
    hullBoat(g, -78, 78, 56, 28, '#8c5838', '#58323a');
    }],
    balSilk: [[-80, -132, 160, 214], (g) => { envelope(g, ['#35537c', '#4c8cb4', '#8cc8d8', '#4c8cb4', '#35537c'], () => { for (const [y, c] of [[-70, '#e8b85c'], [-6, '#e8b85c']]) line(g, c, [[-90, y - 8], [-34, y + 4], [34, y + 4], [90, y - 8]], 4); for (const [x, y] of [[-34, -40], [0, -36], [34, -40]]) { poly(g, '#ffe8a8', [[x, y - 12], [x + 5, y], [x, y + 12], [x - 5, y]]); } }); basket(g, 56); line(g, '#e8b85c', [[0, -110], [0, -128]], 2.4); }],
    balPaper: [[-72, -126, 144, 174], (g) => { const o = () => { g.moveTo(-38, 42); g.bezierCurveTo(-52, -8, -68, -92, -34, -106); g.quadraticCurveTo(0, -122, 34, -106); g.bezierCurveTo(68, -92, 52, -8, 38, 42); }; shape(g, '#f49448', o); g.save(); g.beginPath(); o(); g.clip(); disc(g, '#ffd068', 0, 14, 52); disc(g, '#fff0b0', 0, 30, 28); poly(g, 'rgba(150,40,50,.25)', [[24, -130], [80, -130], [80, 50], [20, 50]]); for (const k of [-0.6, 0, 0.6]) edge(g, () => { g.moveTo(34 * k, -116); g.quadraticCurveTo(84 * k, -50, 38 * k, 42); }, 'rgba(140,50,40,.5)', 1.6); g.restore(); edge(g, o); line(g, '#7c3c30', [[-40, 42], [40, 42]], 5); }],
    balKoi: [[-80, -124, 176, 188], (g) => { const body = () => { g.moveTo(76, -34); g.bezierCurveTo(60, -96, -30, -96, -70, -50); g.lineTo(-70, -30); g.bezierCurveTo(-30, 18, 60, 22, 76, -34); };
    poly(g, '#e8845c', [[-14, -80], [6, -118], [38, -76]]); shape(g, '#f6efe0', body); g.save(); g.beginPath(); body(); g.clip(); for (const [x, y, r] of [[-4, -64, 28], [42, -46, 18], [-52, -34, 20]]) disc(g, '#d8543c', x, y, r); poly(g, 'rgba(80,30,60,.2)', [[-110, -24], [80, -30], [80, 30], [-110, 30]]); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) edge(g, () => { g.arc(-40 + i * 24 + (j % 2) * 12, -52 + j * 18, 11, -1.1, 1.1); }, 'rgba(120,50,50,.4)', 1.2); g.restore(); edge(g, body);
    disc(g, '#201830', 54, -46, 6); disc(g, '#fff', 56, -48, 2); poly(g, '#e8845c', [[8, -22], [-20, 14], [26, -4]]); line(g, '#a83c3c', [[76, -32], [64, -26]], 2.4); line(g, '#e8b85c', [[72, -26], [86, 4]], 1.4); line(g, '#e8b85c', [[66, -22], [66, 8]], 1.4);
    for (const x of [-26, 22]) line(g, '#5c4038', [[x, -4], [x * 0.45, 34]], 1.3); basket(g, 36); }],
    koiTail: [[-48, -46, 56, 92], (g) => { poly(g, '#f6efe0', [[0, -10], [-38, -40], [-24, 0], [-38, 38], [0, 10]]); poly(g, '#d8543c', [[-12, -19], [-38, -40], [-30, -18]]); line(g, 'rgba(40,28,66,.6)', [[0, -10], [-38, -40], [-24, 0], [-38, 38], [0, 10]], 1.3); }],
    basketPlain: [[-22, 30, 44, 50], (g) => { basket(g, 52); line(g, '#5c4038', [[0, 40], [0, 52]], 1.4); poly(g, '#3c4c78', [[-11, 52], [-9, 47], [1, 47], [3, 52]]); head(g, -4, 42, 6.5, '#8c5428'); }],
  };
  // the five silk balloons of the cluster, one sprite each so they can jostle
  const CLUSTER = [[-46, -52, 26, '#e8845c', '#b85048'], [42, -60, 30, '#4c8cb4', '#35607c'], [-6, -92, 34, '#f4c45c', '#c89040'], [-28, -22, 22, '#8c6cb4', '#5c4484'], [30, -18, 24, '#d8607c', '#a03c5c']];
  CLUSTER.forEach(([, , r, c, dk], i) => { PARTS['silk' + i] = [[-r * 1.3, -r * 1.15, r * 2.6, r * 2.4], (g) => {
    const o = () => { g.moveTo(0, -r); g.bezierCurveTo(r * 1.25, -r, r * 1.05, r * 0.6, 0, r * 1.1); g.bezierCurveTo(-r * 1.05, r * 0.6, -r * 1.25, -r, 0, -r); };
    shape(g, c, o); g.save(); g.beginPath(); o(); g.clip(); poly(g, dk, [[r * 0.2, -r * 1.2], [r * 1.4, -r * 1.2], [r * 1.4, r * 1.4], [r * 0.35, r * 1.4]]); disc(g, 'rgba(255,255,255,.35)', -r * 0.4, -r * 0.45, r * 0.22); g.restore(); edge(g, o); }]; });

  const SHARP = 1.2; // sprites are painted a little above 1:1 so they stay crisp on large screens
  const cache = {};
  const TINT = { night: 'rgba(40,34,100,.5)', dusk: 'rgba(130,44,96,.34)' };
  function sprite(name, mood) {
    const key = name + mood;
    if (cache[key]) return cache[key];
    const [[x, y, w, h], paint] = PARTS[name];
    return (cache[key] = U.cache(Math.ceil(w * SHARP), Math.ceil(h * SHARP), (g) => {
      if (mood === 'day') { g.scale(SHARP, SHARP); g.translate(-x, -y); g.lineJoin = 'round'; paint(g); return; }
      g.drawImage(sprite(name, 'day'), 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = TINT[mood]; g.fillRect(0, 0, w * SHARP, h * SHARP);
    }, true));
  }
  // draw a part at the current transform, cross-faded like the backdrop
  function put(g, name, mood) {
    const [x, y, w, h] = PARTS[name][0], base = g.globalAlpha;
    g.drawImage(sprite(name, 'day'), x, y, w, h);
    if (mood.n > 0.01) { g.globalAlpha = base * mood.n; g.drawImage(sprite(name, 'night'), x, y, w, h); }
    if (mood.d > 0.01) { g.globalAlpha = base * mood.d * 0.85; g.drawImage(sprite(name, 'dusk'), x, y, w, h); }
    g.globalAlpha = base;
  }
  function joint(g, name, mood, x, y, a, sx = 1, sy = 1) { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); put(g, name, mood); g.restore(); }
  // a ribbon streaming from (x, y) toward -x, rippling as it goes
  function ribbon(g, x, y, len, w, c, t, amp = 9) {
    const top = [], bot = [];
    for (let i = 0; i <= 12; i++) { const f = i / 12, yy = y + Math.sin(f * 6.5 - t * 5) * amp * f, hw = w * (1 - f * 0.85) / 2; top.push([x - f * len, yy - hw]); bot.push([x - f * len, yy + hw]); }
    poly(g, c, top.concat(bot.reverse()));
  }
  function burner(g, y, t) { const f = 1 + Math.sin(t * 17) * 0.18 + Math.sin(t * 29) * 0.1; disc(g, 'rgba(255,170,80,.28)', 0, y, 11 * f); poly(g, '#ffb040', [[-5, y + 7], [0, y + 7 - 17 * f], [5, y + 7]]); poly(g, '#fff0a0', [[-2.4, y + 7], [0, y + 7 - 9 * f], [2.4, y + 7]]); }

  const draw = {
    // ---- the great visitors, flying toward +x
    turtle(g, t, mood) {
      const a = Math.sin(t * 1.25), b = Math.sin(t * 1.25 - 0.9);
      joint(g, 'flipFrontFar', mood, 52, 24, -0.55 + b * 0.38); joint(g, 'flipBackFar', mood, -66, 24, 0.5 - b * 0.22);
      joint(g, 'turHead', mood, 0, Math.sin(t * 0.8) * 1.5, 0);
      put(g, 'turShell', mood);
      joint(g, 'flipFront', mood, 22, 30, 0.28 + a * 0.42); joint(g, 'flipBack', mood, -80, 26, 0.95 - a * 0.25);
    },
    phoenix(g, t, mood) {
      const beat = Math.sin(t * 4.2), lift = -beat * 7;
      g.save(); g.translate(0, lift);
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, -6, 0, 130, 'rgba(255,140,60,A)', 0.3 + mood.n * 0.25); g.restore();
      // tail plumes: each ripples on its own beat, tipped with an eye
      for (const [dy, len, c, ph] of [[-26, 230, '#d8483c', 0], [4, 262, '#e87838', 1.7], [30, 200, '#c8385c', 3.1], [-6, 190, '#f4b048', 4.4]]) {
        const top = [], bot = []; let ex = 0, ey = 0;
        for (let i = 0; i <= 18; i++) { const f = i / 18, x = -26 - f * len, y = 8 + dy * f + Math.sin(f * 5.2 - t * 3.4 + ph) * 17 * f - lift * f * 0.8, hw = 4.5 * (1 - f * 0.8); top.push([x, y - hw]); bot.push([x, y + hw]); ex = x; ey = y; }
        poly(g, c, top.concat(bot.reverse())); g.fillStyle = c; g.beginPath(); g.ellipse(ex - 6, ey, 13, 7, 0, 0, TW); g.fill(); disc(g, '#ffe8a0', ex - 6, ey, 3.4);
      }
      joint(g, 'phoWingFar', mood, 36, -4, 0.1 + beat * 0.18, 1, 0.2 + beat * 0.8);
      put(g, 'phoBody', mood);
      joint(g, 'phoWing', mood, 8, 4, -0.04 + beat * 0.2, 1, 0.2 + beat * 0.8);
      for (let i = 0; i < 10; i++) { const p = (t * 0.7 + i * 0.137) % 1; disc(g, 'rgba(255,' + (200 - p * 110 | 0) + ',80,' + (1 - p).toFixed(2) + ')', -60 - p * 230, 8 + Math.sin(i * 2.3) * 34 + p * 26, 2.8 * (1 - p) + 0.6); }
      g.restore();
    },
    ornithopter(g, t, mood) {
      const beat = Math.sin(t * 3.4);
      g.save(); g.translate(0, -beat * 4); g.rotate(Math.sin(t * 3.4 - 1.2) * 0.025);
      joint(g, 'ornWingFar', mood, -6, -2, beat * 0.12, 1, 0.8 + beat * 0.26);
      put(g, 'ornBody', mood);
      ribbon(g, 47, -12, 44, 4.5, '#e8b84c', t, 4.5); // the pilot's scarf
      joint(g, 'ornWing', mood, -34, 4, beat * 0.14, 1, 0.8 + beat * 0.26);
      g.restore();
    },
    // a moth beats slowly: quick-ish downstroke, lazy upstroke, a soft bob and a body that tips with each beat.
    // only the three cached sprites are moved, so it costs no extra memory
    moth(g, t, mood) {
      const ph = t * 2.2, beat = Math.sin(ph) + Math.sin(ph * 2) * 0.18, bob = Math.sin(ph - 0.9);
      g.save(); g.translate(0, -bob * 5); g.rotate(-bob * 0.035);
      joint(g, 'mothWingFar', mood, 8, -4, -0.06 + beat * 0.38, 1, 0.88 + beat * 0.08); // same stroke as the near wing, set a little back
      put(g, 'mothBody', mood);
      joint(g, 'mothWing', mood, 8, -4, 0.28 + beat * 0.42, 1, 0.9 + beat * 0.1);
      g.restore();
    },
    // ---- airships, heading +x
    skiff(g, t, mood) {
      put(g, 'skiffHull', mood);
      const swell = Math.sin(t * 1.7);
      joint(g, 'skiffSail', mood, 0, swell * 1.5, swell * 0.012, 1 + swell * 0.012, 1 - swell * 0.045);
      ribbon(g, -122, -1, 80, 10, '#e8845c', t, 10); ribbon(g, 0, -116, 56, 9, '#4c8cb4', t * 1.1, 7);
    },
    pavilion(g, t, mood) {
      put(g, 'pavilion', mood);
      for (const x of [-96, 98]) { g.save(); g.translate(x * 0.9, 50); g.rotate(Math.sin(t * 1.6 + x) * 0.22); line(g, '#4c3040', [[0, 0], [x * 0.1, 24]], 1.2); disc(g, 'rgba(255,170,80,' + (0.18 + mood.n * 0.22) + ')', x * 0.1, 32, 17); disc(g, '#e86c48', x * 0.1, 32, 8); disc(g, '#ffd880', x * 0.1, 32, 4); g.restore(); }
      ribbon(g, -74, 62, 54, 8, '#ecc06c', t, 8);
    },
    // ---- balloons
    silk(g, t, mood) {
      put(g, 'balSilk', mood); burner(g, 46, t);
      line(g, '#e8b85c', [[0, -110], [0, -128]], 2.4); ribbon(g, 0, -126, 42, 9, '#e8845c', t, 6);
      for (const x of [-12, -2, 9]) line(g, '#e8845c', [[x, 78], [x - 3 + Math.sin(t * 2.4 + x) * 5, 96], [x - 2 + Math.sin(t * 2.4 + x - 1) * 8, 112]], 1.8);
    },
    paper(g, t, mood) {
      const pulse = 0.85 + Math.sin(t * 5.3) * 0.1 + Math.sin(t * 8.7) * 0.05;
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, -30, 110, 'rgba(255,150,60,A)', (0.22 + mood.n * 0.4) * pulse); g.restore();
      put(g, 'balPaper', { n: mood.n * 0.15, d: mood.d * 0.2 }); burner(g, 46, t); // lit from inside, so night barely dims it
      for (const x of [-30, 0, 30]) { const sw = Math.sin(t * 2 + x) * 4; line(g, '#c8483c', [[x, 46], [x - 3 + sw, 70]], 1.6); poly(g, '#c8483c', [[x - 7 + sw, 68], [x + 1 + sw, 68], [x - 2 + sw * 1.4, 84]]); }
    },
    koi(g, t, mood) {
      joint(g, 'koiTail', mood, -68, -40, Math.sin(t * 2.6) * 0.24, 0.9 + Math.cos(t * 2.6) * 0.1, 1);
      put(g, 'balKoi', mood);
      for (const [x, y, ex] of [[72, -26, 86], [66, -22, 66]]) line(g, '#e8b85c', [[x, y], [ex + Math.sin(t * 2.2 + x) * 5, y + 30]], 1.4);
    },
    cluster(g, t, mood) {
      const at = CLUSTER.map(([x, y], i) => [x + Math.sin(t * 0.9 + i * 1.9) * 4, y + Math.sin(t * 1.3 + i * 2.7) * 3]);
      at.forEach(([x, y], i) => line(g, '#6c5458', [[x, y + CLUSTER[i][2]], [0, 40]], 1.1));
      at.forEach(([x, y], i) => joint(g, 'silk' + i, mood, x, y, (x - CLUSTER[i][0]) * 0.012));
      put(g, 'basketPlain', mood);
    },
  };
  return {
    // draws `kind` around (0, 0) of the current transform
    draw(g, kind, t, mood) { g.lineJoin = 'round'; draw[kind](g, t, mood); },
    clear() { for (const k in cache) { cache[k].width = 0; delete cache[k]; } },
  };
})();

'use strict';
// DESERT OASIS - a twin-sun alien desert of white dunes in 3/4 view (ground from above, everything that stands is
// upright and casts two shadows). Every icon group is ONE oasis: blue-teal alien moss round a rust-red iron spring
// (some are geysers), reeds, teal and slate-violet palms, a whitewashed domed hovel or a hide tent over rib bones,
// rugs, pots and a resting woolly hauler or basking sand lizard. Alien plants dot the sand (water-bulbs, tube pipes,
// twisted spires, blade rosettes). Troupes cross between the oases: woolly haulers led on a rope, lizard riders,
// trunk-nosed pack beasts, hooded scrap traders, wrapped nomads and long-skulled pilgrims (art in desert-art.js).
// Tumbleweeds roll, crested fliers glide overhead, a lizard scuttles, a mirage shimmers (and vanishes when you get
// close), sand-sail skiffs race past, a riding colossus strides through and sandstorms sweep by.
// Cursor = a little cloud (its shade is very popular), click = dust devil.
Modes.oasis = function (E) {
  // Z = world zoom: everything that stands is drawn (and rasterised) this much larger than its logical size, and every
  // footprint, gap and speed that depends on a sprite's size is scaled with it, so walk cycles still match the ground
  const Z = 1.3;
  // CS = size of every living thing (caravans, beasts, fauna, skiffs, the colossus) next to the houses and plants; ZC is
  // the zoom their own sizes, strides, speeds, footprints and spacing are measured in
  const CS = 0.7, ZC = Z * CS;
  const DA = DesertArt.make(Z, CS), NF8 = DA.FR, NW4 = DA.fauna.wader[0].walk.length; // frames per walk cycle
  const fmod = (a, n) => ((a % n) + n) % n;
  const TAU = U.TAU, SH = [7, 9]; // sun from top-left: shadows fall down-right
  let relics = [], props = [], camps = [], shrubs = [], solids = [], bg = null, bgKey = '', oases = [], palms = [], camelsRest = [], pools = [], edges = [], fires = [];
  let jerbs = [], fox = null, waders = [], geyserNow = false, spray = [], troupes = [], trail = [], weeds = [], vultures = [], lizard = null, devils = [], dust = [], ride = null, rideT = 45, rideN = 0, rideWait = 0, rideForce = false, lanes = {}, puffs = [], storm = 0, stormT = 80, streaks = [], mirage = null, mirT = 20, quipCool = 6, smoke = [];

  // ------------------------------------------------------------ sprites, 3/4 view
  // The ground is seen from above. Anything that stands (palms, plants, hovels, tents, beasts, people) is drawn upright with its
  // foot on the ground and its shadow falling down-right, like the trees in Darkness. Sprites carry their foot
  // point (ax, ay), so a box test can keep the whole picture, not just the foot, off icons and labels.
  const LT = [-0.6, -0.8];
  function stand(w, h, fn) { const W = Math.ceil(w * Z), H = Math.ceil(h * Z); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round'; g.translate(W / 2, H - 10 * Z); g.scale(Z, Z); fn(g, c); c.ax = W / 2; c.ay = H - 10 * Z; if (c.th) { c.th *= Z; c.L *= Z; } return c; }
  function poly(g, P, col) { g.fillStyle = col; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }
  function polyline(g, P, col, w) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
  const qp = (a, c, b, t) => { const u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; };
  const BARK = [{ mid: '#9a8c88', dark: '#62585a', lit: '#d4cac4' }, { mid: '#8a7c80', dark: '#564c52', lit: '#c4b8ba' }, { mid: '#a49480', dark: '#6a5e52', lit: '#dcd0bc' }];
  const LEAF = [['#1e4a4c', '#2e6e6c', '#4e9a92', '#a8e0d2'], ['#28465a', '#3a6680', '#5a8eaa', '#b0d4e6'], ['#3a3e5e', '#565a86', '#7a80ae', '#c8c8ea'], ['#24504a', '#3a786a', '#62a48a', '#bce6c8']];
  // tapered stem from a (foot) to b (top): shade band on the right, lit rim on the sun side; marks = chevron leaf
  // scars (date palm), rings (fan palm) or ribs (cactus)
  function stem(g, a, b, w0, w1, bow, bk, marks) {
    const n = 18, C = [];
    for (let i = 0; i <= n; i++) { const t = i / n; C.push([a[0] + (b[0] - a[0]) * t + Math.sin(t * Math.PI) * bow, a[1] + (b[1] - a[1]) * t, w0 + (w1 - w0) * t]); }
    const side = (k) => C.map((p, i) => { const q = C[Math.min(i + 1, n)], o = C[Math.max(i - 1, 0)], an = Math.atan2(q[1] - o[1], q[0] - o[0]); return [p[0] - Math.sin(an) * p[2] / 2 * k, p[1] + Math.cos(an) * p[2] / 2 * k]; });
    poly(g, side(1).concat(side(-1).reverse()), bk.mid);
    poly(g, side(1).concat(side(0.3).reverse()), bk.dark);
    polyline(g, side(-0.68), bk.lit, Math.max(1.2, w1 * 0.2));
    if (marks === 'ribs') for (const k of [-0.35, 0.1, 0.55]) polyline(g, side(k), 'rgba(30,60,30,.45)', 1);
    else if (marks) { g.strokeStyle = bk.dark; g.lineWidth = 1.1; for (let i = 1; i < n; i++) { const p = C[i], w = p[2] / 2; g.beginPath(); if (marks === 'ring') { g.moveTo(p[0] - w * 0.9, p[1]); g.quadraticCurveTo(p[0], p[1] + 2, p[0] + w * 0.9, p[1]); } else { g.moveTo(p[0] - w * 0.85, p[1] - 2); g.lineTo(p[0], p[1] + 2.5); g.lineTo(p[0] + w * 0.85, p[1] - 2); } g.stroke(); } }
    return C;
  }
  // one pinnate frond: arches up out of the crown and droops; saw-tooth edges read as leaflets
  function frond(g, T, phi, L, pal, up) {
    const ca = Math.cos(phi), sa = Math.sin(phi), back = !up && sa < -0.15;
    let tip, ctl;
    if (up) { tip = [T[0] + ca * L * 0.4, T[1] - L * 0.78]; ctl = [T[0] + ca * L * 0.08, T[1] - L * 0.5]; }
    else { const droop = L * (0.3 + 0.22 * Math.abs(ca)); tip = [T[0] + ca * L * 0.95, T[1] + sa * L * 0.4 + droop]; ctl = [T[0] + ca * L * 0.55, T[1] + sa * L * 0.22 - L * 0.34]; }
    const N = 26, S = [], hi = [], lo = [];
    for (let i = 0; i <= N; i++) S.push(qp(T, ctl, tip, i / N));
    for (let i = 0; i <= N; i++) { const t = i / N, p = S[i], q = S[Math.min(i + 1, N)], o = S[Math.max(i - 1, 0)], an = Math.atan2(q[1] - o[1], q[0] - o[0]); let nx = -Math.sin(an), ny = Math.cos(an); if (ny > 0) { nx = -nx; ny = -ny; }
      const w = L * 0.13 * Math.pow(Math.sin(Math.min(1, t * 1.05) * Math.PI), 0.6) * (1 - 0.35 * t) * (i % 2 ? 0.45 : 1);
      hi.push([p[0] + nx * w, p[1] + ny * w]); lo.push([p[0] - nx * w * 1.15, p[1] - ny * w * 1.15]); }
    const lit = up || ca * LT[0] > -0.25;
    poly(g, hi.concat(lo.slice().reverse()), back ? pal[0] : pal[1]);
    poly(g, hi.concat(S.slice().reverse()), back ? pal[1] : lit ? pal[2] : pal[1]);
    polyline(g, S, back ? pal[2] : pal[3], Math.max(0.9, L * 0.014));
  }
  // a whole date palm rooted at (ox, oy): back fronds, trunk, dry skirt, young upright fronds, dates, front fronds
  function drawDate(g, r, ox, oy, th, L, lean, bow, pal, bk, s) {
    const T = [ox + lean, oy - th], n = 13 + ((r() * 4) | 0), F = [];
    for (let i = 0; i < n; i++) F.push([i / n * TAU + (r() - 0.5) * 0.4, L * (0.82 + r() * 0.3)]);
    F.sort((a, b) => Math.sin(a[0]) - Math.sin(b[0]));
    for (const [p, l] of F) if (Math.sin(p) < -0.15) frond(g, T, p, l, pal);
    stem(g, [ox, oy], [T[0], T[1] + 6 * s], 15 * s + 3, 10 * s + 2, bow, bk, 'chev');
    for (let i = 0; i < 6; i++) { const a = -0.9 + i * 0.36 + (r() - 0.5) * 0.2, l = L * 0.36; poly(g, [[T[0] - 4 * s, T[1] + 3], [T[0] + Math.sin(a) * l * 0.8 - 3 * s, T[1] + l], [T[0] + Math.sin(a) * l * 0.8 + 3 * s, T[1] + l * 0.94], [T[0] + 4 * s, T[1] + 3]], i % 2 ? '#8a6a3a' : '#a8844c'); }
    frond(g, T, -1.2 - r() * 0.3, L * 0.72, pal, true); frond(g, T, -0.1 + r() * 0.4, L * 0.66, pal, true);
    g.fillStyle = bk.dark; U.circle(g, T[0], T[1] + 2, 7 * s + 2); g.fill(); g.fillStyle = bk.mid; U.circle(g, T[0] - 1.5, T[1], 5 * s + 1.5); g.fill();
    for (const dx of [-9, 8]) for (let k = 0; k < 9; k++) { g.fillStyle = k % 3 ? '#d4782c' : '#f0a848'; U.ellipse(g, T[0] + dx * s + (k % 3 - 1) * 3 * s, T[1] + (9 + Math.floor(k / 3) * 4) * s, 2.2 * s + 0.6, 2.6 * s + 0.6); g.fill(); }
    for (const [p, l] of F) if (Math.sin(p) >= -0.15) frond(g, T, p, l, pal);
  }
  // kinds: plain, 'old' (tall bare trunk, small crown), 'young' (short trunk, big crown), 'twin' (two trunks, one root)
  function datePalm(seed, s, kind) {
    const r = U.rng(seed); let th = (92 + r() * 40) * s, L = (54 + r() * 12) * s; const lean = (r() - 0.5) * 34 * s, bow = (r() - 0.5) * 16 * s, pal = LEAF[(r() * LEAF.length) | 0], bk = BARK[(r() * BARK.length) | 0];
    if (kind === 'old') { th *= 1.35; L *= 0.8; } if (kind === 'young') { th *= 0.5; L *= 1.12; }
    const wide = kind === 'twin' ? 30 * s : 0;
    return stand(2 * (L * 1.15 + Math.abs(lean) + wide) + 20, th + L * 0.85 + 24, (g, c) => { c.th = th; c.L = L + wide;
      if (kind === 'twin') { drawDate(g, r, -14 * s, -2, th * 0.82, L * 0.9, lean - 20 * s, bow, pal, bk, s); drawDate(g, r, 12 * s, 2, th, L, lean + 14 * s, -bow, LEAF[(LEAF.indexOf(pal) + 1) % LEAF.length], bk, s); }
      else drawDate(g, r, 0, 0, th, L, lean, bow, pal, bk, s); });
  }
  // young date palms growing as a clump, nearest one drawn last
  function clumpPalm(seed, s) {
    const r = U.rng(seed), pal = LEAF[1], bk = BARK[2], L = 40 * s;
    return stand(2 * (L * 1.15 + 40 * s) + 20, 90 * s + L * 0.85 + 30, (g, c) => { c.th = 70 * s; c.L = L * 1.3;
      for (const [ox, oy, th, l] of [[-24, -8, 86, 1], [20, -5, 62, 0.85], [-4, 4, 40, 0.75]]) drawDate(g, r, ox * s, oy * s, th * s, L * l, (r() - 0.5) * 14 * s, (r() - 0.5) * 8 * s, pal, bk, s * 0.75); });
  }
  // fan crown: round pleated fans on stalks, back ones darker
  function fanCrown(g, r, T, L, pal, bk, s, pass) {
    const fan = (p, l, back, up) => { const ca = Math.cos(p), sa = Math.sin(p), S = up ? [T[0] + ca * l * 0.2, T[1] - l * 0.55] : [T[0] + ca * l * 0.5, T[1] + sa * l * 0.22 - l * 0.28], d = Math.atan2(S[1] - T[1], S[0] - T[0]), rf = l * 0.62, k = 12;
      polyline(g, [T, S], bk.lit, 2 * s + 0.5);
      for (let i = 0; i < k; i++) { const a0 = d - 1.15 + i / k * 2.3, a1 = a0 + 2.3 / k, am = (a0 + a1) / 2; poly(g, [S, [S[0] + Math.cos(a0) * rf, S[1] + Math.sin(a0) * rf * 0.8], [S[0] + Math.cos(am) * rf * 1.14, S[1] + Math.sin(am) * rf * 0.92], [S[0] + Math.cos(a1) * rf, S[1] + Math.sin(a1) * rf * 0.8]], back ? pal[i % 2 ? 0 : 1] : pal[i % 2 ? 1 : 2]); }
      polyline(g, [S, [S[0] + Math.cos(d) * rf * 0.55, S[1] + Math.sin(d) * rf * 0.45]], back ? pal[2] : pal[3], 1); };
    const F = []; for (let i = 0; i < 9; i++) F.push([i / 9 * TAU + r() * 0.3, L * (0.9 + r() * 0.2)]); F.sort((a, b) => Math.sin(a[0]) - Math.sin(b[0]));
    if (pass === 'back') { for (const [p, l] of F) if (Math.sin(p) < 0) fan(p, l, true); return; }
    fan(-0.3, L * 0.95, false, true); fan(-2.6, L * 0.85, false, true);
    for (const [p, l] of F) if (Math.sin(p) >= 0) fan(p, l, false);
  }
  function fanPalm(seed, s) {
    const r = U.rng(seed), th = (110 + r() * 40) * s, L = (40 + r() * 8) * s, lean = (r() - 0.5) * 20 * s, pal = LEAF[2 + ((r() * 2) | 0)], bk = BARK[1];
    return stand(2 * (L * 1.3 + Math.abs(lean)) + 20, th + L * 1.1 + 24, (g, c) => { c.th = th; c.L = L;
      const T = [lean, -th]; fanCrown(g, r, T, L, pal, bk, s, 'back');
      stem(g, [0, 0], [T[0], T[1] + 4], 12 * s + 3, 8 * s + 2, (r() - 0.5) * 8 * s, bk, 'ring');
      for (let i = 0; i < 14; i++) { const x = T[0] - 15 * s + i * 2.3 * s, len = (24 + r() * 22) * s; poly(g, [[x - 2.6 * s, T[1] - 2], [x + 2.6 * s, T[1] - 2], [x + (r() - 0.5) * 4, T[1] + len]], i % 3 ? '#9c7a48' : '#7a5a34'); }
      fanCrown(g, r, T, L, pal, bk, s, 'front'); });
  }
  // doum palm: the trunk forks into two branches, each with its own fan crown and orange-brown fruit
  function doumPalm(seed, s) {
    const r = U.rng(seed), th = (70 + r() * 16) * s, L = 32 * s, bk = BARK[2], pal = LEAF[3];
    return stand(2 * (L * 1.3 + 44 * s) + 20, th + 40 * s + L * 1.1 + 24, (g, c) => { c.th = th; c.L = L * 1.6;
      const F = [0, -th * 0.55], A = [-40 * s, -th - 32 * s], B = [38 * s, -th - 16 * s];
      fanCrown(g, r, A, L, pal, bk, s, 'back'); fanCrown(g, r, B, L, pal, bk, s, 'back');
      stem(g, [0, 0], F, 14 * s + 3, 11 * s + 2, 2 * s, bk, 'ring'); stem(g, F, A, 10 * s + 2, 7 * s + 2, -6 * s, bk, 'ring'); stem(g, F, B, 10 * s + 2, 7 * s + 2, 6 * s, bk, 'ring');
      for (const T of [A, B]) { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#b8682a' : '#8a4a1e'; U.ellipse(g, T[0] + (k % 3 - 1) * 4 * s, T[1] + (7 + (k > 2 ? 4 : 0)) * s, 3 * s, 3.4 * s); g.fill(); } fanCrown(g, r, T, L, pal, bk, s, 'front'); } });
  }
  // canopy pad: a flat layered cloud of foliage seen at 3/4 (dark underside, lit top, scalloped rim)
  function pad(g, r, x, y, rx, ry, pal) {
    const blob = (dx, dy, k, col) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i <= 28; i++) { const a = i / 28 * TAU, w = 1 + 0.08 * Math.sin(a * 7 + x) + 0.05 * Math.sin(a * 11 + y); const px = x + dx + Math.cos(a) * rx * k * w, py = y + dy + Math.sin(a) * ry * k * w; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill(); };
    blob(2, ry * 0.45, 1, pal[0]); blob(0, 0, 1, pal[1]); blob(-rx * 0.12, -ry * 0.25, 0.78, pal[2]); blob(-rx * 0.25, -ry * 0.45, 0.42, pal[3]);
    g.fillStyle = 'rgba(255,255,255,.18)'; for (let i = 0; i < 7; i++) { const a = r() * TAU; U.ellipse(g, x + Math.cos(a) * rx * 0.6, y - ry * 0.3 + Math.sin(a) * ry * 0.3, 3, 1.4); g.fill(); }
  }
  // parasol tree: a slim trunk forking into three spreading limbs under wide flat canopy tiers (an alien acacia)
  function parasolTree(seed, s) {
    const r = U.rng(seed), th = (78 + r() * 20) * s, pal = LEAF[(r() * LEAF.length) | 0], bk = BARK[0], R = 62 * s;
    return stand(2 * R * 1.25 + 30, th + 60 * s + 24, (g, c) => { c.th = th; c.L = R;
      const F = [0, -th * 0.5], A = [-R * 0.62, -th - 6 * s], B = [R * 0.58, -th - 12 * s], C0 = [6 * s, -th - 22 * s];
      pad(g, r, C0[0], C0[1] - 8 * s, R * 0.55, 13 * s, [pal[0], pal[0], pal[1], pal[2]]);
      stem(g, [0, 0], F, 11 * s + 3, 8 * s + 2, 3 * s, bk, null); stem(g, F, A, 7 * s + 2, 3 * s + 1, -8 * s, bk, null); stem(g, F, B, 7 * s + 2, 3 * s + 1, 8 * s, bk, null); stem(g, F, C0, 6 * s + 2, 3 * s + 1, 2 * s, bk, null);
      pad(g, r, A[0], A[1], R * 0.62, 15 * s, pal); pad(g, r, B[0], B[1], R * 0.58, 14 * s, pal); pad(g, r, C0[0] - 4 * s, C0[1] - 2 * s, R * 0.5, 12 * s, pal); });
  }
  // bottle tree: a swollen water-storing trunk, a few short stubby limbs, each with a small tuft of leaves
  function bottleTree(seed, s) {
    const r = U.rng(seed), th = (70 + r() * 16) * s, w = (30 + r() * 8) * s, bk = BARK[2], pal = LEAF[3];
    return stand(2 * (w + 50 * s) + 20, th + 50 * s + 24, (g, c) => { c.th = th * 0.6; c.L = w;
      const tips = [[-30 * s, -th - 22 * s], [-6 * s, -th - 34 * s], [22 * s, -th - 26 * s], [36 * s, -th - 8 * s]];
      for (const T of tips) stem(g, [T[0] * 0.3, -th + 6 * s], T, 6 * s + 2, 3 * s + 1, (r() - 0.5) * 6 * s, bk, null);
      // the bottle: wide belly low down, narrowing into a neck
      const body = () => { g.beginPath(); g.moveTo(-w * 0.7, 0); g.bezierCurveTo(-w * 1.15, -th * 0.35, -w * 0.9, -th * 0.75, -w * 0.32, -th); g.lineTo(w * 0.32, -th); g.bezierCurveTo(w * 0.9, -th * 0.75, w * 1.15, -th * 0.35, w * 0.7, 0); g.quadraticCurveTo(0, w * 0.18, -w * 0.7, 0); g.closePath(); };
      g.fillStyle = (() => { const G = g.createLinearGradient(-w, 0, w, 0); G.addColorStop(0, bk.lit); G.addColorStop(0.45, bk.mid); G.addColorStop(1, bk.dark); return G; })(); body(); g.fill();
      g.save(); body(); g.clip(); g.strokeStyle = 'rgba(70,60,56,.28)'; g.lineWidth = 1.2; for (let i = 0; i < 6; i++) { const x = -w * 0.7 + i * w * 0.28; g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x * 1.3, -th * 0.4, x * 0.4, -th); g.stroke(); } g.restore();
      for (const T of tips) { const R = (10 + r() * 6) * s; pad(g, r, T[0], T[1], R, R * 0.6, pal); } });
  }
  // dragon tree: a stout trunk that forks and forks again into a dense umbrella of spiky blade rosettes
  function dragonTree(seed, s) {
    const r = U.rng(seed), th = (54 + r() * 14) * s, bk = BARK[1], pal = LEAF[2];
    return stand(200 * s + 20, th + 90 * s + 24, (g, c) => { c.th = th; c.L = 70 * s;
      const F = [0, -th], ends = [];
      for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + (i / 3 - 0.5) * 2.1, M = [F[0] + Math.cos(a) * 36 * s, F[1] + Math.sin(a) * 26 * s - 10 * s]; stem(g, F, M, 9 * s + 2, 6 * s + 2, 0, bk, null);
        for (const d of [-0.32, 0.32]) { const E2 = [M[0] + Math.cos(a + d) * 24 * s, M[1] + Math.sin(a + d) * 18 * s - 12 * s]; stem(g, M, E2, 6 * s + 2, 4 * s + 1, 0, bk, null); ends.push(E2); } }
      stem(g, [0, 0], F, 17 * s + 3, 12 * s + 2, 0, bk, null);
      ends.sort((a, b) => a[1] - b[1]);
      for (const E2 of ends) for (let k = 0; k < 15; k++) { const a = -Math.PI / 2 + (k / 14 - 0.5) * 3, L = (16 + r() * 6) * s, tx = E2[0] + Math.cos(a) * L, ty = E2[1] + Math.sin(a) * L * 0.75; g.strokeStyle = Math.cos(a) > 0.2 ? pal[1] : k % 2 ? pal[2] : pal[3]; g.lineWidth = 2.4 * s + 0.4; g.beginPath(); g.moveTo(E2[0], E2[1]); g.lineTo(tx, ty); g.stroke(); } });
  }
  const PALMS = [parasolTree(41, 1), parasolTree(42, 0.85), bottleTree(43, 1), bottleTree(44, 0.85), dragonTree(45, 1), dragonTree(46, 0.85), datePalm(1, 1), datePalm(2, 0.85), datePalm(3, 1.1), datePalm(4, 0.8), datePalm(9, 0.95), datePalm(11, 1.05), datePalm(12, 0.9), datePalm(13, 0.9, 'old'), datePalm(14, 0.8, 'old'), datePalm(15, 1, 'young'), datePalm(16, 0.85, 'young'), datePalm(17, 0.9, 'twin'), datePalm(18, 0.8, 'twin'), fanPalm(5, 0.9), fanPalm(6, 0.8), fanPalm(10, 1), fanPalm(19, 0.75), doumPalm(7, 1), doumPalm(20, 0.85), clumpPalm(8, 1), clumpPalm(21, 0.85)];
  // desert plants (baked into the terrain), upright
  const foot = (g, rx, ry) => { g.fillStyle = 'rgba(96,78,92,.26)'; U.ellipse(g, rx * 0.45, 1, rx, ry); g.fill(); };
  const PLANTS = DA.PLANTS; // alien desert plants (desert-art.js), same keys as the old cacti
  const mixc = (a, b, t) => { const h = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const TENTS = [...DA.HOVELS, ...DA.TENTS]; // whitewashed domed hovels and hide tents (desert-art.js)
  const POT = stand(24, 36, (g) => { g.fillStyle = 'rgba(96,78,92,.3)'; U.ellipse(g, 5, 0, 9, 3); g.fill(); const G = g.createLinearGradient(-8, 0, 8, 0); G.addColorStop(0, '#e08a50'); G.addColorStop(0.5, '#b8642e'); G.addColorStop(1, '#7a3a1a'); g.fillStyle = G; g.beginPath(); g.moveTo(-3, -20); g.quadraticCurveTo(-10, -16, -8, -8); g.quadraticCurveTo(-6, 0, 0, 0); g.quadraticCurveTo(6, 0, 8, -8); g.quadraticCurveTo(10, -16, 3, -20); g.closePath(); g.fill(); g.fillStyle = '#9a4a20'; g.fillRect(-3, -24, 6, 5); g.fillStyle = '#c87040'; U.ellipse(g, 0, -24, 4.5, 1.6); g.fill(); g.fillStyle = '#3a1a0a'; U.ellipse(g, 0, -24, 2.6, 0.9); g.fill(); g.strokeStyle = 'rgba(255,220,170,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-7, -12); g.lineTo(7, -12); g.stroke(); });
  const BASKET = stand(34, 30, (g) => { g.fillStyle = 'rgba(96,78,92,.3)'; U.ellipse(g, 4, 0, 13, 4); g.fill(); g.fillStyle = '#9a7040'; g.beginPath(); g.moveTo(-11, -12); g.lineTo(-9, 0); g.quadraticCurveTo(0, 4, 9, 0); g.lineTo(11, -12); g.closePath(); g.fill(); g.strokeStyle = '#7a5228'; g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-10.5 + i * 0.5, -9 + i * 3); g.quadraticCurveTo(0, -3 + i * 3, 10.5 - i * 0.5, -9 + i * 3); g.stroke(); } g.fillStyle = '#c49a5e'; U.ellipse(g, 0, -12, 11, 4); g.fill(); for (let q = 0; q < 9; q++) { g.fillStyle = q % 2 ? '#5a2410' : '#7a3414'; U.ellipse(g, (q % 5 - 2) * 3.5, -12 - (q > 4 ? 1.5 : 0) + ((q * 7) % 3 - 1), 2.4, 1.6, q); g.fill(); } });
  // beasts resting by the camps: woolly haulers lying down, a sand lizard basking (side view, facing right)
  const PRINT = (() => { const c = document.createElement('canvas'); c.width = c.height = 10; const q = c.getContext('2d'); q.fillStyle = 'rgba(130,110,124,.3)'; q.beginPath(); q.arc(5, 5, 4.4, 0, TAU); q.fill(); return c; })();
  const poses = new Map(), RESTKEYS = [['shag', 0], ['shag', 1], ['shag', 2], ['strider', 0], ['strider', 1]]; // idle poses are baked when first needed
  const RESTS = [DA.beastRest('shag', 0), DA.beastRest('shag', 1), DA.beastRest('shag', 2), DA.beastRest('strider', 0), DA.beastRest('strider', 1)];
  // is the box free of icons (and their labels)? sprBox = the box a sprite covers when drawn at (x, y), scale k
  const boxFree = (x0, y0, x1, y1, pad = 6) => { const sx = Math.max(8, (x1 - x0) / 6), sy = Math.max(8, (y1 - y0) / 6); for (let y = y0; y <= y1 + 0.1; y += sy) for (let x = x0; x <= x1 + 0.1; x += sx) if (U.onIcon(E.icons, x, y, pad)) return false; return true; };
  const sprBox = (s, x, y, k = 1, inset = 10) => [x - (s.ax - inset) * k, y - (s.ay - inset) * k, x + (s.width - s.ax - inset) * k, y + 4 * k];
  // ruins half-sunk in the sand: broken column stumps, a fallen drum and a capital
  function ruin(seed) {
    return stand(170, 96, (g) => { const r = U.rng(seed), col = { mid: '#d8c7a4', dark: '#a89474', lit: '#f2e6cc' };
      g.fillStyle = 'rgba(96,78,92,.24)'; U.ellipse(g, 20, 0, 74, 11); g.fill();
      const drum = (x, y, len, rr, a) => { g.save(); g.translate(x, y); g.rotate(a); const G = g.createLinearGradient(0, -rr, 0, rr); G.addColorStop(0, col.lit); G.addColorStop(1, col.dark); g.fillStyle = G; g.fillRect(0, -rr, len, rr * 2); g.fillStyle = '#c9b690'; U.ellipse(g, len, 0, rr * 0.4, rr); g.fill(); g.strokeStyle = 'rgba(120,100,70,.5)'; g.lineWidth = 1; U.ellipse(g, len, 0, rr * 0.22, rr * 0.6); g.stroke(); g.restore(); };
      drum(14, -6, 46, 9, 0.08);
      for (const [x, h, w] of [[-52, 34 + r() * 14, 15], [-22, 16 + r() * 10, 14], [-58 + 92, 24 + r() * 12, 13]].sort((a, b) => a[0] - b[0])) {
        stem(g, [x, 0], [x, -h], w, w * 0.92, 0, col, 'ribs');
        g.fillStyle = col.mid; g.beginPath(); g.moveTo(x - w / 2, -h); for (let i = 0; i <= 6; i++) g.lineTo(x - w / 2 + w * i / 6, -h - (i % 2 ? 4 : 0) - r() * 3); g.lineTo(x + w / 2, -h + 3); g.closePath(); g.fill();
        g.fillStyle = 'rgba(232,193,132,.9)'; U.ellipse(g, x, 0, w * 0.75, 3.5); g.fill(); }
      g.fillStyle = '#cbb894'; g.fillRect(-12, -10, 20, 10); g.fillStyle = '#e6d8b8'; g.fillRect(-14, -14, 24, 5); g.fillStyle = 'rgba(232,193,132,.9)'; U.ellipse(g, -2, 0, 16, 3); g.fill();
    });
  }
  const RUINS = [ruin(31), ruin(32)];

  // ------------------------------------------------------------ backdrop
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(21);
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#f8f5ee'); gr.addColorStop(0.5, '#eee8dc'); gr.addColorStop(1, '#e2d9c8'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 50; i++) { const x = r() * W, y = r() * H, rad = 120 + r() * 260, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(255,255,252,.32)' : 'rgba(160,140,150,.12)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      // dunes: long curved crests, lit windward side, shaded lee side
      for (let d = 0; d < H / 70 + 3; d++) {
        const y0 = -60 + d * 78 + r() * 30, amp = 20 + r() * 40, f = 0.002 + r() * 0.003, ph = r() * TAU, tilt = (r() - 0.5) * 0.25, crest = (x) => y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph * 2) * amp * 0.3 + x * tilt;
        g.beginPath(); g.moveTo(-10, crest(-10)); for (let x = 0; x <= W + 10; x += 12) g.lineTo(x, crest(x)); for (let x = W + 10; x >= -10; x -= 12) g.lineTo(x, crest(x) + 34 + Math.sin(x * 0.01 + d) * 10); g.closePath();
        const sh = g.createLinearGradient(0, y0 - amp, 0, y0 + amp + 50); sh.addColorStop(0, 'rgba(150,128,146,.2)'); sh.addColorStop(1, 'rgba(150,128,146,.04)'); g.fillStyle = sh; g.fill();
        g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 2; g.beginPath(); for (let x = -10; x <= W + 10; x += 12) (x < 0 ? g.moveTo(x, crest(x) - 1) : g.lineTo(x, crest(x) - 1)); g.stroke();
        // the slip face just under the crest: a sharp shaded band that fades down the slope
        { g.beginPath(); for (let x = -10; x <= W + 10; x += 12) (x < 0 ? g.moveTo(x, crest(x)) : g.lineTo(x, crest(x))); for (let x = W + 10; x >= -10; x -= 12) g.lineTo(x, crest(x) + 16 + Math.sin(x * 0.013 + d) * 5); g.closePath(); const sl = g.createLinearGradient(0, y0 - amp, 0, y0 + amp + 22); sl.addColorStop(0, 'rgba(138,116,138,.22)'); sl.addColorStop(1, 'rgba(138,116,138,.08)'); g.fillStyle = sl; g.fill(); }
        // wind ripples on the windward side
        g.strokeStyle = 'rgba(140,120,136,.16)'; g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); for (let x = -10; x <= W + 10; x += 10) { const y = crest(x) - k * 11 + Math.sin(x * 0.08 + k) * 2.5; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
      }
      // pebbles, dry scrub, bones, ruins
      for (let i = 0; i < W * H / 3000; i++) { g.fillStyle = `rgba(${130 + r() * 50},${118 + r() * 40},${118 + r() * 40},${0.2 + r() * 0.3})`; U.circle(g, r() * W, r() * H, 0.8 + r() * 1.8); g.fill(); }
      for (let i = 0; i < W * H / 60000; i++) { const x = r() * W, y = r() * H; g.fillStyle = 'rgba(96,78,92,.2)'; U.ellipse(g, x + 5, y + 6, 11, 7); g.fill(); g.strokeStyle = '#8a6a62'; g.lineWidth = 1.3; for (let k = 0; k < 9; k++) { const a = r() * TAU, l = 5 + r() * 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } g.fillStyle = '#9a7a92'; for (let k = 0; k < 5; k++) { U.circle(g, x + (r() - 0.5) * 12, y + (r() - 0.5) * 12, 2.2); g.fill(); } }
    });
  }

  // ------------------------------------------------------------ oases (cached)
  function irregOval(g, o, k, seed, jit = 0.08) {
    const r = U.rng(seed), ph = [r() * TAU, r() * TAU, r() * TAU]; g.beginPath();
    for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, q = 1 + jit * Math.sin(3 * a + ph[0]) + jit * 0.6 * Math.sin(5 * a + ph[1]) + jit * 0.4 * Math.sin(8 * a + ph[2]); const x = o.cx + Math.cos(a) * o.rx * k * q, y = o.cy + Math.sin(a) * o.ry * k * q; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.closePath();
  }
  // springs come in different shapes (all fit inside their rx/ry ellipse, which is what placement checks use):
  // soft blob, kidney, peanut (two lobes), three-lobed, egg, near-round
  const poolK = (p, a) => { const ph = p.ph || 0;
    switch (p.shape) {
      case 1: return 0.95 - 0.26 * Math.pow(Math.max(0, Math.cos(a - ph)), 3) + 0.03 * Math.sin(2 * a);
      case 2: return 0.84 + 0.13 * Math.cos(2 * (a - ph));
      case 3: return 0.88 + 0.08 * Math.cos(3 * (a - ph));
      case 4: return 0.84 + 0.14 * Math.cos(a - ph) - 0.03 * Math.cos(2 * (a - ph));
      case 5: return 0.96 + 0.03 * Math.sin(4 * a + ph);
      default: return 0.9 + 0.06 * Math.sin(3 * a + ph) + 0.035 * Math.sin(5 * a + 2 * ph);
    } };
  // spring waters: rust-red iron, green algae, blue mineral (bank tint, inner wall, lip, water, deep middle)
  const WATER = [
    { bank: ['rgba(160,84,64,.4)', 'rgba(136,64,46,.55)'], wall: ['#5a2216', '#9a4e36'], line: 'rgba(70,22,14,.35)', lip: '#e2cabb', water: ['#d98468', '#a3402f', '#5a1a1e'], deep: 'rgba(70,6,12,.26)' },
    { bank: ['rgba(96,120,80,.4)', 'rgba(70,96,60,.55)'], wall: ['#22381e', '#4e6a3a'], line: 'rgba(20,40,16,.35)', lip: '#d8d4bc', water: ['#a6d8a4', '#3e8a5a', '#163e2a'], deep: 'rgba(6,40,20,.26)' },
    { bank: ['rgba(80,100,130,.4)', 'rgba(60,80,110,.55)'], wall: ['#1a2a44', '#3e5a7a'], line: 'rgba(14,24,44,.35)', lip: '#dcd8d0', water: ['#a2dcee', '#3a86b0', '#123250'], deep: 'rgba(6,20,50,.26)' }];
  function poolPath(g, p, ex = 0, ey = 0, k = 1) { g.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, q = poolK(p, a); const x = p.x + Math.cos(a) * (p.rx * q * k + ex), y = p.y + Math.sin(a) * (p.ry * q * k + ey); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); }
  // how deep (x,y) is inside the nearest spring, grown by `pad` px: < 1 = in the water (or too close to it)
  function poolHit(x, y, pad = 0) {
    let best = null;
    for (const p of pools) { const dx = x - p.x, dy = y - p.y, q = p.shape == null ? 1 : poolK(p, Math.atan2(dy / p.ry, dx / p.rx)), d = Math.hypot(dx / (p.rx * q + pad), dy / (p.ry * q + pad)); if (!best || d < best.d) best = { p, d }; }
    return best;
  }
  const inPool = (x, y, pad = 0) => { const b = poolHit(x, y, pad); return !!b && b.d < 1; };
  // walkers slide around a spring instead of wading through it: look ahead, and if the next step is wet, turn
  // along the bank (keeping the side they picked until they're clear); anything already in the margin is pushed out
  function avoidPools(o, a, look, pad) {
    const b = poolHit(o.x + Math.cos(a) * look, o.y + Math.sin(a) * look, pad);
    if (b && b.d < 1) { const p = b.p, nx = (o.x - p.x) / (p.rx * p.rx), ny = (o.y - p.y) / (p.ry * p.ry), out = Math.atan2(ny, nx);
      if (!o.side) o.side = Math.sin(a - out) >= 0 ? 1 : -1;
      return out + o.side * Math.PI / 2 * (b.d < 0.85 ? 0.75 : 1); }
    o.side = 0;
    // then everything that stands: slide round its footprint on the side already picked
    let s = null; for (const k of [0.5, 1]) { s = solidHit(o, o.x + Math.cos(a) * look * k, o.y + Math.sin(a) * look * k, pad); if (s) break; }
    if (!s) { o.sside = 0; return a; }
    const q = s.q, out = Math.atan2((o.y - q.y) / (q.ry * q.ry), (o.x - q.x) / (q.rx * q.rx));
    if (!o.sside) o.sside = Math.sin(a - out) >= 0 ? 1 : -1;
    return out + o.sside * Math.PI / 2 * 0.8;
  }
  // solids = ground footprints (ellipses) of everything that stands: hovels, tents, pots, resting beasts, palm trunks,
  // plants, ruins. dyn = the same for things that move, rebuilt every frame (troupe members). A mover ignores itself and the troupe it walks with.
  let dyn = [];
  function solidHit(o, x, y, pad) { let best = null;
    for (const L of [solids, dyn]) for (const q of L) { if (q.o === o || (q.own && q.own === o.T)) continue; const d = Math.hypot((x - q.x) / (q.rx + pad), (y - q.y) / (q.ry + pad * 0.6)); if (d < 1 && (!best || d < best.d)) best = { q, d }; }
    return best; }
  // walkers and beasts never cross icons or labels: look ahead along the heading (at the feet and at body height)
  // and swing to the nearest free heading, keeping to one side until the way is clear
  function iconAhead(o, a, look, big) { for (const k of [0.45, 1]) { const x = o.x + Math.cos(a) * look * k, y = o.y + Math.sin(a) * look * k; if (U.onIcon(E.icons, x, y - 10 * ZC, (big ? 46 : 22) * ZC) || (big && U.onIcon(E.icons, x, y - 64 * ZC, 40 * ZC)) || U.onIcon(E.icons, x, y - 34 * ZC, (big ? 40 : 18) * ZC)) return true; } return false; }
  function avoidIcons(o, a, look, big) {
    if (!iconAhead(o, a, look, big)) { o.iside = 0; return a; }
    for (let i = 1; i <= 8; i++) for (const sd of o.iside ? [o.iside] : [1, -1]) { const b = a + sd * i * 0.3; if (!iconAhead(o, b, look, big)) { o.iside = sd; return b; } }
    return a;
  }
  // nudge anything that ended up inside water or a solid back out - a few px a frame at most, so nothing ever jumps
  const NUDGE = 4;
  function nudgeTo(o, x, y) { const dx = x - o.x, dy = y - o.y, d = Math.hypot(dx, dy); if (d > NUDGE) { o.x += dx / d * NUDGE; o.y += dy / d * NUDGE; } else { o.x = x; o.y = y; } }
  function pushOut(o, pad) {
    const b = poolHit(o.x, o.y, pad);
    if (b && b.d < 1) { const p = b.p, a = Math.atan2((o.y - p.y) / p.ry, (o.x - p.x) / p.rx), q = poolK(p, a); nudgeTo(o, p.x + Math.cos(a) * (p.rx * q + pad + 1), p.y + Math.sin(a) * (p.ry * q + pad + 1)); return; }
    let s = null; for (const q of solids) { const d = Math.hypot((o.x - q.x) / (q.rx + pad), (o.y - q.y) / (q.ry + pad * 0.6)); if (d < 1 && (!s || d < s.d)) s = { q, d }; }
    if (s) { const q = s.q, a = Math.atan2((o.y - q.y) / (q.ry + pad * 0.6), (o.x - q.x) / (q.rx + pad)); nudgeTo(o, q.x + Math.cos(a) * (q.rx + pad + 1), q.y + Math.sin(a) * (q.ry + pad * 0.6 + 1)); }
  }
  // the two springs of the one real oasis (the biggest icon group): as large as fits near it, whole on screen, clear of
  // icons and labels, of each other and of the lanes the big events travel
  function placeBigPool(o, other) {
    const W = E.w, H = E.h, S = U.clamp(Math.sqrt(W * H / (2560 * 1440)), 0.72, 1);
    for (const pr of [190, 168, 146, 124, 104, 86, 70]) {
      const rx = pr * S * 1.4, ry = pr * S * 0.88; let best = null;
      for (let y = ry + 12; y < H - ry - 8; y += 24) for (let x = rx + 8; x < W - rx - 8; x += 24) {
        const d = Math.hypot((x - o.cx) / (o.rx + rx), (y - o.cy) / (o.ry + ry)); if (d > 1.7 || (best && d >= best.d)) continue;
        if (other && Math.hypot((x - other.x) / (rx + other.rx + 26), (y - other.y) / (ry + other.ry + 26)) < 1) continue;
        if (E.icons.some((i) => Math.hypot((x - U.clamp(x, i.cx - 46, i.cx + 46)) / (rx + 8), (y - U.clamp(y, i.cy - 36, i.cy + 70)) / (ry + 8)) < 1)) continue;
        if (Object.values(lanes).some((l) => l && laneCrosses(l, x, y, rx, ry))) continue;
        best = { d, x, y, rx, ry, grass: true };
      }
      if (best) return best;
    }
    return null;
  }
  // does a route's footprint come within an ellipse (x, y, rx, ry)?
  function laneCrosses(l, x, y, rx, ry) { const R = RIDE[l.kind], fx = R.foot * l.k + 10, fy = R.deep * l.k + 30; for (let d = 0; d <= l.len; d += 20) { const p = rideAt(l, d); if (Math.hypot((p.x - x) / (rx + fx), (p.y - y) / (ry + fy)) < 1) return true; } return false; }
  // may something with a footprint of radius r stand at (x, y) without blocking an event lane?
  const offLanes = (x, y, r) => !Object.values(lanes).some((l) => l && onLane(l, x, y, 0, l.len, r));
  // hovels, tents, pots, plants and ruins are painted into the ground layer. A creature that walks or hops BEHIND one
  // must go behind it, so the ones a creature overlaps are drawn again in depth order from an opaque-only copy of their
  // sprite (exactly the pixels already there: nothing darkens or shifts when a creature passes).
  const OPAQ = new Map();
  function prop(s, x, y) {
    let c = OPAQ.get(s);
    if (!c) { c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(s, 0, 0); const im = q.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 235 ? 255 : 0; q.putImageData(im, 0, 0); OPAQ.set(s, c); }
    const b = opaqBox(s); props.push({ c, x: x - s.ax, y: y - s.ay, base: y, box: [x - s.ax + b[0], y - s.ay + b[1], x - s.ax + b[2], y - s.ay + b[3]] });
  }
  // a jerboa's pose: sprite and how high the hop lifts it
  function jerbPose(j) { const FA = DA.fauna.jerboa[j.pal], u = j.u, z = j.st === 'hop' && u > 0.12 && u < 0.88 ? Math.sin(Math.PI * (u - 0.12) / 0.76) * 13 * ZC : 0; return { z, spr: j.st === 'sit' ? FA.sit : u < 0.12 || u > 0.88 ? FA.crouch : u < 0.5 ? FA.leap : FA.tuck }; }
  // the part of a sprite that is actually painted (measured once per sprite), placed at (x, y) facing f
  const OBOX = new Map();
  function opaqBox(s) { let b = OBOX.get(s); if (b) return b; const w = s.width, h = s.height; b = [0, 0, w, h];
    if (w > 0 && h > 0) { const own = s.getContext && s.getContext('2d'), c = own ? null : document.createElement('canvas'); let q = own; if (!own) { c.width = w; c.height = h; q = c.getContext('2d'); q.drawImage(s, 0, 0); } const d = q.getImageData(0, 0, w, h).data; /* the sprite's own pixels: no scratch canvas */ let x0 = w, y0 = h, x1 = 0, y1 = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 60) { if (x < x0) x0 = x; if (y < y0) y0 = y; if (x >= x1) x1 = x + 1; if (y >= y1) y1 = y + 1; }
      if (x1 > x0) b = [x0, y0, x1, y1]; if (c) c.width = c.height = 0; }
    OBOX.set(s, b); return b; }
  const sprBoxAt = (s, x, y, f) => { const b = opaqBox(s); return f < 0 ? [x + s.ax - b[2], y - s.ay + b[1], x + s.ax - b[0], y - s.ay + b[3]] : [x - s.ax + b[0], y - s.ay + b[1], x - s.ax + b[2], y - s.ay + b[3]]; };
  // does a drawn box reach over an icon or its label (the same area U.onIcon guards)?
  const boxOnIcon = (b, pad = 0) => E.icons.some((i) => b[2] > i.cx - 42 - pad && b[0] < i.cx + 42 + pad && b[3] > i.cy - 34 - pad && b[1] < i.cy + 68 + pad);
  // the nearest moving body (caravan member, fox) whose footprint (grown by pad) holds (x, y)
  function dynNear(o, x, y, pad) { let best = null; for (const q of dyn) { if (q.o === o) continue; const d = Math.hypot((x - q.x) / (q.rx + pad), (y - q.y) / (q.ry + pad * 0.6)); if (d < 1 && (!best || d < best.d)) best = { q, d }; } return best; }
  // every creature that walks the sand, with the box it is drawn in: [kind, object, x0, y0, x1, y1, sprite]
  function movers() {
    const out = [];
    if (ride) for (const c of ride.m) { const R = RIDE[ride.kind], k = c.lane.k; out.push([9, c, c.x - R.hw * k, c.y - R.top * k, c.x + R.hw * k, c.y + 16 * k]); }
    for (const T of troupes) for (const c of T.m) { const fr = c.fr[fmod(Math.floor(c.ph / TAU * NF8), NF8)]; out.push([2, c, ...sprBoxAt(fr, c.x, c.y, c.f), fr]); }
    for (const j of jerbs) { const p = jerbPose(j); out.push([3, j, ...sprBoxAt(p.spr, j.x, j.y - p.z, j.f), p.spr]); }
    if (fox) { const FA = DA.fauna.fennec[fox.pal], spr = fox.sit ? FA.sit : FA.walk[fmod(Math.floor(fox.ph / TAU * NF8), NF8)]; out.push([4, fox, ...sprBoxAt(spr, fox.x, fox.y, fox.f), spr]); }
    for (const w of waders) { const FA = DA.fauna.wader[w.pal]; out.push([5, w, ...sprBoxAt(FA.stand, w.x, w.y, w.f), FA.stand]); }
    if (lizard) { const L = lizard, c = Math.cos(L.a), s = Math.sin(L.a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const u of [-22, 13]) for (const v of [-8, 8]) { const x = L.x + (c * u - s * v) * ZC, y = L.y + (s * u + c * v) * 0.72 * ZC; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } out.push([7, L, x0, y0, x1, y1]); } // body + tail as drawn (rotated, squashed)
    for (const w of weeds) out.push([8, w, w.x - w.r, w.y - w.h * 0.6 - w.r, w.x + w.r, w.y - w.h * 0.6 + w.r]);
    return out;
  }
  function build(g, icons, H) {
    const groups = U.ovalGroups(icons, 135, 30);
    oases = []; palms = []; camelsRest = []; pools = []; fires = []; camps = []; shrubs = []; solids = []; props = [];
    // the one real oasis is the biggest icon group; the others are only a patch of damp sand with their camps
    const live = groups.filter((o) => U.outCubic(U.clamp(o.grow, 0, 1)) >= 0.05), main = live.reduce((a, o) => (!a || o.n > a.n ? o : a), null);
    // lanes for the big events are reserved first (only icons and the oasis itself are in the way yet) and everything
    // else is then placed round them, so there is always a way through however crowded the desktop is
    if (main) { main.main = true; oases.push(main); }
    lanes = {}; planRace(); lanes.colossus = planRide('colossus', U.rng(911));
    const poolOf = new Map(); let paired = 0; // oases that have a hovel: only every third of them gets a tent too
    if (main) { const two = []; for (let i = 0; i < 2; i++) { const p = placeBigPool(main, two[0]); if (!p) break; p.shape = ((main.seed >>> 3) + i * 3) % 6; p.ph = U.rng(main.seed + 11 + i)() * TAU; two.push(p); pools.push(p); } poolOf.set(main, two); }
    // one spring is a rust-red geyser (its spout only as tall as stays clear of icons), the other blue with waders
    pools.forEach((p, i) => { p.gh = 0; p.tint = i ? 2 : 0; if (i) return; for (const h of [170, 130, 95, 65]) if (boxFree(p.x - 26, p.y - h, p.x + 26, p.y + 10, 8)) { p.gh = h; break; } if (p.gh) { p.gT = p.gT ?? U.rand(3, 14); p.erupt = 0; } });
    for (const o of groups) {
      const k = U.outCubic(U.clamp(o.grow, 0, 1)); if (k < 0.05) continue; const r = U.rng(o.seed);
      const free = (x, y, pad) => !U.onIcon(o.icons, x, y, pad);
      // damp sand halo; grass only at the real oasis
      const lush = o === main;
      H.layer(0.55, (t) => { t.fillStyle = '#d8bcae'; irregOval(t, o, k * 1.22, o.seed + 1, 0.1); t.fill(); }, 14);
      if (lush) {
      irregOval(g, o, k * 1.06, o.seed + 2, 0.12); g.fillStyle = 'rgba(120,152,150,.5)'; g.fill(); // dry, thin fringe
      irregOval(g, o, k * 0.97, o.seed + 3, 0.1); const gg = g.createRadialGradient(o.cx - o.rx * 0.2, o.cy - o.ry * 0.3, 10, o.cx, o.cy, Math.max(o.rx, o.ry)); gg.addColorStop(0, '#78a69c'); gg.addColorStop(0.7, '#5c8e86'); gg.addColorStop(1, '#4a7670'); g.fillStyle = gg; g.fill();
      g.save(); g.clip();
      for (let i = 0; i < 10 + o.n * 5; i++) { const x = o.cx + (r() - 0.5) * o.rx * 1.9 * k, y = o.cy + (r() - 0.5) * o.ry * 1.9 * k; g.fillStyle = ['rgba(34,84,84,.32)', 'rgba(150,212,204,.28)', 'rgba(190,150,176,.3)', 'rgba(58,116,112,.3)'][(r() * 4) | 0]; U.blob(g, x, y, 18 + r() * 46, (r() * 1e6) | 0, 0.35, 14); g.fill(); }
      for (let i = 0; i < 6 + o.n * 3; i++) { const x = o.cx + (r() - 0.5) * o.rx * 1.8 * k, y = o.cy + (r() - 0.5) * o.ry * 1.8 * k, rr = 22 + r() * 40, sd = (r() * 1e6) | 0; g.fillStyle = 'rgba(28,70,72,.22)'; U.blob(g, x + 3, y + rr * 0.22, rr, sd, 0.3, 14); g.fill(); g.fillStyle = 'rgba(160,214,206,.2)'; U.blob(g, x - 2, y - rr * 0.12, rr * 0.82, sd, 0.3, 14); g.fill(); }
      for (let i = 0; i < o.rx * o.ry * k * k / 110; i++) { const x = o.cx + (r() - 0.5) * o.rx * 2, y = o.cy + (r() - 0.5) * o.ry * 2, h = 3.5 + r() * 4, lt = r() < 0.45; g.strokeStyle = lt ? 'rgba(172,228,216,.55)' : 'rgba(26,74,76,.4)'; g.lineWidth = 1.1; g.beginPath(); for (let b = -2; b <= 2; b++) { g.moveTo(x + b * 1.1, y); g.quadraticCurveTo(x + b * 1.6, y - h * 0.6, x + b * 2.6 + (r() - 0.5) * 1.5, y - h - r() * 2); } g.stroke(); }
      for (let i = 0; i < o.n * 3; i++) { const x = o.cx + (r() - 0.5) * o.rx * 1.7 * k, y = o.cy + (r() - 0.5) * o.ry * 1.7 * k; g.fillStyle = ['#fff6dc', '#ff9a5a', '#f2a0c0'][(r() * 3) | 0]; for (let q = 0; q < 3; q++) { U.circle(g, x + (r() - 0.5) * 10, y + (r() - 0.5) * 6, 1.3); g.fill(); } }
      g.restore();
      }
      // ragged edge: grass clumps thin out into the sand instead of a hard line
      for (let i = 0; i < Math.PI * (o.rx + o.ry) * k / (lush ? 3 : 14); i++) { const a = r() * TAU, d = 0.86 + Math.pow(r(), 1.8) * 0.42, x = o.cx + Math.cos(a) * o.rx * k * d, y = o.cy + Math.sin(a) * o.ry * k * d; if (U.onIcon(E.icons, x, y, 2)) continue; const s = (1.3 - d) * 9 + 2; g.fillStyle = d > 1.08 ? 'rgba(118,150,150,.75)' : r() < 0.5 ? '#5c8e86' : '#78a69c'; U.blob(g, x, y, s, (r() * 1e6) | 0, 0.4, 9); g.fill(); g.strokeStyle = 'rgba(40,96,92,.55)'; g.lineWidth = 1; for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * s * 1.6, y - s * (0.6 + r() * 0.6)); g.stroke(); } }
      const mine = poolOf.get(o) || [];
      for (const p of mine) {
      { for (let i = 0; i < 46; i++) { const a = i / 46 * TAU, q = poolK(p, a), d = 10 + r() * 14, x = p.x + Math.cos(a) * (p.rx * q + d), y = p.y + Math.sin(a) * (p.ry * q + d * 0.8); g.fillStyle = i % 3 ? '#5c8e86' : '#78a69c'; U.blob(g, x, y, 12 + r() * 9, (r() * 1e6) | 0, 0.35, 10); g.fill(); }
        for (let i = 0; i < 70; i++) { const a = r() * TAU, q = poolK(p, a), d = 8 + r() * 26, x = p.x + Math.cos(a) * (p.rx * q + d), y = p.y + Math.sin(a) * (p.ry * q + d * 0.8), h = 4 + r() * 4; g.strokeStyle = r() < 0.5 ? 'rgba(172,228,216,.75)' : 'rgba(26,74,76,.55)'; g.lineWidth = 1.1; g.beginPath(); for (let b = -1; b <= 1; b++) { g.moveTo(x + b, y); g.lineTo(x + b * 2.4, y - h); } g.stroke(); } }
      // the water lies below the ground: the far bank shows its earthy inner wall, the near bank only a sandy lip
      const sink = Math.min(9, p.ry * 0.09), WC = WATER[p.tint || 0];
      // damp sand feathering out from the bank (stacked soft rings instead of one hard band)
      for (const [e, al] of [[20, 0.35], [14, 0.6], [9, 0.85]]) { g.globalAlpha = al; g.fillStyle = WC.bank[0]; poolPath(g, p, e, e * 0.8); g.fill(); } g.globalAlpha = 1;
      g.fillStyle = WC.bank[1]; poolPath(g, p, 5, 4); g.fill();
      // the far bank's earthy wall, lit from above, with soft strata
      const wl = g.createLinearGradient(0, p.y - p.ry, 0, p.y + p.ry * 0.3); wl.addColorStop(0, WC.wall[0]); wl.addColorStop(1, WC.wall[1]); g.fillStyle = wl; poolPath(g, p, 1, 1); g.fill();
      g.strokeStyle = WC.line; g.lineWidth = 1; g.save(); poolPath(g, p, 1, 1); g.clip(); for (let k = 1; k < 3; k++) { poolPath(g, p, 1, 1 - k * sink * 0.6); g.stroke(); } g.restore();
      g.save(); g.translate(0, sink);
      // shallows: a narrow fringe of clear water over sand, then the water deepens to the middle (an elliptical
      // gradient that follows the basin: light at the edge, darkest a little behind the centre)
      g.save(); g.globalAlpha = 0.9; g.fillStyle = WC.water[0]; poolPath(g, p, 0, 1 - sink); g.fill(); g.restore();
      g.save(); poolPath(g, p, -5, -5 - sink); g.clip();
        g.save(); g.translate(p.x, p.y - p.ry * 0.12); g.scale(1, p.ry / p.rx); const dg = g.createRadialGradient(0, 0, 0, 0, 0, p.rx * 1.02); dg.addColorStop(0, WC.water[2]); dg.addColorStop(0.45, WC.water[2]); dg.addColorStop(0.78, WC.water[1]); dg.addColorStop(1, WC.water[0]); g.fillStyle = dg; g.fillRect(-p.rx * 1.2, -p.rx * 1.2, p.rx * 2.4, p.rx * 2.4); g.restore();
        // the far wall mirrored darkly along the top, the open sky as a pale sheen toward the near bank
        const rf = g.createLinearGradient(0, p.y - p.ry, 0, p.y - p.ry * 0.2); rf.addColorStop(0, 'rgba(40,30,48,.5)'); rf.addColorStop(1, 'rgba(40,30,48,0)'); g.fillStyle = rf; g.fillRect(p.x - p.rx - 10, p.y - p.ry - 10, p.rx * 2 + 20, p.ry * 0.9);
        const sk = g.createLinearGradient(0, p.y + p.ry * 0.15, 0, p.y + p.ry); sk.addColorStop(0, 'rgba(255,250,244,0)'); sk.addColorStop(1, 'rgba(255,250,244,.22)'); g.fillStyle = sk; g.fillRect(p.x - p.rx - 10, p.y, p.rx * 2 + 20, p.ry + 10);
        // a few slow ripple rings round the vent, broken into arcs, and the soft blink of the suns on the water
        g.lineCap = 'round'; const cx = p.x + p.rx * 0.08, cy = p.y + p.ry * 0.05;
        for (let i = 0; i < 3; i++) { const rr = 0.28 + i * 0.2, a0 = p.ph + i * 1.9; g.strokeStyle = `rgba(255,255,255,${0.13 - i * 0.03})`; g.lineWidth = 1.2; for (const [s0, s1] of [[0, 1.1], [2.6, 3.4]]) { g.beginPath(); g.ellipse(cx, cy, p.rx * rr, p.ry * rr, 0, a0 + s0, a0 + s1); g.stroke(); } }
        g.fillStyle = 'rgba(255,255,255,.22)'; U.ellipse(g, p.x - p.rx * 0.38, p.y - p.ry * 0.42, p.rx * 0.2, p.ry * 0.07); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; U.ellipse(g, p.x - p.rx * 0.34, p.y - p.ry * 0.43, p.rx * 0.08, p.ry * 0.03); g.fill();
      g.restore();
      // the waterline: a dark wet edge where water meets the bank, and a thin bright film along it
      g.strokeStyle = 'rgba(30,16,24,.28)'; g.lineWidth = 2; poolPath(g, p, -4, -4 - sink); g.stroke();
      g.strokeStyle = 'rgba(255,246,240,.3)'; g.lineWidth = 1; poolPath(g, p, -6, -6 - sink); g.stroke();
      g.restore();
      for (let i = 0; i < 9; i++) { const a = 0.3 + r() * (Math.PI - 0.6), q = poolK(p, a), x = p.x + Math.cos(a) * (p.rx * q + 3), y = p.y + Math.sin(a) * (p.ry * q + 3), sz = 2.5 + r() * 3.5; g.fillStyle = '#9a8a8a'; U.ellipse(g, x, y, sz * 1.3, sz * 0.8); g.fill(); g.fillStyle = '#d2c6c0'; U.ellipse(g, x - sz * 0.3, y - sz * 0.25, sz * 0.7, sz * 0.4); g.fill(); }
      g.strokeStyle = 'rgba(255,250,246,.65)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = 0.25 + i / 24 * (Math.PI - 0.5), q = poolK(p, a), x = p.x + Math.cos(a) * (p.rx * q + 5), y = p.y + Math.sin(a) * (p.ry * q + 4); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); // sunlit near lip
      for (let i = 0; i < 3; i++) { const a = r() * TAU, x = p.x + Math.cos(a) * p.rx * 0.5 * poolK(p, a), y = p.y + Math.sin(a) * p.ry * 0.5 * poolK(p, a); g.fillStyle = '#4e8e84'; g.beginPath(); g.arc(x, y, 6, 0.3, TAU - 0.2); g.lineTo(x, y); g.fill(); if (r() < 0.5) { g.fillStyle = '#ffb3d1'; U.circle(g, x + 2, y - 1, 2.4); g.fill(); } }
      for (let i = 0; i < 9; i++) { const a = r() * TAU, x = p.x + Math.cos(a) * (p.rx * poolK(p, a) + 2), y = p.y + Math.sin(a) * (p.ry * poolK(p, a) + 2); if (!boxFree(x - 8, y - 26, x + 8, y, 2)) continue; g.lineWidth = 1.6; for (let q = 0; q < 7; q++) { const tx = x + (q - 3) * 2.2 + (r() - 0.5) * 6, ty = y - 12 - r() * 12; g.strokeStyle = q % 2 ? '#3e6e6a' : '#5a9690'; g.beginPath(); g.moveTo(x + (q - 3) * 1.2, y); g.quadraticCurveTo(x + (q - 3) * 1.6, y - 8, tx, ty); g.stroke(); if (q % 3 === 1) { g.fillStyle = '#b0482e'; U.ellipse(g, tx, ty - 3, 1.7, 3.6); g.fill(); } } }
      }
      // camps just outside the grass: a domed hovel, at some oases a hide tent too (or instead, where no hovel fits),
      // each with a rug before its door;
      // pots and a date basket by the hovel and a resting beast BESIDE it (never in front of a door or a wall). The
      // whole picture keeps off icons; every footprint becomes a solid the walkers steer round.
      const homes = [DA.HOVELS, DA.TENTS], had = camps.length; let restDone = false;
      for (let hi = 0; hi < 2; hi++) for (let i = 0; i < 48; i++) {
        if (hi && camps.length > had && paired++ % 3) break;
        const T = homes[hi][(r() * homes[hi].length) | 0], hw = T.ax - 14 * Z, top = T.ay - 4, a = r() * TAU, out = (i % 4) * 40 * Z, x = o.cx + Math.cos(a) * (o.rx * k + hw * 0.55 + out), y = o.cy + Math.sin(a) * (o.ry * k + 30 * Z + out * 0.7), side = hw + (hi ? 8 : 44) * Z;
        if (x < side + 10 || y < top + 20 || x > E.w - side - 10 || y > E.h - 30 * Z || !boxFree(x - side, y - top, x + side, y + 26 * Z, 6) || inPool(x, y, 60) || !offLanes(x, y, hw * 0.8) || inPool(x - hw, y + 14, 18) || inPool(x + hw, y + 4, 16) || inPool(x, y + 22 * Z, 18) || camps.some((c) => Math.abs(c.x - x) < c.hw + hw + 50 * Z && Math.abs(c.y + 10 - y) < 120 * Z) || palms.some((q) => Math.abs(q.x - x) < hw + 30 && q.y > y - 70 && q.y < y + 60) || shrubs.some((q) => Math.abs(q.x - x) < hw + 30 && Math.abs(q.y - y) < 70)) continue;
        camps.push({ x, y: y - 10, r: hw + 10, hw }); solids.push({ x, y: y - 6 * Z, rx: hw + 4, ry: 20 * Z });
        g.drawImage(T, x - T.ax, y - T.ay); prop(T, x, y);
        const R = (dx, dy) => [x + dx * Z, y + dy * Z];
        g.fillStyle = 'rgba(96,78,92,.25)'; g.beginPath(); for (const [dx, dy] of [[-20, 9], [26, 9], [31, 25], [-23, 25]]) g.lineTo(...R(dx, dy)); g.fill();
        g.fillStyle = hi ? '#2c4a6a' : '#a3302b'; g.beginPath(); for (const [dx, dy] of [[-22, 6], [22, 6], [27, 22], [-27, 22]]) g.lineTo(...R(dx, dy)); g.closePath(); g.fill();
        g.strokeStyle = hi ? '#d8c890' : '#e8c547'; g.lineWidth = 1.3 * Z; g.beginPath(); for (const [dx, dy] of [[-18, 9], [18, 9], [22, 19], [-22, 19]]) g.lineTo(...R(dx, dy)); g.closePath(); g.stroke(); g.fillStyle = hi ? '#a8402e' : '#2c5a8a'; U.ellipse(g, x, y + 14 * Z, 6 * Z, 3 * Z); g.fill();
        if (hi) break;
        for (const [dx, dy] of [[12, -6], [22, 2], [6, 6]]) { g.drawImage(POT, x + hw + dx * Z - POT.ax, y + dy * Z - POT.ay); prop(POT, x + hw + dx * Z, y + dy * Z); }
        g.drawImage(BASKET, x - hw - 14 * Z - BASKET.ax, y + 10 * Z - BASKET.ay); prop(BASKET, x - hw - 14 * Z, y + 10 * Z);
        solids.push({ x: x + hw + 16 * Z, y: y + 1 * Z, rx: 18 * Z, ry: 9 * Z }, { x: x - hw - 14 * Z, y: y + 10 * Z, rx: 13 * Z, ry: 7 * Z });
        for (let q = 0; q < 10 && !restDone; q++) { const sp = RESTS[(r() * RESTS.length) | 0], fl = r() < 0.5 ? -1 : 1, bw = Math.max(sp.ax, sp.width - sp.ax) - 12 * ZC, sd = q % 2 ? -1 : 1, cx = x + sd * (hw + 36 * Z + bw * 0.8), cy = y + (4 + r() * 10) * Z;
          if (cx < bw || cx > E.w - bw || !offLanes(cx, cy, bw * 0.6) || inPool(cx, cy, 30) || inPool(cx - bw * 0.7, cy, 12) || inPool(cx + bw * 0.7, cy, 12) || !boxFree(cx - bw, cy - sp.ay + 16, cx + bw, cy + 6, 4)) continue;
          camelsRest.push({ x: cx, y: cy, f: fl, ph: r() * 9, s: sp, id: RESTS.indexOf(sp), act: null, t: 1 + r() * 4, u: 0 }); for (const ps of POSES) poseOf(RESTS.indexOf(sp), ps); /* every pose is baked now, none while it runs */ solids.push({ x: cx, y: cy - 4 * ZC, rx: bw * 0.8, ry: 12 * ZC }); restDone = true; }
        break;
      }
      // palms around the rim (drawn live so they sway): the whole tree must keep off icons, so try smaller ones if a
      // big one would reach over a label
      const per = Math.PI * (o.rx + o.ry) * k, n = lush ? Math.max(3, Math.round(per / 120)) : 0, extra = mine.length * 9;
      for (let i = 0, made = 0; i < (n + extra) * 6 && made < n + extra; i++) {
        const q = i % 2 && mine.length ? mine[(i >> 1) % mine.length] : null, a = r() * TAU, d = q ? 1.12 + r() * 0.3 : 0.82 + r() * 0.32, x = q ? q.x + Math.cos(a) * q.rx * d : o.cx + Math.cos(a) * o.rx * k * d, y = q ? q.y + Math.sin(a) * q.ry * d : o.cy + Math.sin(a) * o.ry * k * d, spr = PALMS[(r() * PALMS.length) | 0], sc0 = 0.8 + r() * 0.25;
        if (U.onIcon(E.icons, x, y, 12) || palms.some((q) => U.dist(q.x, q.y, x, y) < 58) || camps.some((c) => U.dist(c.x, c.y, x, y) < c.r + 20) || !offLanes(x, y, 10) || inPool(x, y, 18)) continue;
        let sc = 0; for (const f of [1, 0.8, 0.62]) { const bx = sprBox(spr, x, y, sc0 * f); if (boxFree(bx[0], bx[1], bx[2], bx[3], 4)) { sc = sc0 * f; break; } } if (!sc) continue;
        made++; palms.push({ x, y, o, s: spr, ph: r() * TAU, sc }); solids.push({ x, y, rx: 12 * Z * sc, ry: 7 * Z * sc });
        g.fillStyle = 'rgba(96,78,92,.26)'; g.save(); g.translate(x, y); g.rotate(0.7); g.fillRect(0, -3 * sc, spr.th * sc * 0.6, 6 * sc); U.ellipse(g, spr.th * sc * 0.6 + spr.L * sc * 0.3, 0, spr.L * sc * 0.9, spr.L * sc * 0.5); g.fill(); g.restore();
      }
      // shrubs and cacti on the sand just outside the oasis
      for (let i = 0, made = 0; i < 40 && made < (lush ? 4 : 1); i++) { const a = r() * TAU, d = 1.12 + r() * 0.5, x = o.cx + Math.cos(a) * o.rx * k * d, y = o.cy + Math.sin(a) * o.ry * k * d; const kind = ['shrub', 'scrub', 'barrel', 'pear', 'rosette2', 'saguaro', 'bulb2', 'tube2', 'grass', 'thorn', 'bloom', 'grass2', 'thorn2'][(r() * 13) | 0], s = PLANTS[kind], bx = sprBox(s, x, y); if (!boxFree(bx[0], bx[1], bx[2], bx[3], 6) || !offLanes(x, y, 18) || inPool(x, y, 24) || camps.some((c) => U.dist(c.x, c.y, x, y) < c.r + 24) || x < 20 || y < 60 || x > E.w - 20 || y > E.h - 20) continue; made++; shrubs.push({ x, y, r: 20 * Z }); solids.push({ x, y, rx: 14 * Z, ry: 8 * Z }); g.drawImage(s, x - s.ax, y - s.ay); prop(s, x, y); }
      if (o !== main) oases.push(o);
    }
    // ruins on the open sand
    relics = []; { const q = U.rng(21);
      for (const [spr, n, rad] of [[RUINS[0], 1, 80 * Z], [RUINS[1], 1, 80 * Z]]) for (let i = 0, made = 0; i < 60 && made < n; i++) { const x = 90 + q() * (E.w - 180), y = 110 + q() * (E.h - 160), bx = sprBox(spr, x, y); if (!boxFree(bx[0], bx[1], bx[2], bx[3], 10) || groups.some((o) => U.inOval(o, x, y, 1.4)) || !offLanes(x, y, 80) || inPool(x, y, 60) || [...camps, ...shrubs, ...relics].some((c) => U.dist(c.x, c.y, x, y) < c.r + rad + 20)) continue; made++; relics.push({ x, y, r: rad }); solids.push({ x: x + 20 * Z, y, rx: 72 * Z, ry: 13 * Z }); g.drawImage(spr, x - spr.ax, y - spr.ay); prop(spr, x, y); } }
    // and a few out in the open desert
    { const r = U.rng(99), n = Math.round(E.w * E.h / 190000);
      for (let i = 0, made = 0; i < n * 6 && made < n; i++) { const x = 30 + r() * (E.w - 60), y = 30 + r() * (E.h - 60); const kind = ['scrub', 'barrel', 'pear', 'saguaro', 'tube2', 'shrub', 'bulb2', 'rosette2', 'grass', 'grass2', 'thorn', 'thorn2', 'bloom', 'grass'][(r() * 14) | 0], s = PLANTS[kind], bx = sprBox(s, x, y); if (y < 90 || !boxFree(bx[0], bx[1], bx[2], bx[3], 8) || groups.some((o) => U.inOval(o, x, y, 1.45)) || pools.some((p) => Math.hypot((x - p.x) / (p.rx + 30), (y - p.y) / (p.ry + 30)) < 1)) continue; if (!offLanes(x, y, 18)) continue; made++; shrubs.push({ x, y, r: 20 * Z }); solids.push({ x, y, rx: 14 * Z, ry: 8 * Z }); g.drawImage(s, x - s.ax, y - s.ay); prop(s, x, y); } }
    // caravan trails = minimum spanning tree over the oases (+ screen-edge entry)
    edges = []; const N = oases.length; if (N > 1) { const inT = [0]; while (inT.length < N) { let b = null; for (const i of inT) for (let j = 0; j < N; j++) if (!inT.includes(j)) { const d = U.dist(oases[i].cx, oases[i].cy, oases[j].cx, oases[j].cy); if (!b || d < b.d) b = { i, j, d }; } inT.push(b.j); edges.push([oases[b.i], oases[b.j]]); } }
    g.save(); g.setLineDash([2, 9]); g.lineCap = 'round'; g.strokeStyle = 'rgba(140,118,132,.35)'; g.lineWidth = 3;
    for (const [a, b] of edges) { g.beginPath(); g.moveTo(a.cx, a.cy); g.quadraticCurveTo((a.cx + b.cx) / 2 + (a.cy - b.cy) * 0.15, (a.cy + b.cy) / 2 + (b.cx - a.cx) * 0.15, b.cx, b.cy); g.stroke(); }
    g.restore();
  }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ animated life
  // ------------------------------------------------------------ troupes (desert-art.js flipbooks)
  // A troupe is one file of walkers: woolly haulers led on a rope, sand lizards with riders, trunk-nosed pack beasts,
  // or a band on foot. front/back = how far a member reaches ahead of / behind its foot point, for spacing in file.
  const EXT = { shag: [62, 52], strider: [58, 88], trunker: [48, 30] };
  // stride = ground px per walk cycle at this zoom: the flipbook advances by distance actually walked, so feet plant
  const Wk = (type, pal, o = {}) => ({ kind: 'p', fr: DA.WALKERS[type][pal], stride: DA.STRIDE[type] * ZC, front: 9 * ZC, back: 8 * ZC, ...o, beside: (o.beside || 0) * ZC });
  const Bk = (beast, pal, L) => ({ kind: 'b', fr: DA.beastFrames(beast, pal, L), stride: DA.STRIDE[beast] * ZC, front: EXT[beast][0] * ZC, back: EXT[beast][1] * ZC, head: (beast === 'shag' ? [62, -50] : beast === 'strider' ? [56, -36] : [44, -52]).map((v) => v * ZC) });
  // walk cycle from real motion: the flipbook advances only by ground covered along the heading (never backwards,
  // never while shoved sideways or standing), capped below half a frame-step so it can't alias into a backwards
  // shuffle on a slow frame; the sprite faces the way it actually moved, with a dead zone so N/S walks don't flicker.
  function gait(c, ox, oy) { const dx = c.x - ox, dy = c.y - oy, mv = Math.hypot(dx, dy); if (mv > 0.05) { const ux = dx / mv; if (ux > 0.3) c.f = 1; else if (ux < -0.3) c.f = -1; }
    const fwd = Math.max(0, dx * Math.cos(c.a) + dy * Math.sin(c.a)); c.ph += Math.min(TAU / 4, fwd * TAU / c.stride); return mv; }
  const RECIPES = [
    () => [Wk('nomad', 0, { leash: 1 }), Bk('shag', 0, { rider: 'nomad', pal: 1, blanket: 0, bags: 1 }), Bk('shag', 1, { bundle: 1, blanket: 1, bags: 1 }), Wk('trader', 0, { beside: 30 })],
    () => [Bk('strider', 0, { rider: 'longhead', reins: 1, blanket: 2 }), Bk('strider', 1, { bundle: 2, blanket: 3, bags: 1 }), Wk('longhead', 1, { beside: -30 })],
    () => [Wk('trader', 2, { leash: 1 }), Bk('trunker', 0, { bundle: 3, blanket: 1, bags: 1 }), Bk('trunker', 1, { rider: 'trader', pal: 1, blanket: 0 }), Wk('trader', 1)],
    () => [Wk('trader', 0), Wk('trader', 1, { beside: 20 }), Wk('trader', 2), Wk('trader', 0, { beside: -20 })],
    () => [Wk('nomad', 1), Wk('nomad', 0), Wk('longhead', 0, { beside: 22 })],
    () => [Bk('shag', 2, { rider: 'trader', pal: 0, blanket: 3, bags: 1 }), Wk('nomad', 1, { beside: 34 }), Wk('nomad', 0)],
    () => [Wk('longhead', 0, { leash: 1 }), Bk('strider', 1, { rider: 'nomad', pal: 0, reins: 1, blanket: 0 }), Wk('longhead', 1)]
  ];
  const QUIPS = [['the big one wants a drink. so do I.', 'red water again. tastes like old coins.', 'two suns and not one cloud. except that one.'], ['my lizard bites. my lizard bites everyone.', 'scales are cooler than wool, I told him', 'sun-basking break. mandatory, says the lizard.'], ['who packed the spare snout-wraps?', 'it eats sand when bored. it is always bored.', 'one more dune, they said. forty dunes ago.'], ['scrap is scrap until someone buys it', 'trade you this bolt for that bolt', 'walk faster, the good salvage goes first'], ['we follow the twin shadows home', 'the sand remembers every footstep', 'no beasts, no rush, no shade'], ['the wool is warm at night, at least', 'slow and heavy, like all great things', 'hold on, he stops for every bush'], ['easy, easy. she smells the water.', 'left, LEFT. lizards never listen.', 'riding beats walking. barely.']];
  let recipeBag = [];
  // ---- navigation: A* grids over the sand (big = pack beasts and their files, small = people-size and smaller), rebuilt
  // with the layout. Blocked = water, everything that stands (with room for the body), and icons with their labels.
  let navB = null, navS = null, navKey = '';
  // small = the widest small body as drawn (the fox, a jerboa's tail and hop): its whole box keeps off icons and labels
  const iconBlock = (x, y, big) => big ? U.onIcon(E.icons, x, y - 10 * ZC, 46 * ZC) || U.onIcon(E.icons, x, y - 64 * ZC, 40 * ZC) || U.onIcon(E.icons, x, y - 34 * ZC, 40 * ZC) : boxOnIcon([x - 44 * ZC, y - 48 * ZC, x + 44 * ZC, y + 14 * ZC]);
  function navGet(big) {
    const k = terrain.version + ':' + E.w + 'x' + E.h + ':' + solids.length;
    if (navKey !== k) { navKey = k; const mk = (b) => { const pad = (b ? 30 : 10) * ZC; return U.navGrid(E.w, E.h, b ? 22 : 14, (x, y) => inPool(x, y, pad) || !!solidHit({}, x, y, pad) || iconBlock(x, y, b)); }; navB = mk(true); navS = mk(false); for (const T of troupes) T.path = null; for (const q of [lizard, fox, ...jerbs]) if (q) q.path = null; }
    return big ? navB : navS;
  }
  // an A* route whose every leg really is clear. U.navGrid hands back a straight line to the goal when it finds no way,
  // and that walked caravans straight through hovels and springs. null = no way (a start inside a blocked cell may
  // step out to the nearest free one first).
  function route(N, ax, ay, bx, by) {
    const p = N.path(ax, ay, bx, by); if (!p || !p.length) return null;
    let x = ax, y = ay, skip = !N.free(ax, ay);
    for (const q of p) { if (!skip && !N.sight(x, y, q[0], q[1])) return null; skip = false; x = q[0]; y = q[1]; }
    return p;
  }
  // a lane in from (or out to) the edge: the stretch from off-screen to `d` px inside must be free for a pack beast
  function laneClear(x, y, a, d) { const N = navGet(true), ix = U.clamp(x + Math.cos(a) * d, 30, E.w - 30), iy = U.clamp(y + Math.sin(a) * d, 30, E.h - 30); return N.free(ix, iy) && N.sight(U.clamp(x, 1, E.w - 1), U.clamp(y, 1, E.h - 1), ix, iy); }
  // walk along waypoints: turn smoothly towards the next one, slow down for sharp turns, never shuffle in place
  function walkPath(c, path, sp, dt, turn = 3) {
    while (path.length > 1 && Math.hypot(path[0][0] - c.x, path[0][1] - c.y) < 10) path.shift();
    if (!path.length || (path.length === 1 && Math.hypot(path[0][0] - c.x, path[0][1] - c.y) < 4)) { path.length = 0; c.v = 0; return true; }
    const want = Math.atan2(path[0][1] - c.y, path[0][0] - c.x), diff = Math.abs(U.wrapAng(want - c.a)), d = Math.hypot(path[0][0] - c.x, path[0][1] - c.y);
    c.a = U.turn(c.a, want, turn * dt);
    // speed eases: it picks up from a standstill, slows into sharp turns and brakes into the last stop (sp 0 = coast
    // to a halt), never jumping from one speed to another
    if (sp > 0) c.top = sp; const top = c.top || sp || 1; let goal = sp * Math.max(0.3, Math.cos(Math.min(diff, 1.3)));
    if (path.length === 1) goal = Math.min(goal, Math.sqrt(2 * top * 1.6 * d) + 6);
    const cv = c.v || 0; c.v = goal > cv ? Math.min(goal, cv + top * 2.2 * dt) : Math.max(goal, cv - top * (sp > 0 ? 6 : 3.2) * dt); const v = Math.min(c.v, d / Math.max(dt, 1e-3));
    c.x += Math.cos(c.a) * v * dt; c.y += Math.sin(c.a) * v * dt; return false;
  }
  function newTroupe(i, again) {
    if (!recipeBag.length) recipeBag = RECIPES.map((_, k) => k).sort(() => Math.random() - 0.5);
    const busy = new Set(troupes.map((T) => T && T.k)); let k = recipeBag.find((q) => !busy.has(q)); if (k == null) k = recipeBag[0]; recipeBag.splice(recipeBag.indexOf(k), 1);
    const m = RECIPES[k](), W = E.w, H = E.h, side = (i + ((Math.random() * 4) | 0)) % 4;
    // enter on a lane whose first stretch in from the edge is clear of icons (and their labels)
    const lane = (sd) => [{ x: -100, y: U.rand(120, H - 120), a: 0 }, { x: W + 100, y: U.rand(120, H - 120), a: Math.PI }, { x: U.rand(120, W - 120), y: -100, a: Math.PI / 2 }, { x: U.rand(120, W - 120), y: H + 100, a: -Math.PI / 2 }][sd];
    let st = lane(side), clear = false; for (let q = 0; q < 24; q++) { const c = lane((side + q) % 4); let ok = true; for (let d = 100; d < 420 && ok; d += 20) for (const o of [-40, 0, 40]) { const x = c.x + Math.cos(c.a) * d - Math.sin(c.a) * o, y = c.y + Math.sin(c.a) * d + Math.cos(c.a) * o; if (U.onIcon(E.icons, x, y - 30, 60)) { ok = false; break; } } if (ok && laneClear(c.x, c.y, c.a, 160)) { st = c; clear = true; break; } }
    // everyone walks in ONE file on the leader's own footsteps (a breadcrumb trail): off = how far behind the leader
    let back = 0; m.forEach((c, j) => { if (j) back += m[j - 1].back + c.front + 10 * CS; c.off = back; c.beside = 0; c.x = st.x - Math.cos(st.a) * (back + 40); c.y = st.y - Math.sin(st.a) * (back + 40); c.a = st.a; c.ph = Math.random() * TAU; c.f = Math.cos(st.a) < 0 ? -1 : 1; });
    const T = { k, m, sp: (m.some((c) => c.kind === 'b') ? 24 : 28) * ZC, target: null, path: null, wait: again ? (clear ? 0 : 2) : i * 12, quips: QUIPS[k], block: 0, crumbs: [], cum: [] }; for (const c of m) c.T = T;
    for (let d = back + 120; d >= 0; d -= 4) { T.crumbs.push([st.x - Math.cos(st.a) * (d + 40), st.y - Math.sin(st.a) * (d + 40)]); T.cum.push(back + 120 - d); }
    T.entry = [U.clamp(st.x + Math.cos(st.a) * 160, 30, W - 30), U.clamp(st.y + Math.sin(st.a) * 160, 30, H - 30)]; return T;
  }
  function init() {
    ride = null; puffs = []; makeBg(); const W = E.w, H = E.h;
    troupes = []; const nT = E.w * E.h > 2.6e6 ? 3 : 2; for (let i = 0; i < nT; i++) troupes.push(newTroupe(i));
    weeds = Array.from({ length: 3 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: U.rand(9, 14), rot: 0, h: 0, vh: 0 }));
    vultures = Array.from({ length: 3 }, (_, i) => ({ cx: U.rand(W * 0.2, W * 0.8), cy: U.rand(H * 0.2, H * 0.8), R: U.rand(90, 170), a: Math.random() * TAU, sp: U.rand(0.22, 0.36) * (i % 2 ? 1 : -1), pal: i % 2, sc: (i ? 1 : 1.35) * CS }));
    lizard = { x: W * 0.5, y: H * 0.6, a: 0, tx: W * 0.5, ty: H * 0.6, wait: 2, ph: 0 };
    // small life: hopping jerboas, a sand fox, stilt waders on the green and blue springs (placed once the ground is built)
    jerbs = Array.from({ length: E.w * E.h > 2.6e6 ? 4 : 3 }, (_, i) => ({ x: U.rand(80, W - 80), y: U.rand(120, H - 80), a: 0, ha: 0, f: 1, pal: i % 2, st: 'sit', t: U.rand(1, 5), u: 0, hops: 0, ok: false }));
    fox = { x: U.rand(100, W - 100), y: U.rand(140, H - 100), a: 0, f: 1, ph: 0, stride: DA.STRIDE.fennec * ZC, pal: (Math.random() * 2) | 0, sit: true, wait: U.rand(2, 6), tx: 0, ty: 0, best: 1e9, stuck: 0, ok: false };
    waders = [];
    streaks = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, l: U.rand(30, 120), v: U.rand(500, 900) }));
  }
  init();
  function caravanPath() {
    const W = E.w, H = E.h;
    if (oases.length && Math.random() < 0.85) for (let i = 0; i < 16; i++) { const o = U.pick(oases), a = i < 4 ? Math.PI / 2 + U.rand(-0.4, 0.4) : Math.random() * TAU, tg = { x: o.cx + Math.cos(a) * (o.rx + 40), y: o.cy + Math.sin(a) * (o.ry + 40) }; if (!inPool(tg.x, tg.y, 40) && !solidHit({}, tg.x, tg.y, 50 * ZC) && !U.onIcon(E.icons, tg.x, tg.y, 110) && tg.x > 30 && tg.y > 30 && tg.x < W - 30 && tg.y < H - 30) return tg; }
    // leave by an exit whose last stretch to the edge is clear of icons; the stop lies far enough past the edge that
    // the whole file of beasts behind the leader is off screen before the troupe is replaced (nobody pops out of sight)
    const far = (e) => ({ x: e.x - Math.cos(e.a) * 640 * ZC, y: e.y - Math.sin(e.a) * 640 * ZC }), NB = navGet(true);
    let best = null; for (let q = 0; q < 24; q++) { const side = (Math.random() * 4) | 0, e = [{ x: -120, y: U.rand(120, H - 120), a: 0 }, { x: W + 120, y: U.rand(120, H - 120), a: Math.PI }, { x: U.rand(120, W - 120), y: -120, a: Math.PI / 2 }, { x: U.rand(120, W - 120), y: H + 120, a: -Math.PI / 2 }][side]; best = best || e; let ok = true; for (let d = 100; d < 380 && ok; d += 20) for (const o of [-50, 0, 50]) { const x = e.x + Math.cos(e.a) * d - Math.sin(e.a) * o, y = e.y + Math.sin(e.a) * d + Math.cos(e.a) * o; if (U.onIcon(E.icons, x, y - 30, 60)) { ok = false; break; } } const f = far(e), ex = [U.clamp(f.x, 30, W - 30), U.clamp(f.y, 30, H - 30)]; if (ok && NB.free(ex[0], ex[1]) && NB.sight(ex[0], ex[1], U.clamp(e.x, 1, W - 1), U.clamp(e.y, 1, H - 1))) return f; }
    return far(best);
  }

  // ------------------------------------------------------------ big events: the skiff fleet and the riding colossus
  // Both cross the screen from one side to the other, on lanes reserved when the ground is built: the drawn picture
  // keeps off icons, and the ground under it off the oasis grass, water and everything that stands. sizes = tried
  // largest first; hw = half width, top = height, foot = half length on the ground, speed in px/s (all at size 1).
  const RIDE = { skiffs: { sizes: [0.44, 0.38, 0.32, 0.26, 0.2], hw: 200, top: 285, foot: 165, deep: 16, speed: 360 }, colossus: { sizes: [0.7, 0.58, 0.48, 0.4, 0.33, 0.27, 0.22, 0.18], hw: 295, top: 450, foot: 165, deep: 18, speed: 80 } };
  const STEP = 116, DUTY = 0.7; // ground a planted foot covers, and the part of the walk cycle it stays planted
  function rideBlocked(R, k, x, y) {
    if (y < R.top * k * 0.85 || y > E.h - 10) return true;
    if (boxOnIcon([x - R.hw * k, y - R.top * k, x + R.hw * k, y + 16 * k], 4)) return true;
    const rx = R.foot * k, ry = R.deep * k;
    for (const q of solids) if (Math.abs(x - q.x) < rx + q.rx && Math.abs(y - q.y) < ry + q.ry) return true;
    for (const p of pools) if (Math.hypot((x - p.x) / (p.rx + rx), (y - p.y) / (p.ry + ry + 6)) < 1) return true;
    for (const o of oases) if (o.main && Math.hypot((x - o.cx) / (o.rx + rx * 0.8), (y - o.cy) / (o.ry + ry)) < 1) return true;
    return false;
  }
  // two lanes for the racing skiffs, at the largest size that fits both; failing that, one lane they share
  function planRace() {
    for (const k of RIDE.skiffs.sizes) { const A = planRide('skiffs', U.rng(77), null, k), B = A && planRide('skiffs', U.rng(78), A); if (B) { lanes.skiffs = A; lanes.skiffs2 = B; return; } }
    lanes.skiffs = planRide('skiffs', U.rng(77)); lanes.skiffs2 = null;
  }
  // rival = a lane this one must never come near (the two skiffs race side by side and can not touch)
  function planRide(kind, rnd = Math.random, rival = null, size = 0) {
    const R = RIDE[kind], W = E.w, H = E.h;
    for (const k of rival ? [rival.k] : size ? [size] : R.sizes) {
      const M = R.hw * k + 60, near = []; if (rival) for (let d = 0; d <= rival.len; d += 14) near.push(rideAt(rival, d));
      const N = U.navGrid(W + 2 * M, H, 24, (vx, vy) => { const x = vx - M; return rideBlocked(R, k, x, vy) || near.some((p) => Math.abs(p.x - x) < R.hw * 2 * k + 24 && Math.abs(p.y - vy) < R.top * k + 20); });
      const lo = R.top * k, span = Math.max(1, H - lo - 20), from = rival ? (rival.pts[0][0] < W / 2 ? 0 : 1) : -1;
      for (let t = 0; t < 70; t++) {
        const a = from < 0 ? (rnd() * 2) | 0 : from, y0 = rival && t < 35 ? U.clamp(rival.pts[0][1] + (rnd() - 0.5) * 520, lo, H - 14) : lo + rnd() * span, y1 = lo + rnd() * span;
        const A = [a ? W + 2 * M - 14 : 14, y0], B = [a ? 14 : W + 2 * M - 14, y1]; if (!N.free(A[0], A[1]) || !N.free(B[0], B[1])) continue;
        const p = route(N, A[0], A[1], B[0], B[1]); if (!p) continue;
        const pts = [A, ...p].map(([x, y]) => [x - M, y]), cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        if (cum[cum.length - 1] > (W + 2 * M) * 1.5 || pts.some((q, i) => i && (q[0] - pts[i - 1][0]) * (a ? -1 : 1) < -12)) continue; // across, and never doubling back
        return { kind, k, pts, cum, len: cum[cum.length - 1] };
      }
    }
    return null;
  }
  // the point at distance d along a route (beyond either end it carries straight on)
  function rideAt(l, d) { const P = l.pts, C = l.cum; let i = 1; while (i < P.length - 1 && C[i] < d) i++;
    const seg = C[i] - C[i - 1] || 1, u = (d - C[i - 1]) / seg; return { x: P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, y: P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, dx: (P[i][0] - P[i - 1][0]) / seg }; }
  // is (x, y) on the stretch of a route from d0 to d1, within the footprint of what travels it?
  function onLane(l, x, y, d0 = 0, d1 = l.len, pad = 14) { const R = RIDE[l.kind], rx = R.foot * l.k + pad, ry = R.deep * l.k + pad;
    for (let d = Math.max(0, d0); d <= Math.min(l.len, d1); d += 24) { const p = rideAt(l, d); if (Math.hypot((x - p.x) / rx, (y - p.y) / ry) < 1) return true; } return false; }
  // the ground a passing event is using now and will use in the next few seconds: caravans wait short of it
  const rideZone = (x, y) => !!ride && ride.m.some((c) => onLane(c.lane, x, y, c.s - 60, c.s + 520, 30 * ZC));
  // does a step from (x, y) to (nx, ny) go further into something passing by?
  const rideHit = (x, y, nx, ny) => !!ride && ride.m.some((c) => { const R = RIDE[ride.kind], rx = R.foot * c.lane.k + 12 * ZC, ry = R.deep * c.lane.k + 12 * ZC, d = Math.hypot((nx - c.x) / rx, (ny - c.y) / ry); return d < 1 && d < Math.hypot((x - c.x) / rx, (y - c.y) / ry); });
  function startRide(kind, force) {
    if (!lanes[kind]) { if (kind === 'skiffs') planRace(); else lanes[kind] = planRide(kind); }
    const A = lanes[kind]; if (!A) return 0;
    if (!force && troupes.some((T) => T.m.some((q) => q.x > -20 && q.y > -20 && q.x < E.w + 20 && q.y < E.h + 20 && [A, lanes.skiffs2].some((l) => l && onLane(l, q.x, q.y, 0, l.len, 70 * ZC))))) return 2;
    const made = new Map(), back = Math.random() < 0.5, flip = (l) => { if (!back) return l; if (!made.has(l)) made.set(l, { ...l, pts: l.pts.slice().reverse(), cum: l.cum.map((c) => l.len - c).reverse() }); return made.get(l); };
    const B = kind === 'skiffs' ? lanes.skiffs2 : null, use = [A, B || A].map(flip), n = kind === 'skiffs' ? 2 : 1;
    ride = { kind, ver: terrain.version, a: 1, m: use.slice(0, n).map((l, i) => ({ i, lane: l, s: i && !B ? -(RIDE[kind].hw * 2 * l.k + 120) : -i * 40, v: 0, wait: 0, x: -999, y: -999, f: rideAt(l, 0).dx < 0 ? -1 : 1, ph: Math.random(), bob: Math.random() * TAU })) };
    if (quipCool < 0) { E.say(E.w / 2, 90, U.pick(kind === 'skiffs' ? ['race you to the next spring!', 'left sail owes me a hat'] : ['the ground is walking', 'mind your tents, she is coming through']), 2.8); quipCool = 8; }
    return 1;
  }
  // caravans standing in the way are sent off to a clear spot beside the route, far enough for the whole file
  function shoo() {
    const N = navGet(true), clear = (x, y, pad) => ride.m.every((c) => !onLane(c.lane, x, y, c.s - 40, c.lane.len, pad)), R = RIDE[ride.kind];
    const safe = (p, x0, y0) => { let px = x0, py = y0; for (const q of p) { const n = Math.ceil(Math.hypot(q[0] - px, q[1] - py) / 20); for (let i = 1; i <= n; i++) { const x = px + (q[0] - px) * i / n, y = py + (q[1] - py) * i / n; if (ride.m.some((c) => Math.hypot((x - c.x) / (R.foot * c.lane.k + 40 * ZC), (y - c.y) / (R.deep * c.lane.k + 30 * ZC)) < 1)) return false; } px = q[0]; py = q[1]; } return true; };
    for (const T of troupes) { if (T.m.every((q) => clear(q.x, q.y, 16 * ZC))) continue; const c = T.m[0], far = T.m[T.m.length - 1].off + 90;
      for (let n = 0; n < 60; n++) { const a = Math.random() * TAU, d = far + Math.random() * 300, x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d;
        if (x < 30 || y < 30 || x > E.w - 30 || y > E.h - 30 || !clear(x, y, 50 * ZC)) continue; const p = route(N, c.x, c.y, x, y); if (!p || !safe(p, c.x, c.y)) continue;
        T.path = p; T.target = { x, y }; T.wait = 0; T.block = 0; T.clear = E.time + 12; break; } }
  }
  // the resting haulers and lizards: now and then a blink, a chew, a look up or round, a flick of the tail
  const ACTS = [['blink', 0.16], ['chew', 3.2], ['up', 2.6], ['low', 2.2], ['tail', 0.9], ['blink', 0.16], ['chew', 2]];
  function updRest(dt) { for (const c of camelsRest) { if (c.act) { c.u += dt; if (c.u > c.dur) { c.act = null; c.t = U.rand(0.8, 5.5); } } else if ((c.t -= dt) < 0) { const [a, d] = U.pick(ACTS); c.act = a; c.dur = d * U.rand(0.8, 1.4); c.u = 0; } } }
  const POSES = ['blink', 'chew', 'up1', 'up2', 'low1', 'low2', 'tail1', 'tail2'], poseOf = (id, pose) => { const key = id + pose; let s = poses.get(key); if (!s) poses.set(key, s = DA.beastRest(...RESTKEYS[id], undefined, pose)); return s; };
  // which baked pose a resting beast shows this frame
  function restSprite(c) {
    let pose = null; const u = c.u;
    if (c.act === 'blink') pose = 'blink';
    else if (c.act === 'chew') pose = Math.floor(u * 3.4) % 2 ? 'chew' : null;
    else if (c.act === 'up' || c.act === 'low') pose = u < 0.22 || u > c.dur - 0.22 ? c.act + '1' : c.act + '2';
    else if (c.act === 'tail') pose = Math.floor(u * 7) % 2 ? 'tail2' : 'tail1';
    if (!pose) return c.s;
    return poseOf(c.id, pose);
  }
  function updRide(dt) {
    for (let i = puffs.length - 1; i >= 0; i--) if ((puffs[i].t += dt) > 0.9) puffs.splice(i, 1);
    if (!ride) { rideT -= dt; if (rideT < 0 && (rideForce || E.icons.every((i) => i.dying || i.grow > 0.95))) { const st = startRide(rideN % 2 ? 'colossus' : 'skiffs', rideForce || rideWait > 10); rideForce = false; if (st === 2) { rideT = 1.5; rideWait += 1.5; return; } rideWait = 0; rideN++; rideT = st ? U.rand(70, 130) : 20; } return; }
    const R = RIDE[ride.kind];
    // the desktop was rearranged under it: if a way ahead now runs over an icon, it fades out
    if (ride.ver !== terrain.version) { ride.ver = terrain.version; if (ride.m.some((c) => { const k = c.lane.k; for (let d = Math.max(0, c.s); d < c.lane.len; d += 40) { const p = rideAt(c.lane, d); if (boxOnIcon([p.x - R.hw * k, p.y - R.top * k, p.x + R.hw * k, p.y + 16 * k])) return true; } return false; })) ride.fading = true; }
    let blocked = 0;
    for (const c of ride.m) {
      const l = c.lane, k = l.k;
      const inWay = troupes.some((T) => T.m.some((q) => q.x > -20 && q.y > -20 && q.x < E.w + 20 && q.y < E.h + 20 && (T.m[0].v > 4 ? [0, 40 * ZC] : [0]).some((f) => onLane(l, q.x + Math.cos(q.a) * f, q.y + Math.sin(q.a) * f, c.s - 20, c.s + 150 * k + 150, 14 * ZC))));
      c.wait = inWay ? c.wait + dt : 0; blocked = Math.max(blocked, c.wait);
      // racing: each surges and eases in turn, so the lead keeps changing hands
      const race = ride.kind === 'skiffs' ? 1 + 0.24 * Math.sin(E.time * 0.85 + c.i * Math.PI) : 1, goal = inWay ? 0 : R.speed * (0.45 + 0.55 * k) * race;
      c.v += U.clamp(goal - c.v, -520 * dt, 140 * dt);
      let step = c.v * dt; const n = rideAt(l, c.s + step);
      if (ride.m.some((o) => o !== c && o.lane === l && o.s > c.s && Math.abs(o.x - n.x) < R.hw * 2 * k + 10 && Math.abs(o.y - n.y) < R.top * k + 10)) step = 0; // one lane only: never closes on the leader
      c.s += step; const p = rideAt(l, c.s); c.x = p.x; c.y = p.y;
      if (p.dx > 0.25) c.f = 1; else if (p.dx < -0.25) c.f = -1;
      c.ph = fmod(c.ph + step / k * DUTY / STEP, 1);
      if (ride.kind === 'skiffs' && step > 0.3 && Math.random() < dt * 26) puffs.push({ x: p.x - c.f * R.foot * k * U.rand(0.8, 1.1), y: p.y + U.rand(-3, 5) * k, r: U.rand(16, 30) * k, t: 0 });
    }
    if (blocked > 3 && (ride.shooT = (ride.shooT || 0) - dt) < 0) { ride.shooT = 4; shoo(); }
    if (blocked > 40) ride.fading = true;
    if (ride.fading && (ride.a -= dt) <= 0) { ride = null; return; }
    if (ride.m.every((c) => c.s > c.lane.len + R.hw * c.lane.k)) ride = null;
  }
  // where (hx, hy) a knee sits between hip and ankle: dir +1 bends it forward, -1 backward
  function kneeAt(hx, hy, fx, fy, a, b, dir) { const dx = fx - hx, dy = fy - hy, d = Math.min(a + b - 0.5, Math.hypot(dx, dy)), t = Math.atan2(dy, dx), q = Math.acos(U.clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)); return [hx + Math.cos(t - q * dir) * a, hy + Math.sin(t - q * dir) * a]; }
  const stamp = (g, s, x = 0, y = 0, a = 0) => { g.save(); g.translate(x, y); if (a) g.rotate(a); g.drawImage(s, -s.ax, -s.ay); g.restore(); };
  const COAT = { near: { base: '#bba690', lit: '#d9c7ad', dark: '#8c7864', toe: '#4a3a30' }, far: { base: '#8f7c69', lit: '#a5917c', dark: '#685746', toe: '#3a2e26' } };
  // the outline of a limb along the joints P with a half width at each, smoothed between them
  function limbPath(g, P, W, shift = 0, thin = 1) {
    const side = (i, sg) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return [P[i][0] + (dy / n) * (sg * W[i] * thin + shift * W[i]), P[i][1] - (dx / n) * (sg * W[i] * thin + shift * W[i])]; };
    const F = P.map((_, i) => side(i, 1)), B = P.map((_, i) => side(i, -1)).reverse();
    const run = (Q) => { for (let i = 1; i < Q.length - 1; i++) g.quadraticCurveTo(Q[i][0], Q[i][1], (Q[i][0] + Q[i + 1][0]) / 2, (Q[i][1] + Q[i + 1][1]) / 2); g.lineTo(Q[Q.length - 1][0], Q[Q.length - 1][1]); };
    g.beginPath(); g.moveTo(F[0][0], F[0][1]); run(F); g.lineTo(B[0][0], B[0][1]); run(B); g.closePath();
  }
  function drawLeg(g, C, hind, hx, hy, rest, ph, dir) {
    const u = fmod(ph, 1); let fx = rest, lift = 0, tip = 0;
    if (u < DUTY) fx += STEP * (0.5 - u / DUTY); else { const w = (u - DUTY) / (1 - DUTY); fx += STEP * (U.smooth(w) - 0.5); lift = Math.sin(w * Math.PI) * 30; tip = Math.sin(w * Math.PI); }
    // fetlock above and a little behind the hoof; the joint between hip and fetlock bends forward (fore) or back (hock)
    const fy = -lift, ax = fx - 5 - tip * 13, ay = fy - 30 + tip * 5, len = hind ? 96 : 91, K = kneeAt(hx, hy, ax, ay, len, len, dir);
    const mid = (a, b, t, o) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return [a[0] + dx * t + (dy / n) * o, a[1] + dy * t - (dx / n) * o]; };
    const H = [hx, hy], A = [ax, ay], toe = [fx, fy - 11];
    const P = [H, mid(H, K, 0.42, hind ? -5 : 3), mid(H, K, 0.88, 0), K, mid(K, A, 0.14, 0), mid(K, A, 0.55, 0), mid(K, A, 0.93, 0), A, toe];
    const Wd = hind ? [31, 25, 13, 14.5, 11.5, 8.5, 9.5, 12, 11] : [25, 19, 12, 14.5, 11, 8.5, 9.5, 12, 11];
    // the padded two-toed foot first, then the limb over it
    g.save(); g.translate(fx, fy); g.rotate(tip * 0.42);
    g.fillStyle = C.base; g.beginPath(); g.moveTo(-13, -19); g.quadraticCurveTo(-25, -8, -20, -1); g.quadraticCurveTo(-18, 2, -6, 2); g.lineTo(20, 2); g.quadraticCurveTo(29, 0, 25, -8); g.quadraticCurveTo(19, -18, 10, -19); g.closePath(); g.fill();
    g.fillStyle = C.dark; g.beginPath(); g.moveTo(-20, -2); g.quadraticCurveTo(0, 6, 24, -2); g.quadraticCurveTo(24, 3, 18, 3); g.lineTo(-14, 3); g.closePath(); g.fill();
    g.fillStyle = C.toe; g.beginPath(); g.moveTo(17, -7); g.quadraticCurveTo(29, -7, 27, 1); g.lineTo(18, 1); g.closePath(); g.fill(); g.beginPath(); g.moveTo(6, -4); g.quadraticCurveTo(15, -4, 15, 2); g.lineTo(8, 2); g.closePath(); g.fill();
    g.restore();
    g.fillStyle = C.base; limbPath(g, P, Wd); g.fill();
    g.save(); limbPath(g, P, Wd); g.clip();
    g.fillStyle = C.dark; limbPath(g, P, Wd, -0.78, 0.6); g.fill(); // the side turned from the suns
    g.fillStyle = C.lit; limbPath(g, P, Wd, 0.62, 0.34); g.fill(); // the lit front
    g.restore();
  }
  function drawRider(g, c) {
    const k = c.lane.k, EV = DA.EVENTS, moving = Math.min(1, c.v / 30);
    g.save(); g.globalAlpha = Math.max(0, ride.a); g.translate(c.x, c.y); g.scale(c.f * k, k);
    if (ride.kind === 'skiffs') {
      g.fillStyle = 'rgba(96,78,92,.17)'; U.ellipse(g, -36, 8, 180, 17); g.fill(); g.fillStyle = 'rgba(96,78,92,.24)'; U.ellipse(g, 44, 6, 150, 13); g.fill();
      g.translate(0, Math.sin(E.time * 11 + c.bob) * 5 * moving); g.rotate(Math.sin(E.time * 3.1 + c.bob) * 0.03 * moving); stamp(g, EV.skiff);
    } else {
      g.fillStyle = 'rgba(96,78,92,.14)'; U.ellipse(g, -60, 6, 190, 26); g.fill(); g.fillStyle = 'rgba(96,78,92,.2)'; U.ellipse(g, 70, 4, 170, 22); g.fill();
      const bob = Math.sin(c.ph * TAU * 2) * 4;
      drawLeg(g, COAT.far, true, -80, -200 + bob, -58, c.ph + 0.5, -1); drawLeg(g, COAT.far, false, 116, -198 + bob, 128, c.ph + 0.72, 1);
      stamp(g, EV.back, 0, bob);
      drawLeg(g, COAT.near, true, -106, -200 + bob, -108, c.ph, -1); drawLeg(g, COAT.near, false, 90, -196 + bob, 86, c.ph + 0.22, 1);
      stamp(g, EV.front, 0, bob);
    }
    g.restore();
  }
  // the runner tracks behind each skiff and the sand they throw up
  function drawRideGround(g) {
    if (ride && ride.kind === 'skiffs') { g.lineCap = 'round';
      for (const c of ride.m) { const k = c.lane.k; g.lineWidth = Math.max(1, 3.5 * k); for (let j = 0; j < 6; j++) { const d0 = c.s - 130 * k - j * 110 * k, d1 = d0 - 110 * k; if (d1 < 0) break; const a = rideAt(c.lane, d0), b = rideAt(c.lane, d1); g.strokeStyle = 'rgba(96,78,92,' + (0.26 * (1 - j / 6) * ride.a).toFixed(3) + ')'; g.beginPath(); for (const o of [0, 11 * k]) { g.moveTo(a.x, a.y + o); g.lineTo(b.x, b.y + o); } g.stroke(); } } }
    for (const q of puffs) { const u = q.t / 0.9; g.fillStyle = 'rgba(222,212,203,' + (0.85 * (1 - u)).toFixed(3) + ')'; U.ellipse(g, q.x, q.y - 4 - u * 9, q.r * (1 + u), q.r * 0.5 * (1 + u)); g.fill(); }
  }

  // a free spot on open sand: off icons (with room for a small creature standing there), out of water and solids
  function freeSpot(pad, tries = 30, near = null, R = 240) { const W = E.w, H = E.h; for (let i = 0; i < tries; i++) { const x = near ? U.clamp(near.x + U.rand(-R, R), 30, W - 30) : U.rand(40, W - 40), y = near ? U.clamp(near.y + U.rand(-R * 0.7, R * 0.7), 60, H - 30) : U.rand(80, H - 40);
    if (!U.onIcon(E.icons, x, y - pad, pad * 1.6) && !inPool(x, y, pad) && !solidHit({}, x, y, pad) && navGet(false).free(x, y)) return { x, y }; } return null; }
  function updSmall(dt) {
    const W = E.w, H = E.h, m = E.mouse, sx = m.x + SH[0] * 6, sy = m.y + SH[1] * 6;
    // jerboas: sit up and look about, then bound off in a run of hops; the cloud's shadow startles them into a sprint
    const HOP = 0.36, HL = 30 * ZC;
    for (const j of jerbs) {
      if (!j.ok) { const q = freeSpot(14 * ZC); if (q) { j.x = q.x; j.y = q.y; } j.ok = true; }
      const scared = m.power > 0.3 && U.dist(sx, sy, j.x, j.y) < 120 * ZC, NS2 = navGet(false);
      j.cool = (j.cool || 0) - dt;
      if (j.st === 'sit') { j.t -= dt;
        // a caravan or the fox coming right at it: bound away from it. Left inside something (the ground was
        // rebuilt): hop out to the nearest open sand.
        const thr = dynNear(j, j.x, j.y, 22 * ZC);
        if (thr && !scared && j.cool < 0) { j.cool = 0.8; j.ha = Math.atan2(j.y - thr.q.y, j.x - thr.q.x); j.hops = 3; j.st = 'hop'; j.u = 0; j.fast = true; j.path = null; continue; }
        if (!NS2.free(j.x, j.y)) { j.path = [NS2.nearestFree(j.x, j.y)]; j.hops = 4; j.st = 'hop'; j.u = 0; j.fast = false; continue; }
        if (j.t < 0 || scared) { const q = scared ? null : freeSpot(14 * ZC, 12, j, 220); j.ha = scared ? Math.atan2(j.y - sy, j.x - sx) : q ? Math.atan2(q.y - j.y, q.x - j.x) : Math.random() * TAU; j.hops = scared ? 6 : 2 + ((Math.random() * 4) | 0); j.st = 'hop'; j.u = 0; j.fast = scared; j.path = null; } continue; }
      if (j.u === 0) { // this hop heads for the next waypoint of an A* path to where it wants to go (never onto anything)
        if (!j.path || !j.path.length) { const tx = j.x + Math.cos(j.ha) * HL * j.hops, ty = j.y + Math.sin(j.ha) * HL * j.hops; j.path = route(NS2, j.x, j.y, U.clamp(tx, 30, W - 30), U.clamp(ty, 80, H - 30)) || []; }
        while (j.path.length && Math.hypot(j.path[0][0] - j.x, j.path[0][1] - j.y) < (j.path.length > 1 ? HL * 0.5 : 3)) j.path.shift();
        if (!j.path.length) { j.st = 'sit'; j.t = U.rand(2, 6); j.path = null; continue; }
        const d = Math.hypot(j.path[0][0] - j.x, j.path[0][1] - j.y), a = Math.atan2(j.path[0][1] - j.y, j.path[0][0] - j.x), hl = Math.min(HL, d);
        // never land on (or under) a caravan member or the fox: wait a moment and look again
        if (dynNear(j, j.x + Math.cos(a) * hl, j.y + Math.sin(a) * hl, 8 * ZC)) { j.st = 'sit'; j.t = U.rand(0.6, 1.6); j.path = null; continue; }
        j.a = a; j.hopL = hl; const c = Math.cos(j.a); if (c > 0.2) j.f = 1; else if (c < -0.2) j.f = -1; }
      const air = j.u > 0.12 && j.u < 0.88, sp = (j.hopL || HL) / (HOP * 0.76) * (j.fast ? 1.3 : 1);
      j.u += dt / HOP * (j.fast ? 1.3 : 1); if (air) { j.x += Math.cos(j.a) * sp * dt; j.y += Math.sin(j.a) * sp * dt; }
      if (j.u >= 1) { j.u = 0; if (--j.hops <= 0) { j.st = 'sit'; j.t = U.rand(2, 8); j.path = null; } }
    }
    // sand fox: trots from bush to camp to bush, sits a while at each, keeps clear of everything that stands
    const F = fox; if (!F.ok) { const q = freeSpot(16 * ZC); if (q) { F.x = q.x; F.y = q.y; } F.ok = true; }
    const NF = navGet(false);
    if (F.sit) { F.wait -= dt; F.v = 0;
      // a caravan coming its way: get up and trot off, away from it; left inside something: walk out
      const thr = dynNear(F, F.x, F.y, 26 * ZC); if (thr && F.wait > 0) { F.wait = 0; F.away = Math.atan2(F.y - thr.q.y, F.x - thr.q.x); } else if (!NF.free(F.x, F.y) && F.wait > 0.5) F.wait = 0;
      if (F.wait < 0) { let q = null; for (let k = 0; k < 6 && !q; k++) { const c = freeSpot(16 * ZC, 20, F, 420); if (c && (F.away == null || Math.cos(Math.atan2(c.y - F.y, c.x - F.x) - F.away) > 0.3)) q = c; }
        const r = q && route(NF, F.x, F.y, q.x, q.y); F.away = null; if (r) { F.tx = q.x; F.ty = q.y; F.sit = false; F.path = r; } else F.wait = 1; } }
    else { if (!F.path) F.path = route(NF, F.x, F.y, F.tx, F.ty) || []; const ox = F.x, oy = F.y;
      // something big about to cross its way: sit down and let it pass
      if (dynNear(F, F.x + Math.cos(F.a) * 24 * ZC, F.y + Math.sin(F.a) * 24 * ZC, 6 * ZC)) { F.sit = true; F.wait = U.rand(1.5, 3); F.path = null; }
      else if (walkPath(F, F.path, 38 * ZC, dt, 4)) { F.sit = true; F.wait = U.rand(5, 14); F.path = null; }
      gait(F, ox, oy); }
    // stilt waders: one on the bank of each green or blue spring (at most two), pacing the shallows and pecking
    waders = waders.filter((w) => pools.includes(w.p));
    // a wader keeps its whole drawn body (every pose, either facing) off icons and labels
    const wOnIcon = (pal, x, y) => { const FA = DA.fauna.wader[pal]; for (const s of [FA.stand, FA.peck, ...FA.walk]) for (const f of [1, -1]) if (boxOnIcon(sprBoxAt(s, x, y, f), 2)) return true; return false; };
    if (waders.length < 2) for (const p of pools) { if (!p.tint || waders.filter((w) => w.p === p).length >= 2 || waders.length >= 2) continue;
      for (let i = 0; i < 16; i++) { const ang = (i + waders.length * 7) / 16 * TAU, q = poolK(p, ang), x = p.x + Math.cos(ang) * (p.rx * q + 4), y = p.y + Math.sin(ang) * (p.ry * q + 4); if (!wOnIcon(waders.length % 2, x, y) && !solidHit({}, x, y, 6)) { waders.push({ p, ang, x, y, f: 1, ph: 0, st: 'stand', t: U.rand(2, 6), dir: 1, pal: waders.length % 2 }); break; } } }
    for (const w of waders) { const p = w.p; w.t -= dt;
      if (w.t < 0) { w.st = w.st === 'walk' ? (Math.random() < 0.5 ? 'peck' : 'stand') : Math.random() < 0.6 ? 'walk' : w.st === 'peck' ? 'stand' : 'peck'; w.t = w.st === 'walk' ? U.rand(2, 5) : U.rand(1.5, 4); if (w.st === 'walk' && Math.random() < 0.4) w.dir = -w.dir; }
      if (w.st !== 'walk') continue;
      const per = Math.PI * (p.rx + p.ry), na = w.ang + w.dir * 14 * ZC * dt / per * TAU, q = poolK(p, na), nx = p.x + Math.cos(na) * (p.rx * q + 4), ny = p.y + Math.sin(na) * (p.ry * q + 4);
      if (wOnIcon(w.pal, nx, ny) || solidHit({}, nx, ny, 4)) { w.dir = -w.dir; w.st = 'stand'; w.t = U.rand(1, 3); continue; }
      const dx = nx - w.x; if (Math.abs(dx) > 0.02) w.f = dx > 0 ? 1 : -1; w.ph += Math.min(TAU / 4, Math.hypot(nx - w.x, ny - w.y) * TAU / (DA.STRIDE.wader * ZC)); w.ang = na; w.x = nx; w.y = ny; }
  }
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const W = E.w, H = E.h, m = E.mouse, t = E.time; quipCool -= dt;
    dyn = []; for (const T of troupes) for (const c of T.m) dyn.push({ x: c.x, y: c.y, rx: (c.kind === 'b' ? 40 : 9) * ZC, ry: (c.kind === 'b' ? 13 : 6) * ZC, own: T, o: c });
    if (fox) dyn.push({ x: fox.x, y: fox.y, rx: 13 * ZC, ry: 6 * ZC, o: fox });
    if (ride) for (const c of ride.m) if (c.x > -200 && c.x < W + 200) { const R = RIDE[ride.kind], k = c.lane.k, ah = rideAt(c.lane, c.s + R.foot * k); for (const p of [c, ah]) dyn.push({ x: p.x, y: p.y, rx: R.foot * k, ry: (R.deep + 8) * k, o: c }); }
    const wind = storm > 0 ? 6 : 1;
    // troupes: the leader walks an A* path to an oasis (or off the map), rests, moves on. The others step exactly in
    // its footsteps at their place in the file, so the whole caravan bends round everything the leader went round.
    const NB = navGet(true);
    for (let ti = 0; ti < troupes.length; ti++) { const T = troupes[ti], lead = T.m[0];
      if (!T.target) { T.target = caravanPath(); T.path = null; }
      const tg = T.target, off = tg.x < 0 || tg.y < 0 || tg.x > W || tg.y > H;
      if (!T.path && T.wait <= 0) { const inside = (x, y) => x > 0 && y > 0 && x < W && y < H, out = !inside(lead.x, lead.y);
        if (!NB.free(T.entry[0], T.entry[1])) T.entry = NB.nearestFree(T.entry[0], T.entry[1]);
        // still out of sight and the walk in would cross something (the ground changed since it was picked): swap,
        // unseen, for a caravan on a clear lane
        if (out && !NB.sight(lead.x, lead.y, T.entry[0], T.entry[1]) && T.m.every((c) => c.x < -90 || c.y < -90 || c.x > W + 90 || c.y > H + 90)) { troupes[ti] = newTroupe(ti, true); continue; }
        const s = out ? T.entry : [lead.x, lead.y]; let r;
        if (off) { const ex = [U.clamp(tg.x, 30, W - 30), U.clamp(tg.y, 30, H - 30)]; r = route(NB, s[0], s[1], ex[0], ex[1]); const e = r && r[r.length - 1]; if (e && !NB.sight(e[0], e[1], U.clamp(tg.x, 1, W - 1), U.clamp(tg.y, 1, H - 1))) r = null; if (r) r.push([tg.x, tg.y]); }
        else r = route(NB, s[0], s[1], tg.x, tg.y);
        if (r) T.path = out ? [T.entry, ...r] : r;
        else { T.target = caravanPath(); T.wait = 0.6; } } // no clear way there: pick another goal (never walk straight through)
      let go = true;
      if (ride && T.wait > 0 && T.m.some((c) => rideZone(c.x, c.y))) T.wait = 0; // resting in its way: up and off
      if (T.wait > 0 || !T.path) { T.wait -= dt; go = false; }
      else if (T.clear > E.time && !(ride && T.m.some((q) => rideHit(q.x, q.y, q.x + Math.cos(q.a) * 50 * ZC, q.y + Math.sin(q.a) * 50 * ZC)))) go = true; // getting out of the way: nothing holds it up
      else if (ride && rideZone(lead.x + Math.cos(lead.a) * 70 * ZC, lead.y + Math.sin(lead.a) * 70 * ZC) && !T.m.some((c) => rideZone(c.x, c.y))) go = false; // lets the skiffs or the colossus by
      else if (ride && T.m.some((q) => rideHit(q.x, q.y, q.x + Math.cos(q.a) * 50 * ZC, q.y + Math.sin(q.a) * 50 * ZC))) go = false; // never walks into one
      else { // give way to another caravan crossing in front (re-plan if it takes long)
        const ax = lead.x + Math.cos(lead.a) * 70 * ZC, ay = lead.y + Math.sin(lead.a) * 70 * ZC;
        if (troupes.some((O) => O !== T && O.m.some((q) => Math.hypot(q.x - ax, q.y - ay) < 60 * ZC))) { go = false; if ((T.block += dt) > 5) { T.block = 0; T.path = null; } } else T.block = 0; }
      if (!go && T.path && T.path.length && lead.v > 0.5) { const ox = lead.x, oy = lead.y; walkPath(lead, T.path, 0, dt, 2.4); gait(lead, ox, oy); } // giving way: slow to a halt, not a freeze
      if (go) { const ox = lead.x, oy = lead.y, done = walkPath(lead, T.path, T.sp, dt, 2.4); const mv = gait(lead, ox, oy); if (Math.random() < mv * 0.12) trail.push({ x: lead.x, y: lead.y, t: 0 });
        if (done) { if (off) { if (T.m.every((c) => c.x < -140 || c.y < -140 || c.x > W + 140 || c.y > H + 140)) { troupes[ti] = newTroupe(ti); continue; } }
          else { T.target = caravanPath(); T.path = null; T.wait = U.rand(6, 14); if (quipCool < 0) { E.say(lead.x, lead.y - 100 * ZC, U.pick(T.quips), 2.4); quipCool = 8; } } } }
      // breadcrumbs: the leader's footsteps, with the distance walked so far
      { const L = T.crumbs[T.crumbs.length - 1], d = Math.hypot(lead.x - L[0], lead.y - L[1]); if (d > 3) { T.crumbs.push([lead.x, lead.y]); T.cum.push(T.cum[T.cum.length - 1] + d); }
        const keep = T.cum[T.cum.length - 1] - T.m[T.m.length - 1].off - 60; let cut = 0; while (cut < T.crumbs.length - 2 && T.cum[cut + 1] < keep) cut++; if (cut > 0) { T.crumbs.splice(0, cut); T.cum.splice(0, cut); } }
      // the leader's own spot counts as the newest footstep, so the file moves every frame (not in 3 px steps whenever
      // a crumb is dropped, which made every follower stutter)
      const nC = T.cum.length, lastC = T.crumbs[nC - 1], tipD = Math.hypot(lead.x - lastC[0], lead.y - lastC[1]), head = T.cum[nC - 1] + tipD;
      for (let i = 1; i < T.m.length; i++) { const c = T.m[i], want = head - c.off; let a0, b0, u;
        if (want > T.cum[nC - 1] && tipD > 1e-3) { a0 = lastC; b0 = [lead.x, lead.y]; u = U.clamp((want - T.cum[nC - 1]) / tipD, 0, 1); }
        else { let j = nC - 1; while (j > 0 && T.cum[j - 1] > want) j--; if (j < 1) j = 1; a0 = T.crumbs[j - 1]; b0 = T.crumbs[j]; u = U.clamp((want - T.cum[j - 1]) / (T.cum[j] - T.cum[j - 1] || 1), 0, 1); }
        const ox = c.x, oy = c.y, nx = a0[0] + (b0[0] - a0[0]) * u, ny = a0[1] + (b0[1] - a0[1]) * u;
        if (Math.hypot(nx - ox, ny - oy) > 0.01) { c.a = Math.atan2(b0[1] - a0[1], b0[0] - a0[0]); c.x = nx; c.y = ny; const mv = gait(c, ox, oy); if (Math.random() < mv * 0.12) trail.push({ x: c.x, y: c.y, t: 0 }); } }
    }
    for (let i = trail.length - 1; i >= 0; i--) { trail[i].t += dt * wind; if (trail[i].t > 30) trail.splice(i, 1); } if (trail.length > 400) trail.splice(0, trail.length - 400);
    // tumbleweeds roll with the wind, bounce, get sucked into dust devils
    for (const w of weeds) {
      let vx = 55 * wind, vy = 12 * wind; for (const d of devils) { const dd = U.dist(w.x, w.y, d.x, d.y); if (dd < 260) { const a = Math.atan2(d.y - w.y, d.x - w.x) + 1.2; vx += Math.cos(a) * 140; vy += Math.sin(a) * 140; } }
      { const sp = Math.hypot(vx, vy), a = avoidPools(w, Math.atan2(vy, vx), w.r + 24, w.r + 6); vx = Math.cos(a) * sp; vy = Math.sin(a) * sp; }
      w.x += vx * dt; w.y += vy * dt; pushOut(w, w.r + 2); w.rot += vx * dt / w.r; w.vh -= 400 * dt; w.h += w.vh * dt; if (w.h < 0) { w.h = 0; w.vh = U.rand(60, 140) * Math.sqrt(wind); }
      if (w.x > W + 40) { w.x = -40; w.y = Math.random() * H; } if (w.y > H + 40) { w.y = -40; w.x = Math.random() * W; } if (w.x < -60) w.x = W + 40; if (w.y < -60) w.y = H + 40; pushOut(w, w.r + 2); // a re-entering weed may wrap onto a spring at the edge
    }
    for (const v of vultures) v.a += v.sp * dt;
    updSmall(dt);
    // lizard: darts between spots, loves the shade under your cloud
    // lizard: darts along A* paths between basking spots; chases the shade under your cloud (re-planned twice a second)
    const L = lizard, NS = navGet(false); if (!L.ok) { const q = freeSpot(12 * ZC); if (q) { L.x = q.x; L.y = q.y; } L.ok = true; } L.ph += dt; L.repath = (L.repath || 0) - dt;
    if (m.power > 0.3) { const sx = m.x + SH[0] * 6, sy = m.y + SH[1] * 6; if (L.repath < 0 && (!L.path || Math.hypot(sx - (L.tx || 0), sy - (L.ty || 0)) > 24)) { L.tx = sx; L.ty = sy; L.path = route(NS, L.x, L.y, sx, sy) || []; L.repath = 0.5; } }
    // never darts under a caravan or the fox: stops short and lets it pass
    if (L.path && L.path.length && dynNear(L, L.x + Math.cos(L.a) * 16 * ZC, L.y + Math.sin(L.a) * 16 * ZC, 4 * ZC)) { L.path = null; L.wait = U.rand(0.5, 1.2); }
    if (L.path && L.path.length) { const last = L.path[L.path.length - 1], ld = Math.hypot(last[0] - L.x, last[1] - L.y); L.run = 1; if (walkPath(L, L.path, U.clamp(ld * 4, 50, 160), dt, 10)) L.run = 0; }
    else { L.run = 0; L.v = 0; L.wait -= dt; const thr = dynNear(L, L.x, L.y, 20 * ZC), away = thr ? Math.atan2(L.y - thr.q.y, L.x - thr.q.x) : L.away ?? null;
      if (!NS.free(L.x, L.y)) { L.path = [NS.nearestFree(L.x, L.y)]; } // left inside something: out to open sand
      else if ((L.wait < 0 && m.power <= 0.3) || ((thr || L.away != null) && !(L.fled > E.time - 1))) { L.fled = E.time; L.away = null; L.wait = U.rand(1.5, 5); for (let k = 0; k < 8; k++) { const [tx, ty] = NS.randomFree(); if (Math.hypot(tx - L.x, ty - L.y) < 420 && (away == null || Math.cos(Math.atan2(ty - L.y, tx - L.x) - away) > 0.3)) { const r = route(NS, L.x, L.y, tx, ty); if (r) { L.tx = tx; L.ty = ty; L.path = r; break; } } } }
      if (m.power > 0.3 && quipCool < 0 && Math.random() < dt * 0.3) { E.say(L.x, L.y - 8, U.pick(['shade! do not move. ever.', 'best cloud I have ever met', 'this cloud is my emotional support']), 2); quipCool = 7; } }
    updRide(dt);
    updRest(dt);
    // dust devils
    for (let i = devils.length - 1; i >= 0; i--) { const d = devils[i]; d.t += dt; d.a += U.rand(-2, 2) * dt; d.a = avoidPools(d, d.a, 50, 24); pushOut(d, 22); d.x += Math.cos(d.a) * 60 * dt; d.y += Math.sin(d.a) * 60 * dt; for (let k = 0; k < 3; k++) dust.push({ x: d.x, y: d.y, a: Math.random() * TAU, r: U.rand(4, 30), t: 0, life: U.rand(0.6, 1.4), d }); if (d.t > d.life) devils.splice(i, 1); }
    for (let i = dust.length - 1; i >= 0; i--) { const p = dust[i]; p.t += dt; p.a += dt * 7; p.r += dt * 22; if (p.t > p.life) dust.splice(i, 1); } if (dust.length > 300) dust.splice(0, dust.length - 300);
    // campfire smoke
    for (const f of fires) if (Math.random() < dt * 3) smoke.push({ x: f.x, y: f.y, t: 0, s: U.rand(4, 7) });
    for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; s.x += 14 * wind * dt; s.y += 6 * wind * dt; if (s.t > 3) smoke.splice(i, 1); }
    // sandstorm
    stormT -= dt; if (stormT < 0 && storm <= 0) { storm = U.rand(12, 18); if (quipCool < 0) { E.say(W / 2, 80, U.pick(['sandstorm! hold your tea!', 'sand in places sand should not be']), 3); quipCool = 8; } }
    if (storm > 0) { storm -= dt; if (storm <= 0) stormT = U.rand(110, 180); for (const s of streaks) { s.x += s.v * dt; s.y += s.v * 0.2 * dt; if (s.x > W + 120) { s.x = -120; s.y = Math.random() * H; } } }
    // geysers: pressure builds, the vent hisses, then a rust-red jet with a steam plume; droplets fall back and splash
    if (geyserNow && pools.some((p) => p.gh)) { geyserNow = false; for (const p of pools) if (p.gh && !(p.erupt > 0)) p.gT = 0; }
    for (const p of pools) { if (!p.gh) continue; if (p.erupt > 0) { p.erupt -= dt; const e = Math.min(1, p.erupt / 1.2, (4.2 - p.erupt) * 3); for (let k = 0; k < 4; k++) spray.push({ x: p.x + U.rand(-3, 3), y: p.y, z: 4, vx: U.rand(-26, 26), vz: p.gh * U.rand(1.6, 2.1) * Math.sqrt(Math.max(0.15, e)), t: 0, life: 9, st: 0 }); if (Math.random() < dt * 14) spray.push({ x: p.x + U.rand(-6, 6), y: p.y, z: p.gh * U.rand(0.3, 0.8) * e, vx: U.rand(8, 22), vz: U.rand(14, 30), t: 0, life: U.rand(1.8, 3), st: 1 }); if (p.erupt <= 0) p.gT = U.rand(14, 30); }
      else { p.gT -= dt; if (p.gT < 1.2 && Math.random() < dt * 8) spray.push({ x: p.x + U.rand(-4, 4), y: p.y, z: 2, vx: U.rand(-4, 8), vz: U.rand(10, 20), t: 0, life: 1.2, st: 1 }); if (p.gT <= 0) { p.erupt = 4.2; if (quipCool < 0 && Math.random() < 0.3) { E.say(p.x, p.y - p.gh - 20, U.pick(['the spring is clearing its throat', 'iron tea, freshly boiled', 'do NOT drink the angry pond']), 2.2); quipCool = 8; } } } }
    for (let i = spray.length - 1; i >= 0; i--) { const q = spray[i]; q.t += dt; q.x += q.vx * dt; if (q.st) { q.z += q.vz * dt; q.vx += 6 * dt; } else { q.vz -= 520 * dt; q.z += q.vz * dt; } if (q.t > q.life || (!q.st && q.z < 0)) spray.splice(i, 1); } if (spray.length > 500) spray.splice(0, spray.length - 500);
    // mirage
    mirT -= dt; if (!mirage && mirT < 0) { for (let i = 0; i < 20; i++) { const x = U.rand(100, W - 100), y = U.rand(100, H - 100); if (!U.onIcon(E.icons, x, y, 140) && !oases.some((o) => U.inOval(o, x, y, 1.6)) && !inPool(x, y, 160)) { mirage = { x, y, a: 0, fade: false }; break; } } mirT = U.rand(40, 80); }
    if (mirage) { if (m.power > 0.3 && U.dist(m.x, m.y, mirage.x, mirage.y) < 180 && !mirage.fade) { mirage.fade = true; if (quipCool < 0) { E.say(mirage.x, mirage.y - 30, U.pick(['it was a mirage all along', 'the lake was emotionally unavailable']), 2.4); quipCool = 6; } } mirage.a = mirage.fade ? mirage.a - dt * 1.2 : Math.min(1, mirage.a + dt * 0.25); if (mirage.fade && mirage.a <= 0) mirage = null; else if (!mirage.fade && mirT < -30) mirage.fade = true; }
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse, sway = storm > 0 ? 0.12 : 0.035;
    g.drawImage(bg, 0, 0, W, H);
    // mirage shimmer
    if (mirage) { g.save(); g.globalAlpha = mirage.a * 0.45; for (let i = 0; i < 7; i++) { const y = mirage.y - 18 + i * 6, off = Math.sin(t * 3 + i) * 8; g.fillStyle = i % 2 ? 'rgba(240,150,130,.9)' : 'rgba(250,190,170,.8)'; U.ellipse(g, mirage.x + off, y, 70 - Math.abs(i - 3) * 12, 3); g.fill(); } g.globalAlpha = mirage.a * 0.3; { const P0 = PALMS[0]; g.drawImage(P0, mirage.x + 40 - P0.ax * 0.7 + Math.sin(t * 2) * 4, mirage.y + 6 - P0.ay * 0.7, P0.width * 0.7, P0.height * 0.7); } g.restore(); }
    // footprints
    // footprints: one tiny pre-drawn dot per print (a single path holding hundreds of circles stalled the GPU)
    for (const p of trail) { g.globalAlpha = 1 - p.t / 30; g.drawImage(PRINT, p.x - 2.5, p.y - 2.5, 5, 5); } g.globalAlpha = 1;
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    drawRideGround(g);
    // geyser vents (crusted mound, dark throat that steams when ready) and their jets
    for (const p of pools) { if (!p.gh) continue; const v = p.y + 6; g.fillStyle = 'rgba(120,40,30,.5)'; U.ellipse(g, p.x + 2, v + 2, 15, 6); g.fill(); g.fillStyle = '#d8c4b4'; U.ellipse(g, p.x, v, 13, 5.2); g.fill(); g.fillStyle = '#efe4da'; U.ellipse(g, p.x - 2, v - 1.2, 9, 3.2); g.fill(); g.fillStyle = '#b07a60'; U.ellipse(g, p.x, v - 0.6, 6, 2.4); g.fill(); g.fillStyle = '#3a1210'; U.ellipse(g, p.x, v - 0.4, 3.6, 1.4); g.fill(); }
    for (const p of pools) { if (!(p.erupt > 0)) continue; const e = Math.min(1, p.erupt / 1.2, (4.2 - p.erupt) * 3), h = p.gh * e * (0.92 + 0.08 * Math.sin(t * 9 + p.x)), v = p.y + 5, w = 5 + e * 4; for (let k = 0; k < 2; k++) { const rr = ((t * 0.9 + k * 0.5) % 1); g.strokeStyle = `rgba(255,220,205,${0.5 * (1 - rr) * e})`; g.lineWidth = 1.5; U.ellipse(g, p.x, v, 10 + rr * p.rx * 0.5, (10 + rr * p.rx * 0.5) * 0.4); g.stroke(); } const G = g.createLinearGradient(p.x - w, 0, p.x + w, 0); G.addColorStop(0, 'rgba(236,150,120,.9)'); G.addColorStop(0.5, 'rgba(196,72,52,.92)'); G.addColorStop(1, 'rgba(120,30,26,.9)'); g.fillStyle = G; g.beginPath(); g.moveTo(p.x - w, v); for (let i = 1; i <= 8; i++) { const y = v - h * i / 8, ww = w * (1 - i / 8 * 0.55) + Math.sin(t * 14 + i * 1.7) * 1.2; g.lineTo(p.x - ww, y); } for (let i = 8; i >= 1; i--) { const y = v - h * i / 8, ww = w * (1 - i / 8 * 0.55) + Math.sin(t * 13 + i * 2.3) * 1.2; g.lineTo(p.x + ww, y); } g.lineTo(p.x + w, v); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,236,226,.6)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(p.x - w * 0.5, v - 2); g.lineTo(p.x - w * 0.3, v - h * 0.9); g.stroke(); g.fillStyle = 'rgba(250,236,228,.75)'; for (let k = 0; k < 5; k++) { const a = t * 3 + k * 1.3; U.circle(g, p.x + Math.cos(a) * w * 1.1, v - h + Math.sin(a * 1.3) * 3, w * 0.55 + (k % 2) * 2); g.fill(); } g.fillStyle = 'rgba(255,240,232,.55)'; U.ellipse(g, p.x, v, w * 1.8, w * 0.6); g.fill(); }
    for (const q of spray) { if (q.st) { const a = 0.5 * (1 - q.t / q.life); g.fillStyle = `rgba(250,240,236,${a})`; U.circle(g, q.x, q.y + 6 - q.z, 6 + q.t * 10); g.fill(); } else if (q.sand) { g.fillStyle = q.vz > 0 ? '#f2ebe0' : '#cbbfb4'; U.ellipse(g, q.x, q.y - q.z, 3.4, 2.8); g.fill(); } else { g.fillStyle = q.vz > 0 ? 'rgba(214,110,86,.85)' : 'rgba(176,64,48,.8)'; U.ellipse(g, q.x, q.y + 6 - q.z, 2.8, 3.6); g.fill(); } }
    // pool glints
    g.fillStyle = 'rgba(255,255,255,.7)'; for (const p of pools) for (let i = 0; i < 4; i++) { const a = t * 0.3 + i * 1.7, b = 0.5 + 0.5 * Math.sin(t * 3 + i * 2); if (b < 0.6) continue; const q = poolK(p, a); U.ellipse(g, p.x + Math.cos(a) * p.rx * 0.5 * q, p.y + Math.sin(a) * p.ry * 0.45 * q, 4 * b, 1.2); g.fill(); }
    for (const f of fires) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, f.x, f.y, 22, 'rgba(255,140,40,A)', 0.5 + Math.sin(t * 12 + f.x) * 0.15); g.restore(); g.fillStyle = '#ffcf3a'; U.circle(g, f.x, f.y, 3 + Math.sin(t * 15) * 0.8); g.fill(); }
    for (const s of smoke) { g.fillStyle = `rgba(110,100,95,${0.3 * (1 - s.t / 3)})`; U.circle(g, s.x, s.y, s.s + s.t * 5); g.fill(); }
    // things that stand are drawn back to front, so a beast passing behind a palm goes behind it
    const items = [];
    for (const c of camelsRest) items.push([c.y, 0, c]);
    if (ride) for (const c of ride.m) items.push([c.y, 9, c]);
    for (const p of palms) items.push([p.y, 1, p]);
    for (const T of troupes) for (const c of T.m) items.push([c.y, 2, c]);
    for (const j of jerbs) items.push([j.y, 3, j]); if (fox) items.push([fox.y, 4, fox]); for (const w of waders) items.push([w.y, 5, w]);
    if (lizard) items.push([lizard.y, 7, lizard]); for (const w of weeds) items.push([w.y, 8, w]);
    // a painted-in prop with a creature behind it (drawn over it) goes into the sort too, so it hides that creature
    { const mv = movers(); for (const p of props) { const b = p.box; for (const q of mv) if (q[1].y < p.base && q[4] > b[0] && q[2] < b[2] && q[5] > b[1] && q[3] < b[3]) { items.push([p.base, 6, p]); break; } } }
    items.sort((a, b) => a[0] - b[0]);
    for (const [, kind, o] of items) {
      if (kind === 0) { g.save(); g.translate(o.x, o.y); g.scale(o.f, 1 + Math.sin(t * 1.3 + o.ph) * 0.012); const sp = restSprite(o); g.drawImage(sp, -sp.ax, -sp.ay); g.restore(); }
      else if (kind === 1) { const k = U.clamp(o.o.grow, 0, 1); if (k < 0.1) continue; g.save(); g.translate(o.x, o.y); g.rotate(Math.sin(t * 0.9 + o.ph) * sway * 0.35); const s = o.sc * k; g.scale(s, s); g.drawImage(o.s, -o.s.ax, -o.s.ay); g.restore(); }
      else if (kind === 3) { const j = o, P = jerbPose(j), z = P.z, spr = P.spr;
        g.fillStyle = 'rgba(96,78,92,.24)'; U.ellipse(g, j.x + 3 * ZC, j.y + 1, 9 * ZC * (1 - z / (40 * ZC)), 2.4 * ZC); g.fill(); g.save(); g.translate(j.x, j.y - z); g.scale(j.f, 1); g.drawImage(spr, -spr.ax, -spr.ay); g.restore(); }
      else if (kind === 4) { const F = o, FA = DA.fauna.fennec[F.pal], spr = F.sit ? FA.sit : FA.walk[fmod(Math.floor(F.ph / TAU * NF8), NF8)]; g.save(); g.translate(F.x, F.y); g.scale(F.f, 1); g.drawImage(spr, -spr.ax, -spr.ay); g.restore(); }
      else if (kind === 5) { const w = o, FA = DA.fauna.wader[w.pal], spr = w.st === 'walk' ? FA.walk[fmod(Math.floor(w.ph / TAU * NW4), NW4)] : w.st === 'peck' ? FA.peck : FA.stand; g.save(); g.translate(w.x, w.y); g.scale(w.f, 1); g.drawImage(spr, -spr.ax, -spr.ay); g.restore(); }
      else if (kind === 9) drawRider(g, o);
      else if (kind === 6) g.drawImage(o.c, o.x, o.y); // painted-in prop, again: it stands in front of a creature
      else if (kind === 7) { const L = o, wig = L.run ? Math.sin(t * 30) * 0.4 : 0; g.save(); g.translate(L.x, L.y); g.scale(ZC, 0.72 * ZC); g.rotate(L.a); g.fillStyle = 'rgba(96,78,92,.3)'; U.ellipse(g, 3, 4, 12, 4); g.fill(); g.strokeStyle = '#6a8a3a'; g.lineWidth = 2.2; g.lineCap = 'round'; for (const [x, s] of [[4, 1], [-4, -1]]) { g.beginPath(); g.moveTo(x, -2); g.lineTo(x + 3 * s * wig + 2, -7); g.moveTo(x, 2); g.lineTo(x - 3 * s * wig + 2, 7); g.stroke(); } g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-14, 6 * wig, -22, 2 * wig); g.lineWidth = 2; g.stroke(); g.fillStyle = '#7aa046'; U.ellipse(g, 0, 0, 9, 3.6); g.fill(); U.ellipse(g, 9, 0, 4, 3); g.fill(); g.fillStyle = '#111'; U.circle(g, 10, -1.8, 0.9); g.fill(); U.circle(g, 10, 1.8, 0.9); g.fill(); g.restore(); }
      else if (kind === 8) { const w = o; g.fillStyle = 'rgba(96,78,92,.25)'; U.ellipse(g, w.x + 4 + w.h * 0.3, w.y + 6 + w.h * 0.4, w.r, w.r * 0.7); g.fill(); g.save(); g.translate(w.x, w.y - w.h * 0.6); g.rotate(w.rot); g.strokeStyle = '#9a7a44'; g.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const a = i * 0.7; g.beginPath(); g.ellipse(0, 0, w.r, w.r * 0.45, a, 0, TAU); g.stroke(); } g.strokeStyle = '#6e5228'; U.circle(g, 0, 0, w.r * 0.9); g.stroke(); g.restore(); }
      else { const c = o; // facing is set by gait() from the way it actually moved
        const fr = c.fr[fmod(Math.floor(c.ph / TAU * NF8), NF8)]; g.save(); g.translate(c.x, c.y); g.scale(c.f, 1); g.drawImage(fr, -fr.ax, -fr.ay); g.restore(); }
    }
    // lead ropes from a handler's hand to the beast behind, sagging between them
    g.strokeStyle = 'rgba(58,40,28,.8)'; g.lineWidth = 1; for (const T of troupes) for (let i = 0; i + 1 < T.m.length; i++) { const c = T.m[i], b = T.m[i + 1]; if (!c.leash || b.kind !== 'b') continue; const hx = c.x + c.f * 6 * ZC, hy = c.y - 18 * ZC, bx = b.x + b.f * b.head[0], by = b.y + b.head[1], mx = (hx + bx) / 2, my = Math.max(hy, by) + 10; if (U.dist(hx, hy, bx, by) > 160 * ZC) continue; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(mx, my, bx, by); g.stroke(); }
    // dust (devils)
    for (const p of dust) { const x = (p.d ? p.d.x : p.x) + Math.cos(p.a) * p.r, y = (p.d ? p.d.y : p.y) + Math.sin(p.a) * p.r * 0.7 - p.t * 30; g.fillStyle = `rgba(214,200,196,${0.45 * (1 - p.t / p.life)})`; U.circle(g, x, y, 2.5 + p.t * 3); g.fill(); }
    // vultures (shadow on the sand + bird high above)
    // crested fliers (shadow on the sand + the flier high above): long glides, a few slow wingbeats now and then
    for (const v of vultures) { const x = v.cx + Math.cos(v.a) * v.R, y = v.cy + Math.sin(v.a) * v.R, a = v.a + Math.PI / 2 * Math.sign(v.sp), fl = Math.sin(t * 3 + v.R) * Math.max(0.12, Math.sin(t * 0.45 + v.R * 0.1));
      for (const sh of [1, 0]) { g.save(); g.translate(x + (sh ? 40 * v.sc : 0), y + (sh ? 54 * v.sc : 0)); g.scale(1, 0.72); g.rotate(a); g.scale(v.sc, v.sc); DesertArt.flyer(g, DesertArt.FLYER[v.pal], fl, sh ? 'rgba(96,78,92,.2)' : null); g.restore(); } }
    // cloud cursor: shade on the sand + the cloud itself
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power; const sx = m.x + SH[0] * 6, sy = m.y + SH[1] * 6; g.fillStyle = 'rgba(90,60,30,.22)'; for (const [dx, dy, r] of [[0, 0, 34], [-28, 8, 24], [28, 6, 26], [8, -16, 22]]) { U.circle(g, sx + dx, sy + dy, r); g.fill(); }
      for (const [dx, dy, r, c] of [[0, 4, 34, '#d9e2ec'], [-28, 10, 24, '#d9e2ec'], [28, 8, 26, '#d9e2ec'], [0, 0, 32, '#fff'], [-26, 6, 22, '#fff'], [26, 4, 24, '#fff'], [8, -16, 22, '#fff']]) { g.fillStyle = c; U.circle(g, m.x + dx + Math.sin(t + dx) * 1.5, m.y + dy, r); g.fill(); } g.restore(); }
    // sandstorm overlay
    if (storm > 0) { const a = Math.min(1, storm / 2, (18 - storm) / 2 + 0.2); g.fillStyle = `rgba(226,214,204,${0.3 * a})`; g.fillRect(0, 0, W, H); g.strokeStyle = `rgba(255,250,244,${0.5 * a})`; g.lineWidth = 1.5; g.beginPath(); for (const s of streaks) { g.moveTo(s.x, s.y); g.lineTo(s.x - s.l, s.y - s.l * 0.2); } g.stroke(); }
  }
  function click(x, y) { const gp = pools.find((p) => p.gh && !(p.erupt > 0) && U.dist(x, y, p.x, p.y) < Math.max(p.rx, p.ry)); if (gp) { gp.gT = 0.6; return; } devils.push({ x, y, a: Math.random() * TAU, t: 0, life: 7 }); E.say(x, y, U.pick(['sand in everything. EVERYTHING.', 'a tiny tornado with big dreams', 'the desert sneezed']), 1.8); }
  return { dbg: () => ({ camps, solids, props, movers, solidHit, navGet, dyn: () => dyn, jerbs, fox, waders, spray, pools, oases, troupes, weeds, lizard, devils, camelsRest, palms, ride, lanes, rideBlocked, RIDE, inPool, poolHit, summon(k) { if (k === 'skiffs' || k === 'colossus') { ride = null; rideT = 0; rideWait = 0; rideForce = true; rideN = k === 'colossus' ? 1 : 0; } if (k === 'geyser') geyserNow = true; if (k === 'storm') stormT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

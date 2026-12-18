'use strict';
// FROG POND - a clear spring seen from above. Every icon group sits on a mossy boulder; lily pads and small stepping
// stones float between them, and through the water you see the pebbled bed, koi, minnows, a turtle and crayfish.
// Frogs hop between stones and pads and snack on flies, the koi follow your cursor like a lure, a mallard leads
// ducklings around. A slow day -> sunset -> moonlit night -> dawn cycle brings the moon, fireflies and glowing mushrooms.
// Cursor = a dragonfly darting over the water (the koi gather under it, frogs in reach turn to watch it). Click = the
// nearest frog snaps its tongue at it: mostly it dodges, now and then it gets eaten (a new one arrives a moment later).
// Big event: the grey heron. It glides in, every frog dives for cover, and it wades in open water (well away from the
// stones and icons), stalking and spearing at fish, before it beats off again and the frogs pop back up.
// All art lives in ../pond-art.js and is painted once into sprites.
Modes.pond = function (E) {
  const TAU = U.TAU, A = PondArt, T = A.T;
  let bg = null, caus = null, sheen = null, shore = [], sway = [], liveSway = [], banks = [], spr = null, sizeKey = '';
  const fly = { x: -99, y: -99, a: 0, dx: 0, dy: 0, vx: 0, vy: 0, gone: 0, dip: 0, on: false, snap: null };
  let koi = [], frogs = [], flies = [], ducks = [], ripples = [], petals = [], schools = [], tads = [], crays = [], turtle = null, weeds = [], motes = [], stars = [];
  let solid = []; // boulders and banks the swimmers steer clear of
  let nav = null, navKey = '', navVer = -1, deepNav = null, waterVersion = -1, swimmers = [], lure = null, dealt = null, ringT = 0, trail = [], spots = [], obst = [], rocks = [], dry = [], pads = [], glows = [], halos = [], moon = null, terrain = null, stoneCache = new Map(), padCache = new Map();
  let rainT = 2, quipCool = 5, rippleT = 0, dfly = null, dflyT = 12, heron = null, heronT = 40, bfly = null, bflyT = 25;

  // ------------------------------------------------------------ the day cycle (seconds; the clock survives resizes)
  const T_DAY = 210, T_DUSK = 45, T_NIGHT = 140, T_DAWN = 45, T_ALL = T_DAY + T_DUSK + T_NIGHT + T_DAWN;
  let cyc = 0;
  function phase() { // n = how far into night (0..1), d = sunset / sunrise warmth
    let c = cyc % T_ALL; if (c < T_DAY) return { n: 0, d: 0, dawn: false }; c -= T_DAY;
    if (c < T_DUSK) { const u = c / T_DUSK; return { n: U.smooth(u), d: Math.sin(u * Math.PI), dawn: false }; } c -= T_DUSK;
    if (c < T_NIGHT) return { n: 1, d: 0, dawn: false }; const u = (c - T_NIGHT) / T_DAWN; return { n: 1 - U.smooth(u), d: Math.sin(u * Math.PI), dawn: true };
  }

  // ------------------------------------------------------------ sprites
  const free = (s) => { if (s && s.c) s.c.width = s.c.height = 0; };
  // a sprite painted around its own origin
  const make = (x, y, w, h, fn) => A.bake(x, y, w, h, fn);
  const tinted = (s, a) => { const c = s.c.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(${T.tint},${a})`; c.fillRect(0, 0, s.c.width, s.c.height); c.restore(); return s; };
  function put(g, s, x, y, rot = 0, sx = 1, sy = sx) {
    if (!rot && sx === 1 && sy === 1) { g.drawImage(s.c, x + s.x, y + s.y, s.w, s.h); return; }
    g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (sx !== 1 || sy !== 1) g.scale(sx, sy); g.drawImage(s.c, s.x, s.y, s.w, s.h); g.restore();
  }
  const dot = (stops) => U.cache(128, 128, (c) => { const l = c.createRadialGradient(64, 64, 0, 64, 64, 64); stops.forEach(([u, col]) => l.addColorStop(u, col)); c.fillStyle = l; c.fillRect(0, 0, 128, 128); });
  let SHADOW, GLOW, HALOS, FIRE, LAMP;

  const KOI = [['#f2f0e6', '#e8482c', 80], ['#ff8a1e', '#fff4dc', 68], ['#2c2c32', '#ff9a2a', 58], ['#ffc22e', '#f26a14', 64], ['#f2f0e6', '#222428', 60], ['#ff8a1e', '#e8482c', 48], ['#4c7a70', '#6a9a88', 42]];
  const NF = 10, NFM = 6, NT = 32; // swim frames per koi / minnow / turtle
  function makeSprites() {
    SHADOW = dot([[0, 'rgba(2,22,18,.55)'], [0.55, 'rgba(2,22,18,.34)'], [1, 'rgba(2,22,18,0)']]);
    GLOW = dot([[0, 'rgba(150,245,235,.75)'], [0.35, 'rgba(100,225,230,.28)'], [1, 'rgba(90,200,240,0)']]);
    HALOS = dot([[0, 'rgba(200,190,255,.5)'], [0.45, 'rgba(160,170,255,.16)'], [1, 'rgba(150,160,255,0)']]);
    FIRE = dot([[0, 'rgba(235,255,150,.95)'], [0.18, 'rgba(210,250,110,.5)'], [1, 'rgba(170,240,90,0)']]);
    LAMP = dot([[0, 'rgba(255,200,110,.75)'], [0.35, 'rgba(255,160,70,.26)'], [1, 'rgba(255,140,50,0)']]);
    const s = {};
    s.koi = KOI.map(([c1, c2, L], i) => Array.from({ length: NF }, (_, f) => {
      const bend = Math.sin(f / NF * TAU) * 0.42, a = i === 6 ? 0.8 : 1;
      const paint = (shadow) => make(-L, -L * 0.52, L * 1.65, L * 1.04, () => { A.ctx().globalAlpha = a; A.koi(0, 0, L, c1, c2, bend, 31 + i * 7, shadow); });
      return { body: tinted(paint(false), i === 6 ? 0.45 : 0.24), shadow: paint(true) };
    }));
    const FS = 0.98;
    s.frog = [0, 1, 2, 3, 4].map((k) => ({
      sit: make(-48, -40, 96, 80, () => A.frog(0, 0, FS, k, 0)),
      croak: make(-48, -40, 96, 80, () => A.frog(0, 0, FS, k, 0, true)),
      jump: make(-74, -34, 118, 68, () => A.frog(0, 0, FS, k, 0, false, true))
    }));
    s.drake = make(-56, -30, 132, 60, () => A.duck(0, 0, 1.02, true));
    s.duckling = make(-30, -18, 66, 36, () => A.duck(0, 0, 0.78, false));
    s.turtle = Array.from({ length: NT }, (_, f) => tinted(make(-66, -50, 132, 100, () => A.turtle(0, 0, 0, 1, f / NT * TAU)), 0.2)); // enough frames that a slow paddle still reads as smooth
    s.turtleShadow = U.cache(96, 80, (c) => { c.fillStyle = 'rgba(2,24,28,.3)'; U.ellipse(c, 48, 40, 38, 29); c.fill(); });
    s.cray = tinted(make(-44, -28, 100, 56, () => A.crayfish(0, 0, 0)), 0.3);
    s.dfly = [['#2c8cc8', '#9edcf8'], ['#c05a34', '#f4ac7c']].map(([c, h]) => [[1, 1], [0.8, 0.5], [0.5, 0.85], [0.72, 1]].map(([fw, hw], i) => make(-48, -36, 68, 72, () => A.dragonfly(c, h, fw, hw, i > 0)))); // 0 = perched / wings open, 0-3 = flapping
    s.bfly = [['#d87c22', '#f0b040'], ['#5c8cc8', '#a8cce8'], ['#c8503c', '#f4d8a8']].map((c) => make(-3, -25, 32, 46, () => A.butterflyWing(c[0], c[1])));
    s.bbody = make(-6, -13, 12, 26, () => A.butterflyBody());
    const HS = 1.15;
    s.heron = make(-80 * HS, -30 * HS, 122 * HS, 60 * HS, () => { A.ctx().scale(HS, HS); A.heronBody(); });
    s.neck = make(-4, -24 * HS, 106 * HS, 44 * HS, () => { const c = A.ctx(); c.scale(HS, HS); c.translate(-26, 0); A.heronNeck(); });
    s.fly = Array.from({ length: 8 }, (_, f) => make(-110, -130, 260, 260, () => heronFlying(Math.sin(f / 8 * TAU))));
    s.minnow = [['#3e6862', '#a9c4b6', '#1c3a3a'], ['#a2b8a8', '#f0f6ec', '#5e786e']].map(([b, sd, dk]) => Array.from({ length: NFM }, (_, f) => { const bend = Math.sin(f / NFM * TAU) * 0.5; return { body: tinted(make(-21, -8, 35, 16, () => A.minnow(30, b, sd, dk, bend)), 0.1), shadow: make(-21, -8, 35, 16, () => { A.ctx().globalAlpha = 0.16; A.minnow(30, b, sd, dk, bend, true); }) }; }));
    s.tad = [0, 1, 2].map((k) => Array.from({ length: 8 }, (_, f) => tinted(make(-26, -9, 34, 18, () => A.tadpole(k, f / 8 * TAU)), 0.08)));
    s.petal = ['#f4dce2', '#fbf2ec', '#e8bcca', '#d8c060'].map((col) => make(-8, -6, 16, 12, () => { const c = A.ctx(); c.fillStyle = col; c.beginPath(); c.moveTo(-6, 0); c.quadraticCurveTo(0, -6, 6, 0); c.quadraticCurveTo(3, 3, -6, 0); c.fill(); A.line([[-5, 0], [3, -0.6]], 'rgba(150,90,100,.35)', 0.8); }));
    return s;
  }
  // heron in flight, head along +x; f = wing beat (-1..1)
  function heronFlying(f) {
    const sp = 104 * (0.76 + 0.24 * f), back = 14 * (1 - f);
    for (const sd of [-1, 1]) A.line([[-34, sd * 3], [-96, sd * 6]], '#8c7438', 2.4);
    for (const sd of [-1, 1]) {
      const root = 14, tipX = -14 - back, tipY = sd * sp;
      A.shape(() => { const c = A.ctx(); c.moveTo(root + 6, sd * 8); c.quadraticCurveTo(22 - back * 0.4, sd * sp * 0.68, tipX + 4, tipY); c.lineTo(tipX - 20, tipY * 0.9); c.quadraticCurveTo(-38 - back, sd * sp * 0.48, -24, sd * 8); }, A.lg(0, 0, 0, tipY, [[0, '#9aa6b6'], [0.55, '#6c788a'], [1, '#2c3442']]));
      for (let i = 0; i < 8; i++) { const u = 0.62 + i * 0.054; A.taper(6 - back * u - i * 1.5, sd * sp * u * 0.92, -14 - back, sd * sp * (u + 0.04), -34 - back + i * 2.6, sd * sp * (u + 0.07) - sd * i, 7, 0.4, i % 2 ? '#252d3a' : '#39424f'); }
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const u = 0.09 + i * 0.082, x = 13 - r * 10 - back * u * 0.7 - u * 6; A.taper(x + 4, sd * sp * u, x - 6, sd * sp * (u + 0.02), x - 14, sd * sp * (u + 0.035), 6.4 - r, 0.3, r === 0 ? '#c2ccd8' : r === 1 ? '#9aa8b8' : '#78869a'); }
      A.curve(root + 6, sd * 8, 22 - back * 0.4, sd * sp * 0.68, tipX + 4, tipY, 'rgba(232,240,248,.55)', 1.6);
    }
    for (let i = -2; i <= 2; i++) A.taper(-24, i * 3, -40, i * 3.4, -54, i * 3.6, 7, 0.4, i % 2 ? '#3c4654' : '#566272');
    A.oval(-2, 0, 32, 12, A.lg(0, -12, 0, 12, [[0, '#c0cad4'], [0.55, '#8c98a8'], [1, '#54607a']]));
    A.taper(20, 0, 34, 5, 42, 0, 15, 10, '#e4e6e4'); A.oval(46, 0, 10, 6.4, '#eceeea');
    for (const sd of [-1, 1]) A.curve(40, sd * 3.4, 46, sd * 5.2, 54, sd * 2.4, '#161a22', 1.9);
    A.taper(53, 0, 68, 0, 84, 0, 6, 0.4, '#c89438'); A.circ(51, -3.6, 1.4, '#e8c030'); A.circ(51, 3.6, 1.4, '#e8c030');
  }

  // ------------------------------------------------------------ the pond bed, caustics, light and shore
  const POOLS = [[0.635, 0.48, 0.27, 0.32], [0.333, 0.8, 0.17, 0.18], [0.86, 0.74, 0.135, 0.18]];
  const depthAt = (x, y) => U.clamp(Math.max(...POOLS.map(([px, py, rx, ry]) => 1.25 - Math.hypot((x - px * E.w) / (rx * E.w), (y - py * E.h) / (ry * E.h)))), 0, 1);
  function paintBed(W, H) {
    const q = U.rng(5), f = W * H / (1920 * 1032), g = A.ctx();
    g.fillStyle = T.sand[0]; g.fillRect(0, 0, W, H);
    for (const [px, py, rx, ry] of POOLS) A.rad(px * W, py * H, rx * W * 1.45, [[0, T.sand[2]], [0.45, T.sand[1]], [1, T.sand[1] + '00']], (ry * H) / (rx * W));
    for (let i = 0; i < 90 * f; i++) A.rad(q() * W, q() * H, 60 + q() * 150, [[0, q() > 0.5 ? 'rgba(255,240,190,.14)' : 'rgba(30,70,50,.18)'], [1, 'rgba(0,0,0,0)']], 0.6);
    for (let i = 0; i < 70 * f; i++) { const x = q() * W, y = q() * H, l = 18 + q() * 46; A.curve(x, y, x + l / 2, y - 6 - q() * 5, x + l, y, 'rgba(255,245,200,.13)', 2); A.curve(x, y + 4, x + l / 2, y - 2, x + l, y + 4, 'rgba(20,50,40,.1)', 2); }
    for (let c = 0; c < 7 * f; c++) { const cx = q() * W, cy = q() * H, spread = 40 + q() * 90, n = 12 + q() * 34; g.globalAlpha = 1 - depthAt(cx, cy) * 0.4; for (let i = 0; i < n; i++) { const a = q() * TAU, k = Math.sqrt(q()); A.pebble(cx + Math.cos(a) * spread * k, cy + Math.sin(a) * spread * k * 0.55, 3 + q() * q() * 15, A.pick(q, T.pebble), (q() * 1e4) | 0); } }
    g.globalAlpha = 1;
    for (const [x, y, r, s] of [[0.56, 0.3, 56, 3], [0.12, 0.78, 62, 7], [0.93, 0.5, 42, 12]]) A.sunkRock(x * W, y * H, r, s);
    A.sunkLog(0.62 * W, 0.705 * H, 330, -0.24);
    g.save(); g.translate(0.79 * W, 0.67 * H); g.scale(0.72, 0.72); A.sunkLantern(0, 0); g.restore();
    for (let i = 0; i < 7 * f; i++) { const x = q() * W, y = H * (0.2 + q() * 0.78); if (i % 2) A.snail(x, y, 0.8 + q() * 0.5, q() * TAU); else { A.oval(x, y, 9, 5, '#4b3f4e', q() * 3); A.oval(x - 1, y - 1, 6, 2.5, 'rgba(220,210,240,.45)', 0.4); } }
    // the water itself: a thin tint everywhere, deeper colour over the pools, shade towards the edges
    g.fillStyle = `rgba(${T.tint},.3)`; g.fillRect(0, 0, W, H);
    for (const [px, py, rx, ry] of POOLS) A.rad(px * W, py * H, rx * W * 1.2, [[0, `rgba(${T.tint},.47)`], [1, `rgba(${T.tint},0)`]], (ry * H) / (rx * W));
    A.rad(W / 2, H / 2, W * 0.66, [[0, 'rgba(6,30,20,0)'], [0.65, 'rgba(6,30,20,0)'], [1, 'rgba(6,30,20,.36)']], H / W * 1.25);
  }
  // caustic net: ridges of a warped cell pattern, computed at a third of the size and scaled up
  function makeCaustics(W, H) {
    const w = Math.ceil(W / 3), h = Math.ceil(H / 3), S = 30, c = document.createElement('canvas'); c.width = w; c.height = h;
    const k = c.getContext('2d'), im = k.createImageData(w, h), q = U.rng(99), cols = Math.ceil(w / S) + 5, rows = Math.ceil(h / S) + 5, P = new Float32Array(cols * rows * 2);
    for (let i = 0; i < P.length; i++) P[i] = q();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const wx = x + Math.sin(y / 17 + x / 43) * 11 + Math.sin(y / 7.3 - x / 29) * 4 + Math.sin(y / 61) * 14, wy = y + Math.sin(x / 21 - y / 37) * 11 + Math.sin(x / 8.1 + y / 31) * 4 + Math.sin(x / 67) * 14;
      const gx = Math.floor(wx / S), gy = Math.floor(wy / S); let f1 = 1e9, f2 = 1e9;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const n = (((gy + j + 2 + rows) % rows) * cols + ((gx + i + 2 + cols) % cols)) * 2, dx = (gx + i + P[n]) * S - wx, dy = (gy + j + P[n + 1]) * S - wy, d = dx * dx + dy * dy; if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d; }
      const v = 0.6 * Math.max(0, 1 - (Math.sqrt(f2) - Math.sqrt(f1)) / 5.5); if (v <= 0) continue;
      const o = (y * w + x) * 4, patch = U.clamp(0.5 + 0.75 * Math.sin(x / 59 + 1 + Math.sin(y / 33)) * Math.sin(y / 43 + 2 + Math.sin(x / 51)) - depthAt(x * 3, y * 3) * 0.55, 0, 1);
      im.data[o] = 230; im.data[o + 1] = 255; im.data[o + 2] = 200; im.data[o + 3] = v * v * patch * 255;
    }
    k.putImageData(im, 0, 0); return c;
  }
  // sun shafts and sky reflections, painted tiny so scaling them up blurs them
  function makeSheen(W, H) {
    const c = document.createElement('canvas'); c.width = Math.ceil(W / 6); c.height = Math.ceil(H / 6); const k = c.getContext('2d'); k.scale(c.width / W, c.height / H);
    for (const [x, w, a] of [[0.58, 90, 0.17], [0.71, 40, 0.13], [0.81, 130, 0.12], [0.33, 50, 0.1]]) { const gr = k.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(230,255,200,${a})`); gr.addColorStop(1, 'rgba(230,255,200,0)'); k.fillStyle = gr; k.beginPath(); k.moveTo(x * W, -20); k.lineTo(x * W + w, -20); k.lineTo(x * W - 0.45 * H + w * 1.8, H); k.lineTo(x * W - 0.48 * H, H); k.fill(); }
    for (const [x, y, w, a] of [[0.755, 0.125, 520, 0.2], [0.58, 0.85, 430, 0.12], [0.22, 0.29, 300, 0.1], [0.92, 0.4, 260, 0.14]]) { k.save(); k.translate(x * W, y * H); k.rotate(-0.34); for (let i = 0; i < 4; i++) { k.fillStyle = `rgba(${T.sky},${a * (1 - i * 0.18)})`; U.ellipse(k, (i % 2) * 60 - 30, i * 26 - 40, w / 2 * (1 - i * 0.16), 7 + i * 2); k.fill(); } k.restore(); }
    const q = U.rng(41); for (let i = 0; i < 130; i++) { const x = q() * W, y = q() * H, l = 12 + q() * 40; k.strokeStyle = `rgba(${T.sky},${0.14 + q() * 0.24})`; k.lineWidth = 3; k.beginPath(); k.moveTo(x, y); k.quadraticCurveTo(x + l / 2, y - 3, x + l, y); k.stroke(); }
    return c;
  }
  // the banks in three corners and a few reed clumps along the edges, as separate pieces
  function makeShore(W, H) {
    const out = [];
    let OX = 0, OY = 0;
    const live = (x, y, bx, by, w, h, amp, fn) => { const s = A.bake(bx + OX, by + OY, w, h, () => { A.ctx().translate(OX, OY); fn(); }); sway.push({ s, x: x + OX, y: y + OY, amp, ph: (x * 0.013) % TAU, sp: 0.9 + ((x * 7.3) % 1) * 0.5 }); };
    const tuft = (x, y, s, seed) => { A.tuft(x, y, s, seed, 'base'); for (const L of [0, 1]) live(x, y, x - 120 * s - 30, y - 214 * s - 50, 240 * s + 60, 214 * s + 80, L ? 0.035 : 0.05, () => A.tuft(x, y, s, seed, L)); };
    const fern = (x, y, s, q) => live(x, y, x - 58 * s - 10, y - 50 * s - 12, 116 * s + 20, 64 * s + 24, 0.045, () => A.fern(x, y, s, q));
    const piece = (x, y, w, h, dx, dy, fn) => { OX = dx; OY = dy; const s = A.bake(x + dx, y + dy, w, h, () => { A.ctx().translate(dx, dy); fn(); }); s.glow = s.glow.map(([gx, gy, r]) => [gx + dx, gy + dy, r]); out.push(s); };
    const extras = (list, q) => { for (const [x, y] of list) { A.mushrooms(x, y, q); A.blossoms(x + 34, y + 14, q); } };
    const leaves = (list, q) => { for (const [x, y] of list) for (let i = 0; i < 4; i++) A.bigLeaf(x + (q() - 0.5) * 100, y + (q() - 0.5) * 50, 26 + q() * 20, T.bank[1], T.bank[2]); };
    piece(1440, -60, 520, 440, W - 1920, 0, () => { const q = U.rng(61); A.bank([[1540, -30], [1960, -30], [1960, 300], [1872, 268], [1838, 192], [1740, 150], [1700, 84], [1590, 62]], 3, 150);
      for (const [x, y, s] of [[1800, 110, 1.1], [1890, 215, 0.9]]) { for (let i = 0; i < 7; i++) fern(x - 120 + q() * 170, y - 40 + q() * 60, 1.3 + q() * 0.7, q); tuft(x, y, s, x); }
      leaves([[1650, 48], [1900, 70]], q); extras([[1720, 105]], q); });
    piece(-60, 700, 520, 420, 0, H - 1032, () => { const q = U.rng(62); A.bank([[-30, 868], [96, 880], [176, 930], [292, 952], [352, 1010], [372, 1100], [-30, 1100]], 8, 110); leaves([[60, 960]], q); tuft(80, 945, 1.05, 77); tuft(250, 1008, 0.8, 90); extras([[120, 905], [230, 975]], q); });
    piece(1560, 660, 410, 460, W - 1920, H - 1032, () => { const q = U.rng(63); A.bank([[1640, 1100], [1668, 980], [1752, 940], [1792, 868], [1880, 846], [1960, 790], [1960, 1100]], 12, 120); leaves([[1860, 960]], q); tuft(1840, 930, 1.15, 33); tuft(1725, 1018, 0.75, 52); extras([[1780, 925], [1720, 975]], q); });
    for (const [x, y, s, seed, dx, dy] of [[22, 420, 0.65, 19, 0, H * 0.41 - 420], [1895, 560, 0.75, 87, W - 1920, H * 0.54 - 560], [1290, 1040, 0.7, 43, W * 0.67 - 1290, H - 1032], [690, 1042, 0.6, 24, W * 0.36 - 690, H - 1032]]) piece(x - 110, y - 200, 220, 240, dx, dy, () => tuft(x, y, s, seed));
    return out;
  }

  function init() {
    sizeKey = E.w + 'x' + E.h;
    if (!spr) spr = makeSprites();
    const W = E.w, H = E.h, r = U.rng(4);
    free(bg); for (const s of shore) free(s); for (const w of sway) free(w.s); sway = []; liveSway = []; for (const w of weeds) free(w.s); if (caus) caus.width = caus.height = 0; if (sheen) sheen.width = sheen.height = 0;
    bg = A.bake(0, 0, W, H, () => paintBed(W, H));
    caus = makeCaustics(W, H); sheen = makeSheen(W, H); shore = makeShore(W, H);
    banks = [{ x: W, y: 0, rx: 330, ry: 215, r: 330 }, { x: 0, y: H, rx: 350, ry: 175, r: 350 }, { x: W, y: H, rx: 270, ry: 220, r: 270 }];
    weeds = [[0.32, 0.32, 16, 70], [0.525, 0.8, 18, 80], [0.89, 0.62, 18, 90], [0.81, 0.92, 16, 80], [0.655, 0.54, 10, 55]].map(([x, y, n, l], i) => ({ x: x * W, y: y * H, ph: i * 1.7, s: tinted(make(-l, -l * 1.65, l * 2.1, l * 1.95, () => A.weed(0, 0, n, l, 600 + i * 37)), 0.3) }));
    koi = KOI.map((c, i) => ({ k: i, len: c[2], r: c[2] * 0.13, pri: i + 1, x: r() * W, y: r() * H, a: r() * TAU, v: 0, ph: r() * TAU, sp: 28 + r() * 14, gx: null, clock: i * 0.5, mx: 0, my: 0, repath: 0, fled: 0 }));
    frogs = [0, 1, 2, 3, 4].map((k) => ({ k, x: -99, y: -99, a: r() * TAU, state: 'sit', t: r() * 3, wait: 2 + r() * 4, fx: 0, fy: 0, tx: 0, ty: 0, jumpH: 0, tongue: 0, tgt: null, ph: r() * TAU, spot: null, init: false }));
    flies = Array.from({ length: 9 }, () => ({ x: r() * W, y: r() * H, a: r() * TAU, ph: r() * TAU }));
    ducks = [{ x: -999, y: -999, a: 0, path: null, lead: true }]; for (let i = 0; i < 3; i++) ducks.push({ x: -999, y: -999, a: 0, lead: false }); duckSt = 'away'; duckT = 3 + Math.random() * 5; duckExit = null;
    petals = Array.from({ length: 16 }, () => ({ x: r() * W, y: r() * H, a: r() * TAU, k: (r() * 4) | 0, v: 3 + r() * 4 }));
    schools = [[0.36, 0.37, 18, 0], [0.8, 0.62, 14, 1], [0.19, 0.87, 10, 0]].map(([fx, fy, n, k]) => {
      const x = fx * W, y = fy * H, a = r() * TAU, fish = [];
      for (let i = 0; i < 600 && fish.length < n; i++) { const ox = (r() - 0.5) * 170, oy = (r() - 0.5) * 110; if (fish.some((f) => Math.hypot(f.ox - ox, f.oy - oy) < 24)) continue; fish.push({ ox, oy, x: x + ox, y: y + oy, vx: 0, vy: 0, mx: 0, my: 0, a, ph: r() * TAU, sw: r() * TAU, s: 0.72 + r() * 0.36 }); }
      return { x, y, a, k, scare: 0, clock: 0, gx: null, fish };
    });
    tads = [[0.32, 0.57, 12, 0], [0.57, 0.18, 8, 1]].map(([x, y, n, k]) => ({ x: x * W, y: y * H, list: Array.from({ length: n }, (_, i) => ({ k: k === 0 && i % 4 === 1 ? 2 : k, w: r() * TAU, dx: (i % 4 - 1.5) * 26 + (r() - 0.5) * 12, dy: (((i / 4) | 0) - 1) * 24 + (r() - 0.5) * 10, a: r() * TAU, ph: r() * TAU, ex: 0, ey: 0 })) }));
    crays = [[0.46, 0.74], [0.855, 0.35]].map(([x, y]) => ({ x: x * W, y: y * H, a: r() * TAU, t: r() * 5, walk: false }));
    turtle = { x: W * 0.8, y: H * 0.8, a: Math.PI, len: 82, r: 25, pri: 0, v: 0, ph: 0, gx: null, clock: 0, mx: 0, my: 0, repath: 0 };
    swimmers = [turtle, ...koi]; lure = null;
    motes = Array.from({ length: Math.round(W * H / 40000) }, (_, i) => { const home = i % 2 ? [[0.09, 0.85], [0.93, 0.12], [0.94, 0.86], [0.17, 0.45], [0.5, 0.45]][i % 5] : [r(), r()]; return { x: home[0] * W + (r() - 0.5) * 380, y: home[1] * H + (r() - 0.5) * 220, ph: r() * TAU, sp: 0.4 + r() * 0.8, s: 14 + r() * 16 }; });
    stars = Array.from({ length: Math.round(W * H / 16000) }, () => ({ x: r() * W, y: r() * H * 0.75, ph: r() * TAU, s: 0.6 + r() * 1.3 }));
    if (terrain && terrain.canvas) terrain.canvas.width = terrain.canvas.height = 0;
    for (const s of stoneCache.values()) free(s); stoneCache = new Map();
    terrain = U.terrain(E, build); heron = null; navKey = ''; navVer = -1; waterVersion = -1; trail = [];
  }
  const ring = (x, y, m = 40, a = 0.5) => ripples.push({ x, y, r: 2, m, a });

  // ------------------------------------------------------------ terrain: shore, boulders under the icons, stepping stones
  function stone(rx, ry, seed, rel, h) {
    const key = [rx, ry, seed, rel.map((i) => i.cx + ',' + i.cy).join(';')].join('|');
    let s = stoneCache.get(key);
    if (!s || !s.c.width) { s = make(-rx * 1.5 - 20, -ry * 1.4 - 55, rx * 3 + 90, ry * 2.8 + h * 4 + 110, () => A.mossStone({ cx: 0, cy: 0, rx, ry, seed }, { h, icons: rel })); stoneCache.set(key, s); }
    s.key = key; return s;
  }
  function lilyPad(r, seed, flower) {
    const key = r + '|' + seed + '|' + flower; let s = padCache.get(key);
    if (!s || !s.c.width) { s = make(-r * 1.3 - 8, -r * 1.35 - 12, r * 2.6 + 50, r * 2.5 + 62, () => A.pad(0, 0, r, seed, flower)); padCache.set(key, s); }
    return s;
  }
  const sideH = (rx) => Math.round(32 + Math.min(18, rx * 0.1));
  function build(g, icons) {
    const groups = U.ovalGroups(icons, 135, 22), W = E.w, H = E.h, used = new Set();
    spots = []; rocks = []; pads = []; glows = []; halos = [];
    const addGlow = (s, x, y, k = 1) => { for (const [gx, gy, r] of s.glow) glows.push([x + gx * k, y + gy * k, r]); for (const [gx, gy, r] of s.halo) halos.push([x + gx * k, y + gy * k, r]); };
    const inBank = (x, y, m = 0) => banks.some((b) => Math.hypot((x - b.x) / (b.rx + m), (y - b.y) / (b.ry + m)) < 1);
    const taken = []; // holder boulders and stepping stones, as ovals including their rock sides
    for (const o of groups) {
      const h = sideH(o.rx); taken.push({ x: o.cx, y: o.cy + h * 0.6, rx: o.rx * 1.1 + 8, ry: o.ry * 1.06 + h * 0.8, r: Math.max(o.rx, o.ry) * 1.1 + 8 });
    }
    for (const s of shore) { g.drawImage(s.c, s.x, s.y, s.w, s.h); addGlow(s, 0, 0); }
    liveSway = [];
    for (const w of sway) { const b = w.s, hit = taken.some((q) => b.x < q.x + q.rx && b.x + b.w > q.x - q.rx && b.y < q.y + q.ry && b.y + b.h > q.y - q.ry) || U.onIcon(E.icons, w.x, w.y - b.h * 0.4, b.w * 0.45);
      if (hit) g.drawImage(b.c, b.x, b.y, b.w, b.h); else liveSway.push(w); }
    const clear = (x, y, m) => !U.onIcon(E.icons, x, y, m) && !inBank(x, y, m) && !taken.some((q) => Math.hypot((x - q.x) / (q.rx + m), (y - q.y) / (q.ry + m)) < 1);
    // small stepping stones in open water
    const r = U.rng(77), small = [];
    for (let i = 0, n = Math.round(W * H / 330000); i < 200 && small.length < n; i++) { const rad = 28 + ((r() * 4) | 0) * 8, x = 80 + r() * (W - 160), y = 80 + r() * (H - 160), seed = 91 + (i % 7); if (!clear(x, y, rad + 40)) continue; small.push({ x, y, rad, seed }); taken.push({ x, y: y + 8, rx: rad * 1.2 + 8, ry: rad * 0.85 + 14, r: rad * 1.2 + 8 }); }
    rocks = taken.slice();
    // duckweed drifts
    for (let i = 0, n = Math.round(W * H / 62000); i < n; i++) { const x = r() * W, y = r() * H; if (!clear(x, y, 20)) continue; for (let k = 0; k < 14; k++) { const px = x + (r() - 0.5) * 58, py = y + (r() - 0.5) * 34, s = 1.1 + r() * 1.9; g.fillStyle = 'rgba(2,28,24,.18)'; U.ellipse(g, px + 4, py + 6, s, s * 0.7); g.fill(); g.fillStyle = ['rgba(126,168,60,.82)', 'rgba(156,188,72,.78)', 'rgba(94,140,52,.82)'][(r() * 3) | 0]; U.ellipse(g, px, py, s, s * 0.78, r() * 3); g.fill(); } }
    // free lily pads (some in flower): frogs use them as stepping stones too
    const flowers = ['white', null, null, 'pink', null, 'yellow', null, null, 'violet', null];
    for (let i = 0, n = Math.round(W * H / 105000); i < n * 6 && pads.length < n; i++) { const rad = [20, 26, 32, 40, 50][(r() * 5) | 0], x = 60 + r() * (W - 120), y = 60 + r() * (H - 120); if (!clear(x, y, rad + 16) || pads.some((p) => Math.hypot(p.x - x, p.y - y) < p.rad + rad + 14)) continue; const flower = flowers[pads.length % flowers.length], s = lilyPad(rad, 100 + (pads.length % 14) * 13, flower); pads.push({ x, y, rad, s, ph: r() * TAU }); addGlow(s, x, y); }
    for (const p of pads) { if (p.rad >= 26 && spots.length < 40) spots.push({ x: p.x, y: p.y, pad: p, ic: { grow: 1 } }); }
    for (const q of small) { const s = stone(q.rad, Math.round(q.rad * 0.66), q.seed, [], Math.round(11 + q.rad * 0.22)); used.add(s.key); g.drawImage(s.c, q.x + s.x, q.y + s.y, s.w, s.h); addGlow(s, q.x, q.y); spots.push({ x: q.x, y: q.y - 6, ic: { grow: 1 } }); }
    // the boulders that hold the icons, back to front
    for (const o of groups.slice().sort((a, b) => a.cy - b.cy)) {
      const k = U.outCubic(U.clamp(o.grow, 0, 1)); if (k < 0.05) continue;
      const rx = Math.ceil(o.rx / 6) * 6, ry = Math.ceil(o.ry / 6) * 6, rel = o.icons.map((i) => ({ cx: Math.round((i.cx - o.cx) / 6) * 6, cy: Math.round((i.cy - o.cy) / 6) * 6 }));
      const s = stone(rx, ry, o.seed % 100000, rel, sideH(rx)); used.add(s.key);
      g.drawImage(s.c, o.cx + s.x * k, o.cy + s.y * k, s.w * k, s.h * k); addGlow(s, o.cx, o.cy, k);
      const q = U.rng(o.seed + 3), mine = [];
      for (let i = 0; i < 60 && mine.length < 2 + Math.ceil(o.n / 3); i++) { const a = q() * TAU, d = 0.68 + q() * 0.22, x = o.cx + Math.cos(a) * o.rx * d, y = o.cy + Math.sin(a) * o.ry * d; if (x < 30 || y < 30 || x > W - 30 || y > H - 30 || U.onIcon(E.icons, x, y, 24) || mine.some((p) => Math.hypot(p.x - x, p.y - y) < 62)) continue; mine.push({ x, y, ic: o.icons[0] }); }
      spots.push(...mine);
    }
    for (const [k, s] of stoneCache) if (!used.has(k)) { free(s); stoneCache.delete(k); }
    obst = rocks.concat(pads.map((p) => ({ x: p.x, y: p.y, rx: p.rad + 8, ry: p.rad + 8, r: p.rad + 8 })), banks);
    // the moon lies in the open water nearest the upper right
    moon = null;
    for (const R of [78, 56]) { let best = 1e9; for (let y = R + 20; y < H * 0.75; y += 28) for (let x = R + 20; x < W - R - 20; x += 28) { const d = Math.hypot(x - W * 0.76, (y - H * 0.2) * 1.5); if (d >= best || U.onIcon(E.icons, x, y, R + 20) || U.onIcon(E.icons, x, y + R + 70, 30) || rocks.concat(banks).some((q) => Math.hypot((x - q.x) / (q.rx + R * 0.8), (y - q.y) / (q.ry + R * 0.8)) < 1)) continue; best = d; moon = { x, y, R }; } if (moon) break; }
  }

  // ------------------------------------------------------------ big event: the heron
  // open water where a circle of radius R touches no stone, pad or icon (small floating pads only need a little room)
  function waterPoint(R, nearX, nearY, maxD) {
    const wet = (x, y) => !(x < R || y < R || x > E.w - R || y > E.h - R || U.onIcon(E.icons, x, y, R) || obst.some((o) => { const m = o.rx === o.ry ? 24 : R * 0.7; return Math.hypot((x - o.x) / (o.rx + m), (y - o.y) / (o.ry + m)) < 1; }));
    const out = [];
    for (let y = R; y <= E.h - R; y += 30) for (let x = R; x <= E.w - R; x += 30) {
      if (nearX != null && (Math.abs(x - nearX) > maxD || Math.abs(y - nearY) > maxD || Math.hypot(x - nearX, y - nearY) < 60)) continue;
      if (!wet(x, y) || (nearX == null && ducks.some((d) => U.dist(d.x, d.y, x, y) < 230))) continue;
      if (nearX != null) { let ok = true; for (let s = 1; s < 8 && ok; s++) if (!wet(U.lerp(nearX, x, s / 8), U.lerp(nearY, y, s / 8))) ok = false; if (!ok) continue; }
      out.push([x, y]);
    }
    return out.length ? U.pick(out) : null;
  }
  const HERON_R = 130;
  function leave(h) { h.state = 'out'; h.t = 0; h.sx = h.x; h.sy = h.y; const a = Math.random() * TAU; h.tx = h.x + Math.cos(a) * 1900; h.ty = h.y + Math.sin(a) * 1900; h.a = a; }
  function updHeron(dt) {
    const W = E.w, m = E.mouse; heronT -= dt;
    if (!heron && heronT < 0 && !E.icons.every((i) => i.dying || i.grow > 0.95)) heronT = 3;
    if (!heron && heronT < 0) { heronT = 15; const wp = waterPoint(HERON_R);
      if (wp) { heronT = U.rand(120, 190); const side = Math.random() < 0.5, sx = side ? -200 : W + 200, sy = wp[1] - 320; heron = { x: sx, y: sy, sx, sy, tx: wp[0], ty: wp[1], state: 'in', t: 0, a: Math.atan2(wp[1] - sy, wp[0] - sx), strike: 0, look: 0, alt: 1, leg: 0, fish: 0, tries: 0, step: 0, stalks: 2 + ((Math.random() * 2) | 0) };
        for (const f of frogs) if (f.init && f.state !== 'hide') f.dive = true;
        if (quipCool < 0) { const f = frogs.find((q) => q.init); E.say(f ? f.x : W / 2, f ? f.y : 100, U.pick(['HERON! Everybody under the water, NOW!', 'Big shadow! Big beak! Big nope!', 'Abandon pad! I repeat, abandon pad!']), 2.6); quipCool = 6; } } }
    const h = heron; if (!h) return; h.t += dt; h.fish = Math.max(0, h.fish - dt);
    if (h.state === 'in') { const p = Math.min(1, h.t / 4), e = U.smooth(p); h.x = U.lerp(h.sx, h.tx, e); h.y = U.lerp(h.sy, h.ty, e); h.alt = 1 - e; if (p >= 1) { h.state = 'land'; h.t = 0; h.alt = 0; h.leg = 0; } }
    else if (h.state === 'land') { const p = Math.min(1, h.t / 0.9); h.leg = U.smooth(p);
      if (p >= 1) { h.state = 'stand'; h.t = 0; h.leg = 1; ring(h.x, h.y, 70, 0.5); ring(h.x, h.y, 44, 0.5); h.next = U.rand(2.5, 4); } }
    if ((h.state === 'stand' || h.state === 'wade') && U.onIcon(E.icons, h.x, h.y, HERON_R - 20)) leave(h);
    else if (h.state === 'stand') {
      h.look = Math.sin(h.t * 0.6) * 0.7; h.strike = Math.max(0, h.strike - dt * 2.5); h.next -= dt;
      if (h.next < 0) { h.next = U.rand(3, 5); h.tries++;
        if (h.tries % 2 === 0 && h.stalks > 0) { const wp = waterPoint(HERON_R, h.x, h.y, 160); if (wp) { h.state = 'wade'; h.wx = wp[0]; h.wy = wp[1]; h.stalks--; } }
        else { h.strike = 1; const sx = h.x + Math.cos(h.a + h.look) * 150, sy = h.y + Math.sin(h.a + h.look) * 150; ring(sx, sy, 44, 0.7); ring(sx, sy, 24, 0.7);
          if (Math.random() < 0.45) { h.fish = 1.6; if (quipCool < 0) { E.say(h.x, h.y - 60, U.pick(['Sushi. Fresh from the pond, no reservation needed.', 'Patience is just a slow lunch.', 'One gulp. Very elegant. Nobody saw the wobble.']), 2.4); quipCool = 6; } }
          else if (quipCool < 0 && Math.random() < 0.4) { E.say(h.x, h.y - 60, U.pick(['Missed. The water moved. Not my fault.', 'That fish has been practising.', 'Standing on one leg for THIS?']), 2.4); quipCool = 6; } } }
      if (h.t > 22 || h.tries > 7 || (m.power > 0.3 && U.dist(m.x, m.y, h.x, h.y) < 110)) { ring(h.x, h.y, 70, 0.6); leave(h); }
    } else if (h.state === 'wade') { // slow, careful steps through the shallows
      const d = U.dist(h.x, h.y, h.wx, h.wy), a = Math.atan2(h.wy - h.y, h.wx - h.x); h.a = U.turn(h.a, a, 2 * dt); h.step += dt * 3;
      const v = (Math.sin(h.step) > 0 ? 1 : 0.15) * 26; h.x += Math.cos(a) * v * dt; h.y += Math.sin(a) * v * dt; h.look *= 0.95;
      if (Math.random() < dt * 1.5) ring(h.x, h.y, 34, 0.35);
      if (d < 4) { h.state = 'stand'; h.next = U.rand(1.5, 3); }
    } else if (h.state === 'out') { const p = Math.min(1, h.t / 5); h.x = U.lerp(h.sx, h.tx, p * p); h.y = U.lerp(h.sy, h.ty, p * p); h.alt = Math.min(1, p * 2); if (p >= 1) heron = null; }
  }

  // ------------------------------------------------------------ swimming without collisions
  // Fish follow real routes through open water, steer to pass each other on a consistent side, give way by braking,
  // and never take a step that pushes into another body. They slow down for sharp turns, so nobody orbits a target.
  const wrap = U.wrapAng;
  const body = (f, x = f.x, y = f.y, a = f.a) => { const c = Math.cos(a) * f.len, n = Math.sin(a) * f.len; return [[x + c * 0.34, y + n * 0.34, f.r], [x, y, f.r * 1.1], [x - c * 0.34, y - n * 0.34, f.r * 0.7]]; };
  // free water between two bodies (negative = overlapping), and the direction that leads away
  function gap(a, others) {
    let best = 1e9, ax = 0, ay = 0;
    for (const o of others) { if (Math.abs(o.x - a[1][0]) > 240 || Math.abs(o.y - a[1][1]) > 240) continue; const b = body(o); for (const [x, y, r] of a) for (const [p, q, w] of b) { const d = Math.hypot(x - p, y - q), g = d - r - w; if (g < best) { best = g; ax = (x - p) / (d || 1); ay = (y - q) / (d || 1); } } }
    return { g: best, ax, ay };
  }
  // how hard the stones just ahead of a fish push it away: grows smoothly as the nose gets closer
  function shy(f) {
    let x = 0, y = 0, k = 0; const c = Math.cos(f.a), n = Math.sin(f.a), reach = 26 + f.len * 0.2;
    for (const u of [0.45, 1.05]) { const px = f.x + c * f.len * u, py = f.y + n * f.len * u;
      for (const o of solid) { const dx = px - o.x, dy = py - o.y, rx = o.rx + reach, ry = o.ry + reach; if (Math.abs(dx) > rx || Math.abs(dy) > ry) continue; const q = Math.hypot(dx / rx, dy / ry); if (q >= 1) continue;
        const gx = dx / (rx * rx), gy = dy / (ry * ry), l = Math.hypot(gx, gy) || 1, w = Math.min(1, (1 - q) * 3.5); x += gx / l * w; y += gy / l * w; k = Math.max(k, w); } }
    return { x, y, k };
  }
  // is any part of the fish, placed like this, over a stone?
  const onStone = (f, x, y, a) => { let n = 0; for (const u of [0.48, 0.2, -0.4]) { const px = x + Math.cos(a) * f.len * u, py = y + Math.sin(a) * f.len * u; for (const o of solid) n = Math.max(n, 1 - Math.hypot((px - o.x) / (o.rx + 3), (py - o.y) / (o.ry + 3))); } return n; };
  // nobody may chase their own tail: net turning over the last few seconds is capped
  function steady(f, na, dt) {
    f.wind = (f.wind || 0) * Math.max(0, 1 - dt / 8); const d = wrap(na - f.a);
    if (Math.abs(f.wind + d) > 2.8 && Math.abs(f.wind + d) > Math.abs(f.wind)) return f.a;
    f.wind += d; return na;
  }
  function newGoal(f, near = 260, far = 850) {
    let fall = null;
    for (let k = 0; k < 60; k++) {
      const [x, y] = deepNav.randomFree(), d = U.dist(x, y, f.x, f.y); fall = [x, y];
      if (d < near || d > far || (k < 45 && Math.abs(wrap(Math.atan2(y - f.y, x - f.x) - f.a)) > 1.7) || swimmers.some((o) => o !== f && o.gx != null && U.dist(o.gx, o.gy, x, y) < 190)) continue;
      fall = [x, y]; break;
    }
    [f.gx, f.gy] = fall; f.path = null;
  }
  function swim(f, cruise, turn, dt) {
    const others = swimmers.filter((o) => o !== f);
    if (!f.path || U.dist(f.px, f.py, f.gx, f.gy) > 36 || (f.repath -= dt) < 0) { f.px = f.gx; f.py = f.gy; f.repath = 3; f.path = deepNav.path(f.x, f.y, f.gx, f.gy); }
    while (f.path.length > 1 && (U.dist(f.x, f.y, f.path[0][0], f.path[0][1]) < 34 || (U.dist(f.x, f.y, f.path[0][0], f.path[0][1]) < 90 && deepNav.sight(f.x, f.y, f.path[1][0], f.path[1][1])))) f.path.shift();
    const wp = f.path[0] || [f.x, f.y], d = U.dist(f.x, f.y, wp[0], wp[1]), want = Math.atan2(wp[1] - f.y, wp[0] - f.x);
    let sx = Math.cos(want), sy = Math.sin(want), brake = 1, inWay = null;
    const hx = Math.cos(f.a), hy = Math.sin(f.a);
    for (const o of others) {
      const dx = o.x - f.x, dy = o.y - f.y, dist = Math.hypot(dx, dy) || 1, min = (f.len + o.len) * 0.34, reach = min + 110;
      if (dist > reach) { if (f.sides) delete f.sides[o.pri]; continue; }
      const ahead = (dx * hx + dy * hy) / dist; if (ahead < -0.1) continue;
      const side = (f.sides || (f.sides = {}))[o.pri] || (f.sides[o.pri] = hx * dy - hy * dx > -0.22 * dist ? -1 : 1), w = (1 - dist / reach) * (0.6 + ahead) * (o.pri < f.pri ? 2.8 : 1.4);
      sx += -hy * side * w; sy += hx * side * w;
      if (ahead > 0.45 && o.pri < f.pri) inWay = o;
      if (ahead > 0.45 && o.pri < f.pri) brake = Math.min(brake, U.clamp((dist - min) / (reach - min), 0.08, 1));
    }
    const stones = shy(f), now = gap(body(f), others); sx += stones.x * 2.2; sy += stones.y * 2.2;
    if (now.g < 16) { const w = (16 - Math.max(0, now.g)) / 16 * 1.6; sx += now.ax * w; sy += now.ay * w; } // side by side: drift apart, never swim glued together
    // the wanted heading is smoothed, and the fish eases into and out of every turn
    const ease = Math.min(1, dt * (3 + stones.k * 5)); f.hx = U.lerp(f.hx == null ? hx : f.hx, sx, ease); f.hy = U.lerp(f.hy == null ? hy : f.hy, sy, ease);
    const head = Math.atan2(f.hy, f.hx), err = wrap(head - f.a);
    f.w = U.lerp(f.w || 0, U.clamp(err * 1.8, -turn, turn), Math.min(1, dt * 4));
    const na = f.a + f.w * dt, deep = onStone(f, f.x, f.y, f.a);
    // nose to nose in a tight spot: the junior one backs away and goes elsewhere, instead of both shoving
    f.backCool = Math.max(0, (f.backCool || 0) - dt); f.spinCool = (f.spinCool || 0) - dt;
    if (!(f.back > 0) && !f.backCool && inWay && now.g < 8) { f.back = 1.6; f.backCool = 6; awayGoal(f, f.x - inWay.x, f.y - inWay.y); }
    if (f.back > 0) { // reverse slowly out of the way; where there is no room behind, slip sideways instead
      f.back -= dt; f.w = 0; f.hx = null; f.v = 0;
      const bx = f.x - hx * 18 * dt, by = f.y - hy * 18 * dt;
      if (okStep(f, bx, by) && onStone(f, bx, by, f.a) <= deep + 0.002 && gap(body(f, bx, by), others).g >= Math.min(now.g, 8)) { f.x = bx; f.y = by; f.jam = 0; return; }
      if (now.g < 8) { unjam(f, others, now, deep, dt); return; }
      f.back = 0;
    }
    if (gap(body(f, f.x, f.y, na), others).g >= Math.min(now.g, 3) && onStone(f, f.x, f.y, na) <= deep + 0.002) { const a = steady(f, na, dt); if (a !== na) { f.w = 0; if (!(f.spinCool > 0)) { newGoal(f, 150, 600); f.wind = 0; f.spinCool = 3; } } f.a = a; } else f.w *= 0.5; // wound up too far to face its goal: choose one it can swim to
    const speed = Math.min(cruise, 8 + d * (f.path && f.path.length > 1 ? 4 : 1.1)) * brake * Math.max(0.28, Math.cos(err)) * (1 - stones.k * 0.45);
    f.v += (speed - f.v) * Math.min(1, dt * 2.5);
    // the longest part of this step that keeps clear of every body, stone and the screen edge (so a fish eases to a stop, never freezes mid-stroke)
    let took = 0;
    for (const k of [1, 0.5, 0.2]) { const nx = f.x + Math.cos(f.a) * f.v * dt * k, ny = f.y + Math.sin(f.a) * f.v * dt * k; if (gap(body(f, nx, ny), others).g >= Math.min(now.g, 6) && okStep(f, nx, ny) && onStone(f, nx, ny, f.a) <= deep + 0.002) { f.x = nx; f.y = ny; took = k; break; } }
    if (took < 1) f.v *= took ? 0.85 : 0.6;
    // hemmed in (by a fish, a stone or the bank) for a moment: slip towards open water and head somewhere else
    if ((f.v * took < 3 && speed > 6) || (Math.abs(err) > 1.6 && f.v < 8 && (stones.k > 0.3 || now.g < 10))) f.jam = (f.jam || 0) + dt; else f.jam = Math.max(0, (f.jam || 0) - dt * 2);
    if (f.jam > 0.4) { const dir = unjam(f, others, now, deep, dt); if (f.jam > 1.2 && dir) { awayGoal(f, dir[0], dir[1]); f.jam = 0.4; } }
    if (deep > 0) { // any part over a stone (nose, middle or tail): ease off it, straight out of whatever it touches
      let px = 0, py = 0;
      for (const u of [0.48, 0.2, -0.4]) { const bx = f.x + hx * f.len * u, by = f.y + hy * f.len * u;
        for (const o of solid) { const rx = o.rx + 3, ry = o.ry + 3, dx = bx - o.x, dy = by - o.y, q = Math.hypot(dx / rx, dy / ry); if (q >= 1) continue; const gx = dx / (rx * rx), gy = dy / (ry * ry), l = Math.hypot(gx, gy) || 1; px += gx / l * (1 - q); py += gy / l * (1 - q); } }
      const l = Math.hypot(px, py); if (l > 0) { const ex = f.x + px / l * 30 * dt, ey = f.y + py / l * 30 * dt; if (onStone(f, ex, ey, f.a) < deep && gap(body(f, ex, ey), others).g >= Math.min(now.g, 0)) { f.x = ex; f.y = ey; } }
    }
    if (now.g < 0) { // actually overlapping: drift apart
      const k = (4 - Math.max(-20, now.g)) * 2.4 * dt, ex = f.x + now.ax * k, ey = f.y + now.ay * k; if (okStep(f, ex, ey) && onStone(f, ex, ey, f.a) <= deep + 0.002) { f.x = ex; f.y = ey; }
    }
    // not getting anywhere: pick somewhere else
    if ((f.clock += dt) > 4) { if (U.dist(f.x, f.y, f.mx, f.my) < 28 && U.dist(f.x, f.y, f.gx, f.gy) > 60) newGoal(f, 150, 600); f.mx = f.x; f.my = f.y; f.clock = 0; }
  }
  // room a swimmer's centre has: distance past the screen margin and past every stone's ring (negative = too close)
  function roomAt(x, y) {
    let c = Math.min(x - 24, y - 24, E.w - 24 - x, E.h - 24 - y);
    for (const o of solid) { const rx = o.rx + 14, ry = o.ry + 14, dx = x - o.x, dy = y - o.y; if (Math.abs(dx) > rx * 1.6 + 40 || Math.abs(dy) > ry * 1.6 + 40) continue; c = Math.min(c, (Math.hypot(dx / rx, dy / ry) - 1) * Math.min(rx, ry)); }
    return c;
  }
  // a step may go anywhere with room, and never deeper into a tight spot than the fish already is
  const okStep = (f, x, y) => { const r = roomAt(x, y); return r >= 0 || r >= roomAt(f.x, f.y) - 0.01; };
  // a short sideways / backward slip that opens the most water round the fish; returns the direction it went
  function unjam(f, others, now, deep, dt) {
    const here = Math.min(now.g, roomAt(f.x, f.y) + 6); let best = null, bs = here + 0.02;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, x = f.x + Math.cos(a) * 14 * dt, y = f.y + Math.sin(a) * 14 * dt;
      if (onStone(f, x, y, f.a) > deep + 0.002) continue;
      const s = Math.min(gap(body(f, x, y), others).g, roomAt(x, y) + 6); if (s > bs) { bs = s; best = [x, y, Math.cos(a), Math.sin(a)]; }
    }
    if (!best) return null;
    f.x = best[0]; f.y = best[1]; return [best[2], best[3]];
  }
  function awayGoal(f, ux, uy) { const l = Math.hypot(ux, uy) || 1; [f.gx, f.gy] = deepNav.nearestFree(U.clamp(f.x + ux / l * 320, 40, E.w - 40), U.clamp(f.y + uy / l * 320, 40, E.h - 40)); f.path = null; f.clock = 0; f.hx = null; }
  // the cursor (or a splash) is a lure: nearby koi take places in a ring round it and wait there, nose inwards
  function ringUp(x, y) {
    const near = koi.filter((k) => U.dist(k.x, k.y, x, y) < 470); if (!near.length) return near;
    near.sort((p, q) => Math.atan2(p.y - y, p.x - x) - Math.atan2(q.y - y, q.x - x));
    let c = 0, n = 0; near.forEach((k, i) => { const d = Math.atan2(k.y - y, k.x - x) - i * TAU / near.length; c += Math.cos(d); n += Math.sin(d); });
    const base = Math.atan2(n, c), R = 70 + near.length * 13;
    near.forEach((k, i) => { const a = base + i * TAU / near.length; [k.lx, k.ly] = deepNav.nearestFree(U.clamp(x + Math.cos(a) * R, 40, E.w - 40), U.clamp(y + Math.sin(a) * R, 40, E.h - 40)); });
    return near;
  }
  function buildWater() {
    waterVersion = terrain.version;
    solid = rocks.concat(banks);
    deepNav = U.navGrid(E.w, E.h, 24, (x, y) => x < 34 || y < 34 || x > E.w - 34 || y > E.h - 34 || solid.some((o) => Math.hypot((x - o.x) / (o.rx + 28), (y - o.y) / (o.ry + 28)) < 1));
    const placed = [];
    for (const f of swimmers) {
      for (let k = 0; k < 80 && (!deepNav.free(f.x, f.y) || onStone(f, f.x, f.y, f.a) > 0 || gap(body(f), placed).g < 12); k++) [f.x, f.y] = deepNav.randomFree();
      placed.push(f); f.gx = null; f.path = null;
    }
    for (const sc of schools) { if (!deepNav.free(sc.x, sc.y)) { [sc.x, sc.y] = deepNav.nearestFree(sc.x, sc.y); for (const f of sc.fish) { f.x = sc.x + f.ox; f.y = sc.y + f.oy; } } sc.gx = null; sc.path = null; }
  }
  // ------------------------------------------------------------ the cursor dragonfly
  function updFly(dt) {
    const m = E.mouse, F = fly; F.on = m.power > 0.05;
    F.gone = Math.max(0, F.gone - dt); F.dip = Math.max(0, F.dip - dt * 3);
    const sp = Math.hypot(m.vx, m.vy); if (sp > 40) F.a = U.turn(F.a, Math.atan2(m.vy, m.vx), 10 * dt); else F.a += Math.sin(E.time * 0.9) * 0.4 * dt;
    F.vx += (-F.dx * 90 - F.vx * 11) * dt; F.vy += (-F.dy * 90 - F.vy * 11) * dt; F.dx += F.vx * dt; F.dy += F.vy * dt; // the dodge springs back
    const hov = sp < 40 ? 1 : 0; F.x = m.x + F.dx + Math.sin(E.time * 3.1) * 2.5 * hov; F.y = m.y + F.dy + Math.sin(E.time * 4.3) * 1.8 * hov;
    const S = F.snap; if (S) { S.t += dt;
      if (!S.done && S.t > (S.caught ? 0.19 : 0.1)) { S.done = true;
        if (S.caught) { F.gone = 2.2; S.f.caughtFly = true; if (quipCool < 1) { E.say(S.f.x, S.f.y - 30, U.pick(['crunchy!', 'the big one! nobody believes me about the big one', 'tastes like blue']), 1.8); quipCool = 4; } }
        else { const a = F.a + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2; F.vx += Math.cos(a) * 900; F.vy += Math.sin(a) * 900; if (quipCool < 0 && Math.random() < 0.5) { E.say(S.f.x, S.f.y - 30, U.pick(['so close!', 'next time, bug', 'my tongue needs a gym']), 1.6); quipCool = 5; } } }
      if (S.t > 1) F.snap = null; }
  }
  function drawFly(g, t) {
    const F = fly, m = E.mouse; if (!F.on) return;
    const a = (F.gone > 0 ? Math.max(0, 1 - F.gone / 0.5) : 1) * m.power; if (a <= 0.01) return; // a new one zips in after one was eaten
    const lift = 1 - F.dip * 0.5, fr = spr.dfly[0][((t * 36) | 0) % 4];
    g.save(); g.globalAlpha = a; shadow(g, F.x + 18 * lift, F.y + 40 * lift, 28, 9, F.a, 0.7); put(g, fr, F.x, F.y, F.a, 1.15); g.restore();
  }
  function updKoi(dt) {
    const m = E.mouse, t = E.time;
    if (waterVersion !== terrain.version) buildWater();
    if (lure) { lure.t -= dt; if (lure.t <= 0) lure = null; }
    const bait = m.power > 0.3 ? m : lure;
    ringT -= dt;
    if (bait && ringT <= 0 && (!dealt || U.dist(dealt.x, dealt.y, bait.x, bait.y) > 60 || (dealt.t -= 0.5) < 0)) { ringT = 0.5; dealt = { x: bait.x, y: bait.y, t: 5 }; const near = ringUp(bait.x, bait.y); for (const k of koi) k.baited = near.includes(k); }
    if (!bait) { dealt = null; for (const k of koi) k.baited = false; }
    const scary = heron && heron.state !== 'in' && heron.alt < 0.3 ? heron : null;
    for (const k of koi) {
      let sp = k.sp, turn = 1.5;
      if (scary && U.dist(k.x, k.y, scary.x, scary.y) < 240) {
        if (!k.fled) { const a = Math.atan2(k.y - scary.y, k.x - scary.x); [k.gx, k.gy] = deepNav.nearestFree(U.clamp(k.x + Math.cos(a) * 330, 40, E.w - 40), U.clamp(k.y + Math.sin(a) * 330, 40, E.h - 40)); k.fled = 3; k.path = null; }
        sp = 85; turn = 2.6;
      } else if (k.baited && bait) { k.gx = k.lx; k.gy = k.ly; sp = 66; turn = 2.2; }
      else if (k.gx == null || U.dist(k.x, k.y, k.gx, k.gy) < 55) newGoal(k);
      if (k.fled) { k.fled = Math.max(0, k.fled - dt); if (k.fled) { sp = 85; turn = 2.6; } }
      if (k.baited && bait && !k.fled && U.dist(k.x, k.y, k.gx, k.gy) < 26) { // in place: hover, turning slowly to the bait
        k.v *= Math.max(0, 1 - dt * 3); const na = U.turn(k.a, Math.atan2(bait.y - k.y, bait.x - k.x), 0.8 * dt), others = swimmers.filter((o) => o !== k); if (gap(body(k, k.x, k.y, na), others).g >= Math.min(gap(body(k), others).g, 3) && onStone(k, k.x, k.y, na) <= onStone(k, k.x, k.y, k.a)) k.a = na; k.w = 0; k.hx = null; k.clock = 0; k.ph += dt * 2.2;
      } else { swim(k, sp, turn, dt); k.ph += dt * (2 + k.v * 0.08); }
      if (k.v > 58 && Math.random() < dt * 1.2) ring(k.x, k.y, 24, 0.22);
    }
    const tu = turtle; if (tu.gx == null || U.dist(tu.x, tu.y, tu.gx, tu.gy) < 55) newGoal(tu, 250, 700);
    const paddle = 0.55 + 0.45 * Math.max(0, Math.sin(t * 0.35)); swim(tu, 20 * paddle, 0.8, dt); tu.ph += dt * 4 * paddle;
  }
  // minnows: the school drifts along a route; every fish keeps its own place in it, its own heading and its distance
  function updMinnows(dt) {
    const m = E.mouse, t = E.time, scary = heron && heron.alt < 0.3 ? heron : null;
    const bodies = swimmers.map((o) => body(o));
    for (const s of schools) {
      if (m.power > 0.4 && U.dist(m.x, m.y, s.x, s.y) < 140) s.scare = 1.2; if (scary && U.dist(scary.x, scary.y, s.x, s.y) < 280) s.scare = 1.2;
      s.scare = Math.max(0, s.scare - dt);
      if (s.gx == null || U.dist(s.x, s.y, s.gx, s.gy) < 45 || (s.clock += dt) > 30) { s.clock = 0; for (let k = 0; k < 40; k++) { [s.gx, s.gy] = deepNav.randomFree(); if (U.dist(s.x, s.y, s.gx, s.gy) > 250 && !schools.some((o) => o !== s && o.gx != null && U.dist(o.gx, o.gy, s.gx, s.gy) < 280)) break; } s.path = deepNav.path(s.x, s.y, s.gx, s.gy); }
      if (!s.path) s.path = deepNav.path(s.x, s.y, s.gx, s.gy);
      while (s.path.length > 1 && U.dist(s.x, s.y, s.path[0][0], s.path[0][1]) < 30) s.path.shift();
      const wp = s.path[0] || [s.gx, s.gy], sp = 22 + s.scare * 30; s.a = U.turn(s.a, Math.atan2(wp[1] - s.y, wp[0] - s.x), 1.6 * dt);
      const vx = Math.cos(s.a) * sp, vy = Math.sin(s.a) * sp; s.x = U.clamp(s.x + vx * dt, 30, E.w - 30); s.y = U.clamp(s.y + vy * dt, 30, E.h - 30);
      const spread = 1 + s.scare * 0.5;
      for (const f of s.fish) {
        let px = s.x + f.ox * spread + Math.sin(t * 0.9 + f.ph) * 5, py = s.y + f.oy * spread + Math.cos(t * 1.1 + f.ph) * 4;
        for (const o of rocks) { const q = od(o, px, py); if (q < 1.12) { px = o.x + (px - o.x) * 1.12 / Math.max(q, 0.01); py = o.y + (py - o.y) * 1.12 / Math.max(q, 0.01); } }
        const wasX = f.x, wasY = f.y; let dx = (px - f.x) * 0.9 + vx, dy = (py - f.y) * 0.9 + vy, flee = 0;
        for (const o of s.fish) { if (o === f) continue; const ex = f.x - o.x, ey = f.y - o.y, d = Math.hypot(ex, ey); if (d < 20 && d > 0.01) { dx += ex / d * (20 - d) * 4; dy += ey / d * (20 - d) * 4; } }
        for (const b of bodies) for (const [x, y, r] of b) { const ex = f.x - x, ey = f.y - y, d = Math.hypot(ex, ey), R = r + 34; if (d < R && d > 0.01) { dx += ex / d * (R - d) * 6; dy += ey / d * (R - d) * 6; flee = 1; } }
        if (m.power > 0.4) { const ex = f.x - m.x, ey = f.y - m.y, d = Math.hypot(ex, ey); if (d < 80 && d > 0.01) { dx += ex / d * (80 - d) * 3; dy += ey / d * (80 - d) * 3; flee = 1; } }
        const v = Math.hypot(dx, dy), max = flee || s.scare > 0 ? 125 : 55; if (v > max) { dx *= max / v; dy *= max / v; }
        const ease = Math.min(1, dt * (flee ? 10 : 4)); f.vx += (dx - f.vx) * ease; f.vy += (dy - f.vy) * ease; f.x += f.vx * dt; f.y += f.vy * dt;
        // hard limits: never inside a bigger swimmer, a neighbour or a stone
        for (const b of bodies) for (const [x, y, r] of b) { const ex = f.x - x, ey = f.y - y, d = Math.hypot(ex, ey), R = r + 9; if (d < R) { f.x = x + ex / (d || 1) * R; f.y = y + ey / (d || 1) * R; } }
        for (const o of s.fish) { if (o === f) continue; const ex = f.x - o.x, ey = f.y - o.y, d = Math.hypot(ex, ey); if (d < 11 && d > 0.01) { const k = (11 - d) / 2 / d; f.x += ex * k; f.y += ey * k; o.x -= ex * k; o.y -= ey * k; } }
        for (const o of rocks) { const q = od(o, f.x, f.y); if (q < 1) { f.x = o.x + (f.x - o.x) / Math.max(q, 0.01); f.y = o.y + (f.y - o.y) / Math.max(q, 0.01); } }
        const k = Math.min(1, dt * 5); f.mx += ((f.x - wasX) / Math.max(dt, 0.001) - f.mx) * k; f.my += ((f.y - wasY) / Math.max(dt, 0.001) - f.my) * k;
        f.sw = (f.sw + dt * (8 + Math.min(16, Math.hypot(f.vx, f.vy) * 0.12))) % TAU;
        f.a = steady(f, U.turn(f.a, Math.atan2(f.my + Math.sin(s.a) * 22, f.mx + Math.cos(s.a) * 22), (flee ? 7 : 3.5) * dt), dt);
      }
    }
    for (const d of tads) for (const p of d.list) { // tadpoles wriggle about and dart out of the way
      let x = d.x + p.dx + Math.sin(t * 0.35 + p.ph) * 16, y = d.y + p.dy + Math.cos(t * 0.27 + p.ph * 2) * 11;
      for (const b of bodies) for (const [bx, by, r] of b) { const ex = x + p.ex - bx, ey = y + p.ey - by, q = Math.hypot(ex, ey), R = r + 22; if (q < R) { p.ex += ex / (q || 1) * (R - q) * dt * 7; p.ey += ey / (q || 1) * (R - q) * dt * 7; } }
      p.ex *= 1 - dt * 0.4; p.ey *= 1 - dt * 0.4; x += p.ex; y += p.ey;
      p.w = (p.w + dt * (9 + (p.x == null ? 0 : Math.min(22, Math.hypot(x - p.x, y - p.y) / Math.max(dt, 0.001) * 0.4)))) % TAU;
      if (p.x != null && Math.hypot(x - p.x, y - p.y) > 0.02) p.a = U.turn(p.a, Math.atan2(y - p.y, x - p.x), 5 * dt); p.x = x; p.y = y;
    }
  }

  // The mallard family swims in from OFF-SCREEN, crosses the open water on real nav routes and swims out again, so they never appear or vanish mid-scene.
  let duckSt = 'away', duckT = 4, duckExit = null, duckSolids = [];
  const offscr = (d, m) => d.x < -m || d.x > E.w + m || d.y < -m || d.y > E.h + m;
  const solidAt = (x, y, extra) => U.onIcon(E.icons, x, y, 30 + extra) || duckSolids.some((o) => Math.hypot((x - o.x) / (o.rx + 24 + extra), (y - o.y) / (o.ry + 24 + extra)) < 1);
  // an entrance/exit: a point well outside the screen plus the first free water cell inside it, joined by a clear straight lane
  function edgeGate(avoid) {
    const W = E.w, H = E.h;
    for (let k = 0; k < 80; k++) {
      const side = (Math.random() * 4) | 0; if (side === avoid) continue; const f = Math.random() * 0.8 + 0.1;
      const dx = side === 0 ? 1 : side === 1 ? -1 : 0, dy = side === 2 ? 1 : side === 3 ? -1 : 0, ex = side === 0 ? 0 : side === 1 ? W : f * W, ey = side === 2 ? 0 : side === 3 ? H : f * H;
      const out = [ex - dx * 150, ey - dy * 150], cell = nav.nearestFree(ex + dx * 60, ey + dy * 60); if (!cell || U.dist(cell[0], cell[1], ex, ey) > 180) continue;
      let ok = true; const len = U.dist(out[0], out[1], cell[0], cell[1]);
      for (let d = 0; d <= len && ok; d += 16) { const t = d / len; if (solidAt(U.lerp(out[0], cell[0], t), U.lerp(out[1], cell[1], t), 40)) ok = false; }
      if (ok) return { side, out, cell };
    }
    return null;
  }
  function planPath(from, gateOut, gateCell, stops) {
    const pts = []; let cur = from;
    for (const t of stops) { const p = nav.path(cur[0], cur[1], t[0], t[1]); if (p.length) { pts.push(...p); cur = pts[pts.length - 1]; } }
    const p = nav.path(cur[0], cur[1], gateCell[0], gateCell[1]); if (p.length) pts.push(...p); pts.push(gateCell, gateOut, [gateOut[0] + (gateOut[0] - gateCell[0]) * 0.5, gateOut[1] + (gateOut[1] - gateCell[1]) * 0.5]);
    return pts;
  }
  // two places to visit on the way across, chosen so the family never has to turn back through its own line
  function tour(en, ex) {
    const bend = (p, q, r) => Math.abs(U.wrapAng(Math.atan2(r[1] - q[1], r[0] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0])));
    for (let n = 2; n >= 0; n--) for (let k = 0; k < (n ? 40 : 1); k++) {
      const mid = Array.from({ length: n }, () => nav.randomFree()), pts = [en.out, en.cell, ...mid, ex.cell, ex.out];
      let ok = true; for (let i = 1; i < pts.length - 1 && ok; i++) ok = (i < 2 || i > n + 1 || U.dist(pts[i][0], pts[i][1], pts[i - 1][0], pts[i - 1][1]) > 260) && bend(pts[i - 1], pts[i], pts[i + 1]) < 1.5;
      if (ok) return mid;
    }
    return [];
  }
  function startVisit() {
    const lead = ducks[0], en = edgeGate(-1); if (!en) { duckT = 3; return; } const ex = edgeGate(en.side); if (!ex) { duckT = 3; return; }
    duckExit = ex; const stops = tour(en, ex);
    lead.x = en.out[0]; lead.y = en.out[1]; lead.a = Math.atan2(en.cell[1] - en.out[1], en.cell[0] - en.out[0]); lead.rest = 0; lead.wind = 0;
    lead.path = [en.cell].concat(planPath(en.cell, ex.out, ex.cell, stops));
    // the wake starts as a straight lane behind the mallard, out past the screen edge, with the ducklings strung along it
    trail = []; for (let s = 0; s <= TRAIL; s += 4) trail.push([lead.x - Math.cos(lead.a) * s, lead.y - Math.sin(lead.a) * s, -s]);
    for (let i = 1; i < ducks.length; i++) { const d = ducks[i]; d.s = -lag(i); d.v = 0; const p = wakeAt(d.s); d.x = p[0]; d.y = p[1]; d.a = lead.a; }
    duckSt = 'on';
  }
  function replanDucks() { // icons or the heron changed the water: re-route from where the mallard is (no jumping: it swims out of any spot that closed), to a clear exit
    const lead = ducks[0]; if (offscr(lead, 10)) return;
    let ex = duckExit; if (!ex) return; const len = U.dist(ex.out[0], ex.out[1], ex.cell[0], ex.cell[1]);
    let ok = nav.free(ex.cell[0], ex.cell[1]); for (let d = 0; d <= len && ok; d += 16) { const t = d / len; if (solidAt(U.lerp(ex.out[0], ex.cell[0], t), U.lerp(ex.out[1], ex.cell[1], t), 40)) ok = false; }
    if (!ok) { ex = edgeGate(-1); if (!ex) return; duckExit = ex; }
    lead.path = planPath([lead.x, lead.y], ex.out, ex.cell, []);
  }
  // the wake as [x, y, swum] newest first; a point on it a given distance along, with the heading there
  const TRAIL = 1400, lag = (i) => 76 + (i - 1) * 46; // wake kept (px) / how far behind her each duckling swims
  function wakeAt(s) {
    const n = trail.length; if (!n) return [ducks[0].x, ducks[0].y, ducks[0].a];
    if (s >= trail[0][2]) { const a = n > 1 ? Math.atan2(trail[0][1] - trail[1][1], trail[0][0] - trail[1][0]) : ducks[0].a; return [trail[0][0], trail[0][1], a]; }
    for (let j = 0; j < n - 1; j++) { const p = trail[j], q = trail[j + 1]; if (s >= q[2]) { const u = (s - q[2]) / Math.max(0.001, p[2] - q[2]); return [U.lerp(q[0], p[0], u), U.lerp(q[1], p[1], u), Math.atan2(p[1] - q[1], p[0] - q[0])]; } }
    const p = trail[n - 1], q = trail[Math.max(0, n - 2)]; return [p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0])];
  }
  // ducks ride on the surface, so no part of a body may cross a stone or a bank (the ring of rocks reaches past the ovals)
  function keepAfloat(d) {
    const half = d.lead ? 40 : 18, side = d.lead ? 20 : 11;
    for (let pass = 0; pass < 2; pass++) for (const u of [1, 0, -1]) for (const o of dry) {
      const x = d.x + Math.cos(d.a) * half * u, y = d.y + Math.sin(d.a) * half * u, q = Math.hypot((x - o.x) / (o.rx + side), (y - o.y) / (o.ry + side));
      if (q >= 1) continue; const k = 1 / Math.max(q, 0.01) - 1; d.x += (x - o.x) * k; d.y += (y - o.y) * k;
    }
  }
  function updDucks(dt) {
    const lead = ducks[0], h = heron && heron.state !== 'in' && heron.state !== 'out' ? heron : null, hx = h ? (h.state === 'wade' ? h.wx : h.x) : 0, hy = h ? (h.state === 'wade' ? h.wy : h.y) : 0;
    if (duckSt === 'away') duckT -= dt;
    const key = terrain.version + (h ? '|' + Math.round(hx / 24) + ',' + Math.round(hy / 24) : '');
    if (navKey !== key) {
      navKey = key; dry = rocks.concat(banks).map((o) => ({ x: o.x, y: o.y, rx: o.rx + 16, ry: o.ry + 10 }));
      const wide = dry.concat(pads.map((p) => ({ x: p.x, y: p.y, rx: p.rad, ry: p.rad })));
      const round = moon ? wide.concat({ x: moon.x, y: moon.y + 40, rx: moon.R, ry: moon.R + 50 }) : wide; if (h) round.push({ x: hx, y: hy, rx: 150, ry: 150 }); duckSolids = round;
      nav = U.navGrid(E.w, E.h, 32, (x, y) => x < 40 || y < 40 || x > E.w - 40 || y > E.h - 40 || U.onIcon(E.icons, x, y, 30) || round.some((o) => Math.hypot((x - o.x) / (o.rx + 24), (y - o.y) / (o.ry + 24)) < 1));
      navVer = terrain.version; if (duckSt !== 'away') replanDucks();
    }
    if (duckSt === 'away') { if (duckT < 0 && nav) startVisit(); return; }
    const wp = lead.path && lead.path[0]; if (!wp && duckSt === 'on') duckSt = 'out';
    if (wp) {
      const want = Math.atan2(wp[1] - lead.y, wp[0] - lead.x), off = Math.abs(U.wrapAng(want - lead.a)), was = lead.a; lead.rest = Math.max(0, (lead.rest || 0) - dt);
      if (!lead.rest || h) lead.a = U.turn(lead.a, want, 2.2 * dt);
      lead.wind = (lead.wind || 0) * Math.max(0, 1 - dt / 8) + U.wrapAng(lead.a - was); if (Math.abs(lead.wind) > 3.6) { lead.rest = 5; lead.wind = 0; } // boxed in and going round: stop for a rest
      // a duckling on the wake just ahead of her: she eases off rather than paddling over it
      const kid = ducks.slice(1).find((k) => { const dx = k.x - lead.x, dy = k.y - lead.y, q = Math.hypot(dx, dy); return q < 56 && (dx * Math.cos(lead.a) + dy * Math.sin(lead.a)) > q * 0.3; });
      const v = (lead.rest && !h ? 0 : h && U.dist(lead.x, lead.y, h.x, h.y) < 220 ? 55 : 40) * U.clamp(1.2 - off * 0.6, 0.4, 1) * (kid && !h ? 0.4 : 1) * dt, d = U.dist(lead.x, lead.y, wp[0], wp[1]);
      lead.x += Math.cos(lead.a) * v; lead.y += Math.sin(lead.a) * v; if (d < 44) lead.path.shift(); // a wide berth: its bill must not be asked to reach a waypoint beside a stone
    }
    if (!wp && duckSt === 'out') { lead.x += Math.cos(lead.a) * 40 * dt; lead.y += Math.sin(lead.a) * 40 * dt; }
    if (!offscr(lead, 70)) keepAfloat(lead);
    // the wake: every point the mallard really passed, with the distance she had swum there
    if (!trail.length) trail.push([lead.x, lead.y, 0]);
    const moved = U.dist(lead.x, lead.y, trail[0][0], trail[0][1]);
    if (moved >= 4) { const s = trail[0][2] + moved; trail.unshift([lead.x, lead.y, s]); while (trail.length > 2 && trail[trail.length - 2][2] < s - TRAIL) trail.pop(); }
    const odoNow = trail[0][2] + U.dist(lead.x, lead.y, trail[0][0], trail[0][1]);
    // ducklings ride the wake itself, so they pass only where she fitted (never a shortcut between stones), and catch up
    // or wait by paddling faster or slower along it: no sliding across the water, no shoving
    for (let i = 1; i < ducks.length; i++) {
      const d = ducks[i];
      let tv = U.clamp((odoNow - lag(i) - d.s) * 1.6, 0, 70);
      if (tv > 0) { const p = wakeAt(d.s + Math.max(d.v, 8) * dt * 3); for (let j = 0; j < i; j++) { const o = ducks[j], q = U.dist(p[0], p[1], o.x, o.y); if (q < (j ? 34 : 52) && q < U.dist(d.x, d.y, o.x, o.y)) tv = 0; } }
      d.v += (tv - d.v) * Math.min(1, dt * 3); d.s = Math.min(d.s + d.v * dt, odoNow - 30);
      const p = wakeAt(d.s); d.x = p[0]; d.y = p[1]; d.a = U.turn(d.a, p[2], 4 * dt);
    }
    if (duckSt === 'out' && ducks.every((d) => offscr(d, 130))) { duckSt = 'away'; duckT = U.rand(18, 45); trail = []; lead.path = null; }
  }

  // ------------------------------------------------------------ update
  const od = (o, x, y) => Math.hypot((x - o.x) / o.rx, (y - o.y) / o.ry);
  const within = (list, x, y, m) => list.some((o) => od(o, x, y) < m);
  const pushOut = (list, d, pad = 0) => { for (const o of list) { const lim = 1.04 + pad / Math.max(10, Math.min(o.rx, o.ry)), q = od(o, d.x, d.y); if (q < lim) { const f = lim / Math.max(q, 0.01); d.x = o.x + (d.x - o.x) * f; d.y = o.y + (d.y - o.y) * f; } } };
  const seatTaken = (s, f) => frogs.some((o) => { if (o === f || !o.init || o.state === 'hide') return false; const q = o.dest || o.spot; return q && U.dist(q.x, q.y, s.x, s.y) < 64; });
  const freeSeat = (f, x, y) => { let best = null, bd = 1e9; for (const s of spots) { if (seatTaken(s, f)) continue; const d = x == null ? Math.random() : U.dist(s.x, s.y, x, y); if (d < bd) { bd = d; best = s; } } return best; };
  function update(dt) {
    if (sizeKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h, t = E.time; quipCool -= dt; cyc += dt;
    const night = phase().n > 0.5;
    for (const f of flies) { f.a += U.rand(-6, 6) * dt; f.x += Math.cos(f.a) * 45 * dt; f.y += Math.sin(f.a) * 45 * dt; if (f.x < 0 || f.x > W || f.y < 0 || f.y > H) { f.a += Math.PI; f.x = U.clamp(f.x, 0, W); f.y = U.clamp(f.y, 0, H); } }
    for (const f of frogs) {
      if (!spots.length) continue; if (!f.init) { const s = freeSeat(f); if (!s) continue; f.spot = s; f.x = s.x; f.y = s.y; f.init = true; }
      if (f.state === 'sit' && f.spot && f.spot.ic && f.spot.ic.dying) f.wait = Math.min(f.wait, 0.1);
      // the stone or pad under a sitting frog may have moved or gone: hop to the nearest place that exists
      if (f.state === 'sit' && f.seen !== terrain.version) { f.seen = terrain.version; const s = freeSeat(f, f.x, f.y); if (s) { f.spot = s; f.x = s.x; f.y = s.y; } else { f.state = 'hide'; f.hideT = 2; continue; } }
      f.t += dt;
      if (f.state === 'hide') { if (!heron || heron.state === 'out') { f.hideT -= dt; if (f.hideT < 0) { const s = freeSeat(f); if (!s) { f.hideT = 1; continue; } f.spot = s; f.x = f.spot.x; f.y = f.spot.y; f.state = 'sit'; f.wait = U.rand(2, 6); f.tongue = 0; ring(f.x, f.y, 30, 0.5); if (quipCool < 0 && Math.random() < 0.5) { E.say(f.x, f.y, U.pick(['Is it gone? I was not scared. I was hydrating.', 'Coast is clear. Nobody saw me panic.', 'Back on the pad. Dignity: mostly intact.']), 2.4); quipCool = 5; } } } continue; }
      if (f.state === 'sit' && f.dive) { f.dive = false; f.state = 'hide'; f.hideT = U.rand(0.5, 4); ring(f.x, f.y, 36, 0.6); continue; }
      if (f.state === 'sit') {
        f.tongue = Math.max(0, f.tongue - dt * (f.tRate || 3.5)); if (f.tongue <= 0) { f.tRate = 0; f.caughtFly = false; }
        if (f.tongue <= 0 && fly.on && fly.gone <= 0 && U.dist(f.x, f.y, fly.x, fly.y) < 300) f.a = U.turn(f.a, Math.atan2(fly.y - f.y, fly.x - f.x), 2.2 * dt); // watching the dragonfly
        if (f.eat && f.tongue < 0.4) { f.eat.x = Math.random() * W; f.eat.y = Math.random() * H; f.eat = null; if (quipCool < 0) { E.say(f.x, f.y, U.pick(['protein! gains!', 'tastes like summer', 'fly-by dining']), 1.6); quipCool = 5; } }
        if (f.tongue <= 0) { const fl = flies.find((q) => U.dist(q.x, q.y, f.x, f.y) < 105); if (fl && Math.random() < dt * 3) { f.tgt = fl; f.eat = fl; f.tongue = 1; f.a = Math.atan2(fl.y - f.y, fl.x - f.x); } }
        f.wait -= dt;
        if (f.wait < 0 && f.tongue <= 0 && spots.length > 1) { const open = spots.filter((s) => s !== f.spot && !seatTaken(s, f) && U.dist(s.x, s.y, f.x, f.y) > 40), near = open.filter((s) => U.dist(s.x, s.y, f.x, f.y) < 420); if (!open.length) { f.wait = 2; continue; } const d = U.pick(near.length ? near : open); f.fx = f.x; f.fy = f.y; f.tx = d.x; f.ty = d.y; f.dest = d; f.state = 'jump'; f.t = 0; f.a = Math.atan2(f.ty - f.fy, f.tx - f.fx); }
      } else if (f.state === 'jump') {
        const p = Math.min(1, f.t / 0.65); f.x = U.lerp(f.fx, f.tx, p); f.y = U.lerp(f.fy, f.ty, p); f.jumpH = Math.sin(p * Math.PI);
        if (p >= 1) { f.state = 'sit'; f.jumpH = 0; f.spot = f.dest; f.dest = null; f.wait = U.rand(2.5, 8); ring(f.x, f.y, 44, 0.5); if (Math.random() < 0.25 && quipCool < 0) { E.say(f.x, f.y, U.pick(['I am not a prince. stop trying.', 'croak means hello. and goodbye. and lunch.', 'this lily pad has a view']), 2); quipCool = 4; } }
      }
    }
    updKoi(dt); updMinnows(dt);
    for (const c of crays) { c.t -= dt; if (c.t < 0) { c.walk = !c.walk; c.t = c.walk ? U.rand(2, 5) : U.rand(3, 9); if (c.walk) c.a += U.rand(-1.6, 1.6); } if (c.walk) { const nx = c.x + Math.cos(c.a) * 11 * dt, ny = c.y + Math.sin(c.a) * 11 * dt; if (within(rocks, nx + Math.cos(c.a) * 24, ny + Math.sin(c.a) * 24, 1.05) && !within(rocks, c.x, c.y, 1.05)) c.a += 2.4 * dt * 8; else { c.x = nx; c.y = ny; } if (c.x < 80 || c.x > W - 80 || c.y < 80 || c.y > H - 80) { c.a += Math.PI; c.x = U.clamp(c.x, 80, W - 80); c.y = U.clamp(c.y, 80, H - 80); } } }
    updDucks(dt); const lead = ducks[0];
    if (duckSt !== 'away' && !offscr(lead, -40) && Math.random() < dt * 0.04 && quipCool < 0) { E.say(lead.x, lead.y, U.pick(['keep up, kids. single file.', 'are we lost? ducks do not get lost.', 'quack means follow me. no, not you.']), 2.5); quipCool = 6; }
    for (const l of petals) { l.x += l.v * dt; l.a += dt * 0.2; pushOut(rocks, l, 8); if (l.x > W + 20) { l.x = -20; l.y = U.rand(20, H - 20); } }
    // a big dragonfly zips in, hovers, perches on a pad and zips off (frogs try their luck)
    dflyT -= dt; if (!dfly && dflyT < 0) { const side = Math.random() < 0.5; dfly = { x: side ? -40 : W + 40, y: U.rand(60, H - 60), a: 0, tx: U.rand(100, W - 100), ty: U.rand(100, H - 100), state: 'fly', t: 0, hops: 4 + ((Math.random() * 4) | 0), k: (Math.random() * 2) | 0 }; }
    if (dfly) { const d = dfly; d.t += dt;
      if (d.state === 'fly') { const dd = U.dist(d.x, d.y, d.tx, d.ty), a = Math.atan2(d.ty - d.y, d.tx - d.x); d.a = U.turn(d.a, a, 9 * dt); const sp = Math.min(260, dd * 3 + 30); d.x += Math.cos(a) * sp * dt; d.y += Math.sin(a) * sp * dt;
        if (dd < 6) { d.hops--; if (d.hops <= 0) { d.tx = Math.random() < 0.5 ? -80 : W + 80; d.ty = U.rand(0, H); d.state = 'leave'; } else if (spots.length && Math.random() < 0.4) { const s = U.pick(spots); d.tx = s.x; d.ty = s.y; d.state = 'land'; } else { d.state = 'hover'; d.t = 0; d.wait = U.rand(0.5, 1.5); } } }
      else if (d.state === 'hover') { d.x += Math.sin(d.t * 9) * 8 * dt; if (d.t > d.wait) { d.tx = U.clamp(d.x + U.rand(-300, 300), 40, W - 40); d.ty = U.clamp(d.y + U.rand(-220, 220), 40, H - 40); d.state = 'fly'; } }
      else if (d.state === 'land') { const dd = U.dist(d.x, d.y, d.tx, d.ty), a = Math.atan2(d.ty - d.y, d.tx - d.x); d.x += Math.cos(a) * Math.min(200, dd * 3) * dt; d.y += Math.sin(a) * Math.min(200, dd * 3) * dt; if (dd < 3) { d.state = 'perch'; d.t = 0; d.wait = U.rand(3, 7); const fr = frogs.find((f) => f.state === 'sit' && U.dist(f.x, f.y, d.x, d.y) < 150); if (fr) { fr.tgt = d; fr.tongue = 1; fr.a = Math.atan2(d.y - fr.y, d.x - fr.x); if (quipCool < 0) { E.say(fr.x, fr.y, U.pick(['come here, helicopter', 'that one is too big. I will try anyway.', 'dinner has wings and attitude']), 2); quipCool = 5; } d.wait = 0.3; } } }
      else if (d.state === 'perch') { if (d.t > d.wait || (m.power > 0.3 && U.dist(m.x, m.y, d.x, d.y) < 80)) { d.state = 'fly'; d.tx = U.rand(60, W - 60); d.ty = U.rand(60, H - 60); } }
      else { const a = Math.atan2(d.ty - d.y, d.tx - d.x); d.a = U.turn(d.a, a, 6 * dt); d.x += Math.cos(d.a) * 240 * dt; d.y += Math.sin(d.a) * 240 * dt; if (d.x < -60 || d.x > W + 60) { dfly = null; dflyT = U.rand(20, 40); } } }
    // a butterfly flutters across (by day)
    bflyT -= dt; if (!bfly && bflyT < 0 && !night) { const side = Math.random() < 0.5; bfly = { x: side ? -30 : W + 30, y: U.rand(80, H - 80), dir: side ? 1 : -1, ph: 0, k: (Math.random() * 3) | 0 }; }
    if (bfly) { bfly.ph += dt; bfly.x += bfly.dir * 50 * dt; bfly.y += Math.sin(bfly.ph * 2.3) * 40 * dt; if (bfly.x < -60 || bfly.x > W + 60) { bfly = null; bflyT = U.rand(25, 50); } }
    updHeron(dt);
    rainT -= dt; if (rainT < 0) { rainT = U.rand(0.4, 1.4); ring(U.rand(0, W), U.rand(0, H), U.rand(26, 50), 0.35); }
    updFly(dt);
    rippleT -= dt; if (m.power > 0.4 && Math.hypot(m.vx, m.vy) > 40 && rippleT < 0) { ring(m.x, m.y, 40, 0.5); rippleT = 0.22; }
    for (let i = ripples.length - 1; i >= 0; i--) { const r = ripples[i]; r.r += dt * r.m * 1.1; if (r.r > r.m) ripples.splice(i, 1); }
  }

  // ------------------------------------------------------------ draw
  const shadow = (g, x, y, rx, ry, rot = 0, a = 1) => { g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a; g.drawImage(SHADOW, -rx, -ry, rx * 2, ry * 2); g.restore(); };
  function drawUnder(g, t) {
    for (const c of crays) { shadow(g, c.x + 4, c.y + 9, 34, 14, c.a, 0.8); put(g, spr.cray, c.x, c.y, c.a + (c.walk ? Math.sin(t * 9) * 0.05 : 0)); }
    for (const w of weeds) { g.save(); g.translate(w.x, w.y); g.transform(1, 0, Math.sin(t * 0.7 + w.ph) * 0.07, 1, 0, 0); g.drawImage(w.s.c, w.s.x, w.s.y, w.s.w, w.s.h); g.restore(); }
    const tu = turtle; g.save(); g.translate(tu.x + 26, tu.y + 34); g.rotate(tu.a); g.drawImage(spr.turtleShadow, -48, -40, 96, 80); g.restore();
    put(g, spr.turtle[((tu.ph / TAU * NT) | 0) % NT], tu.x, tu.y, tu.a);
    for (let i = koi.length - 1; i >= 0; i--) { const k = koi[i], f = spr.koi[k.k][((k.ph / TAU * NF) | 0) % NF], dd = 18 + depthAt(k.x, k.y) * 22; put(g, f.shadow, k.x + dd, k.y + dd * 1.25, k.a); put(g, f.body, k.x, k.y, k.a); }
    for (const s of schools) { const sp = spr.minnow[s.k];
      for (const f of s.fish) { const fr = sp[((f.sw / TAU * NFM) | 0) % NFM]; put(g, fr.shadow, f.x + 13, f.y + 17, f.a, f.s); put(g, fr.body, f.x, f.y, f.a, f.s); } }
    for (const d of tads) for (const p of d.list) { if (p.x == null) continue; shadow(g, p.x + 8, p.y + 11, 10, 5.5, p.a, 0.55); put(g, spr.tad[p.k][((p.w / TAU * 8) | 0) % 8], p.x, p.y, p.a, 0.9); }
  }
  function drawDuck(g, d, t) {
    const s = d.lead ? 1 : 0.7, c = Math.cos(d.a), n = Math.sin(d.a);
    shadow(g, d.x + 20 * s, d.y + 28 * s, 48 * s, 25 * s, d.a, 0.9);
    g.save(); g.translate(d.x, d.y); g.rotate(d.a); g.scale(s, s);
    for (const [dx, m] of [[-6, -1], [-19, 1]]) { const k = Math.sin(t * 7 + (m > 0 ? Math.PI : 0)) * 6, px = dx + k, py = m * 15; g.strokeStyle = 'rgba(196,112,40,.45)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, m * 5); g.lineTo(px, py); g.stroke(); g.fillStyle = 'rgba(208,120,40,.5)'; g.beginPath(); g.moveTo(px, py); g.lineTo(px - 11, py - 6); g.lineTo(px - 9, py); g.lineTo(px - 11, py + 6); g.fill(); }
    g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const p = (t * 0.7 + k / 3) % 1; g.strokeStyle = `rgba(${T.sky},${0.3 * (1 - p)})`; g.beginPath(); for (const m of [-1, 1]) { g.moveTo(22 - p * 30, m * (18 + p * 6)); g.quadraticCurveTo(-24 - p * 44, m * (28 + p * 20), -50 - p * 70, m * (30 + p * 34)); } g.stroke(); }
    g.restore();
    put(g, d.lead ? spr.drake : spr.duckling, d.x, d.y + Math.sin(t * 3 + d.x * 0.05) * 0.8, d.a);
  }
  function drawFrog(g, f, t) {
    const jh = f.jumpH, s = spr.frog[f.k], pose = jh > 0.12 ? s.jump : f.state === 'sit' && Math.sin(t * 1.1 + f.ph) > 0.82 && Math.sin(t * 13 + f.ph) > 0 ? s.croak : s.sit;
    const bob = f.spot && f.spot.pad && f.state === 'sit' ? Math.sin(t * 1.1 + f.spot.pad.ph) * 1.2 : 0;
    shadow(g, f.x + 5 + jh * 16, f.y + 8 + jh * 24 + bob, 23 - jh * 6, 17 - jh * 4, f.a, 0.95);
    const k = 1 + jh * 0.34 + (pose === s.sit ? Math.sin(t * 3 + f.ph) * 0.012 : 0);
    put(g, pose, f.x, f.y - jh * 30 + bob, f.a, k);
    if (f.tongue > 0 && f.tgt) { const hx = f.x + Math.cos(f.a) * 17, hy = f.y + Math.sin(f.a) * 17, len = U.dist(hx, hy, f.tgt.x, f.tgt.y) * Math.sin(f.tongue * Math.PI), a = Math.atan2(f.tgt.y - hy, f.tgt.x - hx), ex = hx + Math.cos(a) * len, ey = hy + Math.sin(a) * len; g.strokeStyle = '#c8707c'; g.lineWidth = f.tRate ? 3.4 : 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(ex, ey); g.stroke(); g.fillStyle = '#b4505e'; U.circle(g, ex, ey, 3.2); g.fill(); if (f.caughtFly) put(g, spr.dfly[0][0], ex, ey, a + Math.PI, 0.8); }
  }
  function drawHeron(g, h, t) {
    const alt = h.alt || 0, fly = h.state === 'in' || h.state === 'out' || (h.state === 'land' && h.leg < 0.55);
    if (fly) {
      const land = h.state === 'land' ? h.leg : 0, s = 1 + alt * 0.22 - land * 0.25, f = spr.fly[((t * 5.5 * 8 / TAU) | 0) % 8];
      shadow(g, h.x + 20 + alt * 110, h.y + 26 + alt * 140, 78, 70, h.a, 0.75 - alt * 0.3); put(g, f, h.x, h.y - land * 4, h.a, s); return;
    }
    shadow(g, h.x + 48, h.y + 62, 108, 34, h.a, 0.8);
    const step = h.state === 'wade' ? Math.sin(h.step) : 0;
    g.save(); g.translate(h.x, h.y); g.rotate(h.a);
    for (const [m, bx] of [[1, 6], [-1, -24]]) for (let k = 0; k < 3; k++) { const p = (t * 0.5 + k / 3 + (m > 0 ? 0.17 : 0)) % 1; g.strokeStyle = `rgba(${T.sky},${0.3 * (1 - p)})`; g.lineWidth = 1.3; U.ellipse(g, bx + step * m * 8, m * 7, 14 + p * 34, 10 + p * 24); g.stroke(); }
    g.restore();
    put(g, spr.heron, h.x, h.y, h.a);
    g.save(); g.translate(h.x, h.y); g.rotate(h.a); g.translate(29.9, 0); g.rotate(U.clamp(h.look, -0.6, 0.6) * 0.7); g.scale(1 + h.strike * 0.35, 1); /* the strike is a lunge along the neck, never a squash */ g.drawImage(spr.neck.c, spr.neck.x, spr.neck.y, spr.neck.w, spr.neck.h);
    if (h.fish > 0) { g.translate(98, -8); g.rotate(1.4 + Math.sin(t * 30) * 0.4); g.fillStyle = '#c8d6e0'; U.ellipse(g, 0, 0, 10, 3.4); g.fill(); g.fillStyle = '#9fb2c2'; g.beginPath(); g.moveTo(-8, 0); g.lineTo(-15, -4.4); g.lineTo(-15, 4.4); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; U.ellipse(g, 2, -1.2, 5, 1); g.fill(); }
    g.restore();
  }
  // evening and night: the pond warms, sinks into moonlit blue, then the moon, fireflies and glowing things come out
  function nightPass(g, t) {
    const { n, d, dawn } = phase(); if (n <= 0.001 && d <= 0.001) return;
    const warm = dawn ? [255, 204, 208] : [255, 168, 112], tint = [114, 144, 214].map((v, i) => Math.round(U.lerp(U.lerp(255, v, n), warm[i], d * 0.8)));
    g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${tint})`; g.fillRect(0, 0, E.w, E.h);
    g.globalCompositeOperation = 'lighter';
    if (d > 0.02) { const R = Math.max(E.w, E.h) * 0.7, sx = dawn ? E.w * 0.05 : E.w * 0.95; g.globalAlpha = d * 0.34; g.drawImage(LAMP, sx - R, E.h * 0.15 - R * 0.7, R * 2, R * 1.4); }
    if (n <= 0.02) { g.restore(); return; }
    g.globalAlpha = n; g.fillStyle = 'rgb(3,9,28)'; g.fillRect(0, 0, E.w, E.h);
    g.globalAlpha = n * 0.3; g.drawImage(sheen, 0, 0, E.w, E.h);
    g.fillStyle = '#d4e8ff';
    for (const s of stars) { const v = 0.55 + 0.45 * Math.sin(t * 1.3 + s.ph); if (within(rocks.concat(banks), s.x, s.y, 1.05) || U.onIcon(E.icons, s.x, s.y, 4)) continue; g.globalAlpha = n * n * v * 0.65; g.fillRect(s.x, s.y, s.s, s.s); }
    const mn = n * n * n;
    if (moon) { // moonlight on the water: a faint glow and a broken path of glints, never over stones, pads or creatures' perches
      const { x, y, R } = moon;
      g.globalAlpha = mn * 0.22; g.drawImage(HALOS, x - R * 2.4, y - R * 2.4, R * 4.8, R * 4.8);
      g.fillStyle = '#b8cce8';
      for (let i = 0; i < 14; i++) { const yy = y - R * 0.9 + i * R * 0.17, w = R * (0.55 - Math.abs(i - 6) * 0.035) * (0.55 + 0.45 * Math.sin(t * 1.7 + i * 2.3)), xx = x + Math.sin(t * 0.9 + i * 1.7) * 9;
        if (w < 3 || within(obst, xx, yy, 1.15)) continue; g.globalAlpha = mn * (0.3 - Math.abs(i - 6) * 0.018); U.ellipse(g, xx, yy, w, 1.5); g.fill(); }
    }
    for (let i = 0; i < glows.length; i++) { const [x, y, r] = glows[i]; if (U.onIcon(E.icons, x, y, 2)) continue; g.globalAlpha = n * (0.7 + 0.3 * Math.sin(t * 1.2 + i * 2.3)); g.drawImage(GLOW, x - r, y - r, r * 2, r * 2); }
    g.globalAlpha = n * 0.5; for (const [x, y, r] of halos) if (!U.onIcon(E.icons, x, y, 2)) g.drawImage(HALOS, x - r, y - r, r * 2, r * 2);
    { const x = E.w * 0.79 + 6, y = E.h * 0.67 - 22, q = 1 + Math.sin(t * 5) * 0.04 + Math.sin(t * 8.7) * 0.03; if (!within(rocks, x, y, 1)) { g.globalAlpha = n * 0.7; g.drawImage(LAMP, x - 70 * q, y - 60 * q, 140 * q, 120 * q); } } // the drowned lantern
    for (const s of schools) for (let i = 0; i < s.fish.length; i += 2) { const f = s.fish[i]; g.globalAlpha = n * (0.3 + 0.25 * Math.sin(t * 2 + f.ph)); g.drawImage(GLOW, f.x - 9, f.y - 9, 18, 18); }
    for (const p of motes) { const x = p.x + Math.sin(t * p.sp * 0.5 + p.ph) * 34 + Math.sin(t * p.sp * 1.3 + p.ph * 3) * 9, y = p.y + Math.cos(t * p.sp * 0.4 + p.ph) * 22, v = Math.max(0, Math.sin(t * p.sp * 1.9 + p.ph * 5)); if (v < 0.05 || U.onIcon(E.icons, x, y, 10)) continue; g.globalAlpha = n * v; g.drawImage(FIRE, x - p.s / 2, y - p.s / 2, p.s, p.s); g.drawImage(FIRE, x - 2.6, y - 2.6, 5.2, 5.2); }
    g.restore();
  }
  function draw(g) {
    const t = E.time, m = E.mouse, n = phase().n;
    g.drawImage(bg.c, 0, 0, E.w, E.h);
    drawUnder(g, t);
    // the surface: moving caustics, then shafts of sunlight and sky reflections
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.2 - n * 0.07; g.drawImage(caus, -26 + Math.sin(t * 0.23) * 22, -20 + Math.cos(t * 0.31) * 15, E.w + 52 + Math.sin(t * 0.4) * 6, E.h + 40 + Math.cos(t * 0.47) * 6);
    if (n < 0.98) { g.globalAlpha = (1 - n) * (0.9 + 0.1 * Math.sin(t * 0.5)); g.drawImage(sheen, Math.sin(t * 0.13) * 10 - 12, 0, E.w + 24, E.h); }
    g.restore();
    g.lineWidth = 1.7; for (const r of ripples) { g.strokeStyle = `rgba(${T.sky},${r.a * (1 - r.r / r.m)})`; U.ellipse(g, r.x, r.y, r.r, r.r * 0.76); g.stroke(); }
    for (const p of pads) put(g, p.s, p.x, p.y + Math.sin(t * 1.1 + p.ph) * 1.2, Math.sin(t * 0.35 + p.ph) * 0.035);
    for (const l of petals) { g.fillStyle = 'rgba(2,30,30,.2)'; U.ellipse(g, l.x + 8, l.y + 12, 5.5, 2.4, l.a); g.fill(); put(g, spr.petal[l.k], l.x, l.y, l.a); }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, E.w, E.h);
    for (const w of liveSway) { // reeds, cattails and ferns lean in passing gusts that roll across the screen
      const gust = 0.45 + 0.55 * Math.max(0, Math.sin(t * 0.22 - w.x * 0.0021)), k = w.amp * (gust * 0.55 + Math.sin(t * w.sp + w.ph) * 0.5 * (0.5 + gust) + Math.sin(t * w.sp * 2.7 + w.ph * 3) * 0.12), b = w.s;
      g.save(); g.translate(w.x, w.y); g.transform(1, 0, -k, 1, 0, 0); g.drawImage(b.c, b.x - w.x, b.y - w.y, b.w, b.h); g.restore(); }
    if (duckSt !== 'away') for (const d of ducks) if (!offscr(d, 130)) drawDuck(g, d, t);
    for (const f of frogs) if (f.init && f.state !== 'hide') drawFrog(g, f, t);
    if (heron) drawHeron(g, heron, t);
    if (dfly) { const d = dfly, f = spr.dfly[d.k][d.state === 'perch' ? 0 : ((t * 36) | 0) % 4]; shadow(g, d.x + 18, d.y + (d.state === 'perch' ? 14 : 40), 28, 9, d.a, 0.7); put(g, f, d.x, d.y, d.a); }
    if (bfly) { const b = bfly, w = 0.18 + 0.82 * Math.abs(Math.sin(b.ph * 11)), a = b.dir > 0 ? 1.4 : -1.4; shadow(g, b.x + 14, b.y + 34, 6 + w * 14, 6, 0, 0.7); g.save(); g.translate(b.x, b.y); g.rotate(a); put(g, spr.bfly[b.k], 0, 0, 0, w, 1); put(g, spr.bfly[b.k], 0, 0, 0, -w, 1); put(g, spr.bbody, 0, 0); g.restore(); }
    for (const f of flies) { g.fillStyle = 'rgba(0,20,10,.2)'; U.circle(g, f.x + 5, f.y + 10, 1.8); g.fill(); const w = Math.sin(t * 60 + f.ph) * 1.6; g.fillStyle = 'rgba(230,245,250,.6)'; U.ellipse(g, f.x - 1.4, f.y - 2.6 - w * 0.4, 3, 1.2, -0.7); g.fill(); U.ellipse(g, f.x - 1.4, f.y + 2.6 + w * 0.4, 3, 1.2, 0.7); g.fill(); g.fillStyle = '#20241c'; U.ellipse(g, f.x, f.y, 2.6, 1.7, f.a); g.fill(); }
    nightPass(g, t);
    drawFly(g, t);
  }
  function click(x, y) {
    for (const sc of schools) if (U.dist(x, y, sc.x, sc.y) < 260) sc.scare = 1.4;
    if (fly.gone > 0) return;
    const f = frogs.filter((q) => q.init && q.state === 'sit' && q.tongue <= 0 && U.dist(q.x, q.y, fly.x, fly.y) < 290).sort((p, q) => U.dist(p.x, p.y, fly.x, fly.y) - U.dist(q.x, q.y, fly.x, fly.y))[0];
    if (!f) { ring(fly.x, fly.y, 26, 0.7); ring(fly.x, fly.y, 14, 0.7); fly.dip = 1; return; } // nobody in reach: it just taps the water
    f.tgt = { x: fly.x, y: fly.y }; f.a = Math.atan2(fly.y - f.y, fly.x - f.x); f.tongue = 1; f.tRate = 2.4; f.eat = null; f.caughtFly = false;
    fly.snap = { f, t: 0, caught: Math.random() < 0.3, done: false };
  }

  init();
  return { update, draw, click, resize() { init(); terrain.tick(); }, dbg: () => ({ get dry() { return dry; }, get trail() { return trail; }, get duckSt() { return duckSt; }, get solid() { return solid; }, fly, ducks, obst, rocks, pads, spots, koi, schools, tads, crays, banks, heron, frogs, moon, turtle, phase, summon(k) { if (k === 'heron') heronT = 0; const at = { day: 0, dusk: T_DAY + T_DUSK * 0.5, night: T_DAY + T_DUSK, dawn: T_DAY + T_DUSK + T_NIGHT + T_DAWN * 0.5 }[k]; if (at != null) cyc = at; } }) };
};

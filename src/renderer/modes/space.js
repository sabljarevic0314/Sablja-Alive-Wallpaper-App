'use strict';
// SPACE - each GROUP of icons is one round planet: gas giants, ocean, continental, tropical, desert, arctic, molten, toxic,
// crystal, fungal, barren, alien and tomb worlds, about half of the solid ones inhabited (domes, night lights, stations,
// an orbital ring; a settled tomb world is an ecumenopolis). Moons and satellites circle BEHIND their planet.
// Behind: a far-off wispy nebula, a deep starfield with flaring stars, spiral galaxies, a distant sun, a pulsar,
// an asteroid belt. Events: a quasar ignites, a shuttle launches from a planet, a space station drifts by, an astronaut
// floats past, a comet with twin tails, a red convertible in orbit, three alien warships cruising the sky and abducting cows.
// Cursor = black hole, click = supernova.
// Big event: a cosmic jellyfish the size of a planet drifts through the far background - a pulsing, glowing bell with
// nebula-coloured innards and long trailing tentacles - feeding on stardust as it goes. Art lives in space-art.js.
Modes.space = function (E) {
  const TAU = U.TAU;
  let bg = null, bgKey = '', stars = [], flares = [], rocks = [], belt = [], ufos = [], streaks = [], waves = [], planets = [], streakT = 6, quipCool = 5;
  let jelly = null, jellyT = 70, quasar = null, shuttle = null, station = null, naut = null, comet = null, car = null, evT = 12, pulsar = null;
  // ------------------------------------------------------------ value noise (used only while pre-rendering)
  const NT = (() => { const r = U.rng(9001), a = new Float32Array(65536); for (let i = 0; i < a.length; i++) a[i] = r(); return a; })();
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
    const a = NT[y0 | x0], b = NT[y0 | x1], c = NT[y1 | x0], d = NT[y1 | x1];
    return a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v;
  }
  function fbm(x, y, oct) { let s = 0, a = 0.5, n = 0; for (let i = 0; i < oct; i++) { s += noise(x, y) * a; n += a; a *= 0.5; const t = x * 1.6 - y * 1.2; y = x * 1.2 + y * 1.6; x = t + 17.3; } return s / n; }
  const step = (a, b, v) => { const t = U.clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // colour ramp: stops = [[pos, r, g, b], ...]
  function ramp(stops, v, out) {
    let i = 1; while (i < stops.length - 1 && v > stops[i][0]) i++;
    const a = stops[i - 1], b = stops[i], t = U.clamp((v - a[0]) / (b[0] - a[0]), 0, 1);
    out[0] = a[1] + (b[1] - a[1]) * t; out[1] = a[2] + (b[2] - a[2]) * t; out[2] = a[3] + (b[3] - a[3]) * t; return out;
  }
  const mix = (c, r, g, b, t) => { c[0] += (r - c[0]) * t; c[1] += (g - c[1]) * t; c[2] += (b - c[2]) * t; };
  // per-pixel canvas: fn(x, y, px) writes px = [r, g, b, a]
  function pixels(w, h, fn) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, px = [0, 0, 0, 0];
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { px[0] = px[1] = px[2] = px[3] = 0; fn(x, y, px); d[i] = px[0]; d[i + 1] = px[1]; d[i + 2] = px[2]; d[i + 3] = px[3]; }
    g.putImageData(im, 0, 0); return c;
  }

  // ------------------------------------------------------------ backdrop: nebulae, galaxies, belt
  const galaxy = (seed, hue) => U.cache(260, 260, (g) => { g.translate(130, 130); const r = U.rng(seed);
    U.glow(g, 0, 0, 120, `hsla(${hue},80%,70%,A)`, 0.25); U.glow(g, 0, 0, 30, 'rgba(255,245,220,A)', 0.9);
    for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 420; i++) { const f = r(), a = arm * Math.PI + f * 5.2 + (r() - 0.5) * 0.5, d = 8 + f * 110 + (r() - 0.5) * 12; g.fillStyle = `hsla(${hue + (r() - 0.5) * 60},70%,${70 + r() * 25}%,${0.15 + r() * 0.5 * (1 - f)})`; g.fillRect(Math.cos(a) * d, Math.sin(a) * d * 0.45, 1.4, 1.4); } });
  // a far-off emission nebula: warped filaments, a warm star-forming core and dark dust pillars
  function makeNebula(W, H) {
    const k = 3, w = Math.ceil(W / k), h = Math.ceil(H / k), col = [0, 0, 0], A = W / H;
    return pixels(w, h, (ix, iy, px) => {
      const u = ix / h, v = iy / h; // both in screen heights
      const q1 = fbm(u * 2.1, v * 2.1, 4), q2 = fbm(u * 2.1 + 31, v * 2.1 + 7, 4), wu = u + (q1 - 0.5) * 0.75, wv = v + (q2 - 0.5) * 0.75;
      // two cloud complexes: a big one sweeping across the right, a smaller one low on the left
      const du = wu - A * 0.64, dv = wv - 0.46, a = du * 0.9 - dv * 0.44, b = du * 0.44 + dv * 0.9;
      const m1 = Math.exp(-((a * a) / 0.34 + (b * b) / 0.055)), eu = wu - A * 0.17, ev = wv - 0.78, m2 = Math.exp(-((eu * eu) / 0.11 + (ev * ev) / 0.045)) * 0.75;
      const m = Math.max(m1, m2); if (m < 0.015) return;
      const n = fbm(wu * 4.2 + 11, wv * 4.2, 6), ridge = 1 - Math.abs(fbm(wu * 5.5 + 3, wv * 5.5 + 19, 5) * 2 - 1), fil = Math.pow(ridge, 5);
      let den = m * (step(0.28, 0.75, n) * 1.05 + fil * 0.6);
      const hue = fbm(u * 1.5 + 60, v * 1.5 + 12, 4) + (m2 > m1 ? -0.14 : 0);
      ramp([[0.3, 32, 150, 190], [0.43, 62, 76, 190], [0.53, 150, 54, 178], [0.63, 232, 62, 132], [0.75, 255, 138, 96]], hue, col);
      const core = step(0.55, 1.15, den) * m; mix(col, 255, 196, 164, core * 0.6);
      const grain = 0.5 + fbm(wu * 11 + 7, wv * 11 + 51, 4); col[0] *= grain; col[1] *= grain; col[2] *= grain;
      mix(col, 120, 235, 235, fil * step(0.5, 0.1, m) * 0.7);
      const dust = step(0.52, 0.68, fbm(wu * 3.4 + 90, wv * 3.4 + 44, 6)) * step(0.05, 0.35, m);
      mix(col, 14, 4, 24, dust * 0.88); den = Math.max(den, dust * m * 0.7);
      px[0] = col[0]; px[1] = col[1]; px[2] = col[2]; px[3] = (1 - Math.exp(-den * 1.5)) * 205;
    });
  }
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h;
    const neb = makeNebula(W, H);
    bg = U.cache(W, H, (g) => {
      g.fillStyle = '#05031a'; g.fillRect(0, 0, W, H); const r = U.rng(31), cols = ['255,60,190', '60,140,255', '150,70,255', '40,220,200', '255,140,60'];
      for (let i = 0; i < 18; i++) { const x = r() * W, y = r() * H, rad = 140 + r() * 320, c = cols[i % 5], l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, `rgba(${c},.12)`); l.addColorStop(0.6, `rgba(${c},.04)`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      // dim star dust behind and inside the nebula
      for (let i = 0; i < W * H / 420; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.3})`; g.fillRect(r() * W, r() * H, 1, 1); }
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(neb, 0, 0, W, H);
      for (let i = 0; i < W * H / 700; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.35})`; g.fillRect(r() * W, r() * H, 1, 1); }
      // young stars lighting up the nebula
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++) { const big = i < 28, x = W * (big ? 0.64 : 0.17) + (r() - 0.5) * H * (big ? 0.8 : 0.45), y = H * (big ? 0.46 : 0.78) + (r() - 0.5) * H * (big ? 0.42 : 0.24) - (big ? (x - W * 0.64) * 0.4 : 0); U.glow(g, x, y, 4 + r() * r() * 14, ['rgba(180,220,255,A)', 'rgba(255,225,200,A)', 'rgba(255,170,220,A)'][i % 3], 0.75); g.fillStyle = '#fff'; g.fillRect(x - 0.8, y - 0.8, 1.6, 1.6); }
      g.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 3; i++) { const x = r() * W, y = r() * H, s = 0.5 + r() * 0.7; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.scale(s, s); g.globalAlpha = 0.55; g.drawImage(galaxy(i + 5, [210, 300, 30][i]), -130, -130); g.restore(); }
    });
    neb.width = neb.height = 0;
  }
  function newRock(any) { const side = Math.random() * 4 | 0, W = E.w, H = E.h; const x = any ? Math.random() * W : side === 0 ? -30 : side === 1 ? W + 30 : Math.random() * W, y = any ? Math.random() * H : side === 2 ? -30 : side === 3 ? H + 30 : Math.random() * H, a = Math.random() * TAU, sp = U.rand(8, 26); return { x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: U.rand(5, 13), rot: Math.random() * TAU, vr: U.rand(-1, 1), seed: (Math.random() * 1e6) | 0 }; }
  function init() {
    makeBg(); const r = U.rng(2), W = E.w, H = E.h;
    stars = Array.from({ length: Math.round(W * H / 2600) }, () => ({ x: r() * W, y: r() * H, s: r() * 1.6 + 0.4, ph: r() * TAU, sp: 0.5 + r() * 2, c: ['#fff', '#cfe6ff', '#ffe9c2', '#ffc2f0', '#bfd4ff'][(r() * 5) | 0], par: 0.2 + r() }));
    flares = Array.from({ length: 9 }, () => ({ x: r() * W, y: r() * H, s: 0.6 + r() * 0.9, ph: r() * TAU, c: ['200,225,255', '255,230,200', '255,200,240'][(r() * 3) | 0] }));
    rocks = Array.from({ length: 12 }, () => newRock(true));
    // asteroid belt: a gentle diagonal band of tiny tumbling rocks
    const a = -0.35 + r() * 0.2, cy = H * (0.3 + r() * 0.4);
    belt = Array.from({ length: Math.round(W / 9) }, () => { const u = r() * (W + 400) - 200, off = (r() + r() + r() - 1.5) * 55; return { u, off, a, cy, r: 1 + r() * 3.2, rot: r() * TAU, vr: (r() - 0.5) * 2, sp: 6 + r() * 6, seed: (r() * 1e6) | 0 }; });
    pulsar = { x: W * (0.1 + r() * 0.8), y: H * (0.1 + r() * 0.3) };
    // ONE ship at a time: it cruises in long gentle legs, turns round smoothly (a yaw, never a flip) and pitches only a little
    { const i = (r() * 3) | 0, c = r() < 0.5 ? 0 : Math.PI; ufos = [{ type: i, x: U.rand(W * 0.2, W * 0.8), y: U.rand(H * 0.2, H * 0.6), tx: r() * W, ty: r() * H, state: 'fly', t: 0, wait: 8, home: null, course: c, planet: null, cow: 0, h: c, face: Math.cos(c) < 0 ? -1 : 1, fs: Math.cos(c) < 0 ? -1 : 1, trail: [], trailT: 0 }]; }
    streaks = []; quasar = shuttle = station = naut = comet = car = null; evT = 10;
  }
  init();

  // ------------------------------------------------------------ planets (cached into terrain)
  function build(g, icons) {
    planets = U.roundGroups(icons, 135, 30, 66);
    const TYPES = SpaceArt.TYPES, used = new Set(), kind = new Map(); // no two planets of the same type until every type is taken
    let gas = 0, ringed = null;
    for (const p of planets.slice().sort((a, b) => a.seed - b.seed)) {
      let k = p.seed % TYPES.length;
      for (let n = 0; n < TYPES.length * 2 && (used.has(k) || (gas >= 2 && SpaceArt.info(TYPES[k]).bands)); n++) k = (k + 1) % TYPES.length;
      used.add(k); if (used.size >= TYPES.length) used.clear(); kind.set(p, TYPES[k]);
      if (SpaceArt.info(TYPES[k]).bands) { gas++; if (!ringed && p.n <= 2) ringed = p; }
    }
    for (const p of planets) {
      const id = kind.get(p), P = SpaceArt.info(id), r = U.rng(p.seed + 77), R = p.R * U.outCubic(U.clamp(p.grow, 0, 1)); if (R < 3) continue;
      p.type = id; p.lived = r() < 0.55; p.lights = P.lights;
      p.ring = p === ringed;
      p.moons = [{ d: 20, sp: 0.3 + r() * 0.3, ph: r() * TAU, r: 6 + r() * 5, tilt: (r() - 0.5) * 0.7, c: ['#cdc7da', '#d9b38c', '#a9b8c9'][(r() * 3) | 0] }]; if (r() > 0.5) p.moons.push({ d: 40, sp: -(0.18 + r() * 0.2), ph: r() * TAU, r: 4 + r() * 3, tilt: (r() - 0.5) * 0.7, c: '#e6b98a' }); // d = extra width of the orbit
      // only inhabited worlds have hardware in orbit: a station and two satellites
      p.sats = p.lived ? [{ d: 32, sp: -0.26, ph: r() * TAU, tilt: -0.3 - r() * 0.25, big: true }, { d: 14, sp: -0.55, ph: r() * TAU, tilt: 0.25 + r() * 0.25 }, { d: 48, sp: 0.4, ph: r() * TAU, tilt: (r() - 0.5) * 0.4 }] : [];
      SpaceArt.planet(g, p, id, p.lived, R, p.ring);
    }
  }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ actors
  // the alien fleet: cruiser, carrier and science ship, pre-rendered facing +x; engine flicker and beams are live
  const shipSpr = SpaceArt.ships(), pulsarSpr = SpaceArt.pulsar(), swirlSpr = SpaceArt.swirl();
  let quasarSpr = null;
  const SHIP_GLOW = ['rgba(90,200,255,A)', 'rgba(255,165,75,A)', 'rgba(110,255,200,A)'];
  const BEAM = ['120,220,255', '255,200,120', '130,255,210'];
  const ENGINE = [-50, -56, -56]; // x of the nozzles on screen
  const SHIP_K = 0.7;
  function drawCow(g, x, y, rot, sc) {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); for (const lx of [-8, -3, 4, 8]) { g.moveTo(lx, 3); g.lineTo(lx, 12); } g.stroke(); g.fillStyle = '#fff'; U.ellipse(g, 0, 0, 12, 7); g.fill(); g.fillStyle = '#222'; U.ellipse(g, -3, -1, 4, 3); g.fill(); U.ellipse(g, 4, 2, 3, 2.5); g.fill(); g.fillStyle = '#fff'; U.circle(g, 12, -2, 5); g.fill(); g.fillStyle = '#ffb3c1'; U.ellipse(g, 15, -1, 2.5, 3); g.fill(); g.fillStyle = '#222'; U.circle(g, 12.5, -4, 1); g.fill(); g.restore();
  }
  function drawBeam(g, u, y) {
    const p = u.planet, col = BEAM[u.type], t = E.time, y0 = u.y + 14, y1 = p.y, w0 = 9, w1 = 25;
    g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(${col},.16)`;
    for (const k of [1, 0.66, 0.34]) { g.beginPath(); g.moveTo(u.x - w0 * k, y0); g.lineTo(u.x + w0 * k, y0); g.lineTo(p.x + w1 * k, y1); g.lineTo(p.x - w1 * k, y1); g.closePath(); g.fill(); }
    g.lineWidth = 1.6; for (let i = 0; i < 4; i++) { const f = (t * 0.7 + i / 4) % 1, w = U.lerp(w1, w0, f); g.strokeStyle = `rgba(${col},${0.75 * Math.sin(f * Math.PI)})`; g.beginPath(); g.ellipse(U.lerp(p.x, u.x, f), U.lerp(y1, y0, f), w, w * 0.28, 0, 0, TAU); g.stroke(); }
    U.glow(g, p.x, y1, 30, SHIP_GLOW[u.type], 0.55); g.restore();
    drawCow(g, U.lerp(p.x, u.x, u.cow), U.lerp(y1, y0, u.cow), u.cow * 7, 1 - u.cow * 0.55);
  }
  function drawUfo(g, u) {
    const t = E.time, type = u.type, glow = SHIP_GLOW[type];
    // engine wake, left behind the nozzles
    if (u.trail.length > 1) { g.save(); g.globalCompositeOperation = 'lighter'; u.trail.forEach((q, i) => { const f = (i + 1) / u.trail.length; U.glow(g, q.x + Math.cos(q.h) * Math.abs(ENGINE[type]) * -1, q.y + Math.sin(q.h) * Math.abs(ENGINE[type]) * -1, 3 + f * 6, glow, f * f * 0.45); }); g.restore(); }
    if (u.state === 'beam' && u.planet) drawBeam(g, u);
    g.save(); g.translate(u.x, u.y + Math.sin(t * 2.2 + type * 2) * 2);
    g.scale(u.fs, 1); g.rotate(u.pitch || 0); // facing + a gentle pitch: never upside down, never a snap
    g.drawImage(shipSpr[type], -110 * SHIP_K, -110 * SHIP_K, 220 * SHIP_K, 220 * SHIP_K);
    g.globalCompositeOperation = 'lighter'; U.glow(g, ENGINE[type] - 3, 1, 11 + Math.sin(t * 17 + type) * 2.5, glow, 0.75);
    g.restore();
  }
  const shuttleSpr = U.sprite(120, (g) => {
    g.fillStyle = '#d24a1a'; g.beginPath(); g.ellipse(0, 0, 9, 40, 0, 0, TAU); g.fill();                       // external tank
    g.fillStyle = '#f2f2f2'; for (const x of [-13, 13]) { g.beginPath(); g.roundRect(x - 4, -30, 8, 62, 4); g.fill(); g.beginPath(); g.moveTo(x - 4, -30); g.lineTo(x, -38); g.lineTo(x + 4, -30); g.fill(); }
    g.fillStyle = '#fafafa'; g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(7, -22, 7, -8); g.lineTo(7, 26); g.lineTo(20, 34); g.lineTo(-20, 34); g.lineTo(-7, 26); g.lineTo(-7, -8); g.quadraticCurveTo(-7, -22, 0, -30); g.fill();
    g.fillStyle = '#2a2a33'; g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(4, -26, 5, -21); g.lineTo(-5, -21); g.quadraticCurveTo(-4, -26, 0, -30); g.fill(); g.fillStyle = '#ccd3dd'; g.fillRect(-1, 10, 2, 22);
  });
  function drawStation(g, s, t) {
    g.save(); g.translate(s.x, s.y); g.rotate(s.rot);
    g.fillStyle = '#2b4c9a'; for (const x of [-70, -46, 46, 70]) { g.fillRect(x - 10, -34, 20, 68); g.strokeStyle = '#8fb0ff'; g.lineWidth = 0.8; for (let y = -34; y <= 34; y += 8.5) { g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x + 10, y); g.stroke(); } }
    g.fillStyle = '#c7ccd6'; g.fillRect(-82, -2, 164, 4); g.fillStyle = '#e8ebf1'; g.beginPath(); g.roundRect(-24, -9, 48, 18, 6); g.fill(); g.beginPath(); g.roundRect(-6, -26, 12, 52, 5); g.fill();
    g.fillStyle = '#9aa3b2'; g.fillRect(-24, -2, 48, 4); g.fillStyle = Math.sin(t * 4) > 0 ? '#ff4d4d' : '#550000'; U.circle(g, 24, 0, 2.5); g.fill(); g.fillStyle = Math.sin(t * 4) > 0 ? '#550000' : '#4dff88'; U.circle(g, -24, 0, 2.5); g.fill();
    g.restore();
  }
  function drawNaut(g, n, t) {
    g.save(); g.translate(n.x, n.y); g.rotate(n.rot);
    g.fillStyle = '#e9edf2'; g.beginPath(); g.roundRect(-11, -8, 22, 26, 7); g.fill(); g.fillStyle = '#c8ced8'; g.fillRect(-9, -2, 18, 10);
    g.strokeStyle = '#e9edf2'; g.lineWidth = 7; g.lineCap = 'round'; const wave = Math.sin(t * 5) * 0.6;
    g.beginPath(); g.moveTo(-10, -2); g.lineTo(-20, -14 + wave * 6); g.moveTo(10, -2); g.lineTo(20, 8); g.moveTo(-5, 16); g.lineTo(-8, 30); g.moveTo(5, 16); g.lineTo(9, 29); g.stroke();
    g.fillStyle = '#f4f6fa'; U.circle(g, 0, -18, 11); g.fill(); const vg = g.createLinearGradient(-6, -24, 6, -12); vg.addColorStop(0, '#ffd27a'); vg.addColorStop(1, '#a1550f'); g.fillStyle = vg; U.ellipse(g, 1, -18, 7.5, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; U.ellipse(g, -2, -20, 2, 1.2, -0.5); g.fill();
    g.fillStyle = '#d0d5de'; g.fillRect(-14, -6, 4, 18); g.fillStyle = '#e63946'; g.fillRect(-4, 0, 8, 3);
    g.restore();
  }
  function drawCar(g, c, t) {
    g.save(); g.translate(c.x, c.y); g.rotate(c.rot);
    g.fillStyle = '#d4202c'; g.beginPath(); g.roundRect(-30, -8, 60, 14, 6); g.fill(); g.beginPath(); g.moveTo(-26, -8); g.quadraticCurveTo(-4, -14, 6, -8); g.fill();
    g.fillStyle = 'rgba(180,220,255,.6)'; g.beginPath(); g.moveTo(4, -8); g.lineTo(12, -16); g.lineTo(14, -8); g.fill();
    g.fillStyle = '#e9edf2'; U.circle(g, -6, -15, 5); g.fill(); g.fillRect(-9, -11, 7, 6); g.fillStyle = '#ffd27a'; U.ellipse(g, -5, -15, 3, 2.4); g.fill();
    g.fillStyle = '#222'; U.circle(g, -18, 6, 5); g.fill(); U.circle(g, 18, 6, 5); g.fill(); g.fillStyle = '#999'; U.circle(g, -18, 6, 2); g.fill(); U.circle(g, 18, 6, 2); g.fill();
    g.restore();
  }

  // ---------------------------------------------------------------- permanent orbital station: parked in the emptiest patch of
  // space (away from planets and icons), ring spinning, solar arrays, beacons; a ferry shuttles between it and the planets
  let hub = null, hubKey = '', hubDone = '', hubStable = 0, hubPlanets = [], ferry = null, ferryT = 10;
  function placeHub(dt) {
    const icons = E.icons.filter((i) => !i.dying).map((i) => ({ ...i, cx: i.tx, cy: i.ty, grow: 1 }));
    const planets = U.roundGroups(icons, 135, 30, 66); // final size and position, not the still-growing ones
    const key = E.w + 'x' + E.h + '|' + planets.map((p) => Math.round(p.cx / 20) + ',' + Math.round(p.cy / 20) + ',' + Math.round(p.R / 10)).join(';') + '|' + icons.length;
    if (key !== hubKey) { hubKey = key; hubStable = 0; if (hub || !icons.length) return; } // later moves: wait until icons rest
    hubStable += dt; if (hubDone === key || (hubStable < 0.8 && (hub || !icons.length))) return; hubDone = key; hubPlanets = planets;
    let best = null, bs = -1e9;
    for (let x = 220; x <= E.w - 220; x += 50) for (let y = 130; y <= E.h - 190; y += 50) {
      let s = 1e9;
      for (const p of planets) s = Math.min(s, Math.hypot((x - p.cx) * 0.8, y - p.cy) - p.R);
      for (const ic of icons) s = Math.min(s, Math.hypot((x - ic.cx) * 0.55, y - ic.cy) - 40);
      s = Math.min(s, 320) - Math.abs(y - E.h * 0.35) * 0.04;
      if (s > bs) { bs = s; best = [x, y]; }
    }
    if (!best) best = [E.w * 0.75, E.h * 0.3];
    if (!hub) hub = { x: best[0], y: best[1], tx: best[0], ty: best[1], a: 0 }; else { hub.tx = best[0]; hub.ty = best[1]; }
  }
  // ------------------------------------------------------------ a distant sun
  // It sits in whatever patch of sky is farthest from the planets, the icons and the station, behind everything.
  let sun = null, sunSpr = null, sunKey = '';
  function placeSun() {
    if (!hub || sunKey === hubDone) return; sunKey = hubDone;
    const W = E.w, H = E.h, icons = E.icons.filter((i) => !i.dying).map((i) => ({ cx: i.tx, cy: i.ty }));
    let best = null, r = 0;
    for (const size of [1, 0.7, 0.5]) { // a smaller, even more distant sun if the sky is crowded
    r = Math.min(W, H) * 0.045 * size; let bs = -1e9, room = -1e9;
    for (let x = r * 2.5; x <= W - r * 2.5; x += 40) for (let y = r * 2.5; y <= H - r * 3.5; y += 40) {
      let c = Math.hypot(x - hub.tx, y - hub.ty) - 260;
      for (const p of hubPlanets) c = Math.min(c, Math.hypot(x - p.cx, y - p.cy) - p.R);
      for (const ic of icons) c = Math.min(c, Math.hypot(x - ic.cx, y - ic.cy) - 60);
      const score = Math.min(c, r * 6) - y * 0.12; // enough room first, then high in the sky
      if (score > bs) { bs = score; best = { x, y }; room = c; }
    }
    if (room > r * 1.2) break;
    }
    if (!best) return;
    if (!sun || Math.hypot(sun.x - best.x, sun.y - best.y) > 4) sun = { x: best.x, y: best.y, r, a: 0 };
    if (!sunSpr || sunSpr.r !== r) sunSpr = makeSun(r);
  }
  function makeSun(r) {
    const halo = U.sprite(Math.ceil(r * 9), (g) => { const h = g.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 4.4); h.addColorStop(0, 'rgba(255,214,130,.75)'); h.addColorStop(0.12, 'rgba(255,170,70,.38)'); h.addColorStop(0.45, 'rgba(255,120,50,.1)'); h.addColorStop(1, 'rgba(255,100,40,0)'); g.fillStyle = h; U.circle(g, 0, 0, r * 4.4); g.fill(); });
    const disc = U.sprite(Math.ceil(r * 2) + 4, (g) => { const d = g.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.1, 0, 0, r); d.addColorStop(0, '#fffdf0'); d.addColorStop(0.45, '#ffe69a'); d.addColorStop(0.82, '#ffb347'); d.addColorStop(1, '#f2762a'); g.fillStyle = d; U.circle(g, 0, 0, r); g.fill(); });
    const boil = U.sprite(Math.ceil(r * 2) + 4, (g) => { const q = U.rng(77); U.circle(g, 0, 0, r * 0.97); g.clip(); for (let i = 0; i < 70; i++) { const an = q() * TAU, d = Math.sqrt(q()) * r * 0.9; g.fillStyle = i % 3 ? 'rgba(255,255,225,.24)' : 'rgba(232,110,30,.22)'; U.blob(g, Math.cos(an) * d, Math.sin(an) * d, r * (0.05 + q() * 0.09), i + 3, 0.45, 9); g.fill(); } });
    return { r, halo, disc, boil };
  }
  function drawSun(g, t) {
    if (!sun || !sunSpr) return; const { x, y, r } = sun, S = sunSpr, H = Math.ceil(r * 9) / 2, D = (Math.ceil(r * 2) + 4) / 2;
    g.save(); g.globalAlpha = U.smooth(sun.a); g.translate(x, y);
    const breathe = 1 + Math.sin(t * 0.6) * 0.03;
    g.drawImage(S.halo, -H * breathe, -H * breathe, H * 2 * breathe, H * 2 * breathe);
    for (const [k, c, ph] of [[1.34, 'rgba(255,140,56,.2)', 0], [1.15, 'rgba(255,186,80,.42)', 2.2]]) { g.fillStyle = c; U.circle(g, 0, 0, r * (k + Math.sin(t * 0.9 + ph) * 0.025)); g.fill(); } // clean flat corona rings that breathe
    g.drawImage(S.disc, -D, -D, D * 2, D * 2);
    g.rotate(t * 0.05); g.drawImage(S.boil, -D, -D, D * 2, D * 2);
    g.restore();
  }
  function updHub(dt) {
    placeHub(dt); if (!hub) return;
    hub.a = Math.min(1, hub.a + dt * 0.9); // fades in at the same rate the planets grow
    placeSun(); if (sun) sun.a = Math.min(1, sun.a + dt * 0.7);
    const h = hub, dx = h.tx - h.x, dy = h.ty - h.y, d = Math.hypot(dx, dy); if (d > 1) { const s = Math.min(d, Math.max(60, d * 0.8) * dt); h.x += dx / d * s; h.y += dy / d * s; }
    ferryT -= dt;
    if (!ferry && ferryT < 0 && planets.length) { const p = U.pick(planets); ferry = { p, t: 0, leg: 'up', dur: 9 }; }
    if (ferry) {
      const fy = ferry; fy.t += dt;
      if (fy.t > fy.dur) {
        fy.t = 0;
        if (fy.leg === 'up') { fy.leg = 'dock'; fy.dur = 7; if (quipCool < 0) { E.say(h.x + 220, h.y - 26, U.pick(['docking complete. please wipe your boots.', 'cargo: 40% snacks, 60% more snacks', 'welcome aboard. the toilet is in zero g.']), 2.6); quipCool = 7; } }
        else if (fy.leg === 'dock') { fy.leg = 'down'; fy.dur = 9; }
        else { ferry = null; ferryT = U.rand(18, 40); }
      }
    }
  }
  function ferryPos() {
    const fy = ferry, h = hub, p = fy.p, a = -Math.PI / 2, sx = p.cx + Math.cos(a) * (p.R + 10), sy = p.cy + Math.sin(a) * (p.R + 10), ex = h.x + 176 * 1.3, ey = h.y;
    if (fy.leg === 'dock') return { x: ex, y: ey, a: 0, burn: 0 };
    const u = U.smooth(fy.t / fy.dur), k = fy.leg === 'up' ? u : 1 - u, cx = (sx + ex) / 2, cy = Math.min(sy, ey) - 140;
    const x = (1 - k) * (1 - k) * sx + 2 * (1 - k) * k * cx + k * k * ex, y = (1 - k) * (1 - k) * sy + 2 * (1 - k) * k * cy + k * k * ey;
    const k2 = Math.min(1, k + 0.01), x2 = (1 - k2) * (1 - k2) * sx + 2 * (1 - k2) * k2 * cx + k2 * k2 * ex, y2 = (1 - k2) * (1 - k2) * sy + 2 * (1 - k2) * k2 * cy + k2 * k2 * ey;
    let a2 = Math.atan2(y2 - y, x2 - x); if (fy.leg === 'down') a2 += Math.PI;
    return { x, y, a: a2, burn: 1 };
  }
  function drawHub(g, t) {
    if (!hub) return; const h = hub;
    if (ferry) { const f = ferryPos(); g.save(); g.translate(f.x, f.y); g.rotate(f.a); if (f.burn) { g.globalCompositeOperation = 'lighter'; U.glow(g, -16, 0, 14, 'rgba(120,190,255,A)', 0.8); g.globalCompositeOperation = 'source-over'; } g.fillStyle = '#e8ebf1'; g.beginPath(); g.roundRect(-12, -6, 24, 12, 5); g.fill(); g.fillStyle = '#7fd1ff'; U.circle(g, 7, 0, 2.6); g.fill(); g.fillStyle = '#e63946'; g.fillRect(-10, -6, 3, 12); g.restore(); }
    g.save(); g.globalAlpha = U.smooth(h.a); g.translate(h.x, h.y + Math.sin(t * 0.4) * 3); g.scale(1.3, 1.3);
    // truss + four solar arrays
    g.fillStyle = '#9aa3b2'; g.fillRect(-160, -3, 330, 6);
    for (const sx of [-1, 1]) for (const k of [0, 1]) {
      const x = sx * (104 + k * 36); g.save(); g.translate(x, 0);
      g.fillStyle = '#1f3f8a'; g.fillRect(-14, -50, 28, 42); g.fillRect(-14, 8, 28, 42);
      g.strokeStyle = 'rgba(140,180,255,.75)'; g.lineWidth = 0.8; g.beginPath(); for (let yy = -50; yy <= 50; yy += 8.4) { if (yy > -8 && yy < 8) continue; g.moveTo(-14, yy); g.lineTo(14, yy); } g.moveTo(0, -50); g.lineTo(0, -8); g.moveTo(0, 8); g.lineTo(0, 50); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(-14, -50, 10, 42); g.restore();
    }
    const RX = 80, RY = 30, sp = t * 0.3;
    // far half of the ring
    g.lineWidth = 13; g.strokeStyle = '#7d8798'; g.beginPath(); g.ellipse(0, 0, RX, RY, 0, Math.PI, TAU); g.stroke();
    g.strokeStyle = '#b7bfcc'; g.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = sp + i * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * RX, Math.sin(a) * RY); g.stroke(); }
    // central hub with modules
    g.fillStyle = '#e8ebf1'; g.beginPath(); g.roundRect(-17, -44, 34, 88, 12); g.fill(); g.fillStyle = '#c7ccd6'; g.fillRect(-17, -7, 34, 14);
    g.fillStyle = '#d9a441'; g.fillRect(-17, 22, 34, 6); g.fillStyle = '#9aa3b2'; U.circle(g, 0, -44, 9); g.fill();
    g.fillStyle = '#7fd1ff'; for (const yy of [-30, -18, 32]) { U.circle(g, -7, yy, 2.2); g.fill(); U.circle(g, 7, yy, 2.2); g.fill(); }
    // near half of the ring + lit windows rotating with it
    g.lineWidth = 13; g.strokeStyle = '#c9d0dc'; g.beginPath(); g.ellipse(0, 0, RX, RY, 0, 0, Math.PI); g.stroke();
    g.lineWidth = 3.5; g.strokeStyle = '#f2f4f8'; g.beginPath(); g.ellipse(0, -3, RX, RY, 0, 0.25, Math.PI - 0.25); g.stroke();
    for (let i = 0; i < 28; i++) { const a = sp + i * TAU / 28; if (Math.sin(a) < 0.05) continue; g.fillStyle = (i * 7) % 5 ? '#ffe9a8' : '#7fd1ff'; U.circle(g, Math.cos(a) * RX, Math.sin(a) * RY + 1, 1.9); g.fill(); }
    // antenna, docking port, beacons
    g.strokeStyle = '#c7ccd6'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -53); g.lineTo(0, -84); g.moveTo(-11, -74); g.lineTo(11, -74); g.stroke();
    g.fillStyle = '#d0d5de'; g.fillRect(160, -8, 18, 16); g.fillStyle = '#9aa3b2'; g.fillRect(176, -5, 4, 10);
    const blink = Math.sin(t * 3) > 0.55;
    g.globalCompositeOperation = 'lighter'; U.glow(g, 0, -86, 13, blink ? 'rgba(255,70,70,A)' : 'rgba(90,0,0,A)', 0.9); U.glow(g, 180, 0, 11, !blink ? 'rgba(80,255,140,A)' : 'rgba(0,60,20,A)', 0.8); U.glow(g, -162, 0, 9, blink ? 'rgba(255,255,255,A)' : 'rgba(40,40,40,A)', 0.7); g.globalCompositeOperation = 'source-over';
    g.restore();
  }

  // ------------------------------------------------------------ orbits: everything circles a planet (looked up by seed, as
  // planets are rebuilt when icons move). Orbits lie outside the rim and are drawn behind the other planets.
  const SHIP_ALT = 84, EVENT_ALT = 62; // ship hover height / astronaut and car orbit height
  let wantOrbit = false;
  const planetBy = (seed) => planets.find((p) => p.seed === seed);
  function freePlanet(not) {
    const taken = new Set(); if (naut) taken.add(naut.seed); if (car) taken.add(car.seed);
    const free = planets.filter((p) => !taken.has(p.seed));
    const any = planets.filter((p) => p.seed !== not);
    return U.pick(free.length ? free : any.length ? any : planets);
  }
  function newOrbiter(speed) {
    if (!planets.length) return null;
    // events pick a planet whose orbit is mostly on screen
    const seen = (p) => { let n = 0; for (let i = 0; i < 12; i++) { const x = p.cx + Math.cos(i * TAU / 12) * (p.R + EVENT_ALT), y = p.cy + Math.sin(i * TAU / 12) * (p.R + EVENT_ALT); if (x > 0 && x < E.w && y > 0 && y < E.h) n++; } return n; };
    let p = freePlanet(); if (seen(p) < 9) p = planets.slice().sort((a, b) => seen(b) - seen(a))[0]; const a = U.rand(0, TAU);
    return { seed: p.seed, a, speed, t: 0, dur: TAU * (p.R + EVENT_ALT) * 1.25 / speed, x: p.cx + Math.cos(a) * (p.R + EVENT_ALT), y: p.cy + Math.sin(a) * (p.R + EVENT_ALT), rot: 0, alpha: 0, said: false };
  }
  // returns false once the lap is over (or its planet is gone)
  function updOrbiter(o, dt, lines) {
    const p = planetBy(o.seed); o.t += dt; if (!p || o.t > o.dur) return false;
    const R = p.R + EVENT_ALT; o.a += o.speed / R * dt; o.x = p.cx + Math.cos(o.a) * R; o.y = p.cy + Math.sin(o.a) * R;
    o.alpha = U.clamp(Math.min(o.t, o.dur - o.t) / 1.5, 0, 1);
    if (!o.said && o.t > 3 && o.x > 100 && o.x < E.w - 100 && o.y > 60 && o.y < E.h - 60) { o.said = true; E.say(o.x, o.y - 30, U.pick(lines), 3); }
    return true;
  }
  // somewhere across the screen, well away from where the ship is now
  function farPoint(u) {
    let x = 0, y = 0;
    for (let i = 0; i < 8; i++) { x = U.rand(160, E.w - 160); y = U.rand(130, E.h - 190); /* room to turn on screen */ if (Math.hypot(x - u.x, y - u.y) > Math.min(E.w, E.h) * 0.6) break; }
    return { x, y };
  }
  // the spot above a planet's north pole, if there is room for a ship and its beam
  const pole = (p) => ({ x: p.cx, y: p.cy - p.R - SHIP_ALT });
  const roomAt = (p) => { const q = pole(p); return q.y > 45 && q.x > 60 && q.x < E.w - 60 && !U.onIcon(E.icons, q.x, q.y + 40, 45); };
  function nextLeg(u) {
    const open = u.wait < 0 ? planets.filter((p) => roomAt(p) && !ufos.some((o) => o !== u && o.home === p.seed)) : [];
    if (open.length) { const p = U.pick(open); u.home = p.seed; Object.assign(u, { tx: pole(p).x, ty: pole(p).y }); }
    else { u.home = null; const q = farPoint(u); u.tx = q.x; u.ty = q.y; }
  }
  // ships fly in long, gently curving legs and pass behind any planet on the way
  function updShip(u, dt) {
    u.wait -= dt;
    let p = u.home === null ? null : planetBy(u.home);
    if (u.state === 'beam') {
      if (!p || !roomAt(p)) { u.state = 'fly'; nextLeg(u); return; }
      const q = pole(p); u.x += (q.x - u.x) * Math.min(1, dt * 5); u.y += (q.y - u.y) * Math.min(1, dt * 5);
      u.planet.x = p.cx; u.planet.y = p.cy - p.R + 12; u.cow = Math.min(1, u.t / 3.2);
      if (u.cow >= 1) { u.state = 'fly'; u.wait = U.rand(14, 28); E.say(u.x, u.y - 45, U.pick(['I did not sign up for space', 'moo means HELP in cow']), 2.2); nextLeg(u); }
      return;
    }
    if (u.home !== null) { if (!p) nextLeg(u); else { const q = pole(p); u.tx = q.x; u.ty = q.y; } } // planets move with their icons
    const dx = u.tx - u.x, dy = u.ty - u.y, d = Math.hypot(dx, dy);
    if (d < 24) {
      p = u.home === null ? null : planetBy(u.home);
      if (p && roomAt(p)) {
        u.state = 'beam'; u.t = 0; u.cow = 0; u.planet = { x: p.cx, y: p.cy - p.R + 12 };
        u.course = Math.cos(u.course) < 0 ? Math.PI : 0;
        E.say(u.x, u.y - 45, U.pick(['take me to your leader. or your cow.', 'we come in peace. we leave with beef.', 'beep boop, cow acquired']), 3);
      } else nextLeg(u);
      return;
    }
    u.course = U.turn(u.course, Math.atan2(dy, dx), dt * (d < 220 ? 1.6 : 0.6)); // a steady, unhurried turn rate
    const off = Math.abs(U.wrapAng(Math.atan2(dy, dx) - u.course)), v = U.clamp(d * 0.6, 30, 90) * (d < 220 && off > 1 ? 0.35 : 1);
    u.x += Math.cos(u.course) * v * dt; u.y += Math.sin(u.course) * v * dt;
  }

  // the roomiest of a handful of random spots, so the quasar is not hidden behind a planet or the station
  function openSky() {
    let best = null, bs = -1e9;
    for (let i = 0; i < 24; i++) {
      const x = U.rand(E.w * 0.12, E.w * 0.88), y = U.rand(E.h * 0.18, E.h * 0.78);
      let s = hub ? Math.hypot(x - hub.x, y - hub.y) - 260 : 1e9;
      for (const p of planets) s = Math.min(s, Math.hypot(x - p.cx, y - p.cy) - p.R);
      if (s > bs) { bs = s; best = { x, y }; }
    }
    return best;
  }
  function startEvent() {
    const W = E.w, H = E.h, k = U.pick(['quasar', 'shuttle', 'station', 'naut', 'comet', 'car', 'shuttle', 'comet']);
    if (k === 'quasar' && !quasar) quasar = { ...openSky(), t: 0, dur: 22, a: U.rand(-0.7, 0.7) };
    else if (k === 'shuttle' && !shuttle && planets.length) { const p = U.pick(planets), a = -Math.PI / 2 + U.rand(-0.6, 0.6); shuttle = { x: p.cx + Math.cos(a) * p.R, y: p.cy + Math.sin(a) * p.R, a, v: 0, t: 0 }; E.say(shuttle.x, shuttle.y - 30, U.pick(['Houston, we have a desktop', 'T-minus 3... 2... wait, my shoelace', 'liftoff! nobody touch anything.']), 2.5); }
    else if (k === 'station' && !station) station = { x: -120, y: U.rand(H * 0.1, H * 0.8), vx: 18, rot: U.rand(-0.3, 0.3), vr: 0.03 };
    else if (k === 'naut' && !naut) naut = newOrbiter(28);
    else if (k === 'comet' && !comet) comet = { x: -100, y: U.rand(0, H * 0.4), vx: U.rand(50, 80), vy: U.rand(10, 35), parts: [], emit: 0 };
    else if (k === 'car' && !car) car = newOrbiter(48);
  }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const m = E.mouse, W = E.w, H = E.h, t = E.time; quipCool -= dt;
    for (const r of rocks) {
      if (m.power > 0.2) { const dx = m.x - r.x, dy = m.y - r.y, d = Math.hypot(dx, dy) || 1; if (d < 340) { const f = (1 - d / 340) * 420 * m.power; r.vx += (dx / d) * f * dt; r.vy += (dy / d) * f * dt; } if (d < 16 * m.power + 6) { Object.assign(r, newRock(false)); if (quipCool < 0) { E.say(m.x, m.y, U.pick(['spaghettification! al dente.', 'delicious rock', 'light does not escape. neither will you.']), 1.6); quipCool = 5; } } }
      for (const p of planets) { const dx = r.x - p.cx, dy = r.y - p.cy, d = Math.hypot(dx, dy) || 1, R = p.R + r.r + 8; if (d < R) { r.vx += (dx / d) * 200 * dt; r.vy += (dy / d) * 200 * dt; } }
      const sp = Math.hypot(r.vx, r.vy); if (sp > 90) { r.vx *= 90 / sp; r.vy *= 90 / sp; } r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt;
      if (r.x < -60 || r.x > W + 60 || r.y < -60 || r.y > H + 60) Object.assign(r, newRock(false));
    }
    for (const b of belt) { b.u += b.sp * dt; if (b.u > W + 200) b.u = -200; b.rot += b.vr * dt; }
    for (const u of ufos) {
      u.t += dt; const ox = u.x, oy = u.y;
      updShip(u, dt);
      if (m.power > 0.3 && u.state === 'fly') { const d = U.dist(u.x, u.y, m.x, m.y) || 1; if (d < 200) { u.x += ((m.x - u.x) / d) * 30 * dt; u.y += ((m.y - u.y) / d) * 30 * dt; } }
      const vx = u.x - ox, vy = u.y - oy, moving = Math.hypot(vx, vy) > dt * 12;
      // heading = the steered course (not the jittery frame-to-frame motion). The ship faces left or right with a wide
      // dead zone and turns round by a smooth yaw (its width eases through zero); it only pitches up/down a little.
      u.h = u.state === 'beam' ? U.turn(u.h, Math.cos(u.h) < 0 ? Math.PI : 0, dt * 2) : u.course;
      const c = Math.cos(u.h); if (c > 0.35) u.face = 1; else if (c < -0.35) u.face = -1;
      u.fs += U.clamp(u.face - u.fs, -dt * 2.2, dt * 2.2);
      u.pitch = U.clamp(Math.atan2(Math.sin(u.h), Math.abs(c)), -0.45, 0.45);
      u.trailT -= dt;
      if (u.trailT < 0) { u.trailT = 0.07; if (moving) u.trail.push({ x: u.x, y: u.y, h: u.h }); if (u.trail.length > 12 || (!moving && u.trail.length)) u.trail.shift(); }
    }
    streakT -= dt; if (streakT < 0) { streakT = U.rand(5, 12); streaks.push({ x: U.rand(0, W * 0.6), y: U.rand(0, H * 0.5), vx: U.rand(380, 520), vy: U.rand(120, 220), t: 0 }); }
    for (let i = streaks.length - 1; i >= 0; i--) { const c = streaks[i]; c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.t > 1.2) streaks.splice(i, 1); }
    for (let i = waves.length - 1; i >= 0; i--) { waves[i].r += dt * 700; waves[i].a -= dt * 0.9; if (waves[i].a <= 0) waves.splice(i, 1); }
    updHub(dt); updJelly(dt);
    if (wantOrbit && planets.length && E.time > 0) { wantOrbit = false; naut = newOrbiter(28); car = newOrbiter(48); }
    // events
    evT -= dt; if (evT < 0) { evT = U.rand(12, 25); startEvent(); }
    if (quasar) { quasar.t += dt; if (quasar.t > quasar.dur) quasar = null; }
    if (shuttle) { shuttle.t += dt; shuttle.v = Math.min(260, shuttle.v + 40 * dt * (1 + shuttle.t)); shuttle.x += Math.cos(shuttle.a) * shuttle.v * dt; shuttle.y += Math.sin(shuttle.a) * shuttle.v * dt; shuttle.a += 0.05 * dt; if (shuttle.x < -200 || shuttle.x > W + 200 || shuttle.y < -200 || shuttle.y > H + 200) shuttle = null; }
    if (station) { station.x += station.vx * dt; station.rot += station.vr * dt; if (station.x > W + 160) station = null; }
    if (naut) { naut.rot += 0.25 * dt; if (!updOrbiter(naut, dt, ['Houston, I locked myself out', 'I only went out for snacks', 'lap four. still no sign of my ship.'])) naut = null; }
    if (comet) { const c = comet; c.x += c.vx * dt; c.y += c.vy * dt;
      // it sheds glowing dust: puffs drift back along the tail, spread, cool from gold to violet and fade
      c.emit += dt * 46; while (c.emit >= 1) { c.emit--; const a = Math.atan2(c.vy, c.vx) + Math.PI + U.rand(-0.35, 0.35), v = U.rand(10, 34); c.parts.push({ x: c.x, y: c.y, vx: Math.cos(a) * v + U.rand(-6, 6), vy: Math.sin(a) * v + U.rand(-6, 6) - 4, t: 0, life: U.rand(2.4, 4.2), s: U.rand(3, 7) }); }
      for (let i = c.parts.length - 1; i >= 0; i--) { const q = c.parts[i]; q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 1 - dt * 0.3; q.vy *= 1 - dt * 0.3; if (q.t > q.life) c.parts.splice(i, 1); }
      if (c.x > W + 600 || c.y > H + 600) comet = null; }
    if (car) { if (updOrbiter(car, dt, ['do not panic. bring a towel.', 'still under warranty', 'circling for parking since 2018'])) car.rot = car.a + Math.PI / 2; else car = null; }
  }

  // ------------------------------------------------------------ big event: the cosmic jellyfish
  // Drawn behind the planets (which hold the icons), so it can drift anywhere without covering an icon.
  const JELLY_SECONDS = 28;
  function updJelly(dt) {
    jellyT -= dt;
    if (!jelly && jellyT < 0) { jellyT = U.rand(160, 240); const W = E.w, H = E.h, R = Math.min(W, H) * 0.17, fromLeft = Math.random() < 0.5;
      const x0 = fromLeft ? -R : W + R, y0 = H * U.rand(0.35, 0.65), x1 = fromLeft ? W + R * 5 : -R * 5, y1 = y0 + H * U.rand(-0.14, 0.14);
      jelly = { x: x0, y: y0, a: Math.atan2(y1 - y0, x1 - x0), R, ph: 0, t: 0, hue: U.pick([[190, 300], [280, 330], [170, 220]]), tent: Array.from({ length: 11 }, (_, i) => ({ o: (i / 10 - 0.5) * 1.6, L: U.rand(2.4, 3.6), ph: Math.random() * 6 })), dust: [] };
      if (quipCool < 0) { E.say(W / 2, H * 0.25, U.pick(['Is that a JELLYFISH? In SPACE? Nobody touch the tentacles.', 'Houston, we have a... wobble.', 'Biggest jellyfish ever recorded. Also the only one.']), 3); quipCool = 8; } }
    const j = jelly; if (!j) return; j.t += dt; j.ph += dt * 1.1;
    const push = 0.25 + Math.max(0, Math.sin(j.ph)) * 1.2, v = (E.w + j.R * 6) / (JELLY_SECONDS * 0.63); // 0.63 = average of the pulsing push
    j.x += Math.cos(j.a) * v * push * dt; j.y += Math.sin(j.a) * v * push * dt;
    if (Math.random() < dt * 14) { const a = Math.random() * TAU, d = j.R * U.rand(1.4, 2.6); j.dust.push({ x: j.x + Math.cos(a) * d, y: j.y + Math.sin(a) * d, t: 0 }); }
    for (let i = j.dust.length - 1; i >= 0; i--) { const s = j.dust[i]; s.t += dt; s.x += (j.x - s.x) * dt * 0.8; s.y += (j.y - s.y) * dt * 0.8; if (s.t > 2.5) j.dust.splice(i, 1); }
    if (j.x < -j.R * 5 || j.x > E.w + j.R * 5 || j.t > 60) jelly = null; // gone once the last tentacle has left
  }
  function drawJelly(g, j, t) {
    const R = j.R, pulse = Math.sin(j.ph), sx = 1 + pulse * 0.08, sy = 1 - pulse * 0.1, [h1, h2] = j.hue;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const s of j.dust) { const a = Math.min(1, s.t) * (1 - s.t / 2.5); g.fillStyle = `rgba(255,255,255,${0.8 * a})`; g.fillRect(s.x, s.y, 2, 2); }
    g.translate(j.x, j.y); g.rotate(j.a + Math.PI / 2); // local: bell points to -y (the direction of travel), tentacles trail to +y
    // tentacles: long thin ribbons that ripple back from the rim
    for (const tn of j.tent) { const bx = tn.o * R * 0.95, L = tn.L * R; g.strokeStyle = U.hsl(h1, 90, 70, 0.22); g.lineWidth = 2.2; g.beginPath(); g.moveTo(bx, R * 0.15);
      for (let k = 1; k <= 20; k++) { const u = k / 20; g.lineTo(bx * (1 - u * 0.4) + Math.sin(t * 1.3 + tn.ph + u * 6) * 22 * u + Math.sin(j.ph - u * 3) * 10 * u, R * 0.15 + u * L); } g.stroke(); }
    // frilly oral arms
    // oral arms: four frilly translucent curtains that ripple down from the centre
    for (let k = 0; k < 4; k++) { const bx = (k / 3 - 0.5) * R * 0.42, L = R * (1.5 + (k % 2) * 0.3), sw = (u) => Math.sin(t * 1.4 + k * 1.3 + u * 4) * R * 0.12 * u;
      const ln = [], rn = []; for (let q = 0; q <= 16; q++) { const u = q / 16, w = R * 0.09 * (1 - u * 0.6), fr = Math.sin(u * 40 + t * 3 + k) * R * 0.025 * u; const x = bx + sw(u), y = R * 0.1 + u * L; ln.push([x - w - fr, y]); rn.push([x + w + fr, y]); }
      g.fillStyle = U.hsl(h2, 90, 70, 0.16); g.beginPath(); ln.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = rn.length - 1; i >= 0; i--) g.lineTo(rn[i][0], rn[i][1]); g.closePath(); g.fill();
      g.strokeStyle = U.hsl(h2, 100, 80, 0.3); g.lineWidth = 1.2; g.beginPath(); ln.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.beginPath(); rn.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
    // the bell
    g.save(); g.scale(sx, sy);
    const bell = () => { g.beginPath(); g.moveTo(-R, R * 0.12); g.bezierCurveTo(-R * 1.05, -R * 0.9, R * 1.05, -R * 0.9, R, R * 0.12); for (let k = 8; k >= 0; k--) { const x = -R + (k / 8) * 2 * R; g.quadraticCurveTo(x + R / 8, R * 0.3, x, R * 0.12); } g.closePath(); };
    const gr = g.createRadialGradient(0, -R * 0.2, R * 0.1, 0, -R * 0.1, R * 1.1); gr.addColorStop(0, U.hsl(h2, 90, 70, 0.32)); gr.addColorStop(0.6, U.hsl(h1, 90, 55, 0.2)); gr.addColorStop(1, U.hsl(h1, 90, 60, 0.05)); g.fillStyle = gr; bell(); g.fill();
    g.strokeStyle = U.hsl(h1, 100, 80, 0.5); g.lineWidth = 2.5; bell(); g.stroke();
    // inner organs: four glowing petals + radial canals
    // four glowing horseshoe gonads (like a moon jelly), seen through the bell
    for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + 0.785 + t * 0.05, cx = Math.cos(a) * R * 0.2, cy = -R * 0.32 + Math.sin(a) * R * 0.13; g.strokeStyle = U.hsl(h2, 100, 72, 0.5 + 0.15 * Math.sin(t * 2 + k)); g.lineWidth = R * 0.045; g.beginPath(); g.ellipse(cx, cy, R * 0.12, R * 0.07, a, 0.5, TAU - 0.5); g.stroke(); g.strokeStyle = U.hsl(h2, 100, 90, 0.35); g.lineWidth = R * 0.015; g.stroke(); }
    g.fillStyle = U.hsl(h1, 100, 88, 0.12); U.ellipse(g, -R * 0.35, -R * 0.5, R * 0.3, R * 0.12, -0.4); g.fill(); // sheen on the bell
    g.strokeStyle = U.hsl(h1, 100, 85, 0.2); g.lineWidth = 1.2; for (let k = 0; k < 12; k++) { const x = -R * 0.9 + k * R * 1.8 / 11; g.beginPath(); g.moveTo(0, -R * 0.32); g.quadraticCurveTo(x * 0.6, -R * 0.5, x, R * 0.1); g.stroke(); }
    // rim lights that chase round
    for (let k = 0; k < 16; k++) { const x = -R + (k / 15) * 2 * R, on = 0.5 + 0.5 * Math.sin(t * 4 - k * 0.6); U.glow(g, x, R * 0.15, 10, `rgba(200,240,255,A)`, 0.5 * on); }
    g.restore();
    U.glow(g, 0, -R * 0.25, R * 1.3, `rgba(140,120,255,A)`, 0.12 + 0.05 * pulse);
    g.restore();
  }
  // moons and satellites on faint circular tracks
  // a tilted, flattened orbit: drawn before the planets, so whatever crosses the disc is hidden BEHIND it
  function orbitPos(p, o, a) {
    const rx = p.R * 1.18 + o.d, x = Math.cos(a) * rx, y = Math.sin(a) * rx * 0.3, c = Math.cos(o.tilt), s = Math.sin(o.tilt);
    return { x: p.cx + x * c - y * s, y: p.cy + x * s + y * c, k: 1 + Math.sin(a) * 0.14 };
  }
  function drawOrbits(g, t) {
    for (const p of planets) {
      if (!p.moons || p.grow < 0.5) continue;
      g.lineWidth = 1; g.strokeStyle = 'rgba(190,205,255,.13)';
      for (const mo of p.moons) { const rx = p.R * 1.18 + mo.d; g.beginPath(); g.ellipse(p.cx, p.cy, rx, rx * 0.3, mo.tilt, 0, TAU); g.stroke(); }
      for (const mo of p.moons) { const q = orbitPos(p, mo, t * mo.sp + mo.ph), r = mo.r * q.k; g.fillStyle = mo.c; U.circle(g, q.x, q.y, r); g.fill(); g.fillStyle = 'rgba(0,0,20,.45)'; g.beginPath(); g.arc(q.x, q.y, r, -0.6, 2.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; U.circle(g, q.x - r * 0.35, q.y - r * 0.35, r * 0.35); g.fill(); }
      for (const o of p.sats) {
        const q = orbitPos(p, o, t * o.sp + o.ph);
        if (o.big) { SpaceArt.habitat(g, q.x, q.y, 9 * q.k, o.tilt, p.lights); continue; }
        g.save(); g.translate(q.x, q.y); g.rotate(o.tilt); g.scale(q.k, q.k); g.fillStyle = '#9aa3b2'; g.fillRect(-12, -0.7, 24, 1.4); g.fillStyle = '#3a7bff'; g.fillRect(-14, -3.5, 9, 7); g.fillRect(5, -3.5, 9, 7); g.fillStyle = '#e9edf5'; g.fillRect(-3.5, -4.5, 7, 9); g.fillStyle = Math.sin(t * 4 + o.ph) > 0.6 ? '#ff5a5a' : '#7a2630'; U.circle(g, 0, -6, 1.6); g.fill(); g.restore();
      }
    }
  }
  // far away: small and a little faint, the whole field slowly rocking while charges run along its loops
  function drawPulsar(g, t) {
    const k = 0.4;
    g.save(); g.translate(pulsar.x, pulsar.y); g.scale(k, k); g.rotate(-0.35 + Math.sin(t * 0.22) * 0.14); g.globalAlpha = 0.8;
    g.save(); g.rotate(-Math.PI / 2); for (let i = 0; i < 2; i++) { g.drawImage(pulsarSpr.jet, 8, -22, 150, 44); g.rotate(Math.PI); } g.restore();
    g.globalCompositeOperation = 'source-over'; g.drawImage(pulsarSpr.body, -180, -110, 360, 220);
    g.fillStyle = '#e1fffa';
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const q = SpaceArt.fieldPoint(i, s, (t * (0.22 - i * 0.03) + i * 0.27 + (s > 0 ? 0 : 0.5)) % 1); g.globalAlpha = 0.9 * q.a; U.circle(g, q.x, q.y, 3.2); g.fill(); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'lighter'; U.glow(g, 0, 0, 30 + Math.sin(t * 5) * 7, 'rgba(180,255,240,A)', 0.6);
    g.restore();
  }
  function drawQuasar(g, q, t) {
    if (!quasarSpr) quasarSpr = SpaceArt.quasar();
    // it ignites, it doesn't pop: a point of light swells first, then the disk spins up from small and the jets punch
    // out of the core; at the end the jets pull back in, the disk winds down and the core fades to a spark
    const sm = (v) => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
    const out = sm((q.dur - q.t) / 4), grow = sm((q.t - 0.6) / 3.4) * out, jl = sm((q.t - 2.2) / 2.6) * sm((q.dur - q.t - 1) / 2.5), spark = sm(q.t / 1.2) * (1 - sm((q.t - 2.5) / 2)) + sm((q.dur - q.t) / 1.5) * (1 - out);
    const k = Math.max(0.001, grow), s = Math.min(0.85, E.h / 1250), S = quasarSpr;
    if (spark > 0.01) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, q.x, q.y, 60 * s + 60 * s * spark, 'rgba(220,200,255,A)', 0.8 * spark); U.glow(g, q.x, q.y, 14 * s, 'rgba(255,255,255,A)', spark); g.strokeStyle = `rgba(230,220,255,${0.6 * spark})`; g.lineWidth = 1.2; const L = 70 * s * spark; g.beginPath(); g.moveTo(q.x - L, q.y); g.lineTo(q.x + L, q.y); g.moveTo(q.x, q.y - L * 0.6); g.lineTo(q.x, q.y + L * 0.6); g.stroke(); g.restore(); }
    if (grow < 0.01) return;
    const jet = (d) => { // d = 1 up, -1 down; blobs of matter stream outwards
      if (jl < 0.01) return; g.save(); g.scale(1, d); g.globalCompositeOperation = 'source-over'; g.drawImage(S.jet, -40, -330 * jl, 80, 330 * jl); g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 3; i++) { const f = (t * 0.35 + i / 3) % 1; U.glow(g, 0, -f * 290 * jl, 6 + f * 12, 'rgba(205,170,255,A)', jl * (1 - f) * 0.8); }
      g.restore();
    };
    g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.scale(s, s); g.globalAlpha = k;
    jet(1); // the far jet goes behind the galaxy
    g.globalAlpha = k; g.globalCompositeOperation = 'source-over';
    g.save(); g.scale(grow, 0.46 * grow); g.rotate(t * 0.06 + (1 - grow) * 2.5); g.drawImage(S.disk, -270, -270, 540, 540); g.restore(); // spins up as it grows
    const pulse = (0.35 + 0.65 * grow) * (1 + Math.sin(t * 3) * 0.07);
    g.drawImage(S.core, -150 * pulse, -150 * pulse, 300 * pulse, 300 * pulse);
    g.globalAlpha = k; jet(-1);
    g.restore();
  }
  function draw(g) {
    const t = E.time, m = E.mouse, W = E.w, H = E.h;
    g.drawImage(bg, 0, 0, W, H);
    const px = m.power > 0.1 ? (W / 2 - m.x) * 0.01 : 0;
    for (const s of stars) { g.globalAlpha = 0.45 + 0.55 * Math.sin(t * s.sp + s.ph); g.fillStyle = s.c; g.fillRect(s.x + px * s.par, s.y, s.s, s.s); } g.globalAlpha = 1;
    drawSun(g, t);
    g.globalCompositeOperation = 'lighter';
    for (const f of flares) { const tw = 0.75 + 0.25 * Math.sin(t * 1.3 + f.ph), L = 26 * f.s * tw; U.glow(g, f.x, f.y, 14 * f.s, `rgba(${f.c},A)`, 0.8); g.strokeStyle = `rgba(${f.c},.55)`; g.lineWidth = 1; g.beginPath(); g.moveTo(f.x - L, f.y); g.lineTo(f.x + L, f.y); g.moveTo(f.x, f.y - L); g.lineTo(f.x, f.y + L); g.stroke(); g.fillStyle = '#fff'; U.circle(g, f.x, f.y, 1.4 * f.s); g.fill(); }
    drawPulsar(g, t);
    if (quasar) drawQuasar(g, quasar, t);
    g.globalCompositeOperation = 'source-over';
    for (const b of belt) { const x = b.u, y = b.cy + (x - E.w / 2) * Math.tan(b.a) + b.off; g.fillStyle = '#7e746c'; g.save(); g.translate(x, y); g.rotate(b.rot); g.fillRect(-b.r, -b.r * 0.7, b.r * 2, b.r * 1.4); g.fillStyle = '#a89d93'; g.fillRect(-b.r, -b.r * 0.7, b.r, b.r * 0.7); g.restore(); }
    for (const c of streaks) { const a = 1 - c.t / 1.2, gr = g.createLinearGradient(c.x, c.y, c.x - c.vx * 0.25, c.y - c.vy * 0.25); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x - c.vx * 0.25, c.y - c.vy * 0.25); g.stroke(); }
    if (comet) { const c = comet, d = Math.hypot(c.vx, c.vy), ux = c.vx / d, uy = c.vy / d;
      // dust tail (curved, yellowish) and ion tail (straight, blue)
      g.globalCompositeOperation = 'lighter';
      // the shed dust (a smoke trail that lingers after the comet has gone by), then a broad curved dust tail in soft
      // overlapping puffs, a long straight ion tail as a tapering sheaf of fine streaks, and a bright coma
      for (const q of c.parts) { const f = q.t / q.life, col = f < 0.4 ? 'rgba(255,214,150,A)' : 'rgba(190,160,255,A)'; U.glow(g, q.x, q.y, q.s + f * 22, col, 0.28 * (1 - f) * Math.min(1, q.t * 4)); }
      for (let i = 0; i < 22; i++) { const f = i / 22, x = c.x - ux * f * 300 + uy * f * f * 90, y = c.y - uy * f * 300 - ux * f * f * 90; U.glow(g, x, y, 8 + f * 40, 'rgba(255,226,170,A)', 0.3 * (1 - f) * (1 - f)); }
      g.lineCap = 'round'; for (const [off, a, L] of [[0, 0.5, 420], [-3, 0.28, 360], [3, 0.28, 380], [-6, 0.14, 300], [6, 0.14, 320]]) { g.lineWidth = 1.6; const x0 = c.x + uy * off * 0.3, y0 = c.y - ux * off * 0.3, x1 = c.x - ux * L + uy * off * 4, y1 = c.y - uy * L - ux * off * 4; for (let k = 0; k < 6; k++) { g.strokeStyle = `rgba(140,200,255,${a * (1 - k / 6)})`; g.beginPath(); g.moveTo(U.lerp(x0, x1, k / 6), U.lerp(y0, y1, k / 6)); g.lineTo(U.lerp(x0, x1, (k + 1) / 6), U.lerp(y0, y1, (k + 1) / 6)); g.stroke(); } }
      U.glow(g, c.x, c.y, 34, 'rgba(170,225,255,A)', 0.55); U.glow(g, c.x, c.y, 16, 'rgba(235,250,255,A)', 1); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; U.circle(g, c.x, c.y, 3.2); g.fill(); }
    if (station) drawStation(g, station, t);
    if (jelly) drawJelly(g, jelly, t);
    drawOrbits(g, t);
    if (naut) { g.globalAlpha = naut.alpha; drawNaut(g, naut, t); g.globalAlpha = 1; }
    if (car) { g.globalAlpha = car.alpha; drawCar(g, car, t); g.globalAlpha = 1; }
    for (const u of ufos) if (u.state !== 'beam') drawUfo(g, u); // ships pass BEHIND other planets, never over icons
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    drawHub(g, t);
    for (const r of rocks) { g.save(); g.translate(r.x, r.y); g.rotate(r.rot); U.blob(g, 0, 0, r.r, r.seed, 0.3, 9); g.fillStyle = '#8a7f76'; g.fill(); U.blob(g, -r.r * 0.2, -r.r * 0.2, r.r * 0.6, r.seed + 1, 0.3, 8); g.fillStyle = '#b0a59b'; g.fill(); g.restore(); }
    if (shuttle) { const s = shuttle; g.save(); g.translate(s.x, s.y); g.rotate(s.a + Math.PI / 2); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) U.glow(g, (Math.random() - 0.5) * 6, 40 + i * 12, 14 + i * 4, 'rgba(255,170,60,A)', 0.5 - i * 0.07); g.globalCompositeOperation = 'source-over'; g.drawImage(shuttleSpr, -60, -60); g.restore(); }
    for (const u of ufos) if (u.state === 'beam') drawUfo(g, u);
    for (const w of waves) { g.strokeStyle = `hsla(${(w.r * 0.8) % 360},100%,70%,${w.a})`; g.lineWidth = 8 * w.a; U.circle(g, w.x, w.y, Math.max(1, w.r)); g.stroke(); }
    // the cursor is a small black hole pulling spiral streams of matter in
    if (m.power > 0.05) {
      const p = m.power, R = 13 * p, size = 140 * p;
      g.save(); g.translate(m.x, m.y);
      g.save(); g.scale(1, 0.62); g.rotate(-t * 2.2); g.drawImage(swirlSpr, -size / 2, -size / 2, size, size); g.restore();
      g.fillStyle = '#05010f'; U.circle(g, 0, 0, R); g.fill(); g.strokeStyle = 'rgba(225,215,255,.9)'; g.lineWidth = 1.5; U.circle(g, 0, 0, R + 1); g.stroke(); g.restore();
    }
  }
  function click(x, y) { waves.push({ x, y, r: 10, a: 1 }, { x, y, r: -30, a: 1 }); for (const r of rocks) { const dx = r.x - x, dy = r.y - y, d = Math.hypot(dx, dy) || 1; if (d < 500) { r.vx += (dx / d) * 220; r.vy += (dy / d) * 220; } } E.say(x, y, U.pick(['BOOM. (silently. it is space.)', 'big bang 2.0, now with fewer bugs', 'a star just retired, loudly']), 2); }
  return { dbg: () => ({ hub, planets, jelly, sun, ufos, naut, car, summon(k) { if (k === 'jelly') jellyT = 0; if (k === 'orbit') wantOrbit = true; if (k === 'quasar') quasar = { ...openSky(), t: 0, dur: 22, a: -0.4 }; if (k === 'comet') comet = { x: -100, y: E.h * 0.2, vx: 70, vy: 22, parts: [], emit: 0 }; } }), update, draw, click, resize() { init(); terrain.tick(); hubKey = ''; hubDone = ''; } };
};

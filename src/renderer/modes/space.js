'use strict';
// SPACE - each GROUP of icons is one perfectly round, 3D-shaded planet (gas giant, ocean world, lava, ice, candy,
// toxic) with a thin atmosphere rim, moons and satellites. Behind: a deep starfield with flaring stars, nebulae,
// spiral galaxies, a distant sun, a pulsar sweeping its beams, an asteroid belt. Events: a quasar ignites, a shuttle launches
// from a planet, a space station drifts by, an astronaut floats past, a comet with twin tails, a red convertible
// in orbit, UFOs abducting cows. Cursor = black hole, click = supernova.
// Big event: a cosmic jellyfish the size of a planet drifts through the far background - a pulsing, glowing bell with
// nebula-coloured innards and long trailing tentacles - feeding on stardust as it goes.
Modes.space = function (E) {
  const TAU = U.TAU;
  let bg = null, bgKey = '', stars = [], flares = [], rocks = [], belt = [], ufos = [], streaks = [], waves = [], planets = [], streakT = 6, quipCool = 5;
  let jelly = null, jellyT = 70, quasar = null, shuttle = null, station = null, naut = null, comet = null, car = null, evT = 12, pulsar = null;
  const PLANETS = [
    { n: 'gas', base: '#e9a25a', bands: ['#f6d29a', '#c9733f', '#ffe7bf', '#b85d34', '#f0b978'], ring: '#e8cfa0', atm: '255,200,140' },
    { n: 'ocean', base: '#1f6fd1', atm: '120,190,255' },
    { n: 'lava', base: '#3a1210', atm: '255,110,50' },
    { n: 'ice', base: '#9fdcf2', bands: ['#d7f3ff', '#7cc4e6', '#eafaff', '#8fd2ee'], ring: '#d4f2ff', atm: '170,235,255' },
    { n: 'candy', base: '#ff7fbf', bands: ['#ffc2e1', '#c66bff', '#ffe3f1', '#ff9fd0', '#9d6bff'], ring: '#ffd3ee', atm: '255,150,220' },
    { n: 'toxic', base: '#7bd23a', bands: ['#c7f57a', '#4f9e25', '#e4ff9e', '#6cc232'], atm: '170,255,120' }
  ];

  // ------------------------------------------------------------ backdrop: nebulae, galaxies, belt
  const galaxy = (seed, hue) => U.cache(260, 260, (g) => { g.translate(130, 130); const r = U.rng(seed);
    U.glow(g, 0, 0, 120, `hsla(${hue},80%,70%,A)`, 0.25); U.glow(g, 0, 0, 30, 'rgba(255,245,220,A)', 0.9);
    for (let arm = 0; arm < 2; arm++) for (let i = 0; i < 420; i++) { const f = r(), a = arm * Math.PI + f * 5.2 + (r() - 0.5) * 0.5, d = 8 + f * 110 + (r() - 0.5) * 12; g.fillStyle = `hsla(${hue + (r() - 0.5) * 60},70%,${70 + r() * 25}%,${0.15 + r() * 0.5 * (1 - f)})`; g.fillRect(Math.cos(a) * d, Math.sin(a) * d * 0.45, 1.4, 1.4); } });
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h;
    bg = U.cache(W, H, (g) => {
      g.fillStyle = '#05031a'; g.fillRect(0, 0, W, H); const r = U.rng(31), cols = ['255,60,190', '60,140,255', '150,70,255', '40,220,200', '255,140,60'];
      for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H, rad = 140 + r() * 320, c = cols[i % 5], l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, `rgba(${c},.22)`); l.addColorStop(0.6, `rgba(${c},.07)`); l.addColorStop(1, `rgba(${c},0)`); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      // dust lanes
      for (let i = 0; i < 12; i++) { const x = r() * W, y = r() * H, rad = 90 + r() * 200, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, 'rgba(2,0,10,.45)'); l.addColorStop(1, 'rgba(2,0,10,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      // dim star dust
      for (let i = 0; i < W * H / 260; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.35})`; g.fillRect(r() * W, r() * H, 1, 1); }
      for (let i = 0; i < 3; i++) { const x = r() * W, y = r() * H, s = 0.5 + r() * 0.7; g.save(); g.translate(x, y); g.rotate(r() * TAU); g.scale(s, s); g.globalAlpha = 0.55; g.drawImage(galaxy(i + 5, [210, 300, 30][i]), -130, -130); g.restore(); }
    });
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
    ufos = [0, 1].map((i) => ({ x: r() * W, y: r() * H, tx: r() * W, ty: r() * H, state: 'fly', t: 0, wait: 8 + i * 8, planet: null, cow: 0 }));
    streaks = []; quasar = shuttle = station = naut = comet = car = null; evT = 10;
  }
  init();

  // ------------------------------------------------------------ planets (cached into terrain)
  function build(g, icons) {
    planets = U.roundGroups(icons, 135, 30, 66);
    for (const p of planets) {
      const P = PLANETS[p.seed % PLANETS.length], r = U.rng(p.seed), R = p.R * U.outCubic(U.clamp(p.grow, 0, 1)); if (R < 3) continue;
      const cx = p.cx, cy = p.cy, tilt = (r() - 0.5) * 0.7;
      p.P = P; p.tilt = tilt; p.ring = !!P.ring && p.n <= 2 && r() < 0.8;
      p.moons = [{ d: p.R * 1.25 + 30, sp: 0.3 + r() * 0.3, ph: r() * TAU, r: 6 + r() * 6, c: ['#cdc7da', '#d9b38c', '#a9b8c9'][(r() * 3) | 0] }]; if (r() > 0.5) p.moons.push({ d: p.R * 1.5 + 50, sp: -(0.18 + r() * 0.2), ph: r() * TAU, r: 4 + r() * 3, c: '#e6b98a' });
      p.sat = r() > 0.4;
      const ringBack = () => { g.save(); g.translate(cx, cy); g.rotate(tilt - 0.3); for (const [k, w, a] of [[1.55, R * 0.18, 0.55], [1.85, R * 0.08, 0.35]]) { g.strokeStyle = P.ring; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, R * k, R * k * 0.28, 0, Math.PI, TAU); g.stroke(); } g.restore(); };
      const ringFront = () => { g.save(); g.translate(cx, cy); g.rotate(tilt - 0.3); for (const [k, w, a] of [[1.55, R * 0.18, 0.75], [1.85, R * 0.08, 0.5]]) { g.strokeStyle = P.ring; g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.ellipse(0, 0, R * k, R * k * 0.28, 0, 0, Math.PI); g.stroke(); } g.restore(); };
      if (p.ring) ringBack();
      // atmosphere: thin soft rim, NOT a blurry halo
      const at = g.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.1); at.addColorStop(0, `rgba(${P.atm},.55)`); at.addColorStop(1, `rgba(${P.atm},0)`); g.fillStyle = at; U.circle(g, cx, cy, R * 1.1); g.fill();
      g.save(); U.circle(g, cx, cy, R); g.clip();
      g.fillStyle = P.base; g.fillRect(cx - R, cy - R, R * 2, R * 2);
      g.save(); g.translate(cx, cy); g.rotate(tilt);
      if (P.bands) { let y = -R; while (y < R) { const h = R * (0.06 + r() * 0.16); g.fillStyle = P.bands[(r() * P.bands.length) | 0]; g.globalAlpha = 0.55 + r() * 0.4; g.beginPath(); for (let x = -R; x <= R; x += R / 12) g.lineTo(x, y + Math.sin(x * 0.04 + y) * h * 0.25); for (let x = R; x >= -R; x -= R / 12) g.lineTo(x, y + h + Math.sin(x * 0.05 + y * 2) * h * 0.25); g.fill(); y += h * (0.7 + r() * 0.6); }
        g.globalAlpha = 1; if (P.n === 'gas') { g.fillStyle = '#c5502e'; U.ellipse(g, R * 0.25, R * 0.3, R * 0.16, R * 0.09); g.fill(); g.fillStyle = '#e57b52'; U.ellipse(g, R * 0.25, R * 0.3, R * 0.1, R * 0.05); g.fill(); } }
      else if (P.n === 'ocean') { for (let i = 0; i < 6; i++) { g.fillStyle = ['#3c9a4a', '#5fb35a', '#c9b47a'][i % 3]; U.blob(g, (r() - 0.5) * R * 1.6, (r() - 0.5) * R * 1.4, R * (0.18 + r() * 0.25), p.seed + i, 0.45, 16); g.fill(); } g.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 9; i++) { U.ellipse(g, (r() - 0.5) * R * 2, (r() - 0.5) * R * 1.8, R * (0.15 + r() * 0.3), R * 0.04, (r() - 0.5) * 0.4); g.fill(); } g.fillStyle = '#f4fbff'; U.ellipse(g, 0, -R * 0.95, R * 0.6, R * 0.15); g.fill(); }
      else if (P.n === 'lava') { g.strokeStyle = '#ff7a1a'; g.lineCap = 'round'; for (let i = 0; i < 14; i++) { let x = (r() - 0.5) * R * 2, y = (r() - 0.5) * R * 2; g.lineWidth = 1.5 + r() * 3; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * R * 0.35; y += (r() - 0.5) * R * 0.35; g.lineTo(x, y); } g.stroke(); } for (let i = 0; i < 5; i++) { const x = (r() - 0.5) * R * 1.4, y = (r() - 0.5) * R * 1.4; U.glow(g, x, y, R * 0.3, 'rgba(255,120,30,A)', 0.6); } }
      g.restore();
      // craters on rocky worlds
      if (P.n === 'lava' || P.n === 'ice' || P.n === 'toxic') for (let i = 0; i < 5 + p.n * 2; i++) { const a = r() * TAU, d = Math.sqrt(r()) * R * 0.9, cr = R * (0.04 + r() * 0.08), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d; g.fillStyle = 'rgba(0,0,0,.2)'; U.circle(g, x, y, cr); g.fill(); g.fillStyle = 'rgba(255,255,255,.15)'; U.circle(g, x - cr * 0.25, y - cr * 0.25, cr * 0.75); g.fill(); }
      // 3D: lit from the top-left, terminator into a dark night side
      const sh = g.createRadialGradient(cx - R * 0.45, cy - R * 0.5, R * 0.05, cx - R * 0.2, cy - R * 0.2, R * 1.45);
      sh.addColorStop(0, 'rgba(255,255,255,.35)'); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); sh.addColorStop(0.7, 'rgba(6,2,30,.35)'); sh.addColorStop(1, 'rgba(4,0,20,.85)');
      g.fillStyle = sh; g.fillRect(cx - R, cy - R, R * 2, R * 2);
      g.restore();
      // bright limb on the lit side
      g.strokeStyle = `rgba(${P.atm},.6)`; g.lineWidth = Math.max(1.5, R * 0.025); g.beginPath(); g.arc(cx, cy, R - 1, Math.PI * 0.95, Math.PI * 1.65); g.stroke();
      if (p.ring) ringFront();
    }
  }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ actors
  function drawUfo(g, u) {
    const t = E.time;
    if (u.state === 'beam' && u.planet) { const p = u.planet, gr = g.createLinearGradient(u.x, u.y, p.x, p.y); gr.addColorStop(0, 'rgba(150,255,170,.55)'); gr.addColorStop(1, 'rgba(150,255,170,.12)'); g.fillStyle = gr; g.beginPath(); g.moveTo(u.x - 8, u.y); g.lineTo(u.x + 8, u.y); const a = Math.atan2(p.y - u.y, p.x - u.x) + Math.PI / 2; g.lineTo(p.x + Math.cos(a) * 26, p.y + Math.sin(a) * 26); g.lineTo(p.x - Math.cos(a) * 26, p.y - Math.sin(a) * 26); g.fill();
      const cx = U.lerp(p.x, u.x, u.cow), cy = U.lerp(p.y, u.y, u.cow); g.save(); g.translate(cx, cy); g.rotate(u.cow * 8); const sc = 1 - u.cow * 0.6; g.scale(sc, sc); g.fillStyle = '#fff'; U.ellipse(g, 0, 0, 12, 7); g.fill(); g.fillStyle = '#222'; U.ellipse(g, -3, -1, 4, 3); g.fill(); U.ellipse(g, 4, 2, 3, 2.5); g.fill(); g.fillStyle = '#fff'; U.circle(g, 12, 0, 5); g.fill(); g.fillStyle = '#ffb3c1'; U.ellipse(g, 15, 0, 2.5, 3); g.fill(); g.restore(); }
    g.save(); g.translate(u.x, u.y); g.fillStyle = 'rgba(0,0,40,.35)'; U.ellipse(g, 9, 13, 26, 11); g.fill(); const gr = g.createLinearGradient(-24, -12, 24, 12); gr.addColorStop(0, '#e8eef8'); gr.addColorStop(1, '#8793ab'); g.fillStyle = gr; U.ellipse(g, 0, 0, 26, 17); g.fill(); g.strokeStyle = '#5a6580'; g.lineWidth = 1.5; U.ellipse(g, 0, 0, 26, 17); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t * 2.5; g.fillStyle = ['#ff3d71', '#ffd23f', '#3dff9a', '#3da8ff'][i % 4]; U.circle(g, Math.cos(a) * 20, Math.sin(a) * 13, 2.2); g.fill(); }
    const dm = g.createRadialGradient(-3, -3, 1, 0, 0, 11); dm.addColorStop(0, '#d8ffe9'); dm.addColorStop(1, '#2fd48a'); g.fillStyle = dm; U.circle(g, 0, 0, 10.5); g.fill(); g.fillStyle = '#1b5e3b'; U.ellipse(g, 0, -1, 3, 4); g.fill(); g.restore();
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
  let hub = null, hubKey = '', hubDone = '', hubStable = 0, ferry = null, ferryT = 10;
  function placeHub(dt) {
    const icons = E.icons.filter((i) => i.grow > 0.3);
    const key = E.w + 'x' + E.h + '|' + planets.map((p) => Math.round(p.cx / 20) + ',' + Math.round(p.cy / 20) + ',' + Math.round(p.R / 10)).join(';') + '|' + icons.length;
    if (key !== hubKey) { hubKey = key; hubStable = 0; return; } // wait until planets stop growing / moving
    hubStable += dt; if (hubStable < 0.8 || hubDone === key) return; hubDone = key;
    let best = null, bs = -1e9;
    for (let x = 220; x <= E.w - 220; x += 50) for (let y = 130; y <= E.h - 190; y += 50) {
      let s = 1e9;
      for (const p of planets) s = Math.min(s, Math.hypot((x - p.cx) * 0.8, y - p.cy) - p.R);
      for (const ic of icons) s = Math.min(s, Math.hypot((x - ic.cx) * 0.55, y - ic.cy) - 40);
      s = Math.min(s, 320) - Math.abs(y - E.h * 0.35) * 0.04;
      if (s > bs) { bs = s; best = [x, y]; }
    }
    if (!best) best = [E.w * 0.75, E.h * 0.3];
    if (!hub) hub = { x: best[0], y: best[1], tx: best[0], ty: best[1] }; else { hub.tx = best[0]; hub.ty = best[1]; }
  }
  // ------------------------------------------------------------ a distant sun
  // It sits in whatever patch of sky is farthest from the planets, the icons and the station, behind everything.
  let sun = null, sunSpr = null, sunKey = '';
  function placeSun() {
    if (!hub || sunKey === hubDone) return; sunKey = hubDone;
    const W = E.w, H = E.h, icons = E.icons.filter((i) => i.grow > 0.3);
    let best = null, r = 0;
    for (const size of [1, 0.7, 0.5]) { // a smaller, even more distant sun if the sky is crowded
    r = Math.min(W, H) * 0.045 * size; let bs = -1e9, room = -1e9;
    for (let x = r * 2.5; x <= W - r * 2.5; x += 40) for (let y = r * 2.5; y <= H - r * 3.5; y += 40) {
      let c = Math.hypot(x - hub.tx, y - hub.ty) - 260;
      for (const p of planets) c = Math.min(c, Math.hypot(x - p.cx, y - p.cy) - p.R);
      for (const ic of icons) c = Math.min(c, Math.hypot(x - ic.cx, y - ic.cy) - 60);
      const score = Math.min(c, r * 6) - y * 0.12; // enough room first, then high in the sky
      if (score > bs) { bs = score; best = { x, y }; room = c; }
    }
    if (room > r * 1.2) break;
    }
    if (!best) return;
    if (!sun || Math.hypot(sun.x - best.x, sun.y - best.y) > 4) sun = { x: best.x, y: best.y, r, a: 0 };
    if (!sunSpr || sunSpr.r !== r) {
      sunSpr = { r, c: U.sprite(Math.ceil(r * 9), (g) => {
        const halo = g.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 4.4); halo.addColorStop(0, 'rgba(255,214,130,.75)'); halo.addColorStop(0.12, 'rgba(255,170,70,.38)'); halo.addColorStop(0.45, 'rgba(255,120,50,.1)'); halo.addColorStop(1, 'rgba(255,100,40,0)'); g.fillStyle = halo; U.circle(g, 0, 0, r * 4.4); g.fill();
        const q = U.rng(77);
        g.lineCap = 'round'; for (let i = 0; i < 5; i++) { const an = q() * TAU, w = 0.16 + q() * 0.2, h = 1.22 + q() * 0.28; g.strokeStyle = 'rgba(255,140,60,.75)'; g.lineWidth = r * 0.05; g.beginPath(); g.moveTo(Math.cos(an - w) * r * 0.96, Math.sin(an - w) * r * 0.96); g.bezierCurveTo(Math.cos(an - w) * r * h, Math.sin(an - w) * r * h, Math.cos(an + w) * r * h, Math.sin(an + w) * r * h, Math.cos(an + w) * r * 0.96, Math.sin(an + w) * r * 0.96); g.stroke(); } // prominences
        const disc = g.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.1, 0, 0, r); disc.addColorStop(0, '#fffdf0'); disc.addColorStop(0.45, '#ffe69a'); disc.addColorStop(0.82, '#ffb347'); disc.addColorStop(1, '#f2762a'); g.fillStyle = disc; U.circle(g, 0, 0, r); g.fill();
        g.save(); U.circle(g, 0, 0, r); g.clip(); for (let i = 0; i < 90; i++) { const an = q() * TAU, d = Math.sqrt(q()) * r; g.fillStyle = i % 3 ? 'rgba(255,255,225,.22)' : 'rgba(232,110,30,.2)'; U.blob(g, Math.cos(an) * d, Math.sin(an) * d, r * (0.05 + q() * 0.09), i + 3, 0.45, 9); g.fill(); } g.restore(); // boiling surface
      }) };
    }
  }
  function drawSun(g, t) {
    if (!sun || !sunSpr) return; const { x, y, r } = sun, S = Math.ceil(r * 9);
    g.save(); g.globalAlpha = U.smooth(sun.a); g.translate(x, y);
    g.globalCompositeOperation = 'lighter'; // long faint streamers that turn very slowly and breathe
    for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + t * 0.015, L = r * (2.6 + (i % 3) * 0.8 + Math.sin(t * 0.5 + i * 2) * 0.35), w = r * (0.16 + (i % 2) * 0.1);
      const gr = g.createLinearGradient(Math.cos(an) * r, Math.sin(an) * r, Math.cos(an) * L, Math.sin(an) * L); gr.addColorStop(0, 'rgba(255,190,100,.28)'); gr.addColorStop(1, 'rgba(255,150,70,0)'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(Math.cos(an) * r - Math.sin(an) * w, Math.sin(an) * r + Math.cos(an) * w); g.lineTo(Math.cos(an) * L, Math.sin(an) * L); g.lineTo(Math.cos(an) * r + Math.sin(an) * w, Math.sin(an) * r - Math.cos(an) * w); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.drawImage(sunSpr.c, -S / 2, -S / 2, S, S);
    g.restore();
  }
  function updHub(dt) {
    placeHub(dt); if (!hub) return;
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
    g.save(); g.translate(h.x, h.y + Math.sin(t * 0.4) * 3); g.scale(1.3, 1.3);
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

  function startEvent() {
    const W = E.w, H = E.h, k = U.pick(['quasar', 'shuttle', 'station', 'naut', 'comet', 'car', 'shuttle', 'comet']);
    if (k === 'quasar' && !quasar) quasar = { x: U.rand(W * 0.1, W * 0.9), y: U.rand(H * 0.1, H * 0.9), t: 0, dur: 22, a: U.rand(0, TAU) };
    else if (k === 'shuttle' && !shuttle && planets.length) { const p = U.pick(planets), a = -Math.PI / 2 + U.rand(-0.6, 0.6); shuttle = { x: p.cx + Math.cos(a) * p.R, y: p.cy + Math.sin(a) * p.R, a, v: 0, t: 0 }; E.say(shuttle.x, shuttle.y - 30, U.pick(['Houston, we have a desktop', 'T-minus 3... 2... wait, my shoelace', 'liftoff! nobody touch anything.']), 2.5); }
    else if (k === 'station' && !station) station = { x: -120, y: U.rand(H * 0.1, H * 0.8), vx: 18, rot: U.rand(-0.3, 0.3), vr: 0.03 };
    else if (k === 'naut' && !naut) naut = { x: W + 40, y: U.rand(H * 0.15, H * 0.8), vx: -14, vy: U.rand(-4, 4), rot: 0, vr: 0.25, said: false };
    else if (k === 'comet' && !comet) comet = { x: -100, y: U.rand(0, H * 0.4), vx: U.rand(50, 80), vy: U.rand(10, 35) };
    else if (k === 'car' && !car) car = { x: -80, y: U.rand(H * 0.2, H * 0.8), vx: 30, rot: 0, said: false };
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
      u.t += dt;
      if (u.state === 'fly') { const dx = u.tx - u.x, dy = u.ty - u.y, d = Math.hypot(dx, dy) || 1; u.x += (dx / d) * 90 * dt; u.y += (dy / d) * 90 * dt; if (d < 15) { u.tx = U.rand(60, W - 60); u.ty = U.rand(60, H - 60); } u.wait -= dt; if (u.wait < 0 && planets.length) { const p = U.pick(planets); u.planet = { x: p.cx, y: p.cy - p.R * 0.6, top: p.cy - p.R - 60 }; u.px = p.cx; u.state = 'goto'; } }
      else if (u.state === 'goto') { const p = u.planet, dx = p.x - u.x, dy = p.top - u.y, d = Math.hypot(dx, dy) || 1; u.x += (dx / d) * 160 * dt; u.y += (dy / d) * 160 * dt; if (d < 8) { u.state = 'beam'; u.t = 0; u.cow = 0; E.say(u.x, u.y, U.pick(['take me to your leader. or your cow.', 'we come in peace. we leave with beef.', 'beep boop, cow acquired']), 3); } }
      else if (u.state === 'beam') { u.cow = Math.min(1, u.t / 3.2); if (u.cow >= 1) { u.state = 'fly'; u.wait = U.rand(14, 28); u.tx = U.rand(60, W - 60); u.ty = U.rand(60, H - 60); E.say(u.x, u.y, U.pick(['I did not sign up for space', 'moo means HELP in cow']), 2.2); } }
      if (m.power > 0.3) { const d = U.dist(u.x, u.y, m.x, m.y) || 1; if (d < 200) { u.x += ((m.x - u.x) / d) * 30 * dt; u.y += ((m.y - u.y) / d) * 30 * dt; } }
    }
    streakT -= dt; if (streakT < 0) { streakT = U.rand(5, 12); streaks.push({ x: U.rand(0, W * 0.6), y: U.rand(0, H * 0.5), vx: U.rand(380, 520), vy: U.rand(120, 220), t: 0 }); }
    for (let i = streaks.length - 1; i >= 0; i--) { const c = streaks[i]; c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.t > 1.2) streaks.splice(i, 1); }
    for (let i = waves.length - 1; i >= 0; i--) { waves[i].r += dt * 700; waves[i].a -= dt * 0.9; if (waves[i].a <= 0) waves.splice(i, 1); }
    updHub(dt); updJelly(dt);
    // events
    evT -= dt; if (evT < 0) { evT = U.rand(12, 25); startEvent(); }
    if (quasar) { quasar.t += dt; if (quasar.t > quasar.dur) quasar = null; }
    if (shuttle) { shuttle.t += dt; shuttle.v = Math.min(260, shuttle.v + 40 * dt * (1 + shuttle.t)); shuttle.x += Math.cos(shuttle.a) * shuttle.v * dt; shuttle.y += Math.sin(shuttle.a) * shuttle.v * dt; shuttle.a += 0.05 * dt; if (shuttle.x < -200 || shuttle.x > W + 200 || shuttle.y < -200 || shuttle.y > H + 200) shuttle = null; }
    if (station) { station.x += station.vx * dt; station.rot += station.vr * dt; if (station.x > W + 160) station = null; }
    if (naut) { naut.x += naut.vx * dt; naut.y += naut.vy * dt; naut.rot += naut.vr * dt; if (!naut.said && naut.x < W * 0.6) { naut.said = true; E.say(naut.x, naut.y - 30, U.pick(['Houston, I locked myself out', 'I only went out for snacks', 'has anyone seen my ship? it is white. and shaped like a ship.']), 3); } if (naut.x < -60) naut = null; }
    if (comet) { comet.x += comet.vx * dt; comet.y += comet.vy * dt; if (comet.x > W + 300 || comet.y > H + 300) comet = null; }
    if (car) { car.x += car.vx * dt; car.rot += 0.15 * dt; if (!car.said && car.x > W * 0.4) { car.said = true; E.say(car.x, car.y - 30, U.pick(['do not panic. bring a towel.', 'still under warranty', 'next exit: Mars, then nothing for ages']), 3); } if (car.x > W + 100) car = null; }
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
  function draw(g) {
    const t = E.time, m = E.mouse, W = E.w, H = E.h;
    g.drawImage(bg, 0, 0, W, H);
    const px = m.power > 0.1 ? (W / 2 - m.x) * 0.01 : 0;
    for (const s of stars) { g.globalAlpha = 0.45 + 0.55 * Math.sin(t * s.sp + s.ph); g.fillStyle = s.c; g.fillRect(s.x + px * s.par, s.y, s.s, s.s); } g.globalAlpha = 1;
    drawSun(g, t);
    g.globalCompositeOperation = 'lighter';
    for (const f of flares) { const tw = 0.75 + 0.25 * Math.sin(t * 1.3 + f.ph), L = 26 * f.s * tw; U.glow(g, f.x, f.y, 14 * f.s, `rgba(${f.c},A)`, 0.8); g.strokeStyle = `rgba(${f.c},.55)`; g.lineWidth = 1; g.beginPath(); g.moveTo(f.x - L, f.y); g.lineTo(f.x + L, f.y); g.moveTo(f.x, f.y - L); g.lineTo(f.x, f.y + L); g.stroke(); g.fillStyle = '#fff'; U.circle(g, f.x, f.y, 1.4 * f.s); g.fill(); }
    // pulsar: two sweeping beams
    { const a = t * 2.2, L = 180; g.save(); g.translate(pulsar.x, pulsar.y); for (const s of [0, Math.PI]) { g.rotate(s); const gr = g.createLinearGradient(0, 0, L, 0); gr.addColorStop(0, 'rgba(160,200,255,.35)'); gr.addColorStop(1, 'rgba(160,200,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * L - Math.sin(a) * 8, Math.sin(a) * L + Math.cos(a) * 8); g.lineTo(Math.cos(a) * L + Math.sin(a) * 8, Math.sin(a) * L - Math.cos(a) * 8); g.fill(); } g.restore(); U.glow(g, pulsar.x, pulsar.y, 14, 'rgba(190,220,255,A)', 0.9); }
    if (quasar) { const q = quasar, k = Math.min(1, q.t / 3, (q.dur - q.t) / 3); g.save(); g.translate(q.x, q.y); g.rotate(q.a); g.globalAlpha = k;
      for (const d of [1, -1]) { const gr = g.createLinearGradient(0, 0, 0, d * 260); gr.addColorStop(0, 'rgba(170,210,255,.9)'); gr.addColorStop(1, 'rgba(120,120,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-3, 0); g.lineTo(3, 0); g.lineTo(10, d * 260); g.lineTo(-10, d * 260); g.fill(); }
      g.save(); g.scale(1, 0.25); U.glow(g, 0, 0, 70, 'rgba(255,170,90,A)', 0.9); g.restore(); U.glow(g, 0, 0, 26, 'rgba(255,255,255,A)', 1); g.restore(); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'source-over';
    for (const b of belt) { const x = b.u, y = b.cy + (x - E.w / 2) * Math.tan(b.a) + b.off; g.fillStyle = '#7e746c'; g.save(); g.translate(x, y); g.rotate(b.rot); g.fillRect(-b.r, -b.r * 0.7, b.r * 2, b.r * 1.4); g.fillStyle = '#a89d93'; g.fillRect(-b.r, -b.r * 0.7, b.r, b.r * 0.7); g.restore(); }
    for (const c of streaks) { const a = 1 - c.t / 1.2, gr = g.createLinearGradient(c.x, c.y, c.x - c.vx * 0.25, c.y - c.vy * 0.25); gr.addColorStop(0, `rgba(255,255,255,${a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.strokeStyle = gr; g.lineWidth = 2; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x - c.vx * 0.25, c.y - c.vy * 0.25); g.stroke(); }
    if (comet) { const c = comet, d = Math.hypot(c.vx, c.vy), ux = c.vx / d, uy = c.vy / d;
      // dust tail (curved, yellowish) and ion tail (straight, blue)
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 30; i++) { const f = i / 30, x = c.x - ux * f * 260 + uy * f * f * 70, y = c.y - uy * f * 260 - ux * f * f * 70; U.glow(g, x, y, 10 + f * 30, 'rgba(255,220,160,A)', 0.35 * (1 - f)); }
      const gr = g.createLinearGradient(c.x, c.y, c.x - ux * 340, c.y - uy * 340); gr.addColorStop(0, 'rgba(120,190,255,.7)'); gr.addColorStop(1, 'rgba(120,190,255,0)'); g.strokeStyle = gr; g.lineWidth = 4; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x - ux * 340, c.y - uy * 340); g.stroke();
      U.glow(g, c.x, c.y, 22, 'rgba(200,240,255,A)', 1); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff'; U.circle(g, c.x, c.y, 3.5); g.fill(); }
    if (station) drawStation(g, station, t);
    if (jelly) drawJelly(g, jelly, t);
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    for (const p of planets) {
      if (!p.moons || p.grow < 0.5) continue;
      for (const mo of p.moons) { const a = t * mo.sp + mo.ph, x = p.cx + Math.cos(a) * mo.d * 1.1, y = p.cy + Math.sin(a) * mo.d * 0.45; if (Math.sin(a) < 0 && Math.hypot(x - p.cx, y - p.cy) < p.R) continue; g.fillStyle = mo.c; U.circle(g, x, y, mo.r); g.fill(); g.fillStyle = 'rgba(0,0,20,.45)'; g.beginPath(); g.arc(x, y, mo.r, -0.6, 2.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; U.circle(g, x - mo.r * 0.35, y - mo.r * 0.35, mo.r * 0.35); g.fill(); }
      if (p.sat) { const a = -t * 0.7 + p.seed, d = p.R + 22, x = p.cx + Math.cos(a) * d * 1.1, y = p.cy + Math.sin(a) * d * 0.7; g.save(); g.translate(x, y); g.rotate(a + 1.57); g.fillStyle = '#e9edf5'; g.fillRect(-2, -3, 4, 6); g.fillStyle = '#3a7bff'; g.fillRect(-11, -2, 8, 4); g.fillRect(3, -2, 8, 4); g.restore(); }
    }
    drawHub(g, t);
    for (const r of rocks) { g.save(); g.translate(r.x, r.y); g.rotate(r.rot); U.blob(g, 0, 0, r.r, r.seed, 0.3, 9); g.fillStyle = '#8a7f76'; g.fill(); U.blob(g, -r.r * 0.2, -r.r * 0.2, r.r * 0.6, r.seed + 1, 0.3, 8); g.fillStyle = '#b0a59b'; g.fill(); g.restore(); }
    if (shuttle) { const s = shuttle; g.save(); g.translate(s.x, s.y); g.rotate(s.a + Math.PI / 2); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) U.glow(g, (Math.random() - 0.5) * 6, 40 + i * 12, 14 + i * 4, 'rgba(255,170,60,A)', 0.5 - i * 0.07); g.globalCompositeOperation = 'source-over'; g.drawImage(shuttleSpr, -60, -60); g.restore(); }
    if (naut) drawNaut(g, naut, t);
    if (car) drawCar(g, car, t);
    for (const u of ufos) drawUfo(g, u);
    for (const w of waves) { g.strokeStyle = `hsla(${(w.r * 0.8) % 360},100%,70%,${w.a})`; g.lineWidth = 8 * w.a; U.circle(g, w.x, w.y, Math.max(1, w.r)); g.stroke(); }
    if (m.power > 0.05) { const p = m.power, R = 16 * p; g.save(); g.translate(m.x, m.y); U.glow(g, 0, 0, 90 * p, 'rgba(255,110,40,A)', 0.55);
      for (let i = 0; i < 3; i++) { g.save(); g.rotate(t * (1.6 - i * 0.4) + i); g.scale(1, 0.38); const gr = g.createRadialGradient(0, 0, R, 0, 0, R * (3.4 - i * 0.6)); gr.addColorStop(0, `rgba(255,${200 - i * 50},${80 + i * 40},.95)`); gr.addColorStop(1, 'rgba(255,60,160,0)'); g.fillStyle = gr; U.circle(g, 0, 0, R * (3.4 - i * 0.6)); g.fill(); g.restore(); }
      g.fillStyle = '#000'; U.circle(g, 0, 0, R); g.fill(); g.strokeStyle = 'rgba(255,230,180,.9)'; g.lineWidth = 2; U.circle(g, 0, 0, R + 1); g.stroke(); g.restore(); }
  }
  function click(x, y) { waves.push({ x, y, r: 10, a: 1 }, { x, y, r: -30, a: 1 }); for (const r of rocks) { const dx = r.x - x, dy = r.y - y, d = Math.hypot(dx, dy) || 1; if (d < 500) { r.vx += (dx / d) * 220; r.vy += (dy / d) * 220; } } E.say(x, y, U.pick(['BOOM. (silently. it is space.)', 'big bang 2.0, now with fewer bugs', 'a star just retired, loudly']), 2); }
  return { dbg: () => ({ hub, planets, jelly, sun, summon(k) { if (k === 'jelly') jellyT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); hubKey = ''; hubDone = ''; } };
};

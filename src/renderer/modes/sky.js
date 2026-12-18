'use strict';
// SKY ISLANDS - side view. Every icon sits INSIDE a fluffy, sun-shaded cumulus cloud; icons that sit together
// share one big cloud. A few houses / windmills / bell towers perch on the cloud tops. Cloud sea below, airships,
// an island turtle / phoenix / horned giant's ornithopter / luna moth (art in ../sky-flyers.js), paper planes, birds, balloons. Cursor = wind, click = lightning.
// Life on the clouds: a floating spring island with a waterfall, straw-hatted cloud fishers, a news gull delivering mail and a merchant balloon
// that docks to trade. A slow day -> sunset -> starry night -> dawn cycle lights the windows and lanterns.
// Big event: a storm serpent - a colossal eel of thundercloud with lightning crackling along its spine - coils through
// the far sky behind the clouds, darkening the day and throwing bolts down into the cloud sea.
// Backdrop (art in ../sky-art.js): world tree, pagoda mountain, castle and wind temple isles, in day/sunset/night.
Modes.sky = function (E) {
  const TAU = U.TAU, GAP = 150, VR = 66;
  let bgKey = '', solids = [], mills = [], strips = [], ships = [], visitor = null, balloons = [], flocks = [], bolt = null, flash = 0, wind = [], sparkles = [], falls = [], feats = [];
  let eelCv = null, serp = null, serpT = 60, bellT = 12, quipCool = 6, papers = [], paperT = 6, folk = [], folkV = -1, perches = [];

  let fishers = [], mail = null, letters = [], shop = null, stars = [], cyc = 0, land = null, skies = null, orbs = null;
  // day -> sunset -> night -> dawn (seconds)
  const T_DAY = 210, T_DUSK = 45, T_NIGHT = 140, T_DAWN = 45, T_ALL = T_DAY + T_DUSK + T_NIGHT + T_DAWN;
  const FS = 1.3; // size of everything standing on the cloud tops
  const featK = (kind, big) => (HOMES.includes(kind) ? 0.95 : big ? 0.72 : 0.8) * FS;
  const HOUSEY = ['h1', 'h2', 'h3', 'h4', 'aframe', 'obs', 'bal', 'shell', 'dome', 'tower', 'wm'];
  // n = how far into night (0..1), d = sunset / sunrise warmth (peaks mid-transition)
  function skyPhase() {
    let c = cyc % T_ALL; if (c < T_DAY) return { n: 0, d: 0 }; c -= T_DAY;
    if (c < T_DUSK) { const u = c / T_DUSK; return { n: U.smooth(u), d: Math.sin(u * Math.PI) }; } c -= T_DUSK;
    if (c < T_NIGHT) return { n: 1, d: 0 }; const u = (c - T_NIGHT) / T_DAWN; return { n: 1 - U.smooth(u), d: Math.sin(u * Math.PI) };
  }

  // ---- one sun and one moon, taking turns: the sun is up from mid-dawn to mid-dusk, the moon for the rest. Both
  // rise on the left, cross the sky and set on the right behind the scenery, so they are never up together.
  const SUN_UP = T_DAY + T_DUSK + T_NIGHT + T_DAWN / 2, SUN_FOR = T_ALL - SUN_UP + T_DAY + T_DUSK / 2;
  function orbPos(p) { const W = E.w, H = E.h, base = H * 0.78; return [W * (0.145 + 0.86 * p), base -(base - H * 0.13) * Math.pow(Math.max(0, Math.sin(Math.PI * p)), 0.62)]; }
  function makeOrbs(H) {
    const q = H * 0.05;
    const orb = (r, halo, fn) => U.cache(Math.ceil(r * 2), Math.ceil(r * 2), (g) => { g.translate(r, r); const l = g.createRadialGradient(0, 0, 0, 0, 0, r); l.addColorStop(0, 'rgba(' + halo + ',.6)'); l.addColorStop(0.4, 'rgba(' + halo + ',.22)'); l.addColorStop(1, 'rgba(' + halo + ',0)'); g.fillStyle = l; g.fillRect(-r, -r, r * 2, r * 2); fn(g); }, true);
    orbs = {
      high: orb(q * 6, '255,236,180', (g) => { g.fillStyle = '#fff8de'; U.circle(g, 0, 0, q); g.fill(); }),
      low: orb(q * 6, '255,140,80', (g) => { const l = g.createLinearGradient(0, -q, 0, q); l.addColorStop(0, '#fff0bc'); l.addColorStop(1, '#ff8c58'); g.fillStyle = l; U.circle(g, 0, 0, q); g.fill(); }),
      moon: orb(q * 5, '210,200,255', (g) => { const m = q * 1.5; g.fillStyle = 'rgba(150,135,190,.25)'; U.circle(g, 0, 0, m); g.fill(); g.fillStyle = '#fff0dd'; g.beginPath(); g.arc(0, 0, m, Math.PI * 0.5, Math.PI * 1.5); g.bezierCurveTo(-m * 0.62, -m * 0.85, -m * 0.62, m * 0.85, 0, m); g.fill(); }),
    };
  }
  function drawOrbs(g) {
    const c = ((cyc % T_ALL) + T_ALL) % T_ALL, since = (c - SUN_UP + T_ALL) % T_ALL;
    const put = (spr, x, y, a, k = 1) => { if (a <= 0.01) return; g.globalAlpha = Math.min(1, a); g.drawImage(spr, x - spr.width * k / 2, y - spr.height * k / 2, spr.width * k, spr.height * k); };
    if (since < SUN_FOR) {
      const p = since / SUN_FOR, [x, y] = orbPos(p), low = 1 - U.smooth(U.clamp((Math.sin(Math.PI * p) - 0.25) / 0.6, 0, 1)); // near the horizon it swells and reddens
      put(orbs.high, x, y, 1, 1 + low * 0.7); put(orbs.low, x, y, low, 1 + low * 0.7);
    } else { const [x, y] = orbPos((since - SUN_FOR) / (T_ALL - SUN_FOR)); put(orbs.moon, x, y, 1); }
    g.globalAlpha = 1;
  }

  // ------------------------------------------------------------ sprites
  // ---- homes on the cloud tops: drawn in "units" with the ground at y = 0, rastered at HR for crisp edges.
  // .win = lit window rects at night, .hw = half footprint (must rest on cloud), .top = height (icon clearance)
  const HR = 1.5, HOMES = ['h1', 'h2', 'h3', 'h4', 'aframe', 'obs', 'bal', 'dome', 'shell'];
  const stand = (w, h, hw, win, fn) => { const c = U.cache(w * HR, h * HR, (g) => { g.scale(HR, HR); g.translate(w / 2, h - 8); g.lineJoin = 'round'; g.lineCap = 'round'; fn(g); }); c.ox = w / 2; c.oy = h - 8; c.uw = w; c.uh = h; c.hw = hw; c.top = h - 8; c.win = win; return c; };
  const R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const shadowE = (g, hw) => { g.fillStyle = 'rgba(80,110,160,.28)'; U.ellipse(g, 3, 1, hw, 4.5); g.fill(); };
  const poly = (g, pts) => { g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); };
  // roof fill with rows of scalloped shingles, the left half a touch darker (light from the right like the other props)
  const shingles = (g, path, c1, c2, x0, x1, y0, y1, step = 6) => { g.save(); path(); g.clip(); R(g, c1, x0, y0, x1 - x0, y1 - y0); g.strokeStyle = c2; g.lineWidth = 1.3;
    for (let y = y0 + step, row = 0; y < y1 + step; y += step, row++) { g.beginPath(); for (let x = x0 + (row % 2) * step * 0.65; x < x1 + step; x += step * 1.3) { g.moveTo(x + step * 0.65, y); g.arc(x, y, step * 0.65, 0, Math.PI); } g.stroke(); }
    R(g, 'rgba(70,30,60,.13)', x0, y0, (x1 - x0) / 2, y1 - y0); g.restore(); };
  const trim = (g, pts, w = 2.6) => { g.strokeStyle = '#fffaf0'; g.lineWidth = w; poly(g, pts); g.stroke(); };
  const pane = (g, x, y, w, h, shut) => { if (shut) { R(g, shut, x - 4.2, y, 3.4, h); R(g, shut, x + w + 0.8, y, 3.4, h); }
    R(g, '#fffaf0', x - 1.3, y - 1.3, w + 2.6, h + 2.6); R(g, '#7ec8ff', x, y, w, h); R(g, '#c4ebff', x, y, w * 0.45, h * 0.4); R(g, '#fffaf0', x + w / 2 - 0.6, y, 1.2, h); R(g, '#fffaf0', x, y + h / 2 - 0.6, w, 1.2); };
  const porthole = (g, x, y, r) => { g.fillStyle = '#fffaf0'; U.circle(g, x, y, r + 1.6); g.fill(); g.fillStyle = '#7ec8ff'; U.circle(g, x, y, r); g.fill(); g.fillStyle = '#c4ebff'; U.circle(g, x - r * 0.3, y - r * 0.3, r * 0.4); g.fill(); R(g, '#fffaf0', x - 0.6, y - r, 1.2, r * 2); R(g, '#fffaf0', x - r, y - 0.6, r * 2, 1.2); };
  const arched = (g, x, y, w, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, [w / 2, w / 2, 0, 0]); g.fill(); };
  const flowers = (g, x, y, w) => { R(g, '#9b6a3c', x - 1, y, w + 2, 3.2); g.fillStyle = '#4caf62'; for (let i = 0; i < 4; i++) { U.circle(g, x + 1.5 + i * (w - 3) / 3, y - 0.3, 1.9); g.fill(); } for (let i = 0; i < 4; i++) { g.fillStyle = ['#ff5d8f', '#ffd23f', '#fff', '#b980ff'][i]; U.circle(g, x + 1.5 + i * (w - 3) / 3 + 0.6, y - 1.6, 1.5); g.fill(); } };
  const door = (g, x, w, h, c = '#8a5a2b') => { arched(g, x - w / 2 - 1.6, -h - 1.6, w + 3.2, h + 1.6, '#fffaf0'); arched(g, x - w / 2, -h, w, h, c); R(g, 'rgba(0,0,0,.16)', x - 0.5, -h + w / 2, 1, h - w / 2); g.fillStyle = '#ffd23f'; U.circle(g, x + w * 0.27, -h * 0.42, 1.1); g.fill(); R(g, '#d8c8a8', x - w / 2 - 3, -1.8, w + 6, 2.8); };
  const pennant = (g, x, y, L, c = '#e63946') => { g.strokeStyle = '#6b4a2b'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - L); g.stroke(); g.fillStyle = c; poly(g, [[x + 0.5, y - L], [x + 9, y - L + 3], [x + 0.5, y - L + 6]]); g.fill(); };
  const smoke = (g, x, y) => { g.fillStyle = 'rgba(255,255,255,.75)'; for (const [dx, dy, r] of [[0, 0, 2.6], [3, -5, 3.4], [7, -11, 4.2]]) { U.circle(g, x + dx, y + dy, r); g.fill(); } };
  const SP = {
    // red cottage: shingled gable roof, smoking chimney, attic porthole, shuttered windows with flower boxes
    h1: stand(88, 92, 33, [[-21, -25, 10, 10], [11, -25, 10, 10], [-4, -50, 8, 8]], (g) => { shadowE(g, 35);
      R(g, '#c9a27a', 11, -66, 8, 22); R(g, '#a9825c', 11, -66, 3, 22); R(g, '#8c6a4a', 10, -68, 10, 3); smoke(g, 16, -73);
      R(g, '#fff5e0', -27, -34, 54, 34); R(g, '#f0e0c4', -27, -34, 9, 34); R(g, '#e6d3b4', -27, -4, 54, 4);
      const roof = () => poly(g, [[-34, -32], [0, -66], [34, -32]]); shingles(g, roof, '#e5484d', '#b9333b', -34, 34, -66, -32); trim(g, [[-35, -31], [0, -67], [35, -31]]);
      porthole(g, 0, -46, 4.6); pane(g, -21, -25, 10, 10, '#c23a40'); pane(g, 11, -25, 10, 10, '#c23a40'); flowers(g, -22, -13.5, 12); flowers(g, 10, -13.5, 12); door(g, 0, 10, 19); }),
    // orange townhouse: two storeys, a trim band, lantern by the door and a pennant on the gable
    h2: stand(70, 100, 25, [[-15, -42, 9, 10], [6, -42, 9, 10], [-16, -20, 9, 9], [-3, -58, 6, 6]], (g) => { shadowE(g, 28);
      R(g, '#fff5e0', -21, -48, 42, 48); R(g, '#f0e0c4', -21, -48, 8, 48); R(g, '#e6d3b4', -21, -4, 42, 4); R(g, '#f2c58a', -22, -27, 44, 3);
      const roof = () => poly(g, [[-27, -46], [0, -74], [27, -46]]); shingles(g, roof, '#f59e0b', '#c97a06', -27, 27, -74, -46); trim(g, [[-28, -45], [0, -75], [28, -45]]); pennant(g, 0, -75, 11, '#14b8a6');
      porthole(g, 0, -55, 4); pane(g, -15, -42, 9, 10, '#d78208'); pane(g, 6, -42, 9, 10, '#d78208'); pane(g, -16, -20, 9, 9, '#d78208'); flowers(g, -17, -9.5, 11); door(g, 9, 10, 19);
      R(g, '#6b4a2b', -2.5, -21, 4, 1.4); g.fillStyle = '#6b4a2b'; U.circle(g, 1, -17, 3); g.fill(); g.fillStyle = '#ffd36b'; U.circle(g, 1, -17, 2); g.fill(); }),
    // teal cloud cottage: round barrel roof dusted with cloud puffs, portholes and a little stove pipe
    h3: stand(84, 82, 32, [[-19, -20, 10, 10], [17, -21, 6, 6]], (g) => { shadowE(g, 34);
      R(g, '#9fb4c8', 17, -60, 5, 14); R(g, '#7f93a8', 15.5, -62, 8, 3);
      R(g, '#fff5e0', -28, -28, 56, 28); R(g, '#f0e0c4', -28, -28, 9, 28); R(g, '#e6d3b4', -28, -4, 56, 4);
      const roof = () => { g.beginPath(); g.ellipse(0, -27, 32, 28, 0, Math.PI, 0); g.closePath(); }; shingles(g, roof, '#14b8a6', '#0d8a7e', -32, 32, -56, -27, 5.5);
      g.fillStyle = '#fff'; for (let x = -30; x <= 30; x += 7.5) { U.circle(g, x, -27, 4.2); g.fill(); } for (const [x, y, r] of [[-8, -53, 6.5], [1, -56, 8], [10, -52, 6], [-15, -49, 4.5]]) { U.circle(g, x, y, r); g.fill(); }
      g.fillStyle = '#e4eaf8'; for (const [x, y, r] of [[-6, -50, 4], [5, -51, 4.5]]) { U.circle(g, x, y + 1.5, r); g.fill(); } g.fillStyle = '#fff'; U.circle(g, 2, -57, 6); g.fill();
      porthole(g, -14, -15, 5.5); porthole(g, 20, -18, 3.6); door(g, 5, 11, 19, '#6e4a8a'); }),
    // lilac cottage with a round turret, cone roof and pennant
    h4: stand(84, 102, 32, [[-22, -22, 9, 9], [15, -40, 6, 11], [-11, -42, 6, 6]], (g) => { shadowE(g, 35);
      R(g, '#fff5e0', -27, -30, 38, 30); R(g, '#f0e0c4', -27, -30, 8, 30); R(g, '#e6d3b4', -27, -4, 38, 4);
      const roof = () => poly(g, [[-33, -28], [-8, -56], [17, -28]]); shingles(g, roof, '#8b5cf6', '#6438c8', -33, 17, -56, -28); trim(g, [[-34, -27], [-8, -57], [17, -29]]);
      porthole(g, -8, -39, 3.6); pane(g, -22, -22, 9, 9, '#6d3fd6'); flowers(g, -23, -11.5, 11); door(g, -6, 10, 18, '#8a5a2b');
      R(g, '#fff5e0', 8, -50, 20, 50); R(g, '#efdfc2', 8, -50, 6, 50); R(g, '#e6d3b4', 8, -4, 20, 4); R(g, '#e8d3ad', 7, -51, 22, 3);
      const cone = () => poly(g, [[4, -49], [18, -82], [32, -49]]); shingles(g, cone, '#a07cff', '#6d3fd6', 4, 32, -82, -49, 5); trim(g, [[4, -49], [32, -49]], 2.2); pennant(g, 18, -82, 10, '#ffd23f');
      arched(g, 13.8, -41.2, 8.4, 13.4, '#fffaf0'); arched(g, 15, -40, 6, 11, '#7ec8ff'); R(g, '#c4ebff', 15, -36, 2.6, 5); }),
    // golden-domed hall: stepped plinth, columns, arched windows, ribbed dome under a lantern
    dome: stand(80, 96, 33, [[-23, -27, 7, 13], [16, -27, 7, 13], [-2, -68, 4, 5]], (g) => { shadowE(g, 37);
      R(g, '#d9cfba', -35, -4, 70, 4); R(g, '#ebe3d1', -32, -7, 64, 3.5);
      R(g, '#f6efe0', -28, -34, 56, 27); R(g, '#ebe2cc', -28, -34, 8, 27);
      for (const x of [-26, -13, 13, 26]) { R(g, '#fffbf2', x - 2, -33, 4, 26); R(g, '#e0d5bd', x - 2, -33, 1.2, 26); R(g, '#fffbf2', x - 3, -34, 6, 2); }
      for (const x of [-23, 16]) { arched(g, x - 1.2, -28.2, 9.4, 15.2, '#e0d5bd'); arched(g, x, -27, 7, 13, '#5b8fd6'); R(g, '#9cc4f2', x + 1, -23, 2, 8); }
      door(g, 0, 11, 20, '#a8732f'); R(g, '#e8dcc2', -32, -38, 64, 4); R(g, '#fffaf0', -32, -39, 64, 1.6);
      const gr = g.createRadialGradient(-8, -54, 2, 0, -40, 30); gr.addColorStop(0, '#fff5b8'); gr.addColorStop(0.6, '#f2c337'); gr.addColorStop(1, '#d9951a'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -38, 26, 25, 0, Math.PI, 0); g.fill();
      g.strokeStyle = 'rgba(176,112,16,.55)'; g.lineWidth = 1.2; for (const i of [-2, -1, 0, 1, 2]) { g.beginPath(); g.moveTo(i * 10, -38); g.quadraticCurveTo(i * 9, -58, 0, -62); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.5)'; U.ellipse(g, -10, -50, 3.5, 6); g.fill(); R(g, '#e8dcc2', -27, -40, 54, 2.5);
      R(g, '#f6efe0', -4, -68, 8, 7); R(g, '#ebe2cc', -4, -68, 2.5, 7); g.fillStyle = '#f2c337'; g.beginPath(); g.arc(0, -68, 4.6, Math.PI, 0); g.fill();
      pennant(g, 0, -72, 8); g.fillStyle = '#e63946'; U.circle(g, 0, -72, 1.8); g.fill(); }),
    // spiral conch house: pearly ribbed shell, curled tip, porthole windows, a pearl lamp and a flower pot
    shell: stand(84, 82, 30, [[8, -33, 10, 10], [-20, -40, 7, 7]], (g) => { shadowE(g, 34);
      const body = () => { g.beginPath(); g.moveTo(-31, 0); g.bezierCurveTo(-39, -32, -24, -58, 2, -60); g.bezierCurveTo(22, -61, 36, -40, 31, 0); g.closePath(); };
      const gr = g.createLinearGradient(0, -62, 0, 0); gr.addColorStop(0, '#ffe6ee'); gr.addColorStop(1, '#ffb1c6'); g.fillStyle = gr; body(); g.fill();
      g.save(); body(); g.clip(); g.strokeStyle = 'rgba(240,120,155,.55)'; g.lineWidth = 1.8; for (let i = 1; i < 7; i++) { g.beginPath(); g.moveTo(-31 + i * 8.9, 2); g.quadraticCurveTo(-28 + i * 5.5, -30, 4, -58); g.stroke(); } R(g, 'rgba(150,60,110,.1)', -40, -64, 26, 66); g.restore();
      g.fillStyle = '#ffd3df'; U.circle(g, 5, -61, 9); g.fill(); g.strokeStyle = '#f07fa2'; g.lineWidth = 1.8; g.beginPath(); for (let a = 0; a <= TAU * 1.75; a += 0.2) { const rr = 8.2 - a * 0.68; g.lineTo(5 + Math.cos(a - 1.2) * rr, -61 + Math.sin(a - 1.2) * rr); } g.stroke();
      g.fillStyle = '#fff3f7'; for (let x = -28; x <= 28; x += 7) { g.beginPath(); g.arc(x, 0, 3.6, Math.PI, 0); g.fill(); }
      porthole(g, 13, -28, 5.2); porthole(g, -16.5, -36.5, 3.6); door(g, -4, 12, 22, '#9a5f3a');
      R(g, '#c9a27a', -19, -12, 1.6, 12); g.fillStyle = '#fffaf0'; U.circle(g, -18.2, -14, 3.2); g.fill(); g.fillStyle = '#fff'; U.circle(g, -19.2, -15, 1.1); g.fill();
      g.fillStyle = '#d97b4f'; poly(g, [[17, -7], [27, -7], [25.5, 0], [18.5, 0]]); g.fill(); R(g, '#b9603a', 16.5, -8, 11, 2); g.fillStyle = '#4caf62'; for (const [x, y] of [[19, -10], [22, -12], [25, -10]]) { U.circle(g, x, y, 2.2); g.fill(); }
      for (const [x, y, c] of [[19, -12.5, '#ff5d8f'], [22.5, -14.5, '#ffd23f'], [25.5, -12.5, '#b980ff']]) { g.fillStyle = c; U.circle(g, x, y, 1.6); g.fill(); } }),
    // cloud-blossom tree: a pale silver trunk under a puffy pastel canopy with little glowing fruit
    puff: U.sprite(96, (g) => { g.fillStyle = 'rgba(80,110,160,.25)'; U.ellipse(g, 4, 34, 26, 5); g.fill(); g.strokeStyle = '#d9d0ec'; g.lineCap = 'round'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-6, 18, 8, 6, 0, -10); g.stroke(); g.lineWidth = 3.5; g.beginPath(); g.moveTo(1, 12); g.quadraticCurveTo(12, 6, 16, -6); g.moveTo(-1, 4); g.quadraticCurveTo(-12, -2, -15, -12); g.stroke(); g.strokeStyle = '#b4a6d4'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, 32); g.bezierCurveTo(-3, 18, 10, 6, 2, -8); g.stroke();
      for (const [c, ox, oy, k] of [['#e9a6cf', 2, 3, 1], ['#ffc4dd', 0, 0, 0.94], ['#ffe1ee', -3, -4, 0.7]]) { g.fillStyle = c; for (const [x, y, r] of [[0, -22, 20], [-18, -12, 14], [18, -12, 14], [-10, -32, 12], [11, -33, 13], [0, -8, 13]]) { U.circle(g, x + ox, y + oy, r * k); g.fill(); } }
      for (const [x, y] of [[-14, -6], [9, -2], [16, -20], [-4, -16], [-16, -26]]) { g.fillStyle = 'rgba(255,230,120,.5)'; U.circle(g, x, y, 4.5); g.fill(); g.fillStyle = '#ffe680'; U.circle(g, x, y, 2.2); g.fill(); } }),
    // sky willow: a lilac dome that weeps long strands tipped with glowing beads
    willow: U.sprite(100, (g) => { g.fillStyle = 'rgba(80,110,160,.25)'; U.ellipse(g, 4, 36, 30, 5); g.fill(); g.fillStyle = '#8a73b8'; g.beginPath(); g.moveTo(-5, 36); g.quadraticCurveTo(-3, 6, -8, -14); g.lineTo(6, -14); g.quadraticCurveTo(2, 6, 5, 36); g.fill();
      g.fillStyle = '#a996e6'; U.ellipse(g, 0, -22, 30, 17); g.fill(); g.fillStyle = '#c4b6f4'; U.ellipse(g, -4, -27, 22, 10); g.fill();
      for (let i = 0; i < 15; i++) { const x = -27 + i * 3.9, L = 20 + ((i * 7) % 5) * 6 + (i % 3) * 4; g.strokeStyle = i % 2 ? '#b8a8f0' : '#9fd8e8'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, -14); g.quadraticCurveTo(x + 2, -14 + L * 0.5, x - 1, -14 + L); g.stroke(); g.fillStyle = i % 2 ? '#f0e6ff' : '#c8fbff'; U.circle(g, x - 1, -12 + L, 1.8); g.fill(); } }),
    // crystal tree: pale branches growing floating aquamarine shards
    crystal: U.sprite(96, (g) => { g.fillStyle = 'rgba(80,110,160,.25)'; U.ellipse(g, 4, 34, 22, 5); g.fill(); g.strokeStyle = '#e6eeff'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 34); g.lineTo(0, 0); g.stroke(); g.lineWidth = 2.6; g.beginPath(); g.moveTo(0, 14); g.lineTo(-16, -6); g.moveTo(0, 6); g.lineTo(14, -14); g.moveTo(0, -2); g.lineTo(-6, -26); g.moveTo(0, 0); g.lineTo(6, -30); g.stroke();
      const shard = (x, y, h, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, -h); g.lineTo(h * 0.32, 0); g.lineTo(0, h * 0.45); g.lineTo(-h * 0.32, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.moveTo(0, -h); g.lineTo(-h * 0.32, 0); g.lineTo(0, -h * 0.1); g.fill(); g.restore(); };
      for (const [x, y, h, a, c] of [[-16, -8, 14, -0.5, 'rgba(110,220,240,.9)'], [14, -16, 16, 0.4, 'rgba(150,170,255,.9)'], [-6, -28, 13, -0.2, 'rgba(120,240,220,.9)'], [6, -33, 17, 0.15, 'rgba(110,200,255,.9)'], [-22, -22, 9, -0.7, 'rgba(200,170,255,.85)'], [22, -30, 9, 0.6, 'rgba(120,240,220,.85)'], [0, -14, 10, 0, 'rgba(255,190,240,.85)']]) shard(x, y, h, a, c); }),
    // floating bonsai islet: hovers above the cloud, roots dangling, a thread of water spilling off
    floater: U.sprite(110, (g) => { g.fillStyle = '#8c7a68'; g.beginPath(); g.moveTo(-26, 0); g.quadraticCurveTo(-18, 22, -4, 34); g.lineTo(2, 40); g.quadraticCurveTo(10, 24, 26, 0); g.closePath(); g.fill(); g.fillStyle = '#6e5e50'; g.beginPath(); g.moveTo(2, 40); g.quadraticCurveTo(10, 24, 26, 0); g.lineTo(12, 0); g.quadraticCurveTo(6, 20, 2, 40); g.fill();
      g.strokeStyle = '#7a5a3a'; g.lineWidth = 1.2; for (const [x, L] of [[-12, 16], [-4, 22], [8, 14], [16, 10]]) { g.beginPath(); g.moveTo(x, 8); g.quadraticCurveTo(x + 3, 8 + L * 0.6, x - 2, 8 + L); g.stroke(); }
      g.fillStyle = '#7ccf6a'; U.ellipse(g, 0, 0, 27, 5); g.fill(); g.fillStyle = '#a4e38a'; U.ellipse(g, -4, -1.5, 18, 2.5); g.fill();
      g.strokeStyle = 'rgba(200,235,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(24, 1); g.quadraticCurveTo(29, 6, 28, 30); g.stroke();
      g.strokeStyle = '#6a4a2b'; g.lineCap = 'round'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-4, -2); g.bezierCurveTo(-12, -12, 8, -16, 0, -28); g.stroke(); g.lineWidth = 2; g.beginPath(); g.moveTo(-3, -16); g.quadraticCurveTo(-14, -18, -18, -24); g.stroke();
      for (const [x, y, r, c] of [[0, -32, 11, '#5fc49a'], [-17, -27, 8, '#7fd8b0'], [10, -26, 7, '#4fb08a'], [-3, -36, 6, '#a8f0d0']]) { g.fillStyle = c; U.ellipse(g, x, y, r * 1.3, r * 0.75); g.fill(); }
      g.fillStyle = '#ff9ec7'; for (const [x, y] of [[-6, -34], [6, -30], [-18, -28]]) { U.circle(g, x, y, 1.8); g.fill(); } }),
    wmbase: U.sprite(90, (g) => { g.fillStyle = 'rgba(80,110,160,.3)'; U.ellipse(g, 6, 34, 22, 5); g.fill(); g.fillStyle = '#f4ece0'; g.beginPath(); g.moveTo(-14, 34); g.lineTo(-8, -18); g.lineTo(8, -18); g.lineTo(14, 34); g.fill(); g.fillStyle = '#d9534f'; g.beginPath(); g.moveTo(-11, -16); g.lineTo(0, -34); g.lineTo(11, -16); g.fill(); g.fillStyle = '#8a5a2b'; g.fillRect(-4, 18, 8, 16); g.fillStyle = '#7ec8ff'; g.fillRect(-3, 0, 6, 8); }),
    tower: U.sprite(100, (g) => { g.fillStyle = 'rgba(80,110,160,.3)'; U.ellipse(g, 6, 40, 24, 5); g.fill(); g.fillStyle = '#e8d5b0'; g.fillRect(-14, -22, 28, 62); g.fillStyle = '#c7a46a'; g.fillRect(-14, -22, 7, 62); g.fillStyle = '#e63946'; g.beginPath(); g.moveTo(-20, -22); g.lineTo(0, -48); g.lineTo(20, -22); g.fill(); g.fillStyle = '#2b2118'; g.beginPath(); g.moveTo(-5, 40); g.lineTo(-5, 22); g.arc(0, 22, 5, Math.PI, 0); g.lineTo(5, 40); g.fill(); g.fillStyle = '#7ec8ff'; g.fillRect(-4, -8, 8, 10); }),
    // blue A-frame cabin: steep shingled roof down to the ground, cream gable with a big round window, star on the ridge
    aframe: stand(80, 106, 29, [[-6, -46, 12, 12], [-14, -16, 6, 8], [8, -16, 6, 8]], (g) => { shadowE(g, 33);
      const roof = () => poly(g, [[-31, -2], [0, -80], [31, -2]]); shingles(g, roof, '#3b82f6', '#2058b8', -31, 31, -80, -2); trim(g, [[-32, -1], [0, -81], [32, -1]]);
      poly(g, [[-20, 0], [0, -58], [20, 0]]); g.fillStyle = '#fff5e0'; g.fill(); poly(g, [[-20, 0], [0, -58], [0, 0]]); g.fillStyle = 'rgba(200,170,120,.22)'; g.fill(); R(g, '#e6d3b4', -19, -4, 38, 4);
      porthole(g, 0, -40, 6.2); pane(g, -14, -16, 6, 8); pane(g, 8, -16, 6, 8); door(g, 0, 9, 17, '#c0492f');
      g.strokeStyle = '#6b4a2b'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, -81); g.lineTo(0, -86); g.stroke();
      g.fillStyle = '#ffd23f'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 2.2 : 5; g.lineTo(Math.cos(a) * rr, -90 + Math.sin(a) * rr); } g.closePath(); g.fill(); }),
    // stargazer's observatory: pale drum, silver dome with an open slit and a brass telescope pointing at the sky
    obs: stand(80, 90, 29, [[-19, -24, 8, 8], [11, -24, 8, 8], [-3, -60, 6, 18]], (g) => { shadowE(g, 32);
      R(g, '#eef2f8', -26, -36, 52, 36); R(g, '#d8dfeb', -26, -36, 9, 36); R(g, '#cfd7e6', -27, -4, 54, 4); R(g, '#3f5b8a', -26, -33, 52, 4);
      g.fillStyle = '#ffd23f'; for (const x of [-18, -6, 6, 18]) { U.circle(g, x, -31, 1.1); g.fill(); }
      porthole(g, -15, -20, 4); porthole(g, 15, -20, 4); door(g, 0, 10, 19, '#3f5b8a');
      const gr = g.createRadialGradient(-8, -52, 2, 0, -40, 28); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#a9b7cf'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, -38, 25, 24, 0, Math.PI, 0); g.fill();
      g.save(); g.beginPath(); g.ellipse(0, -38, 25, 24, 0, Math.PI, 0); g.clip(); g.translate(0, -38); g.rotate(0.45); R(g, '#24304f', -4, -30, 8, 30); g.fillStyle = '#fff'; U.circle(g, 1, -20, 0.8); g.fill(); U.circle(g, -1.5, -12, 0.6); g.fill(); g.restore();
      g.strokeStyle = 'rgba(120,135,165,.5)'; g.lineWidth = 1; for (const i of [-2, -1, 1, 2]) { g.beginPath(); g.moveTo(i * 10, -38); g.quadraticCurveTo(i * 9, -58, 0, -62); g.stroke(); }
      R(g, '#fff', -28, -39, 56, 2.5);
      g.save(); g.translate(0, -38); g.rotate(0.45); R(g, '#d4a84a', -3, -40, 6, 24); R(g, '#b78b30', -3, -40, 2, 24); R(g, '#8a6a20', -3.8, -42, 7.6, 3); R(g, '#8a6a20', -3.4, -28, 6.8, 2); g.restore(); }),
    // balloon cottage: a little pink-roofed house that three party balloons are trying to lift away
    bal: stand(70, 110, 24, [[-14, -20, 8, 8]], (g) => { shadowE(g, 28);
      g.strokeStyle = '#8a7a6a'; g.lineWidth = 0.9; for (const [x, y] of [[-12, -82], [2, -93], [14, -80]]) { g.beginPath(); g.moveTo(0, -46); g.quadraticCurveTo(x * 0.3 + 3, (y - 46) / 2, x, y + 9); g.stroke(); }
      for (const [x, y, c, h] of [[-12, -82, '#ffd23f', '#fff1a8'], [14, -80, '#ff6b8b', '#ffc2cf'], [2, -93, '#7ec8ff', '#d4eeff']]) { g.fillStyle = c; U.ellipse(g, x, y, 7, 8.5); g.fill(); poly(g, [[x - 1.6, y + 9.5], [x, y + 7.5], [x + 1.6, y + 9.5]]); g.fill(); g.fillStyle = h; U.ellipse(g, x - 2.4, y - 3, 1.8, 3); g.fill(); }
      R(g, '#fff5e0', -20, -28, 40, 28); R(g, '#f0e0c4', -20, -28, 8, 28); R(g, '#e6d3b4', -20, -4, 40, 4);
      const roof = () => poly(g, [[-25, -26], [0, -47], [25, -26]]); shingles(g, roof, '#ec4899', '#be2a78', -25, 25, -47, -26, 5); trim(g, [[-26, -25], [0, -48], [26, -25]]);
      pane(g, -14, -20, 8, 8, '#be2a78'); flowers(g, -15, -10.5, 10); door(g, 9, 9, 17, '#8a5a2b'); g.fillStyle = '#6b4a2b'; U.circle(g, 0, -47, 1.4); g.fill(); }),
    flower: U.sprite(40, (g) => { g.strokeStyle = '#3fae5c'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 12); g.lineTo(0, -2); g.stroke(); for (let i = 0; i < 5; i++) { g.fillStyle = ['#ff5d8f', '#ffd23f', '#fff', '#b980ff'][i % 4]; U.circle(g, Math.cos(i * 1.26) * 4, -4 + Math.sin(i * 1.26) * 4, 3.2); g.fill(); } g.fillStyle = '#ffb703'; U.circle(g, 0, -4, 2); g.fill(); })
  };
  const warmGlow = U.sprite(64, (g) => U.glow(g, 0, 0, 32, 'rgba(255,196,90,A)', 0.9));
  // the merchant balloon: patchwork envelope, a striped stall awning, crates of sky fruit and a wooden trading deck
  const shopSpr = U.cache(240, 300, (g) => { g.translate(120, 150);
    const env = () => { g.beginPath(); g.moveTo(-18, 14); g.bezierCurveTo(-112, -34, -96, -142, 0, -142); g.bezierCurveTo(96, -142, 112, -34, 18, 14); g.closePath(); };
    env(); g.fillStyle = '#ff9f43'; g.fill(); g.save(); env(); g.clip();
    ['#e63946', '#ffd23f', '#14b8a6', '#fff0d0', '#8b5cf6'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.ellipse((i - 2) * 33, -62, 13, 96, (i - 2) * 0.1, 0, TAU); g.fill(); });
    g.fillStyle = 'rgba(70,30,90,.2)'; g.beginPath(); g.ellipse(62, -50, 44, 100, -0.15, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-42, -100, 17, 32, 0.6, 0, TAU); g.fill();
    for (const [x, y, c] of [[-46, -52, '#5ab0ff'], [30, -108, '#ff7a9c'], [48, -34, '#8fe08a']]) { g.fillStyle = c; g.fillRect(x, y, 20, 18); g.strokeStyle = '#fff5e0'; g.lineWidth = 1; g.setLineDash([3, 2]); g.strokeRect(x + 2, y + 2, 16, 14); g.setLineDash([]); }
    g.restore(); g.strokeStyle = '#6b3a2a'; g.lineWidth = 2; env(); g.stroke();
    g.fillStyle = '#7a4a22'; g.fillRect(-22, 11, 44, 7);
    g.strokeStyle = '#6b4a2b'; g.lineWidth = 1.5; for (const [a, b] of [[-18, -52], [-7, -18], [7, 18], [18, 52]]) { g.beginPath(); g.moveTo(a, 16); g.lineTo(b, 78); g.stroke(); }
    // hull of the stall
    g.fillStyle = '#8a5a2b'; g.beginPath(); g.moveTo(-58, 78); g.lineTo(58, 78); g.quadraticCurveTo(52, 118, 28, 120); g.lineTo(-28, 120); g.quadraticCurveTo(-52, 118, -58, 78); g.fill(); g.fillStyle = '#6b4220'; g.beginPath(); g.moveTo(20, 80); g.lineTo(58, 78); g.quadraticCurveTo(52, 118, 28, 120); g.fill();
    g.strokeStyle = '#4e2f14'; g.lineWidth = 1.2; for (const y of [92, 106]) { g.beginPath(); g.moveTo(-54, y); g.lineTo(54, y); g.stroke(); }
    // counter, shopkeeper, goods and awning
    g.fillStyle = '#4e2f14'; g.fillRect(-46, 50, 92, 28); g.fillStyle = '#c98f4e'; g.fillRect(-50, 70, 100, 8);
    for (const [x, y, c] of [[-38, 66, '#ff5d5d'], [-31, 66, '#ff8a3d'], [-35, 60, '#ff5d5d'], [-14, 66, '#8fe08a'], [-7, 66, '#c7f06a'], [27, 66, '#c79bff'], [35, 66, '#ff9ec7']]) { g.fillStyle = c; U.circle(g, x, y, 4.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; U.circle(g, x - 1.5, y - 1.5, 1.4); g.fill(); }
    g.fillStyle = '#2a9d8f'; g.fillRect(2, 64, 16, 7); g.fillStyle = '#ffdcc0'; U.circle(g, 10, 60, 6.5); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.arc(10, 58, 7, Math.PI, 0); g.fill(); g.fillStyle = '#2a2030'; U.circle(g, 8, 61, 0.9); g.fill(); U.circle(g, 13, 61, 0.9); g.fill();
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff5e0' : '#e63946'; g.beginPath(); g.moveTo(-56 + i * 14, 38); g.lineTo(-42 + i * 14, 38); g.lineTo(-42 + i * 14, 47); g.arc(-49 + i * 14, 47, 7, 0, Math.PI); g.closePath(); g.fill(); }
    g.fillStyle = '#6b4a2b'; g.fillRect(-48, 52, 3, 26); g.fillRect(45, 52, 3, 26);
    // trading deck
    g.strokeStyle = '#6b4a2b'; g.lineWidth = 1.2; for (const x of [-78, -62, 62, 78]) { g.beginPath(); g.moveTo(x, 118); g.lineTo(x * 0.72, 84); g.stroke(); }
    g.fillStyle = '#b8864b'; g.fillRect(-82, 118, 164, 7); g.fillStyle = '#7a4a22'; g.fillRect(-82, 124, 164, 3);
    g.fillStyle = '#a36a34'; g.fillRect(-14, 127, 28, 10); g.fillStyle = '#ffd23f'; g.fillRect(-10, 130, 20, 4);
  });
  const SK = 0.6, SHOP_DECK = 118 * SK, SHOP_LAMPS = [[-52, 56], [52, 56]];

  // ------------------------------------------------------------ the far backdrop (painted by ../sky-art.js), one
  // layout in three moods that the cycle cross-fades, and the near strips of the cloud sea to match each mood
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, notes = { solids: [], falls: [], mills: [] };
    land = {
      day: U.cache(W, H, (g) => SkyArt.land('day', g, W, H, SP, notes)),
      dusk: U.cache(W, H, (g) => SkyArt.land('sunset', g, W, H, SP)),
      night: U.cache(W, H, (g) => SkyArt.land('night', g, W, H, SP)),
    };
    // the skies are soft gradients and thin clouds, so half size is plenty (and saves memory)
    const skyOf = (mood) => U.cache(Math.ceil(W / 2), Math.ceil(H / 2), (g) => { g.scale(0.5, 0.5); SkyArt.sky(mood, g, W, H); }, true);
    skies = { day: skyOf('day'), dusk: skyOf('sunset'), night: skyOf('night') };
    makeOrbs(H);
    solids = notes.solids; falls = notes.falls; mills = notes.mills;
    const HEAD = 110;
    strips = [[180, 3, 150, 6], [190, 4, 120, 11], [200, 5, 92, 19]].map(([h, seed, up, sp], i) => {
      const w = W + 500, of = (mood) => { const P = SkyArt.strips(mood)[i]; return U.cache(w, h + HEAD, (g) => SkyArt.strip(g, w, h, HEAD, [P[0], P[1]], P[2], seed + i * 7)); };
      return { day: of('day'), dusk: of('sunset'), night: of('night'), w, h: h + HEAD, y: H - up - HEAD, sp };
    });
  }
  // the three great visitors take turns; [speed px/s, size, what it says]
  const VISITORS = [['turtle', 24, 0.82, ['I carry my house. and a shrine. and some trees.', 'slow and steady, mostly slow']], ['phoenix', 78, 0.74, ['reborn again. third time this week.', 'warm regards']], ['ornithopter', 52, 0.74, ['it flaps! it actually flaps!', 'the manual said nothing about landing']], ['moth', 34, 0.34, ['I only came for the moon.', 'is that a lamp? that is a lamp']]];
  const BALLOONS = ['silk', 'paper', 'koi', 'cluster'];

  // ------------------------------------------------------------ air traffic: everything aloft flies BEHIND the clouds,
  // each on its own altitude strip so no two aircraft ever cross; winged folk and paper planes steer round them
  const unit = () => Math.min(E.h / 1080, E.w / 1500);
  const SHIP_K = 0.52; // airship size (x the ship's own sc)
  // painted extents [left, top, right, bottom] around each flyer's origin, facing +x
  const BOX = { turtle: [-135, -130, 168, 108], phoenix: [-308, -150, 124, 98], ornithopter: [-180, -140, 120, 60], moth: [-190, -122, 66, 156], skiff: [-205, -132, 148, 48], pavilion: [-130, -150, 126, 92], balloon: [-114, -132, 92, 114], shop: [-72, -100, 72, 92] };
  const boxAt = (B, x, y, k, dir) => [x + (dir > 0 ? B[0] : -B[2]) * k, y + B[1] * k, x + (dir > 0 ? B[2] : -B[0]) * k, y + B[3] * k];
  const shipK = (s) => s.sc * SHIP_K * unit();
  const visK = () => VISITORS[visitor.i][2] * unit();
  const balK = (b) => b.sc * 0.56 * unit();
  const SLACK = 14; // bobbing, cursor nudges
  // altitude strips in use right now
  function strips_(skip) {
    const out = [], add = (B, y, k) => out.push([y + B[1] * k - SLACK * unit(), y + B[3] * k + SLACK * unit()]);
    for (const b of balloons) add(BOX.balloon, b.home, balK(b));
    for (const s of ships) if (s !== skip && s.wait <= 0) add(BOX[s.kind], s.home, shipK(s));
    if (visitor !== skip && visitor.wait <= 0) add(BOX[VISITORS[visitor.i][0]], visitor.home, visK());
    if (shop && shop !== skip && shop.state !== 'wait') add(BOX.shop, shop.y, 1);
    return out;
  }
  // a free altitude for a flyer with extents B at size k, or null when the sky is full
  function freeY(B, k, skip, lo, hi) {
    const used = strips_(skip), up = -B[1] * k + SLACK * unit(), down = B[3] * k + SLACK * unit(), free = [];
    for (let y = up + 2; y <= E.h * 0.76 - down; y += 8) if (!used.some(([a, b]) => y - up < b && y + down > a)) free.push(y);
    const liked = free.filter((y) => y >= E.h * lo && y <= E.h * hi);
    return free.length ? U.pick(liked.length ? liked : free) : null;
  }
  function launch(s, B, k, lo, hi) { const y = freeY(B, k, s, lo, hi); if (y === null) { s.wait = 3; return; } s.y = s.home = y; s.wait = 0; }
  // where every aircraft will be in `ahead` seconds
  function airBoxes(ahead, noShop) {
    const out = [];
    for (const b of balloons) out.push(boxAt(BOX.balloon, b.x + 6 * ahead, b.y, balK(b), 1));
    for (const s of ships) if (s.wait <= 0) out.push(boxAt(BOX[s.kind], s.x + s.dir * 34 * s.sc * ahead, s.y, shipK(s), s.dir));
    if (visitor.wait <= 0) { const [kind, speed] = VISITORS[visitor.i]; out.push(boxAt(BOX[kind], visitor.x + visitor.dir * speed * ahead, visitor.y, visK(), visitor.dir)); }
    if (!noShop && shop.state !== 'wait') { let x = shop.x, y = shop.y; if (shop.state !== 'docked') { const u = Math.min(1, (shop.t + ahead) / shop.dur), e = shop.state === 'in' ? U.outCubic(u) : u * u; x = U.lerp(shop.from[0], shop.to[0], e); y = U.lerp(shop.from[1], shop.to[1], e); } out.push(boxAt(BOX.shop, x, y, 1, 1)); }
    return out;
  }
  const inBox = (boxes, x, y, pad) => boxes.find((b) => x > b[0] - pad && x < b[2] + pad && y > b[1] - pad && y < b[3] + pad);
  // a winged one at (x, y), feet down
  const folkHits = (x, y, ahead, shopper) => !!(inBox(airBoxes(ahead, shopper), x, y - 4, 16) || inBox(airBoxes(ahead, shopper), x, y - 24, 16));
  const liftOf = (ax, ay, bx, by) => 50 + U.dist(ax, ay, bx, by) * 0.18;
  function arcAt(ax, ay, bx, by, lift, u) { const cx = (ax + bx) / 2, cy = Math.min(ay, by) - lift, iu = 1 - u; return [iu * iu * ax + 2 * iu * u * cx + u * u * bx, iu * iu * ay + 2 * iu * u * cy + u * u * by + Math.sin(U.smooth(u) * Math.PI * 3) * 3]; }
  // take off: try a few targets and arcs (high, normal, flat, dipping under) and fly one that misses every aircraft.
  // If none does, a stander waits a moment unless `must` (something is about to reach it, or it is already airborne)
  function takeOff(f, must, to) {
    let best = null;
    for (let k = 0; k < 8 && !(best && !best.hits); k++) {
      const q = to || folkTarget(f), dur = Math.max(1.2, U.dist(f.x, f.y, q.x, q.y) / 110), base = liftOf(f.x, f.y, q.x, q.y);
      for (const lift of [base, base * 2.2, 8, -base]) {
        let hits = 0;
        for (let i = 1; i <= 16; i++) { const [x, y] = arcAt(f.x, f.y, q.x, q.y, lift, i / 16); if (y < 20 || folkHits(x, y, dur * i / 16, q.shop)) hits++; }
        if (!q.air) for (let w = 1; w <= 3; w++) if (folkHits(q.x, q.y, dur + w, q.shop)) hits++;
        if (!best || hits < best.hits) best = { q, lift, dur, hits };
        if (!hits) break;
      }
    }
    if (best.hits && !must) { f.t = 1; return false; }
    const q = best.q; f.state = 'fly'; f.from = [f.x, f.y]; f.to = [q.x, q.y]; f.lift = best.lift; f.air = !!q.air; f.shop = !!q.shop; f.u = 0; f.dur = best.dur; f.dir = q.x > f.x ? 1 : -1; return true;
  }
  function init() {
    makeBg(); const r = U.rng(5), W = E.w, H = E.h; folk = [];
    ships = [{ kind: 'skiff', x: -200, y: H * 0.29, home: H * 0.29, dir: 1, sc: 0.8, ph: 0, wait: 3 }, { kind: 'pavilion', x: W + 200, y: H * 0.38, home: H * 0.38, dir: -1, sc: 0.62, ph: 2, wait: 14 }];
    visitor = { i: (Math.random() * VISITORS.length) | 0, x: -400, y: H * 0.16, home: H * 0.16, dir: 1, wait: 8, ph: 0, said: false };
    SkyFlyers.clear();
    balloons = Array.from({ length: 3 }, (_, i) => ({ k: i, x: W * (0.16 + i * 0.31), y: H * [0.51, 0.535, 0.49][i], home: H * [0.51, 0.535, 0.49][i], ph: r() * 6, sc: 0.8 + r() * 0.25 }));
    flocks = [{ x: -100, y: H * 0.35, dir: 1, n: 7, wait: 4 }, { x: W + 100, y: H * 0.55, dir: -1, n: 5, wait: 16 }];
    sparkles = [];
    papers = [];
    mail = { state: 'wait', wait: 12, x: -80, y: 100, dir: 1, ph: 0, stops: [] }; letters = []; shop = { state: 'wait', wait: 40, x: -300, y: 300, t: 0, ph: 0 };
  }
  init();

  // ------------------------------------------------------------ terrain: icons sit INSIDE fluffy cumulus clouds
  // Each icon gets a cluster of puffs that encloses the icon and its label; neighbours get bridging puffs so a
  // group is one big cloud. Shading: shadow pass, mid pass, sunlit pass (offset up-left) = defined puffy lobes.
  let tops = [];
  function puffsFor(icons) {
    const P = [];
    for (const ic of icons) {
      const r = U.rng(ic.seed + 3), k = U.outCubic(U.clamp(ic.grow, 0, 1)), x = ic.cx, y = ic.cy + 16;
      const add = (dx, dy, rad) => { if (rad * k > 2) P.push({ x: x + dx * k, y: y + dy * k, r: rad * k }); };
      add(0, 0, 70);
      add(-44 - r() * 10, -34 - r() * 8, 40 + r() * 8); add(4 + r() * 10, -54 - r() * 8, 44 + r() * 10); add(46 + r() * 8, -30 - r() * 8, 38 + r() * 8);
      add(-78 - r() * 8, 8, 34 + r() * 6); add(80 + r() * 8, 10, 34 + r() * 6);
      add(-46, 48, 36); add(0, 58, 38); add(46, 48, 36);
      if (r() < 0.6) add((r() - 0.5) * 60, -84 - r() * 10, 26 + r() * 8);
    }
    for (let i = 0; i < icons.length; i++) for (let j = i + 1; j < icons.length; j++) {
      const a = icons[i], b = icons[j], d = Math.hypot(a.cx - b.cx, a.cy - b.cy); if (d > GAP || a.grow < 0.2 || b.grow < 0.2) continue;
      const n = Math.ceil(d / 34); for (let s = 1; s < n; s++) { const f = s / n; P.push({ x: U.lerp(a.cx, b.cx, f), y: U.lerp(a.cy, b.cy, f) + 16 - Math.sin(f * Math.PI) * 18, r: 62 }); }
    }
    return P;
  }
  function puffPass(t, P, col, dx, dy, k) { t.fillStyle = col; for (const p of P) { U.circle(t, p.x + dx, p.y + dy, p.r * k); t.fill(); } }
  function build(g, icons, H) {
    const P = puffsFor(icons);
    // soft drop shadow on the sky
    H.layer(0.22, (t) => puffPass(t, P, '#3d6fb8', 14, 40, 0.95), 18);
    // body: shadow side -> mid -> sunlit lobes
    H.layer(1, (t) => { puffPass(t, P, '#aab8df', 0, 0, 1); puffPass(t, P, '#dfe6f6', -3, -5, 0.95); puffPass(t, P, '#ffffff', -7, -11, 0.86);
      // warm sun-kissed highlights on the upper lobes
      t.globalCompositeOperation = 'source-atop'; puffPass(t, P.filter((p) => p.r > 30), 'rgba(255,244,214,.22)', -14, -20, 0.55); }, 1.5);
    // darken the label zone a touch so white desktop-label text stays readable on the cloud
    g.save(); g.globalCompositeOperation = 'source-atop';
    H.layer(0.16, (t) => { t.fillStyle = '#6f88c8'; for (const ic of icons) { U.ellipse(t, ic.cx, ic.cy + 22, 70 * ic.grow, 60 * ic.grow); t.fill(); } }, 26);
    g.restore();
    // a FEW decorations standing on the cloud tops, never over an icon
    tops = P; feats = [];
    const KINDS = ['h1', 'puff', 'wm', 'h2', 'tower', 'willow', 'h3', 'dome', 'crystal', 'shell', 'h4', 'floater', 'aframe', 'obs', 'bal', 'puff'];
    const groups = U.clusters(icons, GAP);
    for (const c of groups) {
      // only this group's own cloud counts (topY over ALL puffs used to put houses on a different cloud higher up)
      const own = P.filter((p) => p.x > c.x0 - 170 && p.x < c.x1 + 170 && p.y > c.y0 - 170 && p.y < c.y1 + 170), ownTop = (x) => topY(x, own);
      const r = U.rng(c.seed + 11), want = Math.min(8, 1 + Math.floor(c.n / 2) + (c.n >= 4 ? 1 : 0));
      for (let tries = 0; tries < 110 && feats.filter((q) => q.g === c.seed).length < want; tries++) {
        const x = U.lerp(c.x0 - 90, c.x1 + 90, r()), ty = ownTop(x); if (ty > 1e8 || ty < 80) continue;
        const TREES = ['puff', 'willow', 'crystal', 'floater'], HOUSES = ['h1', 'h2', 'h3', 'h4', 'aframe', 'obs', 'bal', 'shell', 'tower', 'wm', 'dome'], first = !feats.some((q) => q.g === c.seed);
        const kind = first ? TREES[(r() * TREES.length) | 0] : c.n >= 3 && r() < 0.65 ? HOUSES[(r() * HOUSES.length) | 0] : KINDS[(r() * KINDS.length) | 0];
        let pick = kind; for (let j = 0; j < 8 && feats.some((q) => q.g === c.seed && q.kind === pick); j++) pick = HOUSES[(r() * HOUSES.length) | 0];
        const big = ['wm', 'tower', 'dome'].includes(pick), k = featK(pick, big), sp = HOMES.includes(pick) ? SP[pick] : null, hw = (sp ? sp.hw : 15) * k, top = (sp ? sp.top : 76) * k;
        // the whole footprint must rest on this cloud: sample across it and stand on the lowest point (nothing hangs over air)
        let base = ty, ok = true; for (const f of [-1, -0.5, 0.5, 1]) { const y = ownTop(x + f * hw); if (y > 1e8) { ok = false; break; } base = Math.max(base, y); }
        if (!ok || base - ty > 24 || (sp && (x - hw < 6 || x + hw > E.w - 6))) continue;
        if (U.onIcon(icons, x, base - 26, 22) || U.onIcon(icons, x, base - top, 12) || U.onIcon(icons, x - hw, base - top * 0.45, 10) || U.onIcon(icons, x + hw, base - top * 0.45, 10)) continue;
        if (feats.some((q) => Math.abs(q.x - x) < Math.max(61, q.hw + hw + 8) && Math.abs(q.y - base) < (sp ? 104 : 84))) continue;
        feats.push({ kind: pick, x, y: base + 6, big, k, hw, ph: r() * TAU, g: c.seed });
      }
    }
    feats.sort((a, b) => a.y - b.y);
    buildFishers(icons, P); buildNightSpots(P);
  }
  // landing spots on the cloud tops (never on an icon)
  function makePerches() {
    perches = []; const icons = E.icons.filter((i) => i.grow > 0.3);
    for (const p of tops) { if (p.r < 26) continue; for (const f of [-0.35, 0.05, 0.4]) { const x = p.x + f * p.r, y = topY(x); if (y > 1e8 || U.onIcon(icons, x, y - 10, 6) || feats.some((q) => Math.abs(q.x - x) < 34 && Math.abs(q.y - y) < 52)) continue; if (perches.some((q) => Math.abs(q.x - x) < 30 && Math.abs(q.y - y) < 30)) continue; perches.push({ x, y: y + 4 }); } }
  }
  function folkTarget(f) { const W = E.w, H = E.h; if (shop && shop.state === 'docked' && shop.t < 28 && Math.random() < 0.55) return { x: shop.x + U.pick([-1, 1]) * U.rand(20, 44), y: shop.y + SHOP_DECK, shop: true }; if (perches.length && Math.random() < 0.85) { let best = null; for (let k = 0; k < 6; k++) { const q = U.pick(perches), d = U.dist(q.x, q.y, f.x, f.y); if (d > 120 && d < 900 && (!best || Math.random() < 0.5)) best = q; } if (best) return best; } const x = U.rand(W * 0.05, W * 0.95); return { x, y: Math.min(U.rand(H * 0.1, H * 0.6), topY(x) - 70), air: true }; }
  function mkFolk(i) { const r = U.rng(900 + i * 37), q = perches.length ? U.pick(perches) : { x: Math.random() * E.w, y: E.h * 0.4 }; return { x: q.x, y: q.y, state: 'stand', t: U.rand(1, 6), dir: Math.random() < 0.5 ? -1 : 1, wing: Math.random() * 6, c: ['#ff7a9c', '#5ab0ff', '#ffc84a', '#8fe08a', '#c79bff', '#ff9f5a'][i % 6], hair: ['#5a3a22', '#f2d27a', '#2a2a3a', '#c4552a', '#f4f0ea'][(r() * 5) | 0], skin: ['#ffdcc0', '#e8b08a', '#b07a52', '#ffe8d4'][(r() * 4) | 0], halo: r() < 0.25, from: null, to: null, u: 0, dur: 1 }; }
  function topY(x, list = tops) { let best = 1e9; for (const p of list) { const dx = x - p.x, rr = p.r * 0.86; if (Math.abs(dx) < rr * 0.8) best = Math.min(best, p.y - 11 - Math.sqrt(rr * rr - dx * dx)); } return best; }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ life on the clouds
  const inPuff = (x, y, pad = 0, list = tops) => list.some((p) => (x - p.x) ** 2 + (y - p.y) ** 2 < (p.r + pad) ** 2);
  function bottomY(x, list) { let best = -1e9; for (const p of list) { const dx = x - p.x, rr = p.r * 0.9; if (Math.abs(dx) < rr * 0.8) best = Math.max(best, p.y + Math.sqrt(rr * rr - dx * dx)); } return best; }
  const ownPuffs = (P, c) => P.filter((p) => p.x > c.x0 - 170 && p.x < c.x1 + 170 && p.y > c.y0 - 170 && p.y < c.y1 + 170);

  // the sails of the windmill on the far isle: four latticed vanes turning on the painted tower
  function drawMills(g, t, n, d) {
    const mix = (a, b, k) => a.map((v, i) => U.lerp(v, b[i], k)), tone = (day, dusk, night) => 'rgb(' + mix(mix(day, night, n), dusk, d * 0.85).map(Math.round).join(',') + ')';
    const cloth = tone([244, 236, 224], [214, 146, 140], [150, 140, 186]), frame = tone([150, 116, 92], [104, 56, 84], [78, 66, 118]);
    for (const m of mills) {
      g.save(); g.translate(m.x, m.y); g.scale(m.f, m.f); g.rotate(t * 0.9); g.lineWidth = 1.3; g.strokeStyle = frame; g.fillStyle = cloth;
      for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.beginPath(); g.moveTo(0, 0); g.lineTo(28, 0); g.stroke(); g.fillRect(7, 0, 21, 7); g.strokeRect(7, 0, 21, 7); g.beginPath(); for (const x of [14, 21]) { g.moveTo(x, 0); g.lineTo(x, 7); } g.stroke(); }
      g.fillStyle = frame; U.circle(g, 0, 0, 2.8); g.fill(); g.restore();
    }
  }

  // the painted waterfalls run: short bright threads sliding down each one
  function drawFalls(g, t) {
    g.strokeStyle = '#fff'; g.lineCap = 'round';
    for (let k = 0; k < falls.length; k++) { const f = falls[k]; g.lineWidth = Math.max(1, f.w * 0.16);
      for (let i = 0; i < 5; i++) { const p = (t * (38 + (i % 3) * 7) / f.len + i * 0.2 + k * 0.37) % 1, x = f.x + (((i * 37) % 9) / 9 - 0.5) * f.w * (0.9 + p), y = f.y + p * f.len * 0.86; g.globalAlpha = 0.55 * Math.sin(p * Math.PI); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 8 + p * 12); g.stroke(); } }
    g.globalAlpha = 1;
  }

  // cloud fishers: straw-hatted folk in little rowboats on the cloud sea (a White Sea: thick enough to float on, full
  // of sky fish). f.y is the waterline; a boat only moors where no icon, cloud or waterfall reaches down to it.
  const boatX = (f, t) => f.x + Math.sin(t * 0.11 + f.ph) * 26;
  function buildFishers(icons, P) {
    fishers = [];
    const W = E.w, H = E.h, y = H - 104, max = 1, r = U.rng(131);
    const clear = (x) => { for (let dx = -120; dx <= 120; dx += 24) for (let dy = -75; dy <= 20; dy += 19) if (U.onIcon(icons, x + dx, y + dy, 8) || inPuff(x + dx, y + dy, 4, P)) return false; return true; };
    for (let i = 0; i < 60 && fishers.length < max; i++) {
      const x = U.lerp(150, W - 150, r()); if (fishers.some((f) => Math.abs(f.x - x) < W * 0.22) || !clear(x)) continue;
      const k = fishers.length;
      fishers.push({ x, y, side: x < W / 2 ? 1 : -1, st: 'wait', t: 4 + r() * 14, what: 'fish', ph: r() * 6, c: ['#e63946', '#2a9d8f', '#5a6cff'][k % 3], hull: ['#a36a34', '#c4552a', '#7a6ab0'][k % 3], leap: 3 + r() * 8 });
    }
  }
  function updFishers(dt) {
    for (const f of fishers) {
      f.leap -= dt; if (f.leap < 0) f.leap = U.rand(6, 16);
      f.t -= dt; if (f.t > 0) continue;
      if (f.st === 'wait') { f.st = 'bite'; f.t = 1.6; f.what = U.pick(['fish', 'fish', 'fish', 'star', 'boot', 'squid']); }
      else if (f.st === 'bite') { f.st = 'reel'; f.t = 2.6; }
      else if (f.st === 'reel') { f.st = 'show'; f.t = 3.2; if (quipCool < 0) { E.say(boatX(f, E.time), f.y - 76, { fish: 'a flying fish! it is very surprised', star: 'caught a star. do not tell the night.', boot: 'one boot. only four hundred to a pair.', squid: 'a sky squid. we are both confused.' }[f.what], 2.8); quipCool = 7; } }
      else { f.st = 'wait'; f.t = U.rand(9, 24); }
    }
  }
  function drawCatch(g, what, x, y, t) {
    g.save(); g.translate(x, y);
    if (what === 'fish') { g.rotate(-Math.PI / 2 + Math.sin(t * 14) * 0.35); g.fillStyle = '#ff9f43'; U.ellipse(g, 0, 0, 10, 5); g.fill(); g.beginPath(); g.moveTo(-8, 0); g.lineTo(-16, -6); g.lineTo(-16, 6); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(1, -2); g.lineTo(-8, -13 - Math.sin(t * 18) * 3); g.lineTo(-4, -2); g.fill(); g.fillStyle = '#1a2040'; U.circle(g, 6, -1, 1.3); g.fill(); }
    else if (what === 'star') { g.drawImage(warmGlow, -20, -14, 40, 40); g.translate(0, 6); g.rotate(t * 2); g.fillStyle = '#ffe14d'; U.poly(g, Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 3.5 : 8.5; return [Math.cos(a) * r, Math.sin(a) * r]; })); g.fill(); }
    else if (what === 'boot') { g.rotate(Math.sin(t * 4) * 0.3); g.fillStyle = '#7a4a22'; g.beginPath(); g.moveTo(-4, 0); g.lineTo(4, 0); g.lineTo(4, 10); g.lineTo(11, 12); g.lineTo(11, 17); g.lineTo(-4, 17); g.closePath(); g.fill(); g.fillStyle = '#4e2f14'; g.fillRect(-4, 15, 15, 3); }
    else { g.fillStyle = '#ff7aa8'; U.ellipse(g, 0, 7, 6.5, 8); g.fill(); g.strokeStyle = '#ff7aa8'; g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 2.5, 12); g.quadraticCurveTo(i * 5, 17, i * 3.5 + Math.sin(t * 10 + i) * 3, 22); g.stroke(); } g.fillStyle = '#fff'; U.circle(g, -2.5, 7, 2); g.fill(); U.circle(g, 2.5, 7, 2); g.fill(); g.fillStyle = '#1a2040'; U.circle(g, -2.5, 7, 1); g.fill(); U.circle(g, 2.5, 7, 1); g.fill(); }
    g.restore();
  }
  function splash(g, x, y, u) { for (let i = 0; i < 7; i++) { const a = Math.PI * (1.1 + i * 0.133), d = 6 + u * 24; g.fillStyle = `rgba(255,255,255,${0.95 * (1 - u)})`; U.circle(g, x + Math.cos(a) * d, y + Math.sin(a) * d * (1 - u * 0.4), 5.5 * (1 - u * 0.6)); g.fill(); } }
  function drawFisher(g, f, t) {
    const s = f.side, bite = f.st === 'bite', reel = f.st === 'reel', show = f.st === 'show', x = boatX(f, t), bob = Math.sin(t * 1.4 + f.ph) * 2.5, y = f.y + bob, tilt = Math.sin(t * 1.1 + f.ph) * 0.035;
    const lift = bite ? Math.sin(t * 22) * 2.5 : reel ? 8 : show ? 6 : 0, tx = x + s * 70, ty = y - 50 - lift, sea = f.y + 6, lx = x + s * 92;
    // a sky fish leaping out of the cloud sea behind the boat
    if (f.leap < 1) { const u = 1 - f.leap, fx = x - s * (62 + u * 46), fy = sea - Math.sin(u * Math.PI) * 54; g.save(); g.translate(fx, fy); g.scale(-s, 1); g.rotate((u - 0.5) * 2.2); g.fillStyle = '#5ac8e8'; U.ellipse(g, 0, 0, 11, 5); g.fill(); g.beginPath(); g.moveTo(-9, 0); g.lineTo(-17, -6); g.lineTo(-17, 6); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(2, -2); g.lineTo(-8, -14 - Math.sin(t * 18) * 3); g.lineTo(-4, -2); g.fill(); g.fillStyle = '#1a2040'; U.circle(g, 6, -1, 1.3); g.fill(); g.restore(); if (u < 0.3) splash(g, x - s * 62, sea, u / 0.3); if (u > 0.7) splash(g, x - s * 108, sea, (u - 0.7) / 0.3); }
    g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, 1);
    // angler: folded wings, knees up in the boat, straw hat
    g.save(); g.translate(-4, -12); g.scale(1.5, 1.5);
    g.fillStyle = '#dfe8ff'; g.beginPath(); g.moveTo(-3, -11); g.quadraticCurveTo(-13, -19, -17, -8); g.quadraticCurveTo(-11, -8, -12, -3); g.quadraticCurveTo(-7, -4, -3, -6); g.fill();
    g.strokeStyle = '#3d4a8a'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -2); g.lineTo(7, -7); g.lineTo(11, 0); g.stroke();
    g.fillStyle = f.c; g.beginPath(); g.moveTo(-4.5, 2); g.lineTo(-3.5, -13); g.lineTo(2.5, -13); g.lineTo(3.5, 2); g.closePath(); g.fill();
    g.fillStyle = '#ffdcc0'; U.circle(g, 0, -16.5, 3.8); g.fill(); g.fillStyle = '#2a2030'; U.circle(g, 2.2, -16.5, 0.7); g.fill();
    g.fillStyle = '#e8b84a'; U.ellipse(g, 0, -19, 8, 2); g.fill(); g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(0, -19.4, 4.6, Math.PI, 0); g.fill(); g.fillStyle = '#e63946'; g.fillRect(-4.6, -21, 9.2, 1.7);
    g.restore();
    // a bucket of catch and a stern lantern on a post
    g.fillStyle = '#8fa8c8'; g.fillRect(16, -21, 11, 11); g.fillStyle = '#5ac8e8'; g.beginPath(); g.moveTo(19, -20); g.lineTo(17, -28); g.lineTo(22, -25); g.lineTo(25, -29); g.lineTo(24, -20); g.fill();
    g.strokeStyle = '#6b4a2b'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-36, -10); g.lineTo(-36, -36); g.lineTo(-29, -36); g.stroke(); g.fillStyle = '#ffd76a'; g.fillRect(-32, -35, 7, 9); g.fillStyle = '#6b4a2b'; g.fillRect(-33, -36, 9, 2); g.fillRect(-33, -27, 9, 2);
    // clinker-built rowboat
    g.fillStyle = f.hull; g.beginPath(); g.moveTo(-46, -14); g.quadraticCurveTo(0, -6, 50, -17); g.quadraticCurveTo(42, 12, 14, 16); g.lineTo(-20, 16); g.quadraticCurveTo(-42, 10, -46, -14); g.fill();
    g.fillStyle = 'rgba(40,20,50,.22)'; g.beginPath(); g.moveTo(-42, 0); g.quadraticCurveTo(2, 8, 44, -1); g.quadraticCurveTo(34, 14, 14, 16); g.lineTo(-20, 16); g.quadraticCurveTo(-36, 12, -42, 0); g.fill();
    g.strokeStyle = '#f2d9a8'; g.lineWidth = 3.5; g.beginPath(); g.moveTo(-46, -14); g.quadraticCurveTo(0, -6, 50, -17); g.stroke(); g.strokeStyle = 'rgba(60,30,15,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-43, -4); g.quadraticCurveTo(0, 4, 46, -7); g.stroke();
    g.restore();
    // rod, line and bobber riding on the cloud surface
    const hx = x + s * 6, hy = y - 24;
    g.lineCap = 'round'; g.strokeStyle = '#7a4a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(hx, hy); g.quadraticCurveTo(x + s * 46, y - 58 - lift * 0.4, tx, ty); g.stroke(); g.fillStyle = '#ffdcc0'; U.circle(g, hx + s * 3, hy - 2, 2.6); g.fill();
    let bx = lx, by = sea + Math.sin(t * 2 + f.ph) * 1.5; if (bite) by += Math.abs(Math.sin(t * 17)) * 6; const u = reel ? U.smooth(U.clamp(1 - f.t / 2.6, 0, 1)) : show ? 1 : 0; bx = U.lerp(bx, tx + s * 3, u); by = U.lerp(by, ty + 20, u);
    g.strokeStyle = 'rgba(60,70,110,.8)'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(tx, ty); g.lineTo(bx, by); g.stroke();
    // cloud swell lapping over the keel, so the boat sits IN the sea: same tones as the painted strips, fading out
    { const { n, d } = skyPhase(), mix = (p, q, k) => p.map((v, i) => U.lerp(v, q[i], k)), tone = (day, dusk, night, al) => 'rgba(' + mix(mix(day, night, n), dusk, d * 0.85).map(Math.round).join(',') + ',' + al + ')';
      for (const [oy, wide, day, dusk, night] of [[0, 1, [176, 200, 230], [100, 50, 108], [100, 86, 144]], [6, 0.82, [216, 229, 244], [122, 62, 126], [122, 102, 164]]]) {
        const top = f.y + 8 + oy, sway = Math.sin(t * 1.2 + f.ph + oy) * 1.5, gr = g.createLinearGradient(0, top - 6, 0, top + 34);
        gr.addColorStop(0, tone(day, dusk, night, 0.95)); gr.addColorStop(0.4, tone(day, dusk, night, 0.7)); gr.addColorStop(1, tone(day, dusk, night, 0));
        g.fillStyle = gr; g.beginPath(); g.moveTo(x - 112 * wide, top + 34); g.quadraticCurveTo(x - 104 * wide, top + 14, x - 76 * wide, top + 14);
        for (const [cx, cy, ex, ey] of [[-66, -2, -40, 6], [-22, -6 + sway, 2, 5], [28, -7 - sway, 46, 6], [70, -1, 80, 14]]) g.quadraticCurveTo(x + cx * wide, top + cy, x + ex * wide, top + ey);
        g.quadraticCurveTo(x + 106 * wide, top + 14, x + 116 * wide, top + 34); g.fill(); } }
    if (!reel && !show) { g.fillStyle = '#fff'; U.circle(g, bx, by, 3.6); g.fill(); g.fillStyle = '#e63946'; g.beginPath(); g.arc(bx, by, 3.6, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(120,170,230,.8)'; g.lineWidth = 1.2; U.ellipse(g, bx, by + 3, 7 + (t * 9 % 6), 2.2); g.stroke(); } else drawCatch(g, f.what, bx, by, t);
    if (reel && u < 0.35) splash(g, lx, sea, u / 0.35);
    if (bite) { g.fillStyle = '#ffe14d'; g.fillRect(x - s * 4 - 1.7, y - 68, 3.4, 10); U.circle(g, x - s * 4, y - 53, 2); g.fill(); }
  }

  // the news gull: flies house to house, drops a letter at each, then leaves
  function mailStops() { return feats.filter((q) => HOUSEY.includes(q.kind) && q.x > 40 && q.x < E.w - 40 && q.y > 130 && !U.onIcon(E.icons, q.x, q.y - 98, 10)); }
  function mailLeg(to, house) { const m = mail, d = U.dist(m.x, m.y, to[0], to[1]); m.from = [m.x, m.y]; m.to = to; m.house = house; m.u = 0; m.dur = Math.max(1.4, d / 150); m.lift = 40 + d * 0.12; m.dir = to[0] > m.x ? 1 : -1; }
  function mailNext() { const q = mail.stops.shift(); if (q) mailLeg([q.x, q.y - 94], q); else mailLeg([mail.x > E.w / 2 ? E.w + 100 : -100, U.rand(60, E.h * 0.3)], null); }
  function updMail(dt) {
    const m = mail; m.ph += dt;
    for (let i = letters.length - 1; i >= 0; i--) { const l = letters[i]; l.t += dt; if (l.t > 2.6) letters.splice(i, 1); }
    if (m.state === 'wait') { m.wait -= dt; if (m.wait > 0) return; const all = mailStops(); if (!all.length) { m.wait = 10; return; } m.stops = []; const n = Math.min(all.length, 2 + ((Math.random() * 3) | 0)); while (m.stops.length < n) m.stops.push(all.splice((Math.random() * all.length) | 0, 1)[0]); const dir = m.stops[0].x < E.w / 2 ? -1 : 1; m.x = dir < 0 ? -100 : E.w + 100; m.y = U.rand(80, E.h * 0.35); m.state = 'fly'; mailNext(); return; }
    if (m.state === 'hover') { m.t -= dt; m.y = m.to[1] + Math.sin(m.ph * 5) * 3; if (m.t < 0) { m.state = 'fly'; mailNext(); } return; }
    m.u += dt / m.dur; const u = Math.min(1, m.u), e = U.smooth(u); m.x = U.lerp(m.from[0], m.to[0], e); m.y = U.lerp(m.from[1], m.to[1], e) - Math.sin(e * Math.PI) * Math.min(m.lift, Math.max(0, Math.min(m.from[1], m.to[1]) - 30));
    if (u >= 1) { if (!m.house) { m.state = 'wait'; m.wait = U.rand(30, 60); return; } m.state = 'hover'; m.t = 1.5; letters.push({ x: m.x, y: m.y + 9, ty: m.house.y - 29, t: 0 }); if (quipCool < 0 && Math.random() < 0.55) { E.say(m.x, m.y - 24, U.pick(['extra! extra! cloud does cloud things', 'one letter. it is mostly feathers.', 'postage due: one small fish']), 2.6); quipCool = 7; } }
  }
  function drawMail(g) {
    for (const l of letters) { const u = Math.min(1, l.t / 1.7), x = l.x + Math.sin(l.t * 5) * 9 * (1 - u), y = U.lerp(l.y, l.ty, u); g.save(); g.globalAlpha = l.t > 2 ? Math.max(0, (2.6 - l.t) / 0.6) : 1; g.translate(x, y); g.scale(0.7, 0.7); g.rotate(Math.sin(l.t * 6) * 0.4 * (1 - u)); g.fillStyle = '#fff8e8'; g.fillRect(-7, -4.5, 14, 9); g.strokeStyle = '#8a6a4a'; g.lineWidth = 0.9; g.strokeRect(-7, -4.5, 14, 9); g.beginPath(); g.moveTo(-7, -4.5); g.lineTo(0, 1); g.lineTo(7, -4.5); g.stroke(); g.fillStyle = '#e63946'; U.circle(g, 0, 1, 1.8); g.fill(); g.restore(); }
    const m = mail; if (m.state === 'wait') return;
    const flap = Math.sin(m.ph * (m.state === 'hover' ? 15 : 10));
    g.save(); g.translate(m.x, m.y); g.scale(m.dir * 0.68, 0.68);
    const wing = (c, tip, k, ox) => { g.save(); g.translate(ox, -3); g.scale(1, k); g.fillStyle = c; g.beginPath(); g.moveTo(7, 0); g.quadraticCurveTo(0, -24, -22, -26); g.quadraticCurveTo(-16, -18, -18, -15); g.quadraticCurveTo(-10, -12, -12, -8); g.quadraticCurveTo(-6, -4, -8, 1); g.closePath(); g.fill(); g.fillStyle = tip; g.beginPath(); g.moveTo(-22, -26); g.quadraticCurveTo(-11, -25, -6, -18); g.quadraticCurveTo(-14, -18, -18, -15); g.closePath(); g.fill(); g.restore(); };
    wing('#c9d4ee', '#4a5578', flap * 0.9 + 0.1, 4);
    g.fillStyle = '#f2a541'; g.beginPath(); g.moveTo(-3, 6); g.lineTo(-8, 13); g.lineTo(-3, 12); g.lineTo(2, 7); g.fill();
    g.fillStyle = '#e4eaf8'; g.beginPath(); g.moveTo(-13, -2); g.lineTo(-27, -6); g.lineTo(-24, 1); g.lineTo(-27, 5); g.lineTo(-12, 4); g.fill();
    g.fillStyle = '#fff'; U.ellipse(g, 0, 0, 17, 9); g.fill(); U.circle(g, 14, -7, 7.5); g.fill(); g.fillStyle = '#d6def2'; U.ellipse(g, -1, 4, 13, 4); g.fill();
    g.fillStyle = '#ffb703'; g.beginPath(); g.moveTo(20, -8); g.lineTo(31, -4.5); g.lineTo(20, -2.5); g.fill(); g.fillStyle = '#e63946'; U.circle(g, 26, -4.4, 1.2); g.fill();
    g.fillStyle = '#1a2040'; U.circle(g, 16.5, -8, 1.5); g.fill();
    g.fillStyle = '#3566c8'; g.beginPath(); g.arc(12.5, -11.5, 6.8, Math.PI, 0); g.fill(); g.fillRect(14, -12.5, 10, 2.2); g.fillStyle = '#fff'; U.circle(g, 12.5, -15, 1.6); g.fill();
    g.strokeStyle = '#6b4a2b'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(6, -8); g.lineTo(-4, 7); g.stroke(); g.fillStyle = '#a36a34'; g.fillRect(-10, 3, 13, 10); g.fillStyle = '#c98f4e'; g.fillRect(-10, 3, 13, 4); g.fillStyle = '#fff8e8'; g.fillRect(-8, 0, 8, 3);
    wing('#ffffff', '#5a668c', flap, 0);
    g.restore();
  }

  // the merchant balloon: finds a clear patch of sky beside the clouds, docks, trades, drifts off
  function dockClear(x, y) { for (let dx = -64; dx <= 64; dx += 32) for (let dy = -98; dy <= 88; dy += 31) if (U.onIcon(E.icons, x + dx, y + dy, 8) || inPuff(x + dx, y + dy) || feats.some((q) => Math.abs(q.x - x - dx) < 55 && Math.abs(q.y - 44 - y - dy) < 68)) return false; return true; }
  function findDock() { let best = null, bs = 1e9; const used = strips_(shop); for (let x = 130; x <= E.w - 130; x += 40) for (let y = 150; y <= E.h - 270; y += 36) { if (used.some(([a, b]) => y + BOX.shop[1] < b && y + BOX.shop[3] > a) || !dockClear(x, y)) continue; let d = 700; for (const q of perches) d = Math.min(d, U.dist(x, y + 40, q.x, q.y)); const sc = d + Math.random() * 90; if (sc < bs) { bs = sc; best = [x, y]; } } return best; }
  function leaveDock() { const s = shop; s.state = 'out'; s.t = 0; s.from = [s.x, s.y]; s.to = [s.x > E.w / 2 ? E.w + 200 : -200, s.y]; s.dur = Math.abs(s.to[0] - s.x) / 65 + 2; for (const f of folk) if (f.shop) { if (f.state === 'stand') f.t = 0; else { f.shop = false; takeOff(f, true, perches.length ? undefined : { x: f.x, y: f.y - 120, air: true }); } } }
  function updShop(dt) {
    const s = shop; s.ph += dt;
    if (s.state === 'wait') { s.wait -= dt; if (s.wait > 0 || !perches.length || E.icons.some((i) => i.grow < 0.99)) return; const d = findDock(); if (!d) { s.wait = 30; return; } s.x = d[0] < E.w / 2 ? -200 : E.w + 200; s.y = d[1]; s.from = [s.x, s.y]; s.to = d; s.t = 0; s.dur = Math.abs(d[0] - s.x) / 70 + 2; s.state = 'in'; return; }
    s.t += dt;
    if (s.state === 'docked') { if (s.t > 40) leaveDock(); else if (quipCool < 0 && Math.random() < dt * 0.12) { E.say(s.x, s.y - 100, U.pick(['fresh sky fruit! barely fallen!', 'two clouds for the price of one cloud', 'genuine rainbow, slightly used', 'we accept shells, coins and compliments']), 3); quipCool = 7; } return; }
    const u = Math.min(1, s.t / s.dur), e = s.state === 'in' ? U.outCubic(u) : u * u; s.x = U.lerp(s.from[0], s.to[0], e); s.y = U.lerp(s.from[1], s.to[1], e);
    if (u >= 1) { if (s.state === 'in') { s.state = 'docked'; s.t = 0; for (const f of folk) if (f.state === 'stand' && Math.random() < 0.7) f.t = Math.random() * 3; } else { s.state = 'wait'; s.wait = U.rand(70, 130); } }
  }
  const shopBob = () => (shop.state === 'docked' ? 0 : Math.sin(shop.ph * 1.3) * 4);
  function drawShop(g, t) {
    const s = shop; if (s.state === 'wait') return;
    g.save(); g.translate(s.x, s.y + shopBob()); g.scale(SK, SK); g.drawImage(shopSpr, -120, -150);
    g.fillStyle = '#6b4a2b'; g.fillRect(-1, -158, 2, 18); g.fillStyle = '#ffd23f'; g.beginPath(); g.moveTo(1, -158); g.quadraticCurveTo(14, -157 + Math.sin(t * 5) * 3, 27, -152 + Math.sin(t * 5 + 1) * 4); g.lineTo(1, -146); g.fill();
    for (const [x, y] of SHOP_LAMPS) { const sw = Math.sin(t * 2 + x) * 2.5; g.strokeStyle = '#4e2f14'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + sw, y + 4); g.stroke(); g.fillStyle = '#ff5d45'; U.ellipse(g, x + sw, y + 11, 6.5, 8); g.fill(); g.fillStyle = '#ffd76a'; U.ellipse(g, x + sw, y + 11, 3, 6); g.fill(); }
    g.restore();
  }

  // ------------------------------------------------------------ night: a clear spot for the moon, twinkles, lights
  function buildNightSpots(P) {
    const W = E.w, H = E.h, r = U.rng(63); stars = [];
    for (let i = 0; i < 90 && stars.length < 30; i++) { const x = r() * W, y = r() * H * 0.34; if (!inPuff(x, y, 12, P) && !solids.some(([a, b, c, d]) => x > a - 8 && x < c + 8 && y > b - 8 && y < d + 8)) stars.push({ x, y, ph: r() * TAU, s: 2 + r() * 3.5 }); }
  }
  // storm and lightning interplay: a strike (flash) or the serpent's own glow lifts the night so both stay readable
  function tintFor(n, d) {
    const lift = Math.max(flash, serp ? serp.dark * 0.3 : 0), calm = serp ? 1 - serp.dark : 1;
    const mix = (a, b, k) => a.map((v, i) => U.lerp(v, b[i], k));
    let c = mix([255, 255, 255], [222, 224, 244], n); c = mix(c, [255, 240, 232], d * 0.75 * calm);
    return mix(c, [255, 255, 255], U.clamp(lift, 0, 1) * 0.85);
  }
  function drawNight(g, t, n, d) {
    if (n <= 0.001 && d <= 0.001) return;
    const c = tintFor(n, d); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`; g.fillRect(0, 0, E.w, E.h);
    if (n > 0.02) {
      g.globalCompositeOperation = 'lighter';
      const clear = serp ? 1 - serp.dark : 1;
      if (clear > 0.02) {
        g.lineWidth = 1;
        for (const s of stars) { const a = n * n * clear * (0.35 + 0.65 * Math.max(0, Math.sin(t * 1.4 + s.ph))), L = s.s; g.strokeStyle = `rgba(220,235,255,${a})`; g.beginPath(); g.moveTo(s.x - L, s.y); g.lineTo(s.x + L, s.y); g.moveTo(s.x, s.y - L); g.lineTo(s.x, s.y + L); g.stroke(); }
      }
      const glow = (x, y, r, a) => { g.globalAlpha = n * a; g.drawImage(warmGlow, x - r, y - r, r * 2, r * 2); };
      const pane = (x, y, w, h) => { g.globalAlpha = n * 0.7; g.fillStyle = '#ffa832'; g.fillRect(x, y, w, h); };
      for (const q of feats) {
        if (!HOUSEY.includes(q.kind)) { if (q.kind !== 'floater') glow(q.x, q.y - 55, 47, q.kind === 'puff' ? 0.4 : 0.25); continue; }
        const k = q.k, fl = 0.9 + Math.sin(t * 3 + q.ph * 5) * 0.1;
        const win = SP[q.kind] && SP[q.kind].win ? SP[q.kind].win : q.kind === 'tower' ? [[-4, -48, 8, 10]] : q.kind === 'wm' ? [[-3, -35, 6, 8]] : q.kind === 'shell' ? [[1, -9, 8, 11]] : q.kind === 'dome' ? [[-9, -18, 5, 14], [1, -18, 5, 14], [11, -18, 5, 14]] : [[-12, -11, 9, 9], [4, -11, 9, 9]];
        for (const [x, y, w, h] of win) { pane(q.x + x * k, q.y + y * k, w * k, h * k); glow(q.x + (x + w / 2) * k, q.y + (y + h / 2) * k, 19, 0.38 * fl); }
      }
      for (const f of fishers) glow(boatX(f, t) - f.side * 28, f.y - 31 + Math.sin(t * 1.4 + f.ph) * 2.5, 28, 0.9);
      if (shop.state !== 'wait') for (const [x, y] of SHOP_LAMPS) { const lx = shop.x + x * SK, ly = shop.y + shopBob() + (y + 11) * SK; if (!inPuff(lx, ly)) glow(lx, ly, 21, 0.95); }
      for (const s of ships) if (s.wait <= 0 && s.kind === 'pavilion') { const lx = s.x, ly = s.y + Math.sin(s.ph * 1.2) * 5 + 32 * s.sc; if (!inPuff(lx, ly)) glow(lx, ly, 44 * s.sc, 0.7); }
    }
    g.restore();
  }

  // After dark the phoenix lights up the world around it, and the storm does so at any hour. Drawn additively;
  // every glow is a cached sprite (U.glow), so nothing builds gradients per frame.
  function drawNightLights(g, t, n, storm) {
    if (storm <= 0.01 && n <= 0.01) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    const W = E.w, H = E.h, sea = H - 112, unit = Math.min(H / 1080, W / 1500);
    // a soft round light, optionally squashed flat so it reads as a reflection lying on the cloud sea
    const lamp = (x, y, r, rgb, a, sy = 1) => { if (a <= 0.005) return; g.save(); g.translate(x, y); g.scale(1, sy); U.glow(g, 0, 0, r, 'rgba(' + rgb + ',A)', Math.min(1, a)); g.restore(); };
    // the phoenix: a warm haze that breathes with its wingbeat, trails down the plumes and gilds the clouds below
    if (visitor.wait <= 0 && VISITORS[visitor.i][0] === 'phoenix') {
      const size = VISITORS[visitor.i][2] * unit, x = visitor.x, y = visitor.y + Math.sin(visitor.ph * 0.7) * 5, beat = 0.9 + Math.sin(visitor.ph * 4.2) * 0.1;
      lamp(x, y, 480 * size, '255,120,50', n * 0.34 * beat);
      lamp(x, y - 8 * size, 220 * size, '255,170,80', n * 0.5 * beat);
      for (let i = 1; i <= 3; i++) lamp(x - visitor.dir * i * 90 * size, y + Math.sin(visitor.ph * 3.4 - i) * 12 * size, (130 - i * 22) * size, '255,110,60', n * (0.34 - i * 0.07));
      lamp(x, sea, 430 * size, '255,130,60', n * 0.3 * beat, 0.28);
    }
    // the storm serpent: the lightning in its body leaks blue light into the cloud around it
    if (serp) {
      for (let i = 4; i < SEG; i += 9) { const ss = serp.s - i * GAP_S; if (ss < -40) break; const [x, y] = serpPath(ss, t), flick = Math.max(0, Math.sin(t * 9 + i * 1.7)); lamp(x, y, 150, '90,140,255', storm * serp.dark * (0.1 + 0.16 * flick)); }
      // each strike floods the sky, bursts where it leaves the belly and splashes light across the sea where it lands
      for (const k of serp.strikes) {
        const a = Math.max(0, 1 - k.t / 0.5) * (0.78 + 0.22 * Math.sin(k.t * 70)), [x0, y0] = k.pts[0], [x1, y1] = k.pts[k.pts.length - 1], mid = k.pts[k.pts.length >> 1];
        g.fillStyle = 'rgba(120,160,255,' + (storm * a * 0.2).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
        lamp(x0, y0, 330, '150,190,255', storm * a * 0.75); lamp(mid[0], mid[1], 240, '130,175,255', storm * a * 0.45);
        lamp(x1, y1, 460, '170,205,255', storm * a * 0.62, 0.34); lamp(x1, y1, 100, '225,240,255', storm * a * 0.55);
        g.save(); g.lineJoin = 'round'; for (const [w, col] of [[16, 'rgba(120,170,255,' + (storm * a * 0.3).toFixed(3) + ')'], [3, 'rgba(235,245,255,' + (storm * a).toFixed(3) + ')']]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); k.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } g.restore();
      }
    }
    // a bolt called down by a click lights its landing spot too
    if (bolt) { const a = Math.max(0, 1 - bolt.t / 0.45); lamp(bolt.x, bolt.y, 380, '255,240,170', n * a * 0.7); lamp(bolt.x, sea, 440, '255,235,170', n * a * 0.4, 0.3); }
    g.restore();
  }

  // houses, windmills, bells, trees on the cloud tops (also reused to cut them out of the storm serpent's sheet)
  function drawFeats(g, t, windPush) {
    for (const q of feats) {
      g.save(); g.translate(q.x, q.y); const k = q.k; g.scale(k, k);
      if (q.kind === 'wm') { g.drawImage(SP.wmbase, -45, -80); g.save(); g.translate(0, -48); g.rotate(t * (1.2 + windPush) + q.ph); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = '#fff'; g.strokeStyle = '#c0a98a'; g.lineWidth = 1; g.fillRect(2, -4, 30, 8); g.strokeRect(2, -4, 30, 8); } g.fillStyle = '#6b4a2b'; U.circle(g, 0, 0, 3.5); g.fill(); g.restore(); }
      else if (q.kind === 'tower') { g.drawImage(SP.tower, -50, -90); const ring = q.ring > 0 ? Math.sin(t * 40) * q.ring * 3 : 0; U.glow(g, ring, -2, 22, 'rgba(255,225,90,A)', 0.5 + (q.ring || 0) * 0.4); g.fillStyle = '#ffcf2e'; U.circle(g, ring, -2, 5); g.fill(); g.fillStyle = '#e63946'; g.fillRect(-1, -56, 1.5, 14); g.beginPath(); g.moveTo(0.5, -56); g.lineTo(11 + Math.sin(t * 5) * 2, -52); g.lineTo(0.5, -48); g.fill(); }
      else if (q.kind === 'puff' || q.kind === 'crystal') { g.rotate(Math.sin(t * 1.1 + q.ph) * 0.03 * (1 + windPush * 2)); g.drawImage(SP[q.kind], -48, -82); }
      else if (q.kind === 'willow') { g.rotate(Math.sin(t * 0.9 + q.ph) * 0.025 * (1 + windPush * 2)); g.drawImage(SP.willow, -50, -86); }
      else if (q.kind === 'floater') { const bob = Math.sin(t * 0.9 + q.ph) * 5; g.fillStyle = 'rgba(80,110,160,.18)'; U.ellipse(g, 0, 2, 22 - bob * 0.6, 4); g.fill(); g.drawImage(SP.floater, -55, -112 + bob); }
      else if (q.kind === 'flower') { g.rotate(Math.sin(t * 2 + q.ph) * 0.12); g.drawImage(SP.flower, -20, -28); }
      else { const s = SP[q.kind]; g.drawImage(s, -s.ox, -s.oy, s.uw, s.uh); }
      g.restore();
    }
  }

  // While the storm serpent is out the whole world goes dark - sky, clouds, houses, boats and all - and the eel alone
  // blazes. Painted after everything else: shade the scene, add the storm's light, then lay the eel back on top from
  // its own sheet, with the icon clouds cut out of it so it still passes behind them.
  function drawStorm(g, t, n) {
    const W = E.w, H = E.h;
    if (!serp) { if (eelCv) { eelCv.width = eelCv.height = 0; eelCv = null; } drawNightLights(g, t, n, n); return; }
    const dark = serp.dark, storm = Math.max(n, dark);
    g.fillStyle = 'rgba(4,6,24,' + (dark * U.lerp(0.78, 0.4, n)).toFixed(3) + ')'; g.fillRect(0, 0, W, H);
    drawNightLights(g, t, n, storm);
    const k = 0.75, cw = Math.ceil(W * k), ch = Math.ceil(H * k);
    if (!eelCv) eelCv = document.createElement('canvas');
    if (eelCv.width !== cw || eelCv.height !== ch) { eelCv.width = cw; eelCv.height = ch; }
    const q = eelCv.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, cw, ch); q.setTransform(k, 0, 0, k, 0, 0);
    drawSerpent(q, t);
    // charge the whole body with its own light
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(130,195,255,' + (0.42 * dark).toFixed(3) + ')'; q.fillRect(0, 0, W, H);
    // everything that stands on or hops between the clouds is in FRONT of the serpent: cut it out too
    q.globalCompositeOperation = 'destination-out';
    if (terrain.canvas) q.drawImage(terrain.canvas, 0, 0, W, H);
    drawFeats(q, t, 0); for (const f of folk) drawFolk(q, f, t);
    q.globalCompositeOperation = 'source-over';
    // a blazing aura around the spine, the eel itself, then a white-hot ridge and flaring eye
    const spine = []; for (let i = 0; i < SEG; i++) { const ss = serp.s - i * GAP_S; if (ss < -40) break; spine.push(serpPath(ss, t)); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < spine.length; i += 3) { const [x, y] = spine[i]; if (!inPuff(x, y)) U.glow(g, x, y, 118 - 70 * i / SEG, 'rgba(80,160,255,A)', dark * (0.2 + 0.08 * Math.sin(t * 11 + i))); }
    g.restore();
    g.drawImage(eelCv, 0, 0, W, H);
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const [w, a, col] of [[12, 0.16, '90,170,255'], [4, 0.45, '160,220,255'], [1.6, 0.95, '240,252,255']]) {
      g.strokeStyle = 'rgba(' + col + ',' + (a * dark * (0.85 + 0.15 * Math.sin(t * 23))).toFixed(3) + ')'; g.lineWidth = w; g.beginPath();
      let pen = false; for (const [x, y] of spine) { if (inPuff(x, y)) { pen = false; continue; } pen ? g.lineTo(x, y) : g.moveTo(x, y); pen = true; }
      g.stroke();
    }
    if (spine.length > 2 && !inPuff(spine[0][0], spine[0][1])) U.glow(g, spine[0][0], spine[0][1], 90, 'rgba(150,225,255,A)', 0.75 * dark);
    g.restore();
  }

  // ------------------------------------------------------------ update / draw
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick();
    cyc += dt; updFishers(dt); updMail(dt); updShop(dt);
    const m = E.mouse, t = E.time, W = E.w, H = E.h; quipCool -= dt; flash = Math.max(0, flash - dt * 2.5);
    for (const s of ships) { s.ph += dt; if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) launch(s, BOX[s.kind], shipK(s), 0.12, 0.55); continue; } s.x += s.dir * 34 * s.sc * dt; if ((s.dir > 0 && s.x > W + 260) || (s.dir < 0 && s.x < -260)) { s.wait = U.rand(8, 24); s.x = s.dir > 0 ? -260 : W + 260; } if (quipCool < 0 && Math.random() < dt * 0.012 && s.x > 0 && s.x < W) { E.say(s.x, s.y - 100, U.pick(['cloud ahead. also cloud behind.', 'captain says: vibes only', 'this airship runs on hot air and optimism']), 3); quipCool = 8; } if (m.power > 0.3) { const d = U.dist(s.x, s.y, m.x, m.y); if (d < 220) s.y = U.clamp(s.y + ((s.y - m.y) / d) * 30 * dt, s.home - 8, s.home + 8); } }
    { const v = visitor, [, speed, size, lines] = VISITORS[v.i], reach = 360 * size * H / 1080;
      v.ph += dt;
      if (v.wait > 0) { v.wait -= dt; if (v.wait <= 0) launch(v, BOX[VISITORS[v.i][0]], visK(), 0.08, 0.3); }
      else { v.x += v.dir * speed * dt; v.y = v.home + Math.sin(v.ph * 0.4) * 7 * unit();
        if (!v.said && Math.abs(v.x - W / 2) < W * 0.12 && quipCool < 0) { v.said = true; E.say(v.x, v.y - 90, U.pick(lines), 3); quipCool = 8; }
        if (v.dir > 0 ? v.x > W + reach : v.x < -reach) { v.i = (v.i + 1) % VISITORS.length; v.dir = Math.random() < 0.5 ? 1 : -1; v.x = v.dir > 0 ? -reach : W + reach; v.wait = U.rand(18, 40); v.said = false; } } }
    for (const b of balloons) { b.ph += dt; b.y += (b.home + Math.sin(b.ph * 0.5) * 8 * unit() - b.y) * Math.min(1, dt); for (const o of balloons) if (o !== b && Math.abs(o.x - b.x) < 120 * unit()) b.x += (b.x >= o.x ? 14 : -14) * dt; b.x += (6 + Math.sin(b.ph * 0.2) * 3) * dt; if (b.x > W + 90) { b.x = -90; b.k = (b.k + 3) % BALLOONS.length; } if (m.power > 0.3) { const d = U.dist(b.x, b.y, m.x, m.y); if (d < 200) { b.x += ((b.x - m.x) / d) * 50 * dt; b.y = U.clamp(b.y + ((b.y - m.y) / d) * 50 * dt, b.home - 10 * unit(), b.home + 10 * unit()); } } }
    for (const f of flocks) { if (f.wait > 0) { f.wait -= dt; continue; } f.x += f.dir * 90 * dt; if ((f.dir > 0 && f.x > W + 200) || (f.dir < 0 && f.x < -200)) { f.wait = U.rand(10, 25); f.x = f.dir > 0 ? -120 : W + 120; f.y = U.rand(60, H * 0.7); } }
    bellT -= dt; if (bellT < 0) { bellT = U.rand(18, 36); const f = feats.filter((q) => q.kind === 'tower'); if (f.length) { const q = U.pick(f); q.ring = 1; E.say(q.x, q.y - 91, U.pick(['the cloud bell rings for you', 'ding. you have mail. it is a cloud.']), 2); } }
    for (const q of feats) if (q.ring > 0) q.ring = Math.max(0, q.ring - dt * 0.7);
    if (m.power > 0.3 && Math.hypot(m.vx, m.vy) > 80) wind.push({ x: m.x, y: m.y, a: Math.atan2(m.vy, m.vx), t: 0 });
    for (let i = wind.length - 1; i >= 0; i--) { wind[i].t += dt; if (wind[i].t > 0.8) wind.splice(i, 1); }
    if (Math.random() < dt * 5) sparkles.push({ x: Math.random() * W, y: Math.random() * H * 0.8, t: 0 }); for (let i = sparkles.length - 1; i >= 0; i--) { sparkles[i].t += dt; if (sparkles[i].t > 1) sparkles.splice(i, 1); }
    if (bolt) { bolt.t += dt; if (bolt.t > 0.45) bolt = null; }
    updSerpent(dt);
    // winged folk hop from cloud to cloud: take off, arc over, glide in, rest, chat, repeat
    if (terrain.version !== folkV) { folkV = terrain.version; makePerches(); if ((shop.state === 'docked' && !dockClear(shop.x, shop.y)) || (shop.state === 'in' && !dockClear(shop.to[0], shop.to[1]))) leaveDock(); if (mail.state !== 'wait') { mail.stops = mail.stops.filter((q) => feats.includes(q)); if (mail.house && !feats.includes(mail.house)) { mail.state = 'fly'; mailNext(); } } for (const f of folk) if (f.state === 'stand' && !perches.some((q) => U.dist(q.x, q.y, f.x, f.y) < 8)) takeOff(f, true); }
    // they live on the icon clouds: with nowhere to land (an empty desktop) there are none
    if (!perches.length) folk = [];
    else if (!folk.length) folk = Array.from({ length: Math.max(3, Math.min(6, Math.round(W / 380))) }, (_, i) => mkFolk(i));
    for (const f of folk) {
      f.wing += dt * (f.state === 'fly' ? 16 : 2);
      if (f.state === 'stand') { f.t -= dt; const near = folkHits(f.x, f.y, 2.5, f.shop) || folkHits(f.x, f.y, 0.5, f.shop); if ((f.t < 0 || near) && takeOff(f, near)) { if (quipCool < 0 && Math.random() < 0.25) { E.say(f.x, f.y - 26, U.pick(['commute: zero traffic, some birds', 'brb, cloud hopping', 'wings out, worries down', 'gravity is more of a suggestion']), 2.2); quipCool = 7; } } }
      else { f.re = (f.re || 0) - dt; if (f.re < 0 && f.u < 0.9) { const [hx, hy] = arcAt(...f.from, ...f.to, f.lift === undefined ? liftOf(...f.from, ...f.to) : f.lift, Math.min(1, f.u + 0.7 / f.dur)); if (folkHits(hx, hy, 0.7, f.shop)) { f.re = 0.5; takeOff(f, true, f.shop ? { x: f.to[0], y: f.to[1], shop: true } : undefined); } }
        f.u += dt / f.dur; const u = Math.min(1, f.u), [ax, ay] = f.from, [bx, by] = f.to;
        [f.x, f.y] = arcAt(ax, ay, bx, by, f.lift === undefined ? liftOf(ax, ay, bx, by) : f.lift, u);
        if (u >= 1) { if (f.air) takeOff(f, true); else { f.state = 'stand'; f.t = U.rand(4, 12); } } }
    }
    paperT -= dt; if (paperT < 0 && feats.length) { paperT = U.rand(6, 14); const q = U.pick(feats); if (!inBox(airBoxes(0), q.x, q.y - 40, 24)) papers.push({ x: q.x, y: q.y - 40, vx: U.rand(50, 90) * (Math.random() < 0.5 ? -1 : 1), vy: -20, t: 0, loop: Math.random() < 0.35 ? U.rand(1.5, 3) : -1, a: 0 }); }
    for (let i = papers.length - 1; i >= 0; i--) { const p = papers[i]; p.t += dt; if (p.loop > 0 && p.t > p.loop && p.t < p.loop + 1.4) { p.a += dt * TAU / 1.4; } else { p.vy += 10 * dt; p.a *= 1 - dt; }
      if (m.power > 0.3 && Math.hypot(m.vx, m.vy) > 60 && U.dist(p.x, p.y, m.x, m.y) < 180) { p.vx += m.vx * dt * 0.8; p.vy += m.vy * dt * 0.8; }
      for (const ahead of [1.4, 0.6, 0]) { const b = inBox(airBoxes(ahead), p.x + p.vx * ahead, p.y + p.vy * ahead, 18); if (!b) continue; const up = p.y < (b[1] + b[3]) / 2; p.vy += ((up ? -110 : 110) - p.vy) * Math.min(1, dt * 5); p.vx *= 1 - dt * 1.2; p.a = 0; p.loop = -1; break; }
      const sp = Math.hypot(p.vx, p.vy), base = Math.atan2(p.vy, p.vx), ang = base - p.a * Math.sign(p.vx); p.x += Math.cos(ang) * sp * dt; p.y += Math.sin(ang) * sp * dt;
      if (p.t > 22 || p.x < -100 || p.x > W + 100 || p.y > H + 50) papers.splice(i, 1); }
  }

  // ------------------------------------------------------------ big event: the storm serpent
  // It swims along a wavy path in the FAR sky (drawn behind the icon clouds, houses and ships), so it never covers an
  // icon. The body is a chain of storm-cloud puffs that taper to the tail; sparks crawl along the spine.
  const SEG = 64, GAP_S = 15;
  function serpPath(s, tt) { const sp = serp; return [sp.x0 + sp.dir * s, sp.yb + Math.sin(s * 0.007 + sp.ph + tt * 0.35) * sp.A + Math.sin(s * 0.0021 + sp.ph * 2) * sp.A * 0.6]; }
  function updSerpent(dt) {
    serpT -= dt;
    if (!serp && serpT < 0) { serpT = U.rand(150, 230); const dir = Math.random() < 0.5 ? 1 : -1;
      const A = E.h * U.rand(0.06, 0.09); let yb = E.h * 0.3, best = 1e9; for (let y = E.h * 0.12; y < E.h * 0.55; y += 16) { let c = 0; for (const ic of E.icons) if (ic.grow > 0.1 && Math.abs(ic.cy - y) < A * 1.6 + 90) c++; c += Math.abs(y - E.h * 0.3) / E.h; if (c < best) { best = c; yb = y; } } // the most open band of sky
      serp = { dir, x0: dir > 0 ? -60 : E.w + 60, yb, A, ph: Math.random() * 6, s: 0, v: 120, dark: 0, strikes: [], strikeT: 3, t: 0 };
      if (quipCool < 0) { E.say(E.w / 2, E.h * 0.2, U.pick(['Storm serpent! Tie down the windmills!', 'Is the sky... growling? The sky is growling.', 'Everybody inside the clouds. Yes, that is how clouds work now.']), 3); quipCool = 8; } }
    const s = serp; if (!s) return; s.t += dt; s.s += s.v * dt;
    const tail = s.s - SEG * GAP_S, done = tail > E.w + 200;
    s.dark = done ? Math.max(0, s.dark - dt * 0.6) : Math.min(1, s.dark + dt * 0.4);
    if (done && s.dark <= 0) { serp = null; return; }
    s.strikeT -= dt;
    if (s.strikeT < 0 && !done) { s.strikeT = U.rand(2.5, 4.5); const i = 6 + ((Math.random() * 30) | 0), [bx, by] = serpPath(s.s - i * GAP_S, E.time); if (bx > 0 && bx < E.w) { const pts = [[bx, by]]; let x = bx, y = by; const end = E.h - 110; while (y < end) { y += U.rand(24, 50); x += U.rand(-24, 24); pts.push([x, Math.min(y, end)]); } s.strikes.push({ pts, t: 0 }); flash = Math.max(flash, 0.35); } }
    for (let i = s.strikes.length - 1; i >= 0; i--) { s.strikes[i].t += dt; if (s.strikes[i].t > 0.5) s.strikes.splice(i, 1); }
  }
  function drawSerpent(g, t) {
    const s = serp, W = E.w, H = E.h;
    const pts = []; for (let i = 0; i < SEG; i++) { const ss = s.s - i * GAP_S; if (ss < -40) break; const [x, y] = serpPath(ss, t); pts.push([x, y]); }
    if (pts.length < 3) return;
    s.hx = pts[0][0]; s.hy = pts[0][1];
    // strikes from the belly down into the cloud sea
    for (const k of s.strikes) { const a = 1 - k.t / 0.5; g.save(); g.lineJoin = 'round'; for (const [w, col] of [[14, `rgba(160,200,255,${a * 0.25})`], [5, `rgba(200,225,255,${a * 0.6})`], [2, `rgba(255,255,255,${a})`]]) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); k.pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } g.restore(); }
    // spine -> normals -> a continuous tapered body outline (thick behind the head, thinning to a wisp of a tail)
    const n = pts.length, R = (i) => { const u = i / (SEG - 1); return 6 + 36 * Math.pow(1 - u, 0.8) * Math.min(1, 0.55 + i * 0.12); };
    const nrm = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const edge = (k, scale = 1, off = 0) => pts.map((p, i) => [p[0] + nrm[i][0] * (R(i) * scale * k + off), p[1] + nrm[i][1] * (R(i) * scale * k + off)]);
    const top = nrm[Math.min(4, n - 1)][1] < 0 ? 1 : -1; // which side of the body faces up (lit by the sky)
    const shape = (a, b) => { g.beginPath(); a.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = b.length - 1; i >= 0; i--) g.lineTo(b[i][0], b[i][1]); g.closePath(); };
    const up = edge(top), dn = edge(-top);
    g.save(); g.lineJoin = 'round';
    g.fillStyle = '#2c3352'; shape(up, dn); g.fill(); // the storm-dark body
    g.fillStyle = '#454f72'; shape(edge(top, 0.95), edge(top, -0.1)); g.fill(); // upper half lighter
    g.fillStyle = '#1f2540'; shape(edge(-top, 0.95), edge(-top, 0.45)); g.fill(); // belly in shadow
    // billowing cloud texture along the back, lit on top
    for (let i = 2; i < n - 2; i += 2) { const [x, y] = pts[i], r = R(i), nx = nrm[i][0] * top, ny = nrm[i][1] * top, cx = x + nx * r * 0.55, cy = y + ny * r * 0.55, pr = r * (0.42 + 0.1 * Math.sin(i * 1.7));
      g.fillStyle = '#56618a'; U.circle(g, cx, cy, pr); g.fill(); g.fillStyle = 'rgba(190,205,240,.45)'; g.beginPath(); g.arc(cx, cy, pr, Math.atan2(ny, nx) - 1.1, Math.atan2(ny, nx) + 1.1); g.arc(cx - nx * pr * 0.25, cy - ny * pr * 0.25, pr * 0.85, Math.atan2(ny, nx) + 1.0, Math.atan2(ny, nx) - 1.0, true); g.fill(); }
    // wispy crest fins swept back
    for (let i = 4; i < n - 8; i += 4) { const [x, y] = pts[i], [bx, by] = pts[i + 2], r = R(i), nx = nrm[i][0] * top, ny = nrm[i][1] * top, fl = Math.sin(t * 3 + i) * 0.15;
      g.fillStyle = '#3a4466'; g.beginPath(); g.moveTo(x + nx * r * 0.8, y + ny * r * 0.8); g.quadraticCurveTo(x + nx * r * (1.6 + fl), y + ny * r * (1.6 + fl), bx + nx * r * (1.9 + fl), by + ny * r * (1.9 + fl)); g.quadraticCurveTo(bx + nx * r * 1.1, by + ny * r * 1.1, bx + nx * r * 0.7, by + ny * r * 0.7); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(170,190,235,.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x + nx * r * 0.9, y + ny * r * 0.9); g.quadraticCurveTo(x + nx * r * (1.5 + fl), y + ny * r * (1.5 + fl), bx + nx * r * (1.85 + fl), by + ny * r * (1.85 + fl)); g.stroke(); }
    // a moonlit rim along the back
    g.strokeStyle = 'rgba(200,215,250,.5)'; g.lineWidth = 2; g.beginPath(); up.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    // lightning living inside the body: flickering veins that run along the spine and light it from within
    g.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { const on = Math.sin(t * (7 + k * 3) + k * 2) > 0.2; if (!on) continue; const i0 = ((t * 6 + k * 19) | 0) % Math.max(2, n - 10), seg = pts.slice(i0, i0 + 9); if (seg.length < 3) continue;
      U.glow(g, seg[4] ? seg[4][0] : seg[0][0], seg[4] ? seg[4][1] : seg[0][1], R(i0) * 2.2, 'rgba(120,170,255,A)', 0.45);
      g.strokeStyle = 'rgba(210,235,255,.9)'; g.lineWidth = 1.6; g.beginPath(); seg.forEach(([x, y], q) => { const j = (Math.sin(t * 60 + q * 7 + k) * 0.5) * R(i0 + q) * 0.6, xx = x + nrm[i0 + q][0] * j, yy = y + nrm[i0 + q][1] * j; q ? g.lineTo(xx, yy) : g.moveTo(xx, yy); }); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
    // the head: long skull, a jaw that works, swept-back horns of cloud, a glowing eye and crackling whiskers
    const [hx, hy] = pts[0], [nx2, ny2] = pts[2], a = Math.atan2(hy - ny2, hx - nx2), flip = Math.cos(a) >= 0 ? 1 : -1, HS = R(0) / 30;
    g.translate(hx, hy); g.rotate(a); g.scale(HS * 1.5, HS * 1.5 * flip);
    g.fillStyle = '#3a4466'; for (const [ox, oy, l] of [[-6, -20, 46], [-12, -12, 40]]) { g.beginPath(); g.moveTo(ox, oy); g.quadraticCurveTo(ox - l * 0.5, oy - 18, ox - l, oy - 14 + Math.sin(t * 2 + ox) * 3); g.quadraticCurveTo(ox - l * 0.5, oy - 6, ox + 6, oy + 4); g.fill(); }
    const jaw = 0.1 + Math.max(0, Math.sin(t * 1.6)) * 0.32;
    g.save(); g.rotate(jaw); g.fillStyle = '#232a45'; g.beginPath(); g.moveTo(-6, 6); g.quadraticCurveTo(26, 12, 54, 8); g.lineTo(52, 16); g.quadraticCurveTo(22, 24, -8, 20); g.closePath(); g.fill();
    g.fillStyle = '#e8eefc'; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(14 + k * 8, 9); g.lineTo(17 + k * 8, 4); g.lineTo(20 + k * 8, 9); g.fill(); } g.restore();
    g.fillStyle = '#3e4870'; g.beginPath(); g.moveTo(-18, -24); g.quadraticCurveTo(24, -30, 60, -6); g.lineTo(62, 4); g.quadraticCurveTo(30, 8, -6, 8); g.lineTo(-18, 22); g.closePath(); g.fill();
    g.fillStyle = '#5a6690'; g.beginPath(); g.moveTo(-10, -22); g.quadraticCurveTo(26, -27, 56, -7); g.quadraticCurveTo(26, -12, -4, -8); g.closePath(); g.fill();
    g.fillStyle = '#e8eefc'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(20 + k * 9, 4); g.lineTo(23 + k * 9, 10); g.lineTo(26 + k * 9, 4); g.fill(); }
    g.strokeStyle = 'rgba(200,215,250,.55)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-14, -24); g.quadraticCurveTo(24, -30, 60, -6); g.stroke();
    g.fillStyle = '#1a1f36'; U.ellipse(g, 28, -12, 9, 5, -0.2); g.fill();
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 29, -12, 22, 'rgba(120,230,255,A)', 0.9); g.restore(); g.fillStyle = '#e8fdff'; U.ellipse(g, 29, -12, 5, 2.2, -0.2); g.fill();
    g.strokeStyle = `rgba(170,220,255,${0.6 + Math.sin(t * 30) * 0.3})`; g.lineWidth = 1.4; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(56, 4); for (let q = 1; q <= 6; q++) g.lineTo(56 - q * 11 + Math.sin(t * 40 + q) * 3, 4 + sd * q * 6 + 10 + Math.cos(t * 37 + q) * 3); g.stroke(); }
    g.restore();
  }
  function drawShip(g, s) { if (s.wait > 0) return; const k = shipK(s); g.save(); g.translate(s.x, s.y + Math.sin(s.ph * 1.2) * 5); g.rotate(Math.sin(s.ph * 0.9) * 0.015); g.scale(s.dir * k, k); const { n, d } = skyPhase(); SkyFlyers.draw(g, s.kind, s.ph, { n, d }); g.restore(); }
  // a tiny winged person (~18px): feathered wings flap in flight and fold when standing
  function drawFolk(g, f, t) {
    const fly = f.state === 'fly', flap = fly ? Math.sin(f.wing) : 0; g.save(); g.translate(f.x, f.y); g.scale(f.dir * 1.3, 1.3);
    if (!fly) { g.fillStyle = 'rgba(80,110,160,.25)'; U.ellipse(g, 0, 1, 6, 1.6); g.fill(); }
    const lean = fly ? 0.35 : 0; g.rotate(lean);
    // back wing
    g.save(); g.translate(-1, -11); g.rotate(fly ? -0.9 - flap * 0.8 : -0.25); g.fillStyle = '#dfe8ff'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-6, -14, -15, -12); g.quadraticCurveTo(-10, -6, -13, -3); g.quadraticCurveTo(-7, -2, 0, 2); g.fill(); g.restore();
    // legs, body, head
    g.strokeStyle = '#4a3a5a'; g.lineWidth = 1.6; g.lineCap = 'round'; const st = fly ? 2 : Math.sin(t * 2 + f.wing) * 0.3; g.beginPath(); g.moveTo(-1, -4); g.lineTo(-2 - st, 0); g.moveTo(1, -4); g.lineTo(2 + st, fly ? -1 : 0); g.stroke();
    g.fillStyle = f.c; g.beginPath(); g.moveTo(-3.5, -4); g.lineTo(-2.5, -12); g.lineTo(2.5, -12); g.lineTo(3.8, -4); g.closePath(); g.fill();
    // round head turned the way they travel: hair streaming behind, two eyes, a rosy cheek and a smile
    g.fillStyle = f.hair; g.beginPath(); g.moveTo(1, -20); g.quadraticCurveTo(-4.5, -20.5, -5, -15.5); g.quadraticCurveTo(fly ? -9 : -6, fly ? -13 : -11.5, fly ? -8 : -3.5, fly ? -11 : -11); g.quadraticCurveTo(-3, -12, -1, -13); g.fill();
    g.fillStyle = f.skin; U.circle(g, 0.6, -15.6, 4.1); g.fill();
    g.fillStyle = f.hair; g.beginPath(); g.moveTo(-3.6, -14.8); g.quadraticCurveTo(-4.6, -20.6, 1, -20.4); g.quadraticCurveTo(5, -20, 4.6, -16.8); g.quadraticCurveTo(2.4, -18.4, 0.4, -17.4); g.quadraticCurveTo(-1.6, -16.6, -3.6, -14.8); g.fill();
    g.fillStyle = '#2a2030'; U.circle(g, 1.2, -15.7, 0.65); g.fill(); U.circle(g, 3.5, -15.7, 0.65); g.fill();
    g.fillStyle = 'rgba(240,110,110,.5)'; U.circle(g, 0.4, -13.9, 0.85); g.fill();
    g.strokeStyle = '#8a3a3a'; g.lineWidth = 0.55; g.beginPath(); g.arc(2.6, -14, 1.2, 0.35, Math.PI - 0.5); g.stroke();
    if (f.halo) { g.strokeStyle = 'rgba(255,220,90,.9)'; g.lineWidth = 1.2; U.ellipse(g, 0.4, -22, 3.8, 1.1); g.stroke(); }
    // front wing
    g.save(); g.translate(0, -11); g.rotate(fly ? -0.6 - flap * 0.9 : -0.1); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-5, -16, -17, -14); g.quadraticCurveTo(-11, -7, -15, -4); g.quadraticCurveTo(-8, -2, 0, 2); g.fill(); g.strokeStyle = 'rgba(150,170,220,.8)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-4, -2); g.lineTo(-12, -9); g.moveTo(-3, 0); g.lineTo(-12, -4); g.stroke(); g.restore();
    g.restore();
  }
  function drawBird(g, x, y, d, ph) { const f = Math.sin(E.time * 9 + ph) * 6; g.strokeStyle = '#fff'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9 * d, y - f); g.quadraticCurveTo(x - 3 * d, y - 5 + f * 0.3, x, y); g.quadraticCurveTo(x + 3 * d, y - 5 + f * 0.3, x + 9 * d, y - f); g.stroke(); }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse;
    const { n, d } = skyPhase();
    // sky, then the sun or moon, then the scenery in front of it; each cross-faded between the three moods
    const blend = (set) => {
      if (n < 1) g.drawImage(set.day, 0, 0, W, H);
      if (n > 0) { g.globalAlpha = n; g.drawImage(set.night, 0, 0, W, H); }
      if (d > 0) { g.globalAlpha = d * 0.85; g.drawImage(set.dusk, 0, 0, W, H); }
      g.globalAlpha = 1;
    };
    blend(skies); drawOrbs(g); blend(land);
    drawFalls(g, t); drawMills(g, t, n, d);
    const mood = { n, d }, U1 = unit();
    for (const b of balloons) { g.save(); g.translate(b.x, b.y); g.rotate(Math.sin(b.ph * 0.8) * 0.05); g.scale(balK(b), balK(b)); SkyFlyers.draw(g, BALLOONS[b.k], b.ph, mood); g.restore(); }
    if (visitor.wait <= 0) { const [kind, , size] = VISITORS[visitor.i]; g.save(); g.translate(visitor.x, visitor.y + Math.sin(visitor.ph * 0.7) * 5); g.rotate(Math.sin(visitor.ph * 0.9) * 0.022 * visitor.dir); g.scale(visitor.dir * size * U1, size * U1); SkyFlyers.draw(g, kind, visitor.ph, mood); g.restore(); }
    for (const s of ships) drawShip(g, s);
    drawShop(g, t);
    // paper planes
    for (const p of papers) { const sp = Math.atan2(p.vy, p.vx) - p.a * Math.sign(p.vx); g.save(); g.translate(p.x, p.y); g.rotate(sp); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-10, -7); g.lineTo(-6, 0); g.lineTo(-10, 6); g.closePath(); g.fill(); g.fillStyle = '#d6def0'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-6, 0); g.lineTo(-10, 6); g.fill(); g.restore(); }
    // island shadows on the cloud sea + terrain
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // features (windmills, bells, houses...) sway in the wind
    drawFeats(g, t, m.power > 0.3 ? 1 : 0);
    for (const f of folk) drawFolk(g, f, t);
    for (const f of flocks) if (f.wait <= 0) for (let i = 0; i < f.n; i++) { const side = i % 2 ? 1 : -1, k = Math.ceil(i / 2); drawBird(g, f.x - f.dir * k * 22, f.y + side * k * 12 + Math.sin(t + i) * 3, f.dir, i); }
    // cloud sea
    for (const s of strips) { const off = (t * s.sp) % s.w, y = s.y + Math.sin(t * 0.5 + s.sp) * 4;
      for (const [spr, a] of [[s.day, 1], [s.night, n], [s.dusk, d * 0.85]]) if (a > 0.01) { g.globalAlpha = a; g.drawImage(spr, -off, y, s.w, s.h); g.drawImage(spr, s.w - off, y, s.w, s.h); } }
    g.globalAlpha = 1;
    for (const f of fishers) drawFisher(g, f, t);
    for (const w of wind) { g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - w.t / 0.8)})`; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.arc(w.x - Math.cos(w.a) * 20 * w.t, w.y - Math.sin(w.a) * 20 * w.t, 8 + w.t * 22, w.a - 1.5, w.a + 1.5); g.stroke(); }
    drawMail(g);
    drawNight(g, t, n, d);
    drawStorm(g, t, n);
    for (const s of sparkles) { const a = Math.sin(s.t * Math.PI); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(s.x - 5 * a, s.y); g.lineTo(s.x + 5 * a, s.y); g.moveTo(s.x, s.y - 5 * a); g.lineTo(s.x, s.y + 5 * a); g.stroke(); }
    if (bolt) { const a = 1 - bolt.t / 0.45; g.save(); for (const [w, col] of [[18, `rgba(255,240,120,${a * 0.25})`], [9, `rgba(255,240,120,${a * 0.6})`], [3.5, `rgba(255,255,255,${a})`]]) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); g.moveTo(bolt.pts[0][0], bolt.pts[0][1]); for (const p of bolt.pts) g.lineTo(p[0], p[1]); g.stroke(); } g.restore(); g.strokeStyle = `rgba(255,255,160,${a})`; g.lineWidth = 4; U.circle(g, bolt.x, bolt.y, 20 + bolt.t * 220); g.stroke(); }
    if (flash > 0) { g.fillStyle = `rgba(255,255,230,${flash * 0.55})`; g.fillRect(0, 0, W, H); }
    if (m.power > 0.05) { g.strokeStyle = `rgba(255,255,255,${0.5 * m.power})`; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(m.x, m.y, 8 + k * 7, t * 3 + k * 2, t * 3 + k * 2 + 3.2); g.stroke(); } }
  }

  function click(x, y) { const pts = []; let px = x + U.rand(-60, 60), py = -10; pts.push([px, py]); while (py < y - 20) { py += U.rand(25, 55); px += (x - px) * 0.25 + U.rand(-26, 26); pts.push([px, py]); } pts.push([x, y]); bolt = { pts, x, y, t: 0 }; flash = 1; E.say(x, y, U.pick(['who ordered lightning?', 'sorry, that thunder was me', 'static cling: maximum']), 2.2); }
  return { dbg: () => ({ airBoxes, folk, papers, feats, tops, serp, falls, visitor, balloons, ships, fishers, mail, shop, summon(k) { if (k === 'serpent') serpT = 0; if (k === 'day') cyc = 0; if (k === 'dusk') cyc = T_DAY + T_DUSK * 0.5; if (k === 'night') cyc = T_DAY + T_DUSK; const at = VISITORS.findIndex((v) => v[0] === k); if (at >= 0) { Object.assign(visitor, { i: at, wait: 0, dir: 1, x: E.w * 0.36 }); const B = BOX[k], y = freeY(B, visK(), visitor, 0.08, 0.3); visitor.y = visitor.home = y === null ? 8 - B[1] * visK() : y; } if (k === 'merchant') shop.wait = 0; if (k === 'mail') mail.wait = 0; if (k === 'bite') for (const f of fishers) { f.st = 'wait'; f.t = 0; } } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

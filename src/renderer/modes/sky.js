'use strict';
// SKY ISLANDS - side view. Every icon sits INSIDE a fluffy, sun-shaded cumulus cloud; icons that sit together
// share one big cloud. A few houses / windmills / bell towers perch on the cloud tops. Cloud sea below, airships,
// a sky whale, a little plane, paper planes, birds and hot-air balloons. Cursor = wind, click = lightning.
// Big event: a storm serpent - a colossal eel of thundercloud with lightning crackling along its spine - coils through
// the far sky behind the clouds, darkening the day and throwing bolts down into the cloud sea.
Modes.sky = function (E) {
  const TAU = U.TAU, GAP = 150, VR = 66;
  let bg = null, bgKey = '', sun = null, rainbow = null, strips = [], bank = [], ships = [], whale = null, balloons = [], flocks = [], bolt = null, flash = 0, wind = [], sparkles = [], falls = [], feats = [];
  let serp = null, serpT = 60, bellT = 12, quipCool = 6, puffs = [], plane = null, papers = [], paperT = 6, folk = [], folkV = -1, perches = [];

  // ------------------------------------------------------------ sprites
  function cloudSprite(w, h, seed, col = '#fff', shade = '#bcd8f4') {
    return U.cache(w, h, (g) => { const n = 9;
      for (const [c, ox, oy, k] of [[shade, 0, 0, 1], ['#e4eaf8', -2, -3, 0.94], [col, -4, -7, 0.85]]) { const rr = U.rng(seed); g.fillStyle = c; for (let i = 0; i < n; i++) { const x = w * (0.2 + rr() * 0.6), rad = h * (0.2 + rr() * 0.22), y = h * 0.66 - Math.sqrt(rr()) * h * 0.28; U.circle(g, x + ox, y + oy, rad * k); g.fill(); } g.beginPath(); g.roundRect(w * 0.14 + ox, h * 0.56 + oy, w * 0.72, h * 0.24 * k, h * 0.12); g.fill(); } });
  }
  const house = (c1, c2) => U.sprite(70, (g) => { g.fillStyle = 'rgba(80,110,160,.3)'; g.fillRect(-18, 18, 40, 5); g.fillStyle = '#fff5e0'; g.fillRect(-18, -2, 36, 22); g.fillStyle = c1; g.beginPath(); g.moveTo(-23, -2); g.lineTo(0, -26); g.lineTo(23, -2); g.closePath(); g.fill(); g.fillStyle = c2; g.beginPath(); g.moveTo(-23, -2); g.lineTo(0, -26); g.lineTo(0, -2); g.fill(); g.fillStyle = '#7ec8ff'; g.fillRect(-12, 4, 9, 9); g.fillRect(4, 4, 9, 9); g.fillStyle = '#8a5a2b'; g.fillRect(-3, 10, 7, 10); g.strokeStyle = '#c0a070'; g.lineWidth = 1; g.strokeRect(-12, 4, 9, 9); g.strokeRect(4, 4, 9, 9); g.fillStyle = '#e9d9b8'; g.fillRect(10, -22, 6, 10); });
  const SP = {
    h1: house('#e5484d', '#c23a40'), h2: house('#f59e0b', '#d78208'), h3: house('#14b8a6', '#0f8f83'), h4: house('#8b5cf6', '#6d3fd6'),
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
    dome: U.sprite(90, (g) => { g.fillStyle = 'rgba(80,110,160,.3)'; U.ellipse(g, 6, 32, 30, 5); g.fill(); g.fillStyle = '#f6efe0'; g.fillRect(-26, 8, 52, 24); for (let i = -2; i <= 2; i++) { g.fillStyle = '#e5dcc6'; g.fillRect(i * 10 - 2, 8, 4, 24); } const gr = g.createRadialGradient(-6, -8, 2, 0, 0, 28); gr.addColorStop(0, '#fff2a8'); gr.addColorStop(1, '#e6a817'); g.fillStyle = gr; g.beginPath(); g.arc(0, 8, 26, Math.PI, 0); g.fill(); g.fillStyle = '#e63946'; U.circle(g, 0, -20, 3); g.fill(); g.fillRect(-1, -30, 2, 10); }),
    shell: U.sprite(80, (g) => { g.fillStyle = 'rgba(80,110,160,.3)'; U.ellipse(g, 4, 26, 26, 5); g.fill(); g.fillStyle = '#ffd1dc'; g.beginPath(); g.moveTo(-26, 26); g.quadraticCurveTo(-34, -22, 4, -30); g.quadraticCurveTo(34, -18, 28, 26); g.closePath(); g.fill(); g.strokeStyle = '#ff9eb5'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-26 + i * 9, 26); g.quadraticCurveTo(-24 + i * 5, -8, 2, -28); g.stroke(); } g.fillStyle = '#8a5a2b'; g.beginPath(); g.moveTo(-5, 26); g.lineTo(-5, 14); g.arc(0, 14, 5, Math.PI, 0); g.lineTo(5, 26); g.fill(); }),
    flower: U.sprite(40, (g) => { g.strokeStyle = '#3fae5c'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 12); g.lineTo(0, -2); g.stroke(); for (let i = 0; i < 5; i++) { g.fillStyle = ['#ff5d8f', '#ffd23f', '#fff', '#b980ff'][i % 4]; U.circle(g, Math.cos(i * 1.26) * 4, -4 + Math.sin(i * 1.26) * 4, 3.2); g.fill(); } g.fillStyle = '#ffb703'; U.circle(g, 0, -4, 2); g.fill(); })
  };
  const balloon = U.sprite(120, (g) => { const gr = g.createRadialGradient(-8, -30, 4, 0, -20, 40); gr.addColorStop(0, '#ffb3c1'); gr.addColorStop(1, '#e63946'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 34); g.bezierCurveTo(-46, 4, -40, -48, 0, -48); g.bezierCurveTo(40, -48, 46, 4, 0, 34); g.fill(); for (const x of [-16, 0, 16]) { g.strokeStyle = x ? 'rgba(255,255,255,.7)' : 'rgba(255,214,10,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(x * 0.3, 32); g.quadraticCurveTo(x * 1.9, -8, x * 0.5, -46); g.stroke(); } g.strokeStyle = '#6b4a2b'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-10, 36); g.lineTo(-7, 48); g.moveTo(10, 36); g.lineTo(7, 48); g.stroke(); g.fillStyle = '#9a6a35'; g.fillRect(-9, 48, 18, 12); });
  const ship = U.cache(260, 200, (g) => { g.translate(130, 110);
    g.fillStyle = '#7a4a22'; g.beginPath(); g.moveTo(-84, -4); g.quadraticCurveTo(-70, 40, -20, 44); g.lineTo(60, 44); g.quadraticCurveTo(100, 30, 108, -14); g.lineTo(84, -4); g.closePath(); g.fill(); g.fillStyle = '#a36a34'; g.beginPath(); g.moveTo(-84, -4); g.lineTo(108, -14); g.lineTo(104, -2); g.lineTo(-80, 6); g.closePath(); g.fill(); g.strokeStyle = '#4e2f14'; g.lineWidth = 2; for (let x = -60; x < 90; x += 22) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 3, 40); g.stroke(); } g.fillStyle = '#ffd23f'; for (let x = -50; x < 80; x += 26) { U.circle(g, x, 22, 4); g.fill(); }
    g.fillStyle = '#6b4a2b'; g.fillRect(-2, -64, 5, 64); g.strokeStyle = '#4e2f14'; g.lineWidth = 1.5; for (const x of [-34, 30]) { g.beginPath(); g.moveTo(x, -6); g.lineTo(0, -62); g.stroke(); }
    for (let i = -4; i <= 4; i++) { g.fillStyle = i % 2 ? '#fff' : '#e63946'; g.beginPath(); g.ellipse(i * 11, -118, 14, 62, i * 0.08, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -118, 62, 62, 0, 0, TAU); g.stroke(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-20, -140, 18, 28, -0.5, 0, TAU); g.fill();
    g.strokeStyle = '#5a3a1a'; g.lineWidth = 2; for (const x of [-48, -20, 20, 48]) { g.beginPath(); g.moveTo(x, -4); g.lineTo(x * 0.7, -64); g.stroke(); }
    g.fillStyle = '#b8864b'; g.fillRect(-36, -18, 24, 16); g.fillStyle = '#7ec8ff'; g.fillRect(-32, -14, 7, 7); g.fillRect(-22, -14, 7, 7);
  });
  const whaleSpr = U.cache(380, 160, (g) => { g.translate(190, 90); g.fillStyle = '#4a86c9'; g.beginPath(); g.moveTo(150, 0); g.bezierCurveTo(120, -50, 20, -56, -90, -12); g.bezierCurveTo(-130, -4, -150, -30, -176, -52); g.bezierCurveTo(-170, -20, -160, 6, -180, 40); g.bezierCurveTo(-140, 20, -110, 20, -80, 24); g.bezierCurveTo(10, 56, 120, 44, 150, 0); g.fill(); g.fillStyle = '#cfe6ff'; g.beginPath(); g.moveTo(140, 8); g.bezierCurveTo(100, 34, 0, 44, -70, 22); g.lineTo(-70, 26); g.bezierCurveTo(10, 52, 110, 46, 140, 8); g.fill(); for (let i = 0; i < 9; i++) { g.strokeStyle = 'rgba(30,80,150,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(90 - i * 8, 22); g.lineTo(88 - i * 8, 38); g.stroke(); } g.fillStyle = '#3a72b0'; g.beginPath(); g.moveTo(10, 22); g.quadraticCurveTo(-10, 60, -48, 62); g.quadraticCurveTo(-20, 36, -20, 26); g.fill(); g.fillStyle = '#fff'; U.circle(g, 108, -8, 5); g.fill(); g.fillStyle = '#0a1a40'; U.circle(g, 109, -8, 2.6); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(40, -26, 70, 8, -0.1, 0, TAU); g.fill(); });

  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h;
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a78e4'); gr.addColorStop(0.45, '#5fb4f7'); gr.addColorStop(0.78, '#b7dcf7'); gr.addColorStop(1, '#ffe7d1'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const r = U.rng(8); for (let i = 0; i < 10; i++) { const x = r() * W, y = r() * H * 0.7, rad = 160 + r() * 260, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, i % 2 ? 'rgba(255,170,220,.12)' : 'rgba(255,235,150,.12)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    });
    sun = U.cache(360, 360, (g) => { g.translate(180, 180); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); g.fillStyle = 'rgba(255,245,190,.22)'; g.beginPath(); g.moveTo(40, -6); g.lineTo(178, -14); g.lineTo(178, 14); g.lineTo(40, 6); g.fill(); } U.glow(g, 0, 0, 170, 'rgba(255,240,170,A)', 0.55); g.fillStyle = '#fff6c2'; U.circle(g, 0, 0, 44); g.fill(); g.fillStyle = '#ffe066'; U.circle(g, 0, 0, 36); g.fill(); });
    rainbow = U.cache(W, H, (g) => { const cx = W * 0.62, cy = H * 1.05, R = Math.min(W, H * 1.4) * 0.62; ['#ff4d4d', '#ff9f43', '#ffe14d', '#5be37d', '#4cc3ff', '#6c63ff', '#b266ff'].forEach((c, i) => { g.strokeStyle = c; g.lineWidth = 14; g.beginPath(); g.arc(cx, cy, R - i * 13, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }); });
    const mk = (h, seed, col, shade, count, sc) => U.cache(W + 500, h, (g) => { const r = U.rng(seed); for (let i = 0; i < count; i++) { const x = r() * (W + 500), s = sc * (0.7 + r() * 0.7); for (const [c, oy] of [[shade, 6], [col, 0]]) { g.fillStyle = c; const rr = U.rng(seed + i); for (let k = 0; k < 6; k++) { U.circle(g, x + (rr() - 0.5) * s * 1.6, h * 0.6 + oy - rr() * s * 0.3, s * (0.28 + rr() * 0.22)); g.fill(); } g.fillRect(x - s * 0.7, h * 0.6 + oy, s * 1.4, h * 0.4); } } }, true);
    strips = [{ spr: mk(180, 3, 'rgba(210,235,255,1)', 'rgba(150,200,245,1)', 14, 120), y: H - 150, sp: 6, a: 0.85 }, { spr: mk(190, 4, '#eef7ff', '#bfdcf8', 12, 140), y: H - 120, sp: 11, a: 0.95 }, { spr: mk(200, 5, '#fff', '#d3e8fb', 10, 160), y: H - 92, sp: 19, a: 1 }];
    bank = [cloudSprite(260, 120, 1), cloudSprite(300, 130, 2), cloudSprite(220, 100, 3), cloudSprite(340, 140, 4)];
  }
  function init() {
    makeBg(); const r = U.rng(5), W = E.w, H = E.h; folk = [];
    puffs = Array.from({ length: 9 }, () => ({ x: r() * W, y: 40 + r() * H * 0.5, k: (r() * 4) | 0, v: 4 + r() * 8, ox: 0, oy: 0, a: 0.5 + r() * 0.4, s: 0.6 + r() * 0.8 }));
    ships = [{ x: -200, y: H * 0.22, dir: 1, sc: 0.8, ph: 0, wait: 3 }, { x: W + 200, y: H * 0.5, dir: -1, sc: 0.55, ph: 2, wait: 14 }];
    whale = { x: -500, y: H * 0.15, wait: 20, ph: 0 };
    balloons = Array.from({ length: 2 }, (_, i) => ({ x: W * (0.2 + i * 0.5), y: H * (0.3 + i * 0.2), ph: r() * 6, sc: 0.6 + r() * 0.3 }));
    flocks = [{ x: -100, y: H * 0.35, dir: 1, n: 7, wait: 4 }, { x: W + 100, y: H * 0.55, dir: -1, n: 5, wait: 16 }];
    sparkles = [];
    plane = { x: -200, y: H * 0.09, wait: 6, ph: 0 }; papers = [];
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
    tops = P; feats = []; falls = [];
    const KINDS = ['h1', 'puff', 'wm', 'h2', 'tower', 'willow', 'h3', 'dome', 'crystal', 'shell', 'h4', 'floater', 'puff'];
    const groups = U.clusters(icons, GAP);
    for (const c of groups) {
      // only this group's own cloud counts (topY over ALL puffs used to put houses on a different cloud higher up)
      const own = P.filter((p) => p.x > c.x0 - 170 && p.x < c.x1 + 170 && p.y > c.y0 - 170 && p.y < c.y1 + 170), ownTop = (x) => topY(x, own);
      const r = U.rng(c.seed + 11), want = Math.min(8, 1 + Math.floor(c.n / 2) + (c.n >= 4 ? 1 : 0));
      for (let tries = 0; tries < 60 && feats.filter((q) => q.g === c.seed).length < want; tries++) {
        const x = U.lerp(c.x0 - 90, c.x1 + 90, r()), ty = ownTop(x); if (ty > 1e8) continue;
        if (U.onIcon(icons, x, ty - 20, 16) || U.onIcon(icons, x, ty - 60, 6)) continue;
        const TREES = ['puff', 'willow', 'crystal', 'floater'], HOUSES = ['h1', 'h2', 'h3', 'h4', 'h1', 'h3', 'shell', 'tower', 'wm', 'dome'], first = !feats.some((q) => q.g === c.seed);
        const kind = first ? TREES[(r() * TREES.length) | 0] : c.n >= 3 && r() < 0.65 ? HOUSES[(r() * HOUSES.length) | 0] : KINDS[(r() * KINDS.length) | 0], big = ['wm', 'tower', 'dome'].includes(kind);
        if (feats.some((q) => Math.abs(q.x - x) < 54 && Math.abs(q.y - ty) < 70)) continue;
        feats.push({ kind, x, y: ty + 6, big, ph: r() * TAU, g: c.seed });
      }
    }
    feats.sort((a, b) => a.y - b.y);
  }
  // landing spots on the cloud tops (never on an icon)
  function makePerches() {
    perches = []; const icons = E.icons.filter((i) => i.grow > 0.3);
    for (const p of tops) { if (p.r < 26) continue; for (const f of [-0.35, 0.05, 0.4]) { const x = p.x + f * p.r, y = topY(x); if (y > 1e8 || U.onIcon(icons, x, y - 10, 6) || feats.some((q) => Math.abs(q.x - x) < 26 && Math.abs(q.y - y) < 40)) continue; if (perches.some((q) => Math.abs(q.x - x) < 30 && Math.abs(q.y - y) < 30)) continue; perches.push({ x, y: y + 4 }); } }
  }
  function folkTarget(f) { const W = E.w, H = E.h; if (perches.length && Math.random() < 0.85) { let best = null; for (let k = 0; k < 6; k++) { const q = U.pick(perches), d = U.dist(q.x, q.y, f.x, f.y); if (d > 120 && d < 900 && (!best || Math.random() < 0.5)) best = q; } if (best) return best; } const x = U.rand(W * 0.05, W * 0.95); return { x, y: Math.min(U.rand(H * 0.1, H * 0.6), topY(x) - 70), air: true }; }
  function mkFolk(i) { const r = U.rng(900 + i * 37), q = perches.length ? U.pick(perches) : { x: Math.random() * E.w, y: E.h * 0.4 }; return { x: q.x, y: q.y, state: 'stand', t: U.rand(1, 6), dir: Math.random() < 0.5 ? -1 : 1, wing: Math.random() * 6, c: ['#ff7a9c', '#5ab0ff', '#ffc84a', '#8fe08a', '#c79bff', '#ff9f5a'][i % 6], hair: ['#5a3a22', '#f2d27a', '#2a2a3a', '#c4552a', '#f4f0ea'][(r() * 5) | 0], skin: ['#ffdcc0', '#e8b08a', '#b07a52', '#ffe8d4'][(r() * 4) | 0], halo: r() < 0.25, from: null, to: null, u: 0, dur: 1 }; }
  function topY(x, list = tops) { let best = 1e9; for (const p of list) { const dx = x - p.x, rr = p.r * 0.86; if (Math.abs(dx) < rr * 0.8) best = Math.min(best, p.y - 11 - Math.sqrt(rr * rr - dx * dx)); } return best; }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ update / draw
  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick();
    const m = E.mouse, t = E.time, W = E.w, H = E.h; quipCool -= dt; flash = Math.max(0, flash - dt * 2.5);
    for (const p of puffs) { p.x += p.v * dt; if (p.x > W + 200) p.x = -300; if (m.power > 0.3) { const d = U.dist(p.x + p.ox, p.y + p.oy, m.x, m.y); if (d < 220) { const f = (1 - d / 220) * m.power * 170 * dt; p.ox += ((p.x + p.ox - m.x) / (d || 1)) * f; p.oy += ((p.y + p.oy - m.y) / (d || 1)) * f; } } p.ox *= 1 - dt * 0.4; p.oy *= 1 - dt * 0.4; }
    for (const s of ships) { s.ph += dt; if (s.wait > 0) { s.wait -= dt; continue; } s.x += s.dir * 34 * s.sc * dt; if ((s.dir > 0 && s.x > W + 260) || (s.dir < 0 && s.x < -260)) { s.wait = U.rand(8, 24); s.x = s.dir > 0 ? -260 : W + 260; s.y = U.rand(H * 0.12, H * 0.55); } if (quipCool < 0 && Math.random() < dt * 0.012 && s.x > 0 && s.x < W) { E.say(s.x, s.y - 100, U.pick(['cloud ahead. also cloud behind.', 'captain says: vibes only', 'this airship runs on hot air and optimism']), 3); quipCool = 8; } if (m.power > 0.3) { const d = U.dist(s.x, s.y, m.x, m.y); if (d < 220) s.y += ((s.y - m.y) / d) * 30 * dt; } }
    whale.ph += dt; if (whale.wait > 0) whale.wait -= dt; else { whale.x += 26 * dt; whale.y += Math.sin(whale.ph * 0.4) * 8 * dt; if (whale.x > W + 500) { whale.x = -500; whale.wait = U.rand(40, 80); whale.y = U.rand(H * 0.1, H * 0.4); } else if (Math.abs(whale.x - W / 2) < 8 && quipCool < 0) { E.say(whale.x, whale.y - 60, U.pick(['I am a whale. in the sky. do not ask how.', 'flying is just swimming with ambition']), 3); quipCool = 8; } }
    for (const b of balloons) { b.ph += dt; b.y += Math.sin(b.ph * 0.5) * 6 * dt; b.x += (6 + Math.sin(b.ph * 0.2) * 3) * dt; if (b.x > W + 80) b.x = -80; if (m.power > 0.3) { const d = U.dist(b.x, b.y, m.x, m.y); if (d < 200) { b.x += ((b.x - m.x) / d) * 50 * dt; b.y += ((b.y - m.y) / d) * 50 * dt; } } }
    for (const f of flocks) { if (f.wait > 0) { f.wait -= dt; continue; } f.x += f.dir * 90 * dt; if ((f.dir > 0 && f.x > W + 200) || (f.dir < 0 && f.x < -200)) { f.wait = U.rand(10, 25); f.x = f.dir > 0 ? -120 : W + 120; f.y = U.rand(60, H * 0.7); } }
    bellT -= dt; if (bellT < 0) { bellT = U.rand(18, 36); const f = feats.filter((q) => q.kind === 'tower'); if (f.length) { const q = U.pick(f); q.ring = 1; E.say(q.x, q.y - 70, U.pick(['the cloud bell rings for you', 'ding. you have mail. it is a cloud.']), 2); } }
    for (const q of feats) if (q.ring > 0) q.ring = Math.max(0, q.ring - dt * 0.7);
    if (m.power > 0.3 && Math.hypot(m.vx, m.vy) > 80) wind.push({ x: m.x, y: m.y, a: Math.atan2(m.vy, m.vx), t: 0 });
    for (let i = wind.length - 1; i >= 0; i--) { wind[i].t += dt; if (wind[i].t > 0.8) wind.splice(i, 1); }
    if (Math.random() < dt * 5) sparkles.push({ x: Math.random() * W, y: Math.random() * H * 0.8, t: 0 }); for (let i = sparkles.length - 1; i >= 0; i--) { sparkles[i].t += dt; if (sparkles[i].t > 1) sparkles.splice(i, 1); }
    if (bolt) { bolt.t += dt; if (bolt.t > 0.45) bolt = null; }
    updSerpent(dt);
    // winged folk hop from cloud to cloud: take off, arc over, glide in, rest, chat, repeat
    if (terrain.version !== folkV) { folkV = terrain.version; makePerches(); for (const f of folk) if (f.state === 'stand' && !perches.some((q) => U.dist(q.x, q.y, f.x, f.y) < 8)) { f.state = 'fly'; f.from = [f.x, f.y]; const q = folkTarget(f); f.to = [q.x, q.y]; f.air = !!q.air; f.u = 0; f.dur = Math.max(1.2, U.dist(f.x, f.y, q.x, q.y) / 110); } }
    if (!folk.length) folk = Array.from({ length: Math.max(3, Math.min(6, Math.round(W / 380))) }, (_, i) => mkFolk(i));
    for (const f of folk) {
      f.wing += dt * (f.state === 'fly' ? 16 : 2);
      if (f.state === 'stand') { f.t -= dt; if (f.t < 0) { const q = folkTarget(f); f.state = 'fly'; f.from = [f.x, f.y]; f.to = [q.x, q.y]; f.air = !!q.air; f.u = 0; f.dur = Math.max(1.2, U.dist(f.x, f.y, q.x, q.y) / 110); f.dir = q.x > f.x ? 1 : -1; if (quipCool < 0 && Math.random() < 0.25) { E.say(f.x, f.y - 26, U.pick(['commute: zero traffic, some birds', 'brb, cloud hopping', 'wings out, worries down', 'gravity is more of a suggestion']), 2.2); quipCool = 7; } } }
      else { f.u += dt / f.dur; const u = Math.min(1, f.u), [ax, ay] = f.from, [bx, by] = f.to, cx = (ax + bx) / 2, cy = Math.min(ay, by) - 50 - U.dist(ax, ay, bx, by) * 0.18, iu = 1 - u, e = U.smooth(u);
        f.x = iu * iu * ax + 2 * iu * u * cx + u * u * bx; f.y = iu * iu * ay + 2 * iu * u * cy + u * u * by + Math.sin(e * Math.PI * 3) * 3;
        if (m.power > 0.3 && Math.hypot(m.vx, m.vy) > 80 && U.dist(f.x, f.y, m.x, m.y) < 140) { f.from[0] += m.vx * dt * 0.5; f.from[1] += m.vy * dt * 0.3; f.to[0] += m.vx * dt * 0.5; }
        if (u >= 1) { if (f.air) { const q = folkTarget(f); f.from = [f.x, f.y]; f.to = [q.x, q.y]; f.air = !!q.air; f.u = 0; f.dur = Math.max(1.2, U.dist(f.x, f.y, q.x, q.y) / 110); f.dir = q.x > f.x ? 1 : -1; } else { f.state = 'stand'; f.t = U.rand(4, 12); } } }
    }
    plane.ph += dt; if (plane.wait > 0) plane.wait -= dt; else { plane.x += 95 * dt; if (plane.x > W + 200) { plane.x = -200; plane.wait = U.rand(25, 55); plane.y = U.rand(H * 0.06, H * 0.3); } }
    paperT -= dt; if (paperT < 0 && feats.length) { paperT = U.rand(6, 14); const q = U.pick(feats); papers.push({ x: q.x, y: q.y - 40, vx: U.rand(50, 90) * (Math.random() < 0.5 ? -1 : 1), vy: -20, t: 0, loop: Math.random() < 0.35 ? U.rand(1.5, 3) : -1, a: 0 }); }
    for (let i = papers.length - 1; i >= 0; i--) { const p = papers[i]; p.t += dt; if (p.loop > 0 && p.t > p.loop && p.t < p.loop + 1.4) { p.a += dt * TAU / 1.4; } else { p.vy += 10 * dt; p.a *= 1 - dt; }
      if (m.power > 0.3 && Math.hypot(m.vx, m.vy) > 60 && U.dist(p.x, p.y, m.x, m.y) < 180) { p.vx += m.vx * dt * 0.8; p.vy += m.vy * dt * 0.8; }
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
    // the day dims under the storm (only the far sky: the icon clouds are drawn on top, bright as ever)
    g.fillStyle = `rgba(34,38,64,${0.62 * s.dark})`; g.fillRect(0, 0, W, H);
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
  function drawShip(g, s) { if (s.wait > 0) return; const bob = Math.sin(s.ph * 1.2) * 5; g.save(); g.translate(s.x, s.y + bob); g.scale(s.dir * s.sc, s.sc); g.globalAlpha = 0.97; g.drawImage(ship, -130, -110); g.save(); g.translate(-90, 14); g.rotate(s.ph * 22); g.fillStyle = 'rgba(70,45,20,.75)'; g.fillRect(-1.5, -18, 3, 36); g.restore(); g.fillStyle = '#ffd60a'; g.beginPath(); g.moveTo(0, -64); g.lineTo(26 + Math.sin(s.ph * 6) * 4, -58); g.lineTo(0, -52); g.fill(); g.restore(); }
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
    g.fillStyle = f.skin; U.circle(g, 0.5, -15, 3.4); g.fill(); g.fillStyle = f.hair; g.beginPath(); g.arc(0.2, -15.6, 3.6, Math.PI * 0.95, Math.PI * 2.05); g.fill(); g.fillStyle = '#2a2030'; U.circle(g, 2.2, -15, 0.6); g.fill();
    if (f.halo) { g.strokeStyle = 'rgba(255,220,90,.9)'; g.lineWidth = 1.2; U.ellipse(g, 0.4, -20.5, 3.6, 1.1); g.stroke(); }
    // front wing
    g.save(); g.translate(0, -11); g.rotate(fly ? -0.6 - flap * 0.9 : -0.1); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-5, -16, -17, -14); g.quadraticCurveTo(-11, -7, -15, -4); g.quadraticCurveTo(-8, -2, 0, 2); g.fill(); g.strokeStyle = 'rgba(150,170,220,.8)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-4, -2); g.lineTo(-12, -9); g.moveTo(-3, 0); g.lineTo(-12, -4); g.stroke(); g.restore();
    g.restore();
  }
  function drawBird(g, x, y, d, ph) { const f = Math.sin(E.time * 9 + ph) * 6; g.strokeStyle = '#fff'; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 9 * d, y - f); g.quadraticCurveTo(x - 3 * d, y - 5 + f * 0.3, x, y); g.quadraticCurveTo(x + 3 * d, y - 5 + f * 0.3, x + 9 * d, y - f); g.stroke(); }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse;
    g.drawImage(bg, 0, 0, W, H);
    g.save(); g.translate(W * 0.86, H * 0.16); g.rotate(t * 0.05); g.drawImage(sun, -180, -180); g.restore();
    g.globalAlpha = 0.3; g.drawImage(rainbow, 0, 0, W, H); g.globalAlpha = 1;
    for (const p of puffs) { const b = bank[p.k]; g.globalAlpha = p.a * 0.55; g.drawImage(b, p.x + p.ox - b.width * p.s / 2, p.y + p.oy - b.height * p.s / 2, b.width * p.s, b.height * p.s); } g.globalAlpha = 1;
    if (whale.wait <= 0) { g.save(); g.translate(whale.x, whale.y + Math.sin(whale.ph * 0.7) * 4); g.rotate(Math.sin(whale.ph * 0.9) * 0.025); g.globalAlpha = 0.6; g.drawImage(whaleSpr, -190, -90); g.restore(); }
    for (const b of balloons) { g.save(); g.translate(b.x, b.y); g.rotate(Math.sin(b.ph * 0.8) * 0.05); g.scale(b.sc, b.sc); g.globalAlpha = 0.85; g.drawImage(balloon, -60, -60); g.restore(); }
    for (const s of ships) if (s.sc < 0.7) drawShip(g, s);
    if (serp) drawSerpent(g, t);
    // island shadows on the cloud sea + terrain
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // features (windmills, bells, houses...) sway in the wind
    const windPush = m.power > 0.3 ? 1 : 0;
    for (const q of feats) {
      g.save(); g.translate(q.x, q.y); const k = q.big ? 0.72 : 0.8; g.scale(k, k);
      if (q.kind === 'wm') { g.drawImage(SP.wmbase, -45, -80); g.save(); g.translate(0, -48); g.rotate(t * (1.2 + windPush) + q.ph); for (let i = 0; i < 4; i++) { g.rotate(TAU / 4); g.fillStyle = '#fff'; g.strokeStyle = '#c0a98a'; g.lineWidth = 1; g.fillRect(2, -4, 30, 8); g.strokeRect(2, -4, 30, 8); } g.fillStyle = '#6b4a2b'; U.circle(g, 0, 0, 3.5); g.fill(); g.restore(); }
      else if (q.kind === 'tower') { g.drawImage(SP.tower, -50, -90); const ring = q.ring > 0 ? Math.sin(t * 40) * q.ring * 3 : 0; U.glow(g, ring, -2, 22, 'rgba(255,225,90,A)', 0.5 + (q.ring || 0) * 0.4); g.fillStyle = '#ffcf2e'; U.circle(g, ring, -2, 5); g.fill(); g.fillStyle = '#e63946'; g.fillRect(-1, -56, 1.5, 14); g.beginPath(); g.moveTo(0.5, -56); g.lineTo(11 + Math.sin(t * 5) * 2, -52); g.lineTo(0.5, -48); g.fill(); }
      else if (q.kind === 'puff' || q.kind === 'crystal') { g.rotate(Math.sin(t * 1.1 + q.ph) * 0.03 * (1 + windPush * 2)); g.drawImage(SP[q.kind], -48, -82); }
      else if (q.kind === 'willow') { g.rotate(Math.sin(t * 0.9 + q.ph) * 0.025 * (1 + windPush * 2)); g.drawImage(SP.willow, -50, -86); }
      else if (q.kind === 'floater') { const bob = Math.sin(t * 0.9 + q.ph) * 5; g.fillStyle = 'rgba(80,110,160,.18)'; U.ellipse(g, 0, 2, 22 - bob * 0.6, 4); g.fill(); g.drawImage(SP.floater, -55, -112 + bob); }
      else if (q.kind === 'flower') { g.rotate(Math.sin(t * 2 + q.ph) * 0.12); g.drawImage(SP.flower, -20, -28); }
      else g.drawImage(SP[q.kind], -35, q.kind === 'dome' ? -75 : q.kind === 'shell' ? -62 : -50);
      g.restore();
    }
    for (const s of ships) if (s.sc >= 0.7) drawShip(g, s);
    for (const f of folk) drawFolk(g, f, t);
    for (const f of flocks) if (f.wait <= 0) for (let i = 0; i < f.n; i++) { const side = i % 2 ? 1 : -1, k = Math.ceil(i / 2); drawBird(g, f.x - f.dir * k * 22, f.y + side * k * 12 + Math.sin(t + i) * 3, f.dir, i); }
    // little biplane puffing a dotted smoke trail
    if (plane.wait <= 0) { const bob = Math.sin(plane.ph * 1.6) * 6, px = plane.x, py = plane.y + bob;
      g.save();
      for (let k = 1; k <= 12; k++) { const sx = px - 40 - k * 26, sy = plane.y + Math.sin((plane.ph - k * 0.27) * 1.6) * 6 + 2, a = 0.55 * (1 - k / 13); g.fillStyle = `rgba(255,255,255,${a})`; U.circle(g, sx, sy, 5 + k * 0.9); g.fill(); }
      g.translate(px, py); g.fillStyle = '#ffd23f'; g.beginPath(); g.ellipse(0, 0, 36, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#e63946'; g.fillRect(-8, -20, 22, 5); g.fillRect(-8, 12, 22, 5); g.fillStyle = '#c9302c'; g.beginPath(); g.moveTo(-34, -2); g.lineTo(-44, -16); g.lineTo(-30, -6); g.fill(); g.strokeStyle = '#7a5a3a'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-4, -15); g.lineTo(-4, 12); g.moveTo(10, -15); g.lineTo(10, 12); g.stroke(); g.fillStyle = '#7ec8ff'; U.circle(g, 8, -6, 5); g.fill(); g.fillStyle = '#6b4a2b'; U.circle(g, 2, -8, 4); g.fill();
      g.fillStyle = 'rgba(80,80,90,.6)'; g.fillRect(36, -14 * Math.abs(Math.sin(t * 40)), 3, 28 * Math.abs(Math.sin(t * 40)) + 1); g.restore(); }
    // paper planes
    for (const p of papers) { const sp = Math.atan2(p.vy, p.vx) - p.a * Math.sign(p.vx); g.save(); g.translate(p.x, p.y); g.rotate(sp); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-10, -7); g.lineTo(-6, 0); g.lineTo(-10, 6); g.closePath(); g.fill(); g.fillStyle = '#d6def0'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-6, 0); g.lineTo(-10, 6); g.fill(); g.restore(); }
    // cloud sea
    for (const s of strips) { const off = (t * s.sp) % (W + 500), y = s.y + Math.sin(t * 0.5 + s.sp) * 4; g.globalAlpha = s.a; g.drawImage(s.spr, -off, y); g.drawImage(s.spr, W + 500 - off, y); } g.globalAlpha = 1;
    for (const w of wind) { g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - w.t / 0.8)})`; g.lineWidth = 2.5; g.lineCap = 'round'; g.beginPath(); g.arc(w.x - Math.cos(w.a) * 20 * w.t, w.y - Math.sin(w.a) * 20 * w.t, 8 + w.t * 22, w.a - 1.5, w.a + 1.5); g.stroke(); }
    for (const s of sparkles) { const a = Math.sin(s.t * Math.PI); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(s.x - 5 * a, s.y); g.lineTo(s.x + 5 * a, s.y); g.moveTo(s.x, s.y - 5 * a); g.lineTo(s.x, s.y + 5 * a); g.stroke(); }
    if (bolt) { const a = 1 - bolt.t / 0.45; g.save(); for (const [w, col] of [[18, `rgba(255,240,120,${a * 0.25})`], [9, `rgba(255,240,120,${a * 0.6})`], [3.5, `rgba(255,255,255,${a})`]]) { g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); g.moveTo(bolt.pts[0][0], bolt.pts[0][1]); for (const p of bolt.pts) g.lineTo(p[0], p[1]); g.stroke(); } g.restore(); g.strokeStyle = `rgba(255,255,160,${a})`; g.lineWidth = 4; U.circle(g, bolt.x, bolt.y, 20 + bolt.t * 220); g.stroke(); }
    if (flash > 0) { g.fillStyle = `rgba(255,255,230,${flash * 0.55})`; g.fillRect(0, 0, W, H); }
    if (m.power > 0.05) { g.strokeStyle = `rgba(255,255,255,${0.5 * m.power})`; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(m.x, m.y, 8 + k * 7, t * 3 + k * 2, t * 3 + k * 2 + 3.2); g.stroke(); } }
  }

  function click(x, y) { const pts = []; let px = x + U.rand(-60, 60), py = -10; pts.push([px, py]); while (py < y - 20) { py += U.rand(25, 55); px += (x - px) * 0.25 + U.rand(-26, 26); pts.push([px, py]); } pts.push([x, y]); bolt = { pts, x, y, t: 0 }; flash = 1; E.say(x, y, U.pick(['who ordered lightning?', 'sorry, that thunder was me', 'static cling: maximum']), 2.2); }
  return { dbg: () => ({ feats, tops, serp, summon(k) { if (k === 'serpent') serpT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

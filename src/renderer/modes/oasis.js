'use strict';
// DESERT OASIS - top-down golden dunes at midday. Every icon group is ONE palm oasis: a lush grass patch with a
// turquoise spring, reeds and lily pads, date palms around the rim, a striped Bedouin tent, rugs, pots and resting
// camels. Faint caravan trails link the oases and a camel caravan plods along them. Tumbleweeds roll, vultures
// circle, a lizard scuttles, a mirage shimmers (and vanishes when you get close), sandstorms sweep through and a
// giant sand worm sometimes surges out of the open sand and dives back under. Cursor = a little cloud (its shade is very popular), click = dust devil.
Modes.oasis = function (E) {
  const TAU = U.TAU, SH = [7, 9]; // sun from top-left: shadows fall down-right
  let lanes = [], relics = [], camps = [], shrubs = [], bg = null, bgKey = '', oases = [], palms = [], camelsRest = [], pools = [], edges = [], fires = [];
  let caravan = [], trail = [], weeds = [], vultures = [], lizard = null, devils = [], dust = [], worm = null, wormT = 50, storm = 0, stormT = 80, streaks = [], mirage = null, mirT = 20, quipCool = 6, smoke = [];

  // ------------------------------------------------------------ sprites
  const palmSpr = (seed, s) => U.sprite(150, (g) => {
    const r = U.rng(seed), n = 8 + ((r() * 3) | 0);
    // shadow of the crown
    g.save(); g.translate(SH[0] * 2.2, SH[1] * 2.2); g.fillStyle = 'rgba(90,50,10,.28)'; for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.3; g.save(); g.rotate(a); U.ellipse(g, 30 * s, 0, 32 * s, 7 * s); g.fill(); g.restore(); } g.restore();
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (r() - 0.5) * 0.4, L = (48 + r() * 16) * s; g.save(); g.rotate(a);
      g.fillStyle = i % 2 ? '#2f7a2e' : '#3d9038'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -10 * s, L, 0); g.quadraticCurveTo(L * 0.5, 10 * s, 0, 0); g.fill();
      g.strokeStyle = '#7bbf4e'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(2, 0); g.quadraticCurveTo(L * 0.5, -1, L - 2, 0); g.stroke();
      g.strokeStyle = 'rgba(20,60,20,.5)'; g.lineWidth = 1; for (let k = 4; k < L - 4; k += 5) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + 4, -7 * s * Math.sin(k / L * Math.PI)); g.moveTo(k, 0); g.lineTo(k + 4, 7 * s * Math.sin(k / L * Math.PI)); g.stroke(); }
      g.restore();
    }
    g.fillStyle = '#8a5a2b'; U.circle(g, 0, 0, 6 * s); g.fill(); g.fillStyle = '#d98b1a'; for (let i = 0; i < 6; i++) { U.circle(g, Math.cos(i) * 5 * s, Math.sin(i) * 5 * s, 2.4 * s); g.fill(); }
  });
  // fan palm: round pleated fans on stalks
  const fanSpr = (seed, s) => U.sprite(150, (g) => {
    const r = U.rng(seed), n = 7 + ((r() * 3) | 0);
    g.save(); g.translate(SH[0] * 2.2, SH[1] * 2.2); g.fillStyle = 'rgba(90,50,10,.26)'; for (let i = 0; i < n; i++) { const a = i / n * TAU; U.circle(g, Math.cos(a) * 34 * s, Math.sin(a) * 34 * s, 17 * s); g.fill(); } g.restore();
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + (r() - 0.5) * 0.3, L = (50 + r() * 10) * s; g.save(); g.rotate(a);
      g.strokeStyle = '#7a8a3a'; g.lineWidth = 2.2 * s; g.beginPath(); g.moveTo(0, 0); g.lineTo(L * 0.42, 0); g.stroke();
      g.translate(L * 0.5, 0); g.fillStyle = i % 2 ? '#3f8a44' : '#4f9e4c'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, L * 0.42, -1.15, 1.15); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(160,220,120,.55)'; g.lineWidth = 1; for (let k = -5; k <= 5; k++) { const aa = k * 0.21; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(aa) * L * 0.4, Math.sin(aa) * L * 0.4); g.stroke(); }
      g.restore();
    }
    g.fillStyle = '#7a5a2b'; U.circle(g, 0, 0, 6 * s); g.fill();
  });
  // doum palm: the trunk forks, two crowns
  const doumSpr = (seed, s) => U.sprite(170, (g) => {
    const r = U.rng(seed);
    g.strokeStyle = '#8a6a3a'; g.lineWidth = 5 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-20 * s, -10 * s); g.moveTo(0, 0); g.lineTo(22 * s, 12 * s); g.stroke();
    for (const [cx, cy] of [[-20 * s, -10 * s], [22 * s, 12 * s]]) for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + r() * 0.4, L = (34 + r() * 10) * s; g.save(); g.translate(cx, cy); g.rotate(a);
      g.fillStyle = i % 2 ? '#5a8a3a' : '#6c9c40'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -9 * s, L, 0); g.quadraticCurveTo(L * 0.5, 9 * s, 0, 0); g.fill();
      g.strokeStyle = 'rgba(200,230,140,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(L - 3, 0); g.stroke(); g.restore();
    }
    g.fillStyle = '#c87a2a'; for (const [cx, cy] of [[-20 * s, -10 * s], [22 * s, 12 * s]]) { U.circle(g, cx, cy, 4 * s); g.fill(); }
  });
  // young date palms growing as a clump
  const clumpSpr = (seed, s) => U.sprite(130, (g) => {
    const r = U.rng(seed);
    for (let c = 0; c < 4; c++) { const cx = (r() - 0.5) * 34 * s, cy = (r() - 0.5) * 30 * s; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r(), L = (20 + r() * 10) * s; g.save(); g.translate(cx, cy); g.rotate(a); g.fillStyle = (i + c) % 2 ? '#3d8a3a' : '#4fa042'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -6 * s, L, 0); g.quadraticCurveTo(L * 0.5, 6 * s, 0, 0); g.fill(); g.restore(); } }
  });
  const PALMS = [palmSpr(1, 1), palmSpr(2, 0.85), palmSpr(3, 1.1), palmSpr(4, 0.75), fanSpr(5, 0.9), fanSpr(6, 0.75), doumSpr(7, 1), clumpSpr(8, 1), palmSpr(9, 0.95), fanSpr(10, 1)];
  // desert plants (static, baked into the terrain): shrubs and three kinds of cactus, seen from above
  const PLANTS = {
    shrub: U.sprite(60, (g) => { const r = U.rng(3); g.fillStyle = 'rgba(90,50,10,.25)'; U.blob(g, 5, 6, 17, 4, 0.25, 12); g.fill(); g.fillStyle = '#7a8a5a'; U.blob(g, 0, 0, 16, 5, 0.3, 14); g.fill(); g.fillStyle = '#95a56e'; for (let i = 0; i < 6; i++) { U.blob(g, (r() - 0.5) * 16, (r() - 0.5) * 16, 6, i + 7, 0.3, 9); g.fill(); } g.fillStyle = '#e8a0c0'; for (let i = 0; i < 9; i++) { U.circle(g, (r() - 0.5) * 22, (r() - 0.5) * 22, 1.3); g.fill(); } }),
    scrub: U.sprite(56, (g) => { const r = U.rng(8); g.fillStyle = 'rgba(90,50,10,.22)'; U.blob(g, 4, 5, 14, 9, 0.3, 12); g.fill(); g.fillStyle = '#6e7a3e'; U.blob(g, 0, 0, 13, 11, 0.35, 14); g.fill(); g.fillStyle = '#8f9a52'; for (let i = 0; i < 5; i++) { U.blob(g, (r() - 0.5) * 12, (r() - 0.5) * 12, 5, i + 3, 0.3, 9); g.fill(); } g.fillStyle = '#e8c547'; for (let i = 0; i < 6; i++) { U.circle(g, (r() - 0.5) * 18, (r() - 0.5) * 18, 1.2); g.fill(); } }),
    barrel: U.sprite(44, (g) => { g.fillStyle = 'rgba(90,50,10,.3)'; U.ellipse(g, 6, 7, 11, 8); g.fill(); g.fillStyle = '#4f8a46'; U.circle(g, 0, 0, 11); g.fill(); g.strokeStyle = '#3a6a34'; g.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 3, Math.sin(a) * 3); g.lineTo(Math.cos(a) * 11, Math.sin(a) * 11); g.stroke(); } g.fillStyle = '#f2e6c0'; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; U.circle(g, Math.cos(a) * 11.5, Math.sin(a) * 11.5, 0.7); g.fill(); } g.fillStyle = '#ff5a5f'; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; U.circle(g, Math.cos(a) * 3, Math.sin(a) * 3, 2); g.fill(); } g.fillStyle = '#ffd23f'; U.circle(g, 0, 0, 1.8); g.fill(); }),
    pear: U.sprite(64, (g) => { g.fillStyle = 'rgba(90,50,10,.28)'; U.blob(g, 6, 7, 18, 2, 0.3, 12); g.fill(); for (const [x, y, a, s] of [[0, 0, 0.3, 1], [-11, -6, -0.8, 0.85], [10, -8, 0.9, 0.8], [-8, 10, 2.2, 0.8], [11, 8, -2.4, 0.75]]) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#6a9e4a'; U.ellipse(g, 0, 0, 9 * s, 6 * s); g.fill(); g.strokeStyle = '#4e7e38'; g.lineWidth = 1; U.ellipse(g, 0, 0, 9 * s, 6 * s); g.stroke(); g.fillStyle = '#f2e6c0'; for (let k = 0; k < 5; k++) { U.circle(g, (k - 2) * 3 * s, ((k % 2) - 0.5) * 4 * s, 0.6); g.fill(); } g.restore(); } g.fillStyle = '#c0304a'; U.ellipse(g, 6, -16, 2.6, 3.4); g.fill(); U.ellipse(g, -15, -12, 2.4, 3.2); g.fill(); }),
    saguaro: U.sprite(90, (g) => { g.fillStyle = 'rgba(90,50,10,.3)'; g.save(); g.rotate(0.85); U.ellipse(g, 30, 0, 32, 7); g.fill(); g.restore(); g.strokeStyle = '#4a8240'; g.lineWidth = 8; g.lineCap = 'round'; for (const [x, y] of [[-14, -4], [12, 8]]) { g.beginPath(); g.moveTo(0, 0); g.lineTo(x, y); g.stroke(); } for (const [x, y, rr] of [[-14, -4, 6.5], [12, 8, 6], [0, 0, 10]]) { g.fillStyle = '#55904a'; U.circle(g, x, y, rr); g.fill(); g.strokeStyle = '#3e7236'; g.lineWidth = 1; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * rr * 0.3, y + Math.sin(a) * rr * 0.3); g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); g.stroke(); } } g.fillStyle = '#f6f0dc'; U.circle(g, 0, 0, 2); g.fill(); })
  };
  function camelBody(g, ph, rider, lying) {
    const leg = lying ? 0 : Math.sin(ph) * 5;
    g.fillStyle = 'rgba(90,50,10,.28)'; U.ellipse(g, SH[0], SH[1], 24, 11); g.fill();
    if (!lying) { g.strokeStyle = '#8a5c30'; g.lineWidth = 3; g.lineCap = 'round'; for (const [x, y, p] of [[-12, -8, 1], [-12, 8, -1], [12, -8, -1], [12, 8, 1]]) { g.beginPath(); g.moveTo(x, y * 0.8); g.lineTo(x + leg * p, y * 1.45); g.stroke(); } }
    g.fillStyle = '#c99556'; U.ellipse(g, 0, 0, 22, 10); g.fill(); g.fillStyle = '#ddb072'; U.circle(g, -3, 0, 8); g.fill(); g.fillStyle = '#e8c088'; U.circle(g, -4, -1.5, 4); g.fill();
    g.strokeStyle = '#c99556'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(18, 0); g.quadraticCurveTo(30, 0 + Math.sin(ph * 0.5) * 2, 34, 0); g.stroke();
    g.fillStyle = '#c08a4c'; U.ellipse(g, 38, 0, 7, 4.5); g.fill(); g.fillStyle = '#8a5c30'; U.ellipse(g, 33, -4, 2, 1.5); g.fill(); U.ellipse(g, 33, 4, 2, 1.5); g.fill();
    if (rider) { g.fillStyle = '#2b5fa8'; U.ellipse(g, -2, 0, 8, 7); g.fill(); g.fillStyle = '#f3efe4'; U.circle(g, 0, 0, 4.5); g.fill(); g.strokeStyle = '#d9d2c0'; g.lineWidth = 1; U.circle(g, 0, 0, 3); g.stroke(); }
    else if (!lying) { g.fillStyle = '#a8322e'; g.fillRect(-10, -9, 10, 18); g.fillStyle = '#e8c547'; g.fillRect(-10, -9, 10, 2); g.fillRect(-10, 7, 10, 2); }
  }

  // ------------------------------------------------------------ backdrop
  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, r = U.rng(21);
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#f0d39a'); gr.addColorStop(0.5, '#e6bd7a'); gr.addColorStop(1, '#d9a764'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 50; i++) { const x = r() * W, y = r() * H, rad = 120 + r() * 260, l = g.createRadialGradient(x, y, 0, x, y, rad); l.addColorStop(0, r() > 0.5 ? 'rgba(255,235,190,.25)' : 'rgba(180,110,50,.14)'); l.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = l; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      // dunes: long curved crests, lit windward side, shaded lee side
      for (let d = 0; d < H / 70 + 3; d++) {
        const y0 = -60 + d * 78 + r() * 30, amp = 20 + r() * 40, f = 0.002 + r() * 0.003, ph = r() * TAU, tilt = (r() - 0.5) * 0.25, crest = (x) => y0 + Math.sin(x * f + ph) * amp + Math.sin(x * f * 2.7 + ph * 2) * amp * 0.3 + x * tilt;
        g.beginPath(); g.moveTo(-10, crest(-10)); for (let x = 0; x <= W + 10; x += 12) g.lineTo(x, crest(x)); for (let x = W + 10; x >= -10; x -= 12) g.lineTo(x, crest(x) + 34 + Math.sin(x * 0.01 + d) * 10); g.closePath();
        const sh = g.createLinearGradient(0, y0 - amp, 0, y0 + amp + 50); sh.addColorStop(0, 'rgba(160,95,40,.28)'); sh.addColorStop(1, 'rgba(160,95,40,.04)'); g.fillStyle = sh; g.fill();
        g.strokeStyle = 'rgba(255,240,205,.55)'; g.lineWidth = 2; g.beginPath(); for (let x = -10; x <= W + 10; x += 12) (x < 0 ? g.moveTo(x, crest(x) - 1) : g.lineTo(x, crest(x) - 1)); g.stroke();
        // wind ripples on the windward side
        g.strokeStyle = 'rgba(150,95,45,.14)'; g.lineWidth = 1; for (let k = 1; k < 5; k++) { g.beginPath(); for (let x = -10; x <= W + 10; x += 10) { const y = crest(x) - k * 11 + Math.sin(x * 0.08 + k) * 2.5; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
      }
      // pebbles, dry scrub, bones, ruins
      for (let i = 0; i < W * H / 3000; i++) { g.fillStyle = `rgba(${120 + r() * 60},${80 + r() * 40},${40 + r() * 30},${0.2 + r() * 0.3})`; U.circle(g, r() * W, r() * H, 0.8 + r() * 1.8); g.fill(); }
      for (let i = 0; i < W * H / 60000; i++) { const x = r() * W, y = r() * H; g.fillStyle = 'rgba(90,50,10,.2)'; U.ellipse(g, x + 5, y + 6, 11, 7); g.fill(); g.strokeStyle = '#7a6a3a'; g.lineWidth = 1.3; for (let k = 0; k < 9; k++) { const a = r() * TAU, l = 5 + r() * 8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } g.fillStyle = '#8f8a4a'; for (let k = 0; k < 5; k++) { U.circle(g, x + (r() - 0.5) * 12, y + (r() - 0.5) * 12, 2.2); g.fill(); } }
      relics = [];
      for (let i = 0; i < 3; i++) { // bleached skull with horns
        const x = r() * W, y = r() * H, a = r() * TAU; relics.push({ x, y, r: 24 }); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(90,50,10,.25)'; U.ellipse(g, 4, 5, 10, 8); g.fill(); g.fillStyle = '#f1e8d4'; U.ellipse(g, 0, 0, 8, 6.5); g.fill(); U.ellipse(g, 8, 0, 5, 3.6); g.fill(); g.fillStyle = '#4a3a2a'; U.circle(g, 2, -2.5, 1.6); g.fill(); U.circle(g, 2, 2.5, 1.6); g.fill(); g.strokeStyle = '#e6dcc4'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-4, -5); g.quadraticCurveTo(-8, -16, 2, -18); g.moveTo(-4, 5); g.quadraticCurveTo(-8, 16, 2, 18); g.stroke(); g.restore(); }
      for (let i = 0; i < 2; i++) { // half-buried columns of an old temple
        const x = r() * W, y = r() * H; for (let k = 0; k < 4; k++) { const cx = x + k * 34, cy = y + (r() - 0.5) * 10; relics.push({ x: cx + 8, y: cy + 8, r: 40 }); g.fillStyle = 'rgba(90,50,10,.25)'; U.circle(g, cx + 6, cy + 7, 12); g.fill(); g.fillStyle = '#d8c7a4'; U.circle(g, cx, cy, 11); g.fill(); g.strokeStyle = '#b9a581'; g.lineWidth = 1.5; for (let a = 0; a < TAU; a += TAU / 10) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 11, cy + Math.sin(a) * 11); g.stroke(); } if (r() < 0.4) { g.fillStyle = '#c9b690'; g.save(); g.translate(cx + 20, cy + 22); g.rotate(r() * 3); g.fillRect(-26, -9, 52, 18); g.restore(); } } }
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
      case 1: return 0.95 - 0.4 * Math.pow(Math.max(0, Math.cos(a - ph)), 3) + 0.03 * Math.sin(2 * a);
      case 2: return 0.73 + 0.25 * Math.cos(2 * (a - ph));
      case 3: return 0.8 + 0.17 * Math.cos(3 * (a - ph));
      case 4: return 0.84 + 0.14 * Math.cos(a - ph) - 0.03 * Math.cos(2 * (a - ph));
      case 5: return 0.96 + 0.03 * Math.sin(4 * a + ph);
      default: return 0.9 + 0.06 * Math.sin(3 * a + ph) + 0.035 * Math.sin(5 * a + 2 * ph);
    } };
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
    if (!b || b.d >= 1) { o.side = 0; return a; }
    const p = b.p, nx = (o.x - p.x) / (p.rx * p.rx), ny = (o.y - p.y) / (p.ry * p.ry), out = Math.atan2(ny, nx);
    if (!o.side) o.side = Math.sin(a - out) >= 0 ? 1 : -1;
    return out + o.side * Math.PI / 2 * (b.d < 0.85 ? 0.75 : 1);
  }
  function pushOut(o, pad) {
    const b = poolHit(o.x, o.y, pad); if (!b || b.d >= 1) return;
    const p = b.p, a = Math.atan2((o.y - p.y) / p.ry, (o.x - p.x) / p.rx), q = poolK(p, a);
    o.x = p.x + Math.cos(a) * (p.rx * q + pad + 1); o.y = p.y + Math.sin(a) * (p.ry * q + pad + 1);
  }
  // the spring for an oasis: as big as the free grass allows (tries large first), never under an icon and never
  // on top of another oasis' spring
  function placePool(o, k) {
    const clear = (c, step) => { for (const ring of [0, 0.35, 0.7, 1]) for (let j = 0; j < step; j++) { const bb = j / step * TAU, px = c.x + Math.cos(bb) * c.rx * ring, py = c.y + Math.sin(bb) * c.ry * ring; if (U.onIcon(E.icons, px, py, 6) || inPool(px, py, 40)) return false; if (!ring) break; } return !pools.some((q) => Math.hypot((q.x - c.x) / (c.rx + 40), (q.y - c.y) / (c.ry + 40)) < 1); };
    for (const sc of [1, 0.88, 0.76, 0.64, 0.52]) { const pr = U.clamp(Math.min(o.rx, o.ry) * 0.85, 76, 175) * sc * k;
      for (const rad of [0.72, 0.6, 0.84]) for (let i = 0; i < 32; i++) { const a = (i / 32 + (o.seed % 7) / 7) * TAU, c = { x: o.cx + Math.cos(a) * o.rx * rad * k, y: o.cy + Math.sin(a) * o.ry * rad * k, rx: pr * 1.45, ry: pr * 0.95 }; if (!U.onIcon(E.icons, c.x, c.y, 10) && clear({ x: c.x, y: c.y, rx: c.rx + 8, ry: c.ry + 8 }, 16)) return c; } }
    // no room on the grass: a big pool right beside the oasis instead (grass is extended under it)
    for (let tries = 0; tries < 12; tries++) { const a = 0.6 + (o.seed % 5) + tries * 0.52, pr = (tries < 6 ? 86 : 60) * k, c = { x: o.cx + Math.cos(a) * (o.rx * k + pr * 0.9), y: o.cy + Math.sin(a) * (o.ry * k + pr * 0.6), rx: pr * 1.45, ry: pr * 0.95, grass: true }; if (clear(c, 12)) return c; }
    const a = 0.6 + (o.seed % 5), pr = 80 * k; return { x: o.cx + Math.cos(a) * (o.rx * k + pr * 0.9), y: o.cy + Math.sin(a) * (o.ry * k + pr * 0.6), rx: pr * 1.45, ry: pr * 0.95, grass: true };
  }
  function build(g, icons, H) {
    const groups = U.ovalGroups(icons, 135, 30);
    oases = []; palms = []; camelsRest = []; pools = []; fires = []; camps = []; shrubs = [];
    // springs first, so every prop of every oasis can keep out of all of them
    const poolOf = new Map();
    for (const o of groups) { const k = U.outCubic(U.clamp(o.grow, 0, 1)); if (k < 0.05) continue; const p = placePool(o, k); p.shape = (o.seed >>> 3) % 6; p.ph = U.rng(o.seed + 11)() * TAU; pools.push(p); poolOf.set(o, p); }
    for (const o of groups) {
      const k = U.outCubic(U.clamp(o.grow, 0, 1)); if (k < 0.05) continue; const r = U.rng(o.seed);
      const free = (x, y, pad) => !U.onIcon(o.icons, x, y, pad);
      // damp sand halo + grass
      H.layer(0.55, (t) => { t.fillStyle = '#a7783e'; irregOval(t, o, k * 1.22, o.seed + 1, 0.1); t.fill(); }, 14);
      irregOval(g, o, k * 1.06, o.seed + 2, 0.12); g.fillStyle = 'rgba(138,150,70,.55)'; g.fill(); // dry, thin fringe
      irregOval(g, o, k * 0.97, o.seed + 3, 0.1); const gg = g.createRadialGradient(o.cx - o.rx * 0.2, o.cy - o.ry * 0.3, 10, o.cx, o.cy, Math.max(o.rx, o.ry)); gg.addColorStop(0, '#6fa844'); gg.addColorStop(0.7, '#5a9638'); gg.addColorStop(1, '#4a7e2e'); g.fillStyle = gg; g.fill();
      g.save(); g.clip();
      for (let i = 0; i < 10 + o.n * 5; i++) { const x = o.cx + (r() - 0.5) * o.rx * 1.9 * k, y = o.cy + (r() - 0.5) * o.ry * 1.9 * k; g.fillStyle = ['rgba(48,100,34,.32)', 'rgba(140,196,92,.28)', 'rgba(176,160,84,.3)', 'rgba(70,128,44,.3)'][(r() * 4) | 0]; U.blob(g, x, y, 18 + r() * 46, (r() * 1e6) | 0, 0.35, 14); g.fill(); }
      for (let i = 0; i < o.rx * o.ry * k * k / 34; i++) { const x = o.cx + (r() - 0.5) * o.rx * 2, y = o.cy + (r() - 0.5) * o.ry * 2; g.strokeStyle = r() < 0.5 ? 'rgba(150,210,95,.55)' : 'rgba(36,84,28,.45)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 4, y - 4 - r() * 4); g.stroke(); }
      g.restore();
      // ragged edge: grass clumps thin out into the sand instead of a hard line
      for (let i = 0; i < Math.PI * (o.rx + o.ry) * k / 3; i++) { const a = r() * TAU, d = 0.86 + Math.pow(r(), 1.8) * 0.42, x = o.cx + Math.cos(a) * o.rx * k * d, y = o.cy + Math.sin(a) * o.ry * k * d; if (U.onIcon(E.icons, x, y, 2)) continue; const s = (1.3 - d) * 9 + 2; g.fillStyle = d > 1.08 ? 'rgba(132,150,64,.75)' : r() < 0.5 ? '#5a9638' : '#6fa844'; U.blob(g, x, y, s, (r() * 1e6) | 0, 0.4, 9); g.fill(); g.strokeStyle = 'rgba(70,110,40,.55)'; g.lineWidth = 1; for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * s * 1.6, y - s * (0.6 + r() * 0.6)); g.stroke(); } }
      const p = poolOf.get(o); r(); /* keeps the rest of this oasis' random layout stable */
      if (p.grass) { g.fillStyle = '#5b9a36'; poolPath(g, p, 22, 18); g.fill(); }
      g.fillStyle = '#6b5a32'; poolPath(g, p, 6, 5); g.fill(); g.fillStyle = '#c8b484'; poolPath(g, p, 2, 2); g.fill(); // muddy bank, sandy shallows
      const wg = g.createRadialGradient(p.x - p.rx * 0.3, p.y - p.ry * 0.3, 2, p.x, p.y, p.rx); wg.addColorStop(0, '#5fe0e6'); wg.addColorStop(0.6, '#24a7c4'); wg.addColorStop(1, '#16759a'); g.fillStyle = wg; poolPath(g, p, -3, -3); g.fill();
      g.fillStyle = 'rgba(10,60,100,.22)'; poolPath(g, p, 0, 0, 0.55); g.fill(); // deeper water in the middle
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; poolPath(g, p, -7, -6); g.stroke();
      for (let i = 0; i < 3; i++) { const a = r() * TAU, x = p.x + Math.cos(a) * p.rx * 0.5 * poolK(p, a), y = p.y + Math.sin(a) * p.ry * 0.5 * poolK(p, a); g.fillStyle = '#3d8f3a'; g.beginPath(); g.arc(x, y, 6, 0.3, TAU - 0.2); g.lineTo(x, y); g.fill(); if (r() < 0.5) { g.fillStyle = '#ffb3d1'; U.circle(g, x + 2, y - 1, 2.4); g.fill(); } }
      for (let i = 0; i < 9; i++) { const a = r() * TAU, x = p.x + Math.cos(a) * (p.rx * poolK(p, a) + 2), y = p.y + Math.sin(a) * (p.ry * poolK(p, a) + 2); if (!free(x, y, 4)) continue; g.strokeStyle = '#4c7a2c'; g.lineWidth = 1.5; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 14, y + (r() - 0.5) * 14); g.stroke(); } g.fillStyle = '#6b4a24'; U.ellipse(g, x + (r() - 0.5) * 6, y + (r() - 0.5) * 6, 1.6, 3.5, r() * 3); g.fill(); }
      // tent + rug + pots + campfire on a free spot just outside the grass
      for (let i = 0; i < 16; i++) {
        const a = r() * TAU, x = o.cx + Math.cos(a) * (o.rx * k + 34), y = o.cy + Math.sin(a) * (o.ry * k + 30); if (!free(x, y, 40) || U.dist(x, y, p.x, p.y) < p.rx + 50 || inPool(x, y, 70) || inPool(x - 40, y + 12, 20) || inPool(x + 50, y - 10, 16) || x < 40 || y < 40 || x > E.w - 40 || y > E.h - 40) continue;
        camps.push({ x, y, r: 74 }); g.save(); g.translate(x, y); g.rotate(a + Math.PI / 2 + (r() - 0.5) * 0.4); g.fillStyle = 'rgba(90,50,10,.3)'; g.fillRect(-26 + SH[0], -18 + SH[1], 52, 36);
        const cols = U.pick([['#7a2b2b', '#e8d6b0'], ['#2c3e6b', '#e8d6b0'], ['#4a3424', '#c9a46a']]); for (let s = 0; s < 6; s++) { g.fillStyle = cols[s % 2]; g.fillRect(-26 + s * 52 / 6, -18, 52 / 6 + 0.5, 36); } g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(-26, 0, 52, 18); g.strokeStyle = '#3a2614'; g.lineWidth = 2; g.beginPath(); g.moveTo(-26, 0); g.lineTo(26, 0); g.stroke();
        g.strokeStyle = 'rgba(60,40,20,.6)'; g.lineWidth = 1; for (const [sx, sy] of [[-26, -18], [26, -18], [-26, 18], [26, 18]]) { g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx * 1.25, sy * 1.5); g.stroke(); }
        g.fillStyle = '#a3302b'; g.fillRect(-18, 24, 36, 18); g.strokeStyle = '#e8c547'; g.lineWidth = 1.5; g.strokeRect(-15, 27, 30, 12); g.fillStyle = '#2c5a8a'; U.circle(g, 0, 33, 4); g.fill();
        g.restore();
        for (let q = 0; q < 3; q++) { const px = x + 34 + q * 9, py = y - 16 + (q % 2) * 7; g.fillStyle = 'rgba(90,50,10,.3)'; U.circle(g, px + 3, py + 4, 5); g.fill(); g.fillStyle = '#b8642e'; U.circle(g, px, py, 5); g.fill(); g.fillStyle = '#5a2e14'; U.circle(g, px, py, 2.2); g.fill(); }
        // a woven basket of dates (no campfire: nobody lights a fire in the midday desert)
        const fx = x - 40, fy = y + 12; g.fillStyle = 'rgba(90,50,10,.3)'; U.circle(g, fx + 3, fy + 4, 10); g.fill(); g.fillStyle = '#b48a4e'; U.circle(g, fx, fy, 10); g.fill(); g.strokeStyle = '#7a5a2c'; g.lineWidth = 1.2; for (let q = 0; q < 3; q++) { U.circle(g, fx, fy, 4 + q * 2.6); g.stroke(); }
        for (let q = 0; q < 7; q++) { g.fillStyle = q % 2 ? '#5a2410' : '#7a3414'; U.ellipse(g, fx + Math.cos(q * 0.9) * 4.5, fy + Math.sin(q * 0.9) * 4.5, 2.6, 1.7, q); g.fill(); }
        for (let q = 0; q < 8; q++) { const cx = x + U.rand(-50, 50), cy = y + U.rand(40, 60); if (q < 7 && (inPool(cx, cy, 34) || U.onIcon(E.icons, cx, cy, 26))) continue; if (!inPool(cx, cy, 34)) camelsRest.push({ x: cx, y: cy, a: r() * TAU, ph: r() * 9 }); break; }
        break;
      }
      // palms around the rim (drawn live so they sway)
      const per = Math.PI * (o.rx + o.ry) * k, n = Math.max(3, Math.round(per / 100));
      for (let i = 0; i < n * 3 && palms.filter((q) => q.o === o).length < n; i++) {
        const a = r() * TAU, d = 0.82 + r() * 0.32, x = o.cx + Math.cos(a) * o.rx * k * d, y = o.cy + Math.sin(a) * o.ry * k * d;
        if (!free(x, y, 44)) continue; if (palms.some((q) => U.dist(q.x, q.y, x, y) < 64)) continue; if (U.dist(x, y, p.x, p.y) < Math.max(p.rx, p.ry) * 0.9 || inPool(x, y, 22)) continue;
        palms.push({ x, y, o, s: PALMS[(r() * PALMS.length) | 0], rot: r() * TAU, ph: r() * TAU, sc: 0.7 + r() * 0.3 });
        g.fillStyle = 'rgba(90,50,10,.3)'; g.save(); g.translate(x, y); g.rotate(0.9); g.fillRect(0, -2.5, 30, 5); g.restore();
      }
      // shrubs and cacti on the sand just outside the oasis
      for (let i = 0, made = 0; i < 40 && made < 3 + Math.min(4, o.n); i++) { const a = r() * TAU, d = 1.12 + r() * 0.5, x = o.cx + Math.cos(a) * o.rx * k * d, y = o.cy + Math.sin(a) * o.ry * k * d; if (U.onIcon(E.icons, x, y, 24) || U.dist(x, y, p.x, p.y) < Math.max(p.rx, p.ry) + 20 || inPool(x, y, 24) || x < 20 || y < 20 || x > E.w - 20 || y > E.h - 20) continue; made++; shrubs.push({ x, y, r: 20 }); const kind = ['shrub', 'scrub', 'barrel', 'pear', 'shrub', 'saguaro'][(r() * 6) | 0], s = PLANTS[kind]; g.save(); g.translate(x, y); g.rotate(kind === 'saguaro' ? 0 : r() * TAU); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore(); }
      oases.push(o);
    }
    // keep up to two stretches of open sand free of plants, for the sand worm to cross
    { const q = U.rng(5150); shrubs = shrubs.slice(); lanes = []; for (let i = 0; i < 6 && lanes.length < 2; i++) { const l = planWorm(q, false); if (l && !lanes.some((o) => Math.hypot(o.pts[24][0] - l.pts[24][0], o.pts[24][1] - l.pts[24][1]) < 500)) lanes.push(l); } }
    // and a few out in the open desert
    { const r = U.rng(99), n = Math.round(E.w * E.h / 110000);
      for (let i = 0, made = 0; i < n * 6 && made < n; i++) { const x = 30 + r() * (E.w - 60), y = 30 + r() * (E.h - 60); if (U.onIcon(E.icons, x, y, 30) || groups.some((o) => U.inOval(o, x, y, 1.45)) || pools.some((p) => Math.hypot((x - p.x) / (p.rx + 30), (y - p.y) / (p.ry + 30)) < 1) || lanes.some((l) => l.pts.some(([a, b]) => Math.hypot(a - x, b - y) < l.R * 1.5 + 26))) continue; made++; shrubs.push({ x, y, r: 20 }); const kind = ['scrub', 'barrel', 'pear', 'saguaro', 'scrub', 'shrub'][(r() * 6) | 0], s = PLANTS[kind]; g.save(); g.translate(x, y); g.rotate(kind === 'saguaro' ? 0 : r() * TAU); g.drawImage(s, -s.width / 2, -s.height / 2); g.restore(); } }
    // caravan trails = minimum spanning tree over the oases (+ screen-edge entry)
    edges = []; const N = oases.length; if (N > 1) { const inT = [0]; while (inT.length < N) { let b = null; for (const i of inT) for (let j = 0; j < N; j++) if (!inT.includes(j)) { const d = U.dist(oases[i].cx, oases[i].cy, oases[j].cx, oases[j].cy); if (!b || d < b.d) b = { i, j, d }; } inT.push(b.j); edges.push([oases[b.i], oases[b.j]]); } }
    g.save(); g.setLineDash([2, 9]); g.lineCap = 'round'; g.strokeStyle = 'rgba(130,80,35,.4)'; g.lineWidth = 3;
    for (const [a, b] of edges) { g.beginPath(); g.moveTo(a.cx, a.cy); g.quadraticCurveTo((a.cx + b.cx) / 2 + (a.cy - b.cy) * 0.15, (a.cy + b.cy) / 2 + (b.cx - a.cx) * 0.15, b.cx, b.cy); g.stroke(); }
    g.restore();
  }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ animated life
  function init() {
    makeBg(); const W = E.w, H = E.h;
    caravan = Array.from({ length: 5 }, (_, i) => ({ x: -60 - i * 50, y: H * 0.5, a: 0, ph: i, rider: i === 0 }));
    caravan.target = null; caravan.wait = 0;
    weeds = Array.from({ length: 3 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: U.rand(9, 14), rot: 0, h: 0, vh: 0 }));
    vultures = Array.from({ length: 3 }, (_, i) => ({ cx: U.rand(W * 0.2, W * 0.8), cy: U.rand(H * 0.2, H * 0.8), R: U.rand(90, 160), a: Math.random() * TAU, sp: U.rand(0.25, 0.4) * (i % 2 ? 1 : -1) }));
    lizard = { x: W * 0.5, y: H * 0.6, a: 0, tx: W * 0.5, ty: H * 0.6, wait: 2, ph: 0 };
    streaks = Array.from({ length: 90 }, () => ({ x: Math.random() * W, y: Math.random() * H, l: U.rand(30, 120), v: U.rand(500, 900) }));
  }
  init();
  function caravanPath() {
    const W = E.w, H = E.h;
    if (oases.length && Math.random() < 0.85) for (let i = 0; i < 16; i++) { const o = U.pick(oases), a = i < 4 ? Math.PI / 2 + U.rand(-0.4, 0.4) : Math.random() * TAU, tg = { x: o.cx + Math.cos(a) * (o.rx + 40), y: o.cy + Math.sin(a) * (o.ry + 40) }; if (!inPool(tg.x, tg.y, 40) && !U.onIcon(E.icons, tg.x, tg.y, 20) && tg.x > 30 && tg.y > 30 && tg.x < W - 30 && tg.y < H - 30) return tg; }
    const side = (Math.random() * 4) | 0; return [{ x: -120, y: U.rand(80, H - 80) }, { x: W + 120, y: U.rand(80, H - 80) }, { x: U.rand(80, W - 80), y: -120 }, { x: U.rand(80, W - 80), y: H + 120 }][side];
  }

  // ------------------------------------------------------------ big event: the great sand worm
  // The whole route is planned over bare sand first (clear of icons, oases, springs, camps, camels, palms, cacti and
  // ruins). A sand wake races in, the worm bursts out of one hole, slides across the dunes, rears its maw open and
  // dives back under at the far hole. No clear route at the biggest size = a slightly smaller worm.
  function sandClear(x, y, pad, live) {
    if (x < pad || y < pad || x > E.w - pad || y > E.h - pad || U.onIcon(E.icons, x, y, pad) || inPool(x, y, pad + 12)) return false;
    if (oases.some((o) => Math.hypot((x - o.cx) / (o.rx * 1.14 + pad), (y - o.cy) / (o.ry * 1.14 + pad)) < 1)) return false;
    for (const list of [camps, relics, shrubs]) for (const q of list) if (Math.hypot(x - q.x, y - q.y) < q.r + pad) return false;
    for (const q of palms) if (Math.hypot(x - q.x, y - q.y) < 56 + pad) return false;
    for (const q of camelsRest) if (Math.hypot(x - q.x, y - q.y) < 40 + pad) return false;
    if (live) for (const q of caravan) if (Math.hypot(x - q.x, y - q.y) < 130 + pad) return false;
    return true;
  }
  const RISE = 2.6; // seconds the maw stands out of the first hole
  function planWorm(rnd = Math.random, live = true) {
    const big = U.clamp(E.h * 0.064, 48, 94);
    for (const [kr, len, strict] of [[1, 11, true], [1, 8.5, true], [0.85, 9, true], [0.72, 8, true], [0.72, 6, false], [0.56, 6, false]]) {
      const R = big * kr, L = R * len;
      for (let n = 0; n < 500; n++) {
        const ax = rnd() * E.w, ay = rnd() * E.h, h = rnd() * TAU, bx = ax + Math.cos(h) * L, by = ay + Math.sin(h) * L;
        const bend = (rnd() - 0.5) * L * 0.5, cx = (ax + bx) / 2 - Math.sin(h) * bend, cy = (ay + by) / 2 + Math.cos(h) * bend;
        if (!sandClear(ax, ay, R * 1.5, live) || !sandClear(bx, by, R * 1.5, live)) continue;
        const pts = []; for (let i = 0; i <= 48; i++) { const u = i / 48, v = 1 - u; pts.push([v * v * ax + 2 * u * v * cx + u * u * bx, v * v * ay + 2 * u * v * cy + u * u * by]); }
        // relaxed passes may cross small desert plants, never anything else
        const keep = shrubs; if (!strict) shrubs = [];
        const ok = pts.every(([x, y]) => sandClear(x, y, R * 1.12 + 6, live)); shrubs = keep; if (!ok) continue;
        const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        return { R, pts, cum, len: cum[48], body: cum[48] * 0.92, s: 0, t: 0, phase: 'wake', open: 0, held: 0, sink: 1, said: false, x: ax, y: ay };
      }
    }
    return null;
  }
  // a fresh crossing along one of the stretches the desert keeps free of plants, if the caravan is out of the way
  function laneWorm() {
    const open = lanes.filter((l) => l.pts.every(([x, y]) => sandClear(x, y, l.R * 1.12 + 6, true)));
    if (!open.length) return null;
    const l = U.pick(open), flip = Math.random() < 0.5, pts = flip ? l.pts.slice().reverse() : l.pts, cum = flip ? l.cum.map((c) => l.len - c).reverse() : l.cum;
    return { ...l, pts, cum, s: 0, t: 0, held: 0, open: 0, sink: 1, phase: 'wake', x: pts[0][0], y: pts[0][1] };
  }
  // point + heading at distance d along the route (beyond either end it carries straight on, under the sand)
  function wormAt(w, d) {
    const P = w.pts, C = w.cum; let i = 1; while (i < P.length - 1 && C[i] < d) i++;
    const seg = C[i] - C[i - 1] || 1, u = (d - C[i - 1]) / seg, a = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]);
    return { x: P[i - 1][0] + (P[i][0] - P[i - 1][0]) * u, y: P[i - 1][1] + (P[i][1] - P[i - 1][1]) * u, a };
  }
  const sandPuff = (x, y, n, spread) => { for (let k = 0; k < n; k++) dust.push({ x, y, a: Math.random() * TAU, r: U.rand(spread * 0.4, spread), t: 0, life: U.rand(0.7, 1.6), d: null }); };
  function updWorm(dt) {
    wormT -= dt;
    if (!worm && wormT < 0) { worm = E.icons.every((i) => i.dying || i.grow > 0.95) ? laneWorm() || planWorm() : null; wormT = worm ? U.rand(70, 130) : 6; }
    const w = worm; if (!w) return; w.t += dt;
    if (w.sink === 1 && w.pts.some(([x, y]) => U.onIcon(E.icons, x, y, w.R))) w.sink = 0.99; // an icon was dropped in its way
    if (w.sink < 1) { w.sink -= dt * 1.4; if (w.sink <= 0) { worm = null; return; } }
    for (const q of [...weeds, lizard]) for (let d = 0; d <= w.len; d += w.len / 12) { const p = wormAt(w, d), dx = q.x - p.x, dy = q.y - p.y, dd = Math.hypot(dx, dy) || 1; if (dd < w.R + 40) { q.x = p.x + dx / dd * (w.R + 40); q.y = p.y + dy / dd * (w.R + 40); } } // small things scatter
    if (w.phase === 'wake') { if (Math.random() < dt * 30) { const p = wormAt(w, 0); sandPuff(p.x + U.rand(-w.R, w.R) * (w.t / 2), p.y + U.rand(-w.R, w.R) * (w.t / 2), 1, 14); }
      if (w.t > 2) { w.phase = 'out'; w.t = 0; sandPuff(w.x, w.y, 50, w.R * 1.8); if (quipCool < 0) { E.say(w.x, w.y - w.R - 20, U.pick(['that is NOT a dune', 'the dune has teeth. why does the dune have teeth', 'camels, gallop! yes, you can gallop!']), 2.8); quipCool = 6; } } return; }
    if (w.phase === 'done') { if (w.t > 3) worm = null; return; }
    if (w.held < RISE) { // coming straight up, mouth first
      w.held += dt; w.open = U.smooth(U.clamp(Math.min((w.held - 0.45) / 0.55, (RISE - 0.15 - w.held) / 0.4), 0, 1));
      if (Math.random() < dt * 24) sandPuff(w.x, w.y, 1, w.R * 1.6); return; }
    w.open = 0; w.s += Math.min(250, 90 + (w.held += dt, w.held - RISE) * 260) * dt; // topples forward and picks up speed
    for (const d of [0, w.len]) if (w.s >= d && w.s - w.body <= d && Math.random() < dt * 22) { const p = wormAt(w, d); sandPuff(p.x, p.y, 2, w.R * 1.4); }
    if (w.s - w.body > w.len) { w.phase = 'done'; w.t = 0; }
  }
  function sandHole(g, p, R, a) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.globalAlpha = a;
    g.fillStyle = 'rgba(160,95,40,.35)'; U.blob(g, 0, 0, R * 1.55, 31, 0.16, 22); g.fill();
    g.fillStyle = '#e8c184'; U.blob(g, -3, -3, R * 1.32, 33, 0.14, 22); g.fill();
    g.fillStyle = '#b9854a'; U.blob(g, 0, 0, R * 1.08, 35, 0.12, 20); g.fill();
    g.fillStyle = '#7a4f28'; U.blob(g, 3, 3, R * 0.82, 37, 0.14, 18); g.fill();
    g.strokeStyle = 'rgba(255,235,195,.55)'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { const an = k * TAU / 9 + 0.3; g.beginPath(); g.moveTo(Math.cos(an) * R * 1.35, Math.sin(an) * R * 1.35); g.lineTo(Math.cos(an + 0.12) * R * (1.7 + (k % 3) * 0.15), Math.sin(an + 0.12) * R * (1.7 + (k % 3) * 0.15)); g.stroke(); }
    g.restore();
  }
  // the part of the body that is above the sand: one continuous outline, shaded, with ring creases and side bristles
  function wormBody(g, w, t) {
    const R = w.R * w.sink, head = w.s, tail = w.s - w.body, from = Math.max(tail, -R * 0.75 * U.clamp(-tail / (R * 3), 0, 1)), to = Math.min(w.len, head); // reaches a little back into the first hole, so the neck grows out of it
    if (to - from < 4) return;
    const N = Math.max(8, Math.ceil((to - from) / 12)), P = [];
    for (let i = 0; i <= N; i++) { const d = from + (to - from) * i / N, p = wormAt(w, d);
      const toHead = head - d, toTail = d - tail, nose = toHead < R * 1.1 ? Math.sqrt(U.clamp(1 - Math.pow(1 - toHead / (R * 1.1), 2), 0.16, 1)) : 1, end = U.clamp(0.28 + 0.72 * toTail / (R * 3.4), 0.28, 1);
      const hole = U.clamp(0.72 + Math.min(d, w.len - d) / (R * 3), 0.72, 1); // narrows where it passes through a hole
      p.r = R * nose * end * hole * (1 + 0.04 * Math.sin(d * 0.07 - t * 7)); p.d = d; p.nx = -Math.sin(p.a); p.ny = Math.cos(p.a); P.push(p); }
    const side = (k, off = 0) => P.map((p) => [p.x + p.nx * (p.r * k + off), p.y + p.ny * (p.r * k + off)]);
    const band = (a, b, col, dx = 0, dy = 0) => { const A = side(a), B = side(b); g.fillStyle = col; g.beginPath(); A.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); for (let i = B.length - 1; i >= 0; i--) g.lineTo(B[i][0] + dx, B[i][1] + dy); g.closePath(); g.fill(); };
    const lit = P[N >> 1].nx * -SH[0] + P[N >> 1].ny * -SH[1] > 0 ? 1 : -1; // which flank faces the sun
    g.lineJoin = 'round'; g.lineCap = 'round';
    band(1, -1, 'rgba(90,50,10,.3)', SH[0] * 3, SH[1] * 3);
    band(1.04, -1.04, '#4a2a18');
    band(0.97, -0.97, '#9a5f3a');
    band(0.82 * lit, -0.35 * lit, '#b67848');
    band(0.62 * lit, 0.12 * lit, '#cf935c');
    band(0.46 * lit, 0.32 * lit, 'rgba(255,220,170,.5)');
    // ring creases (fixed to the body, so they slide along with it), bristles and knobs
    const gap = R * 0.42;
    for (let d = tail + gap; d < head - R * 0.9; d += gap) {
      if (d < from + 6 || d > to - 6) continue; const i = U.clamp(Math.round((d - from) / (to - from) * N), 0, N), p = wormAt(w, d), r = P[i].r, nx = -Math.sin(p.a), ny = Math.cos(p.a), fx = Math.cos(p.a), fy = Math.sin(p.a);
      const arc = (off, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.moveTo(p.x + nx * r * 0.97 - fx * off, p.y + ny * r * 0.97 - fy * off); g.quadraticCurveTo(p.x + fx * (r * 0.4 - off), p.y + fy * (r * 0.4 - off), p.x - nx * r * 0.97 - fx * off, p.y - ny * r * 0.97 - fy * off); g.stroke(); };
      arc(0, 'rgba(66,34,18,.75)', Math.max(2, R * 0.07)); arc(R * 0.09, 'rgba(240,200,150,.45)', Math.max(1, R * 0.03));
      g.strokeStyle = '#4a2a18'; g.lineWidth = Math.max(1.5, R * 0.04); for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(p.x + nx * sd * r, p.y + ny * sd * r); g.lineTo(p.x + nx * sd * (r + R * 0.17) - fx * R * 0.13, p.y + ny * sd * (r + R * 0.17) - fy * R * 0.13); g.stroke(); }
      g.fillStyle = 'rgba(90,50,28,.5)'; U.ellipse(g, p.x + fx * gap * 0.5 + nx * r * 0.42, p.y + fy * gap * 0.5 + ny * r * 0.42, R * 0.07, R * 0.045, p.a); g.fill(); U.ellipse(g, p.x + fx * gap * 0.35 - nx * r * 0.55, p.y + fy * gap * 0.35 - ny * r * 0.55, R * 0.055, R * 0.035, p.a); g.fill();
    }
  }
  // the maw seen head-on. Four jaws hinge on the rim: closed they meet over the mouth (we see their leathery backs),
  // opening they swing up and out until their toothed insides face us. M = rim radius, o = how open (0..1).
  function maw(g, M, o, t) {
    const skin = g.createRadialGradient(-M * 0.35, -M * 0.35, M * 0.1, 0, 0, M * 1.12); skin.addColorStop(0, '#d29a64'); skin.addColorStop(0.7, '#9a5f3a'); skin.addColorStop(1, '#5e3620');
    g.fillStyle = skin; U.circle(g, 0, 0, M * 1.1); g.fill(); g.strokeStyle = '#4a2a18'; g.lineWidth = Math.max(2, M * 0.05); g.stroke();
    g.lineWidth = Math.max(1.5, M * 0.035); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + 0.1; g.beginPath(); g.moveTo(Math.cos(a) * M * 0.92, Math.sin(a) * M * 0.92); g.lineTo(Math.cos(a + 0.06) * M * 1.08, Math.sin(a + 0.06) * M * 1.08); g.stroke(); } // folds of hide
    if (o > 0.02) { // the throat: a pit falling away into the dark, ringed with hooked teeth that churn
      const pit = g.createRadialGradient(M * 0.08, M * 0.1, M * 0.04, 0, 0, M * 0.92); pit.addColorStop(0, '#0e0204'); pit.addColorStop(0.35, '#3c0d12'); pit.addColorStop(0.7, '#86302e'); pit.addColorStop(1, '#b8594a');
      g.fillStyle = pit; U.circle(g, 0, 0, M * 0.92); g.fill();
      for (const [r, n, len, sp, col, off] of [[0.9, 22, 0.24, 0.35, '#f4ecd8', 0], [0.66, 16, 0.2, -0.5, '#d9c9ac', 0.05], [0.43, 11, 0.15, 0.65, '#a8927a', 0.09]]) { g.fillStyle = col; for (let i = 0; i < n; i++) { const a = i / n * TAU + t * sp, wd = 1.5 / n, cx = M * off * 0.6, cy = M * off, r0 = M * r, r1 = M * (r - len);
        g.beginPath(); g.moveTo(cx + Math.cos(a - wd) * r0, cy + Math.sin(a - wd) * r0); g.quadraticCurveTo(cx + Math.cos(a) * (r0 + r1) / 2, cy + Math.sin(a) * (r0 + r1) / 2, cx + Math.cos(a + 0.16) * r1, cy + Math.sin(a + 0.16) * r1); g.quadraticCurveTo(cx + Math.cos(a + wd * 0.6) * r0 * 0.92, cy + Math.sin(a + wd * 0.6) * r0 * 0.92, cx + Math.cos(a + wd) * r0, cy + Math.sin(a + wd) * r0); g.fill(); } }
    }
    const tip = M * U.lerp(-0.04, 1.76, o), inside = tip > M;
    for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4);
      const jaw = (k) => { const h = 0.6 * k, x = M * Math.cos(h), y = M * Math.sin(h), far = U.lerp(M, tip, k); g.beginPath(); g.moveTo(x, -y); const bx = inside ? U.lerp(x, far, 0.6) : (x + far) / 2, by = inside ? y * 0.85 : y * 0.55; g.quadraticCurveTo(bx, -by, far, 0); g.quadraticCurveTo(bx, by, x, y); g.arc(0, 0, M, h, -h, true); g.closePath(); };
      jaw(1); g.fillStyle = inside ? '#8a5030' : i % 2 ? '#a96c42' : '#bd8050'; g.fill(); g.strokeStyle = '#3f2214'; g.lineWidth = Math.max(2, M * 0.045); g.stroke();
      if (inside && tip - M > M * 0.12) { jaw(0.72); g.fillStyle = '#b8594a'; g.fill(); g.fillStyle = '#f4ecd8'; for (const sd of [-1, 1]) for (let k = 1; k <= 3; k++) { const u = k / 4, x = U.lerp(M * 0.9, tip * 0.96, u), y = sd * M * 0.44 * (1 - u); g.beginPath(); g.moveTo(x - M * 0.05, y); g.lineTo(x + M * 0.02, y - sd * M * 0.16); g.lineTo(x + M * 0.07, y - sd * M * 0.01); g.fill(); } }
      else if (!inside && tip < M * 0.7) { g.strokeStyle = 'rgba(255,220,170,.45)'; g.lineWidth = Math.max(1.5, M * 0.04); g.beginPath(); g.moveTo(M * 0.86, 0); g.lineTo(Math.max(0, tip) + M * 0.12, 0); g.stroke(); }
      g.restore(); }
  }
  function wormHead(g, w, t) {
    const R = w.R * w.sink, M = R * 0.88;
    if (w.held < RISE) { // standing straight up out of the first hole: we look right down its mouth
      const up = U.outBack(U.clamp(w.held / 0.5, 0, 1)), k = Math.max(0.05, up) * (1 + 0.03 * Math.sin(t * 9) * w.open);
      g.fillStyle = 'rgba(90,50,10,.32)'; U.circle(g, w.x + SH[0] * 3 * up, w.y + SH[1] * 3 * up, M * 1.14 * k); g.fill();
      g.save(); g.translate(w.x, w.y); g.rotate(wormAt(w, 0).a); g.scale(k, k); maw(g, M, w.open, t); g.restore(); return; }
    if (w.s > w.len) return;
    const tip = U.smooth(U.clamp(w.s / (R * 2.6), 0, 1)), p = wormAt(w, Math.max(0, w.s - R * 0.55));
    g.save(); g.translate(p.x, p.y); g.rotate(p.a);
    if (tip < 1) { g.globalAlpha = 1 - U.clamp((tip - 0.6) / 0.4, 0, 1); g.save(); g.scale(1 - 0.5 * tip, 1 - 0.12 * tip); maw(g, M, 0, t); g.restore(); g.globalAlpha = 1; } // the closed mouth turning away as it topples
    if (tip > 0.6) { g.globalAlpha = U.clamp((tip - 0.6) / 0.4, 0, 1); g.strokeStyle = '#3f2214'; g.lineWidth = Math.max(2, R * 0.07); for (const an of [0, 1.35, -1.35]) { g.beginPath(); g.moveTo(R * 0.46, 0); g.quadraticCurveTo(R * 0.24, Math.sin(an) * R * 0.28, Math.cos(an) * R * 0.05, Math.sin(an) * R * 0.6); g.stroke(); } } // jaw seams on the nose
    g.restore();
  }
  function sandHeap(g, w, d, t) { // loose sand heaped where the body goes through the surface
    const p = wormAt(w, d), R = w.R * w.sink, back = d ? 1 : -1; for (let k = -3; k <= 3; k++) { const x = p.x + Math.cos(p.a) * back * R * 0.12 - Math.sin(p.a) * k * R * 0.3, y = p.y + Math.sin(p.a) * back * R * 0.12 + Math.cos(p.a) * k * R * 0.3; g.fillStyle = k % 2 ? '#e2b874' : '#eec98c'; U.blob(g, x, y, R * (0.3 - Math.abs(k) * 0.02) + Math.sin(t * 13 + k) * 2, 50 + k, 0.3, 10); g.fill(); }
  }
  function drawWormGround(g, t) {
    const w = worm; if (!w) return;
    if (w.phase === 'wake') { // the sand heaves and cracks where it is about to come up
      const k = w.t / 2, R = w.R;
      g.save(); g.translate(w.x + Math.sin(t * 47) * 3 * k, w.y + Math.cos(t * 53) * 3 * k);
      g.fillStyle = 'rgba(150,95,40,.3)'; U.blob(g, 6, 8, R * 1.4 * k, 41, 0.18, 20); g.fill(); g.fillStyle = '#e9c386'; U.blob(g, 0, 0, R * 1.3 * k, 41, 0.18, 20); g.fill(); g.fillStyle = '#f2d49c'; U.blob(g, -R * 0.2 * k, -R * 0.25 * k, R * 0.75 * k, 43, 0.2, 16); g.fill();
      g.strokeStyle = 'rgba(120,75,35,.7)'; g.lineWidth = 2.5; for (let i = 0; i < 7; i++) { const a = i * TAU / 7; g.beginPath(); g.moveTo(Math.cos(a) * R * 0.15, Math.sin(a) * R * 0.15); g.lineTo(Math.cos(a + 0.3) * R * 0.7 * k, Math.sin(a + 0.3) * R * 0.7 * k); g.lineTo(Math.cos(a - 0.1) * R * 1.25 * k, Math.sin(a - 0.1) * R * 1.25 * k); g.stroke(); }
      g.restore(); return; }
    const fade = w.phase === 'done' ? 1 - w.t / 3 : 1;
    sandHole(g, wormAt(w, 0), w.R, fade * w.sink);
    if (w.s > w.len - w.R * 2) sandHole(g, wormAt(w, w.len), w.R, fade * w.sink * U.clamp((w.s - w.len + w.R * 2) / (w.R * 2), 0, 1));
  }
  function drawWorm(g, t) {
    const w = worm; if (!w || w.phase !== 'out') return;
    g.save(); wormBody(g, w, t); wormHead(g, w, t); g.restore();
    for (const d of [0, w.len]) if (w.held >= RISE && w.s >= (d || w.R * 2.3) && w.s - w.body <= d) sandHeap(g, w, d, t);
  }


  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const W = E.w, H = E.h, m = E.mouse, t = E.time; quipCool -= dt;
    const wind = storm > 0 ? 6 : 1;
    // caravan: the lead camel heads for an oasis, drinks a while, moves on; the rest follow nose-to-tail
    const lead = caravan[0];
    if (!caravan.target) caravan.target = caravanPath();
    if (caravan.wait > 0) caravan.wait -= dt;
    else if (worm && worm.pts.some(([x, y]) => U.dist(x, y, lead.x + Math.cos(lead.a) * 90, lead.y + Math.sin(lead.a) * 90) < worm.R + 70)) { /* waits for it to pass */ }
    else {
      const tg = caravan.target, d = U.dist(lead.x, lead.y, tg.x, tg.y);
      if (d < 14) { caravan.target = caravanPath(); caravan.wait = (tg.x < 0 || tg.y < 0 || tg.x > W || tg.y > H) ? 0 : U.rand(6, 14); if (caravan.wait && quipCool < 0) { E.say(lead.x, lead.y - 10, U.pick(['are we there yet? no. it is all sand.', 'my hump is running on fumes', 'water break! the camel insisted.']), 2.4); quipCool = 8; } }
      else { const want = avoidPools(lead, Math.atan2(tg.y - lead.y, tg.x - lead.x), 50, 28); lead.a = U.turn(lead.a, want, (lead.side ? 2.6 : 1.4) * dt); lead.x += Math.cos(lead.a) * 30 * dt; lead.y += Math.sin(lead.a) * 30 * dt; pushOut(lead, 24); lead.ph += dt * 6; if (Math.random() < dt * 4) trail.push({ x: lead.x, y: lead.y, t: 0 }); }
      // re-enter from the edge if it wandered off
      if (lead.x < -200 || lead.x > W + 200 || lead.y < -200 || lead.y > H + 200) { caravan.target = null; }
    }
    for (let i = 1; i < caravan.length; i++) { const p = caravan[i - 1], c = caravan[i], d = U.dist(c.x, c.y, p.x, p.y); c.a = U.turn(c.a, avoidPools(c, Math.atan2(p.y - c.y, p.x - c.x), 44, 26), 3 * dt); if (d > 52) { const sp = 30 + (d - 52) * 2; c.x += Math.cos(c.a) * sp * dt; c.y += Math.sin(c.a) * sp * dt; pushOut(c, 24); c.ph += dt * 6; if (Math.random() < dt * 3) trail.push({ x: c.x, y: c.y, t: 0 }); } }
    for (let i = trail.length - 1; i >= 0; i--) { trail[i].t += dt * wind; if (trail[i].t > 30) trail.splice(i, 1); } if (trail.length > 400) trail.splice(0, trail.length - 400);
    // tumbleweeds roll with the wind, bounce, get sucked into dust devils
    for (const w of weeds) {
      let vx = 55 * wind, vy = 12 * wind; for (const d of devils) { const dd = U.dist(w.x, w.y, d.x, d.y); if (dd < 260) { const a = Math.atan2(d.y - w.y, d.x - w.x) + 1.2; vx += Math.cos(a) * 140; vy += Math.sin(a) * 140; } }
      { const sp = Math.hypot(vx, vy), a = avoidPools(w, Math.atan2(vy, vx), w.r + 24, w.r + 6); vx = Math.cos(a) * sp; vy = Math.sin(a) * sp; }
      w.x += vx * dt; w.y += vy * dt; pushOut(w, w.r + 2); w.rot += vx * dt / w.r; w.vh -= 400 * dt; w.h += w.vh * dt; if (w.h < 0) { w.h = 0; w.vh = U.rand(60, 140) * Math.sqrt(wind); }
      if (w.x > W + 40) { w.x = -40; w.y = Math.random() * H; } if (w.y > H + 40) { w.y = -40; w.x = Math.random() * W; } if (w.x < -60) w.x = W + 40; if (w.y < -60) w.y = H + 40; pushOut(w, w.r + 2); // a re-entering weed may wrap onto a spring at the edge
    }
    for (const v of vultures) v.a += v.sp * dt;
    // lizard: darts between spots, loves the shade under your cloud
    const L = lizard; L.ph += dt; if (m.power > 0.3) { L.tx = m.x + SH[0] * 6; L.ty = m.y + SH[1] * 6; }
    const wet = inPool(L.tx, L.ty, 10), ld = wet && inPool(L.x, L.y, 16) && U.dist(L.x, L.y, L.tx, L.ty) < 140 ? 0 : U.dist(L.x, L.y, L.tx, L.ty); pushOut(L, 8); if (ld > 6) { L.a = U.turn(L.a, avoidPools(L, Math.atan2(L.ty - L.y, L.tx - L.x), 20, 8), 8 * dt); const sp = ld > 30 ? 160 : 40; L.x += Math.cos(L.a) * sp * dt; L.y += Math.sin(L.a) * sp * dt; L.run = 1; } else { L.run = 0; L.wait -= dt; if (L.wait < 0) { L.wait = U.rand(1.5, 5); for (let q = 0; q < 10; q++) { L.tx = U.clamp(L.x + U.rand(-220, 220), 20, W - 20); L.ty = U.clamp(L.y + U.rand(-160, 160), 20, H - 20); if (!inPool(L.tx, L.ty, 12)) break; } } if (m.power > 0.3 && quipCool < 0 && Math.random() < dt * 0.3) { E.say(L.x, L.y - 8, U.pick(['shade! do not move. ever.', 'best cloud I have ever met', 'this cloud is my emotional support']), 2); quipCool = 7; } }
    // dust devils
    for (let i = devils.length - 1; i >= 0; i--) { const d = devils[i]; d.t += dt; d.a += U.rand(-2, 2) * dt; d.a = avoidPools(d, d.a, 50, 24); pushOut(d, 22); d.x += Math.cos(d.a) * 60 * dt; d.y += Math.sin(d.a) * 60 * dt; for (let k = 0; k < 3; k++) dust.push({ x: d.x, y: d.y, a: Math.random() * TAU, r: U.rand(4, 30), t: 0, life: U.rand(0.6, 1.4), d }); if (d.t > d.life) devils.splice(i, 1); }
    for (let i = dust.length - 1; i >= 0; i--) { const p = dust[i]; p.t += dt; p.a += dt * 7; p.r += dt * 22; if (p.t > p.life) dust.splice(i, 1); } if (dust.length > 300) dust.splice(0, dust.length - 300);
    // campfire smoke
    for (const f of fires) if (Math.random() < dt * 3) smoke.push({ x: f.x, y: f.y, t: 0, s: U.rand(4, 7) });
    for (let i = smoke.length - 1; i >= 0; i--) { const s = smoke[i]; s.t += dt; s.x += 14 * wind * dt; s.y += 6 * wind * dt; if (s.t > 3) smoke.splice(i, 1); }
    // sandstorm
    stormT -= dt; if (stormT < 0 && storm <= 0) { storm = U.rand(12, 18); if (quipCool < 0) { E.say(W / 2, 80, U.pick(['sandstorm! hold your tea!', 'sand in places sand should not be']), 3); quipCool = 8; } }
    if (storm > 0) { storm -= dt; if (storm <= 0) stormT = U.rand(110, 180); for (const s of streaks) { s.x += s.v * dt; s.y += s.v * 0.2 * dt; if (s.x > W + 120) { s.x = -120; s.y = Math.random() * H; } } }
    updWorm(dt);
    // mirage
    mirT -= dt; if (!mirage && mirT < 0) { for (let i = 0; i < 20; i++) { const x = U.rand(100, W - 100), y = U.rand(100, H - 100); if (!U.onIcon(E.icons, x, y, 140) && !oases.some((o) => U.inOval(o, x, y, 1.6)) && !inPool(x, y, 160)) { mirage = { x, y, a: 0, fade: false }; break; } } mirT = U.rand(40, 80); }
    if (mirage) { if (m.power > 0.3 && U.dist(m.x, m.y, mirage.x, mirage.y) < 180 && !mirage.fade) { mirage.fade = true; if (quipCool < 0) { E.say(mirage.x, mirage.y - 30, U.pick(['it was a mirage all along', 'the lake was emotionally unavailable']), 2.4); quipCool = 6; } } mirage.a = mirage.fade ? mirage.a - dt * 1.2 : Math.min(1, mirage.a + dt * 0.25); if (mirage.fade && mirage.a <= 0) mirage = null; else if (!mirage.fade && mirT < -30) mirage.fade = true; }
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse, sway = storm > 0 ? 0.12 : 0.035;
    g.drawImage(bg, 0, 0, W, H);
    // mirage shimmer
    if (mirage) { g.save(); g.globalAlpha = mirage.a * 0.45; for (let i = 0; i < 7; i++) { const y = mirage.y - 18 + i * 6, off = Math.sin(t * 3 + i) * 8; g.fillStyle = i % 2 ? 'rgba(120,220,235,.9)' : 'rgba(180,240,245,.8)'; U.ellipse(g, mirage.x + off, y, 70 - Math.abs(i - 3) * 12, 3); g.fill(); } g.globalAlpha = mirage.a * 0.3; g.drawImage(PALMS[0], mirage.x + 40 - 75 + Math.sin(t * 2) * 4, mirage.y - 60 - 75, 150, 150); g.restore(); }
    // footprints
    g.fillStyle = 'rgba(120,70,30,.3)'; for (const p of trail) { g.globalAlpha = 1 - p.t / 30; U.circle(g, p.x, p.y, 2.2); g.fill(); } g.globalAlpha = 1;
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    drawWormGround(g, t);
    // pool glints
    g.fillStyle = 'rgba(255,255,255,.7)'; for (const p of pools) for (let i = 0; i < 4; i++) { const a = t * 0.3 + i * 1.7, b = 0.5 + 0.5 * Math.sin(t * 3 + i * 2); if (b < 0.6) continue; const q = poolK(p, a); U.ellipse(g, p.x + Math.cos(a) * p.rx * 0.5 * q, p.y + Math.sin(a) * p.ry * 0.45 * q, 4 * b, 1.2); g.fill(); }
    // resting camels + fires + smoke
    for (const c of camelsRest) { g.save(); g.translate(c.x, c.y); g.rotate(c.a + Math.sin(t * 0.4 + c.ph) * 0.05); camelBody(g, 0, false, true); g.restore(); }
    for (const f of fires) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, f.x, f.y, 22, 'rgba(255,140,40,A)', 0.5 + Math.sin(t * 12 + f.x) * 0.15); g.restore(); g.fillStyle = '#ffcf3a'; U.circle(g, f.x, f.y, 3 + Math.sin(t * 15) * 0.8); g.fill(); }
    for (const s of smoke) { g.fillStyle = `rgba(110,100,95,${0.3 * (1 - s.t / 3)})`; U.circle(g, s.x, s.y, s.s + s.t * 5); g.fill(); }
    // caravan
    for (let i = caravan.length - 1; i >= 0; i--) { const c = caravan[i]; g.save(); g.translate(c.x, c.y); g.rotate(c.a); camelBody(g, c.ph, c.rider, false); g.restore(); if (i > 0) { const p = caravan[i - 1]; g.strokeStyle = 'rgba(70,40,20,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(c.x + Math.cos(c.a) * 38, c.y + Math.sin(c.a) * 38); g.lineTo(p.x - Math.cos(p.a) * 20, p.y - Math.sin(p.a) * 20); g.stroke(); } }
    // lizard
    { const L = lizard, wig = L.run ? Math.sin(t * 30) * 0.4 : 0; g.save(); g.translate(L.x, L.y); g.rotate(L.a); g.fillStyle = 'rgba(90,50,10,.3)'; U.ellipse(g, 3, 4, 12, 4); g.fill(); g.strokeStyle = '#6a8a3a'; g.lineWidth = 2.2; g.lineCap = 'round'; for (const [x, s] of [[4, 1], [-4, -1]]) { g.beginPath(); g.moveTo(x, -2); g.lineTo(x + 3 * s * wig + 2, -7); g.moveTo(x, 2); g.lineTo(x - 3 * s * wig + 2, 7); g.stroke(); } g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-14, 6 * wig, -22, 2 * wig); g.lineWidth = 2; g.stroke(); g.fillStyle = '#7aa046'; U.ellipse(g, 0, 0, 9, 3.6); g.fill(); U.ellipse(g, 9, 0, 4, 3); g.fill(); g.fillStyle = '#111'; U.circle(g, 10, -1.8, 0.9); g.fill(); U.circle(g, 10, 1.8, 0.9); g.fill(); g.restore(); }
    // palms (sway)
    for (const p of palms) { const k = U.clamp(p.o.grow, 0, 1); if (k < 0.1) continue; g.save(); g.translate(p.x + 6, p.y - 10); g.rotate(p.rot + Math.sin(t * 0.9 + p.ph) * sway); const s = p.sc * k; g.scale(s, s); g.drawImage(p.s, -75, -75); g.restore(); }
    // tumbleweeds
    for (const w of weeds) { g.fillStyle = 'rgba(90,50,10,.25)'; U.ellipse(g, w.x + 4 + w.h * 0.3, w.y + 6 + w.h * 0.4, w.r, w.r * 0.7); g.fill(); g.save(); g.translate(w.x, w.y - w.h * 0.6); g.rotate(w.rot); g.strokeStyle = '#9a7a44'; g.lineWidth = 1.2; for (let i = 0; i < 9; i++) { const a = i * 0.7; g.beginPath(); g.ellipse(0, 0, w.r, w.r * 0.45, a, 0, TAU); g.stroke(); } g.strokeStyle = '#6e5228'; U.circle(g, 0, 0, w.r * 0.9); g.stroke(); g.restore(); }
    drawWorm(g, t);
    // dust (devils + worm spray)
    for (const p of dust) { const x = (p.d ? p.d.x : p.x) + Math.cos(p.a) * p.r, y = (p.d ? p.d.y : p.y) + Math.sin(p.a) * p.r * 0.7 - p.t * 30; g.fillStyle = `rgba(200,150,90,${0.45 * (1 - p.t / p.life)})`; U.circle(g, x, y, 2.5 + p.t * 3); g.fill(); }
    // vultures (shadow on the sand + bird high above)
    for (const v of vultures) { const x = v.cx + Math.cos(v.a) * v.R, y = v.cy + Math.sin(v.a) * v.R, a = v.a + Math.PI / 2 * Math.sign(v.sp), fl = Math.sin(t * 3 + v.R) * 0.15;
      for (const [ox, oy, col, sc] of [[34, 44, 'rgba(90,50,10,.22)', 1], [0, 0, '#2a2220', 0.9]]) { g.save(); g.translate(x + ox, y + oy); g.rotate(a); g.scale(sc, sc); g.fillStyle = col; g.beginPath(); g.moveTo(10, 0); g.lineTo(2, -3); g.quadraticCurveTo(-4, -16, -6, -30 - fl * 20); g.lineTo(-9, -24); g.lineTo(-8, -3); g.lineTo(-14, -2); g.lineTo(-16, 0); g.lineTo(-14, 2); g.lineTo(-8, 3); g.lineTo(-9, 24); g.lineTo(-6, 30 + fl * 20); g.quadraticCurveTo(-4, 16, 2, 3); g.closePath(); g.fill(); if (sc < 1) { g.fillStyle = '#d8c6b4'; U.circle(g, 6, 0, 2.4); g.fill(); } g.restore(); } }
    // cloud cursor: shade on the sand + the cloud itself
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power; const sx = m.x + SH[0] * 6, sy = m.y + SH[1] * 6; g.fillStyle = 'rgba(90,60,30,.22)'; for (const [dx, dy, r] of [[0, 0, 34], [-28, 8, 24], [28, 6, 26], [8, -16, 22]]) { U.circle(g, sx + dx, sy + dy, r); g.fill(); }
      for (const [dx, dy, r, c] of [[0, 4, 34, '#d9e2ec'], [-28, 10, 24, '#d9e2ec'], [28, 8, 26, '#d9e2ec'], [0, 0, 32, '#fff'], [-26, 6, 22, '#fff'], [26, 4, 24, '#fff'], [8, -16, 22, '#fff']]) { g.fillStyle = c; U.circle(g, m.x + dx + Math.sin(t + dx) * 1.5, m.y + dy, r); g.fill(); } g.restore(); }
    // sandstorm overlay
    if (storm > 0) { const a = Math.min(1, storm / 2, (18 - storm) / 2 + 0.2); g.fillStyle = `rgba(210,150,80,${0.3 * a})`; g.fillRect(0, 0, W, H); g.strokeStyle = `rgba(240,200,140,${0.5 * a})`; g.lineWidth = 1.5; g.beginPath(); for (const s of streaks) { g.moveTo(s.x, s.y); g.lineTo(s.x - s.l, s.y - s.l * 0.2); } g.stroke(); }
  }
  function click(x, y) { devils.push({ x, y, a: Math.random() * TAU, t: 0, life: 7 }); E.say(x, y, U.pick(['sand in everything. EVERYTHING.', 'a tiny tornado with big dreams', 'the desert sneezed']), 1.8); }
  return { dbg: () => ({ pools, oases, caravan, weeds, lizard, devils, camelsRest, palms, worm, inPool, poolHit, summon(k) { if (k === 'worm') wormT = 0; if (k === 'storm') stormT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

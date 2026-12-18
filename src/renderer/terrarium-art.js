'use strict';
// TERRARIUM art - "Orchid Rainforest". Hooks in modes/terrarium.js call:
// wall(api,g,r) jungle(api,g,r) branch(api,g,b) holder(api,g,d) plant(api,g,p) into the cached terrain, then per frame
// under(api,g,t) (the waterfall, behind the terrain) and frame(api,g,t) (splash + chameleon, gecko, morphos).
// Exotic leaf species grow in clumps, orchids/bromeliads/air plants on the wall, cork-bark planter ledges, cork trunks,
// and one small mossy rock outcrop with a waterfall - the rest of the back glass stays open for the house cat.
window.TerrArt = (() => {
  const TAU = Math.PI * 2;
  let S = null, fall = null, water = null, rock = null, flyers = null, flyKey = '', lastT = 0; const GR = {};
  const grad = (g, k, x0, y0, x1, y1, stops) => GR[k] || (GR[k] = (() => { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => q.addColorStop(o, c)); return q; })()); // made once, reused every frame
  const can = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  // closed smooth outline through points (quadratic through midpoints)
  const smooth = (g, P) => { g.beginPath(); const n = P.length, m = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2]; let s = m(n - 1); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(i); g.quadraticCurveTo(P[i][0], P[i][1], e[0], e[1]); } g.closePath(); };
  const mirror = (R) => { const L = R.slice(1, -1).reverse().map(([x, y]) => [-x, y]); return R.concat(L); }; // R runs apex -> base on the right side

  // ------------------------------------------------------------ leaf species (sprite 240x240, base at (120,186), pointing up, length ~170)
  const LEN = 170;
  const SPEC = {
    alocasia(g) { // arrowhead, near-black green, bold silver-white veins and a pale rim
      const P = mirror([[0, -1], [0.16, -0.84], [0.32, -0.62], [0.44, -0.4], [0.5, -0.18], [0.47, 0.02], [0.4, 0.18], [0.3, 0.2], [0.16, 0.09], [0.0, 0.02]]).map(([x, y]) => [x * LEN * 0.95, y * LEN]);
      // scalloped margin: pull every other point in a little
      const Q = P.map(([x, y], i) => (i % 2 ? [x * 0.96, y] : [x, y]));
      const gr = g.createLinearGradient(-60, -LEN, 60, 20); gr.addColorStop(0, '#2a5238'); gr.addColorStop(0.5, '#17351f'); gr.addColorStop(1, '#0e2416'); smooth(g, Q); g.fillStyle = gr; g.fill();
      g.save(); smooth(g, Q); g.clip(); g.fillStyle = 'rgba(190,240,200,.12)'; g.beginPath(); g.ellipse(-28, -LEN * 0.55, 26, 60, -0.35, 0, TAU); g.fill(); g.restore();
      g.lineCap = 'round'; const vein = (w, a) => { g.strokeStyle = `rgba(214,240,214,${a})`; g.lineWidth = w; };
      vein(7, 0.12); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -LEN * 0.97); g.stroke(); vein(3.2, 0.92); g.stroke();
      for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) { const y = -LEN * (0.12 + i * 0.16), ex = sd * LEN * (0.46 - i * 0.075), ey = y - LEN * (0.2 - i * 0.015); vein(5, 0.1); g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(ex * 0.5, y - 4, ex, ey); g.stroke(); vein(1.9, 0.85); g.stroke(); }
      for (const sd of [-1, 1]) { vein(2, 0.8); g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(sd * 30, 10, sd * LEN * 0.36, LEN * 0.17); g.stroke(); }
      g.strokeStyle = 'rgba(200,235,205,.55)'; g.lineWidth = 1.4; smooth(g, Q); g.stroke();
    },
    crystal(g) { // anthurium crystallinum: velvet heart, silver primary veins that loop to the tip
      const P = mirror([[0, -1], [0.22, -0.9], [0.42, -0.68], [0.52, -0.4], [0.5, -0.12], [0.4, 0.08], [0.2, 0.12], [0.06, 0.04], [0, -0.02]]).map(([x, y]) => [x * LEN * 0.95, y * LEN]);
      const gr = g.createRadialGradient(-20, -LEN * 0.55, 10, 0, -LEN * 0.4, LEN * 0.7); gr.addColorStop(0, '#3a7a4a'); gr.addColorStop(1, '#173a24'); smooth(g, P); g.fillStyle = gr; g.fill();
      const v = (w, a) => { g.strokeStyle = `rgba(232,246,232,${a})`; g.lineWidth = w; };
      g.lineCap = 'round';
      for (const [w, a] of [[7, 0.12], [2.4, 0.9]]) { v(w, a); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -LEN * 0.97); g.stroke();
        for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -4); g.bezierCurveTo(sd * LEN * 0.5, -LEN * 0.1, sd * LEN * 0.42, -LEN * 0.7, 0, -LEN * 0.96); g.stroke(); g.beginPath(); g.moveTo(0, -2); g.bezierCurveTo(sd * LEN * 0.35, 6, sd * LEN * 0.5, -LEN * 0.3, sd * LEN * 0.3, -LEN * 0.7); g.stroke(); } }
      v(1.2, 0.5); for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { const y = -LEN * (0.15 + i * 0.12); g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(sd * 20, y - 6, sd * LEN * (0.3 - i * 0.03), y - 14); g.stroke(); }
    },
    begonia(g) { // angel-wing begonia: lopsided wing, olive with silver polka dots, red rim
      const P = [[0, -LEN], [LEN * 0.14, -LEN * 0.78], [LEN * 0.24, -LEN * 0.5], [LEN * 0.22, -LEN * 0.22], [LEN * 0.1, -LEN * 0.02], [0, 0], [-LEN * 0.18, LEN * 0.08], [-LEN * 0.34, -LEN * 0.06], [-LEN * 0.3, -LEN * 0.38], [-LEN * 0.18, -LEN * 0.7]];
      const gr = g.createLinearGradient(-50, 0, 40, -LEN); gr.addColorStop(0, '#2c4a2e'); gr.addColorStop(1, '#4f6e3e'); smooth(g, P); g.fillStyle = gr; g.fill();
      g.save(); smooth(g, P); g.clip(); let s = 7; const rr = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 46; i++) { const x = (rr() - 0.55) * LEN * 0.6, y = -rr() * LEN, R = 2 + rr() * 4; g.fillStyle = 'rgba(236,244,240,.9)'; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(x - R * 0.3, y - R * 0.3, R * 0.35, 0, TAU); g.fill(); }
      g.strokeStyle = 'rgba(30,50,30,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-8, -LEN * 0.5, 0, -LEN); g.stroke(); g.restore();
      g.strokeStyle = '#b8404a'; g.lineWidth = 2.6; smooth(g, P); g.stroke();
    },
    orbifolia(g) { // calathea orbifolia: round, fresh green with pale silver bands
      const P = mirror([[0, -1], [0.28, -0.94], [0.44, -0.74], [0.48, -0.48], [0.42, -0.22], [0.26, -0.04], [0.08, 0.02], [0, 0]]).map(([x, y]) => [x * LEN * 0.95, y * LEN * 0.92]);
      smooth(g, P); const gr = g.createLinearGradient(-60, -LEN, 60, 0); gr.addColorStop(0, '#8cc07a'); gr.addColorStop(1, '#4f8a4a'); g.fillStyle = gr; g.fill();
      g.save(); smooth(g, P); g.clip(); g.strokeStyle = 'rgba(220,240,200,.75)'; g.lineWidth = 4.5; g.lineCap = 'round';
      for (let i = 0; i < 10; i++) for (const sd of [-1, 1]) { const y = -LEN * (0.06 + i * 0.088); g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(sd * 30, y - 10, sd * LEN * 0.5, y - 30); g.stroke(); }
      g.restore(); g.strokeStyle = 'rgba(60,100,50,.6)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -LEN * 0.9); g.stroke();
      g.strokeStyle = 'rgba(40,80,40,.35)'; g.lineWidth = 1.2; smooth(g, P); g.stroke();
    },
    croton(g) { // croton: lance leaf, yellow veins, ember-red base
      const P = mirror([[0, -1], [0.08, -0.86], [0.15, -0.6], [0.17, -0.3], [0.12, -0.08], [0.04, 0], [0, 0.02]]).map(([x, y]) => [x * LEN, y * LEN]);
      smooth(g, P); const gr = g.createLinearGradient(0, 0, 0, -LEN); gr.addColorStop(0, '#c83a22'); gr.addColorStop(0.3, '#d86a2a'); gr.addColorStop(0.55, '#3a7a32'); gr.addColorStop(1, '#2a6a2c'); g.fillStyle = gr; g.fill();
      g.save(); smooth(g, P); g.clip(); g.strokeStyle = '#f4c838'; g.lineCap = 'round'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -LEN); g.stroke(); g.lineWidth = 1.8;
      for (let i = 0; i < 9; i++) for (const sd of [-1, 1]) { const y = -LEN * (0.08 + i * 0.1); g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(sd * 10, y - 6, sd * 30, y - 16); g.stroke(); }
      g.fillStyle = 'rgba(255,230,120,.55)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc((Math.sin(i * 2.3) * 0.5) * 40, -LEN * (0.35 + (i % 7) * 0.08), 2 + (i % 3), 0, TAU); g.fill(); } g.restore();
    },
    princess(g) { // pink-princess philodendron: deep burgundy-green heart with pink splashes
      const P = mirror([[0, -1], [0.18, -0.86], [0.32, -0.6], [0.36, -0.32], [0.3, -0.06], [0.16, 0.08], [0.05, 0.04], [0, -0.01]]).map(([x, y]) => [x * LEN * 0.95, y * LEN]);
      smooth(g, P); const gr = g.createLinearGradient(-40, -LEN, 40, 0); gr.addColorStop(0, '#3f3a34'); gr.addColorStop(1, '#22201e'); g.fillStyle = gr; g.fill();
      g.save(); smooth(g, P); g.clip(); g.fillStyle = '#f08ab4';
      g.globalAlpha = 0.6; for (const [y0, sd, w] of [[0.7, 1, 0.22], [0.42, -1, 0.16]]) { g.beginPath(); g.moveTo(0, -LEN * y0); g.quadraticCurveTo(sd * 40, -LEN * (y0 + 0.08), sd * 80, -LEN * (y0 + 0.05)); g.lineTo(sd * 80, -LEN * (y0 - w * 0.3)); g.quadraticCurveTo(sd * 30, -LEN * (y0 - w * 0.25), 0, -LEN * (y0 - w * 0.18)); g.closePath(); g.fill(); }
      g.globalAlpha = 1; g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.ellipse(-18, -LEN * 0.55, 14, 46, -0.3, 0, TAU); g.fill(); g.restore();
      g.strokeStyle = 'rgba(240,200,210,.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -LEN * 0.96); g.stroke();
    },
  };
  const KINDS = Object.keys(SPEC);
  function sprites() {
    if (S && S.alocasiafront.width) return S; S = {};
    for (const k of KINDS) for (const [sh, a] of [['front', 0], ['mid', 0.36], ['back', 0.6]]) S[k + sh] = can(240, 240, (g) => { g.translate(120, 186); SPEC[k](g); if (a) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgba(12,30,22,${a})`; g.fillRect(-120, -186, 240, 240); } });
    return S;
  }
  const put = (g, k, sh, x, y, a, sc) => { const s = sprites()[k + sh]; g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc); g.drawImage(s, -120, -186); g.restore(); };
  const inFall = (x0, x1) => rock && x1 > rock.x0 - 12 && x0 < rock.x1 + 12;

  // ------------------------------------------------------------ flowers & epiphytes
  function orchid(g, x, y, col, lip, sc = 1) { // a phalaenopsis blossom facing us
    g.save(); g.translate(x, y); g.scale(sc, sc);
    g.fillStyle = col[1]; for (const a of [-Math.PI / 2, Math.PI / 2 + 0.6, Math.PI / 2 - 0.6]) { g.save(); g.rotate(a + Math.PI / 2); g.beginPath(); g.ellipse(0, -7, 3.2, 7.5, 0, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = col[0]; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 7, -1, 7.5, 6.5, sd * 0.3, 0, TAU); g.fill(); }
    g.strokeStyle = col[2]; g.lineWidth = 0.6; for (const sd of [-1, 1]) for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(sd * 2, 0); g.lineTo(sd * (6 + k * 2), -5 + k * 3); g.stroke(); }
    g.fillStyle = lip; g.beginPath(); g.moveTo(-3.5, 1); g.quadraticCurveTo(0, 10, 3.5, 1); g.quadraticCurveTo(0, 3, -3.5, 1); g.fill(); g.beginPath(); g.ellipse(0, 6, 3, 2.6, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.ellipse(0, 0.5, 1.6, 1.2, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.35)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 8, -3, 3, 2, sd * 0.3, 0, TAU); g.fill(); }
    g.restore();
  }
  const OCOL = [[['#fbf6fb', '#f2e8f2', 'rgba(200,120,180,.5)'], '#c02a7a'], [['#f7a8d8', '#f090c8', 'rgba(150,30,110,.6)'], '#8a1a5a'], [['#fff1b0', '#f6e08a', 'rgba(200,120,40,.6)'], '#d8502a'], [['#b98ae6', '#a878da', 'rgba(70,30,120,.6)'], '#4a1a7a']];
  function orchidSpray(g, x, y, dir, n, ci, sc = 1) { // leaves at the base + arching flower stem
    g.fillStyle = '#2f6a3a'; for (const sd of [-1, 1]) { g.save(); g.translate(x, y); g.rotate(sd * 1.25); g.beginPath(); g.ellipse(0, -16 * sc, 6 * sc, 17 * sc, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(-2 * sc, -18 * sc, 2 * sc, 10 * sc, 0, 0, TAU); g.fill(); g.fillStyle = '#2f6a3a'; g.restore(); }
    const P = [], L = 26 * n * sc; for (let i = 0; i <= 20; i++) { const u = i / 20; P.push([x + dir * L * u, y - 10 * sc - Math.sin(u * Math.PI * 0.85) * L * 0.55 + u * u * L * 0.2]); }
    g.strokeStyle = '#5a6a3a'; g.lineWidth = 1.6 * sc; g.beginPath(); P.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
    for (let k = 0; k < n; k++) { const [px, py] = P[Math.round(6 + k * (13 / Math.max(1, n - 1)))]; if (k === n - 1) { g.fillStyle = '#d8e8b0'; g.beginPath(); g.ellipse(px, py + 3, 2.4, 3.2, 0, 0, TAU); g.fill(); continue; } orchid(g, px, py + 8 * sc, OCOL[ci][0], OCOL[ci][1], sc * (0.92 - k * 0.04)); }
  }
  function bromeliad(g, x, y, sc, a = 0, bract = '#e2304a') { // guzmania: glossy strap rosette + star bract
    g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc);
    for (let i = 0; i < 11; i++) { const an = -1.45 + i * 0.29, L = 34 + (1 - Math.abs(an) / 1.5) * 12; g.save(); g.rotate(an); const gr = g.createLinearGradient(0, 0, 0, -L); gr.addColorStop(0, '#1f5a30'); gr.addColorStop(1, i % 2 ? '#4aa050' : '#3a8a44'); g.fillStyle = gr; g.beginPath(); g.moveTo(-4.5, 0); g.quadraticCurveTo(-5, -L * 0.6, Math.sign(an || 1) * 6, -L); g.quadraticCurveTo(4, -L * 0.6, 4.5, 0); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(-0.6, -L * 0.8, 1.2, L * 0.7); g.restore(); }
    for (let i = 0; i < 9; i++) { const an = -1 + i * 0.25; g.save(); g.rotate(an); g.fillStyle = i % 2 ? bract : '#f0505e'; g.beginPath(); g.moveTo(-3.5, -6); g.quadraticCurveTo(0, -30, 0, -32); g.quadraticCurveTo(0, -30, 3.5, -6); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = '#ffd23f'; for (let k = 0; k < 4; k++) { g.beginPath(); g.arc((k - 1.5) * 2.4, -12 - (k % 2) * 3, 1.8, 0, TAU); g.fill(); }
    g.restore();
  }
  function tillandsia(g, x, y, sc) { // silvery air plant with a pink blush and violet bloom
    g.save(); g.translate(x, y); g.scale(sc, sc); g.lineCap = 'round';
    for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i - 6) * 0.26, L = 14 + (i % 3) * 5; g.strokeStyle = i % 2 ? '#a8c4b8' : '#c8dcd0'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(a) * L * 0.4, Math.sin(a) * L * 0.6, Math.cos(a) * L, Math.sin(a) * L + 3); g.stroke(); }
    g.fillStyle = '#e8508a'; g.beginPath(); g.ellipse(0, -12, 3.4, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#7a3ad0'; g.beginPath(); g.ellipse(1, -21, 1.6, 3.4, 0.2, 0, TAU); g.fill();
    g.restore();
  }
  function hoya(g, ex, ey) { for (let k = 0; k < 9; k++) { const a = k * 0.7, rr = k < 1 ? 0 : 6 + (k % 2) * 2; const fx = ex + Math.cos(a) * rr, fy = ey + 6 + Math.sin(a) * rr * 0.7; g.fillStyle = '#f6c8d8'; for (let q = 0; q < 5; q++) { g.beginPath(); g.ellipse(fx + Math.cos(q * 1.257) * 2.2, fy + Math.sin(q * 1.257) * 2.2, 1.8, 1.2, q * 1.257, 0, TAU); g.fill(); } g.fillStyle = '#b02050'; g.beginPath(); g.arc(fx, fy, 1, 0, TAU); g.fill(); } }
  function trail(g, x, L, R) { // trailing hoya / string-of-hearts: thin, few chunky waxy leaves + a pink star cluster
    const pts = []; for (let y = 0; y <= L; y += 6) pts.push([x + Math.sin(y * 0.04 + x) * 6, y]);
    g.strokeStyle = '#5a6a3a'; g.lineWidth = 1.4; g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
    for (let i = 3; i < pts.length; i += 3) { const [px, py] = pts[i], sd = (i / 3) % 2 ? 1 : -1; g.save(); g.translate(px, py); g.rotate(sd * 1.0); const gr = g.createLinearGradient(-6, 0, 6, 0); gr.addColorStop(0, '#2f6a3a'); gr.addColorStop(1, '#5aa05a'); g.fillStyle = gr; g.beginPath(); g.ellipse(0, 7, 5, 9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(-1.5, 5, 1.4, 4, 0, 0, TAU); g.fill(); g.restore(); }
    const [ex, ey] = pts[pts.length - 1]; for (let k = 0; k < 9; k++) { const a = k * 0.7, rr = k < 1 ? 0 : 6 + (k % 2) * 2; const fx = ex + Math.cos(a) * rr, fy = ey + 6 + Math.sin(a) * rr * 0.7; g.fillStyle = '#f6c8d8'; for (let q = 0; q < 5; q++) { g.beginPath(); g.ellipse(fx + Math.cos(q * 1.257) * 2.2, fy + Math.sin(q * 1.257) * 2.2, 1.8, 1.2, q * 1.257, 0, TAU); g.fill(); } g.fillStyle = '#b02050'; g.beginPath(); g.arc(fx, fy, 1, 0, TAU); g.fill(); }
  }

  // ------------------------------------------------------------ boulders + cushion moss (shared by the waterfall hill, floor stones and the water bowl)
  function boulder(api, g, cx, cy, w, h, seed, tone, mossy = 1) {
    const { U } = api, R = U.rng(seed), T = ['#76786a', '#6a6c62', '#7a7466', '#62665e'][tone % 4];
    const shape = () => { g.save(); g.translate(cx, cy); g.scale(1, h / w); U.blob(g, 0, 0, w / 2, seed, 0.09, 24); g.restore(); };
    g.fillStyle = 'rgba(8,10,6,.38)'; g.save(); g.translate(5, 6); shape(); g.fill(); g.restore();
    const gr = g.createLinearGradient(cx - w * 0.25, cy - h / 2, cx + w * 0.2, cy + h / 2); gr.addColorStop(0, T); gr.addColorStop(0.55, '#45483f'); gr.addColorStop(1, '#22241e');
    shape(); g.fillStyle = gr; g.fill();
    g.save(); shape(); g.clip();
    g.fillStyle = 'rgba(255,248,225,.13)'; g.beginPath(); g.ellipse(cx - w * 0.16, cy - h * 0.28, w * 0.28, h * 0.12, -0.25, 0, TAU); g.fill();
    g.fillStyle = 'rgba(20,22,16,.25)'; for (let k = 0; k < w * h / 260; k++) { U.circle(g, cx + (R() - 0.5) * w, cy + (R() - 0.5) * h, 0.8 + R() * 1.4); g.fill(); }
    g.restore();
    if (mossy > 0) moss(api, g, cx, cy, w, h, R, mossy);
  }
  // cushion moss on top of an ellipse: 1-3 irregular patches of bumpy domes (never a flat cap), a few tufts dripping down the side
  function moss(api, g, cx, cy, w, h, R, amt = 1) {
    const { U } = api, rr = Math.max(3.5, Math.min(10, w * 0.055)), n = amt < 0.6 ? 1 : 1 + ((R() * 2.4) | 0), on = (a) => [cx + Math.cos(a) * w * 0.46, cy + Math.sin(a) * h * 0.44];
    for (let p = 0; p < n; p++) { const ac = -Math.PI / 2 + (R() - 0.5) * 1.5, span = (0.35 + R() * 0.55) * amt, domes = [];
      for (let a = ac - span; a <= ac + span; a += 0.12 + R() * 0.06) { const [px, py] = on(a), k = 1 - Math.abs(a - ac) / (span + 0.01); domes.push([px + (R() - 0.5) * 4, py + rr * 0.35, rr * (0.75 + k * 0.7 + R() * 0.3)]); }
      for (let q = 0; q < 2 + (R() * 3 | 0); q++) { const a = ac + (R() - 0.5) * span * 1.4, [px, py] = on(a); domes.push([px + (R() - 0.5) * 6, py + rr * (1.2 + R() * 1.6), rr * (0.45 + R() * 0.3)]); } // drips
      // solid cushion body: the band between the stone's top arc and a lower inner arc, so the patch is filled, not a string of beads
      { const dep = 0.62 + R() * 0.18; g.fillStyle = '#2c5e24'; g.beginPath(); for (let a = ac - span; a <= ac + span + 1e-3; a += 0.06) { const [px, py] = on(a); g.lineTo(px, py - rr * 0.2); } for (let a = ac + span; a >= ac - span - 1e-3; a -= 0.06) { const k = 1 - Math.abs(a - ac) / (span + 0.01); g.lineTo(cx + Math.cos(a) * w * 0.46 * dep, cy + Math.sin(a) * h * 0.44 * (dep - 0.25 * k) + rr); } g.closePath(); g.fill();
        for (let q = 0, nq = domes.length * 1.2; q < nq; q++) { const a = ac + (R() - 0.5) * span * 1.8, m = 0.6 + R() * 0.35; domes.push([cx + Math.cos(a) * w * 0.46 * m, cy + Math.sin(a) * h * 0.44 * m + rr * 0.6, rr * (0.6 + R() * 0.5)]); } }
      for (const [x, y, d] of domes) { g.fillStyle = '#2c5e24'; U.circle(g, x, y + d * 0.25, d); g.fill(); }
      for (const [x, y, d] of domes) { g.fillStyle = R() < 0.5 ? '#4a9436' : '#56a23e'; U.circle(g, x - d * 0.1, y - d * 0.05, d * 0.82); g.fill(); }
      for (const [x, y, d] of domes) { g.fillStyle = R() < 0.5 ? '#78c050' : '#88cc5c'; U.circle(g, x - d * 0.28, y - d * 0.3, d * 0.42); g.fill(); }
      g.fillStyle = 'rgba(225,255,180,.6)'; for (const [x, y, d] of domes) if (R() < 0.6) { U.circle(g, x - d * 0.35 + R() * 2, y - d * 0.5, 0.8 + R() * 0.7); g.fill(); } }
  }
  function fernTuft(api, g, x, y, L, sd, R) { // a little fern sprouting from a crevice
    const { U } = api; for (let q = 0; q < 5; q++) { const a = sd * (0.2 + q * 0.28) - (sd < 0 ? 0 : 0), LL = L * (0.7 + R() * 0.4); if (!api.strapFree(x, y, a, LL, sd * 0.9, 4)) continue; const P = api.strap(g, x, y, a, LL, 1.2, sd * 0.9, '#3f7a2c', null);
      for (let k = 1; k < P.length - 1; k += 1) { const [px, py, an] = P[k], pl = LL * 0.16 * Math.sin(k / P.length * Math.PI) + 1.5; for (const s2 of [-1, 1]) { g.fillStyle = (k + (s2 > 0 ? 1 : 0)) % 2 ? '#62b04a' : '#4f9a3c'; g.save(); g.translate(px, py); g.rotate(an + s2 * 1.15); g.beginPath(); g.ellipse(0, -pl / 2, 1.8, pl / 2, 0, 0, TAU); g.fill(); g.restore(); } } }
  }

  // ------------------------------------------------------------ the waterfall hill: a mound of big mossy boulders, a spring at the top
  // falling in two steps into a stone-rimmed pool. Water is drawn UNDER the terrain through channels cut in the rock.
  let pool = null, segs = [];
  function wall(api, g, r) {
    const { E, U, sy, iconBoxHit } = api, W = E.w, H = E.h; fall = null; water = null; rock = null; pool = null; segs = [];
    const RW0 = U.clamp(W * 0.18, 260, 440);
    const ok = (x, RW, RH, strict) => { const yb = sy(x), yt = yb - RH; if (yt < 40 || x - RW / 2 < 6 || x + RW / 2 > W - 6 || iconBoxHit(x - RW / 2 - 10, yt - 30, x + RW / 2 + 10, yb, 10)) return false; if (strict < 1) return true;
      if (api.inPatch(x - RW / 2, yt - 20, x + RW / 2, yb, 12) || (api.dish && Math.abs(api.dish.x - x) < RW / 2 + 80)) return false; if (api.branches.some((b) => b.c.some(([bx, by]) => Math.abs(bx - x) < RW / 2 + 16 && by > yt))) return false;
      if (api.plants.some((p) => Math.abs(p.x - x) < p.w * 0.55 + RW * 0.12)) return false; // the fall + pool must stay in view
      return strict < 2 || !api.plants.some((p) => Math.abs(p.x - x) < p.w * 0.4 + RW * 0.3); };
    const xs = []; for (const f of [0.8, 0.2, 0.68, 0.32, 0.9, 0.1, 0.55, 0.45]) for (let dx = -90; dx <= 90; dx += 18) xs.push(f * W + dx); for (let x = 140; x < W - 140; x += 16) xs.push(x);
    let fx = null, RW = 0, RH = 0;
    search: for (const strict of [2, 1, 0]) for (const [ks, kh] of [[1, 0.46], [0.86, 0.4], [0.72, 0.33], [0.6, 0.26]]) { const rw = RW0 * ks, rh = Math.min(H * kh, 480); if (rh < 150) continue; for (const x of xs) if (ok(x, rw, rh, strict)) { fx = x; RW = rw; RH = rh; break search; } }
    if (fx == null) return;
    const R = U.rng((fx * 13) | 0), yb = sy(fx) + 8; rock = { x0: fx - RW / 2, x1: fx + RW / 2, y0: yb - RH };
    // rows of boulders, widest at the foot; drawn back (top) to front (foot)
    const rows = [];
    for (let row = 0; row < 4; row++) { const v = row / 4, rowW = RW * (1 - v * 0.72), cnt = [4, 3, 2, 1][row], bh = RH * 0.36 * (1 - v * 0.2), list = [];
      for (let i = 0; i < cnt; i++) { const sz = 0.82 + R() * 0.4; list.push({ cx: fx - rowW / 2 + rowW * (i + 0.5) / cnt + (R() - 0.5) * rowW * 0.16 / cnt, cy: yb - bh * 0.4 - row * RH * 0.235 + (R() - 0.5) * bh * 0.25, w: rowW / cnt * 1.3 * sz, h: bh * sz * (0.85 + R() * 0.3), seed: (R() * 1e6) | 0, tone: (R() * 4) | 0 }); }
      rows.push(list); }
    for (let row = 3; row >= 0; row--) for (const s of rows[row]) boulder(api, g, s.cx, s.cy, s.w, s.h, s.seed, s.tone, row === 0 ? 0.8 : 1);
    // ferns + a bromeliad in the crevices
    for (const [s, sd] of [[rows[1][0], -1], [rows[1][2], 1], [rows[2][0], -1], [rows[0][3], 1], [rows[0][0], -1]]) fernTuft(api, g, s.cx + sd * s.w * 0.42, s.cy - s.h * 0.2, 26 + R() * 14, sd, R);
    { const s = rows[2][1]; bromeliad(g, s.cx + s.w * 0.25, s.cy - s.h * 0.42, 0.62, 0.2, '#f08a1a'); }
    // the spring + two falls: top stone -> ledge of row 1 -> the pool at the foot
    const top = rows[3][0], xA = top.cx - top.w * 0.08, yA = top.cy - top.h * 0.32, ys = sy(xA) + 1, wA = RW * 0.1;
    segs = [{ x: xA, w: wA, y0: yA, y1: ys, sp: 250 }]; // ONE continuous fall from the spring straight down into the pool
    for (const s of segs) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(s.x - s.w * 0.5, s.y0); g.lineTo(s.x + s.w * 0.5, s.y0); g.lineTo(s.x + s.w * 0.6, s.y1 + 4); g.lineTo(s.x - s.w * 0.6, s.y1 + 4); g.closePath(); g.fill(); g.restore(); }
    // lips the water spills over: flat mossy slabs
    for (const [x, y, w] of [[xA, yA, wA]]) { g.fillStyle = '#161a14'; g.beginPath(); g.ellipse(x, y + 1, w * 0.62, 4, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(225,245,255,.85)'; for (let q = -2; q <= 2; q++) { g.beginPath(); g.arc(x + q * w * 0.2, y + 2 + Math.abs(q) * 0.8, 2.6 - Math.abs(q) * 0.4, 0, TAU); g.fill(); } }
    pool = { x: xA, y: ys, w: Math.max(96, RW * 0.46) };
    water = can(64, 256, (wg, ww, wh) => { const rr = U.rng(3); for (let i = 0; i < 90; i++) { const px = rr() * ww, len = 20 + rr() * 80, py = rr() * wh; wg.strokeStyle = `rgba(${225 + rr() * 30 | 0},${242 + rr() * 13 | 0},255,${0.3 + rr() * 0.5})`; wg.lineWidth = 1 + rr() * 3.2; for (const o of [0, wh, -wh]) { wg.beginPath(); wg.moveTo(px, py + o); wg.lineTo(px, py + len + o); wg.stroke(); } } });
    fall = segs[0];
  }

  // ------------------------------------------------------------ back jungle: real plants (a stalk with leaves up its length), kept low;
  // the upper tank belongs to lianas and hanging vines - nothing grows out of bare glass
  function jungle(api, g, r) {
    const { E, U, sy, iconBoxHit, leafFits } = api, W = E.w, H = E.h;
    const CL = ['alocasia', 'crystal', 'orbifolia', 'begonia', 'croton', 'alocasia', 'crystal', 'orbifolia', 'princess'], clump = (x) => CL[(Math.floor((x + 137) / 230) * 5 + 3) % CL.length];
    for (const [shade, maxUp, step, nLeaf] of [['back', 0.5, 64, 7], ['mid', 0.32, 92, 5]]) {
      for (let x = 10 + r() * 30; x < W - 10; x += step * (0.7 + r() * 0.6)) { const by = sy(x) + 6, sp = r() < 0.82 ? clump(x) : KINDS[(r() * KINDS.length) | 0];
        let hs = U.lerp(H * 0.16, H * maxUp, 0.4 + r() * 0.6); for (let y = by; y > by - hs; y -= 10) if (iconBoxHit(x - 10, y - 10, x + 10, y, 8)) { hs = by - y - 14; break; }
        if (hs < 60) continue;
        const lean = (r() - 0.5) * 0.3, tx = x + Math.sin(lean) * hs, ty = by - hs, cx = x + Math.sin(lean) * hs * 0.2, cy = by - hs * 0.6, onS = (u) => [(1 - u) * (1 - u) * x + 2 * (1 - u) * u * cx + u * u * tx, (1 - u) * (1 - u) * by + 2 * (1 - u) * u * cy + u * u * ty];
        g.strokeStyle = shade === 'back' ? '#1f3a24' : '#2c5030'; g.lineWidth = shade === 'back' ? 4 : 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, by); g.quadraticCurveTo(cx, cy, tx, ty); g.stroke();
        for (let k = 0; k < nLeaf; k++) { const u = k === nLeaf - 1 ? 1 : 0.22 + 0.72 * k / (nLeaf - 1) + (r() - 0.5) * 0.06, [px, py] = onS(Math.min(1, u)), sd = k % 2 ? 1 : -1, top = k === nLeaf - 1;
          const a = top ? lean : sd * (0.55 + r() * 0.55) * (1 - u * 0.4), pl = top ? 0 : 10 + r() * 14, lx = px + sd * pl * 0.9, ly = py - pl * 0.5;
          let sc = (shade === 'back' ? 0.62 : 0.55) * (1.05 - u * 0.35) * (0.85 + r() * 0.3); if (sp === 'croton' || sp === 'begonia') sc *= 0.85; while (sc > 0.26 && !leafFits('x', lx, ly, a, sc, 10)) sc *= 0.8; if (sc <= 0.26) continue;
          if (pl) { g.lineWidth = shade === 'back' ? 2 : 2.6; g.beginPath(); g.moveTo(px, py); g.lineTo(lx, ly); g.stroke(); }
          if (r() < 0.1) api.putLeaf(g, 'monstera', shade, lx, ly, a, sc); else put(g, sp, shade, lx, ly, a, sc); } }
      if (shade === 'back') { const hz = g.createLinearGradient(0, H * 0.3, 0, H); hz.addColorStop(0, 'rgba(30,20,10,0)'); hz.addColorStop(1, 'rgba(30,20,10,.22)'); g.fillStyle = hz; g.fillRect(0, H * 0.3, W, H * 0.7); }
    }
    lianas(api, g, U.rng(99));
  }
  // woody lianas swinging from the lid in sagging loops, and leafy vines hanging straight down; all stop short of icons
  function lianas(api, g, R) {
    const { E, U, iconBoxHit } = api, W = E.w, H = E.h, free = (x, y, p = 10) => !iconBoxHit(x - 14, y - 14, x + 14, y + 22, p) && !api.inPatch(x - 10, y - 10, x + 10, y + 10, 8);
    const leaf = (x, y, a, sc, sh = 'mid') => { if (free(x + Math.sin(a) * 14, y - Math.cos(a) * 14, 4)) api.putLeaf(g, 'heart', sh, x, y, a, sc); };
    let made = 0; const want = Math.max(3, Math.round(W / 380)), used = [];
    for (let k = 0; k < 200 && made < want; k++) {
      const xa = 20 + R() * (W - 40), span = (R() < 0.5 ? -1 : 1) * (140 + R() * 360), xb = xa + span, sag = 80 + R() * Math.min(300, H * 0.32), ya = 4, yb = 4 + R() * 40;
      if (xb < 10 || xb > W - 10 || used.some((u) => Math.abs(u - (xa + xb) / 2) < 140)) continue;
      const P = []; for (let i = 0; i <= 30; i++) { const u = i / 30; P.push([U.lerp(xa, xb, u), U.lerp(ya, yb, u) + Math.sin(u * Math.PI) * sag + Math.sin(u * 9 + k) * 4]); }
      if (!P.every(([x, y]) => free(x, y))) continue; used.push((xa + xb) / 2); made++;
      g.lineCap = 'round'; g.lineJoin = 'round'; const line = (w, c, dy = 0) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy))); g.stroke(); };
      line(8, 'rgba(10,8,4,.25)', 5); line(6.5, '#4a3a24'); line(4, '#6e5a38'); line(1.4, 'rgba(210,190,140,.55)', -1.5);
      g.strokeStyle = 'rgba(40,28,14,.6)'; g.lineWidth = 1; for (let i = 1; i < P.length; i += 2) { const [x, y] = P[i]; g.beginPath(); g.moveTo(x - 2, y - 3); g.lineTo(x + 2, y + 3); g.stroke(); }
      for (let i = 2; i < P.length - 1; i += 2) { const [x, y] = P[i], sd = (i / 2) % 2 ? 1 : -1; leaf(x, y + 2, Math.PI + sd * (0.5 + R() * 0.5), 0.15 + R() * 0.07, R() < 0.5 ? 'mid' : 'front'); }
      for (let i = 6; i < P.length - 6; i += 7) { const [x, y] = P[i]; if (R() < 0.4) continue; let L = 20 + R() * 50; for (let yy = y; yy < y + L; yy += 8) if (!free(x, yy, 6)) { L = yy - y - 8; break; } if (L < 12) continue; g.strokeStyle = 'rgba(120,96,60,.8)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y + L * 0.5, x + (R() - 0.5) * 6, y + L); g.stroke(); }
      for (const i of [8, 22]) { const [x, y] = P[i]; if (R() < 0.5 && free(x, y + 10) ) orchidSpray(g, x, y + 4, R() < 0.5 ? -1 : 1, 4, (k + i) % OCOL.length, 0.85); }
    }
    // leafy vines hanging straight down from the lid (pothos), a few with a hoya flower cluster at the tip
    for (let k = 0, n = 0; k < 120 && n < Math.max(3, Math.round(W / 380)); k++) { const x = 20 + R() * (W - 40); let L = 120 + R() * H * 0.38;
      for (let y = 0; y < L; y += 10) if (!free(x, y)) { L = y - 18; break; } if (L < 90 || used.some((u) => Math.abs(u - x) < 70)) continue; used.push(x); n++;
      const pts = []; for (let y = 0; y <= L; y += 7) pts.push([x + Math.sin(y * 0.035 + x) * 7, y]);
      g.strokeStyle = '#3c6a2c'; g.lineWidth = 2.2; g.beginPath(); pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
      pts.forEach(([px, py], i) => { if (i < 2 || i % 2) return; const sd = (i / 2) % 2 ? 1 : -1; leaf(px, py, Math.PI + sd * (0.7 + R() * 0.4), 0.16 + R() * 0.06, R() < 0.35 ? 'front' : 'mid'); });
      if (R() < 0.5) hoya(g, pts[pts.length - 1][0], pts[pts.length - 1][1]); }
  }

  // ------------------------------------------------------------ foreground: the falls' pool, mossy boulder groups, ground cover, the stone water bowl
  function stones(api, g, r) {
    const { E, U, sy, iconBoxHit } = api, W = E.w, R = U.rng(4242), used = [];
    if (pool) { const { x, y, w } = pool, d = 24; used.push([x, w]);
      const bowl = (k, inset) => { g.beginPath(); g.moveTo(x - w / 2 - k, y); g.bezierCurveTo(x - w / 2 - k + 6, y + (d + k) * 0.9, x - w * 0.2, y + d + k, x, y + d + k - inset); g.bezierCurveTo(x + w * 0.2, y + d + k, x + w / 2 + k - 6, y + (d + k) * 0.9, x + w / 2 + k, y); g.closePath(); };
      bowl(7, 0); g.fillStyle = '#24170e'; g.fill(); // wet dark soil lining the pocket
      bowl(0, 0); const wg = g.createLinearGradient(0, y, 0, y + d); wg.addColorStop(0, '#5f9aa0'); wg.addColorStop(1, '#1d4246'); g.fillStyle = wg; g.fill();
      g.save(); bowl(0, 0); g.clip(); g.fillStyle = 'rgba(150,120,80,.35)'; for (let q = 0; q < 9; q++) { U.ellipse(g, x + (R() - 0.5) * w * 0.7, y + d - 3 - R() * 6, 3 + R() * 4, 2 + R() * 1.5, 0); g.fill(); } g.restore(); // pebbles on the bottom
      g.strokeStyle = 'rgba(225,245,250,.75)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - w / 2 + 2, y + 0.5); g.lineTo(x + w / 2 - 2, y + 0.5); g.stroke(); // the water line, flush with the ground
      g.fillStyle = 'rgba(255,255,255,.18)'; U.ellipse(g, x - w * 0.2, y + 6, w * 0.16, 1.4); g.fill();
      for (const [sd, rw, rh] of [[-1, 30, 20], [1, 34, 22]]) boulder(api, g, x + sd * (w / 2 + rw * 0.55), y - rh * 0.25, rw * 2, rh * 2, (R() * 1e6) | 0, (R() * 4) | 0, 0.7); }
    if (api.dish) { const { x, y, w } = api.dish; used.push([x, w]); // a shallow stone bowl sunk into the moss (the frogs' bath)
      boulder(api, g, x, y - 6, w + 26, 30, 777, 1, 0); moss(api, g, x + w * 0.3, y - 12, w * 0.5, 18, U.rng(9), 0.5); g.fillStyle = '#1e2a28'; U.ellipse(g, x, y - 12, w / 2 - 2, 8); g.fill(); const wg = g.createLinearGradient(0, y - 18, 0, y - 6); wg.addColorStop(0, '#6aa0a6'); wg.addColorStop(1, '#2e5a5e'); g.fillStyle = wg; U.ellipse(g, x, y - 11, w / 2 - 7, 6); g.fill(); g.fillStyle = 'rgba(240,250,255,.45)'; U.ellipse(g, x - w * 0.15, y - 13, w * 0.16, 1.4); g.fill();
    }
    // mossy boulder groups along the floor
    const want = Math.max(4, Math.round(W / 300));
    for (let k = 0, n = 0; k < 120 && n < want; k++) { const x = 50 + R() * (W - 100), y = sy(x) + 4, s = 0.8 + R() * 0.6, w0 = 60 * s;
      if (iconBoxHit(x - w0, y - 50 * s, x + w0, y, 8) || used.some(([ux, uw]) => Math.abs(ux - x) < uw / 2 + w0 + 40) || (api.openings || []).some((o) => Math.abs(o.x - x) < w0 + 20) || (rock && x + w0 > rock.x0 && x - w0 < rock.x1)) continue;
      used.push([x, w0 * 2]); n++;
      const grp = [[0, 1, 0.8], [-0.62, 0.62, 0.55], [0.6, 0.5, 0.45]].slice(0, 2 + (R() < 0.6 ? 1 : 0)).sort((a, b) => b[1] - a[1]);
      for (const [dx, sz] of grp.slice().reverse()) { const bw = 52 * s * sz, bh = 36 * s * sz; boulder(api, g, x + dx * w0, y - bh * 0.32, bw, bh, (R() * 1e6) | 0, (R() * 4) | 0, 1); }
      if (R() < 0.7) fernTuft(api, g, x + (R() < 0.5 ? -1 : 1) * w0 * 0.7, y - 4, 22 + R() * 12, R() < 0.5 ? -1 : 1, R);
      if (R() < 0.6) glowShrooms(api, g, x + w0 * 0.75, y, R);
      if (R() < 0.5) for (const [mx, mh, cr] of [[x - w0 * 0.9, 12, 5.5], [x - w0 * 0.9 + 7, 8, 4]]) { if (iconBoxHit(mx - 6, y - mh - 6, mx + 6, y, 4)) continue; g.fillStyle = '#f2e8d4'; g.fillRect(mx - 1.4, y - mh, 2.8, mh); g.fillStyle = '#e64935'; g.beginPath(); g.arc(mx, y - mh, cr, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; U.circle(g, mx - cr * 0.35, y - mh - cr * 0.45, 1.1); g.fill(); } }
  }
  function glowShrooms(api, g, x, y, R) { const { U, iconBoxHit } = api; for (let q = 0; q < 3; q++) { const mx = x + (q - 1) * 6, my = y - q, h = 5 + R() * 5, cr = 2.6 + R() * 1.8; if (iconBoxHit(mx - 5, my - h - 5, mx + 5, my, 4)) continue; g.fillStyle = '#e8f0d8'; g.fillRect(mx - 0.7, my - h, 1.4, h); g.fillStyle = '#bff8e0'; g.beginPath(); g.arc(mx, my - h, cr, Math.PI, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; U.circle(g, mx - cr * 0.3, my - h - cr * 0.4, 0.7); g.fill(); api.glows.push([mx, my - h - 1]); } }
  // low ground cover all along the substrate: moss cushions, fittonia, small ferns, pilea coins (only where it clears icons)
  function ground(api, g, r) {
    const { E, U, sy, iconBoxHit } = api, R = U.rng(808);
    for (let x = 6; x < E.w - 6; x += 16 + R() * 26) { const y = sy(x) + 3; if (iconBoxHit(x - 18, y - 34, x + 18, y, 4) || (api.dish && Math.abs(api.dish.x - x) < api.dish.w / 2 + 20) || (pool && Math.abs(pool.x - x) < pool.w / 2 + 10) || (api.openings || []).some((o) => Math.abs(o.x - x) < 22)) continue;
      const k = R();
      if (k < 0.34) moss(api, g, x, y + 2, 30 + R() * 26, 18 + R() * 8, R, 1);
      else if (k < 0.56) { // fittonia: oval leaves with a pink or white vein net
        const vc = R() < 0.5 ? 'rgba(255,150,180,.95)' : 'rgba(240,250,240,.95)'; for (let q = 0; q < 7; q++) { const a = -Math.PI / 2 + (q - 3) * 0.45, L = 11 + R() * 5; g.save(); g.translate(x + Math.cos(a) * 4, y - 3 + Math.sin(a) * 3); g.rotate(a + Math.PI / 2); g.fillStyle = q % 2 ? '#2f6a34' : '#3a7a3e'; g.beginPath(); g.ellipse(0, -L / 2, 5, L / 2, 0, 0, TAU); g.fill(); g.strokeStyle = vc; g.lineWidth = 0.7; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L); for (let v = 1; v < 4; v++) { g.moveTo(0, -L * v / 4); g.lineTo(-3.6, -L * v / 4 - 2); g.moveTo(0, -L * v / 4); g.lineTo(3.6, -L * v / 4 - 2); } g.stroke(); g.restore(); } }
      else if (k < 0.78) fernTuft(api, g, x, y, 20 + R() * 12, R() < 0.5 ? -1 : 1, R);
      else { // pilea: round coin leaves on thin stems
        for (let q = 0; q < 6; q++) { const a = -Math.PI / 2 + (q - 2.5) * 0.4, L = 12 + R() * 12, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L; g.strokeStyle = '#5a8a3a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(ex, ey); g.stroke(); g.fillStyle = q % 2 ? '#6ab84a' : '#7cc85a'; U.circle(g, ex, ey, 4.5 + R() * 1.5); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; U.circle(g, ex - 1.2, ey - 1.2, 1.4); g.fill(); } }
    }
  }

  // ------------------------------------------------------------ supports: chunky cork trunks (A) / weathered driftwood (B)
  function branch(api, g, b) {
    const { U, sy } = api, R = U.rng(b.seed), c = b.c, n = c.length, B = api.v === 'B';
    const th = (i) => U.lerp(44, 26, i / (n - 1)) + (i < 2 ? (2 - i) * 8 : 0);
    const side = (sg) => c.map(([x, y], i) => { const a = c[Math.max(0, i - 1)], q = c[Math.min(n - 1, i + 1)], dx = q[0] - a[0], dy = q[1] - a[1], L = Math.hypot(dx, dy) || 1; return [x - dy / L * th(i) / 2 * sg, y + dx / L * th(i) / 2 * sg]; });
    const A = side(1), Bs = side(-1); const shape = () => { g.beginPath(); A.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); for (let i = n - 1; i >= 0; i--) g.lineTo(Bs[i][0], Bs[i][1]); g.closePath(); };
    // flared roots
    g.lineCap = 'round'; for (let k = 0; k < 6; k++) { const sd = k % 2 ? 1 : -1, L = 26 + R() * 30, [fx, fy] = c[0]; g.strokeStyle = B ? '#7a6a58' : '#5a4636'; g.lineWidth = 12 - k * 1.5; g.beginPath(); g.moveTo(fx, fy - 6); g.quadraticCurveTo(fx + sd * L * 0.5, fy - 4, fx + sd * L, fy + 3); g.stroke(); }
    g.save(); g.translate(7, 8); g.fillStyle = 'rgba(10,6,2,.3)'; shape(); g.fill(); g.restore();
    const [x0, y0] = c[0], [x1, y1] = c[n - 1], gr = g.createLinearGradient(x0 - 30, 0, x0 + 30, 0);
    gr.addColorStop(0, B ? '#8a7a66' : '#4a3a2c'); gr.addColorStop(0.45, B ? '#b8a88e' : '#7a6248'); gr.addColorStop(1, B ? '#6a5a48' : '#3a2c20'); g.fillStyle = gr; shape(); g.fill();
    g.save(); shape(); g.clip();
    if (!B) { // cork: deep fissured plates
      for (let k = 0; k < n * 5; k++) { const i = (R() * (n - 1)) | 0, u = R(), px = U.lerp(A[i][0], Bs[i][0], u), py = U.lerp(A[i][1], Bs[i][1], u), an = Math.atan2(c[i + 1][1] - c[i][1], c[i + 1][0] - c[i][0]); g.fillStyle = R() < 0.5 ? 'rgba(30,20,12,.55)' : 'rgba(160,130,95,.35)'; g.save(); g.translate(px, py); g.rotate(an); g.beginPath(); g.ellipse(0, 0, 6 + R() * 9, 1.4 + R() * 1.8, 0, 0, TAU); g.fill(); g.restore(); }
    } else { // driftwood: long silver grain lines
      g.strokeStyle = 'rgba(60,48,36,.35)'; g.lineWidth = 1.2; for (let k = 0; k < 9; k++) { const u = R(); g.beginPath(); c.forEach((_, i) => { const px = U.lerp(A[i][0], Bs[i][0], u), py = U.lerp(A[i][1], Bs[i][1], u); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke(); }
      g.strokeStyle = 'rgba(240,230,210,.35)'; g.lineWidth = 3; g.beginPath(); c.forEach((_, i) => { const px = U.lerp(A[i][0], Bs[i][0], 0.25), py = U.lerp(A[i][1], Bs[i][1], 0.25); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
    }
    g.restore();
    // moss sleeve along the upper side + a bromeliad and an orchid growing on it
    const up = A.reduce((s, p) => s + p[1], 0) < Bs.reduce((s, p) => s + p[1], 0) ? A : Bs;
    for (const [lo, hi] of [[1, Math.floor(n * 0.4)], [Math.floor(n * 0.55), n - 2]]) for (const [sh, rk, dy] of [['#2f6326', 1, 1.5], ['#4f9a38', 0.75, 0], ['#7cc452', 0.38, -1.8]]) for (let i = lo; i <= hi; i++) { const [x, y] = up[i], rr = (3.6 + Math.sin(i * 2.3 + b.seed) * 1.4) * rk * 1.4; g.fillStyle = sh; U.circle(g, x + (rk < 0.5 ? -1 : 0), y + dy + 1, rr); g.fill(); }
    { const i = Math.floor(n * 0.62), [x, y] = up[i]; if (!api.iconBoxHit(x - 50, y - 30, x + 50, y + 50, 6) && y < sy(x) - 60) orchidSpray(g, x, y + 2, c[n - 1][0] > c[0][0] ? -1 : 1, 4, b.seed % OCOL.length, 0.85); }
    { const i = Math.floor(n * 0.3), [x, y] = up[i]; if (!api.iconBoxHit(x - 20, y - 26, x + 20, y + 4, 6) && y < sy(x) - 40) tillandsia(g, x, y, 0.9); }
    { const [fx, fy] = c[1]; glowShrooms(api, g, fx + 12, fy - 2, R); }
    if (!b.d) { g.fillStyle = B ? '#d8ccb4' : '#a88a66'; U.ellipse(g, x1, y1, th(n - 1) / 2, 6, Math.atan2(y1 - c[n - 2][1], x1 - c[n - 2][0]) + Math.PI / 2); g.fill(); }
  }

  // ------------------------------------------------------------ icon holders: cork planter ledge (A) / mossy slate outcrop (B)
  function holder(api, g, d) {
    const { U, iconBoxHit } = api, R = U.rng(((d.seed * 1e6) | 0) + 31), { x0d, x1d, lip } = d, W2 = x1d - x0d, B = api.v === 'B';
    const sag = (x) => Math.pow(Math.abs(U.clamp((x - x0d) / Math.max(1, W2), 0, 1) - 0.5) * 2, 2.4) * 8;
    const n = Math.max(10, Math.round(W2 / 14)), top = [], bot = [];
    for (let i = 0; i <= n; i++) { const u = i / n, x = U.lerp(x0d, x1d, u); top.push([x, lip + sag(x) + (R() - 0.5) * 1.5]); bot.push([x, lip + sag(x) + (B ? 20 + Math.sin(u * Math.PI) * 16 : 22 + Math.sin(u * Math.PI) * 10) + (R() - 0.5) * (B ? 8 : 4)]); }
    const body = () => { g.beginPath(); g.moveTo(x0d - 6, lip + 6); top.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(x1d + 6, lip + 6); for (let i = n; i >= 0; i--) g.lineTo(bot[i][0], bot[i][1]); g.closePath(); };
    g.save(); g.translate(5, 8); g.fillStyle = 'rgba(8,6,4,.32)'; body(); g.fill(); g.restore();
    if (!B) { // cork half-tube: warm brown with fissured plates and a dark hollow end
      const gr = g.createLinearGradient(0, lip - 4, 0, lip + 36); gr.addColorStop(0, '#8a6c4c'); gr.addColorStop(0.5, '#64492f'); gr.addColorStop(1, '#3a2818'); g.fillStyle = gr; body(); g.fill();
      g.save(); body(); g.clip(); for (let k = 0; k < W2 / 4; k++) { const x = x0d + R() * W2, y = lip + 4 + R() * 30; g.fillStyle = R() < 0.55 ? 'rgba(28,18,10,.55)' : 'rgba(190,160,120,.3)'; g.beginPath(); g.ellipse(x, y, 5 + R() * 12, 1.3 + R() * 2, (R() - 0.5) * 0.3, 0, TAU); g.fill(); } g.restore();
      for (const ex of [x0d - 4, x1d + 4]) { g.fillStyle = '#2a1a0e'; g.beginPath(); g.ellipse(ex, lip + 16, 6, 13, 0, 0, TAU); g.fill(); g.strokeStyle = '#a88a66'; g.lineWidth = 2; g.stroke(); }
    } else { // stacked slate plates
      for (let L = 0; L < 3; L++) { const off = L * 9, gr = g.createLinearGradient(0, lip + off - 4, 0, lip + off + 22); gr.addColorStop(0, ['#9aa098', '#7d847a', '#5e655c'][L]); gr.addColorStop(1, ['#5a6058', '#454b43', '#30352f'][L]); g.fillStyle = gr; g.beginPath(); const sx = x0d + L * 6 - 4 + R() * 6, ex = x1d - L * 6 + 4 - R() * 6; g.moveTo(sx, lip + off + 2); for (let i = 0; i <= n; i++) { const x = U.lerp(sx, ex, i / n); g.lineTo(x, lip + off + sag(x) + (R() - 0.5) * 2); } g.lineTo(ex - 4, lip + off + 14 + R() * 6); for (let i = n; i >= 0; i--) { const x = U.lerp(sx + 4, ex - 4, i / n); g.lineTo(x, lip + off + sag(x) + 12 + R() * 5); } g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,240,.18)'; g.fillRect(sx + 4, lip + off + sag((sx + ex) / 2) + 1, ex - sx - 8, 1.5); }
      g.fillStyle = 'rgba(200,210,160,.5)'; for (let k = 0; k < W2 / 30; k++) { U.circle(g, x0d + R() * W2, lip + 12 + R() * 20, 1.5 + R() * 2.5); g.fill(); } // lichen
    }
    // velvet moss cap along the top
    for (let x = x0d - 2; x <= x1d + 2; x += 3) { const y = lip + sag(x); g.fillStyle = ['#3f7a30', '#4f8a3a', '#62a646', '#74b852'][(R() * 4) | 0]; U.circle(g, x, y + 1 + R() * 2, 2.6 + R() * 3); g.fill(); }
    g.fillStyle = 'rgba(200,255,170,.25)'; for (let x = x0d; x <= x1d; x += 6) { U.circle(g, x + R() * 3, lip + sag(x) - 1, 1.4); g.fill(); }
    // moss beards hanging under the ledge (short, soft)
    for (let k = 0; k < W2 / 26; k++) { const i = 1 + ((R() * (n - 1)) | 0), [x, y] = bot[i], L = 10 + R() * 22; if (iconBoxHit(x - 6, y, x + 6, y + L, 4)) continue; g.strokeStyle = B ? 'rgba(120,150,90,.8)' : 'rgba(150,170,120,.75)'; g.lineWidth = 1.4; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(x + q * 2 - 3, y - 2); g.quadraticCurveTo(x + q * 2 - 3 + (R() - 0.5) * 6, y + L * 0.6, x + q * 2 - 3 + (R() - 0.5) * 4, y + L * (0.6 + R() * 0.4)); g.stroke(); } }
    // plants living on the ledge ends: a bromeliad, an orchid spray, ferns - only where they clear the icons
    const ends = [[x0d + 4, -1], [x1d - 4, 1]];
    ends.forEach(([ex, sd], k) => { const ey = lip + sag(ex);
      if (k === 0 && !iconBoxHit(ex - 26, ey - 40, ex + 26, ey, 4)) bromeliad(g, ex, ey + 2, 0.75, sd * 0.25, (d.seed * 10 | 0) % 2 ? '#e2304a' : '#f08a1a');
      else if (k === 1) { const fx = ex + sd * 4; if (!iconBoxHit(fx - 10, ey - 10, fx + 80, ey + 60, 4)) { // orchid arching outward and down
          g.fillStyle = '#2f6a3a'; for (const a of [0.9, 1.6]) { g.save(); g.translate(fx, ey); g.rotate(sd * a); g.beginPath(); g.ellipse(0, -14, 5, 15, 0, 0, TAU); g.fill(); g.restore(); }
          const P = []; for (let i = 0; i <= 16; i++) { const u = i / 16; P.push([fx + sd * u * 64, ey - 8 - Math.sin(u * 2.2) * 26 + u * u * 46]); } g.strokeStyle = '#5a6a3a'; g.lineWidth = 1.6; g.beginPath(); P.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py))); g.stroke();
          const ci = Math.abs((d.seed * 37) | 0) % OCOL.length; for (const i of [6, 9, 12, 15]) orchid(g, P[i][0], P[i][1] + 7, OCOL[ci][0], OCOL[ci][1], 0.85); }
        else if (!iconBoxHit(ex - 20, ey - 26, ex + 20, ey, 4)) tillandsia(g, ex, ey, 1); } });
  }

  // ------------------------------------------------------------ floor plants (keep each plant's stalk = the stick-insect walk line)
  function paddle(g, lx, ly, a, sc, notch) { g.save(); g.translate(lx, ly); g.rotate(a); const lw = 34 * sc * 2.2, lh = 120 * sc * 2.2; const gr = g.createLinearGradient(-lw, 0, lw, 0); gr.addColorStop(0, '#2a6a3a'); gr.addColorStop(0.5, '#4a9a52'); gr.addColorStop(1, '#2f7040'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-lw, -lh * 0.15, -lw * 0.9, -lh * 0.85, 0, -lh); g.bezierCurveTo(lw * 0.9, -lh * 0.85, lw, -lh * 0.15, 0, 0); g.fill();
    g.strokeStyle = 'rgba(210,240,190,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -lh * 0.97); g.stroke(); g.strokeStyle = 'rgba(20,50,30,.35)'; g.lineWidth = 1; for (let k = 1; k < 12; k++) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -lh * k / 12); g.lineTo(sd * lw * 0.8 * Math.sin(k / 12 * Math.PI), -lh * k / 12 - 10); g.stroke(); }
    if (notch) { g.globalCompositeOperation = 'destination-out'; for (const yy of [0.4, 0.62]) { g.beginPath(); g.moveTo(lw * 0.95, -lh * yy); g.lineTo(lw * 0.25, -lh * yy - 6); g.lineTo(lw * 0.95, -lh * yy - 3); g.fill(); } g.globalCompositeOperation = 'source-over'; } g.restore(); }
  function plant(api, g, p) {
    const { U, iconBoxHit, strap, strapFree, leafFits } = api, { x, y, h, kind } = p, R = U.rng(p.seed), tip = p.stem.pts[2];
    if (pool && Math.abs(p.x - pool.x) < pool.w / 2 + p.w * 0.35) { p.stem.kind = 'gone'; return; } // never block the view of the falls' pool (its stalk is no walk line then)
    const stalk = (col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; U.poly(g, p.stem.pts, false); g.stroke(); };
    if (kind === 'monstera') { // bird of paradise: paddle leaves on long stalks + an orange/blue crane flower
      const n = 6; for (let i = 0; i < n; i++) { const a = U.lerp(-0.75, 0.75, i / (n - 1)) + (R() - 0.5) * 0.15, L = h * (0.55 + R() * 0.35), lx = x + Math.sin(a) * L, ly = y - Math.cos(a) * L, sc = h / 330;
        if (!leafFits('x', lx, ly, a, sc * 1.1, 6)) continue; g.strokeStyle = '#3f6a32'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly); g.stroke();
        g.save(); g.translate(lx, ly); g.rotate(a); const lw = 34 * sc * 2.2, lh = 120 * sc * 2.2; const gr = g.createLinearGradient(-lw, 0, lw, 0); gr.addColorStop(0, '#2a6a3a'); gr.addColorStop(0.5, '#4a9a52'); gr.addColorStop(1, '#2f7040'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-lw, -lh * 0.15, -lw * 0.9, -lh * 0.85, 0, -lh); g.bezierCurveTo(lw * 0.9, -lh * 0.85, lw, -lh * 0.15, 0, 0); g.fill();
        g.strokeStyle = 'rgba(210,240,190,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -lh * 0.97); g.stroke(); g.strokeStyle = 'rgba(20,50,30,.35)'; g.lineWidth = 1; for (let k = 1; k < 12; k++) for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(0, -lh * k / 12); g.lineTo(sd * lw * 0.8 * Math.sin(k / 12 * Math.PI), -lh * k / 12 - 10); g.stroke(); }
        if (i % 2) { g.fillStyle = 'rgba(20,50,30,1)'; g.globalCompositeOperation = 'destination-out'; for (const yy of [0.4, 0.62]) { g.beginPath(); g.moveTo(lw * 0.95, -lh * yy); g.lineTo(lw * 0.25, -lh * yy - 6); g.lineTo(lw * 0.95, -lh * yy - 3); g.fill(); } g.globalCompositeOperation = 'source-over'; }
        g.restore(); }
      stalk('#4a6a3a', 4.5);
      const [fx, fy] = tip; if (!iconBoxHit(fx - 40, fy - 40, fx + 40, fy + 20, 6)) { g.save(); g.translate(fx, fy); g.fillStyle = '#4a6a4a'; g.beginPath(); g.moveTo(-4, 2); g.quadraticCurveTo(10, -10, 34, -6); g.quadraticCurveTo(12, 0, -4, 6); g.fill(); g.fillStyle = '#c04a3a'; g.fillRect(2, -6, 26, 2);
        for (let k = 0; k < 3; k++) { g.fillStyle = ['#ff8a1a', '#ffa030', '#ff7a10'][k]; g.beginPath(); g.moveTo(8 + k * 4, -6); g.quadraticCurveTo(10 + k * 6, -30 - k * 4, 2 + k * 10, -40 + k * 2); g.quadraticCurveTo(14 + k * 5, -24, 14 + k * 4, -6); g.fill(); }
        g.fillStyle = '#3a4ad8'; g.beginPath(); g.moveTo(16, -6); g.quadraticCurveTo(24, -20, 32, -26); g.quadraticCurveTo(26, -12, 20, -5); g.fill(); g.restore(); }
    } else if (kind === 'calathea') { // heliconia: paddle leaves + hanging red/yellow lobster claws on the stalk
      const n = 5; for (let i = 0; i < n; i++) { const a = U.lerp(-0.9, 0.9, i / (n - 1)) + (R() - 0.5) * 0.2, L = h * (0.45 + R() * 0.3), sc = h / 300; const lx = x + Math.sin(a) * L * 0.6, ly = y - Math.cos(a * 0.7) * L;
        if (!leafFits('x', lx, ly, a, sc, 6)) continue; g.strokeStyle = '#4a7a3a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(lx, ly); g.stroke(); paddle(g, lx, ly, a, sc * 0.8, i % 2); }
      stalk('#5a7a3a', 4);
      { const [hx, hy] = p.stem.pts[2], n = 6, L = 16; if (!iconBoxHit(hx - 30, hy - 10, hx + 30, hy + n * L + 20, 6)) { // pendant flower hanging from the stalk top
        g.strokeStyle = '#7a4a2a'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(hx, hy); const zz = []; for (let k = 0; k <= n; k++) { const zx = hx + (k % 2 ? 5 : -5), zy = hy + 6 + k * L; zz.push([zx, zy]); g.lineTo(zx, zy); } g.stroke();
        zz.slice(0, n).forEach(([zx, zy], k) => { const sd = k % 2 ? 1 : -1, sz = 1 - k * 0.08; g.save(); g.translate(zx, zy); g.scale(sd * sz, sz); g.fillStyle = '#d8282a'; g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(14, -6, 24, -16); g.quadraticCurveTo(20, 2, 2, 6); g.closePath(); g.fill(); g.fillStyle = '#f4c838'; g.beginPath(); g.moveTo(10, -6); g.quadraticCurveTo(18, -9, 24, -16); g.quadraticCurveTo(19, -7, 12, -3); g.closePath(); g.fill(); g.strokeStyle = '#4a9a3a'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(3, 5); g.quadraticCurveTo(16, 0, 23, -14); g.stroke(); g.restore(); }); } }
    } else if (kind === 'fern') { // tree-fern crown: arching, finely cut fronds from a short shaggy trunk
      const th = h * 0.28; g.fillStyle = '#4a3020'; g.beginPath(); g.roundRect(x - 9, y - th, 18, th, 6); g.fill(); g.fillStyle = 'rgba(180,120,70,.6)'; for (let k = 0; k < 18; k++) { U.circle(g, x - 8 + R() * 16, y - R() * th, 1.4); g.fill(); }
      const n = 11; for (let i = 0; i < n; i++) { const a = U.lerp(-1.35, 1.35, i / (n - 1)) + (R() - 0.5) * 0.1, L = h * (0.55 + R() * 0.3), bend = Math.sign(a || 1) * (0.9 + R() * 0.5), y0 = y - th;
        if (!strapFree(x, y0, a, L, bend, 6)) continue; const P = strap(g, x, y0, a, L, 1.8, bend, '#3f6a2a', null);
        for (let k = 1; k < P.length - 1; k++) { const [px, py, an] = P[k], t = k / (P.length - 1), pl = L * 0.2 * Math.sin(t * Math.PI * 0.9 + 0.2) + 2; for (const sd of [-1, 1]) { g.save(); g.translate(px, py); g.rotate(an + sd * 1.2); const gr = g.createLinearGradient(0, 0, 0, -pl); gr.addColorStop(0, '#3f8a34'); gr.addColorStop(1, '#7cc45a'); g.fillStyle = gr; g.beginPath(); g.moveTo(-2.4, 0); for (let q = 1; q <= 5; q++) { const qy = -pl * q / 5, qw = 2.6 * (1 - q / 6); g.lineTo(-qw - 1, qy + 1); g.lineTo(-qw * 0.4, qy); } g.lineTo(0, -pl); for (let q = 5; q >= 1; q--) { const qy = -pl * q / 5, qw = 2.6 * (1 - q / 6); g.lineTo(qw * 0.4, qy); g.lineTo(qw + 1, qy + 1); } g.lineTo(2.4, 0); g.fill(); g.restore(); } } }
      g.strokeStyle = '#8ac860'; g.lineWidth = 2; g.beginPath(); g.arc(tip[0] + 5, tip[1] + 4, 6, Math.PI * 0.9, Math.PI * 2.6); g.stroke();
    } else if (kind === 'brom') { // big ground bromeliad rosette with a tall flaming spike
      stalk('#2f6a34', 4); bromeliad(g, x, y, h / 120, 0, '#e2304a');
      const [fx, fy] = tip; g.fillStyle = '#f0502a'; for (let k = 0; k < 9; k++) { g.save(); g.translate(fx, fy + k * 7); g.rotate((k % 2 ? 1 : -1) * 0.5); g.beginPath(); g.ellipse(0, -5, 4, 9, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = '#ffd23f'; U.circle(g, fx, fy - 4, 3); g.fill();
    } else if (kind === 'nest') { // alocasia clump: three or four big arrow leaves on upright stalks
      const n = 4; for (let i = 0; i < n; i++) { const a = U.lerp(-0.55, 0.55, i / (n - 1)) + (R() - 0.5) * 0.15, L = h * (0.55 + R() * 0.3), lx = x + Math.sin(a) * L, ly = y - Math.cos(a) * L, sc = h / 360;
        if (!leafFits('x', lx, ly, a * 1.6, sc, 6)) continue; g.strokeStyle = '#6a7a4a'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.sin(a) * L * 0.4, y - L * 0.7, lx, ly); g.stroke(); put(g, 'alocasia', 'front', lx, ly, a * 1.6, sc); }
      stalk('#6a7a4a', 3.5);
    } else { // red cordyline / ti plant: glossy magenta-red straps
      stalk('#5a3a3a', 4);
      const n = 20; for (let i = 0; i < n; i++) { const a = (R() - 0.5) * 2.2, L = h * (0.3 + R() * 0.35), bend = a * 0.6, bx = tip[0] + (R() - 0.5) * 6, by = tip[1] + h * 0.1 + R() * h * 0.25; if (!strapFree(bx, by, a, L, bend, 4)) continue;
        strap(g, bx, by, a, L, 7, bend, ['#b02a4a', '#d0405a', '#8a1e3a', '#e05a7a'][(R() * 4) | 0], 'rgba(255,200,210,.35)'); }
    }
  }

  // ------------------------------------------------------------ live layer: waterfall + new animals (mockup poses)
  function chameleon(g, x, y, a, t, sc) { // panther chameleon walking along a branch (head to +x)
    g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc);
    const sway = Math.sin(t * 1.3) * 0.6;
    g.strokeStyle = '#1f8a6a'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, -8); g.bezierCurveTo(-30, -6, -36, 4, -30, 10); g.bezierCurveTo(-26, 14, -21, 8, -26, 5); g.stroke(); // curled tail
    for (const [lx, ph] of [[-8, 0], [10, 1.5]]) { g.strokeStyle = '#178060'; g.lineWidth = 3.4; g.beginPath(); g.moveTo(lx, -6); g.lineTo(lx + 3 + Math.sin(t * 2 + ph) * 1.5, 0); g.stroke(); }
    const bg = grad(g, 'cham', 0, -22, 0, -2, [[0, '#36c898'], [0.6, '#1fa07a'], [1, '#f07a30']]);
    g.fillStyle = bg; g.beginPath(); g.moveTo(-16, -8); g.bezierCurveTo(-16, -22, 8, -26, 16, -16); g.lineTo(24, -14); g.bezierCurveTo(30, -20, 34, -14, 32, -10); g.bezierCurveTo(26, -4, 6, -2, -16, -8); g.fill();
    g.fillStyle = 'rgba(230,60,60,.75)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(-10 + k * 7, -14, 1.6, 6, 0.2, 0, TAU); g.fill(); } // red bands
    g.fillStyle = '#e8f4d0'; g.beginPath(); g.moveTo(-14, -8); g.bezierCurveTo(0, -4, 14, -6, 24, -10); g.lineTo(24, -9); g.bezierCurveTo(10, -3, 0, -3, -14, -7); g.fill(); // white lateral stripe
    g.fillStyle = '#2fb688'; g.beginPath(); g.moveTo(14, -17); g.quadraticCurveTo(22, -26, 30, -16); g.fill(); // casque
    g.fillStyle = '#1fa07a'; g.beginPath(); g.arc(26, -14, 4.2, 0, TAU); g.fill(); g.fillStyle = '#ffd040'; g.beginPath(); g.arc(26 + sway, -14, 2, 0, TAU); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(26.6 + sway, -14, 0.9, 0, TAU); g.fill(); // turret eye
    g.strokeStyle = 'rgba(20,60,40,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-14, -18); for (let k = 0; k < 7; k++) g.lineTo(-12 + k * 4, -21 + (k % 2) * 2); g.stroke(); // dorsal crest
    g.restore();
  }
  function gecko(g, x, y, a, t, sc) { // crested gecko perched on a ledge (head to +x)
    g.save(); g.translate(x, y); g.rotate(a); g.scale(sc, sc);
    g.strokeStyle = '#b8783a'; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-10, -4); g.quadraticCurveTo(-22, -2, -26, -6 + Math.sin(t * 1.1) * 2); g.stroke();
    for (const lx of [-6, 8]) { g.strokeStyle = '#a86a30'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(lx, -4); g.lineTo(lx + 2, 0); g.stroke(); g.fillStyle = '#c8884a'; g.beginPath(); g.arc(lx + 2.4, 0, 1.6, 0, TAU); g.fill(); }
    const bg = grad(g, 'geck', 0, -14, 0, 0, [[0, '#f0a858'], [1, '#b86a2e']]); g.fillStyle = bg; g.beginPath(); g.ellipse(0, -6, 13, 5.5, 0, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(14, -8, 6.5, 5, -0.15, 0, TAU); g.fill();
    g.fillStyle = '#fff0c8'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(-10 + k * 4.5, -10.5 + Math.abs(k - 2.5) * 0.3, 1, 0, TAU); g.fill(); } // crest spikes
    g.fillStyle = '#3a2410'; g.beginPath(); g.arc(16.5, -9, 1.9, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(17, -9.6, 0.6, 0, TAU); g.fill();
    g.restore();
  }
  function morpho(g, x, y, t, sc, ph) { // blue morpho in flight, seen from the side/above
    const f = Math.sin(t * 9 + ph), open = 0.25 + 0.75 * Math.abs(f), up = f > 0; g.save(); g.translate(x, y); g.scale(sc, sc); g.rotate(Math.sin(t * 2 + ph) * 0.15);
    for (const sd of [-1, 1]) { g.save(); g.scale(sd * open, 1); const gr = grad(g, 'morp', 0, -6, 20, 10, [[0, '#1a6ae0'], [0.6, '#3ab0ff'], [1, '#0a1a3a']]); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, -2); g.bezierCurveTo(8, -16, 24, -14, 22, -2); g.bezierCurveTo(20, 4, 8, 2, 0, 1); g.fill(); g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(12, 4, 18, 14, 8, 15); g.bezierCurveTo(4, 14, 1, 8, 0, 3); g.fill();
      g.fillStyle = '#0a1428'; g.beginPath(); g.moveTo(22, -2); g.bezierCurveTo(20, 4, 8, 2, 4, 1); g.lineTo(10, 0); g.bezierCurveTo(16, 1, 20, 0, 22, -2); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(17, -3, 0.9, 0, TAU); g.fill(); g.restore(); }
    g.fillStyle = '#1a1410'; g.beginPath(); g.ellipse(0, 3, 1.6, 7, 0, 0, TAU); g.fill(); g.strokeStyle = '#1a1410'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(0, -4); g.lineTo(-3, -10); g.moveTo(0, -4); g.lineTo(3, -10); g.stroke();
    g.restore(); void up;
  }
  function under(api, g, t) {
    if (!segs.length) return; if (!water || !water.width) return;
    for (const { x, w, y0, y1, sp } of segs) { const Hh = y1 - y0 + 8;
      g.save(); g.beginPath(); g.moveTo(x - w * 0.5, y0); g.lineTo(x + w * 0.5, y0); g.lineTo(x + w * 0.62, y1 + 8); g.lineTo(x - w * 0.62, y1 + 8); g.closePath(); g.clip();
      g.fillStyle = '#4f7a80'; g.fillRect(x - w, y0, w * 2, Hh);
      for (const [k, al] of [[1, 0.95], [0.62, 0.6]]) { const off = (t * sp * k) % 256; g.globalAlpha = al; for (let yy = y0 - 256 + off; yy < y1 + 8; yy += 256) g.drawImage(water, x - w * 0.62, yy, w * 1.24, 256); }
      g.restore(); }
  }
  // a free point in the air for a butterfly, reachable in a straight line from (x, y) without crossing an icon
  function airPt(api, x, y) { const { E, iconBoxHit } = api; for (let k = 0; k < 40; k++) { const tx = 60 + Math.random() * (E.w - 120), ty = 60 + Math.random() * (api.sy(tx) - 160); let ok = ty > 50; for (let q = 0; q <= 12 && ok; q++) { const px = x + (tx - x) * q / 12, py = y + (ty - y) * q / 12; if (iconBoxHit(px - 34, py - 26, px + 34, py + 26, 8)) ok = false; } if (ok) return [tx, ty]; } return [x, y]; }
  // a resting spot ON something (ledge top, trunk, plant stalk), reachable without crossing an icon
  function roostPt(api, x, y) { const { iconBoxHit } = api, L = api.lines.filter((l) => (l.kind === 'branch' || l.kind === 'decor' || l.kind === 'stem') && l.len > 30);
    for (let k = 0; k < 60 && L.length; k++) { const l = L[(Math.random() * L.length) | 0], q = api.at(l, Math.random() * l.len), tx = q.x, ty = q.y - 9; if (iconBoxHit(tx - 26, ty - 22, tx + 26, ty + 18, 6)) continue; let ok = true; for (let i = 0; i <= 12 && ok; i++) { const px = x + (tx - x) * i / 12, py = y + (ty - y) * i / 12; if (iconBoxHit(px - 30, py - 24, px + 30, py + 24, 6)) ok = false; } if (ok) return [tx, ty]; }
    return airPt(api, x, y); }
  function frame(api, g, t) {
    const { E, U, iconBoxHit } = api, dt = U.clamp(t - lastT, 0, 0.1); lastT = t;
    for (const { x, w, y1 } of segs) { for (let k = 0; k < 12; k++) { const ph = (t * 1.5 + k * 0.41) % 1, a = (1 - ph) * 0.5, fx = x + Math.sin(k * 2.1) * w * 0.8 * (0.4 + ph), fy = y1 - 4 - ph * 14; g.fillStyle = `rgba(235,248,255,${a})`; U.circle(g, fx, fy, 2.5 + ph * 6); g.fill(); } g.fillStyle = 'rgba(230,248,255,.5)'; U.ellipse(g, x, y1 + 1, w * 1.1, 3); g.fill(); }
    // chameleon creeping along the first long trunk, crested gecko on the biggest ledge, orchid mantis on a plant tip
    const br = api.branches.find((b) => b.line && b.line.len > 120); if (br) { const s = br.line.len * (0.5 + Math.sin(t * 0.05) * 0.18), q = api.at(br.line, s); if (!iconBoxHit(q.x - 40, q.y - 40, q.x + 40, q.y + 10, 4)) chameleon(g, q.x, q.y, q.a, t, 1.3); }
    const dl = api.decors.filter((d) => d.line).sort((a, b) => b.n - a.n)[0]; if (dl) { const q = api.at(dl.line, dl.line.len * 0.1); if (!iconBoxHit(q.x - 30, q.y - 22, q.x + 30, q.y + 4, 2)) gecko(g, q.x, q.y + 1, q.a, t, 1.35); else { const q2 = api.at(dl.line, dl.line.len * 0.9); if (!iconBoxHit(q2.x - 30, q2.y - 22, q2.x + 30, q2.y + 4, 2)) gecko(g, q2.x, q2.y + 1, q2.a + Math.PI, t, 1.35); } }
    // two blue morphos drifting between free points in the air (they never fly across an icon)
    const key = E.w + 'x' + E.h + ':' + api.decors.length; if (!flyers || flyKey !== key) { flyKey = key; flyers = []; for (let i = 0; i < 2; i++) { const p = airPt(api, E.w * (0.3 + i * 0.4), E.h * 0.35), f = { x: p[0], y: p[1], ph: i * 2.1, dir: 1 }; [f.tx, f.ty] = airPt(api, f.x, f.y); flyers.push(f); } }
    const sleepy = api.phase && api.phase().n > 0.55;
    for (const f of flyers) { if (sleepy && !f.roost) { f.roost = true; [f.tx, f.ty] = roostPt(api, f.x, f.y); } if (!sleepy && f.roost) f.roost = false;
      if (f.roost && Math.hypot(f.tx - f.x, f.ty - f.y) < 10) { morpho(g, f.x, f.y, 0, 1.4, 0); continue; } // perched: wings held half-closed, still
      const dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy);
      if (d < 10) { if (!f.roost) [f.tx, f.ty] = airPt(api, f.x, f.y); } else { const nx = f.x + dx / d * 60 * dt, ny = f.y + dy / d * 60 * dt + Math.sin(t * 2.6 + f.ph) * 0.5; if (iconBoxHit(nx - 30, ny - 24, nx + 30, ny + 24, 6) && !iconBoxHit(f.x - 30, f.y - 24, f.x + 30, f.y + 24, 6)) [f.tx, f.ty] = airPt(api, f.x, f.y); else { f.x = nx; f.y = ny; if (Math.abs(dx) > 2) f.dir = dx < 0 ? -1 : 1; } }
      morpho(g, f.x, f.y, t, 1.4, f.ph); }
  }
  const safe = (fn) => (...a) => { try { return fn(...a); } catch (e) { console.log("[terrarium-art] " + fn.name + " " + e.stack.split(String.fromCharCode(10)).slice(0, 3).join(" | ")); } };
  // ------------------------------------------------------------ NIGHT (mockup): the lid lamp is off, the room is moonlit; one multiply
  // fill darkens everything, then moonlight through the window, glowing fungi, fireflies and a moon shimmer on the water are added on top
  let nightKey = '', moonSpr = null, bugsN = null;
  function night(api, g, t, ph = { n: 1, d: 0 }) {
    const { E, U, iconBoxHit } = api, W = E.w, H = E.h;
    if (nightKey !== W + 'x' + H || !moonSpr || !moonSpr.width) { nightKey = W + 'x' + H; bugsN = null;
      moonSpr = can(Math.ceil(W / 4), Math.ceil(H / 4), (q, w, h) => { q.scale(0.25, 0.25); const wx = W * 0.62, wy = H * 0.08, ww = W * 0.26, wh = H * 0.55;
        q.fillStyle = 'rgba(120,150,210,.55)'; q.fillRect(wx, wy, ww, wh); const m = q.createRadialGradient(wx + ww * 0.7, wy + wh * 0.25, 4, wx + ww * 0.7, wy + wh * 0.25, ww * 0.9); m.addColorStop(0, 'rgba(235,240,255,.9)'); m.addColorStop(0.08, 'rgba(220,230,255,.6)'); m.addColorStop(1, 'rgba(120,150,220,0)'); q.fillStyle = m; q.fillRect(0, 0, W, H);
      }); }
    if (!night.mask || !night.mask.width || night.mk !== nightKey) { night.mk = nightKey; night.mask = can(Math.ceil(W / 8), Math.ceil(H / 8), (q, w, h) => { q.fillStyle = '#5a6894'; q.fillRect(0, 0, w, h); { const cx = w * 0.76, cy = h * 0.3, m = q.createRadialGradient(cx, cy, 2, cx, cy, w * 0.3); m.addColorStop(0, '#dde4fa'); m.addColorStop(0.3, '#97a6d2'); m.addColorStop(1, 'rgba(90,104,148,0)'); q.fillStyle = m; q.fillRect(0, 0, w, h); }
        { const cx = w * 0.42, cy = h * 0.27, m = q.createRadialGradient(cx, cy, 1, cx, cy, w * 0.24); m.addColorStop(0, '#fff0c8'); m.addColorStop(0.35, '#c8b090'); m.addColorStop(1, 'rgba(90,104,148,0)'); q.fillStyle = m; q.fillRect(0, 0, w, h); } }); }
    g.save(); g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.globalAlpha = ph.n; g.drawImage(night.mask, 0, 0, W, H);
    if (ph.d > 0.003) { g.globalAlpha = ph.d * 0.45; g.fillStyle = '#ffb27a'; g.fillRect(0, 0, W, H); } g.restore(); // sunset / sunrise warmth
    if (ph.n < 0.02) return; const N = ph.n;
    g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = N;
    for (let i = 0; i < api.glows.length; i++) { const [x, y] = api.glows[i]; U.glow(g, x, y, 13, 'rgba(140,255,210,A)', 0.45 + 0.15 * Math.sin(t * 1.3 + i)); }
    for (const { x, w, y0, y1 } of segs) { for (let k = 0; k < 6; k++) { const yy = y0 + ((t * 120 + k * 97) % (y1 - y0)); g.fillStyle = 'rgba(200,220,255,.35)'; g.fillRect(x - w * 0.3 + (k % 3) * w * 0.25, yy, 2, 26); } }
    if (pool) { g.fillStyle = 'rgba(190,210,255,.35)'; for (let k = 0; k < 5; k++) { const ph = (t * 0.6 + k * 0.2) % 1; U.ellipse(g, pool.x + (k - 2) * pool.w * 0.15, pool.y + 3, 6 + ph * 10, 1); g.fill(); } }
    if (!bugsN) bugsN = Array.from({ length: Math.round(W / 70) }, (_, i) => ({ x: Math.random() * W, y: H * (0.25 + Math.random() * 0.5), ph: Math.random() * 6, sp: 0.3 + Math.random() * 0.4 }));
    for (const f of bugsN) { const x = f.x + Math.sin(t * f.sp + f.ph) * 40, y = f.y + Math.sin(t * f.sp * 1.7 + f.ph * 2) * 22, a = Math.max(0, Math.sin(t * 1.6 + f.ph * 3)); if (a < 0.05 || iconBoxHit(x - 8, y - 8, x + 8, y + 8, 4)) continue; U.glow(g, x, y, 18, 'rgba(230,255,120,A)', a); g.fillStyle = `rgba(250,255,200,${a})`; U.circle(g, x, y, 1.6); g.fill(); }
    g.restore();
  }
  function nightBg(api, g, t, ph = { n: 1, d: 0 }) { const { E } = api, W = E.w, H = E.h; if (ph.n < 0.003) return;
    g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = ph.n; g.fillStyle = '#2a3150'; g.fillRect(0, 0, W, H); g.restore();
    if (moonSpr && moonSpr.width) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = ph.n; g.imageSmoothingEnabled = true; g.drawImage(moonSpr, 0, 0, W, H); g.restore(); } }
  const noGrass = (x) => !!pool && Math.abs(x - pool.x) < pool.w / 2 + 4;
  return { noGrass, night: safe(night), nightBg: safe(nightBg), under: safe(under), stones: safe(stones), ground: safe(ground), wall: safe(wall), jungle: safe(jungle), branch: safe(branch), holder: safe(holder), plant: safe(plant), frame: safe(frame) };
})();

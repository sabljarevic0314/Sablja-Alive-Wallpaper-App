'use strict';
// TWIN-SUN DESERT art for modes/oasis.js: alien pack beasts (walk flipbooks + resting poses), desert peoples (walkers
// and riders), domed hovels and hide tents, alien desert plants and leathery crested fliers. Everything is drawn in
// the world's 3/4 language: upright, foot anchor at (ax, ay), light from the top-left, and two soft shadows (one per
// sun) falling down-right and down-left.
const DesertArt = (() => {
  const TAU = Math.PI * 2;
  // ZK = world zoom baked into every sprite (set by make()): drawn in logical units, rasterised at ZK so sprites stay crisp
  let ZK = 1;
  function stand(w, h, fn) { const k = ZK, W = Math.ceil(w * k), H = Math.ceil(h * k); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round'; g.translate(W / 2, H - 10 * k); g.scale(k, k); fn(g, c); c.ax = W / 2; c.ay = H - 10 * k; c.k = k; return c; }
  const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, TAU); };
  const poly = (g, P, col) => { g.fillStyle = col; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const line = (g, P, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  const hx = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lin = (g, x0, y0, x1, y1, stops) => { const G = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => G.addColorStop(i / (stops.length - 1), c)); return G; };
  // two suns = two shadows: a firm one down-right, a fainter one down-left
  const SH = 'rgba(96,78,92,';
  function shadow(g, rx, ry, dx = 0) { g.fillStyle = SH + '.16)'; ell(g, dx - rx * 0.35, 1, rx * 0.9, ry * 0.9); g.fill(); g.fillStyle = SH + '.26)'; ell(g, dx + rx * 0.4, 1.5, rx, ry); g.fill(); }
  // a thick limb from a to b with its own lit edge
  function limb(g, a, b, w, col, lit) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); if (lit) { g.strokeStyle = lit; g.lineWidth = Math.max(0.8, w * 0.28); g.beginPath(); g.moveTo(a[0] - w * 0.25, a[1]); g.lineTo(b[0] - w * 0.25, b[1]); g.stroke(); } }
  // two-bone leg: hip -> knee -> foot, knee bends forward (fwd = 1) or backward (fwd = -1)
  function knee(h, f, l1, l2, fwd) { const d = Math.min(l1 + l2 - 0.01, Math.hypot(f[0] - h[0], f[1] - h[1])), a = Math.atan2(f[1] - h[1], f[0] - h[0]), c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))); const k = a - c * fwd; return [h[0] + Math.cos(k) * l1, h[1] + Math.sin(k) * l1]; }

  // ------------------------------------------------------------------ desert peoples (side view, facing right)
  // trader: short, hooded rust robe, bronze goggles, a bundle on the back. nomad: tall, wrapped from head to foot, a
  // dark band visor, a fringe of cloth strips, cloak and forked staff. longhead: slender, grey-green skin, a long
  // swept-back skull, belted tunic and trousers.
  const PEOPLE = {
    trader: [{ robe: '#7a3e26', lit: '#b0623a', dark: '#4a2214', pack: '#b89a62' }, { robe: '#5c5232', lit: '#8c8050', dark: '#3a321c', pack: '#9a6a4a' }, { robe: '#3e4a5a', lit: '#64748a', dark: '#262e3a', pack: '#c0a070' }],
    nomad: [{ wrap: '#ddd0b4', band: '#a8987a', cloak: '#8a765a', visor: '#20282c' }, { wrap: '#cdbd9c', band: '#8e7c60', cloak: '#5a6676', visor: '#1c2024' }],
    longhead: [{ skin: '#8fa08c', skinD: '#5e6e5e', tunic: '#3e5a7a', pants: '#5a4a3a', belt: '#a8842e' }, { skin: '#b4948a', skinD: '#7e6058', tunic: '#8a5a2a', pants: '#3a3e4a', belt: '#c8b070' }]
  };
  function person(g, type, P, f, sit) {
    const ph = f * TAU, sw = Math.sin(ph), bob = sit ? 0 : Math.abs(Math.cos(ph)) * 1.2;
    if (!sit) shadow(g, type === 'trader' ? 9 : 10, 3);
    if (type === 'trader') {
      if (!sit) for (const [s, near] of [[1, false], [-1, true]]) { const x = sw * 5 * s, y = -Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI))) * 2.4; g.fillStyle = near ? '#2e2018' : '#1e140e'; ell(g, x + 1.5, y - 1.5, 3.6, 2); g.fill(); }
      g.save(); g.translate(0, -bob);
      // the bundle on the back
      g.fillStyle = lin(g, -14, -30, -4, -12, [mix(P.pack, '#ffffff', 0.25), P.pack, mix(P.pack, '#2a1a10', 0.45)]); g.beginPath(); g.moveTo(-6, -29); g.quadraticCurveTo(-15, -30, -14, -20); g.quadraticCurveTo(-14, -11, -6, -12); g.closePath(); g.fill();
      line(g, [[-13, -24], [-6, -25]], 'rgba(60,36,20,.6)', 1); line(g, [[-13.5, -17], [-6, -17]], 'rgba(60,36,20,.6)', 1); line(g, [[-10, -29], [-11, -35]], '#6a6a72', 1.6); g.fillStyle = '#8a8a92'; ell(g, -11, -35.5, 1.6, 1); g.fill();
      // robe: bell shape, ragged hem that swings with the step
      const hem = sit ? 0 : sw * 1.2;
      g.fillStyle = lin(g, -9, 0, 9, 0, [P.lit, P.robe, P.dark]); g.beginPath(); g.moveTo(-5, -27); g.quadraticCurveTo(-9, -14, -10 + hem, -3); for (let i = 0; i <= 6; i++) g.lineTo(-10 + hem + i * 3.4, -3 + (i % 2 ? 1.6 : 0)); g.quadraticCurveTo(9, -14, 5, -27); g.closePath(); g.fill();
      line(g, [[-7, -12], [8, -12]], 'rgba(40,20,10,.35)', 1.4); // a cord belt
      g.strokeStyle = 'rgba(255,230,200,.3)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-5, -26); g.quadraticCurveTo(-8.5, -14, -9 + hem, -4); g.stroke();
      // hood: rounded, pulled forward over a dark face, two bronze goggle lenses and a breathing tube
      g.fillStyle = lin(g, -6, -38, 6, -26, [P.lit, P.robe, P.dark]); g.beginPath(); g.moveTo(-6, -27); g.quadraticCurveTo(-8, -37, -1, -39); g.quadraticCurveTo(6, -40, 7.5, -32); g.quadraticCurveTo(8, -27, 5, -26); g.closePath(); g.fill();
      g.fillStyle = '#150d0a'; g.beginPath(); g.moveTo(2, -35); g.quadraticCurveTo(7, -35, 7, -30); g.quadraticCurveTo(6, -27, 2, -27.5); g.quadraticCurveTo(0.5, -31, 2, -35); g.closePath(); g.fill();
      for (const x of [3.8, 6.2]) { g.fillStyle = '#7a5428'; ell(g, x, -31.8, 1.35, 1.35); g.fill(); g.fillStyle = '#d6a050'; ell(g, x - 0.3, -32.2, 0.55, 0.5); g.fill(); }
      line(g, [[5, -28.5], [6, -25], [3.5, -22]], '#5a5a62', 1.1);
      // near arm, swinging
      const hand = sit ? [6, -17] : [1 + Math.sin(ph + Math.PI) * 4.5, -14];
      limb(g, [1, -24], hand, 4.2, P.robe, P.lit); g.fillStyle = '#2a1a12'; ell(g, hand[0], hand[1] + 0.5, 1.8, 1.8); g.fill();
      g.restore(); return;
    }
    if (type === 'nomad') {
      const H = 47, hipY = -20;
      const legs = (near) => { if (sit) { if (!near) return; const k = [6, hipY + 2], ft = [5, hipY + 15]; limb(g, [0, hipY], k, 5, P.wrap); limb(g, k, ft, 4.2, P.wrap); g.fillStyle = '#3a2e24'; ell(g, ft[0] + 2, ft[1], 3, 1.8); g.fill(); return; }
        const p = ph + (near ? 0 : Math.PI), fx = Math.sin(p) * 8, fy = -Math.max(0, Math.cos(p)) * 3.2, ft = [fx, fy - 1], k = knee([0, hipY + bob * 0], ft, 10.5, 10, 1);
        const col = near ? P.wrap : mix(P.wrap, '#3a3028', 0.35); limb(g, [0, hipY], k, 5.2, col); limb(g, k, ft, 4.4, col);
        for (const t of [0.35, 0.7]) { const x = k[0] + (ft[0] - k[0]) * t, y = k[1] + (ft[1] - k[1]) * t; line(g, [[x - 2.2, y - 0.6], [x + 2.2, y + 0.6]], P.band, 1); }
        g.fillStyle = near ? '#3a2e24' : '#2a2018'; ell(g, ft[0] + 2, ft[1], 3.3, 1.8); g.fill(); };
      legs(false);
      g.save(); g.translate(0, -bob);
      // the cloak hangs from the shoulders down behind, its edge rippling with the walk
      const rip = sit ? 0 : Math.sin(ph * 2) * 1.5;
      g.fillStyle = lin(g, -12, 0, 4, 0, [mix(P.cloak, '#ffffff', 0.2), P.cloak, mix(P.cloak, '#1a1410', 0.4)]); g.beginPath(); g.moveTo(-2, -40); g.quadraticCurveTo(-10, -30, -12 - rip, sit ? -18 : -10); g.lineTo(-8, sit ? -16 : -8 + rip); g.lineTo(-4 - rip, sit ? -18 : -11); g.lineTo(-1, -18); g.lineTo(3, -38); g.closePath(); g.fill();
      // far arm holds the staff upright
      const sx = 7 + (sit ? 0 : sw * 0.8); line(g, [[sx, -50], [sx + 0.5, sit ? -14 : 0]], '#4a3a2a', 1.8); line(g, [[sx, -50], [sx - 2.5, -55]], '#4a3a2a', 1.4); line(g, [[sx, -50], [sx + 2.6, -55]], '#4a3a2a', 1.4);
      limb(g, [2, -36], [sx - 1, -29], 3.8, mix(P.wrap, '#3a3028', 0.35));
      // wrapped torso, criss-cross bands, a sash
      g.fillStyle = lin(g, -6, 0, 7, 0, [mix(P.wrap, '#ffffff', 0.3), P.wrap, mix(P.wrap, '#4a3e30', 0.4)]); g.beginPath(); g.moveTo(-5, -40); g.quadraticCurveTo(-7, -30, -5, hipY + 1); g.lineTo(5, hipY + 1); g.quadraticCurveTo(7, -30, 5, -40); g.closePath(); g.fill();
      g.save(); g.clip(); for (let i = 0; i < 6; i++) line(g, [[-7, -39 + i * 3.6], [7, -36 + i * 3.6]], P.band, 0.9); g.restore();
      line(g, [[-5, -38], [5, -24]], mix(P.cloak, '#000000', 0.15), 2.2);
      // head: tall wrapped dome, band visor, cloth strips hanging below the chin
      g.fillStyle = lin(g, -5, -H - 4, 6, -H + 8, [mix(P.wrap, '#ffffff', 0.35), P.wrap, mix(P.wrap, '#4a3e30', 0.45)]); g.beginPath(); g.moveTo(-4, -40); g.quadraticCurveTo(-6.5, -H, -1, -H - 3); g.quadraticCurveTo(5, -H - 2, 6, -44); g.quadraticCurveTo(6.5, -40, 3, -39); g.closePath(); g.fill();
      g.save(); g.clip(); for (let i = 0; i < 4; i++) line(g, [[-7, -H + i * 2.6], [7, -H + 1.6 + i * 2.6]], P.band, 0.8); g.restore();
      g.fillStyle = P.visor; g.beginPath(); g.moveTo(0.5, -46.5); g.lineTo(6.4, -46); g.lineTo(6.2, -43.2); g.lineTo(0.5, -43.6); g.closePath(); g.fill(); line(g, [[1.5, -46], [5.5, -45.6]], 'rgba(160,200,210,.55)', 0.8);
      for (let i = 0; i < 4; i++) line(g, [[1.5 + i * 1.4, -41], [1.2 + i * 1.5, -36.5 - (i % 2)]], i % 2 ? P.band : mix(P.wrap, '#4a3e30', 0.2), 1);
      // near arm, swinging
      const hand = sit ? [8, -27] : [-1 + Math.sin(ph + Math.PI) * 5, -25]; limb(g, [-1, -37], hand, 4, P.wrap, mix(P.wrap, '#ffffff', 0.4)); g.fillStyle = '#5a4a3a'; ell(g, hand[0], hand[1] + 0.5, 1.7, 1.7); g.fill();
      g.restore(); legs(true); return;
    }
    // longhead
    const hipY = -17;
    const legs = (near) => { if (sit) { if (!near) return; const k = [6, hipY + 1], ft = [5, hipY + 13]; limb(g, [0, hipY], k, 4.4, P.pants); limb(g, k, ft, 3.8, P.pants); g.fillStyle = '#2a2018'; ell(g, ft[0] + 1.8, ft[1], 2.8, 1.6); g.fill(); return; }
      const p = ph + (near ? 0 : Math.PI), ft = [Math.sin(p) * 7.5, -Math.max(0, Math.cos(p)) * 3 - 1], k = knee([0, hipY], ft, 8.6, 8.4, 1), col = near ? P.pants : mix(P.pants, '#000000', 0.3);
      limb(g, [0, hipY], k, 4.6, col); limb(g, k, ft, 3.9, col); g.fillStyle = near ? '#2a2018' : '#1a120c'; ell(g, ft[0] + 1.8, ft[1], 3, 1.6); g.fill(); };
    legs(false);
    g.save(); g.translate(0, -bob);
    const swingA = sit ? 0 : Math.sin(ph) * 4;
    limb(g, [-1, -31], [-1 + swingA, -19], 3.4, P.skinD); // far arm
    g.fillStyle = lin(g, -6, 0, 6, 0, [mix(P.tunic, '#ffffff', 0.25), P.tunic, mix(P.tunic, '#000000', 0.35)]); g.beginPath(); g.moveTo(-5, -33); g.quadraticCurveTo(-6.5, -24, -5.5, hipY + 1); g.lineTo(5.5, hipY + 1); g.quadraticCurveTo(6.5, -24, 5, -33); g.quadraticCurveTo(0, -35, -5, -33); g.closePath(); g.fill();
    g.fillStyle = P.belt; g.fillRect(-5.8, -20.5, 11.6, 2); g.fillStyle = mix(P.belt, '#ffffff', 0.4); g.fillRect(1, -20.5, 2, 2);
    // slender neck, the long skull sweeping up and back, a large dark almond eye
    limb(g, [0.5, -33], [1.5, -37], 3, P.skinD);
    g.fillStyle = lin(g, -8, -50, 6, -36, [mix(P.skin, '#ffffff', 0.35), P.skin, P.skinD]); g.beginPath(); g.moveTo(-1, -36); g.quadraticCurveTo(-6, -38, -10, -46); g.quadraticCurveTo(-13, -53, -8, -54); g.quadraticCurveTo(-1, -54, 3, -46); g.quadraticCurveTo(6, -42, 5.5, -39); g.quadraticCurveTo(4, -35.5, -1, -36); g.closePath(); g.fill();
    line(g, [[-11, -50], [-8, -53.4], [-3, -52]], 'rgba(255,255,240,.45)', 1);
    g.fillStyle = '#141614'; g.beginPath(); g.moveTo(1.4, -42); g.quadraticCurveTo(3.8, -43.6, 5, -41.4); g.quadraticCurveTo(3.4, -40.2, 1.4, -42); g.closePath(); g.fill(); g.fillStyle = 'rgba(220,240,240,.7)'; ell(g, 3.2, -42, 0.5, 0.4); g.fill();
    line(g, [[3.6, -38.2], [5, -38.4]], P.skinD, 0.8);
    const hand = sit ? [7, -23] : [-1 - swingA, -19]; limb(g, [-1, -31], hand, 3.6, P.skin, mix(P.skin, '#ffffff', 0.35)); g.fillStyle = P.skinD; ell(g, hand[0], hand[1] + 0.5, 1.5, 1.5); g.fill();
    g.restore(); legs(true);
  }
  const FR = 12; // walk-cycle frames (12 = smooth legs at walking pace)

  // ------------------------------------------------------------------ beasts (side view, facing right)
  // shag:   a huge woolly hauler, long shaggy coat to the knees, spiral horns, beard; slow heavy walk
  // strider: a low scaly sand lizard, banded back, dorsal ridge, thick dragging tail; sprawling diagonal gait
  // trunker: a slender long-legged pack beast with a hump and a long drooping snout
  const SHAG = [{ fur: '#6a4c36', lit: '#a8845e', dark: '#3a281c', horn: '#d8cdb6' }, { fur: '#9a8c78', lit: '#d2c6b0', dark: '#5e5446', horn: '#e6dcc6' }, { fur: '#4a3e38', lit: '#7e6c60', dark: '#2a221e', horn: '#cfc4ae' }];
  const STRIDER = [{ skin: '#8a8462', lit: '#b8b088', dark: '#5a563e', belly: '#d6ccaa', band: '#6a5a3e' }, { skin: '#7a8a86', lit: '#a8bab2', dark: '#4e5a58', belly: '#d2d0bc', band: '#4e5e66' }];
  const TRUNKER = [{ hide: '#bca892', lit: '#e2d2bc', dark: '#86745e', spot: '#9a8470' }, { hide: '#a89a9c', lit: '#d2c6c8', dark: '#766a6e', spot: '#8a7c80' }];
  const BLANK = [['#8a2e26', '#e0b44a'], ['#2e5a7a', '#e6d6b0'], ['#5a6a3a', '#d8a848'], ['#6a3a6a', '#e0c890']];
  function load(g, L, x, y, w) { // blanket, bags and a bundle (or a sitting rider) on a saddle at (x, y)
    if (!L) return; const [c1, c2] = BLANK[L.blanket || 0];
    g.fillStyle = c1; g.beginPath(); g.moveTo(x - w, y + 1); g.quadraticCurveTo(x, y - 6, x + w, y + 1); g.lineTo(x + w + 1, y + 13); g.lineTo(x - w - 1, y + 13); g.closePath(); g.fill();
    g.fillStyle = c2; g.fillRect(x - w - 1, y + 10, w * 2 + 2, 1.8); g.fillRect(x - w, y + 6, w * 2, 1); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - w - 1, y + 11.8, w * 2 + 2, 1.2);
    if (L.bags) for (const dx of [-w * 0.55, w * 0.45]) { g.fillStyle = '#6a4a2c'; g.beginPath(); g.moveTo(x + dx - 4.5, y + 7); g.lineTo(x + dx + 4.5, y + 7); g.quadraticCurveTo(x + dx + 6, y + 15, x + dx + 3.5, y + 19); g.lineTo(x + dx - 3.5, y + 19); g.quadraticCurveTo(x + dx - 6, y + 15, x + dx - 4.5, y + 7); g.closePath(); g.fill(); g.fillStyle = '#8a6440'; g.fillRect(x + dx - 4.5, y + 7, 9, 4); g.fillStyle = '#c8a060'; ell(g, x + dx, y + 11, 0.9, 0.9); g.fill(); }
    if (L.rider) { g.save(); g.translate(x + 1, y + ({ trader: 9, nomad: 21, longhead: 18 })[L.rider]); person(g, L.rider, PEOPLE[L.rider][L.pal || 0], 0, true); g.restore(); }
    else if (L.bundle === 1) { g.fillStyle = lin(g, x - 9, y - 9, x + 9, y, ['#e2d6b6', '#bca880', '#8a7650']); ell(g, x, y - 3, 10, 5); g.fill(); line(g, [[x - 4, y - 8], [x - 4, y + 1]], '#6a5434', 1); line(g, [[x + 3, y - 8], [x + 3, y + 1]], '#6a5434', 1); }
    else if (L.bundle === 2) { for (const [dx, c] of [[-5, '#8a8a90'], [3, '#6e7078']]) { g.fillStyle = lin(g, x + dx - 3.5, 0, x + dx + 3.5, 0, [mix(c, '#ffffff', 0.4), c, mix(c, '#000000', 0.4)]); g.fillRect(x + dx - 3.5, y - 11, 7, 11); g.fillStyle = mix(c, '#ffffff', 0.3); ell(g, x + dx, y - 11, 3.5, 1.4); g.fill(); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x + dx - 3.5, y - 6, 7, 1.2); } }
    else if (L.bundle === 3) { g.fillStyle = '#7a5a3a'; g.beginPath(); g.moveTo(x - 10, y); g.lineTo(x - 7, y - 10); g.lineTo(x + 8, y - 10); g.lineTo(x + 10, y); g.closePath(); g.fill(); g.fillStyle = '#9a7650'; g.fillRect(x - 7, y - 10, 15, 3); line(g, [[x - 2, y - 10], [x - 1, y]], '#4a3420', 1); }
  }
  function shag(g, f, P, L, rest, pose) {
    const q = (pose && POSE[pose]) || {};
    const ph = f * TAU, bob = rest ? 0 : Math.abs(Math.sin(ph)) * 1.6;
    shadow(g, rest ? 46 : 44, 7, 4);
    const legX = [[-26, 1, 0], [22, 1, Math.PI], [-30, 0, Math.PI], [18, 0, 0]]; // [x, near, phase]: a diagonal walk
    const leg = (x, near, p0) => { if (rest) { g.fillStyle = near ? P.dark : mix(P.dark, '#000000', 0.25); ell(g, x + 8, -4, 10, 4.5); g.fill(); g.fillStyle = '#2a201a'; ell(g, x + 16, -2, 4, 2.4); g.fill(); return; }
      const p = ph + p0, fx = x + Math.sin(p) * 9, lift = Math.max(0, Math.cos(p)) * 4.5, top = [x, -34 + bob], ft = [fx, -lift], k = knee(top, ft, 18, 17, x > 0 ? 1 : -1), col = near ? P.fur : mix(P.fur, '#000000', 0.35);
      limb(g, top, k, 10, col); limb(g, k, ft, 8.5, col); g.fillStyle = near ? '#2a201a' : '#1c1612'; ell(g, ft[0] + 1, ft[1] - 1, 5.2, 2.6); g.fill(); g.fillStyle = 'rgba(255,240,220,.18)'; ell(g, ft[0] - 1, ft[1] - 2.4, 3, 0.8); g.fill(); };
    for (const [x, n, p] of legX) if (!n) leg(x, n, p);
    g.save(); g.translate(0, rest ? 22 : -bob);
    const sway = rest ? 0 : Math.sin(ph * 2) * 1.4;
    // tail tuft
    line(g, [[-44, -60], [-50 - (q.tail || 0) * 2.5, -52 - (q.tail || 0) * 1], [-49 - (q.tail || 0) * 6, -44 + sway - (q.tail || 0) * 3.5]], P.dark, 4);
    // the woolly body: one big mound, lit top-left, shaggy fringe hanging to the knees
    const body = () => { g.beginPath(); g.moveTo(-46, -50); g.quadraticCurveTo(-48, -78, -24, -84); g.quadraticCurveTo(-2, -92, 18, -84); g.quadraticCurveTo(38, -78, 40, -56); g.lineTo(40, -32);
      for (let i = 0; i <= 14; i++) { const x = 40 - i * 6.2, y = -30 + (i % 2 ? 6 : 0) + Math.sin(i * 1.7) * 2 + (i % 2 ? sway : -sway * 0.5); g.lineTo(x, y); } g.closePath(); };
    g.fillStyle = lin(g, -20, -92, 10, -26, [P.lit, P.fur, P.dark]); body(); g.fill();
    g.save(); body(); g.clip();
    for (let i = 0; i < 34; i++) { const x = -46 + (i * 37 % 88), y = -84 + ((i * 53) % 44), l = 10 + (i % 5) * 3; g.strokeStyle = i % 3 ? 'rgba(30,20,12,.22)' : 'rgba(255,240,215,.2)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y + l * 0.5, x - 1 + sway * 0.3, y + l); g.stroke(); }
    g.fillStyle = 'rgba(30,20,12,.22)'; ell(g, 0, -30, 46, 10); g.fill();
    g.restore();
    g.strokeStyle = 'rgba(255,244,222,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-45, -58); g.quadraticCurveTo(-44, -78, -24, -83); g.quadraticCurveTo(-4, -90, 12, -86); g.stroke();
    // head: low and heavy at the front, beard, small eye under a heavy brow, spiral horn curling back round the ear
    const nod = rest ? 0 : Math.sin(ph * 2 + 0.6) * 1.3;
    g.save(); g.translate(0, nod); g.translate(34, -44); g.rotate(q.head || 0); g.scale(1.3, 1.3); g.translate(-34, 44);
    g.fillStyle = lin(g, 34, -66, 58, -40, [P.lit, P.fur, P.dark]); g.beginPath(); g.moveTo(32, -66); g.quadraticCurveTo(48, -70, 56, -58); g.quadraticCurveTo(60, -50, 57, -44); g.quadraticCurveTo(52, -40, 46, -42); g.lineTo(44, -32); g.lineTo(40, -38); g.lineTo(37, -30); g.lineTo(34, -40); g.closePath(); g.fill();
    g.fillStyle = mix(P.dark, '#000000', 0.2); ell(g, 56.5, -47, 2.2, 1.6, 0.3); g.fill(); if (q.jaw) { g.fillStyle = P.fur; ell(g, 50, -38, 6, 3.4, 0.35); g.fill(); line(g, [[47, -41], [56, -43]], P.dark, 1.4); }
    if (q.blink) line(g, [[45, -55.6], [49, -55.8]], '#1c1410', 1.1); else { g.fillStyle = '#0e0a08'; ell(g, 47, -56, 1.5, 1.2); g.fill(); g.fillStyle = 'rgba(255,240,220,.6)'; ell(g, 46.6, -56.4, 0.5, 0.4); g.fill(); } line(g, [[43, -59], [50, -59.5]], P.dark, 2);
    // horn: a thick tapering spiral, ridged
    const H = []; for (let i = 0; i <= 26; i++) { const t = i / 26, a = -2.0 + t * 3.7, r = 12 - t * 6.5; H.push([40 + Math.cos(a) * r, -57 + Math.sin(a) * r * 0.95, 7.2 - t * 5]); }
    for (let i = 0; i < H.length - 1; i++) { const [x0, y0, w0] = H[i], [x1, y1] = H[i + 1]; g.strokeStyle = mix(P.horn, '#5a4e3c', 0.15 + 0.4 * (i / 26)); g.lineWidth = w0; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); if (i % 3 === 0) { g.strokeStyle = 'rgba(70,60,44,.45)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x0 - w0 * 0.4, y0 - w0 * 0.3); g.lineTo(x0 + w0 * 0.4, y0 + w0 * 0.3); g.stroke(); } }
    line(g, H.slice(0, 12).map(([x, y, w]) => [x - w * 0.25, y - w * 0.3]), 'rgba(255,252,240,.55)', 1.2);
    g.restore();
    load(g, L, -6, -88, 18);
    g.restore();
    for (const [x, n, p] of legX) if (n) leg(x, n, p);
  }
  function strider(g, f, P, L, rest, pose) {
    const q = (pose && POSE[pose]) || {};
    const ph = f * TAU;
    shadow(g, 48, 6, -6);
    const bob = rest ? 0 : Math.abs(Math.sin(ph)) * 1.2, Y = rest ? 10 : 0;
    const legs = [[-18, 1, 0], [20, 1, Math.PI], [-22, 0, Math.PI], [16, 0, 0]];
    const leg = (x, near, p0) => { const col = near ? P.skin : mix(P.skin, '#000000', 0.35);
      if (rest) { const ft = [x + 10, -1]; limb(g, [x, -12], ft, 6, col); g.fillStyle = mix(col, '#000000', 0.3); ell(g, ft[0] + 3, ft[1], 4, 1.8); g.fill(); return; }
      const p = ph + p0, ft = [x + Math.sin(p) * 10, -Math.max(0, Math.cos(p)) * 4], top = [x, -26 + bob], k = knee(top, ft, 12, 13, x > 0 ? -1 : 1);
      limb(g, top, k, 7.5, col); limb(g, k, ft, 6, col); g.fillStyle = mix(col, '#000000', 0.3); g.beginPath(); g.moveTo(ft[0] - 3, ft[1]); g.lineTo(ft[0] + 7, ft[1] + 0.5); g.lineTo(ft[0] + 6, ft[1] - 2); g.lineTo(ft[0] - 2, ft[1] - 3); g.closePath(); g.fill(); };
    for (const [x, n, p] of legs) if (!n) leg(x, n, p);
    g.save(); g.translate(0, Y - bob);
    const tw = rest ? -(q.tail || 0) * 9 : Math.sin(ph + 1) * 3;
    // tail: thick at the hip, tapering back and curling onto the sand
    g.fillStyle = lin(g, 0, -34, 0, -10, [P.lit, P.skin, P.dark]); g.beginPath(); g.moveTo(-26, -34); g.quadraticCurveTo(-56, -30, -76, -10 + tw); g.quadraticCurveTo(-82, -6 + tw, -86, -8 + tw); g.quadraticCurveTo(-60, -14, -26, -18); g.closePath(); g.fill();
    // body: a long barrel, pale belly, banded back
    const body = () => { g.beginPath(); g.moveTo(-30, -24); g.quadraticCurveTo(-32, -42, -10, -44); g.quadraticCurveTo(16, -46, 30, -38); g.quadraticCurveTo(36, -30, 30, -22); g.quadraticCurveTo(0, -14, -30, -24); g.closePath(); };
    g.fillStyle = lin(g, 0, -46, 0, -16, [P.lit, P.skin, P.dark]); body(); g.fill();
    g.save(); body(); g.clip(); g.fillStyle = P.belly; ell(g, 0, -15, 34, 7); g.fill(); g.fillStyle = 'rgba(60,50,36,.18)'; ell(g, 0, -20.5, 34, 2); g.fill();
    g.fillStyle = P.band; for (let i = 0; i < 6; i++) { const x = -24 + i * 10; g.beginPath(); g.moveTo(x, -48); g.quadraticCurveTo(x + 3, -38, x - 1, -30); g.lineTo(x + 3, -30); g.quadraticCurveTo(x + 7, -38, x + 5, -48); g.closePath(); g.globalAlpha = 0.55; g.fill(); g.globalAlpha = 1; }
    g.strokeStyle = 'rgba(40,36,24,.22)'; g.lineWidth = 0.8; for (let i = 0; i < 18; i++) { const x = -28 + (i % 9) * 7 + (i > 8 ? 3.5 : 0), y = i > 8 ? -27 : -33; g.beginPath(); g.arc(x, y, 2.6, 0.2, Math.PI - 0.2); g.stroke(); }
    g.restore();
    g.fillStyle = mix(P.dark, '#000000', 0.1); for (let i = 0; i < 9; i++) { const x = -28 + i * 6.5, y = -42.5 - Math.sin((i + 1) / 10 * Math.PI) * 2.5; g.beginPath(); g.moveTo(x - 2, y + 1); g.lineTo(x + 0.5, y - 3.5); g.lineTo(x + 3, y + 1); g.closePath(); g.fill(); }
    line(g, [[-30, -30], [-28, -40], [-10, -44.5], [12, -45]], 'rgba(255,250,228,.45)', 1.3);
    // head: short thick neck, a blunt heavy head with a brow ridge and two little horn knobs
    const nod = rest ? 2 : Math.sin(ph * 2) * 1.2;
    g.save(); g.translate(0, nod); g.translate(30, -34); g.rotate(q.head || 0); g.translate(-30, 34);
    g.fillStyle = lin(g, 0, -46, 0, -24, [P.lit, P.skin, P.dark]); g.beginPath(); g.moveTo(26, -42); g.quadraticCurveTo(38, -46, 50, -42); g.quadraticCurveTo(58, -38, 56, -31); g.quadraticCurveTo(50, -27, 40, -28); g.quadraticCurveTo(32, -26, 28, -24); g.closePath(); g.fill();
    g.fillStyle = P.belly; g.beginPath(); g.moveTo(32, -27.5); g.quadraticCurveTo(44, -26, 55, -32); g.quadraticCurveTo(50, -28, 40, -27.2); g.closePath(); g.fill();
    if (q.jaw) { g.fillStyle = '#5a2e24'; g.beginPath(); g.moveTo(38, -32.5); g.lineTo(55, -33); g.lineTo(52, -29); g.closePath(); g.fill(); } else line(g, [[37, -32.5], [55, -33.2]], 'rgba(30,24,16,.55)', 1);
    g.fillStyle = mix(P.dark, '#000000', 0.15); g.beginPath(); g.moveTo(40, -43); g.lineTo(42, -48); g.lineTo(44, -43); g.closePath(); g.fill(); g.beginPath(); g.moveTo(35, -43.5); g.lineTo(36.6, -47); g.lineTo(38, -43.5); g.closePath(); g.fill();
    if (q.blink) line(g, [[44, -38.3], [48, -38.6]], '#2a2416', 1.2); else { g.fillStyle = '#1e1a0e'; ell(g, 46, -38.5, 1.7, 1.3); g.fill(); g.fillStyle = '#d8b040'; ell(g, 46.3, -38.6, 0.7, 0.6); g.fill(); } line(g, [[42.5, -41], [49.5, -40.6]], P.dark, 1.6);
    line(g, [[28, -42], [40, -45], [51, -42.5]], 'rgba(255,250,228,.5)', 1.1);
    if (L && L.reins) line(g, [[44, -31], [30, -40], (L.rider ? [8, -60] : [-4, -50])], '#3a2a1c', 0.9);
    g.restore();
    load(g, L, -2, -54, 15);
    g.restore();
    for (const [x, n, p] of legs) if (n) leg(x, n, p);
  }
  function trunker(g, f, P, L, rest) {
    const ph = f * TAU;
    shadow(g, 30, 5, 4);
    const bob = rest ? 0 : Math.abs(Math.cos(ph)) * 1.4;
    const legs = [[-14, 1, 0], [14, 1, Math.PI], [-17, 0, Math.PI], [11, 0, 0]];
    const leg = (x, near, p0) => { const col = near ? P.hide : mix(P.hide, '#000000', 0.32);
      if (rest) { g.fillStyle = col; ell(g, x + 6, -4, 9, 3.4); g.fill(); return; }
      const p = ph + p0, ft = [x + Math.sin(p) * 9, -Math.max(0, Math.cos(p)) * 4.5], top = [x, -42 + bob], k = knee(top, ft, 21, 21, x > 0 ? -1 : 1);
      limb(g, top, k, 5.4, col); limb(g, k, ft, 4, col); g.fillStyle = mix(col, '#000000', 0.45); ell(g, ft[0] + 0.5, ft[1] - 1.5, 2.6, 2.2); g.fill(); };
    for (const [x, n, p] of legs) if (!n) leg(x, n, p);
    g.save(); g.translate(0, rest ? 30 : -bob);
    line(g, [[-22, -52], [-27, -46], [-26, -40 + Math.sin(ph) * 1.5]], P.dark, 1.8);
    // body with a high hump over the shoulders, spotted flank
    const body = () => { g.beginPath(); g.moveTo(-24, -44); g.quadraticCurveTo(-26, -58, -12, -58); g.quadraticCurveTo(2, -74, 14, -60); g.quadraticCurveTo(22, -56, 22, -46); g.quadraticCurveTo(16, -38, 0, -39); g.quadraticCurveTo(-16, -38, -24, -44); g.closePath(); };
    g.fillStyle = lin(g, 0, -72, 0, -38, [P.lit, P.hide, P.dark]); body(); g.fill();
    g.save(); body(); g.clip(); g.fillStyle = P.spot; for (const [x, y, r] of [[-16, -50, 3], [-8, -46, 2.2], [4, -50, 2.8], [12, -45, 2], [-2, -56, 2], [16, -52, 1.8]]) { ell(g, x, y, r * 1.3, r); g.fill(); } g.fillStyle = 'rgba(40,30,20,.16)'; ell(g, 0, -39, 26, 4); g.fill(); g.restore();
    line(g, [[-25, -48], [-20, -57], [-12, -58], [0, -69], [8, -68]], 'rgba(255,250,240,.55)', 1.3);
    // neck rising, head tipped down, long soft snout drooping and swaying
    const nod = rest ? 4 : Math.sin(ph * 2) * 1.5, sn = rest ? 0 : Math.sin(ph + 0.8) * 2;
    g.fillStyle = lin(g, 16, -70, 30, -44, [P.lit, P.hide, P.dark]); g.beginPath(); g.moveTo(14, -58); g.quadraticCurveTo(24, -66, 30, -70 + nod); g.lineTo(34, -64 + nod); g.quadraticCurveTo(28, -54, 22, -46); g.closePath(); g.fill();
    g.save(); g.translate(0, nod);
    g.fillStyle = lin(g, 26, -76, 40, -60, [P.lit, P.hide, P.dark]); ell(g, 33, -68, 7, 5.5, 0.2); g.fill();
    g.strokeStyle = P.hide; g.lineWidth = 4.2; g.beginPath(); g.moveTo(38, -66); g.quadraticCurveTo(46, -62, 45 + sn * 0.4, -52 + Math.abs(sn) * 0.3); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(45 + sn * 0.4, -53); g.quadraticCurveTo(45 + sn, -46, 42 + sn, -43); g.stroke();
    g.strokeStyle = 'rgba(40,30,20,.3)'; g.lineWidth = 0.7; for (let i = 0; i < 5; i++) { const t = i / 5, x = 40 + t * 6 + sn * t * 0.6, y = -64 + t * 16; g.beginPath(); g.moveTo(x - 2, y); g.lineTo(x + 2, y + 0.6); g.stroke(); }
    g.fillStyle = P.dark; ell(g, 28.5, -73, 3.2, 1.8, -0.6); g.fill(); g.fillStyle = '#120e0a'; ell(g, 34.5, -70, 1.2, 1); g.fill(); g.fillStyle = 'rgba(255,250,240,.6)'; ell(g, 34.2, -70.3, 0.4, 0.35); g.fill();
    g.restore();
    load(g, L, -4, -70, 13);
    g.restore();
    for (const [x, n, p] of legs) if (n) leg(x, n, p);
  }
  const BEASTS = { shag: { fn: shag, pal: SHAG, w: 140, h: 152 }, strider: { fn: strider, pal: STRIDER, w: 190, h: 120 }, trunker: { fn: trunker, pal: TRUNKER, w: 110, h: 130 } };
  // flipbook for one dressed beast: kind, palette index, load {rider, pal, blanket, bags, bundle, reins}
  function beastFrames(cache, kind, pal, L) { const key = kind + pal + JSON.stringify(L || 0); if (cache.has(key)) return cache.get(key); const B = BEASTS[kind]; const fr = Array.from({ length: FR }, (_, i) => stand(B.w, B.h, (g) => B.fn(g, i / FR, B.pal[pal], L, false))); cache.set(key, fr); return fr; }
  function beastRest(kind, pal, L, pose) { const B = BEASTS[kind]; return stand(B.w, B.h, (g) => B.fn(g, 0, B.pal[pal], L, true, pose)); }
  // idle poses: what changes about the head, eye, jaw and tail
  const POSE = { blink: { blink: 1 }, chew: { jaw: 1 }, up1: { head: -0.11 }, up2: { head: -0.24 }, low1: { head: 0.09 }, low2: { head: 0.19 }, tail1: { tail: 1 }, tail2: { tail: 2 } };

  // ------------------------------------------------------------------ dwellings
  // whitewashed domed hovels (clay walls, sand-scoured bases, round doors, deep window holes, a moisture mast with
  // ring fins) and hide tents stretched over the rib bones of some huge dead beast
  const CLAY = { lit: '#fbf8f0', mid: '#e6ddcd', dark: '#b6a892', deep: '#8e8070' };
  function dome(g, x, y, rx, h, opt = {}) {
    // drum wall + dome cap in one silhouette, shaded round its form; a darker sand-scoured base band
    const P = () => { g.beginPath(); g.moveTo(x - rx, y); g.lineTo(x - rx, y - h * 0.32); g.bezierCurveTo(x - rx, y - h * 1.08, x + rx, y - h * 1.08, x + rx, y - h * 0.32); g.lineTo(x + rx, y); g.quadraticCurveTo(x, y + rx * 0.16, x - rx, y); g.closePath(); };
    g.fillStyle = lin(g, x - rx, 0, x + rx, 0, [CLAY.lit, CLAY.mid, CLAY.dark]); P(); g.fill();
    g.save(); P(); g.clip();
    const T = g.createRadialGradient(x - rx * 0.4, y - h * 0.85, 2, x - rx * 0.2, y - h * 0.6, rx * 1.2); T.addColorStop(0, 'rgba(255,255,252,.75)'); T.addColorStop(1, 'rgba(255,255,252,0)'); g.fillStyle = T; g.fillRect(x - rx, y - h * 1.1, rx * 2, h * 1.1);
    g.fillStyle = 'rgba(170,140,110,.22)'; g.beginPath(); g.moveTo(x - rx - 2, y - h * 0.1); g.quadraticCurveTo(x, y - h * 0.18 + rx * 0.14, x + rx + 2, y - h * 0.1); g.lineTo(x + rx + 2, y + 8); g.lineTo(x - rx - 2, y + 8); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(140,124,104,.38)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - rx, y - h * 0.32); g.quadraticCurveTo(x, y - h * 0.32 + rx * 0.2, x + rx, y - h * 0.32); g.stroke();
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x - rx + 1, y - h * 0.34); g.bezierCurveTo(x - rx + 1, y - h * 0.9, x - rx * 0.2, y - h * 0.86, x, y - h * 0.86); g.stroke();
    if (opt.door) { const [dx, dw, dh] = opt.door; // round-topped door: a dark opening with the inner wall lit at its edge and a step
      g.fillStyle = CLAY.deep; g.beginPath(); g.moveTo(x + dx - dw - 2, y + 1); g.lineTo(x + dx - dw - 2, y - dh + dw); g.arc(x + dx, y - dh + dw, dw + 2, Math.PI, 0); g.lineTo(x + dx + dw + 2, y + 1); g.closePath(); g.fill();
      g.fillStyle = '#2a201c'; g.beginPath(); g.moveTo(x + dx - dw, y); g.lineTo(x + dx - dw, y - dh + dw); g.arc(x + dx, y - dh + dw, dw, Math.PI, 0); g.lineTo(x + dx + dw, y); g.closePath(); g.fill();
      g.fillStyle = '#6a5a50'; g.beginPath(); g.moveTo(x + dx + dw, y); g.lineTo(x + dx + dw, y - dh + dw); g.arc(x + dx, y - dh + dw, dw, 0, -0.5, true); g.lineTo(x + dx + dw * 0.55, y); g.closePath(); g.fill();
      g.fillStyle = CLAY.mid; g.fillRect(x + dx - dw - 3, y - 1, dw * 2 + 6, 3); g.fillStyle = CLAY.dark; g.fillRect(x + dx - dw - 3, y + 1.4, dw * 2 + 6, 1.2); }
    for (const [wx, wy, wr] of opt.win || []) { g.fillStyle = CLAY.deep; ell(g, x + wx, y + wy, wr + 1.4, wr + 1.2); g.fill(); g.fillStyle = '#241c18'; ell(g, x + wx + 0.6, y + wy + 0.4, wr, wr * 0.9); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(x + wx, y + wy, wr + 1.3, Math.PI * 1.05, Math.PI * 1.6); g.lineWidth = 0.9; g.strokeStyle = 'rgba(255,255,255,.6)'; g.stroke(); }
  }
  function mast(g, x, y, h) { // moisture mast: a slim pole on a footed base, ring fins, a cap
    g.fillStyle = '#7a7c84'; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x - 2, y - 6); g.lineTo(x + 2, y - 6); g.lineTo(x + 5, y); g.closePath(); g.fill();
    g.fillStyle = lin(g, x - 2, 0, x + 2, 0, ['#d8dae0', '#9a9ca6', '#5a5c66']); g.fillRect(x - 1.8, y - h, 3.6, h - 4);
    for (const [fy, fw] of [[0.42, 7], [0.58, 9], [0.74, 7]]) { const yy = y - h * fy; g.fillStyle = lin(g, x - fw, 0, x + fw, 0, ['#e6e8ee', '#a2a4ae', '#60626c']); ell(g, x, yy, fw, 2.2); g.fill(); g.fillStyle = 'rgba(40,40,50,.35)'; ell(g, x, yy + 1.2, fw, 1.2); g.fill(); }
    g.fillStyle = '#c8cad2'; ell(g, x, y - h, 3.6, 1.6); g.fill(); g.fillStyle = '#5a5c66'; g.fillRect(x - 0.6, y - h - 7, 1.2, 7); g.fillStyle = '#e0503a'; ell(g, x, y - h - 7.5, 1.4, 1.4); g.fill();
  }
  function barrel(g, x, y, c = '#8a7e70') { g.fillStyle = lin(g, x - 5, 0, x + 5, 0, [mix(c, '#ffffff', 0.35), c, mix(c, '#000000', 0.4)]); g.fillRect(x - 5, y - 12, 10, 12); g.fillStyle = mix(c, '#ffffff', 0.25); ell(g, x, y - 12, 5, 1.8); g.fill(); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 5, y - 8, 10, 1.2); g.fillRect(x - 5, y - 3.5, 10, 1.2); g.fillStyle = SH + '.25)'; ell(g, x + 4, y + 1, 7, 2); g.fill(); }
  const HOVELS = () => [
    stand(150, 120, (g) => { shadow(g, 52, 9, 6); mast(g, 46, 2, 70); dome(g, -6, 0, 42, 64, { door: [4, 8, 26], win: [[-26, -32, 3.2], [26, -36, 2.6]] }); barrel(g, -50, 4); barrel(g, -40, 7, '#7a6a5a'); }),
    stand(170, 110, (g) => { shadow(g, 64, 9, 4); dome(g, 30, -6, 26, 40, { win: [[10, -24, 2.4]] }); dome(g, -14, 0, 40, 58, { door: [10, 8, 24], win: [[-24, -28, 3]] }); g.fillStyle = CLAY.mid; g.fillRect(16, -14, 14, 14); g.fillStyle = CLAY.dark; g.fillRect(24, -14, 6, 14); for (const x of [-62, -54]) barrel(g, x, 6, '#6e7682'); }),
    stand(170, 120, (g) => { shadow(g, 62, 9, 6);
      // a flat-roofed block with an arched gate beside a dome, a dish antenna on the roof
      g.fillStyle = lin(g, 0, 0, 60, 0, [CLAY.lit, CLAY.mid, CLAY.dark]); g.beginPath(); g.moveTo(8, 2); g.lineTo(8, -40); g.quadraticCurveTo(34, -44, 62, -40); g.lineTo(62, 2); g.closePath(); g.fill();
      g.fillStyle = CLAY.dark; g.beginPath(); g.moveTo(8, -40); g.quadraticCurveTo(34, -44, 62, -40); g.lineTo(58, -46); g.quadraticCurveTo(34, -49, 12, -46); g.closePath(); g.fill(); g.fillStyle = CLAY.lit; g.beginPath(); g.moveTo(12, -46); g.quadraticCurveTo(34, -49, 58, -46); g.lineTo(56, -47.5); g.quadraticCurveTo(34, -51, 14, -47.5); g.closePath(); g.fill();
      g.fillStyle = '#2a201c'; g.beginPath(); g.moveTo(28, 2); g.lineTo(28, -18); g.arc(37, -18, 9, Math.PI, 0); g.lineTo(46, 2); g.closePath(); g.fill(); g.fillStyle = '#6a5a50'; g.fillRect(43, -18, 3, 20);
      g.fillStyle = 'rgba(170,140,110,.22)'; g.fillRect(8, -6, 54, 8);
      g.strokeStyle = '#6a6c76'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(50, -47); g.lineTo(50, -58); g.stroke(); g.fillStyle = lin(g, 42, -66, 58, -56, ['#e8eaf0', '#9a9ca6']); ell(g, 50, -61, 8, 4, -0.5); g.fill(); g.fillStyle = '#5a5c66'; ell(g, 51, -60, 2, 1, -0.5); g.fill();
      dome(g, -24, 0, 36, 56, { door: [-2, 7, 22], win: [[-20, -30, 2.8]] }); }),
    stand(140, 110, (g) => { shadow(g, 46, 8, 4); dome(g, 0, 0, 36, 50, { door: [-8, 7, 22], win: [[16, -26, 2.6]] }); mast(g, -46, 2, 56); g.fillStyle = '#8a5a3a'; g.beginPath(); g.moveTo(14, -4); g.lineTo(34, -4); g.lineTo(38, 4); g.lineTo(10, 4); g.closePath(); g.fill(); barrel(g, 46, 6, '#7a6a5a'); })
  ];
  // hide tent over curved rib bones: patched hides, an open dark front, the rib tips standing proud of the roof
  function ribTent(hides, seed) {
    return stand(160, 110, (g) => { let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      shadow(g, 56, 9, 6);
      const ribs = [-40, -20, 0, 20, 40];
      const roof = () => { g.beginPath(); g.moveTo(-50, 0); g.quadraticCurveTo(-52, -46, -20, -56); g.quadraticCurveTo(10, -64, 36, -52); g.quadraticCurveTo(54, -40, 50, 0); g.closePath(); };
      g.save(); roof(); g.clip();
      for (let i = 0; i < 9; i++) { const x = -54 + i * 13, c = hides[i % hides.length]; g.fillStyle = lin(g, x, -60, x + 14, 0, [mix(c, '#ffffff', 0.18), c, mix(c, '#1a1008', 0.4)]); g.beginPath(); g.moveTo(x, 4); g.lineTo(x - 2 + r() * 4, -66); g.lineTo(x + 15 + r() * 3, -66); g.lineTo(x + 14, 4); g.closePath(); g.fill(); g.strokeStyle = 'rgba(40,24,14,.4)'; g.lineWidth = 0.8; g.setLineDash([2, 2]); g.beginPath(); g.moveTo(x + 14, 4); g.lineTo(x + 15, -66); g.stroke(); g.setLineDash([]); }
      g.fillStyle = 'rgba(30,18,10,.32)'; g.beginPath(); g.moveTo(10, -60); g.quadraticCurveTo(54, -40, 50, 2); g.lineTo(60, 2); g.lineTo(60, -70); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,240,220,.16)'; g.beginPath(); g.moveTo(-50, 0); g.quadraticCurveTo(-52, -46, -20, -56); g.lineTo(-20, -40); g.quadraticCurveTo(-40, -34, -40, 0); g.closePath(); g.fill();
      g.restore();
      // the open front: dark interior, a hide flap pinned back, a lit rug at the threshold
      g.fillStyle = '#1e1410'; g.beginPath(); g.moveTo(-14, 1); g.quadraticCurveTo(-14, -30, 2, -34); g.quadraticCurveTo(18, -30, 18, 1); g.closePath(); g.fill();
      g.fillStyle = mix(hides[1], '#1a1008', 0.2); g.beginPath(); g.moveTo(18, 1); g.quadraticCurveTo(18, -30, 2, -34); g.quadraticCurveTo(14, -20, 28, 2); g.closePath(); g.fill();
      g.fillStyle = '#8a2e26'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(14, 0); g.lineTo(16, 5); g.lineTo(-12, 5); g.closePath(); g.fill(); g.fillStyle = '#e0b44a'; g.fillRect(-9, 2, 22, 1);
      // ribs: ivory bones arching over, tips sticking out above
      for (const x of ribs) { const top = -58 - Math.cos(x / 50 * 1.3) * 6; g.strokeStyle = '#d8ccb2'; g.lineWidth = 4; g.beginPath(); g.moveTo(x * 1.08, 2); g.quadraticCurveTo(x * 1.2, top * 0.6, x * 0.7 - 4, top - 8); g.stroke(); g.strokeStyle = 'rgba(255,252,240,.7)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x * 1.08 - 1.4, 1); g.quadraticCurveTo(x * 1.2 - 1.4, top * 0.6, x * 0.7 - 5, top - 7); g.stroke(); g.fillStyle = '#efe6d2'; ell(g, x * 0.7 - 4, top - 8, 2.6, 2.2); g.fill(); }
      g.strokeStyle = '#5a4030'; g.lineWidth = 1; for (const [x0, x1] of [[-48, -66], [48, 66]]) { g.beginPath(); g.moveTo(x0, -26); g.lineTo(x1, 4); g.stroke(); g.fillStyle = '#4a3018'; g.fillRect(x1 - 1, 1, 2, 5); }
    });
  }
  // a cluster of three cloth pods on bent poles, patched sail-cloth, a lamp on a pole
  function podTent(cols) {
    return stand(160, 110, (g) => { shadow(g, 56, 8, 4);
      const pod = (x, rx, h, c) => { g.fillStyle = lin(g, x - rx, 0, x + rx, 0, [mix(c, '#ffffff', 0.3), c, mix(c, '#1a1410', 0.45)]); g.beginPath(); g.moveTo(x - rx, 0); g.quadraticCurveTo(x - rx * 1.05, -h * 0.8, x - 2, -h); g.quadraticCurveTo(x + 2, -h - 2, x + 3, -h + 1); g.quadraticCurveTo(x + rx * 1.05, -h * 0.75, x + rx, 0); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(40,30,20,.28)'; g.lineWidth = 1; for (const k of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(x - 1, -h + 1); g.quadraticCurveTo(x + rx * k * 0.9, -h * 0.5, x + rx * k * 1.05, 0); g.stroke(); }
        g.strokeStyle = 'rgba(255,250,240,.4)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - rx + 1, -1); g.quadraticCurveTo(x - rx, -h * 0.8, x - 3, -h + 1); g.stroke(); line(g, [[x - 1, -h], [x - 1, -h - 6]], '#5a4a3a', 1.4); };
      pod(30, 22, 52, cols[2]); pod(-32, 24, 58, cols[1]); pod(0, 30, 74, cols[0]);
      g.fillStyle = '#1e1410'; g.beginPath(); g.moveTo(-8, 1); g.quadraticCurveTo(-9, -24, 1, -30); g.quadraticCurveTo(11, -24, 10, 1); g.closePath(); g.fill(); g.fillStyle = mix(cols[0], '#000000', 0.25); g.beginPath(); g.moveTo(10, 1); g.quadraticCurveTo(11, -24, 1, -30); g.quadraticCurveTo(10, -16, 20, 1); g.closePath(); g.fill();
      line(g, [[-58, 2], [-58, -46]], '#5a4a3a', 1.6); g.fillStyle = '#4a3a2a'; g.fillRect(-60, -48, 6, 3); g.fillStyle = '#f0c060'; ell(g, -55, -43, 2.4, 3); g.fill(); g.fillStyle = 'rgba(255,220,150,.35)'; ell(g, -55, -43, 4.2, 5); g.fill();
      g.fillStyle = '#2e5a7a'; g.beginPath(); g.moveTo(-6, 0); g.lineTo(16, 0); g.lineTo(18, 5); g.lineTo(-8, 5); g.closePath(); g.fill(); g.fillStyle = '#e6d6b0'; g.fillRect(-5, 2, 20, 1);
    });
  }
  const TENTS = () => [ribTent(['#8a5a3a', '#a8744a', '#6e4a32', '#b08a5c'], 7), ribTent(['#7a6a58', '#9a8670', '#5e5246', '#b4a084'], 11), podTent(['#c8b08a', '#8a4a32', '#5a6a7a']), podTent(['#a89c84', '#6a7a5a', '#a8603a'])];

  // ------------------------------------------------------------------ alien desert plants
  // bulb: fleshy stalks with swollen amber water-bulbs. spire: twisted ridged horns. tube: hollow pipes with rosy
  // rims. rosette: fat blue-violet blades with red tips and a seed stalk. fan: a dry rust fan of thin blades.
  function plant(kind, seed) {
    let s = seed * 9301 + 49297; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    if (kind === 'bulb') return stand(80, 90, (g) => { shadow(g, 20, 5, 2); const n = 5 + ((r() * 3) | 0), S = [];
      for (let i = 0; i < n; i++) S.push([(i - (n - 1) / 2) * 6 + (r() - 0.5) * 4, 28 + r() * 34, (i - (n - 1) / 2) * 0.12 + (r() - 0.5) * 0.15]); S.sort((a, b) => a[1] - b[1]);
      g.fillStyle = lin(g, -12, 0, 12, 0, ['#7e9a8e', '#5a7466', '#3a4e44']); ell(g, 0, -4, 14, 6); g.fill();
      for (const [x, h, a] of S) { const tx = x + Math.sin(a) * h, ty = -h; g.strokeStyle = '#4e6a5c'; g.lineWidth = 4.2; g.beginPath(); g.moveTo(x * 0.5, -4); g.quadraticCurveTo(x * 0.9, -h * 0.5, tx, ty); g.stroke(); g.strokeStyle = 'rgba(200,230,214,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x * 0.5 - 1.2, -4); g.quadraticCurveTo(x * 0.9 - 1.2, -h * 0.5, tx - 1.2, ty); g.stroke();
        const R = 4.5 + r() * 2.5, B = g.createRadialGradient(tx - R * 0.35, ty - R * 0.9, 0.5, tx, ty - R * 0.5, R * 1.2); B.addColorStop(0, '#ffe6a8'); B.addColorStop(0.5, '#f0a040'); B.addColorStop(1, '#a85220'); g.fillStyle = B; ell(g, tx, ty - R * 0.6, R * 0.85, R); g.fill(); g.fillStyle = 'rgba(255,255,240,.8)'; ell(g, tx - R * 0.3, ty - R * 1.05, R * 0.22, R * 0.3); g.fill(); } });
    if (kind === 'spire') return stand(70, 110, (g) => { shadow(g, 16, 5, 2);
      for (const [x, h, w, c] of [[-10, 52 + r() * 12, 7, '#7a6a8a'], [9, 40 + r() * 10, 6, '#8a7a96'], [0, 74 + r() * 16, 10, '#9a88a8']]) {
        const N = 16, L = [], R = []; for (let i = 0; i <= N; i++) { const t = i / N, ww = w * (1 - t * 0.92), bx = x + Math.sin(t * 5 + x) * 2.2 * t; L.push([bx - ww, -t * h]); R.push([bx + ww, -t * h]); }
        g.fillStyle = lin(g, x - w, 0, x + w, 0, [mix(c, '#ffffff', 0.35), c, mix(c, '#1a1420', 0.5)]); g.beginPath(); L.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); for (let i = N; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); g.fill();
        g.save(); g.clip(); g.strokeStyle = 'rgba(30,20,40,.35)'; g.lineWidth = 1.1; for (let i = 1; i < 12; i++) { const t = i / 12, y = -t * h, ww = w * (1 - t * 0.92); g.beginPath(); g.moveTo(x - ww - 2, y + 3); g.quadraticCurveTo(x, y - 1, x + ww + 2, y - 4); g.stroke(); } g.restore();
        g.fillStyle = '#e6d4f0'; ell(g, x + Math.sin(5 + x) * 2.2, -h - 1, 1.6, 2); g.fill(); } });
    if (kind === 'tube') return stand(84, 84, (g) => { shadow(g, 22, 5, 2); const T = [];
      for (let i = 0; i < 7; i++) T.push([(r() - 0.5) * 34, 18 + r() * 38, 4 + r() * 2.5, (r() - 0.5) * 0.3]); T.sort((a, b) => b[1] - a[1] || a[0] - b[0]);
      for (const [x, h, w, a] of T) { const tx = x + Math.sin(a) * h; g.fillStyle = lin(g, x - w, 0, x + w, 0, ['#b8c8b0', '#7e9478', '#4a5e46']); g.beginPath(); g.moveTo(x - w, 0); g.lineTo(tx - w * 0.9, -h); g.lineTo(tx + w * 0.9, -h); g.lineTo(x + w, 0); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(40,56,38,.3)'; g.lineWidth = 0.8; for (let k = 1; k < 4; k++) { const y = -h * k / 4; g.beginPath(); g.moveTo(x + (tx - x) * k / 4 - w * 0.9, y); g.lineTo(x + (tx - x) * k / 4 + w * 0.9, y + 1); g.stroke(); }
        g.fillStyle = '#d8708a'; ell(g, tx, -h, w * 1.05, w * 0.45); g.fill(); g.fillStyle = '#3a1a24'; ell(g, tx + 0.3, -h + 0.3, w * 0.6, w * 0.25); g.fill(); g.fillStyle = 'rgba(255,220,230,.6)'; ell(g, tx - w * 0.5, -h - 0.4, w * 0.35, w * 0.15); g.fill(); } });
    if (kind === 'rosette') return stand(90, 100, (g) => { shadow(g, 24, 6, 2);
      line(g, [[2, -10], [4, -50], [6, -76]], '#6a5a4a', 2.2); for (let i = 0; i < 6; i++) { const y = -52 - i * 4.4, sd = i % 2 ? 1 : -1; g.fillStyle = i % 2 ? '#c8503a' : '#e07a4a'; ell(g, 5 + sd * 3.5, y, 2.6, 2); g.fill(); }
      const B = []; for (let i = 0; i < 13; i++) B.push((i / 12 - 0.5) * 2.7 + (r() - 0.5) * 0.15); B.sort((a, b) => Math.abs(b) - Math.abs(a));
      for (const a of B) { const L = 24 + (1 - Math.abs(a) / 1.4) * 14 + r() * 4, tip = [Math.sin(a) * L, -Math.cos(a) * L * 0.8 - 4], w = 4.5, nx = Math.cos(a) * w, ny = Math.sin(a) * w * 0.8;
        g.fillStyle = Math.sin(a) > 0 ? '#4e5e78' : '#7a8cac'; g.beginPath(); g.moveTo(-nx, -4 - ny); g.quadraticCurveTo(tip[0] * 0.5 - nx * 1.2, tip[1] * 0.5 - ny, tip[0], tip[1]); g.quadraticCurveTo(tip[0] * 0.5 + nx * 1.2, tip[1] * 0.5 + ny, nx, -4 + ny); g.closePath(); g.fill();
        line(g, [[0, -4], [tip[0] * 0.55, tip[1] * 0.55 - 1], tip], 'rgba(220,230,250,.35)', 0.9); g.fillStyle = '#c0403a'; ell(g, tip[0], tip[1], 1.6, 1.6); g.fill(); } });
    // grass: a dry golden tussock with seed heads
    if (kind === 'grass') return stand(80, 64, (g) => { shadow(g, 20, 4, 2);
      for (let i = 0; i < 26; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 1.9, L = 16 + r() * 22, bx = (r() - 0.5) * 12, tx = bx + Math.cos(a) * L, ty = Math.sin(a) * L; g.strokeStyle = ['#c8a050', '#e0c070', '#a8803c', '#f0d890'][i % 4]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(bx, -1); g.quadraticCurveTo(bx + (tx - bx) * 0.3, ty * 0.7, tx, ty); g.stroke(); if (i % 5 === 0) { g.fillStyle = '#f4e2b0'; ell(g, tx, ty - 2, 1.4, 3.2, a + Math.PI / 2); g.fill(); } }
      g.fillStyle = '#8a6a34'; ell(g, 0, -1, 7, 2.2); g.fill(); });
    // thorn: a round, wiry thorn bush, grey-violet twigs, a scatter of tiny pink flowers
    if (kind === 'thorn') return stand(96, 72, (g) => { shadow(g, 26, 6, 2);
      g.fillStyle = 'rgba(90,70,96,.55)'; ell(g, 0, -20, 28, 18); g.fill(); g.fillStyle = 'rgba(150,130,160,.4)'; ell(g, -6, -26, 20, 12); g.fill();
      for (let i = 0; i < 34; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.6, L = 12 + r() * 20, tx = Math.cos(a) * L * 1.2, ty = -18 + Math.sin(a) * L * 0.8 + 10; g.strokeStyle = i % 3 ? '#6a5a70' : '#a898b0'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -2); g.lineTo(tx * 0.5 + (r() - 0.5) * 6, ty * 0.6); g.lineTo(tx, ty); g.stroke(); }
      for (let i = 0; i < 14; i++) { const x = (r() - 0.5) * 48, y = -12 - r() * 26; g.fillStyle = i % 2 ? '#f0a0c0' : '#ffd0e0'; ell(g, x, y, 1.8, 1.6); g.fill(); } });
    // bloom: a low mat of fleshy leaves with big pale-gold star flowers opening after rain
    if (kind === 'bloom') return stand(84, 50, (g) => { shadow(g, 22, 4, 2);
      for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, x = Math.cos(a) * 16, y = -4 + Math.sin(a) * 5; g.fillStyle = Math.sin(a) < 0 ? '#4e7a6a' : '#6a9a84'; ell(g, x * 0.8, y, 6, 3, a); g.fill(); }
      for (const [x, y, R] of [[-9, -9, 6], [8, -8, 5.5], [0, -14, 6.5], [13, -3, 4.5]]) { for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + x; g.fillStyle = k % 2 ? '#f6d880' : '#fff0b8'; ell(g, x + Math.cos(a) * R * 0.6, y + Math.sin(a) * R * 0.4, R * 0.55, R * 0.28, a); g.fill(); } g.fillStyle = '#d0682a'; ell(g, x, y, 1.8, 1.4); g.fill(); } });
    return stand(80, 70, (g) => { shadow(g, 18, 5, 2); // fan
      for (let i = 0; i < 18; i++) { const a = -Math.PI / 2 + (i / 17 - 0.5) * 2.2 + (r() - 0.5) * 0.1, L = 22 + r() * 18, tx = Math.cos(a) * L, ty = Math.sin(a) * L * 0.95; g.strokeStyle = i % 3 ? '#b8683a' : '#d89058'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(tx * 0.4, ty * 0.6, tx, ty); g.stroke(); if (i % 4 === 0) { g.fillStyle = '#f0d8a0'; ell(g, tx, ty, 1.6, 2.4, a + Math.PI / 2); g.fill(); } }
      g.fillStyle = '#6a4028'; ell(g, 0, -2, 5, 2.4); g.fill(); });
  }
  const PLANTS = () => ({ shrub: plant('rosette', 3), scrub: plant('fan', 8), barrel: plant('bulb', 5), pear: plant('tube', 6), saguaro: plant('spire', 9), bulb2: plant('bulb', 12), tube2: plant('tube', 14), grass: plant('grass', 21), grass2: plant('grass', 22), thorn: plant('thorn', 23), thorn2: plant('thorn', 24), bloom: plant('bloom', 25), rosette2: plant('rosette', 15) });

  // ------------------------------------------------------------------ leathery crested fliers (seen from above)
  // body, long crested skull and toothed beak, membrane wings on a long finger spar with a scalloped trailing edge,
  // a diamond tail vane. Drawn facing +x; flap = -1..1 (wing tips sweep forward/back and the span breathes).
  const FLYER = [{ top: '#8a4a32', mid: '#b86a42', lit: '#e0a070', web: 'rgba(200,110,70,.88)', crest: '#d84a30' }, { top: '#4e5a6a', mid: '#6e7e90', lit: '#a8b8c8', web: 'rgba(120,140,160,.88)', crest: '#e0b040' }];
  function flyer(g, P, flap, shade) {
    const span = 1 - Math.abs(flap) * 0.22, sweep = flap * 4;
    const col = (c) => shade || c;
    for (const sd of [-1, 1]) { const tip = [-6 + sweep, sd * 34 * span], el = [2, sd * 10], wr = [-1 + sweep * 0.5, sd * 22 * span];
      g.fillStyle = col(P.web); g.beginPath(); g.moveTo(5, sd * 3); g.lineTo(el[0], el[1]); g.lineTo(wr[0], wr[1]); g.lineTo(tip[0], tip[1]);
      for (let i = 1; i <= 4; i++) { const t = i / 4, x = tip[0] + (-14 - tip[0]) * t, y = tip[1] + (sd * 3 - tip[1]) * t; g.quadraticCurveTo(x + 2.5, y - sd * 1.5 + (t < 1 ? sd * 3 * (1 - t) : 0) * 0.2, x - 0.5, y); }
      g.closePath(); g.fill();
      if (!shade) { line(g, [[5, sd * 3], el, wr, tip], P.top, 1.6); g.strokeStyle = 'rgba(80,30,20,.35)'; g.lineWidth = 0.7; for (const t of [0.3, 0.6]) { g.beginPath(); g.moveTo(el[0] + (wr[0] - el[0]) * t, el[1] + (wr[1] - el[1]) * t); g.lineTo(-6 - t * 6, sd * (4 + t * 4)); g.stroke(); } } }
    g.fillStyle = col(P.mid); ell(g, -2, 0, 9, 3.6); g.fill(); if (!shade) { g.fillStyle = P.lit; ell(g, -1, -1, 6, 1.4); g.fill(); }
    g.fillStyle = col(P.top); g.beginPath(); g.moveTo(-10, 0); g.lineTo(-20, -0.8); g.lineTo(-24, -3); g.lineTo(-26, 0); g.lineTo(-24, 3); g.lineTo(-20, 0.8); g.closePath(); g.fill();
    g.fillStyle = col(P.mid); ell(g, 9, 0, 4, 2.6); g.fill();
    g.fillStyle = col(P.top); g.beginPath(); g.moveTo(10, -1.6); g.lineTo(22, -0.4); g.lineTo(22.5, 0.4); g.lineTo(10, 1.6); g.closePath(); g.fill();
    g.fillStyle = col(P.crest); g.beginPath(); g.moveTo(10, -0.6); g.lineTo(1, -2.8); g.lineTo(3, 0); g.lineTo(1, 2.8); g.lineTo(10, 0.6); g.closePath(); g.fill();
    if (!shade) { g.fillStyle = '#1a0e08'; ell(g, 11, -1.4, 0.7, 0.6); g.fill(); ell(g, 11, 1.4, 0.7, 0.6); g.fill(); }
  }
  // ------------------------------------------------------------------ small desert life (side view, facing right)
  // jerboa: a hopping desert mouse, sand-coloured, huge hind feet, long tufted tail, big ears, a small dark eye.
  // Poses: sit (upright, alert), crouch (wound up), leap (stretched out, hind feet trailing), tuck (feet forward to land).
  const JERBOA = [{ fur: '#d2ae80', lit: '#f0d8b4', dark: '#9a764e', belly: '#f6eee0', ear: '#e8b0a0' }, { fur: '#c49a70', lit: '#e6c8a0', dark: '#86603e', belly: '#f2e6d4', ear: '#e0a494' }];
  function jerboa(g, P, pose) {
    const Q = { sit: { bx: 0, by: -13, a: -0.9, hx: -3, hy: -6, fx: 5, fy: 0, tail: 0.1, head: [6, -23] },
      crouch: { bx: 0, by: -8, a: -0.25, hx: -4, hy: -5, fx: 3, fy: 0, tail: 0.2, head: [10, -13] },
      leap: { bx: 0, by: -12, a: -0.05, hx: -8, hy: -10, fx: -18, fy: -2, tail: -0.15, head: [12, -15] },
      tuck: { bx: 0, by: -11, a: -0.35, hx: -4, hy: -8, fx: 8, fy: 0, tail: 0.3, head: [10, -18] } }[pose];
    // tail: a long thin whip that ends in a black-and-white tuft
    const t0 = [Q.bx - 8, Q.by + 1], t1 = [t0[0] - 18, t0[1] - 6 - Q.tail * 20], t2 = [t0[0] - 34, t0[1] - Q.tail * 30 + 2];
    g.strokeStyle = P.dark; g.lineWidth = 1.6; g.beginPath(); g.moveTo(t0[0], t0[1]); g.quadraticCurveTo(t1[0], t1[1], t2[0], t2[1]); g.stroke();
    g.fillStyle = '#2a2018'; ell(g, t2[0] - 1, t2[1], 3.4, 2.2, 0.2); g.fill(); g.fillStyle = '#f6f0e6'; ell(g, t2[0] - 4, t2[1] - 0.4, 2.4, 1.6, 0.2); g.fill();
    // far hind foot, body, near hind leg (thigh + long foot)
    line(g, [[Q.hx - 1, Q.hy], [Q.fx - 2, Q.fy - 1]], P.dark, 2);
    g.save(); g.translate(Q.bx, Q.by); g.rotate(Q.a);
    g.fillStyle = lin(g, 0, -7, 0, 7, [P.lit, P.fur, P.dark]); ell(g, 0, 0, 10, 7); g.fill();
    g.fillStyle = P.belly; ell(g, 2, 3.4, 6.5, 3); g.fill();
    g.restore();
    g.fillStyle = lin(g, Q.hx - 5, Q.hy - 5, Q.hx + 5, Q.hy + 5, [P.lit, P.fur, P.dark]); ell(g, Q.hx, Q.hy, 5.5, 4.5, -0.4); g.fill();
    line(g, [[Q.hx + 1, Q.hy + 2], [Q.fx, Q.fy - 1]], P.fur, 2.6); line(g, [[Q.fx - 1, Q.fy], [Q.fx + 7, Q.fy]], P.dark, 2.2);
    // head: round skull, pointed snout, tall ears, small dark eye with a catchlight; tiny front paws
    const [hx, hy] = Q.head;
    line(g, [[hx - 4, hy + 6], [hx - 1, hy + 10]], P.dark, 1.2);
    g.fillStyle = P.fur; ell(g, hx - 5, hy - 7, 2.4, 6.5, -0.35); g.fill(); g.fillStyle = P.ear; ell(g, hx - 4.6, hy - 7, 1.2, 4.6, -0.35); g.fill();
    g.fillStyle = lin(g, hx - 6, hy - 5, hx + 4, hy + 5, [P.lit, P.fur, P.dark]); ell(g, hx, hy, 6, 5); g.fill();
    g.fillStyle = P.fur; ell(g, hx + 5, hy + 1.5, 3.2, 2.4, 0.2); g.fill(); g.fillStyle = '#3a2420'; ell(g, hx + 7.8, hy + 1.6, 0.9, 0.8); g.fill();
    g.fillStyle = P.lit; ell(g, hx - 1.5, hy - 5.5, 2.2, 6.2, 0.15); g.fill(); g.fillStyle = P.ear; ell(g, hx - 1.4, hy - 5.5, 1.1, 4.4, 0.15); g.fill();
    g.fillStyle = '#1a120e'; ell(g, hx + 2, hy - 0.6, 1.3, 1.3); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; ell(g, hx + 1.6, hy - 1.1, 0.45, 0.45); g.fill();
  }
  // fennec-like sand fox: slender, pale, enormous ears, bushy dark-tipped tail; a light trot (diagonal pairs)
  const FENNEC = [{ fur: '#e4bc88', lit: '#f8e2bc', dark: '#a8804e', tip: '#5a3a24', ear: '#e6a898' }, { fur: '#d8c4a6', lit: '#f2e6d0', dark: '#9a8a70', tip: '#4a3a2e', ear: '#e0a8a0' }];
  function fennec(g, P, f, sit) {
    const ph = f * TAU, bob = sit ? 0 : Math.abs(Math.sin(ph)) * 1;
    shadow(g, 16, 3);
    const legX = [[-10, 1, 0], [10, 1, Math.PI], [-12, 0, Math.PI], [8, 0, 0]];
    const leg = (x, near, p0) => { const col = near ? P.fur : mix(P.fur, '#2a1a10', 0.35);
      if (sit) { if (x < 0) { g.fillStyle = col; ell(g, x + 2, -5, 6, 5); g.fill(); line(g, [[x + 2, -1], [x + 8, 0]], P.dark, 2.2); } else line(g, [[x - 2, -16], [x - 1, 0]], col, 2.4); return; }
      const p = ph + p0, ft = [x + Math.sin(p) * 6, -Math.max(0, Math.cos(p)) * 3], top = [x, -15 + bob], k = knee(top, ft, 8, 8, x > 0 ? -1 : 1);
      limb(g, top, k, 2.8, col); limb(g, k, ft, 2.2, col); g.fillStyle = P.dark; ell(g, ft[0] + 1, ft[1] - 0.5, 1.8, 1); g.fill(); };
    for (const [x, near, p0] of legX) if (!near) leg(x, near, p0);
    // tail: a soft brush held level, swaying with the trot
    const tw = sit ? 0 : Math.sin(ph) * 1.5, B = sit ? -6 : -16 + bob;
    g.fillStyle = lin(g, -40, B - 6, -14, B + 6, [P.lit, P.fur, P.dark]); g.beginPath(); g.moveTo(-15, B - 3); g.quadraticCurveTo(-30, B - 7 + tw, -40, B - 1 + tw); g.quadraticCurveTo(-32, B + 6 + tw, -15, B + 2); g.closePath(); g.fill();
    g.fillStyle = P.tip; ell(g, -39, B - 1 + tw, 3.6, 3, 0.1); g.fill();
    // body
    g.save(); g.translate(0, sit ? 4 : bob * -1); if (sit) { g.translate(-4, 0); g.rotate(-0.5); }
    g.fillStyle = lin(g, 0, -24, 0, -8, [P.lit, P.fur, P.dark]); ell(g, 0, -16, 15, 6.5); g.fill(); g.fillStyle = 'rgba(255,248,236,.6)'; ell(g, 2, -12, 9, 2.4); g.fill();
    g.restore();
    for (const [x, near, p0] of legX) if (near) leg(x, near, p0);
    // head: narrow muzzle, the huge ears, small dark eye
    const hx = sit ? 12 : 16, hy = sit ? -26 : -21 + bob * -1;
    g.fillStyle = P.fur; g.beginPath(); g.moveTo(hx - 6, hy + 6); g.quadraticCurveTo(hx - 9, hy - 2, hx - 3, hy - 4); g.lineTo(hx - 1, hy + 4); g.closePath(); g.fill(); // neck
    for (const [ex, sk] of [[-4, 0.55], [1, 1]]) { g.fillStyle = sk < 1 ? P.dark : P.fur; g.beginPath(); g.moveTo(hx + ex - 2, hy - 2); g.quadraticCurveTo(hx + ex - 6, hy - 14, hx + ex - 3, hy - 17); g.quadraticCurveTo(hx + ex + 3, hy - 10, hx + ex + 3, hy - 2); g.closePath(); g.fill(); if (sk === 1) { g.fillStyle = P.ear; g.beginPath(); g.moveTo(hx + ex - 0.8, hy - 3); g.quadraticCurveTo(hx + ex - 4, hy - 12, hx + ex - 2.6, hy - 14.5); g.quadraticCurveTo(hx + ex + 1.6, hy - 9, hx + ex + 1.8, hy - 3); g.closePath(); g.fill(); } }
    g.fillStyle = lin(g, hx - 5, hy - 4, hx + 5, hy + 4, [P.lit, P.fur, P.dark]); ell(g, hx, hy, 5, 4.2); g.fill();
    g.fillStyle = P.fur; g.beginPath(); g.moveTo(hx + 2, hy - 2); g.quadraticCurveTo(hx + 9, hy, hx + 10, hy + 1.6); g.quadraticCurveTo(hx + 6, hy + 3.6, hx + 1, hy + 3); g.closePath(); g.fill();
    g.fillStyle = '#241812'; ell(g, hx + 10, hy + 1.3, 1, 0.9); g.fill();
    g.fillStyle = '#1a120e'; ell(g, hx + 2.4, hy - 0.8, 1.1, 1); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, hx + 2.1, hy - 1.2, 0.4, 0.4); g.fill();
  }
  // stilt wader: a long-legged pool bird, slate-blue with a rust crest and a long dark bill. walk (4 frames), stand, peck.
  const WADER = [{ body: '#b8c0d0', lit: '#e2e8f2', dark: '#6e7890', wing: '#8a94aa', crest: '#c8583a', leg: '#d0704a' }, { body: '#d8ccc0', lit: '#f6eee6', dark: '#8a7c70', wing: '#a89688', crest: '#3a3a4a', leg: '#c89040' }];
  function wader(g, P, f, pose) {
    const ph = f * TAU, hipY = -40;
    g.fillStyle = SH + '.22)'; ell(g, 5, 1, 12, 2.6); g.fill();
    const foot = (s) => pose === 'walk' ? [Math.sin(ph + (s ? Math.PI : 0)) * 7, -Math.max(0, Math.cos(ph + (s ? Math.PI : 0))) * 4] : [s ? -3 : 3, 0];
    for (const s of [1, 0]) { const ft = foot(s), k = knee([0, hipY], ft, 20, 21, -1), col = s ? mix(P.leg, '#2a1a10', 0.35) : P.leg; limb(g, [0, hipY], k, 1.8, col); limb(g, k, ft, 1.6, col); line(g, [[ft[0] - 3, ft[1]], [ft[0] + 5, ft[1]]], col, 1.2); }
    // body: a teardrop tilted tail-down, folded wing on top
    g.fillStyle = lin(g, 0, -56, 0, -36, [P.lit, P.body, P.dark]); g.beginPath(); g.moveTo(10, -48); g.quadraticCurveTo(6, -38, -6, -40); g.quadraticCurveTo(-16, -41, -20, -36); g.quadraticCurveTo(-16, -50, -2, -52); g.quadraticCurveTo(8, -53, 10, -48); g.closePath(); g.fill();
    g.fillStyle = P.wing; g.beginPath(); g.moveTo(6, -49); g.quadraticCurveTo(-6, -52, -21, -37); g.quadraticCurveTo(-8, -44, 4, -44); g.closePath(); g.fill();
    // neck + head: an S held up, or bent right down to the water to peck
    const peck = pose === 'peck', nb = [8, -48], hc = peck ? [22, -12] : [12, -76], nc = peck ? [24, -40] : [2, -62];
    g.strokeStyle = P.body; g.lineWidth = 4; g.beginPath(); g.moveTo(nb[0], nb[1]); g.quadraticCurveTo(nc[0], nc[1], hc[0], hc[1]); g.stroke();
    g.strokeStyle = P.lit; g.lineWidth = 1.2; g.beginPath(); g.moveTo(nb[0] - 1.5, nb[1]); g.quadraticCurveTo(nc[0] - 1.5, nc[1], hc[0] - 1.5, hc[1]); g.stroke();
    const ba = peck ? 1.2 : 0.12, bl = 18;
    line(g, [[hc[0] + Math.cos(ba) * 3, hc[1] + Math.sin(ba) * 3], [hc[0] + Math.cos(ba) * bl, hc[1] + Math.sin(ba) * bl]], '#3a3030', 1.8);
    g.fillStyle = P.body; ell(g, hc[0], hc[1], 4, 3.4); g.fill();
    g.strokeStyle = P.crest; g.lineWidth = 1.4; g.beginPath(); g.moveTo(hc[0] - 2, hc[1] - 2); g.quadraticCurveTo(hc[0] - 8, hc[1] - 6, hc[0] - 12, hc[1] - 4); g.stroke();
    g.fillStyle = '#141018'; ell(g, hc[0] + 1.4, hc[1] - 0.8, 0.9, 0.9); g.fill();
  }
  // sprites are built per world instance (the engine frees a world's canvases when you switch away)
  // z = world zoom. Hovels are drawn a size up from the rest (they are homes, not sheds).
  // STRIDE = px of ground one full walk cycle covers (foot swing amplitude * 4), so movers can advance the flipbook by
  // distance walked and the feet never slide.
  const STRIDE = { trader: 20, nomad: 32, longhead: 30, shag: 36, strider: 40, trunker: 36, fennec: 24, wader: 28 };

  // ------------------------------------------------------------------ the two desert big events
  // The sand-sail skiff (one rigid sprite) and the riding colossus (body and saddle sprites plus jointed legs). All
  // face right with the ground point at (0, 0) and are baked once; the mode scales and mirrors them.
  function eventArt(WALKERS, cs = 1) {
    const lin = (g, x0, y0, x1, y1, stops) => { const G = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => G.addColorStop(i / (stops.length - 1), c)); return G; };
    const ell = (g, x, y, rx, ry, col, a = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
    const path = (g, d, col) => { const p = new Path2D(d); g.fillStyle = col; g.fill(p); return p; };
    const stroke = (g, d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
    const rider = (g, DA, type, pal, x, y, f = 1, k = 1) => { const s = DA.WALKERS[type][pal][3]; g.save(); g.translate(x, y); g.scale(f * k / cs, k / cs); g.drawImage(s, -s.ax, -s.ay); g.restore(); }; // walkers are baked at the creature size; riders keep their size on the vehicle
    const DA = { WALKERS };
    const bake = (x0, y0, x1, y1, fn) => { const s = stand(x1 - x0, y1 - y0, (g) => { g.setTransform(1, 0, 0, 1, -x0, -y0); fn(g); }); s.ax = -x0; s.ay = -y0; return s; };
    const skiff = bake(-180, -285, 200, 14, (g) => {
    // far runner
    stroke(g, 'M-128 -10 L116 -10 Q146 -10 152 -30', '#6a4a3a', 7);
    for (const x of [-92, 70]) { stroke(g, `M${x} -36 L${x - 8} -10`, '#5a3a2c', 7); }
    // mast, jib and mainsail
    stroke(g, 'M18 -50 L4 -262', '#6a4430', 8); stroke(g, 'M17 -50 L3 -262', '#a8744a', 2.5);
    path(g, 'M6 -252 C70 -200 118 -138 158 -58 L22 -66 C34 -130 26 -198 6 -252Z', lin(g, 10, -250, 150, -60, ['#f3e6cc', '#e4cfa8', '#c9ab88']));
    const sail = 'M2 -256 C-92 -222 -150 -150 -142 -74 C-100 -92 -46 -92 12 -76 C28 -140 22 -204 2 -256Z';
    const S = path(g, sail, lin(g, -130, -220, 20, -80, ['#fff5de', '#ecd9b4', '#c2a184']));
    g.save(); g.clip(S); for (const [y, w, c] of [[-182, 20, '#a8402e'], [-150, 9, '#2c4a6a'], [-112, 22, '#a8402e']]) stroke(g, `M-170 ${y + 14} Q-70 ${y - 16} 40 ${y + 6}`, c, w);
    for (const d of ['M2 -256 C-56 -190 -84 -130 -88 -82', 'M2 -256 C-24 -200 -34 -140 -34 -88']) stroke(g, d, 'rgba(120,82,66,.28)', 2); g.restore();
    stroke(g, sail, '#8a6a52', 2.5); stroke(g, 'M-142 -74 L-112 -52 M158 -58 L150 -46 M4 -262 L-126 -50 M4 -262 L150 -46', '#6a4a3a', 1.6);
    // pennant
    path(g, 'M4 -262 C-20 -270 -40 -256 -68 -266 C-52 -250 -34 -252 2 -246Z', '#d84a30');
    // crew stand in the hull (their legs are hidden by the gunwale)
    rider(g, DA, 'nomad', 0, -104, -38, 1, 1.05); rider(g, DA, 'trader', 1, -40, -36, 1, 1); rider(g, DA, 'longhead', 0, 72, -36, 1, 1);
    // the hull
    const hull = 'M-166 -66 C-140 -58 -116 -60 -96 -58 L112 -58 C148 -60 170 -76 190 -92 C186 -52 150 -26 108 -22 L-100 -22 C-136 -24 -158 -42 -166 -66Z';
    const H = path(g, hull, lin(g, 0, -70, 0, -20, ['#cf9560', '#9a6238', '#5e3826']));
    g.save(); g.clip(H); for (const y of [-44, -32]) stroke(g, `M-170 ${y - 4} C-60 ${y + 3} 80 ${y + 3} 196 ${y - 24}`, 'rgba(70,36,24,.45)', 2);
    stroke(g, 'M-170 -58 C-60 -50 90 -50 196 -84', '#a8402e', 10); stroke(g, 'M-170 -52 C-60 -44 90 -44 196 -76', '#e8c547', 2.2); g.restore();
    stroke(g, 'M-166 -66 C-140 -58 -116 -60 -96 -58 L112 -58 C148 -60 170 -76 190 -92', '#f0c894', 3.5);
    for (const x of [-70, -20, 30, 80]) ell(g, x, -36, 4, 4, '#e8c547');
    // near struts and runner
    for (const x of [-72, 84]) stroke(g, `M${x} -26 L${x - 10} 0`, '#7a5034', 9);
    stroke(g, 'M-134 1 L130 1 Q166 0 172 -26', '#8a5a3a', 8); stroke(g, 'M-134 -1 L130 -1 Q163 -2 169 -26', '#d6a372', 2.5);
    });
    const back = bake(-245, -440, 300, -90, (g) => {
    const HIDE = ['#e6d6c0', '#bca892', '#86745e'];
    // tail
    path(g, 'M-138 -230 C-196 -226 -214 -180 -218 -118 C-204 -168 -180 -196 -128 -196Z', lin(g, -218, 0, -130, 0, ['#d8c6ae', '#94806a'])); ell(g, -219, -108, 9, 18, '#5a3a2c', 0.15);
    // neck and head
    const neck = 'M96 -268 C150 -276 170 -360 214 -372 C232 -378 244 -366 240 -350 C204 -332 192 -252 130 -196 L96 -200Z';
    path(g, neck, lin(g, 110, -360, 210, -220, ['#eadbc4', '#bca892', '#8a7660']));
    // the horn: a slim ridged sweep back from the brow, ivory at the tip
    { let px = 232, py = -386; for (let n = 1; n <= 14; n++) { const t = n / 14, x = (1 - t) * (1 - t) * 232 + 2 * t * (1 - t) * 214 + t * t * 186, y = (1 - t) * (1 - t) * -388 + 2 * t * (1 - t) * -434 + t * t * -406;
        stroke(g, `M${px} ${py} L${x} ${y}`, mix('#6a5240', '#cdb48c', t), 10 - 7.2 * t); if (n % 3 === 0) stroke(g, `M${x - 3} ${y + 1} L${x + 3} ${y - 1}`, 'rgba(90,70,54,.45)', 1); px = x; py = y; }
      stroke(g, 'M229 -392 Q213 -422 190 -405', 'rgba(255,246,226,.6)', 1.6); }
    // the far ear, then the head: one soft wedge with a lighter muzzle and a shaded jaw
    path(g, 'M214 -386 C203 -406 212 -420 224 -413 C228 -402 227 -392 223 -384Z', lin(g, 210, -420, 226, -384, ['#a89078', '#8a7660']));
    path(g, 'M204 -366 C208 -388 232 -397 250 -387 C266 -379 280 -365 285 -353 C288 -345 284 -339 276 -337 C262 -335 244 -335 226 -339 C212 -343 202 -353 204 -366Z', lin(g, 214, -396, 262, -334, ['#f4e6cf', '#d8c4a8', '#a89078']));
    path(g, 'M228 -341 C248 -335 270 -337 281 -343 C275 -334 256 -331 236 -335Z', 'rgba(150,118,92,.55)');
    ell(g, 268, -351, 17, 9.5, 'rgba(255,248,232,.5)', 0.38); ell(g, 229, -353, 13, 8.5, 'rgba(210,150,128,.2)'); ell(g, 241, -376, 12, 4.2, 'rgba(120,90,70,.16)', -0.12);
    // the near ear, soft pink inside
    path(g, 'M219 -383 C207 -407 220 -424 233 -415 C236 -402 233 -391 228 -382Z', lin(g, 214, -424, 232, -382, ['#d8c4a8', '#b49c82']));
    path(g, 'M221 -386 C214 -402 222 -414 229 -410 C230 -402 229 -394 226 -387Z', '#e8bcae');
    // a calm, long-lashed eye, a flared nostril and a plain closed mouth
    path(g, 'M232.5 -365.5 Q240 -372.5 249 -366.5 Q241 -360.5 232.5 -365.5Z', '#2a1c14'); ell(g, 241.5, -366.4, 1.5, 1.4, 'rgba(255,255,255,.85)');
    stroke(g, 'M231.5 -365.8 Q240 -374 250 -366.6', '#4a3426', 1.5); stroke(g, 'M235.5 -369.8 L233.5 -373 M240 -371.3 L239.6 -375 M244.5 -370.6 L246.4 -373.6', '#4a3426', 1);
    path(g, 'M278 -352 C282.5 -352.6 285 -349 282.5 -345 C281 -347.5 279 -349 277.5 -349.2Z', '#6a5242'); stroke(g, 'M283 -342 Q270 -337.5 252 -340', '#7a604c', 1.4);
    // body
    const body = 'M-150 -218 C-146 -282 -76 -316 6 -314 C90 -312 150 -284 154 -232 C156 -192 112 -168 40 -164 C-20 -176 -44 -176 -86 -168 C-132 -174 -152 -190 -150 -218Z';
    const B = path(g, body, lin(g, -90, -314, 40, -160, ['#eadbc4', '#bca892', '#86725c']));
    g.save(); g.clip(B); ell(g, -40, -290, 96, 30, 'rgba(255,246,228,.4)'); ell(g, 10, -156, 140, 30, 'rgba(90,66,54,.28)');
    for (const [x, y, r] of [[-112, -228, 13], [-90, -196, 8], [116, -226, 11], [96, -194, 7], [-126, -204, 6]]) ell(g, x, y, r, r * .8, '#9a8470'); g.restore();
    });
    const front = bake(-170, -450, 290, -150, (g) => {
    path(g, 'M-138 -228 C-132 -262 -86 -260 -74 -228 C-68 -204 -84 -168 -100 -158 C-122 -162 -142 -200 -138 -228Z', lin(g, -140, -250, -76, -165, ['#d9c7ad', '#bba690', '#96826d'])); path(g, 'M62 -232 C70 -258 112 -256 120 -228 C122 -204 108 -176 92 -164 C76 -170 62 -204 62 -232Z', lin(g, 62, -250, 118, -170, ['#d9c7ad', '#bba690', '#96826d']));
    // saddle cloth with a woven border and tassels
    const cloth = 'M-96 -306 C-40 -322 46 -322 88 -302 L102 -214 C60 -198 -60 -198 -108 -212Z';
    const C = path(g, cloth, lin(g, -100, -310, 90, -200, ['#c0453a', '#a3302b', '#70201e']));
    g.save(); g.clip(C); stroke(g, 'M-110 -228 C-60 -214 60 -214 108 -230', '#e8c547', 7); stroke(g, 'M-110 -244 C-60 -230 60 -230 108 -246', '#2c4a6a', 9);
    for (let x = -88; x <= 80; x += 28) path(g, `M${x} -276 L${x + 11} -262 L${x} -248 L${x - 11} -262Z`, '#e6d6b0'); g.restore();
    for (let x = -102; x <= 98; x += 20) { stroke(g, `M${x} -209 L${x - 1} -192`, '#e8c547', 2.4); ell(g, x - 1, -188, 3.4, 5, '#a8402e'); }
    // the howdah: deck, a whitewashed dome like the hovels', an awning, riders
    rider(g, DA, 'trader', 0, -66, -316, 1, 1.05);
    stroke(g, 'M-92 -312 L-92 -372 M-30 -314 L-30 -378', '#7a5034', 5);
    path(g, 'M-108 -366 C-86 -396 -36 -398 -12 -374 C-30 -380 -40 -366 -54 -374 C-68 -364 -84 -378 -108 -366Z', lin(g, -108, -396, -12, -366, ['#f0dcb4', '#d8a848', '#a87430']));
    const dome = 'M-18 -314 L-18 -344 C-18 -392 62 -392 62 -344 L62 -312Z';
    path(g, dome, lin(g, -18, 0, 62, 0, ['#fbf8f0', '#e6ddcd', '#b6a892']));
    path(g, 'M8 -314 L8 -338 C8 -354 32 -354 32 -338 L32 -314Z', '#4a3430'); stroke(g, 'M22 -374 L22 -404', '#8a7e70', 3); path(g, 'M22 -404 C6 -410 -6 -398 -24 -404 C-12 -392 6 -394 22 -390Z', '#d84a30');
    path(g, 'M-104 -318 C-40 -332 40 -332 92 -314 L90 -302 C40 -318 -40 -318 -102 -306Z', lin(g, 0, -330, 0, -302, ['#c49a5e', '#8a6038']));
    for (let x = -96; x <= 84; x += 30) stroke(g, `M${x} ${-322 + Math.abs(x) * .04} l0 -18`, '#8a6038', 3.5); stroke(g, 'M-100 -340 C-40 -354 40 -354 88 -336', '#c49a5e', 3);
    rider(g, DA, 'nomad', 1, 84, -308, 1, 1);
    // reins, and a driver on the neck
    rider(g, DA, 'longhead', 1, 126, -266, 1, .95); path(g, 'M104 -284 C118 -292 140 -292 150 -282 L146 -250 C132 -242 114 -244 104 -252Z', lin(g, 104, -290, 150, -246, ['#c0453a', '#a3302b', '#70201e'])); stroke(g, 'M106 -262 C120 -254 136 -254 147 -264', '#e8c547', 3); // the driver sits astride the neck, legs under the pad
    stroke(g, 'M138 -290 Q210 -300 266 -336', '#4a2e20', 2);
    // bundles slung at the flank
    ell(g, -128, -232, 20, 26, lin(g, -148, -250, -108, -210, ['#d8b888', '#9a7448']), 0.25); stroke(g, 'M-142 -244 Q-128 -228 -112 -238', '#5a3a2c', 2.5);
    });
    // a leg bone hanging from (0, 0) down to (0, len): tapered, round-ended so the joints stay whole at any bend
    const bone = (len, wa, wb, P) => bake(-wa - 2, -wa - 2, wa + 2, len + wa + 2, (g) => { g.fillStyle = lin(g, -wa, 0, wa, 0, P); g.beginPath(); g.arc(0, 0, wa, Math.PI, TAU); g.bezierCurveTo(wa * 0.9, len * 0.4, wb, len * 0.65, wb, len); g.arc(0, len, wb, 0, Math.PI); g.bezierCurveTo(-wb, len * 0.65, -wa * 0.9, len * 0.4, -wa, 0); g.fill(); });
    const paw = (P) => bake(-28, -26, 30, 8, (g) => { path(g, 'M-22 0 Q-18 -20 0 -20 Q20 -20 26 0 Q0 7 -22 0Z', lin(g, -24, 0, 26, 0, P)); for (const d of [-11, 3, 17]) ell(g, d, -1, 4.5, 3, '#efe2c8'); });
    const LEN = { hind: [104, 104], fore: [99, 99] };
    const limb = (P) => ({ hind: [bone(LEN.hind[0], 30, 13, P), bone(LEN.hind[1], 13, 9, P)], fore: [bone(LEN.fore[0], 24, 13, P), bone(LEN.fore[1], 13, 9, P)], paw: paw(P), P });
    return { skiff, back, front, LEN, near: limb(['#e6d6c0', '#bca892', '#86745e']), far: limb(['#b09a82', '#917e6a', '#6c5c4c']) };
  }
  // z = world zoom; cs = size of every living thing relative to it (walkers, beasts, fauna are baked at z * cs)
  function make(z = 1, cs = 1) {
    ZK = z * cs;
    const WALKERS = {}; for (const k of Object.keys(PEOPLE)) WALKERS[k] = PEOPLE[k].map((P) => Array.from({ length: FR }, (_, i) => stand(44, 72, (g) => person(g, k, P, i / FR, false))));
    const cache = new Map();
    ZK = 1; const EVENTS = eventArt(WALKERS, cs); ZK = z * 1.4; const hov = HOVELS(); ZK = z * 1.15; const tents = TENTS(); ZK = z; const plants = PLANTS(); ZK = z * cs;
    const fauna = {
      jerboa: JERBOA.map((P) => ({ sit: stand(64, 56, (g) => jerboa(g, P, 'sit')), crouch: stand(64, 56, (g) => jerboa(g, P, 'crouch')), leap: stand(64, 56, (g) => jerboa(g, P, 'leap')), tuck: stand(64, 56, (g) => jerboa(g, P, 'tuck')) })),
      fennec: FENNEC.map((P) => ({ walk: Array.from({ length: FR }, (_, i) => stand(80, 60, (g) => fennec(g, P, i / FR, false))), sit: stand(80, 60, (g) => fennec(g, P, 0, true)) })),
      wader: WADER.map((P) => ({ walk: Array.from({ length: 8 }, (_, i) => stand(56, 96, (g) => wader(g, P, i / 8, 'walk'))), stand: stand(56, 96, (g) => wader(g, P, 0, 'stand')), peck: stand(56, 96, (g) => wader(g, P, 0, 'peck')) }))
    };
    return { EVENTS, WALKERS, FR, STRIDE, HOVELS: hov, TENTS: tents, PLANTS: plants, beastFrames: (k, p, L) => beastFrames(cache, k, p, L), beastRest, FLYER, flyer, fauna };
  }
  return { make, stand, shadow, mix, PEOPLE, BEASTS, FLYER, flyer };
})();

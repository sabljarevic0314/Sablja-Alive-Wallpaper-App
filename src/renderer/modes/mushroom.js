'use strict';
// MUSHROOM FOREST - side view of an enchanted forest at twilight. Every icon group sits on the face of ONE giant
// mushroom cap (fly agaric, glowing violet, teal, amber, blue) that rises on a thick stem out of the mossy floor.
// Behind: a colossal elder tree with a lit doorway, shelf fungi and lanterns, in a moonlit vale of giant mushrooms. Fireflies blink, fairies zip
// about with sparkle trails, snails crawl over the caps leaving slime, a fox trots past, a frog croaks, glowing
// caps pulse and shed spores, and now and then a rain shower drips off every cap rim.
// Cursor = a toadstool fairy (mushroom-fairy.js) that trails the pointer and dusts each sprout. Click = a little glowing mushroom sprouts on the nearest surface below
// (a cap rim or the floor, never over an icon); click one again and it bounces like a trampoline, puffs spores and sends a
// chime of light rippling through all the others in turn - a small choir of up to seven.
Modes.mushroom = function (E) {
  const TAU = U.TAU;
  const CAPS = [
    { top: '#e0484f', mid: '#b3242f', dark: '#5c0f1c', spot: '#fff3df', gill: '#efdcc0', glow: null, fringe: true },
    { top: '#9c72e6', mid: '#6040ad', dark: '#241449', spot: '#efe2ff', gill: '#d9c8f0', glow: 'rgba(200,150,255,A)' },
    { top: '#3cc2bc', mid: '#1a7d86', dark: '#0a3340', spot: '#d2fff8', gill: '#c8eee6', glow: 'rgba(90,255,230,A)' },
    { top: '#eea04c', mid: '#b8622a', dark: '#4e2410', spot: '#ffeac0', gill: '#f2dcb5', glow: null },
    { top: '#5c9cf0', mid: '#2d5db4', dark: '#111f50', spot: '#dceeff', gill: '#cfdcf2', glow: 'rgba(120,190,255,A)' }
  ];
  let bg = null, bgKey = '', floor = null, shrooms = [], flies = [], spores = [], fairies = [], snails = [], drops = [], splashes = [], rainLines = [];
  let crawlers = [], moths = [];
  let goblins = [], leshen = null, leshT = 30, leshV = Math.floor(Math.random() * 3);
  let fox = null, foxT = 25, frog = null, rainT = 70, raining = 0, quipCool = 6, sporeT = 0, choir = [];
  const groundY = () => E.h - (E.safeBottom || 0) - 30;

  // ------------------------------------------------------------ static backdrop: the elder tree grove
  const SKY = [[0, '#0a1a2c'], [0.4, '#12374a'], [0.7, '#2b6a70'], [0.9, '#8cb890'], [1, '#d9d28e']];
  let lights = [];
  // everything behind the elder tree: a vale of ancient giant mushrooms, a moonlit river and a lantern boardwalk into the far woods
  function paintVale(G, W, H, gy, K) {
    const { u, r, grad, shape, poly, oval, curve, bez, limb, layer, mist, glowShroom, fern, rock, leaf } = K;
    const rnd = (a, b) => a + r() * (b - a);
    const disc = (g, c, x, y, rad) => { g.fillStyle = c; U.circle(g, x, y, rad); g.fill(); };
    // far thicket of wild fungi (bell caps, parasols, ink caps, snags) along a skyline given as [xFraction, height]
    function woods(g, col, lit, pts, step, base) {
      const at = (f) => { let i = 0; while (i < pts.length - 2 && f > pts[i + 1][0]) i++; const a = pts[i], b = pts[i + 1], t = U.clamp((f - a[0]) / (b[0] - a[0]), 0, 1); return U.lerp(a[1], b[1], t * t * (3 - 2 * t)); };
      const low = (i) => base - Math.max(10, at(i / 80) * 0.36) * u;
      poly(g, col, [[0, base], ...Array.from({ length: 81 }, (_, i) => [W * i / 80, low(i) + (i % 2 ? -7 : 5) * u]), [W, base]]);
      for (let x = -20 * u; x < W + 30 * u; x += step * u * rnd(0.75, 1.5)) {
        const top = base - at(x / W) * u * rnd(0.6, 1.12), s = step * u * rnd(0.7, 1.35), lean = rnd(-0.5, 0.5) * s, tx = x + lean, k = Math.floor(rnd(0, 3.999));
        limb(g, col, [x, base], [x - lean * 0.4, (top + base) / 2], [tx, top], s * 0.28, s * 0.14);
        const cap = (fn) => shape(g, col, fn);
        if (k === 0) { // tall bell
          cap(() => { g.moveTo(tx - s * 0.62, top + s * 0.55); g.bezierCurveTo(tx - s * 0.5, top - s * 0.55, tx - s * 0.12, top - s * 0.7, tx, top - s * 1.02); g.bezierCurveTo(tx + s * 0.12, top - s * 0.7, tx + s * 0.5, top - s * 0.55, tx + s * 0.62, top + s * 0.55); g.quadraticCurveTo(tx, top + s * 0.22, tx - s * 0.62, top + s * 0.55); });
          curve(g, lit, s * 0.1, [tx - s * 0.46, top + s * 0.34], [tx - s * 0.36, top - s * 0.42], [tx - s * 0.05, top - s * 0.82]);
        } else if (k === 1) { // wide parasol
          cap(() => { g.moveTo(tx - s * 1.25, top + s * 0.22); g.quadraticCurveTo(tx - s * 0.5, top - s * 0.34, tx, top - s * 0.52); g.quadraticCurveTo(tx + s * 0.5, top - s * 0.34, tx + s * 1.25, top + s * 0.22); g.quadraticCurveTo(tx, top - s * 0.04, tx - s * 1.25, top + s * 0.22); });
          curve(g, lit, s * 0.09, [tx - s * 1.05, top + s * 0.1], [tx - s * 0.45, top - s * 0.3], [tx - s * 0.04, top - s * 0.44]);
          for (let i = -3; i <= 3; i++) curve(g, lit, 1 * u, [tx + i * s * 0.1, top + s * 0.02], [tx + i * s * 0.2, top + s * 0.03], [tx + i * s * 0.3, top + s * 0.1]);
        } else if (k === 2) { // ragged ink cap
          const q = [[tx - s * 0.5, top + s * 0.9]]; for (let i = 1; i < 6; i++) q.push([tx - s * 0.5 + i * s / 6, top + s * (i % 2 ? 0.62 : 0.98)]); q.push([tx + s * 0.5, top + s * 0.86]);
          cap(() => { g.moveTo(...q[0]); g.bezierCurveTo(tx - s * 0.52, top - s * 0.5, tx - s * 0.2, top - s * 0.66, tx, top - s * 0.66); g.bezierCurveTo(tx + s * 0.2, top - s * 0.66, tx + s * 0.52, top - s * 0.5, tx + s * 0.5, top + s * 0.86); for (let i = q.length - 2; i > 0; i--) g.lineTo(...q[i]); });
          for (const d of [-0.3, -0.12]) curve(g, lit, s * 0.06, [tx + d * s, top + s * 0.55], [tx + d * s * 1.1, top - s * 0.3], [tx + d * s * 0.3, top - s * 0.58]);
        } else { // bare crooked snag with a little cap on each tip
          for (const [d, v] of [[-1, 0.5], [1, 0.8], [-0.3, 1.15]]) { const e = [tx + d * s * 0.75, top - v * s]; curve(g, col, s * 0.11, [tx - lean * 0.1, top + s * 0.3], [tx + d * s * 0.1, top - v * s * 0.2], e); cap(() => g.ellipse(e[0], e[1], s * 0.28, s * 0.19, d * 0.3, Math.PI, 0)); curve(g, lit, 1.6 * u, [e[0] - s * 0.24, e[1] - s * 0.04], [e[0], e[1] - s * 0.24], [e[0] + s * 0.1, e[1] - s * 0.17]); }
        }
        if (r() < 0.35) disc(g, 'rgba(200,255,225,.75)', tx + rnd(-0.6, 0.6) * s, top + rnd(0.5, 1.4) * s, 1.8 * u);
      }
    }
    function moonDisc(x, y, rad) {
      U.glow(G, x, y, rad * 4.2, 'rgba(255,240,190,A)', 0.5); U.glow(G, x, y, rad * 1.8, 'rgba(255,248,215,A)', 0.6); disc(G, '#fbf3d4', x, y, rad);
      G.save(); U.circle(G, x, y, rad); G.clip(); for (const [a, b, s] of [[-0.35, -0.2, 0.24], [0.2, -0.45, 0.13], [0.28, 0.18, 0.31], [-0.15, 0.5, 0.17], [-0.58, 0.22, 0.1], [0.62, -0.1, 0.12]]) disc(G, 'rgba(196,190,150,.34)', x + a * rad, y + b * rad, s * rad); G.restore();
    }
    function starfield(n) { for (let i = 0; i < n; i++) { const y = r() * gy * 0.5, s = r() < 0.07 ? 2.4 : 1.2; G.fillStyle = `rgba(255,250,230,${rnd(0.2, 0.85) * (1 - y / (gy * 0.55))})`; G.fillRect(r() * W, y, s, s); } }
    // still water from yw down to the bank, mirroring everything already painted above it
    function lake(yw, deep, near, glintX) {
      const k = G.getTransform().a, snap = document.createElement('canvas'); snap.width = G.canvas.width; snap.height = G.canvas.height; snap.getContext('2d').drawImage(G.canvas, 0, 0);
      G.save(); G.beginPath(); G.moveTo(0, yw); for (let x = 0; x <= W + 40; x += 40) G.lineTo(x, yw + Math.sin(x * 0.021) * 2.5 * u); G.lineTo(W, gy + 8); G.lineTo(0, gy + 8); G.clip();
      G.fillStyle = grad(G, [[0, near], [1, deep]], yw, gy); G.fillRect(0, yw - 6, W, gy - yw + 16);
      const step = 2.5 * u;
      for (let y = yw; y < gy; y += step) { const d = (y - yw) / (gy - yw), sy = yw - (y - yw) * 1.7 - step; if (sy < 0) break; G.globalAlpha = 0.72 - d * 0.34; G.drawImage(snap, 0, sy * k, W * k, step * 1.7 * k, Math.sin(y * 0.55) * (1 + d * 7) * u - 8 * u, y, W + 16 * u, step + 0.6); }
      G.globalAlpha = 1; G.fillStyle = grad(G, [[0, deep, 0.05], [1, deep, 0.62]], yw, gy); G.fillRect(0, yw - 6, W, gy - yw + 16);
      for (let i = 0; i < W / (9 * u); i++) { const d = r() * r(), y = yw + 3 * u + d * (gy - yw), w = rnd(6, 34) * u * (0.4 + d); G.fillStyle = `rgba(190,250,225,${rnd(0.08, 0.3)})`; G.fillRect(r() * W, y, w, 1.3 * u); }
      if (glintX != null) for (let i = 0; i < 90; i++) { const d = i / 90, y = yw + 2 * u + d * (gy - yw), spread = (22 + d * 90) * u, w = rnd(5, 38) * u * (0.5 + d); G.fillStyle = `rgba(255,244,190,${rnd(0.25, 0.8) * (1 - d * 0.5)})`; G.fillRect(glintX + rnd(-1, 1) * spread - w / 2, y, w, 1.8 * u); }
      G.restore();
      G.fillStyle = 'rgba(220,255,225,.5)'; for (let x = 0; x < W; x += 40) G.fillRect(x, yw + Math.sin(x * 0.021) * 2.5 * u - 1, 40, 1.4 * u);
    }
    function pad(x, y, s, bloom) {
      oval(G, 'rgba(4,20,30,.4)', x + 2 * u, y + 3 * u, s, s * 0.3);
      const a = rnd(0.2, 2.6); shape(G, '#2f7452', () => { G.moveTo(x, y); G.ellipse(x, y, s, s * 0.3, 0, a + 0.25, a + TAU - 0.25); }); shape(G, '#4d9a66', () => { G.moveTo(x, y); G.ellipse(x - s * 0.08, y - s * 0.03, s * 0.76, s * 0.21, 0, a + 0.4, a + TAU - 0.4); });
      if (bloom) { U.glow(G, x, y - s * 0.4, s * 1.6, 'rgba(255,190,230,A)', 0.4); for (const t of [-1.25, 1.25, -0.62, 0.62, 0]) leaf(G, Math.abs(t) > 1 ? '#d88cc0' : Math.abs(t) > 0.3 ? '#f2b4da' : '#ffe0f0', x + Math.sin(t) * s * 0.34, y - Math.cos(t) * s * 0.3 - s * 0.06, s * 0.38, -Math.PI / 2 + t); disc(G, '#ffe08a', x, y - s * 0.12, s * 0.09); }
    }
    function reeds(x, y, s) {
      for (let i = 0; i < 11; i++) { const dx = rnd(-0.5, 0.5) * s, h = rnd(0.55, 1.15) * s, bend = rnd(-0.22, 0.22) * s; curve(G, i % 2 ? '#2c6450' : '#4a8c62', 2.2 * u, [x + dx, y], [x + dx + bend * 0.2, y - h * 0.6], [x + dx + bend, y - h]); if (i % 3 === 0) { oval(G, '#8a5c48', x + dx + bend, y - h - 5 * u, 3.4 * u, 11 * u, bend / s); oval(G, '#b8845c', x + dx + bend - 1 * u, y - h - 7 * u, 1.3 * u, 6 * u, bend / s); } }
    }
    function shore(yw) { // far bank: low scrub, pebbles and tiny lamps of fungus
      for (let x = 0; x < W; x += 15 * u) disc(G, r() < 0.5 ? '#1c4a4a' : '#255a50', x + rnd(-5, 5) * u, yw - 1 * u, rnd(5, 12) * u);
      for (let i = 0; i < 40; i++) { const x = r() * W, s = rnd(7, 17) * u; glowShroom(G, x, yw + rnd(-3, 3) * u, s, Math.floor(rnd(0, 3))); }
    }

    const sky = [[0, '#0c1630'], [0.36, '#173a58'], [0.62, '#2f6e78'], [0.82, '#86b494'], [1, '#ecd694']];
    G.fillStyle = grad(G, sky, 0, gy); G.fillRect(0, 0, W, H); starfield(280);
    const yw = gy - 150 * u, mx = W * 0.19;
    moonDisc(mx, gy * 0.42, 118 * u);
    // elder mushroom: bowed ribbed stem, ringed skirt, domed cap with glowing gills and spots
    function giant(g, x, base, h, cw, [top, mid, dk, gill], lean) {
      const tx = x + lean, ty = base - h, m = [x - lean * 0.5, base - h * 0.5];
      limb(g, '#a8a4c0', [x, base + 4 * u], m, [tx, ty], cw * 0.2, cw * 0.11);
      limb(g, '#6e6a94', [x + cw * 0.05, base + 4 * u], [m[0] + cw * 0.04, m[1]], [tx + cw * 0.03, ty], cw * 0.075, cw * 0.036);
      curve(g, 'rgba(255,240,225,.55)', 2 * u, [x - cw * 0.06, base], [m[0] - cw * 0.05, m[1]], [tx - cw * 0.035, ty + cw * 0.08]);
      oval(g, gill, tx, ty, cw * 0.46, cw * 0.095);
      for (let i = -11; i <= 11; i++) curve(g, 'rgba(80,60,110,.45)', 1.2 * u, [tx + i * cw * 0.006, ty + cw * 0.05], [tx + i * cw * 0.026, ty + cw * 0.095], [tx + i * cw * 0.041, ty + cw * 0.01 - Math.abs(i) * cw * 0.001]);
      const dome = () => { g.moveTo(tx - cw / 2, ty); g.bezierCurveTo(tx - cw * 0.5, ty - cw * 0.28, tx - cw * 0.24, ty - cw * 0.46, tx, ty - cw * 0.46); g.bezierCurveTo(tx + cw * 0.24, ty - cw * 0.46, tx + cw * 0.5, ty - cw * 0.28, tx + cw / 2, ty); g.quadraticCurveTo(tx, ty - cw * 0.07, tx - cw / 2, ty); };
      shape(g, mid, dome); g.save(); g.beginPath(); dome(); g.clip();
      oval(g, dk, tx + cw * 0.34, ty - cw * 0.05, cw * 0.34, cw * 0.42, -0.4); oval(g, top, tx - cw * 0.14, ty - cw * 0.31, cw * 0.26, cw * 0.14, -0.35);
      for (const [a, b, q] of [[-0.32, -0.16, 0.052], [-0.12, -0.34, 0.044], [0.12, -0.24, 0.06], [-0.06, -0.15, 0.028], [0.3, -0.12, 0.033], [0.06, -0.41, 0.025], [-0.22, -0.28, 0.022], [0.25, -0.31, 0.024]]) oval(g, 'rgba(255,244,222,.85)', tx + a * cw, ty + b * cw, q * cw, q * cw * 0.68, a);
      g.restore();
      curve(g, 'rgba(255,236,210,.6)', 2.4 * u, [tx - cw / 2, ty - 1 * u], [tx, ty - cw * 0.072], [tx + cw / 2, ty - 1 * u]);
      shape(g, '#d8d0e4', () => { const sy = ty + h * 0.2, p = bez([x, base], m, [tx, ty], 0.78); g.moveTo(p[0] - cw * 0.075, p[1]); g.quadraticCurveTo(p[0], p[1] - cw * 0.05, p[0] + cw * 0.075, p[1]); for (let i = 3; i >= -3; i--) g.lineTo(p[0] + i * cw * 0.034, p[1] + (i % 2 ? cw * 0.05 : cw * 0.085)); });
      for (let i = 0; i < 6; i++) { const px = tx + rnd(-0.42, 0.42) * cw, py = ty + cw * 0.06, l = rnd(0.08, 0.3) * cw; curve(g, 'rgba(170,230,200,.6)', 1.3 * u, [px, py], [px + 5 * u, py + l * 0.5], [px - 2 * u, py + l]); disc(g, '#e8fff0', px - 2 * u, py + l, 2.4 * u); }
      U.glow(g, tx, ty + cw * 0.08, cw * 0.55, 'rgba(190,255,225,A)', 0.2);
    }
    const V = ['#c4a0f0', '#8a68c8', '#58409a', '#e4d0f4'], T = ['#80e0d0', '#3aa4a8', '#216878', '#ccf2e8'], C = ['#f29a8c', '#c8586c', '#82304e', '#f4ddd0'], A = ['#f6c878', '#d08a48', '#8c5230', '#f6e4c4'];
    layer(0.72, (g) => woods(g, '#2c5870', '#4c8488', [[0, 270], [0.14, 150], [0.28, 190], [0.45, 280], [0.7, 230], [1, 290]], 40, yw + 4));
    layer(0.6, (g) => { for (const [f, h, w, c, l] of [[0.07, 330, 150, V, 14], [0.125, 190, 86, T, -8], [0.265, 215, 100, V, 10], [0.33, 380, 170, T, -20], [0.425, 280, 118, V, 12], [0.83, 300, 130, T, 16], [0.985, 360, 160, V, -14]]) giant(g, W * f, yw, h * u, w * u, c, l * u); });
    mist(yw - 80 * u, 100 * u, '#cce8c0', 0.46);
    layer(0.34, (g) => { woods(g, '#1c4454', '#336a66', [[0, 150], [0.12, 60], [0.22, 30], [0.34, 70], [0.46, 140], [0.75, 90], [1, 160]], 28, yw + 4); for (const [f, h, w, c, l] of [[0.375, 460, 215, C, 26], [0.305, 190, 100, A, -12], [0.875, 480, 220, V, -30], [0.1, 130, 72, A, 8]]) giant(g, W * f, yw + 4 * u, h * u, w * u, c, l * u); });
    mist(yw - 20 * u, 44 * u, '#dcf0c4', 0.4);
    layer(0.1, (g) => { for (const [f, h, w, c, l] of [[0.028, 640, 300, T, 52], [0.088, 330, 150, C, -26], [0.968, 620, 280, C, -56]]) giant(g, W * f, yw + 10 * u, h * u, w * u, c, l * u); });
    shore(yw);
    lake(yw, '#0b2a40', '#5a9a96', mx);
    // a lantern boardwalk that leaves the near bank and winds back across the water into the far woods
    {
      const A = [W * 0.255, gy + 6], B = [W * 0.31, gy - 70 * u], C = [W * 0.15, gy - 92 * u], D = [W * 0.19, yw - 2 * u];
      const at = (t) => { const v = 1 - t; return [0, 1].map((k) => v * v * v * A[k] + 3 * v * v * t * B[k] + 3 * v * t * t * C[k] + t * t * t * D[k]); };
      const wd = (t) => U.lerp(80, 11, Math.pow(t, 0.7)) * u, N = 30;
      // warm light where the path disappears into the trees
      U.glow(G, D[0], D[1] - 20 * u, 90 * u, 'rgba(255,225,150,A)', 0.7);
      for (let i = N - 1; i >= 0; i--) {
        const t = i / N, p = at(t), q = at((i + 0.84) / N), w = wd(t), w2 = wd((i + 0.84) / N), th = U.lerp(9, 2, t) * u;
        oval(G, 'rgba(5,24,34,.35)', p[0] + 4 * u, p[1] + 13 * u * (1 - t) + 3 * u, w * 1.08, 4 * u * (1 - t) + 1);
        poly(G, '#3c2c3c', [[p[0] - w, p[1]], [p[0] + w, p[1]], [p[0] + w, p[1] + th], [p[0] - w, p[1] + th]]);
        poly(G, i % 2 ? '#a07c6c' : '#8e6c62', [[p[0] - w, p[1]], [p[0] + w, p[1]], [q[0] + w2, q[1]], [q[0] - w2, q[1]]]);
        poly(G, 'rgba(255,220,170,.55)', [[p[0] - w, p[1] - 2 * u * (1 - t)], [p[0] + w, p[1] - 2 * u * (1 - t)], [p[0] + w, p[1]], [p[0] - w, p[1]]]);
      }
      // posts and rope on both sides, lanterns on every third pair
      for (const s of [-1, 1]) {
        const posts = [1, 5, 9, 13, 18, 23, 28].map((i) => { const t = i / N, p = at(t); return [p[0] + s * wd(t) * 1.04, p[1], U.lerp(46, 10, t) * u, t]; });
        for (let i = 1; i < posts.length; i++) { const a = posts[i - 1], b = posts[i]; curve(G, '#c8b090', 1.8 * u, [a[0], a[1] - a[2] * 0.85], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - (a[2] + b[2]) * 0.28], [b[0], b[1] - b[2] * 0.85]); }
        posts.forEach(([x, y, h, t], i) => { curve(G, '#54404c', U.lerp(7, 2, t) * u, [x, y + 6 * u * (1 - t)], [x, y - h * 0.5], [x, y - h]); if ((i + (s > 0 ? 1 : 0)) % 3 === 0) { const rr = h * 0.14 + 1.5 * u; U.glow(G, x, y - h - rr, h * 1.1 + 14 * u, 'rgba(255,190,90,A)', 0.8); disc(G, '#ffe4a0', x, y - h - rr, rr); } });
      }
    }
    for (const [f, d, q, b] of [[0.045, 0.7, 28, 1], [0.08, 0.85, 20, 0], [0.175, 0.72, 18, 0], [0.135, 0.8, 25, 1], [0.34, 0.5, 17, 0], [0.36, 0.62, 23, 1], [0.9, 0.55, 20, 1], [0.93, 0.74, 27, 0]]) pad(W * f, yw + d * (gy - yw), q * u, b);
    for (const [f, q] of [[0.014, 105], [0.335, 70], [0.84, 58], [0.986, 100]]) reeds(W * f, gy - 4 * u, q * u);
  }

  function paintGrove(G, W, H, gy) {
    const u = H / 1080, r = U.rng(31);
    const pick = (a) => a[Math.floor(r() * a.length)];
    const rgba = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
    const grad = (g, stops, y0, y1) => { const gr = g.createLinearGradient(0, y0, 0, y1); for (const [o, c, a] of stops) gr.addColorStop(o, rgba(c, a == null ? 1 : a)); return gr; };
    const shape = (g, c, fn) => { g.fillStyle = c; g.beginPath(); fn(); g.fill(); };
    const poly = (g, c, pts) => { g.fillStyle = c; U.poly(g, pts); g.fill(); };
    const oval = (g, c, x, y, rx, ry, rot) => { g.fillStyle = c; U.ellipse(g, x, y, rx, ry, rot); g.fill(); };
    const curve = (g, c, w, a, b, d) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(b[0], b[1], d[0], d[1]); g.stroke(); };
    const bez = (a, b, c, t) => { const v = 1 - t; return [v * v * a[0] + 2 * v * t * b[0] + t * t * c[0], v * v * a[1] + 2 * v * t * b[1] + t * t * c[1]]; };
    // curved limb that tapers from width w0 to w1
    const limb = (g, c, a, b, d, w0, w1) => {
      const L = [], R = [];
      for (let i = 0; i <= 18; i++) { const t = i / 18, p = bez(a, b, d, t), q = bez(a, b, d, Math.min(1, t + 0.02)), o = bez(a, b, d, Math.max(0, t - 0.02)), n = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, nx = -(q[1] - o[1]) / n, ny = (q[0] - o[0]) / n, w = U.lerp(w0, w1, t) / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.unshift([p[0] - nx * w, p[1] - ny * w]); }
      poly(g, c, [...L, ...R]);
    };
    // one depth layer: painted in full colour, then washed towards the sky behind it
    const layer = (haze, fn) => { const c = U.cache(W, H, (g) => { g.lineCap = 'round'; g.lineJoin = 'round'; fn(g); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = haze; g.fillStyle = grad(g, SKY, 0, gy); g.fillRect(0, 0, W, H); }); G.drawImage(c, 0, 0, W, H); };
    const mist = (y, h, col, a) => { G.fillStyle = grad(G, [[0, col, 0], [0.6, col, a], [1, col, 0]], y - h, y + h * 0.7); G.fillRect(0, y - h, W, h * 1.7); };
    function trunk(g, x, w, col, hi) {
      shape(g, col, () => { g.moveTo(x - w * 0.5, -20); g.bezierCurveTo(x - w * 0.34, gy * 0.35, x - w * 0.55, gy * 0.75, x - w * 1.25, gy + 8); g.lineTo(x + w * 1.25, gy + 8); g.bezierCurveTo(x + w * 0.55, gy * 0.75, x + w * 0.34, gy * 0.35, x + w * 0.5, -20); });
      for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 0.74; curve(g, i % 3 ? 'rgba(8,4,24,.38)' : hi, (1.2 + r() * 2) * u, [x + a * w, -10], [x + a * w * 0.6 + (r() - 0.5) * 20 * u, gy * 0.55], [x + a * w * 2.1, gy]); }
    }
    // shelf fungus bracket: shadow, pale underside with gills, banded top
    function shelf(g, x, y, w) {
      oval(g, 'rgba(10,4,24,.35)', x + w * 0.06, y + w * 0.13, w * 0.48, w * 0.09);
      shape(g, '#f4dcb0', () => g.ellipse(x, y, w * 0.5, w * 0.13, 0, 0, Math.PI));
      for (let i = -4; i <= 4; i++) curve(g, 'rgba(150,100,80,.5)', 1 * u, [x, y + w * 0.01], [x + i * w * 0.06, y + w * 0.08], [x + i * w * 0.105, y + w * 0.1 - Math.abs(i) * w * 0.012]);
      shape(g, '#c9744a', () => g.ellipse(x, y, w * 0.5, w * 0.23, 0, Math.PI, 0));
      shape(g, '#e8a060', () => g.ellipse(x - w * 0.03, y - w * 0.02, w * 0.4, w * 0.18, 0, Math.PI, 0));
      shape(g, '#f6c486', () => g.ellipse(x - w * 0.08, y - w * 0.07, w * 0.24, w * 0.09, 0, Math.PI, 0));
      oval(g, '#ffe8c0', x, y, w * 0.5, w * 0.022);
    }
    function glowShroom(g, x, y, s, k) {
      const C = [['#a47cf0', '#6a47b8', 'rgba(170,130,255,A)'], ['#45cfc6', '#23858c', 'rgba(90,240,225,A)'], ['#eea04c', '#b8622a', 'rgba(255,180,90,A)']][k], lean = (r() - 0.5) * s * 0.5, tx = x + lean, ty = y - s;
      U.glow(g, tx, ty, s * 2.2, C[2], 0.42);
      poly(g, '#d9cfe0', [[x - s * 0.13, y], [tx - s * 0.08, ty], [tx + s * 0.08, ty], [x + s * 0.13, y]]);
      shape(g, C[0], () => { g.moveTo(tx - s * 0.6, ty); g.bezierCurveTo(tx - s * 0.55, ty - s * 0.66, tx + s * 0.55, ty - s * 0.66, tx + s * 0.6, ty); g.quadraticCurveTo(tx, ty + s * 0.14, tx - s * 0.6, ty); });
      shape(g, C[1], () => { g.moveTo(tx + s * 0.1, ty - s * 0.48); g.bezierCurveTo(tx + s * 0.44, ty - s * 0.4, tx + s * 0.57, ty - s * 0.2, tx + s * 0.6, ty); g.quadraticCurveTo(tx + s * 0.35, ty + s * 0.08, tx + s * 0.18, ty + s * 0.07); g.quadraticCurveTo(tx + s * 0.36, ty - s * 0.24, tx + s * 0.1, ty - s * 0.48); });
      for (const [a, b, d] of [[-0.3, -0.22, 0.07], [-0.04, -0.37, 0.05], [0.14, -0.2, 0.055]]) oval(g, 'rgba(255,248,235,.9)', tx + a * s, ty + b * s, d * s, d * s * 0.7);
    }
    function fern(g, x, y, s, col, tip) {
      for (let f = -3; f <= 3; f++) {
        if (!f) continue; const a = [x, y], b = [x + f * s * 0.16, y - s * (1.05 - Math.abs(f) * 0.1)], c = [x + f * s * 0.34, y - s * (0.62 - Math.abs(f) * 0.13)];
        curve(g, col, 1.8 * u, a, b, c);
        for (let i = 1; i < 9; i++) { const t = i / 9, p = bez(a, b, c, t); for (const sd of [-1, 1]) oval(g, i > 5 ? tip : col, p[0] + sd * s * 0.045 * (1 - t), p[1] + sd * s * 0.035, s * 0.085 * (1 - t * 0.7), s * 0.024, sd * 0.6 + f * 0.35); }
      }
    }
    // faceted mossy boulder
    function rock(g, x, y, w) {
      poly(g, '#4c5878', [[x - w, y], [x - w * 0.8, y - w * 0.5], [x - w * 0.2, y - w * 0.72], [x + w * 0.55, y - w * 0.58], [x + w, y]]);
      poly(g, '#6e7c9a', [[x - w * 0.8, y - w * 0.5], [x - w * 0.2, y - w * 0.72], [x + w * 0.05, y - w * 0.38], [x - w * 0.6, y - w * 0.24]]);
      poly(g, '#37405e', [[x + w * 0.55, y - w * 0.58], [x + w, y], [x + w * 0.2, y], [x + w * 0.05, y - w * 0.38]]);
      for (let i = 0; i < 16; i++) { const t = r(); oval(g, pick(['#3f7f5c', '#559a64', '#74b472']), x - w * 0.75 + t * w * 1.25, y - w * (0.52 + Math.sin(t * Math.PI) * 0.17) + r() * w * 0.12, w * (0.06 + r() * 0.1), w * 0.05); }
    }
    const leaf = (g, c, x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); shape(g, c, () => { g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * 0.62, s, 0); g.quadraticCurveTo(0, s * 0.62, -s, 0); }); g.restore(); };

    G.lineCap = 'round'; G.lineJoin = 'round';
    const cx = W * 0.62;
    paintVale(G, W, H, gy, { u, r, grad, shape, poly, oval, curve, bez, limb, layer, mist, glowShroom, fern, rock, leaf });

    // ------------------------------------------ the elder tree
    const BARK = '#352a48', SHADE = '#251d38', RIM = 'rgba(255,205,150,.3)';
    const P = (dx, h) => [cx + dx * u, gy - h * u];
    const Y = (f) => gy * f;
    const hang = [];
    layer(0.07, (g) => {
      for (const s of [-1, 1]) {
        // crown limbs with forks
        const A = [cx + s * 60 * u, Y(0.37)], B = [cx + s * 180 * u, Y(0.15)], C = [cx + s * 500 * u, -60 * u];
        const A2 = [cx + s * 215 * u, Y(0.17)], B2 = [cx + s * 350 * u, Y(0.22)], C2 = [cx + s * 590 * u, Y(0.07)];
        limb(g, SHADE, [cx + s * 40 * u, Y(0.28)], [cx + s * 90 * u, Y(0.1)], [cx + s * 210 * u, -60 * u], 80 * u, 26 * u);
        limb(g, BARK, A, B, C, 112 * u, 34 * u); limb(g, BARK, A2, B2, C2, 46 * u, 8 * u);
        curve(g, RIM, 2.5 * u, [A[0] - s * 10 * u, A[1] + 12 * u], [B[0] + s * 10 * u, B[1] + 44 * u], [C[0], C[1] + 22 * u]);
        hang.push([bez(A2, B2, C2, 0.62), (s < 0 ? 132 : 96) * u], [bez(A2, B2, C2, 0.97), 62 * u]);
      }
      // buttress roots: back pair, then the great arches
      for (const s of [-1, 1]) {
        limb(g, SHADE, P(s * 130, 190), P(s * 270, 150), P(s * 300, -14), 74 * u, 30 * u);
        limb(g, BARK, P(s * 100, 290), P(s * 390, 215), P(s * 475, -20), 120 * u, 40 * u);
        limb(g, BARK, P(s * 405, 70), P(s * 480, 40), P(s * 580, -8), 40 * u, 6 * u);
        limb(g, BARK, P(s * 160, 90), P(s * 230, 40), P(s * 345, -10), 62 * u, 14 * u);
        curve(g, RIM, 2.5 * u, P(s * 205, 268), P(s * 385, 218), P(s * 468, 60));
      }
      trunk(g, cx, 300 * u, BARK, RIM);
      shape(g, 'rgba(15,8,35,.34)', () => { g.moveTo(cx + 70 * u, -20); g.bezierCurveTo(cx + 36 * u, Y(0.35), cx + 100 * u, Y(0.75), cx + 215 * u, gy + 8); g.lineTo(cx + 375 * u, gy + 8); g.bezierCurveTo(cx + 165 * u, Y(0.75), cx + 102 * u, Y(0.35), cx + 150 * u, -20); });
      // bark plates and knots
      for (let i = 0; i < 90; i++) { const f = r(), y = Y(f), half = (118 + Math.pow(f, 3) * 190) * u, x = cx + (r() - 0.5) * 1.7 * half, len = (18 + r() * 46) * u; curve(g, r() < 0.7 ? 'rgba(12,6,30,.45)' : 'rgba(170,130,170,.22)', (1.5 + r() * 2.5) * u, [x, y], [x + (r() - 0.5) * 16 * u, y + len * 0.5], [x + (r() - 0.5) * 8 * u, y + len]); }
      for (const [dx, h, s] of [[-62, 520, 22], [74, 590, 16], [48, 380, 13]]) { const [x, y] = P(dx, h); oval(g, '#5a466c', x, y, s * u, s * 1.35 * u); oval(g, '#1a1228', x + 2 * u, y + 2 * u, s * 0.62 * u, s * 0.95 * u); curve(g, RIM, 2 * u, [x - s * 1.5 * u, y], [x - s * 1.3 * u, y + s * 2 * u], [x, y + s * 2.1 * u]); }
      // an owl keeping watch from the big knot
      const [ox, oy] = P(-60, 516); oval(g, '#8a6e6a', ox, oy + 6 * u, 11 * u, 14 * u); oval(g, '#c9ac94', ox, oy + 11 * u, 6.5 * u, 8 * u); poly(g, '#8a6e6a', [[ox - 11 * u, oy - 2 * u], [ox - 10 * u, oy - 14 * u], [ox - 3 * u, oy - 6 * u], [ox + 3 * u, oy - 6 * u], [ox + 10 * u, oy - 14 * u], [ox + 11 * u, oy - 2 * u]]);
      for (const s of [-1, 1]) { oval(g, '#ffd66b', ox + s * 4.4 * u, oy - 1 * u, 3.4 * u, 3.4 * u); oval(g, '#1a1228', ox + s * 4.4 * u, oy - 1 * u, 1.5 * u, 1.8 * u); } poly(g, '#e8a060', [[ox - 2 * u, oy + 2 * u], [ox + 2 * u, oy + 2 * u], [ox, oy + 6 * u]]);
      // moss along the root arches and over the roots' feet
      for (const s of [-1, 1]) for (let i = 0; i < 90; i++) { const t = 0.16 + r() * 0.82, p = bez(P(s * 100, 290), P(s * 390, 215), P(s * 475, -20), t), w = U.lerp(120, 40, t) * u; oval(g, pick(['#2f6652', '#3f7f5c', '#559a64', '#74b472']), p[0] + s * w * (0.2 + r() * 0.12) + (r() - 0.5) * 14 * u, p[1] - w * (0.3 + r() * 0.1) * (1 - t * 0.5), (5 + r() * 9) * u, (3 + r() * 4) * u); }
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const t = 0.3 + r() * 0.55, p = bez(P(s * 100, 290), P(s * 390, 215), P(s * 475, -20), t); curve(g, 'rgba(110,175,105,.8)', 1.6 * u, [p[0], p[1] + 14 * u], [p[0] + 6 * u, p[1] + 30 * u], [p[0] - 2 * u, p[1] + (40 + r() * 40) * u]); }
      // glowing hollow: wooden arch, door light, stair
      const hy = gy - 78 * u, arch = (c, w, h) => shape(g, c, () => { g.moveTo(cx - w * u, hy); g.bezierCurveTo(cx - w * 1.18 * u, hy - h * 0.64 * u, cx - w * 0.3 * u, hy - h * 0.72 * u, cx, hy - h * u); g.bezierCurveTo(cx + w * 0.3 * u, hy - h * 0.72 * u, cx + w * 1.18 * u, hy - h * 0.64 * u, cx + w * u, hy); });
      U.glow(g, cx, hy - 80 * u, 270 * u, 'rgba(255,190,90,A)', 0.75);
      arch('#8a6460', 90, 262); arch('#5e4252', 80, 242); arch('#1c1228', 68, 218);
      g.fillStyle = grad(g, [[0, '#fff4c4'], [0.55, '#ffcf74'], [1, '#e0782e']], hy - 190 * u, hy); g.beginPath(); g.moveTo(cx - 50 * u, hy); g.bezierCurveTo(cx - 60 * u, hy - 112 * u, cx - 16 * u, hy - 128 * u, cx, hy - 184 * u); g.bezierCurveTo(cx + 16 * u, hy - 128 * u, cx + 60 * u, hy - 112 * u, cx + 50 * u, hy); g.fill();
      // the stair carries on inside: solid steps that narrow, curve right and fade into the light
      g.save(); g.clip(); // still the doorway-light path
      let sx = cx, sy = hy, sw = 52;
      for (let i = 0; i < 9; i++) {
        const rise = (12 - i * 0.75) * u, nx = cx + i * i * 0.62 * u, nw = 50 - i * 4.6, top = sy - rise, f = i / 8;
        const mix = (a, b) => `rgb(${a.map((v, k) => Math.round(U.lerp(v, b[k], f))).join(',')})`;
        poly(g, mix([138, 82, 78], [240, 170, 92]), [[sx - sw * u, sy], [sx + sw * u, sy], [nx + nw * u, top], [nx - nw * u, top]]); // riser
        poly(g, mix([240, 192, 128], [255, 236, 170]), [[nx - nw * u, top], [nx + nw * u, top], [nx + nw * u, top + 3 * u], [nx - nw * u, top + 3 * u]]); // lit tread edge
        sx = nx; sy = top; sw = nw - 2;
      }
      g.restore();
      for (const [dx, h, s] of [[-92, 400, 21], [88, 438, 18], [10, 560, 14]]) { const [x, y] = P(dx, h); U.glow(g, x, y, s * 4 * u, 'rgba(255,190,90,A)', 0.7); oval(g, '#8a6460', x, y, (s + 6) * u, (s + 6) * u); oval(g, '#ffd877', x, y, s * u, s * u); g.strokeStyle = '#5e4252'; g.lineWidth = 3 * u; g.beginPath(); g.moveTo(x - s * u, y); g.lineTo(x + s * u, y); g.moveTo(x, y - s * u); g.lineTo(x, y + s * u); g.stroke(); poly(g, '#a47860', [[x - (s + 9) * u, y + (s + 4) * u], [x + (s + 9) * u, y + (s + 4) * u], [x + (s + 5) * u, y + (s + 10) * u], [x - (s + 5) * u, y + (s + 10) * u]]); lights.push([x, y, 60 * u]); }
      lights.push([cx, hy - 70 * u, 190 * u]);
      for (let i = 0; i < 8; i++) { const w = (54 + i * 15) * u, y = hy + i * 11 * u; g.fillStyle = '#6e5260'; g.fillRect(cx - w, y, w * 2, 12 * u); g.fillStyle = i < 3 ? '#f0c080' : '#c89878'; g.fillRect(cx - w, y, w * 2, 3 * u); for (let k = 0; k < 4; k++) { g.fillStyle = 'rgba(30,14,40,.4)'; g.fillRect(cx - w + r() * w * 2, y + 3 * u, 2 * u, 8 * u); } }
      // spiral of shelf fungi climbing the trunk
      for (const [dx, h, w] of [[-132, 232, 100], [-112, 292, 68], [128, 305, 112], [152, 250, 72], [-122, 470, 80], [-98, 515, 52], [112, 520, 66], [-90, 650, 58]]) shelf(g, cx + dx * u, gy - h * u, w * u);
      // lanterns on ropes from the outer boughs
      for (const [p, len] of hang) {
        const x = p[0], y = p[1] + len;
        curve(g, '#b09878', 1.6 * u, p, [x + 3 * u, p[1] + len * 0.5], [x, y]); U.glow(g, x, y + 15 * u, 62 * u, 'rgba(255,190,90,A)', 0.75);
        poly(g, '#ffd877', [[x - 9 * u, y + 5 * u], [x + 9 * u, y + 5 * u], [x + 11 * u, y + 24 * u], [x - 11 * u, y + 24 * u]]); poly(g, '#fff2c0', [[x - 4 * u, y + 7 * u], [x + 4 * u, y + 7 * u], [x + 5 * u, y + 22 * u], [x - 5 * u, y + 22 * u]]);
        poly(g, '#6e4c4a', [[x - 13 * u, y + 6 * u], [x, y - 3 * u], [x + 13 * u, y + 6 * u]]); g.fillStyle = '#6e4c4a'; g.fillRect(x - 12 * u, y + 23 * u, 24 * u, 4 * u); g.fillRect(x - 1 * u, y + 5 * u, 2 * u, 19 * u);
        lights.push([x, y + 15 * u, 46 * u]);
      }
      // roots garden: boulders, ferns, glowing mushrooms
      for (const [dx, w] of [[-520, 54], [-262, 40], [250, 48], [545, 66], [610, 34]]) rock(g, cx + dx * u, gy - 4 * u, w * u);
      for (const [dx, s] of [[-570, 70], [-300, 84], [-205, 52], [215, 58], [305, 90], [505, 60], [660, 72]]) fern(g, cx + dx * u, gy - 2 * u, s * u, '#2f7458', '#6cb878');
      for (const [dx, h, s, k] of [[-432, 6, 34, 1], [-398, 4, 20, 1], [-232, 8, 42, 0], [-196, 4, 24, 0], [-160, 2, 15, 2], [172, 6, 22, 2], [210, 10, 36, 1], [388, 8, 46, 0], [428, 4, 26, 0], [468, 4, 17, 1], [585, 30, 24, 2]]) glowShroom(g, cx + dx * u, gy - h * u, s * u, k);
    });
    // canopy: leaf masses (thickest above the tree) and hanging vines
    for (let i = 0; i < W / (28 * u); i++) {
      const x = r() * W, len = (40 + r() * r() * 250) * u, a = [x, 0], b = [x + 14 * u, len * 0.5], c = [x - 4 * u, len];
      curve(G, 'rgba(70,140,100,.7)', 1.5 * u, a, b, c);
      for (let y = 14 * u; y < len; y += 13 * u) { const p = bez(a, b, c, y / len), sd = r() < 0.5 ? -1 : 1; leaf(G, pick(['#3f8a60', '#2c6a54', '#52a06c']), p[0] + sd * 6 * u, p[1], (6 + r() * 3) * u, sd * (0.3 + r() * 0.7)); }
      if (r() < 0.22) { U.glow(G, c[0], c[1], 14 * u, 'rgba(180,255,210,A)', 0.8); oval(G, '#e8ffe8', c[0], c[1], 2.4 * u, 3.4 * u); }
    }
    const clumps = Math.round(W / (62 * u));
    for (const [col, lift] of [['#0e2a34', 0], ['#17414a', 1], ['#24594e', 2]]) {
      for (let i = 0; i < clumps; i++) {
        const x = (i + r()) * W / clumps, near = Math.max(0, 1 - Math.abs(x - cx) / (560 * u)), y = (r() * 50 + near * 60 - lift * 16) * u, rad = (34 + r() * 34 + near * 26) * u;
        oval(G, col, x, y - rad * 0.2, rad, rad * 0.6);
        for (let k = 0; k < 26; k++) { const a = r() * Math.PI * 2, d = 0.55 + r() * 0.6; leaf(G, col, x + Math.cos(a) * rad * d, y - rad * 0.2 + Math.sin(a) * rad * 0.68 * d, (9 + r() * 9) * u, a + (r() - 0.5)); }
        if (lift === 2) for (let k = 0; k < 6; k++) leaf(G, '#3f7f62', x + (r() - 0.5) * rad * 1.4, y + (r() - 0.2) * rad * 0.4, (7 + r() * 6) * u, r() * 3);
      }
    }
    mist(gy - 16 * u, 46 * u, '#a0d8b8', 0.2);
  }

  function makeBg() {
    bgKey = E.w + 'x' + E.h; const W = E.w, H = E.h, gy = groundY();
    lights = [];
    bg = U.cache(W, H, (g) => paintGrove(g, W, H, gy));
    // floor strip (drawn over the stem bases)
    floor = U.cache(W, H - gy + 40, (g, w) => {
      const r2 = U.rng(9); g.translate(0, 40);
      const gr = g.createLinearGradient(0, -10, 0, H - gy); gr.addColorStop(0, '#2b4a36'); gr.addColorStop(0.3, '#1b3226'); gr.addColorStop(1, '#0d1913'); g.fillStyle = gr;
      g.beginPath(); g.moveTo(0, H); g.lineTo(0, 0); for (let x = 0; x <= w; x += 24) g.lineTo(x, -4 + Math.sin(x * 0.03) * 3 + r2() * 4); g.lineTo(w, -3); g.lineTo(w, H); g.fill();
      g.fillStyle = 'rgba(150,220,140,.18)'; for (let x = 0; x <= w; x += 24) g.fillRect(x, -3 + Math.sin(x * 0.03) * 3, 24, 2);
      // grass, ferns, pebbles, mini mushrooms
      for (let i = 0; i < w / 5; i++) { const x = r2() * w, h = 6 + r2() * 18; g.strokeStyle = U.pick(['#3f7a4a', '#4f9455', '#2f6040', '#6aa860']); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x + (r2() - 0.5) * 6, -h * 0.5, x + (r2() - 0.5) * 10, -h); g.stroke(); }
      for (let i = 0; i < w / 90; i++) { const x = r2() * w, s = 0.6 + r2() * 0.6; g.save(); g.translate(x, 4); g.scale(s, s); for (const sd of [-1, 1]) { g.strokeStyle = '#3d8a4f'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(sd * 14, -26, sd * 34, -22); g.stroke(); g.fillStyle = '#4c9e5a'; for (let k = 1; k < 7; k++) { const f = k / 7, px = sd * 34 * f, py = -26 * Math.sin(f * 2.6) * 0.9; U.ellipse(g, px, py - 3, 4.5 * (1 - f * 0.5), 1.6, -sd * 0.9); g.fill(); } } g.restore(); }
      for (let i = 0; i < w / 40; i++) { g.fillStyle = U.pick(['#5a6060', '#6e7470', '#484e50']); U.ellipse(g, r2() * w, 6 + r2() * 10, 3 + r2() * 5, 2 + r2() * 3); g.fill(); }
      for (let i = 0; i < w / 70; i++) { const x = r2() * w, s = 4 + r2() * 5, c = U.pick(['#e0484f', '#eea04c', '#d8c8a8']); g.fillStyle = '#e8dcc0'; g.fillRect(x - 1.2, -s, 2.4, s + 2); g.fillStyle = c; g.beginPath(); g.ellipse(x, -s, s, s * 0.7, 0, Math.PI, 0); g.fill(); if (c === '#e0484f') { g.fillStyle = '#fff'; U.circle(g, x - s * 0.3, -s - s * 0.35, 1); g.fill(); } }
    }, true);
  }

  // ------------------------------------------------------------ mushrooms (one per icon group), cached
  function capPath(t, s, inset = 0) {
    const { L, R, mid, Yt, Yb, rim } = s, w = R - L, h = Yb - Yt;
    t.beginPath(); t.moveTo(L - rim + inset, Yb);
    t.bezierCurveTo(L - rim + inset, Yt + h * 0.18 + inset, L + w * 0.1, Yt + inset, mid, Yt + inset);
    t.bezierCurveTo(R - w * 0.1, Yt + inset, R + rim - inset, Yt + h * 0.18 + inset, R + rim - inset, Yb);
    t.quadraticCurveTo(mid, Yb + 10, L - rim + inset, Yb); t.closePath();
  }
  function topOutline(s) { // sampled upper edge (for snails)
    const { L, R, mid, Yt, Yb, rim } = s, w = R - L, h = Yb - Yt, pts = [];
    const bez = (p0, p1, p2, p3, u) => { const v = 1 - u; return v * v * v * p0 + 3 * v * v * u * p1 + 3 * v * u * u * p2 + u * u * u * p3; };
    for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([bez(L - rim, L - rim, L + w * 0.1, mid, u), bez(Yb, Yt + h * 0.18, Yt, Yt, u)]); }
    for (let i = 1; i <= 24; i++) { const u = i / 24; pts.push([bez(mid, R - w * 0.1, R + rim, R + rim, u), bez(Yt, Yt, Yt + h * 0.18, Yb, u)]); }
    return pts;
  }
  function build(g, icons, H) {
    const gy = groundY(), groups = U.clusters(icons.filter((i) => i.grow > 0.05), 135).sort((a, b) => a.y1 - b.y1);
    shrooms = groups.map((c) => {
      const k = U.outCubic(U.clamp(Math.max(...c.icons.map((i) => i.grow)), 0, 1)), r = U.rng(c.seed), st = CAPS[c.seed % CAPS.length];
      const ext = Math.max(0, (Math.max(200, (c.y1 - c.y0 + 130) * 1.25) - (c.x1 - c.x0 + 100)) / 2), L = c.x0 - 50 - ext, R = c.x1 + 50 + ext, w = R - L, Yb = c.y1 + 78, Yt = c.y0 - 52 - Math.min(70, w * 0.12);
      return { c, k, st, L, R, w, mid: (L + R) / 2, Yt, Yb, rim: 16 + w * 0.04, gy, lean: (r() - 0.5) * w * 0.18, sw: U.clamp(w * 0.2, 28, 84), glowSpots: [], seed: c.seed };
    });
    for (const s of shrooms) {
      const { L, R, mid, Yt, Yb, rim, st, k, sw, lean, gy } = s, r = U.rng(s.seed + 5);
      const tf = () => { g.save(); g.translate(mid, gy); g.scale(k, k); g.translate(-mid, -gy); };
      // soft shadow cast on the scene behind (layers composite in screen space, so they sit outside the grow transform)
      H.layer(0.35, (t) => { t.fillStyle = '#05030f'; t.save(); t.translate(mid, gy); t.scale(k, k); t.translate(-mid, -gy); capPath(t, { ...s, Yt: Yt + 14, Yb: Yb + 14, L: s.L + 10, R: s.R + 10 }); t.fill(); t.restore(); }, 10);
      tf();
      // stem
      if (gy - Yb > 16) {
        const top = Yb - 4, bx = mid + lean, sg = g.createLinearGradient(mid - sw, 0, mid + sw, 0); sg.addColorStop(0, '#8a7c68'); sg.addColorStop(0.35, '#efe4cc'); sg.addColorStop(0.6, '#e2d5b9'); sg.addColorStop(1, '#6e6252'); g.fillStyle = sg;
        g.beginPath(); g.moveTo(mid - sw * 0.42, top); g.bezierCurveTo(mid - sw * 0.5, U.lerp(top, gy, 0.5), bx - sw * 0.5, U.lerp(top, gy, 0.75), bx - sw * 0.75, gy + 2);
        g.lineTo(bx + sw * 0.75, gy + 2); g.bezierCurveTo(bx + sw * 0.5, U.lerp(top, gy, 0.75), mid + sw * 0.5, U.lerp(top, gy, 0.5), mid + sw * 0.42, top); g.closePath(); g.fill();
        g.save(); g.clip(); g.strokeStyle = 'rgba(90,70,50,.18)'; g.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const fx = -0.4 + i * 0.1; g.beginPath(); g.moveTo(mid + sw * fx, top); g.quadraticCurveTo(mid + sw * fx * 1.1 + lean * 0.4, U.lerp(top, gy, 0.5), bx + sw * fx * 1.5, gy); g.stroke(); }
        const sh = g.createLinearGradient(0, top, 0, top + 60); sh.addColorStop(0, 'rgba(20,10,30,.55)'); sh.addColorStop(1, 'rgba(20,10,30,0)'); g.fillStyle = sh; g.fillRect(mid - sw * 2, top, sw * 4, 60); g.restore();
        // skirt (annulus)
        const ry = U.lerp(top, gy, 0.2); if (gy - top > 90) { g.fillStyle = '#f4ead4'; g.beginPath(); g.moveTo(mid - sw * 0.55 + lean * 0.2, ry); g.quadraticCurveTo(mid + lean * 0.2, ry - 8, mid + sw * 0.55 + lean * 0.2, ry); for (let i = 6; i >= 0; i--) { const fx = -0.6 + i * 0.2; g.quadraticCurveTo(mid + sw * (fx + 0.1) + lean * 0.2, ry + 16, mid + sw * fx + lean * 0.2, ry + 10 + (i % 2) * 4); } g.fill(); g.strokeStyle = 'rgba(120,100,80,.35)'; g.lineWidth = 1; g.stroke(); }
        // bulb + moss at the foot
        g.fillStyle = '#d9cbb0'; U.ellipse(g, bx, gy - 4, sw * 0.8, 10); g.fill(); g.fillStyle = '#2f6a3c'; for (let i = 0; i < 7; i++) { U.blob(g, bx + (r() - 0.5) * sw * 1.8, gy - 2, 6 + r() * 8, (r() * 1e6) | 0, 0.3, 10); g.fill(); }
        // baby mushrooms by the stem
        for (let i = 0; i < 3; i++) { const x = bx + (r() < 0.5 ? -1 : 1) * (sw * 0.8 + r() * 30), h2 = 8 + r() * 14, cw = 6 + r() * 7; g.fillStyle = '#eadfc6'; g.fillRect(x - 2, gy - h2, 4, h2); g.fillStyle = st.mid; g.beginPath(); g.ellipse(x, gy - h2, cw, cw * 0.75, 0, Math.PI, 0); g.fill(); g.fillStyle = st.spot; U.circle(g, x - cw * 0.3, gy - h2 - cw * 0.4, 1.3); g.fill(); }
      }
      // gills (seen from slightly below)
      g.fillStyle = st.gill; g.beginPath(); g.moveTo(L - rim, Yb); g.quadraticCurveTo(mid, Yb + 34, R + rim, Yb); g.quadraticCurveTo(mid, Yb + 8, L - rim, Yb); g.fill();
      g.save(); g.clip(); g.strokeStyle = 'rgba(80,50,40,.35)'; g.lineWidth = 1; for (let i = 0; i <= 40; i++) { const x = U.lerp(L - rim, R + rim, i / 40); g.beginPath(); g.moveTo(x, Yb); g.lineTo(U.lerp(x, mid, 0.85), Yb + 30); g.stroke(); } const gs = g.createLinearGradient(0, Yb, 0, Yb + 30); gs.addColorStop(0, 'rgba(0,0,0,0)'); gs.addColorStop(1, 'rgba(30,10,30,.4)'); g.fillStyle = gs; g.fillRect(L - rim, Yb, R - L + rim * 2, 34); g.restore();
      // cap body
      capPath(g, s); const cg = g.createRadialGradient(mid - s.w * 0.15, Yt + (Yb - Yt) * 0.2, 10, mid, Yb, Math.max(s.w, Yb - Yt) * 0.95); cg.addColorStop(0, st.top); cg.addColorStop(0.55, st.mid); cg.addColorStop(1, st.dark); g.fillStyle = cg; g.fill();
      g.save(); g.clip();
      // darker band along the rim, glossy highlight on top
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 16; capPath(g, s); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.12)'; U.ellipse(g, mid - s.w * 0.18, Yt + (Yb - Yt) * 0.12 + 10, s.w * 0.28, 12, -0.08); g.fill();
      // soft dark pads behind the icons keep labels readable
      g.restore(); g.restore();
      H.layer(0.3 * k, (t) => { t.fillStyle = '#000'; for (const ic of s.c.icons) { t.beginPath(); t.roundRect(ic.cx - 46, ic.cy - 40, 92, 112, 18); t.fill(); } }, 8);
      tf(); capPath(g, s); g.save(); g.clip();
      // spots (never under an icon)
      const area = (s.R - s.L) * (Yb - Yt), n = Math.round(area / 2600);
      for (let i = 0, made = 0; i < n * 4 && made < n; i++) {
        const x = U.lerp(L - rim, R + rim, r()), y = U.lerp(Yt + 6, Yb - 6, r()), sz = 4 + r() * 11; if (U.onIcon(s.c.icons, x, y, sz + 4)) continue; made++;
        const edge = 1 - Math.min(1, Math.abs(x - mid) / (s.w * 0.6)) * 0.5;
        if (st.glow) { s.glowSpots.push({ x, y, sz, ph: r() * TAU }); g.fillStyle = st.spot; g.globalAlpha = 0.8; U.ellipse(g, x, y, sz * edge, sz * 0.7); g.fill(); g.globalAlpha = 1; }
        else { g.fillStyle = 'rgba(0,0,0,.18)'; U.ellipse(g, x + 1.5, y + 2, sz * edge, sz * 0.7); g.fill(); g.fillStyle = st.spot; U.blob(g, x, y, sz * 0.85, (r() * 1e6) | 0, 0.18, 12); g.fill(); g.fillStyle = 'rgba(0,0,0,.08)'; U.ellipse(g, x + sz * 0.2, y + sz * 0.2, sz * 0.5 * edge, sz * 0.35); g.fill(); }
      }
      g.restore();
      // rim outline + light catch
      capPath(g, s); g.strokeStyle = st.dark; g.lineWidth = 2; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(L - rim + 6, Yb - (Yb - Yt) * 0.35); g.bezierCurveTo(L - rim + 4, Yt + (Yb - Yt) * 0.15, L + s.w * 0.1, Yt + 3, mid - s.w * 0.05, Yt + 3); g.stroke();
      if (st.fringe) { g.fillStyle = '#fff3df'; for (let x = L - rim + 8; x < R + rim - 8; x += 11) { const yy = Yb + 1 + Math.sin(x * 0.7) * 1.5; g.beginPath(); g.arc(x, yy, 3.2, 0, Math.PI); g.fill(); } }
      g.restore();
      s.pts = topOutline(s);
    }
  }
  const terrain = U.terrain(E, build);

  // ------------------------------------------------------------ critters
  function init() {
    makeBg(); const W = E.w, H = E.h;
    flies = Array.from({ length: Math.round(W * H / 40000) + 12 }, () => ({ x: Math.random() * W, y: U.rand(H * 0.2, groundY()), a: Math.random() * TAU, ph: Math.random() * TAU, f: U.rand(1.2, 2.6), sp: U.rand(14, 30) }));
    fairies = [['255,150,220', '#ffd1f0'], ['120,230,255', '#d4f7ff'], ['255,220,120', '#fff2c4']].map(([c, core], i) => ({ c, core, x: Math.random() * W, y: H * 0.4, tx: Math.random() * W, ty: H * 0.4, trail: [], ph: i * 2, sit: 0, sp: U.rand(90, 140) }));
    snails = [0, 1, 2].map((i) => ({ si: i, u: Math.random(), dir: Math.random() < 0.5 ? 1 : -1, trail: [], c: ['#b06a32', '#c98b3c', '#8f5a9c'][i] }));
    // slugs share the snails' cap-crawling (no shell, longer, slimier); ladybugs are quicker cap crawlers
    for (let i = 0; i < 3; i++) snails.push({ si: 3 + i * 2, u: Math.random(), dir: Math.random() < 0.5 ? 1 : -1, trail: [], slug: true, c: ['#e8b830', '#e07a2a', '#c9b48a'][i], spots: i === 2 });
    for (let i = 0; i < 2; i++) snails.push({ si: 1 + i * 3, u: Math.random(), dir: Math.random() < 0.5 ? 1 : -1, trail: [], bug: true, sp: 3.2 });
    // ground crawlers: jewel beetles, a stag beetle, a caterpillar; moths that circle the glowing caps and the lantern
    crawlers = [{ k: 'beetle', c: '#2fa86a', c2: '#7ff0b0' }, { k: 'beetle', c: '#2f5fd0', c2: '#9ec0ff' }, { k: 'stag', c: '#3a2418', c2: '#8a5a3a' }, { k: 'cater', c: '#7ac24a', c2: '#e8d040' }]
      .map((o) => ({ ...o, x: Math.random() * W, dir: Math.random() < 0.5 ? 1 : -1, wait: U.rand(0, 4), ph: Math.random() * TAU, dy: U.rand(4, 16) }));
    moths = Array.from({ length: 6 }, (_, i) => ({ x: Math.random() * W, y: U.rand(H * 0.3, groundY() - 40), a: Math.random() * TAU, ph: Math.random() * TAU, tgt: null, t: 0, c: ['#d8c8a8', '#b8a890', '#e8e0d0', '#c0b4e0'][i % 4] }));
    frog = { x: W * 0.62, y: groundY() + 2, state: 'sit', t: 0, wait: 4, fx: 0, tx: 0, croak: 0, dir: -1 };
  }
  init();

  function onCap(s, u) { // position on a cap's upper edge, u 0..1 (left rim -> right rim)
    const p = s.pts, f = U.clamp(u, 0, 1) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), t = f - i, k = s.k, cx = s.mid, gy = s.gy;
    const x = U.lerp(p[i][0], p[i + 1][0], t), y = U.lerp(p[i][1], p[i + 1][1], t), a = Math.atan2(p[i + 1][1] - p[i][1], p[i + 1][0] - p[i][0]);
    return { x: cx + (x - cx) * k, y: gy + (y - gy) * k, a };
  }

  function update(dt) {
    if (bgKey !== E.w + 'x' + E.h) init();
    terrain.tick(); const W = E.w, H = E.h, m = E.mouse, t = E.time, gy = groundY(); quipCool -= dt; updChoir(dt); MushFairy.update(dt, m);
    const lamp = m.power > 0.3;
    for (const f of flies) {
      if (lamp && U.dist(f.x, f.y, m.x, m.y) < 320) { const a = Math.atan2(m.y - f.y, m.x - f.x) + 1.2, d = U.dist(f.x, f.y, m.x, m.y); f.a = U.turn(f.a, d > 50 ? a - 0.9 : a, 3 * dt); }
      else f.a += (U.noise1(t * 0.6 + f.ph * 9) - 0.5) * 5 * dt;
      f.x += Math.cos(f.a) * f.sp * dt; f.y += Math.sin(f.a) * f.sp * 0.7 * dt;
      if (f.x < -20) f.x = W + 20; if (f.x > W + 20) f.x = -20; if (f.y < H * 0.12) f.a = Math.abs(f.a); if (f.y > gy - 4) f.a = -Math.abs(f.a);
    }
    for (const fa of fairies) {
      if (fa.sit > 0) { fa.sit -= dt; if (fa.sit <= 0 && quipCool < 0 && Math.random() < 0.3) { E.say(fa.x, fa.y - 10, U.pick(['I grant wishes. terms and conditions apply.', 'this cap has better wifi', 'have you seen my wand? it is long and sparkly', 'a goblin stole my glitter again']), 2.2); quipCool = 8; } }
      else {
        const d = U.dist(fa.x, fa.y, fa.tx, fa.ty);
        if (d < 12) { if (shrooms.length && Math.random() < 0.45) { const s = U.pick(shrooms), p = onCap(s, U.rand(0.25, 0.75)); fa.tx = p.x; fa.ty = p.y - 8; fa.landing = true; } else { fa.tx = U.rand(40, W - 40); fa.ty = U.rand(H * 0.1, gy - 30); fa.landing = false; } if (fa.landing && d < 12) fa.sit = U.rand(3, 8); }
        const a = Math.atan2(fa.ty - fa.y, fa.tx - fa.x), sp = Math.min(fa.sp, d * 2 + 20); fa.x += Math.cos(a) * sp * dt + Math.sin(t * 3 + fa.ph) * 20 * dt; fa.y += Math.sin(a) * sp * dt + Math.cos(t * 4 + fa.ph) * 26 * dt;
      }
      fa.te = (fa.te || 0) + dt * 40; while (fa.te >= 1) { fa.te--; fa.trail.push({ x: fa.x + U.rand(-2, 2), y: fa.y + U.rand(-2, 2), t: 0 }); } /* a fixed 40 sparks a second, whatever the frame rate */ for (const p of fa.trail) { p.t += dt; p.y += 10 * dt; } while (fa.trail.length && fa.trail[0].t > 1.1) fa.trail.shift();
    }
    updBugs(dt, groundY());
    for (const sn of snails) {
      if (!shrooms.length) continue; const s = shrooms[sn.si % shrooms.length]; if (!s.pts) continue;
      sn.u += sn.dir * dt * (sn.bug ? 26 : sn.slug ? 9 : 7) / Math.max(80, s.w * 1.6); if (sn.u > 0.88 || sn.u < 0.12) { sn.dir *= -1; sn.u = U.clamp(sn.u, 0.12, 0.88); }
      const p = onCap(s, sn.u); sn.x = p.x; sn.y = p.y; sn.a = p.a; sn.s = s;
      const lt = sn.trail[sn.trail.length - 1], ld = lt ? U.dist(lt.x, lt.y, p.x, p.y) : 99; if (ld > 30) sn.trail.length = 0; if (ld > 4 && !sn.bug) sn.trail.push({ x: p.x, y: p.y + 1, t: 0 }); for (const q of sn.trail) q.t += dt; while (sn.trail.length && sn.trail[0].t > 40) sn.trail.shift();
      if (quipCool < 0 && Math.random() < dt * 0.01) { E.say(p.x, p.y - 12, sn.slug ? U.pick(['shells are for people with commitment issues', 'slimy, and thriving', 'I am eating your favourite icon. slowly.']) : sn.bug ? U.pick(['seven spots, zero worries', 'technically I am a beetle. surprise.']) : U.pick(['0.03 km/h. new personal best.', 'I brought my house. you rent.', 'speed is a social construct', 'started this trip in spring']), 2.6); quipCool = 9; }
    }
    // goblins (and a few elders) skulk about the forest floor: wander, stop to rummage, flee the lantern, cower when the leshen walks
    if (!goblins.length && W > 0) { const young = Math.max(3, Math.round(W / 420)), elders = Math.max(1, Math.round(W / 960)); goblins = Array.from({ length: young + elders }, (_, i) => { const old = i >= young; return { id: i, old, x: Math.random() * W, dir: Math.random() < 0.5 ? -1 : 1, v: old ? U.rand(11, 16) : U.rand(22, 38), ph: Math.random() * 6, wait: U.rand(0, 3), walk: U.rand(2, 6), carry: old ? 'staff' : ['sack', 'spear', 'lantern', 'shroom', 'none'][i % 5], size: old ? U.rand(1.35, 1.5) : U.rand(1.3, 1.7), flee: 0, cower: 0 }; }); }
    for (const gb of goblins) {
      gb.cower = leshen && Math.abs(leshen.x - gb.x) < 420 ? Math.min(1, gb.cower + dt * 3) : Math.max(0, gb.cower - dt * 2);
      const lit = m.power > 0.3 && Math.abs(m.x - gb.x) < 130 && m.y > gy - 220;
      if (lit && gb.flee <= 0) { gb.flee = 2.4; gb.dir = gb.x > m.x ? 1 : -1; if (quipCool < 0) { E.say(gb.x, gy - 112, U.pick(['the light! it SEES us!', 'scatter! hide the loot!', 'not the lantern, anything but the lantern', 'I was never here. you are dreaming.']), 2.2); quipCool = 6; } }
      if (gb.cower > 0.5) { gb.ph += dt * 2; continue; }
      if (gb.flee > 0) { gb.flee -= dt; gb.x += gb.dir * gb.v * 3.2 * dt; gb.ph += dt * 22; }
      else if (gb.wait > 0) { gb.wait -= dt; gb.ph += dt * 2; if (gb.wait <= 0) { gb.walk = U.rand(2, 7); if (Math.random() < 0.4) gb.dir *= -1; } }
      else { gb.walk -= dt; gb.x += gb.dir * gb.v * dt; gb.ph += dt * (gb.old ? 6 : 11); if (gb.walk <= 0) { gb.wait = U.rand(1.5, 5); if (quipCool < 0 && Math.random() < 0.18) { E.say(gb.x, gy - 112, U.pick(gb.old ? ['back in my day the mushrooms were taller', 'my knees. my poor ancient knees.', 'I licked every cap here. some twice.', 'youngsters. no respect for a good fungus.'] : ['shiny! mine now', 'we are NOT lost. we are exploring.', 'boss said grab the red one. which red one?', 'is mushroom soup rude in here?', 'I licked a glowing one. I can hear colours.', 'fairies taste like glitter. do not ask.']), 2.6); quipCool = 8; } } }
      if (gb.x < -40) { gb.x = -40; gb.dir = 1; } if (gb.x > W + 40) { gb.x = W + 40; gb.dir = -1; }
    }
    // the leshens: three antlered forest spirits take turns stalking through the mist behind the mushrooms, one at a time
    leshT -= dt; if (!leshen && leshT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; leshV = (leshV + 1) % LESHENS.length; leshen = { v: leshV, head: 0, x: dir > 0 ? -150 : W + 150, dir, ph: 0, stop: U.rand(0.3, 0.7), stopped: 0, said: false }; }
    if (leshen) { const L = leshen, f = L.dir > 0 ? L.x / W : 1 - L.x / W;
      if (!L.said && f > L.stop) { L.said = true; L.stopped = 5; if (quipCool < 0) { E.say(L.x, gy - 440, U.pick(['the forest remembers your browser history', 'tread softly. the moss is listening.', 'who planted a Recycle Bin in my woods?', 'I was here before the first icon', 'you may keep your shortcuts. for now.']), 3.4); quipCool = 9; } }
      if (L.stopped > 0) L.stopped -= dt; else { L.x += L.dir * 26 * dt; L.ph += dt * 1.6; }
      if (L.x < -170 || L.x > W + 170) { leshen = null; leshT = U.rand(55, 95); } }
    // fox wanders along the floor now and then
    foxT -= dt; if (!fox && foxT < 0) { const dir = Math.random() < 0.5 ? 1 : -1; fox = { x: dir > 0 ? -60 : W + 60, dir, sitT: U.rand(0.3, 0.7), sat: false, sit: 0, ph: 0 }; }
    if (fox) { if (fox.sit > 0) { fox.sit -= dt; } else { fox.x += fox.dir * 70 * dt; fox.ph += dt * 9; const f = fox.dir > 0 ? fox.x / W : 1 - fox.x / W; if (!fox.sat && f > fox.sitT) { fox.sat = true; fox.sit = U.rand(3, 6); if (quipCool < 0) { E.say(fox.x, gy - 50, U.pick(['smells like goblin. and feet.', 'I am not cunning. I am well read.', 'shh. hunting. (it is a beetle)']), 2.4); quipCool = 7; } } } if (fox.x < -90 || fox.x > W + 90) { fox = null; foxT = U.rand(35, 70); } }
    // frog: croak, hop along the floor
    frog.t += dt; frog.croak = Math.max(0, frog.croak - dt); frog.y = gy + 2;
    if (frog.state === 'sit') { frog.wait -= dt; if (Math.random() < dt * 0.25) frog.croak = 0.7; if (frog.wait < 0) { frog.state = 'hop'; frog.t = 0; frog.fx = frog.x; frog.tx = U.clamp(frog.x + U.rand(-160, 160), 40, W - 40); frog.dir = frog.tx > frog.x ? 1 : -1; } }
    else { const p = Math.min(1, frog.t / 0.5); frog.x = U.lerp(frog.fx, frog.tx, p); frog.h = Math.sin(p * Math.PI) * 34; if (p >= 1) { frog.state = 'sit'; frog.h = 0; frog.wait = U.rand(3, 9); } }
    // glowing caps shed spores
    sporeT -= dt; if (sporeT < 0 && shrooms.length) { sporeT = 0.12; const s = U.pick(shrooms); if (s.st.glow && s.k > 0.5) spores.push({ x: U.rand(s.L, s.R), y: s.Yb + 14, vx: U.rand(-6, 6), vy: U.rand(-14, 6), t: 0, life: U.rand(4, 8), c: s.st.glow }); }
    for (let i = spores.length - 1; i >= 0; i--) { const p = spores[i]; p.t += dt; p.x += (p.vx + Math.sin(t + i) * 6) * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 0.5; p.vy = U.lerp(p.vy, -6, dt * 0.4); if (p.t > p.life) spores.splice(i, 1); }
    if (spores.length > 260) spores.splice(0, spores.length - 260);
    // rain showers
    rainT -= dt; if (rainT < 0 && !raining) { raining = U.rand(16, 26); rainLines = Array.from({ length: Math.round(W * H / 9000) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: U.rand(520, 760) })); if (quipCool < 0 && shrooms.length) { const s = U.pick(shrooms); E.say(s.mid, s.Yt, U.pick(['rain! everyone under a mushroom', 'free shower. goblins, take the hint.']), 3); quipCool = 6; } }
    if (raining > 0) { raining -= dt; if (raining <= 0) { raining = 0; rainT = U.rand(80, 140); }
      for (const p of rainLines) { p.y += p.v * dt; p.x += p.v * 0.05 * dt; if (p.y > gy) { if (Math.random() < 0.3) splashes.push({ x: p.x, y: gy, t: 0 }); p.y = -20; p.x = Math.random() * W; } }
      if (shrooms.length && Math.random() < dt * 14) { const s = U.pick(shrooms), side = Math.random(); const x = side < 0.35 ? s.L - s.rim + 4 : side < 0.7 ? s.R + s.rim - 4 : U.rand(s.L, s.R), y = side < 0.7 ? s.Yb : s.Yb + 14; drops.push({ x: s.mid + (x - s.mid) * s.k, y: s.gy + (y - s.gy) * s.k, vy: 0, hang: 0.4 }); } }
    for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; if (d.hang > 0) { d.hang -= dt; continue; } d.vy += 900 * dt; d.y += d.vy * dt; if (d.y > gy) { splashes.push({ x: d.x, y: gy, t: 0 }); drops.splice(i, 1); } }
    for (let i = splashes.length - 1; i >= 0; i--) { splashes[i].t += dt; if (splashes[i].t > 0.3) splashes.splice(i, 1); } if (splashes.length > 120) splashes.splice(0, splashes.length - 120);
  }

  // goblins drawn with the leshens' craft: inked faceted shapes, three tones, real anatomy (hunched, long-armed, bent-legged)
  const GSKIN = [['#b2dc58', '#80b23e', '#4e7a34'], ['#6ed8b6', '#42a68e', '#2a6e68'], ['#eac452', '#c09236', '#865e2a']];
  const GCLOTH = [['#e4624e', '#b23a46', '#762640'], ['#a674dc', '#7a4cb4', '#4e307e'], ['#42b4cc', '#2a80a4', '#1c5472'], ['#f0a23c', '#c46e2a', '#8a4626'], ['#e264a4', '#b0407e', '#742a5a']];
  const GOLD_AGE = ['#bcd0c0', '#8ea89c', '#627c78'];
  const GFUNGUS = [['#f09a48', '#ffcc82'], ['#e86a8c', '#ffa8bc'], ['#48c4bc', '#9af0de'], ['#b084ec', '#dcc0ff']];
  const GHAIR = [['#ee5a6c', '#ff8a7a', '#b83a62'], ['#48b8e8', '#82dcf4', '#3478b8'], ['#f4a030', '#ffcc58', '#cc6a28']];
  function drawGoblin(g, gb, gy, t) {
    const old = gb.old, ink = 'rgba(34,18,32,.8)';
    const col = (c) => c === 'bone' ? '#f0e4c4' : c;
    const [S0, S1, S2] = old ? GOLD_AGE : GSKIN[gb.id % 3], [C0, C1, C2] = GCLOTH[(gb.id + (old ? 1 : 0)) % 5], [A0, A1] = GCLOTH[(gb.id + 2) % 5];
    const [F0, F1] = GFUNGUS[gb.id % 4], HAIR = GHAIR[gb.id % 3], EAR = gb.id % 3 === 2 ? '#dc7456' : '#d87a8c';
    const path = (c, fn, line = 1) => { g.beginPath(); fn(); g.closePath(); g.fillStyle = c; g.fill(); if (line) { g.strokeStyle = ink; g.lineWidth = line * 0.75; g.stroke(); } };
    const poly = (c, pts, line) => path(c, () => { g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); }, line);
    const flat = (c, pts) => poly(c, pts, 0);
    const stroke = (c, w, pts) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke(); };
    // jointed limb: one inked outline through a joint, thick to thin
    const limb = (c, pts, ws) => {
      const L = [], R = [];
      pts.forEach((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / n, ny = (b[0] - a[0]) / n, w = ws[i] / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.unshift([p[0] - nx * w, p[1] - ny * w]); });
      poly(c, [...L, ...R]);
    };
    const glow = (x, y, r, c, a) => { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, y, r, c, a); g.restore(); };
    const moving = gb.cower <= 0.5 && (gb.wait <= 0 || gb.flee > 0), ph = moving ? gb.ph : 0.9, c = gb.cower, breathe = Math.sin(t * 2.2 + gb.id) * 0.6;
    const bob = (moving ? -Math.abs(Math.cos(ph)) * 2.2 : breathe) + c * 13;
    g.save(); g.translate(gb.x, gy + 2); g.scale(gb.dir * gb.size * 0.8, gb.size * 0.8); g.lineJoin = 'round'; g.lineCap = 'round';
    g.fillStyle = 'rgba(0,0,0,.32)'; U.ellipse(g, 0, 0.5, 21, 4); g.fill();
    // elders: long embroidered robe, white whiskers or a bun, spectacles, and a lantern staff
    const WHITE = ['#fffaf0', '#dcdce8', '#aeaec8'], granny = gb.id % 2 === 1;
    const elderRobe = () => {
      const hem = Math.sin(ph) * (moving ? 2 : 0);
      poly(C1, [[-15, -57], [-4, -63], [6, -56], [10, -40], [9, -28], [14 + hem, -9], [8 + hem, -12], [3, -7], [-3, -12], [-9 - hem, -7], [-14, -12], [-21 - hem, -8], [-17, -28], [-19, -44]]);
      flat(C2, [[-15, -56], [-9, -59], [-10, -36], [-13, -10], [-20 - hem, -9], [-16, -28], [-18, -44]]);
      flat(C0, [[-2, -60], [4, -55], [8, -40], [3, -31], [0, -46]]);
      stroke('#f4c850', 2.4, [[-19 - hem, -11], [-13, -15], [-8 - hem, -10], [-3, -15], [3, -10], [8 + hem, -15], [12 + hem, -12]]);
      g.fillStyle = A0; for (const [x, y] of [[-12, -22], [-3, -21], [6, -22], [-7, -45]]) { poly(A0, [[x, y - 3.4], [x + 2.6, y], [x, y + 3.4], [x - 2.6, y]], 0.7); }
      stroke('#f4c850', 2.8, [[-17, -33], [9, -35]]); poly('#8a5434', [[-14, -32], [-7, -33], [-6, -24], [-11, -22], [-15, -25]], 1);
      if (granny) { // fringed shawl
        poly(A0, [[-19, -52], [-10, -65], [5, -64], [14, -54], [3, -47], [-4, -38], [-10, -48]]); flat(A1, [[-18, -52], [-11, -61], [-8, -50], [-5, -42], [-10, -49]]);
        for (const [x, y] of [[-16, -50], [-9, -47], [-4, -39], [3, -47], [9, -51]]) stroke('#fff0c8', 1, [[x, y], [x - 1, y + 5]]);
        g.fillStyle = '#ffdc70'; U.circle(g, 6, -55, 2.4); g.fill();
      }
    };
    const elderFace = () => {
      // bushy white brow drooping past the temple
      poly(WHITE[0], [[14, -5], [8, -10], [0, -9], [-6, -3], [-1, -5], [-3, 1], [3, -4.6], [9, -4.4]], 0.9);
      // gold spectacles on the long nose
      g.strokeStyle = '#ffd458'; g.lineWidth = 1.2; g.beginPath(); g.arc(6, -1, 4, 0, Math.PI * 2); g.moveTo(15.5, -1); g.arc(12.6, -1, 2.9, 0, Math.PI * 2); g.moveTo(2, -2); g.lineTo(-7, -3); g.stroke();
      if (granny) { // white bun under a knotted kerchief, with a fringe on the brow
        path(WHITE[1], () => g.arc(-13, -14, 7.4, 0, Math.PI * 2), 0.9); flat(WHITE[0], [[-18, -16], [-14, -20.4], [-9, -18], [-14, -16.6]]);
        poly(A0, [[12, -9], [7, -17], [-2, -18], [-9, -13], [-12, -6], [-17, 0], [-10, -2], [-13, 5], [-6, -3], [-2, -9], [5, -10]]); flat(A1, [[7, -15.6], [-2, -16.6], [-8, -12], [-1, -13.4]]);
        poly(WHITE[0], [[12, -9], [6, -11], [-1, -9.5], [3, -7], [7, -8.4], [9, -6]], 0.7);
        g.fillStyle = '#fff0c8'; for (const [x, y] of [[1, -14], [-6, -9], [7, -12]]) { U.circle(g, x, y, 1); g.fill(); }
        stroke('#c8586c', 1.8, [[-18, -21], [-6, -10]]); g.fillStyle = '#ffd458'; U.circle(g, -18.5, -21.5, 2); g.fill();
        g.fillStyle = '#7af0dc'; U.circle(g, -17.6, 5.4, 2); g.fill();
        for (const [x, y] of [[-1, 12], [3, 14]]) stroke(WHITE[1], 0.9, [[x, y], [x - 2, y + 5]]);
      } else {
        for (const [x, y] of [[-9, -17], [-3, -19]]) poly(WHITE[0], [[x - 3, -10], [x - 4, y], [x + 1, -14], [x + 3, y - 1], [x + 4, -11]], 0.8);
        const w = Math.sin(t * 1.6 + gb.id) * 1.5;
        poly(WHITE[0], [[-7, 5], [0, 11], [11, 13], [13, 18], [9 + w, 27], [8, 21], [3 + w, 36], [1, 25], [-5 + w, 30], [-5, 19], [-11, 20], [-9, 11]]);
        flat(WHITE[1], [[-7, 7], [-8, 18], [-4, 18], [-4, 27], [0, 21], [-3, 12]]);
        poly(WHITE[0], [[10, 6.4], [18, 7.6], [21, 13], [15, 11], [11, 12], [4, 8]], 0.9); // moustache
      }
    };
    const elderStaff = ([x, y]) => { // leans out ahead of the long nose
      const staff = [[x - 3, 2 - bob], [x - 2, -18], [x + 1, y], [x + 11, -54], [x + 14, -70], [x + 22, -76], [x + 28, -69]];
      g.lineJoin = 'round'; stroke(ink, 5.4, staff); stroke('#9a6844', 3.4, staff); stroke('#d09a64', 1, staff.slice(1, 5));
      const lx = x + 28 + Math.sin(t * 2 + gb.id) * 2, ly = -57, hue = granny ? ['rgba(255,150,210,A)', '#ffbce0'] : ['rgba(120,240,255,A)', '#b4f6ff'];
      stroke('#f0e4c4', 0.9, [[x + 28, -69], [lx, ly - 6]]); glow(lx, ly, 26, hue[0], 0.7 + Math.sin(t * 3 + gb.id) * 0.12);
      poly(hue[1], [[lx, ly - 7], [lx + 5.4, ly], [lx, ly + 8], [lx - 5.4, ly]], 1);
      poly('#52a06c', [[x + 12, -64], [x + 4, -73], [x + 11, -73], [x + 15, -68]], 0.8);
    };
    const leg = (p, tone, dx) => {
      const k = moving ? Math.sin(ph + p) * 9 : (p ? -7 : 7), lift = moving ? Math.max(0, Math.cos(ph + p)) * 5 : 0;
      const hip = [-6 + dx, -31 + bob], knee = [4 + dx + k * 0.55 + c * 6, -21 + c * 6 - lift * 0.4], hock = [-8 + dx + k * 0.8, -9 - lift + c * 2], ball = [-2 + dx + k, -2.5 - lift];
      limb(tone, [hip, knee, hock, ball], [10, 6.5, 4.6, 3.8]);
      poly(tone, [[ball[0] - 4, ball[1] - 2], [ball[0] + 3, ball[1] - 3], [ball[0] + 12, ball[1] + 0.5], [ball[0] + 7, ball[1] + 1], [ball[0] + 9, ball[1] + 3], [ball[0] - 3, ball[1] + 2.5]]);
      for (const e of [12, 8.6]) flat(col('bone'), [[ball[0] + e - 1.6, ball[1] + (e > 10 ? -0.6 : 1.8)], [ball[0] + e + 2.4, ball[1] + 2.6], [ball[0] + e - 1.4, ball[1] + 1.8 + (e > 10 ? -1 : 0.8)]]);
    };
    const hand = (x, y, tone) => { poly(tone, [[x - 3, y - 3.4], [x + 3, y - 3], [x + 7.5, y + 0.4], [x + 4, y + 1], [x + 6.4, y + 4], [x + 2.6, y + 3], [x + 2.6, y + 6.4], [x - 1.4, y + 3.4], [x - 3.6, y + 1]], 1.3); };
    leg(Math.PI, S2, 5);
    // far arm
    limb(S2, [[5, -54 + bob], [13, -42 + bob], [19, -33 + bob]], [6.5, 4.4, 3.6]); hand(19, -33 + bob, S2);
    if (gb.carry === 'sack') {
      path(col('#9a7a50'), () => { g.moveTo(-8, -62 + bob); g.bezierCurveTo(-20, -74 + bob, -42, -62 + bob, -39, -43 + bob); g.bezierCurveTo(-38, -29 + bob, -17, -27 + bob, -11, -40 + bob); g.bezierCurveTo(-8, -47 + bob, -5, -56 + bob, -8, -62 + bob); });
      { flat('#74583e', [[-38, -45 + bob], [-33, -33 + bob], [-20, -31 + bob], [-12, -40 + bob], [-24, -38 + bob]]); flat('#bc9c6c', [[-33, -59 + bob], [-23, -65 + bob], [-17, -61 + bob], [-30, -52 + bob]]); poly('#5c7a6a', [[-34, -50 + bob], [-25, -53 + bob], [-23, -43 + bob], [-31, -41 + bob]], 0.8); }
      poly(col('#9a7a50'), [[-11, -61 + bob], [-9, -72 + bob], [-4, -67 + bob], [1, -70 + bob], [-3, -60 + bob]]); stroke(col('#e0c890'), 1.8, [[-11, -61 + bob], [-3, -61 + bob]]);
      for (const [x, y] of [[-6, -68], [-13, -66], [-2, -73]]) { glow(x, y + bob, 8, 'rgba(255,210,90,A)', 0.55); g.fillStyle = '#ffdc70'; U.circle(g, x, y + bob, 2.1); g.fill(); }
    }
    leg(0, S1, 0);
    g.save(); g.translate(0, bob);
    // torso: humped back, narrow waist
    poly(S1, [[-13, -29], [-18, -42], [-17, -54], [-9, -63], [2, -63], [11, -55], [10, -44], [5, -36], [3, -28]]);
    flat(S2, [[-13, -29], [-18, -42], [-17, -54], [-9, -62], [-11, -46], [-7, -30]]);
    // ragged leather jerkin, loincloth flaps, belt and pouch
    poly(C1, [[-16, -55], [-6, -62], [3, -59], [8, -45], [6, -33], [10, -22], [4, -25], [2, -17], [-3, -26], [-8, -19], [-9, -27], [-17, -23], [-15, -36], [-18, -44]]);
    flat(C2, [[-16, -55], [-11, -58], [-9, -40], [-13, -26], [-16, -24], [-14, -37], [-17, -45]]);
    flat(C0, [[-4, -60], [2, -58], [7, -45], [5, -36], [1, -46]]);
    stroke(col('#d8c498'), 0.9, [[-2, -55], [3, -52]]); stroke(col('#d8c498'), 0.9, [[-1, -50], [4, -47]]);
    poly(col('#3c2830'), [[-15, -36], [7, -38], [7, -33], [-15, -31]], 1.2);
    poly(col('#b8924c'), [[-1, -38.5], [4, -39], [4.4, -32.6], [-0.6, -32]], 1); poly(col('#7c5c44'), [[-14, -32], [-7, -33], [-6, -24], [-11, -22], [-15, -25]], 1.2);
    // bright patch on the jerkin
    poly(A0, [[-13, -49], [-7, -51], [-6, -44], [-12, -42]], 0.8); stroke('#fff0c8', 0.8, [[-12, -50], [-11, -48]]); stroke('#fff0c8', 0.8, [[-8, -43], [-7, -45]]);
    // shoulder guard: a bracket fungus strapped on
    path(F0, () => { g.moveTo(-14, -55); g.quadraticCurveTo(-9, -70, 5, -60); g.quadraticCurveTo(-3, -57, -14, -55); });
    { flat(F1, [[-10, -61], [-5, -65.5], [1, -62], [-5, -62]]); stroke('#f4e4c4', 1.4, [[-12.5, -55.5], [-4, -57.5], [3.5, -59.8]]); }
    if (old) elderRobe();
    else { // scarf with a flapping tail
      const fl = Math.sin(t * 3 + gb.id) * 2 + (moving ? 3 : 0);
      poly(A1, [[-5, -62], [-18 - fl, -60 + fl * 0.6], [-27 - fl, -52 + fl], [-17 - fl * 0.5, -55 + fl * 0.4], [-6, -56]], 1);
      poly(A0, [[-7, -63], [4, -64], [11, -56], [3, -54], [-6, -57]], 1);
    }
    g.restore();
    // head, thrust forward and low
    const look = !moving ? Math.sin(t * 1.1 + gb.id * 2) * 0.17 : 0;
    g.save(); g.translate(12 + c * 3 + (old ? 3 : 0), -62 + bob + c * 4 + (old ? 5 : 0)); g.rotate(look + c * 0.38 + (old ? 0.12 : 0.04));
    poly(S2, [[2, -10], [-5, -22], [-17, -30], [-12, -20], [-14, -17], [-8, -7]]); // far ear
    path(S1, () => { g.moveTo(11, -7); g.bezierCurveTo(8, -14, -9, -16, -12, -5); g.bezierCurveTo(-14, 2, -10, 8, -5, 10); g.quadraticCurveTo(2, 15, 11, 14); g.lineTo(13, 8.5); g.lineTo(3, 6.5); g.lineTo(13, 4.5); g.quadraticCurveTo(17, 6, 24, 7); g.quadraticCurveTo(22, 0, 13, -3); });
    flat(S0, [[13, -2.4], [19, 0.6], [22.6, 5.4], [18, 2.6], [12, -0.5]]); flat(S0, [[-5, -11], [3, -12.6], [8, -9], [-2, -8.6]]);
    flat(S2, [[-11, -2], [-10, 6], [-3, 10.5], [4, 13.4], [-2, 7], [-5, 1]]);
    flat(col('#2a0e18'), [[3, 6.5], [13, 4.8], [13, 8.5]]);
    for (const [x, y, h] of [[9.4, 9.2, -5.4], [5.2, 7.8, -3], [11.4, 4.8, 2.8]]) poly(col('bone'), [[x - 1.5, y], [x + 0.5, y + h], [x + 1.6, y]], 0.7);
    // heavy brow over narrow lamp eyes
    flat(col('#1c1016'), [[0, -5], [12, -5.5], [11.4, 0.4], [4, 1], [1, -1]]);
    for (const [pts, x] of [[[[2.4, -3.4], [8, -2.6], [6.6, 0], [3.4, -0.8]], 5.2], [[[9.6, -3], [12, -3.6], [11.6, -0.8], [10, -0.8]], 10.8]]) { glow(x, -2, 9, 'rgba(255,196,70,A)', 0.55); flat(c > 0.5 ? '#fff2b0' : '#ffc94a', pts); }
    stroke('#1a0a08', 1, [[5.8, -3], [5.6, -0.4]]);
    poly(S2, [[-2, -7.5], [6, -8.6], [14, -4.4 - c * 3], [10, -3.8], [0, -5]], 1.3);
    // near ear: long, notched, swept back, with a brass ring
    poly(S1, [[-3, -5], [-14, -13], [-34, -15 + c * 12], [-24, -8 + c * 8], [-27, -5 + c * 8], [-20, -3 + c * 5], [-13, 3], [-4, 4]]);
    flat(EAR, [[-7, -4], [-15, -9.5], [-28, -12.6 + c * 11], [-18, -5 + c * 5], [-11, -0.5]]);
    g.strokeStyle = col('#e8c060'); g.lineWidth = 1.3; g.beginPath(); g.arc(-18, -0.8 + c * 5, 2.6, 0, Math.PI * 2); g.stroke();
    const hat = old ? -1 : gb.id % 3;
    if (hat === 0) for (const [x, y, e] of [[-7, -20, 0], [-13, -16, 1], [0, -20, 2]]) poly(HAIR[e], [[-3 + e, -12], [x, y], [2 + e, -13]], 1); // crest of coarse hair
    if (hat === 1) { poly(C1, [[12, -7], [6, -16], [-6, -18], [-17, -12], [-26, -1], [-14, -6], [-12, 1], [-8, -7], [3, -10]]); flat(C0, [[5, -14.6], [-5, -16.4], [-14, -11], [-4, -12.6]]); }
    if (hat === 2) { poly(col('bone'), [[10, -8], [8, -15], [-1, -18], [-10, -13], [-11, -7], [-5, -9.5], [3, -9]], 1.2); poly(col('bone'), [[-4, -16], [-9, -27], [-1, -20], [1, -17]], 1.1); }
    if (old) elderFace();
    g.restore();
    // near arm and the goods
    g.save(); g.translate(0, bob);
    const sw = moving ? Math.sin(ph) * 5 : breathe;
    const H = old ? [31 + sw * 0.4, -35] : gb.carry === 'sack' ? [-1, -61] : gb.carry === 'shroom' ? [17, -39] : [17 + sw * 0.5, -32 + sw * 0.2];
    const E2 = old ? [10, -38] : gb.carry === 'sack' ? [8, -45] : [-3 + sw * 0.4, -39];
    if (gb.carry === 'spear') {
      const x = H[0]; stroke(ink, 4.6, [[x - 7, 2 - bob], [x + 5, -84]]); stroke(col('#8a6248'), 2.4, [[x - 7, 2 - bob], [x + 5, -84]]);
      poly(col('#b8c4cc'), [[x + 2, -81], [x, -91], [x + 7.6, -104], [x + 10, -92], [x + 7, -82]], 1.4); flat(col('#e8f0f0'), [[x + 4, -83], [x + 7.6, -102], [x + 6.4, -88]]);
      for (const [dx, dy, k] of [[-8, 11, '#c8586c'], [-3, 13, '#e0a050']]) poly(col(k), [[x + 3, -80], [x + 3 + dx + sw * 0.4, -80 + dy], [x + 6 + dx * 0.4, -78]], 0.9);
    }
    if (old) elderStaff(H);
    limb(old ? C1 : S0, [[0, -55], E2, H], old ? [10, 8, 6] : [8, 5.4, 4.4]);
    poly(old ? '#f0c050' : '#8a5434', [[(E2[0] + H[0]) / 2 - 3, (E2[1] + H[1]) / 2 - 3.4], [(E2[0] + H[0]) / 2 + 4, (E2[1] + H[1]) / 2 - 2.4], [(E2[0] + H[0]) / 2 + 3, (E2[1] + H[1]) / 2 + 3.4], [(E2[0] + H[0]) / 2 - 4, (E2[1] + H[1]) / 2 + 2.4]], 1.1);
    if (gb.carry === 'shroom') {
      limb(col('#e4dcf0'), [[H[0] + 4, H[1] + 8], [H[0] + 6, H[1] - 9]], [5.4, 4]); glow(H[0] + 6, H[1] - 13, 28, 'rgba(110,255,230,A)', 0.6);
      path('#3cb4b0', () => { g.moveTo(H[0] - 7, H[1] - 8); g.bezierCurveTo(H[0] - 5, H[1] - 25, H[0] + 18, H[1] - 25, H[0] + 20, H[1] - 8); g.quadraticCurveTo(H[0] + 6, H[1] - 12, H[0] - 7, H[1] - 8); });
      flat('#90ecd8', [[H[0] - 3, H[1] - 14], [H[0] + 2, H[1] - 19.4], [H[0] + 8, H[1] - 19], [H[0] + 1, H[1] - 15]]); g.fillStyle = '#eafff6'; for (const [x, y] of [[10, -15], [15, -11.5], [3, -12]]) { U.circle(g, H[0] + x, H[1] + y, 1.5); g.fill(); }
    }
    hand(H[0], H[1], S0);
    if (gb.carry === 'lantern') {
      const lx = H[0] + 5 - sw * 0.4, ly = H[1] + 15; stroke(col('#d8c498'), 1.1, [[H[0] + 4, H[1] + 2], [lx, ly - 8]]); glow(lx, ly, 40, 'rgba(170,255,120,A)', 0.55 + Math.sin(t * 7 + gb.id) * 0.1);
      path('#c4f89a', () => { g.moveTo(lx - 5.5, ly - 5); g.bezierCurveTo(lx - 9, ly + 9, lx + 9, ly + 9, lx + 5.5, ly - 5); }); poly(col('#7c5c44'), [[lx - 6.5, ly - 8], [lx + 6.5, ly - 8], [lx + 5.5, ly - 4], [lx - 5.5, ly - 4]], 1.2);
      g.fillStyle = '#fffce0'; for (const [x, y] of [[-2, 0], [2.4, 2.6], [1, -2]]) { U.circle(g, lx + x + Math.sin(t * 5 + y) * 0.8, ly + y, 1.1); g.fill(); }
    }
    if (gb.carry === 'none' && !old) { poly(col('#b8c4cc'), [[H[0] + 4, H[1] - 1], [H[0] + 14, H[1] - 11], [H[0] + 19, H[1] - 19], [H[0] + 18, H[1] - 9], [H[0] + 7, H[1] + 3]], 1.3); stroke(col('#8a6248'), 3, [[H[0] + 1, H[1] + 4], [H[0] + 6, H[1]]]); }
    g.restore();
    g.restore();
  }
  // shared parts: antlered stag skull, drawn around its own origin
  function lPoly(g, c, pts, line) { g.fillStyle = c; U.poly(g, pts); g.fill(); if (line) { g.strokeStyle = line; g.lineWidth = 2; g.stroke(); } }
  function lLimb(g, c, pts, w0, w1, line) {
    const [a, b, d] = pts, at = (t) => { const v = 1 - t; return [v * v * a[0] + 2 * v * t * b[0] + t * t * d[0], v * v * a[1] + 2 * v * t * b[1] + t * t * d[1]]; }, L = [], R = [];
    for (let i = 0; i <= 14; i++) { const t = i / 14, p = at(t), q = at(Math.min(1, t + 0.03)), o = at(Math.max(0, t - 0.03)), n = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1, nx = -(q[1] - o[1]) / n, ny = (q[0] - o[0]) / n, w = U.lerp(w0, w1, t) / 2; L.push([p[0] + nx * w, p[1] + ny * w]); R.unshift([p[0] - nx * w, p[1] - ny * w]); }
    lPoly(g, c, [...L, ...R], line);
  }
  function lAntlers(g, c, hi, s) {
    for (const d of [-1, 1]) {
      const T = [[[d * 7, -16], [d * 30 * s, -30], [d * 46 * s, -66 * s], 9, 4], [[d * 46 * s, -66 * s], [d * 54 * s, -88 * s], [d * 44 * s, -106 * s], 4, 0.6], [[d * 22 * s, -29], [d * 44 * s, -28], [d * 66 * s, -42 * s], 5, 0.6], [[d * 36 * s, -47 * s], [d * 22 * s, -60 * s], [d * 22 * s, -82 * s], 4.4, 0.6], [[d * 46 * s, -67 * s], [d * 64 * s, -70 * s], [d * 74 * s, -90 * s], 4, 0.6]];
      for (const [a, b, e, w0, w1] of T) lLimb(g, c, [a, b, e], w0, w1, '#241418');
      g.strokeStyle = hi; g.lineWidth = 1.2; g.beginPath(); g.moveTo(d * 9, -19); g.quadraticCurveTo(d * 28 * s, -34, d * 44 * s, -66 * s); g.stroke();
    }
  }
  function lSkull(g, t, eye, eyeGlow) {
    lPoly(g, '#e9dfc8', [[-15, -14], [-8, -22], [8, -22], [15, -14], [14, -2], [8, 8], [6, 26], [2, 33], [-2, 33], [-6, 26], [-8, 8], [-14, -2]], '#241418');
    lPoly(g, '#bfae94', [[3, -21], [15, -14], [14, -2], [8, 8], [6, 26], [2, 33], [1, 10]]);
    lPoly(g, '#fffaf0', [[-12, -15], [-6, -19], [-2, -18], [-9, -9]]);
    for (const d of [-1, 1]) { lPoly(g, '#1a0c12', [[d * 3, -6], [d * 12, -11], [d * 11, 0], [d * 6, 3]]); lPoly(g, '#1a0c12', [[d * 1.2, 22], [d * 4, 19], [d * 3, 27]]); }
    g.strokeStyle = 'rgba(90,60,50,.6)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(0, -21); g.lineTo(-2, -11); g.lineTo(1, -5); g.lineTo(0, 15); g.moveTo(-9, -3); g.lineTo(-5, 7); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; for (const d of [-7.5, 7.5]) U.glow(g, d, -4, 15 + Math.sin(t * 3) * 2, eyeGlow, 0.85); g.restore();
    g.fillStyle = eye; for (const d of [-7.5, 7.5]) { U.circle(g, d, -4, 2.3); g.fill(); }
  }
  // A: bark colossus - body woven from twisted roots, hollow chest with a heart of light
  function lA(g, L, t) {
    const ink = '#1c1018', bark = '#54384a', shade = '#38243a', hi = '#8a6460';
    const step = (p) => Math.sin(L.ph + p) * (L.stopped > 0 ? 0 : 14);
    for (const [p, d, c] of [[Math.PI, 1, shade], [0, -1, bark]]) { const k = step(p); lLimb(g, c, [[d * 14, -128], [d * 34 + k * 0.4, -74], [d * 18 + k, -2]], 22, 12, ink); for (const e of [-20, -2, 22]) lLimb(g, c, [[d * 18 + k, -10], [d * 18 + k + e * 0.7, -7], [d * 18 + k + e, 3]], 8, 1, ink); }
    const arm = (d, c) => { const sw = d * Math.sin(L.ph) * (L.stopped > 0 ? 0 : 9), hx = d * 50 + sw, hy = -82; lLimb(g, c, [[d * 22, -212], [d * 64, -196], [d * 48 + sw * 0.5, -140]], 20, 11, ink); lLimb(g, c, [[d * 48 + sw * 0.5, -142], [d * 38 + sw, -112], [hx, hy]], 11, 8, ink); for (const [fx, fy] of [[-14, 26], [-3, 34], [9, 30], [17, 17]]) lLimb(g, c, [[hx, hy - 4], [hx + d * fx * 1.1, hy + 8], [hx + d * fx * 0.7, hy + fy]], 5.5, 0.5, ink); };
    arm(1, shade);
    lPoly(g, bark, [[-18, -118], [-24, -160], [-40, -205], [-26, -226], [0, -232], [26, -226], [40, -205], [24, -160], [18, -118], [6, -108], [-6, -110]], ink);
    lPoly(g, shade, [[8, -230], [26, -226], [40, -205], [24, -160], [18, -118], [6, -108], [12, -160]]);
    for (const [x, x2, c] of [[-26, -8, hi], [-14, -14, shade], [18, 6, hi], [30, 12, ink], [-34, -16, ink]]) lLimb(g, c, [[x, -222], [x2 * 2.1, -168], [x2, -112]], 5, 2);
    const beat = 0.75 + Math.sin(t * 2.2) * 0.2;
    lPoly(g, ink, [[0, -204], [14, -184], [10, -156], [0, -142], [-11, -158], [-13, -186]]);
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, -172, 44, 'rgba(120,255,190,A)', beat); g.restore();
    lPoly(g, '#b8ffd8', [[0, -184], [5, -172], [0, -160], [-5, -172]]);
    for (const x of [-7, 7]) lLimb(g, bark, [[x * 0.6, -206], [x * 1.5, -172], [-x * 0.3, -142]], 4, 3, ink);
    arm(-1, bark);
    for (let i = 0; i < 17; i++) { const f = i / 16 - 0.5, x = f * 92, y = -222 + f * f * 70, len = 16 + ((i * 37) % 30), sw = Math.sin(t * 1.4 + i) * 2; lPoly(g, i % 2 ? '#47805a' : '#35684e', [[x - 6, y - 4], [x + 6, y - 4], [x + 2 + sw, y + len]]); }
    for (let i = 0; i < 22; i++) { const f = i / 21 - 0.5; g.fillStyle = ['#4c8a5c', '#6caa6c', '#8cc47c'][i % 3]; U.ellipse(g, f * 90, -224 + f * f * 56 - (i % 3) * 3, 8, 5, f); g.fill(); }
    g.save(); g.translate(0, -246); g.rotate(L.head); lAntlers(g, '#8a6a54', '#c8a884', 1.18); lSkull(g, t, '#d8ffe8', 'rgba(110,255,180,A)'); g.restore();
  }
  // B: hooded warden - layered leaf cloak, staff with a spirit lantern
  function lB(g, L, t) {
    const ink = '#101a1c', walk = L.stopped > 0 ? 0 : 1, sway = Math.sin(L.ph) * 5 * walk;
    for (const p of [0, Math.PI]) { const k = Math.sin(L.ph + p) * 13 * walk, d = p ? -1 : 1; lLimb(g, '#3a2830', [[d * 12, -80], [d * 20 + k * 0.5, -42], [d * 14 + k, -2]], 13, 8, ink); for (const e of [-13, 15]) lLimb(g, '#3a2830', [[d * 14 + k, -7], [d * 14 + k + e * 0.6, -5], [d * 14 + k + e, 3]], 6, 1, ink); }
    // staff
    const sx = 62 + Math.sin(L.ph) * 7 * walk;
    lLimb(g, '#6e4c46', [[sx - 4, 2], [sx + 10, -130], [sx - 2, -270]], 8, 6, ink); lLimb(g, '#6e4c46', [[sx - 2, -268], [sx + 4, -302], [sx + 28, -292]], 6, 2, ink);
    const lx = sx + 28 + Math.sin(t * 1.8) * 3;
    g.strokeStyle = '#a89078'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(sx + 27, -291); g.lineTo(lx, -266); g.stroke();
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, lx, -255, 46, 'rgba(120,255,200,A)', 0.85); g.restore(); lPoly(g, '#d4ffe8', [[lx, -268], [lx + 8, -255], [lx, -242], [lx - 8, -255]], '#3c8c74');
    // cloak: rows of overlapping leaves, darkest at the hem
    lPoly(g, '#15302e', [[-22, -236], [22, -236], [44, -180], [52 + sway, -92], [58 + sway, -46], [-58 + sway, -46], [-52 + sway, -92], [-44, -180]], ink);
    const rows = [['#1d4038', 52, 58, 9], ['#255042', 76, 55, 9], ['#2e604a', 102, 51, 8], ['#377052', 130, 47, 8], ['#42805a', 158, 44, 7], ['#508e62', 186, 41, 7], ['#62a06c', 210, 34, 6]];
    for (const [c, h, w, n] of rows) for (let i = 0; i < n; i++) { const f = n > 1 ? i / (n - 1) * 2 - 1 : 0, s = sway * (1 - h / 230) + Math.sin(t * 1.5 + i + h) * 1.2, x = f * w + s, y = -h - 12 + f * f * 10; lPoly(g, c, [[x - 9, y - 10], [x, y - 16], [x + 9, y - 10], [x + 6, y + 8], [x + f * 5, y + 24 + (i % 2) * 7], [x - 6, y + 8]], ink); g.strokeStyle = 'rgba(190,240,190,.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + f * 4, y + 18); g.stroke(); }
    lLimb(g, '#4a3238', [[30, -200], [64, -168], [sx + 4, -158]], 12, 7, ink); for (const dy of [-6, 2, 10]) lLimb(g, '#4a3238', [[sx + 2, -158 + dy], [sx + 18, -157 + dy], [sx + 6, -148 + dy]], 4, 1, ink);
    lLimb(g, '#4a3238', [[-30, -200], [-62, -160], [-50 - sway, -104]], 12, 7, ink); for (const e of [-9, 0, 9]) lLimb(g, '#4a3238', [[-50 - sway, -108], [-52 - sway + e, -96], [-50 - sway + e * 0.8, -80]], 4, 0.6, ink);
    // bone charms across the chest
    g.strokeStyle = '#a89078'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-28, -214); g.quadraticCurveTo(0, -172, 28, -214); g.stroke();
    for (const [x, y] of [[-15, -198], [0, -192], [15, -198]]) lPoly(g, '#e9dfc8', [[x - 3, y], [x + 3, y], [x, y + 13]], ink);
    g.save(); g.translate(0, -244); g.rotate(L.head);
    lPoly(g, '#2c5a46', [[-34, 26], [-30, -14], [-16, -34], [0, -40], [16, -34], [30, -14], [34, 26], [16, 16], [0, 34], [-16, 16]], ink);
    lPoly(g, '#0c1416', [[-21, 14], [-20, -12], [0, -29], [20, -12], [21, 14], [0, 28]]);
    lAntlers(g, '#d8c8ac', '#fff4dc', 1.05); g.scale(0.92, 0.92); lSkull(g, t, '#e8fff4', 'rgba(90,255,210,A)'); g.restore();
  }
  // C: fungal elder - hunched, a garden of glowing caps and shelf fungi on its back, spore-lit antlers
  function lC(g, L, t) {
    const ink = '#1e1228', body = '#5c4a72', shade = '#3e3056', hi = '#9a82b0', walk = L.stopped > 0 ? 0 : 1;
    const shroom = (x, y, s, c, d, a) => { g.save(); g.translate(x, y); g.rotate(a); lPoly(g, '#e4d8ec', [[-s * 0.16, 4], [-s * 0.1, -s * 0.9], [s * 0.1, -s * 0.9], [s * 0.16, 4]], ink); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, -s, s * 2, d, 0.5); g.restore(); g.fillStyle = c; g.beginPath(); g.ellipse(0, -s * 0.84, s * 0.72, s * 0.62, 0, Math.PI, 0); g.quadraticCurveTo(0, -s * 0.66, -s * 0.72, -s * 0.84); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.6; g.stroke(); g.fillStyle = '#fff4e4'; for (const [a2, b, q] of [[-0.34, -1.1, 0.11], [0.08, -1.3, 0.09], [0.36, -1.03, 0.08]]) { U.circle(g, a2 * s, b * s, q * s); g.fill(); } g.restore(); };
    for (const [p, d, c] of [[Math.PI, 1, shade], [0, -1, body]]) { const k = Math.sin(L.ph + p) * 13 * walk; lLimb(g, c, [[d * 16, -112], [d * 38 + k * 0.4, -70], [d * 20 + k, -4]], 26, 17, ink); for (const e of [-21, 0, 23]) lLimb(g, c, [[d * 20 + k, -12], [d * 20 + k + e * 0.7, -9], [d * 20 + k + e, 3]], 10, 2, ink); }
    // back garden behind the torso
    shroom(-44, -196, 34, '#45cfc6', 'rgba(90,240,225,A)', -0.7); shroom(-22, -228, 26, '#a47cf0', 'rgba(170,130,255,A)', -0.35); shroom(46, -190, 30, '#a47cf0', 'rgba(170,130,255,A)', 0.75); shroom(30, -226, 20, '#eea04c', 'rgba(255,180,90,A)', 0.4);
    lPoly(g, body, [[-26, -102], [-46, -142], [-52, -188], [-34, -220], [0, -230], [34, -220], [52, -188], [46, -142], [26, -102], [0, -94]], ink);
    lPoly(g, shade, [[14, -228], [34, -220], [52, -188], [46, -142], [26, -102], [0, -94], [22, -150], [26, -196]]);
    for (const [x, x2] of [[-30, -14], [-12, -4], [10, 8], [30, 16]]) lLimb(g, 'rgba(24,12,40,.5)', [[x, -214], [x * 1.4, -166], [x2, -104]], 4, 1.5);
    for (const [x, y, w] of [[-38, -148, 34], [-26, -128, 24], [34, -166, 28], [22, -122, 30]]) { g.fillStyle = '#f4dcb0'; g.beginPath(); g.ellipse(x, y, w * 0.5, w * 0.13, 0, 0, Math.PI); g.fill(); g.fillStyle = '#d4825a'; g.beginPath(); g.ellipse(x, y, w * 0.5, w * 0.27, 0, Math.PI, 0); g.fill(); g.strokeStyle = ink; g.lineWidth = 1.4; g.stroke(); g.fillStyle = '#f2b680'; U.ellipse(g, x - w * 0.08, y - w * 0.14, w * 0.22, w * 0.07); g.fill(); }
    for (const d of [-1, 1]) { const sw = d * Math.sin(L.ph) * 9 * walk, hx = d * 60 + sw, hy = -62; lLimb(g, body, [[d * 38, -204], [d * 84, -178], [d * 62 + sw * 0.5, -124]], 26, 15, ink); lLimb(g, body, [[d * 62 + sw * 0.5, -128], [d * 50 + sw, -96], [hx, hy]], 15, 13, ink); for (const [fx, fy] of [[-14, 22], [0, 30], [15, 22]]) lLimb(g, body, [[hx, hy - 4], [hx + d * fx * 1.1, hy + 8], [hx + d * fx * 0.8, hy + fy]], 8, 1, ink); lLimb(g, hi, [[d * 44, -204], [d * 76, -178], [d * 62 + sw * 0.5, -134]], 3, 1); shroom(d * 52, -208, 15, '#45cfc6', 'rgba(90,240,225,A)', d * 0.5); }
    // beard of pale root threads
    g.strokeStyle = 'rgba(214,236,214,.75)'; g.lineWidth = 1.6; for (let i = -7; i <= 7; i++) { const len = 58 - Math.abs(i) * 5 + ((i * 13) & 7); g.beginPath(); g.moveTo(i * 3, -200); g.quadraticCurveTo(i * 5 + Math.sin(t * 1.3 + i) * 3, -200 + len * 0.5, i * 3.4, -200 + len); g.stroke(); }
    g.save(); g.translate(0, -222); g.rotate(L.head); lAntlers(g, '#b89ac0', '#ecd8f0', 1.16);
    for (const [x, y] of [[-53, -77], [53, -77], [-26, -95], [86, -104], [-86, -104]]) { const dy = 12 + Math.sin(t * 1.6 + x) * 3; g.strokeStyle = 'rgba(190,255,225,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + dy); g.stroke(); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, x, y + dy, 12, 'rgba(150,255,210,A)', 0.9); g.restore(); g.fillStyle = '#e8fff4'; U.circle(g, x, y + dy, 2.4); g.fill(); }
    shroom(-30, -50, 12, '#e0606a', 'rgba(255,120,130,A)', -0.5); shroom(36, -56, 10, '#e0606a', 'rgba(255,120,130,A)', 0.6);
    lSkull(g, t, '#fff4c0', 'rgba(255,200,90,A)'); g.restore();
  }
  const LESHENS = [lA, lB, lC]; // bark colossus, hooded warden, fungal elder
  function drawLeshen(g, gy, t) {
    const L = leshen, k = 1.15; L.head = L.stopped > 0 ? Math.sin(t * 0.7) * 0.15 : 0;
    g.save(); g.translate(L.x, gy); g.scale(L.dir * k, k);
    g.fillStyle = 'rgba(0,0,0,.35)'; U.ellipse(g, 0, 2, 66, 9); g.fill();
    g.lineCap = 'round'; g.lineJoin = 'round'; LESHENS[L.v](g, L, t);
    g.restore();
    for (let i = 0; i < 3; i++) { const a = t * 1.2 + i * 2.1, cx = L.x + Math.cos(a) * 112, cy = gy - 350 + Math.sin(a * 1.3) * 30, fl = Math.sin(t * 10 + i) * 4; g.strokeStyle = '#120a10'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 7, cy - fl); g.lineTo(cx, cy); g.lineTo(cx + 7, cy - fl); g.stroke(); }
  }
  function drawFox(g) {
    const gy = groundY(), x = fox.x, sit = fox.sit > 0, step = Math.sin(fox.ph), t = E.time;
    g.save(); g.translate(x, gy); g.scale(fox.dir, 1);
    g.fillStyle = 'rgba(0,0,0,.3)'; U.ellipse(g, 0, 1, 30, 4); g.fill();
    // tail
    const sw = Math.sin(t * (sit ? 2 : 6)) * 0.25; g.save(); g.translate(-24, sit ? -10 : -24); g.rotate((sit ? 0.9 : 0.3) + sw); g.fillStyle = '#d9682a'; g.beginPath(); g.moveTo(0, -5); g.quadraticCurveTo(-26, -16, -40, 2); g.quadraticCurveTo(-24, 8, 0, 5); g.fill(); g.fillStyle = '#fff4e6'; g.beginPath(); g.moveTo(-30, -6); g.quadraticCurveTo(-40, -6, -40, 2); g.quadraticCurveTo(-34, 6, -28, 4); g.fill(); g.restore();
    g.fillStyle = '#3a2016'; // legs
    if (sit) { g.fillRect(8, -16, 4, 16); g.fillRect(14, -16, 4, 16); U.ellipse(g, -10, -4, 14, 6); g.fill(); }
    else for (const [lx, p] of [[-16, 0], [-10, Math.PI], [12, Math.PI], [18, 0]]) { const s = Math.sin(fox.ph + p) * 5; g.beginPath(); g.moveTo(lx, -20); g.lineTo(lx + s, -1); g.lineWidth = 4; g.strokeStyle = '#3a2016'; g.stroke(); }
    // body
    g.fillStyle = '#e0702e'; if (sit) { g.beginPath(); g.ellipse(2, -20, 15, 16, -0.6, 0, TAU); g.fill(); } else { U.ellipse(g, 0, -24 + step * 0.8, 24, 10); g.fill(); }
    g.fillStyle = '#fff1df'; if (sit) { U.ellipse(g, 10, -22, 6, 9, -0.3); g.fill(); } else { U.ellipse(g, 6, -19 + step * 0.8, 12, 4); g.fill(); }
    // head
    const hx = sit ? 12 : 24, hy = sit ? -40 : -30 + step * 0.8; g.fillStyle = '#e0702e'; g.beginPath(); g.moveTo(hx - 8, hy - 6); g.lineTo(hx + 14, hy + 2); g.lineTo(hx - 6, hy + 8); g.closePath(); g.fill(); U.circle(g, hx - 3, hy, 8); g.fill();
    g.fillStyle = '#fff1df'; g.beginPath(); g.moveTo(hx, hy + 2); g.lineTo(hx + 14, hy + 2); g.lineTo(hx - 2, hy + 8); g.fill();
    g.fillStyle = '#e0702e'; g.beginPath(); g.moveTo(hx - 9, hy - 4); g.lineTo(hx - 7, hy - 17); g.lineTo(hx - 1, hy - 6); g.fill(); g.beginPath(); g.moveTo(hx - 3, hy - 5); g.lineTo(hx + 1, hy - 16); g.lineTo(hx + 4, hy - 4); g.fill();
    g.fillStyle = '#1a0f0a'; U.circle(g, hx + 14, hy + 2, 1.8); g.fill(); g.fillStyle = (Math.sin(t * 0.9) > 0.97) ? '#e0702e' : '#1a0f0a'; U.circle(g, hx + 1, hy - 1, 1.6); g.fill();
    g.restore();
  }
  function drawSnail(g, sn) {
    if (sn.slug || sn.bug) return drawSlugBug(g, sn);
    g.save(); g.translate(sn.x, sn.y); g.rotate(sn.a); g.scale(sn.dir, 1); const t = E.time, str = Math.sin(t * 2 + sn.si) * 0.08;
    g.fillStyle = '#9fb39a'; g.beginPath(); g.moveTo(-10, 0); g.quadraticCurveTo(0, -4, 11 * (1 + str), -2); g.quadraticCurveTo(14, -6, 12, -9); g.lineTo(9, -6); g.quadraticCurveTo(0, 2, -10, 0); g.fill();
    g.strokeStyle = '#8ea489'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(12, -8); g.lineTo(15, -15); g.moveTo(10, -8); g.lineTo(11, -14); g.stroke(); g.fillStyle = '#222'; U.circle(g, 15, -15, 1.2); g.fill(); U.circle(g, 11, -14, 1.2); g.fill();
    g.fillStyle = sn.c; U.circle(g, -2, -7, 7); g.fill(); g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = 1.3; g.beginPath(); for (let i = 0; i < 26; i++) { const a = i * 0.45, rr = 6.5 - i * 0.24; g.lineTo(-2 + Math.cos(a) * rr, -7 + Math.sin(a) * rr); } g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; U.circle(g, -4, -10, 2); g.fill();
    g.restore();
  }
  function drawSlugBug(g, sn) {
    const t = E.time; g.save(); g.translate(sn.x, sn.y); g.rotate(sn.a); g.scale(sn.dir * 1.6, 1.6);
    if (sn.bug) { // ladybug on the cap
      g.fillStyle = 'rgba(0,0,0,.25)'; U.ellipse(g, 1, -2, 6, 3); g.fill(); g.fillStyle = '#111'; U.circle(g, 5, -4, 2.6); g.fill();
      g.fillStyle = '#e8202a'; g.beginPath(); g.ellipse(0, -4.5, 6, 4.5, 0, Math.PI, 0); g.fill(); g.fillStyle = '#111'; for (const [x, y] of [[-3, -6], [0, -7.5], [3, -6], [-1.5, -4.2]]) { U.circle(g, x, y, 1); g.fill(); }
      g.strokeStyle = '#111'; g.lineWidth = 0.8; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(k * 3, -1); g.lineTo(k * 3 + Math.sin(t * 20 + k) * 1.5, 1); g.stroke(); }
    } else { // slug: long soft body, a mantle hump, eye stalks that wave
      const str = Math.sin(t * 1.6 + sn.si) * 0.1, L = 16 * (1 + str);
      g.fillStyle = sn.c; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(-L * 0.4, -5, 0, -6); g.quadraticCurveTo(L * 0.55, -8, L * 0.8, -5); g.quadraticCurveTo(L * 0.95, -2, L * 0.85, 0); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,255,.25)'; U.ellipse(g, -L * 0.1, -5, L * 0.5, 1.4); g.fill(); g.fillStyle = 'rgba(0,0,0,.15)'; U.ellipse(g, L * 0.35, -6, 5, 3); g.fill();
      if (sn.spots) { g.fillStyle = '#5a4430'; for (let k = 0; k < 6; k++) { U.circle(g, -L * 0.7 + k * L * 0.25, -3 - (k % 2) * 1.5, 1.2); g.fill(); } }
      g.strokeStyle = sn.c; g.lineWidth = 1.3; const wv = Math.sin(t * 2.4 + sn.si) * 1.5; g.beginPath(); g.moveTo(L * 0.75, -5); g.lineTo(L * 0.95 + wv, -12); g.moveTo(L * 0.7, -5); g.lineTo(L * 0.8, -11 - wv * 0.5); g.stroke(); g.fillStyle = '#222'; U.circle(g, L * 0.95 + wv, -12, 1.1); g.fill(); U.circle(g, L * 0.8, -11 - wv * 0.5, 1.1); g.fill();
    }
    g.restore();
  }
  function updBugs(dt, gy) {
    const W = E.w, m = E.mouse, t = E.time;
    for (const c of crawlers) {
      c.ph += dt * (c.k === 'cater' ? 3 : 10);
      if (c.wait > 0) { c.wait -= dt; continue; }
      const sp = c.k === 'cater' ? 7 * (0.4 + Math.max(0, Math.sin(c.ph)) * 1.2) : c.k === 'stag' ? 14 : 20; c.x += c.dir * sp * dt;
      if (Math.random() < dt * 0.12) { c.wait = U.rand(1, 4); if (Math.random() < 0.4) c.dir *= -1; }
      if (c.x < 20) c.dir = 1; if (c.x > W - 20) c.dir = -1;
      if (m.power > 0.3 && U.dist(m.x, m.y, c.x, gy + c.dy) < 70) { c.dir = m.x > c.x ? -1 : 1; c.wait = 0; }
    }
    for (const mo of moths) {
      mo.t -= dt; mo.ph += dt * 22;
      if (m.power > 0.3 && U.dist(m.x, m.y, mo.x, mo.y) < 320) mo.tgt = { x: m.x, y: m.y, lamp: true };
      else if (!mo.tgt || mo.t < 0 || mo.tgt.lamp) { mo.t = U.rand(4, 9); const glowing = shrooms.filter((s) => s.st.glow && s.k > 0.5); const s = glowing.length ? U.pick(glowing) : null; mo.tgt = s ? { x: s.mid, y: s.Yt - 20 } : { x: Math.random() * W, y: U.rand(E.h * 0.3, gy - 60) }; }
      const tx = mo.tgt.x + Math.cos(t * 1.7 + mo.ph * 0.05) * 40, ty = mo.tgt.y + Math.sin(t * 2.3 + mo.ph * 0.04) * 26;
      mo.a = U.turn(mo.a, Math.atan2(ty - mo.y, tx - mo.x) + Math.sin(mo.ph * 0.13) * 0.9, dt * 5); mo.x += Math.cos(mo.a) * 60 * dt; mo.y += Math.sin(mo.a) * 60 * dt;
    }
  }
  function drawBugs(g, gy) {
    const t = E.time;
    for (const c of crawlers) {
      const y = gy + c.dy; g.save(); g.translate(c.x, y); g.scale(c.dir * 1.7, 1.7);
      if (c.k === 'cater') { for (let i = 0; i < 7; i++) { const x = -i * 5, hump = i > 1 && i < 5 ? Math.max(0, Math.sin(c.ph)) * 4 : 0; g.fillStyle = i % 2 ? c.c : '#5aa83a'; U.circle(g, x, -3 - hump, 3.4); g.fill(); g.fillStyle = c.c2; U.circle(g, x, -5.6 - hump, 0.9); g.fill(); } g.fillStyle = '#3a5a2a'; U.circle(g, 3, -3.5, 3.2); g.fill(); g.fillStyle = '#111'; U.circle(g, 4.2, -4.4, 0.9); g.fill(); }
      else {
        const big = c.k === 'stag' ? 1.3 : 1; g.scale(big, big); g.fillStyle = 'rgba(0,0,0,.3)'; U.ellipse(g, 0, 0, 9, 2); g.fill();
        g.strokeStyle = '#1a1210'; g.lineWidth = 1; for (let k = -1; k <= 1; k++) { const s = Math.sin(c.ph + k * 2) * (c.wait > 0 ? 0 : 2); g.beginPath(); g.moveTo(k * 4, -3); g.lineTo(k * 4 + 2 + s, 0); g.stroke(); }
        g.fillStyle = c.c; g.beginPath(); g.ellipse(-1, -5, 8, 5, 0, Math.PI, 0); g.fill(); g.fillStyle = c.c2; g.globalAlpha = 0.6; U.ellipse(g, -3, -8, 3.5, 1.2); g.fill(); g.globalAlpha = 1;
        g.strokeStyle = 'rgba(0,0,0,.4)'; g.beginPath(); g.moveTo(-1, -10); g.lineTo(-1, -5); g.stroke();
        g.fillStyle = '#1a1210'; U.circle(g, 7.5, -4, 2.6); g.fill();
        if (c.k === 'stag') { g.strokeStyle = '#5a3a22'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(9, -5); g.quadraticCurveTo(15, -10, 15, -5); g.moveTo(9, -3); g.quadraticCurveTo(15, -1, 14, -4); g.stroke(); }
      }
      g.restore();
    }
    for (const mo of moths) { const fl = Math.abs(Math.sin(mo.ph)); g.save(); g.translate(mo.x, mo.y); g.rotate(mo.a); g.scale(1.5, 1.5); g.fillStyle = mo.c; for (const sd of [-1, 1]) { U.ellipse(g, -1, sd * 4 * fl, 4, 4.5 * fl + 0.4); g.fill(); } g.fillStyle = '#6a5a48'; U.ellipse(g, 0, 0, 4, 1.4); g.fill(); g.restore(); }
  }
  function drawFrog(g) {
    const f = frog, y = f.y - (f.h || 0); g.save(); g.translate(f.x, y); g.scale(f.dir, 1);
    if (f.croak > 0) { g.fillStyle = 'rgba(240,230,170,.9)'; U.circle(g, 6, -4, 4 + Math.sin(f.croak * 12) * 2); g.fill(); }
    g.fillStyle = '#3e8f3a'; U.ellipse(g, 0, -7, 11, 7); g.fill(); g.fillStyle = '#2f6e2c'; U.ellipse(g, -6, -3, 6, 4); g.fill(); g.fillStyle = '#4fae46'; U.circle(g, 5, -12, 4); g.fill(); U.circle(g, -1, -12, 4); g.fill(); g.fillStyle = '#111'; U.circle(g, 6, -12.5, 1.6); g.fill(); U.circle(g, 0, -12.5, 1.6); g.fill(); g.restore();
  }

  function draw(g) {
    const t = E.time, W = E.w, H = E.h, m = E.mouse, gy = groundY();
    g.drawImage(bg, 0, 0, W, H);
    // windows, doorway and lanterns of the elder tree flicker softly
    g.save(); g.globalCompositeOperation = 'lighter';
    lights.forEach(([x, y, rad], i) => U.glow(g, x, y, rad, 'rgba(255,170,70,A)', 0.1 + Math.sin(t * 1.7 + i * 2.3) * 0.05 + Math.sin(t * 4.3 + i) * 0.025));
    g.restore();
    // glowing caps light the mist around them
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const s of shrooms) if (s.st.glow && s.k > 0.2) U.glow(g, s.mid, (s.Yt + s.Yb) / 2, Math.max(s.w, s.Yb - s.Yt) * 0.95, s.st.glow, (0.1 + Math.sin(t * 0.8 + s.seed) * 0.04) * s.k);
    g.restore();
    if (leshen) { U.glow(g, leshen.x, gy - 170, 190, 'rgba(150,240,200,A)', 0.4); drawLeshen(g, gy, t); } // spirit light keeps it readable against the elder tree
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // pulsing glow spots
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const s of shrooms) if (s.st.glow) for (const p of s.glowSpots) { const k = s.k, x = s.mid + (p.x - s.mid) * k, y = s.gy + (p.y - s.gy) * k; U.glow(g, x, y, p.sz * 2.6 * k, s.st.glow, 0.35 + Math.sin(t * 1.6 + p.ph) * 0.25); }
    g.restore();
    // slime trails + snails
    g.strokeStyle = 'rgba(200,230,255,.35)'; g.lineWidth = 1.5; for (const sn of snails) { if (sn.trail.length < 2) continue; g.beginPath(); sn.trail.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.stroke(); }
    for (const sn of snails) if (sn.s) drawSnail(g, sn);
    g.drawImage(floor, 0, gy - 40, W, floor.height);
    drawBugs(g, gy);
    if (fox) drawFox(g);
    for (const gb of goblins) drawGoblin(g, gb, gy, t);
    drawFrog(g);
    // spores
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const p of spores) { const a = Math.min(1, p.t, (p.life - p.t)) * 0.8; U.glow(g, p.x, p.y, 5, p.c, a); }
    // fireflies
    const dim = raining > 0 ? 0.35 : 1;
    for (const f of flies) { const b = Math.pow(0.5 + 0.5 * Math.sin(t * f.f + f.ph), 3) * dim; if (b < 0.03) continue; U.glow(g, f.x, f.y, 14, 'rgba(215,255,120,A)', b * 0.8); g.fillStyle = `rgba(250,255,200,${b})`; g.fillRect(f.x - 1, f.y - 1, 2, 2); }
    // fairies with sparkle trails
    for (const fa of fairies) {
      for (const p of fa.trail) { const a = 1 - p.t / 1.1; U.glow(g, p.x, p.y, 5 * a + 1, `rgba(${fa.c},A)`, a * 0.7); }
      U.glow(g, fa.x, fa.y, 22, `rgba(${fa.c},A)`, 0.8); const fl = Math.abs(Math.sin(t * 40 + fa.ph)); g.fillStyle = 'rgba(255,255,255,.55)'; U.ellipse(g, fa.x - 4, fa.y - 3, 5, 2.5 * fl + 0.5, -0.5); g.fill(); U.ellipse(g, fa.x + 4, fa.y - 3, 5, 2.5 * fl + 0.5, 0.5); g.fill(); g.fillStyle = fa.core; U.circle(g, fa.x, fa.y, 2.6); g.fill();
    }
    g.restore();
    // rain + drips
    if (raining > 0) { const a = Math.min(1, raining / 3, 1); g.strokeStyle = `rgba(190,200,255,${0.28 * a})`; g.lineWidth = 1; g.beginPath(); for (const p of rainLines) { g.moveTo(p.x, p.y); g.lineTo(p.x - 1, p.y - 14); } g.stroke(); }
    g.fillStyle = 'rgba(200,220,255,.8)'; for (const d of drops) { U.ellipse(g, d.x, d.y, 1.8, d.hang > 0 ? 2 + (0.4 - d.hang) * 5 : 3.2); g.fill(); }
    g.strokeStyle = 'rgba(200,220,255,.6)'; g.lineWidth = 1; for (const s of splashes) { const k = s.t / 0.3; g.beginPath(); g.moveTo(s.x - 6 * k, s.y - 5 * k); g.lineTo(s.x, s.y); g.lineTo(s.x + 6 * k, s.y - 5 * k); g.stroke(); }
    drawChoir(g, t);
    MushFairy.draw(g, m, t); // fairy cursor
  }
  // ------------------------------------------------------------ the choir: small glowing mushrooms you plant and bounce
  const CHOIR = [['#a47cf0', '#6a47b8', 'rgba(170,130,255,A)'], ['#45cfc6', '#23858c', 'rgba(90,240,225,A)'], ['#eea04c', '#b8622a', 'rgba(255,180,90,A)'], ['#f070a8', '#b23a72', 'rgba(255,120,190,A)']];
  function surfaceBelow(x, y) { // the first cap rim or the forest floor at or below the click
    let best = { y: groundY() - 2, a: 0 };
    for (const sh of shrooms) { let pu = null, dx = 1e9; for (let u = 0; u <= 1.0001; u += 0.02) { const p = onCap(sh, u); if (Math.abs(p.x - x) < dx) { dx = Math.abs(p.x - x); pu = p; } } if (pu && dx < 8 && pu.y > y - 30 && pu.y < best.y) best = { y: pu.y, a: pu.a }; }
    return best;
  }
  const clear = (x, y, s) => ![[0, 0], [0, -s], [-s * 0.6, -s * 0.9], [s * 0.6, -s * 0.9]].some(([dx, dy]) => U.onIcon(E.icons, x + dx, y + dy, 8));
  function chime(c, delay) { c.wait = delay; c.queued = true; }
  function updChoir(dt) {
    for (let i = choir.length - 1; i >= 0; i--) { const c = choir[i]; c.grow = Math.min(1, c.grow + dt * 2.2); c.age += dt; c.lit = Math.max(0, c.lit - dt * 1.3);
      c.v += (-c.sq * 160 - c.v * 9) * dt; c.sq += c.v * dt; // squash spring
      if (c.queued && (c.wait -= dt) <= 0) { c.queued = false; c.v -= 11; c.lit = 1; for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + U.rand(-1, 1), v = U.rand(30, 90); spores.push({ x: c.x, y: c.y - c.s, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: U.rand(1.2, 2.4), c: CHOIR[c.k][2] }); } c.motes = 1; }
      c.motes = Math.max(0, (c.motes || 0) - dt * 0.8);
      if (c.age > 240) c.wilt = (c.wilt || 0) + dt / 3; if (c.wilt >= 1 || terrain.version !== c.ver) choir.splice(i, 1); }
  }
  function drawChoir(g, t) {
    for (const c of choir) {
      const s = c.s * c.grow * (1 - (c.wilt || 0) * 0.5), sq = U.clamp(c.sq, -0.45, 0.45), C = CHOIR[c.k], tx = c.x, ty = c.y - s * (1 - sq * 0.6);
      U.glow(g, tx, ty - s * 0.2, s * (2.2 + c.lit * 2), C[2], 0.35 + c.lit * 0.55 + Math.sin(t * 2 + c.ph) * 0.05);
      g.fillStyle = '#d9cfe0'; g.beginPath(); g.moveTo(c.x - s * 0.13, c.y); g.lineTo(tx - s * 0.08, ty); g.lineTo(tx + s * 0.08, ty); g.lineTo(c.x + s * 0.13, c.y); g.closePath(); g.fill(); // stem
      const w = s * 0.6 * (1 + sq * 0.35), h = s * 0.66 * (1 - sq * 0.5);
      g.fillStyle = C[0]; g.beginPath(); g.moveTo(tx - w, ty); g.bezierCurveTo(tx - w * 0.92, ty - h, tx + w * 0.92, ty - h, tx + w, ty); g.quadraticCurveTo(tx, ty + s * 0.14, tx - w, ty); g.fill(); // cap
      g.fillStyle = C[1]; g.beginPath(); g.moveTo(tx + w * 0.17, ty - h * 0.73); g.bezierCurveTo(tx + w * 0.73, ty - h * 0.6, tx + w * 0.95, ty - h * 0.3, tx + w, ty); g.quadraticCurveTo(tx + w * 0.58, ty + s * 0.08, tx + w * 0.3, ty + s * 0.07); g.quadraticCurveTo(tx + w * 0.6, ty - h * 0.36, tx + w * 0.17, ty - h * 0.73); g.fill(); // shaded side
      g.fillStyle = 'rgba(255,248,235,.9)'; for (const [a, b, d] of [[-0.5, -0.33, 0.07], [-0.07, -0.56, 0.05], [0.23, -0.3, 0.055]]) { g.beginPath(); g.ellipse(tx + a * w, ty + b * h, d * s, d * s * 0.7, 0, 0, TAU); g.fill(); }
      if (c.lit > 0.05) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = c.lit; g.fillStyle = C[0]; g.beginPath(); g.moveTo(tx - w, ty); g.bezierCurveTo(tx - w * 0.92, ty - h, tx + w * 0.92, ty - h, tx + w, ty); g.quadraticCurveTo(tx, ty + s * 0.14, tx - w, ty); g.fill(); g.restore(); }
      if (c.motes > 0) { g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const u = 1 - c.motes, my = ty - h - u * 50 - k * 9; U.glow(g, tx + Math.sin(u * 6 + k * 1.7) * 8, my, 7, C[2], c.motes * (1 - k * 0.2)); } g.restore(); } // a chime of light rising
    }
  }
  function click(x, y) {
    if (U.onIcon(E.icons, x, y, 0)) return; // selecting an icon stays quiet
    for (const f of flies) if (U.dist(f.x, f.y, x, y) < 200) f.a = Math.atan2(f.y - y, f.x - x);
    const hit = choir.filter((c) => Math.abs(c.x - x) < c.s * 1.1 && y < c.y + 8 && y > c.y - 160).sort((p, q) => Math.abs(p.y - y) - Math.abs(q.y - y))[0]; // clicking on (or just above) one bounces it
    if (hit) { // bounce it, and the chime ripples through the rest, nearest first
      chime(hit, 0); choir.filter((c) => c !== hit).sort((p, q) => Math.abs(p.x - hit.x) - Math.abs(q.x - hit.x)).forEach((c, i) => chime(c, 0.16 * (i + 1)));
      if (quipCool < 0 && choir.length > 3) { E.say(hit.x, hit.y - 60, U.pick(['the forest is humming along', 'encore! ENCORE!', 'that one was flat. the purple one.']), 2); quipCool = 8; }
      return;
    }
    const sf = surfaceBelow(x, y), sz = U.rand(18, 26); let px = x, py = sf.y;
    if (!clear(px, py, sz)) { py = groundY() - 2; if (!clear(px, py, sz)) return; }
    MushFairy.click(px, py);
    if (choir.length >= 7) choir[0].wilt = Math.max(choir[0].wilt || 0, 0.01), choir[0].age = 999;
    const c = { x: px, y: py, s: sz, k: choir.length % CHOIR.length, grow: 0, sq: 0, v: 0, lit: 1, age: 0, ph: Math.random() * TAU, ver: terrain.version, motes: 0 };
    choir.push(c); chime(c, 0.25);
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + U.rand(-1.2, 1.2), v = U.rand(20, 70); spores.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: U.rand(1, 2), c: CHOIR[c.k][2] }); }
    if (quipCool < 0) { E.say(px, py - 50, U.pick(['a new voice for the choir', 'bless you', 'spores, the original cloud storage']), 1.8); quipCool = 8; }
  }
  return { dbg: () => ({ choir, goblins, leshen, summon(k) { if (k === 'leshen') leshT = 0; } }), update, draw, click, resize() { init(); terrain.tick(); } };
};

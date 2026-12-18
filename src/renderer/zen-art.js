'use strict';
// Painters for the Zen Garden backdrop: twilight sky, a far Buddha carved in its cliff shrine, one pagoda on its own
// mountain. Painted into an offscreen canvas by modes/zen.js; nothing here runs per frame.
const ZenArt = (() => {
  const TAU = Math.PI * 2;
  const grad = (g, y0, y1, stops) => { const gr = g.createLinearGradient(0, y0, 0, y1); stops.forEach(([p, c]) => gr.addColorStop(p, c)); return gr; };
  const path = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const poly = (g, pts, fill) => { path(g, pts); g.fillStyle = fill; g.fill(); };
  const circ = (g, x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill(); };
  const oval = (g, x, y, rx, ry, fill) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); g.fillStyle = fill; g.fill(); };
  const mist = (g, W, y, h, rgb, a) => { g.fillStyle = grad(g, y - h, y, [[0, `rgba(${rgb},0)`], [1, `rgba(${rgb},${a})`]]); g.fillRect(0, y - h, W, h + 2); };
  const cloudBar = (g, x, y, w, h, c) => { oval(g, x, y, w, h, c); oval(g, x + w * 0.35, y - h * 0.8, w * 0.5, h * 0.8, c); oval(g, x - w * 0.4, y + h * 0.7, w * 0.55, h * 0.6, c); };
  function sky(g, W, H, ly, sun, q, stops, o = {}) {
    g.fillStyle = grad(g, 0, ly, stops); g.fillRect(0, 0, W, H);
    for (let i = 0; i < (o.stars ?? 110); i++) circ(g, q() * W, q() * ly * 0.42, 0.5 + q() * 0.8, `rgba(255,255,255,${0.15 + q() * 0.55})`);
    U.glow(g, sun.x, sun.y, sun.r * (o.halo ?? 5), `rgba(${o.glow || '255,190,150'},A)`, 0.55); U.glow(g, sun.x, sun.y, sun.r * 2, `rgba(${o.glow || '255,225,190'},A)`, 0.6);
    circ(g, sun.x, sun.y, sun.r, o.disc || '#fff3dc');
    for (let i = 0; i < (o.clouds ?? 8); i++) cloudBar(g, q() * W, ly * (0.1 + q() * 0.48), 110 + q() * 220, 3 + q() * 5, `rgba(${o.cloud || '255,190,175'},${0.14 + q() * 0.2})`);
  }
  function karstRange(g, W, base, hMin, hMax, wMin, wMax, col, seed, rim) {
    const q = U.rng(seed); let x = -60;
    while (x < W + 60) {
      const w = wMin + q() * (wMax - wMin), h = hMin + q() * (hMax - hMin), lean = (q() - 0.5) * w * 0.3;
      const shape = () => { g.beginPath(); g.moveTo(x, base + 6); g.bezierCurveTo(x + w * 0.12, base - h * 0.5, x + w * 0.1 + lean, base - h * 1.12, x + w * 0.5 + lean, base - h); g.bezierCurveTo(x + w * 0.9 + lean, base - h * 1.04, x + w * 0.86, base - h * 0.45, x + w, base + 6); g.closePath(); };
      shape(); g.fillStyle = col; g.fill();
      if (rim) { g.save(); shape(); g.clip(); g.fillStyle = rim; g.beginPath(); g.moveTo(x + w * 0.52 + lean, base - h - 8); g.quadraticCurveTo(x + w * 0.62, base - h * 0.5, x + w * 0.5, base + 8); g.lineTo(x + w * 1.4, base + 8); g.lineTo(x + w * 1.4, base - h - 8); g.fill(); g.restore(); }
      x += w * (0.62 + q() * 0.3);
    }
  }
  function ridge(g, W, base, amp, col, seed) { const q = U.rng(seed), p = q() * 9; g.beginPath(); g.moveTo(0, base + 8); for (let x = 0; x <= W + 10; x += 10) g.lineTo(x, base - amp * (0.55 + 0.45 * Math.sin(x * 0.0045 + p) * Math.cos(x * 0.0017 + p * 2)) - Math.sin(x * 0.021 + p) * 5); g.lineTo(W, base + 8); g.fillStyle = col; g.fill(); }
  function roof(g, x, y, w, h, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x - w - h * 0.7, y - h * 0.15); g.quadraticCurveTo(x - w * 0.8, y - h * 0.25, x - w * 0.5, y - h); g.lineTo(x + w * 0.5, y - h); g.quadraticCurveTo(x + w * 0.8, y - h * 0.25, x + w + h * 0.7, y - h * 0.15); g.lineTo(x + w * 0.8, y); g.lineTo(x - w * 0.8, y); g.closePath(); g.fill(); }
  function hall(g, x, y, k, tiers, body, top, win = '#ffd28a') {
    g.save(); g.translate(x, y); g.scale(k, k); let by = 0, w = 36;
    for (let i = 0; i < tiers; i++) { g.fillStyle = body; g.fillRect(-w * 0.68, by - 16, w * 1.36, 16); g.fillStyle = win; for (let j = -2; j <= 2; j++) if (Math.abs(j * 9) < w * 0.6) g.fillRect(j * 9 - 2, by - 12, 4, 7); roof(g, 0, by - 15, w, 12, top); by -= 25; w *= 0.8; }
    g.strokeStyle = top; g.lineWidth = 2; g.beginPath(); g.moveTo(0, by); g.lineTo(0, by - 20); g.stroke(); for (let k2 = 0; k2 < 3; k2++) oval(g, 0, by - 5 - k2 * 5, 4 - k2, 1.2, top);
    g.restore();
  }
  function pineTuft(g, x, y, s, col) { oval(g, x, y, 15 * s, 4.5 * s, col); oval(g, x + 5 * s, y - 5 * s, 10 * s, 4 * s, col); g.fillStyle = col; g.fillRect(x - 1.5 * s, y, 3 * s, 8 * s); }
  function layer(g, W, H, paint, tint, a) { const k = U.bgScale * res, c = document.createElement('canvas'); c.width = Math.ceil(W * k); c.height = Math.ceil(H * k); const x = c.getContext('2d'); x.scale(k, k); paint(x); x.globalCompositeOperation = 'source-atop'; x.fillStyle = tint(x); x.globalAlpha = a; x.fillRect(0, 0, W, H); g.drawImage(c, 0, 0, W, H); c.width = c.height = 0; }
  const haze = (g, W, H, ly, paint, a = 1) => layer(g, W, H, paint, (x) => grad(x, ly - H * 0.5, ly, [[0, 'rgba(112,82,138,.55)'], [1, 'rgba(232,160,160,1)']]), a);
  function twilight(g, W, H, ly, sun, q, o = {}) {
    sky(g, W, H, ly, sun, q, [[0, '#161b44'], [0.36, '#36316a'], [0.62, '#6b4880'], [0.82, '#b86a88'], [1, '#f3a687']], { stars: 230, disc: '#fff0dc', glow: '255,180,170', cloud: '226,150,178', clouds: 9, halo: o.halo ?? 4 });
    g.fillStyle = grad(g, ly - 70, ly, [[0, 'rgba(255,184,130,0)'], [1, 'rgba(255,196,138,.55)']]); g.fillRect(0, ly - 70, W, 74);
  }
  // seated Buddha, origin at the middle of the plinth top; about 450 units tall
  function buddha(g, x, y, k) {
    const stone = '#a2829c', shade = '#7d6488', lite = '#c9a0a6', rim = '#f0bda8', line = '#664d72';
    const B = (d, fill) => { g.fillStyle = fill; g.fill(new Path2D(d)); };
    const S = (d, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(new Path2D(d)); };
    g.save(); g.translate(x, y); g.scale(k, k);
    U.glow(g, 0, -300, 250, 'rgba(255,205,150,A)', 0.4);
    // flame-leaf aureole and halo ring
    B('M -150 -70 C -190 -250 -130 -400 0 -478 C 130 -400 190 -250 150 -70 Z', 'rgba(94,70,120,.85)');
    S('M -150 -70 C -190 -250 -130 -400 0 -478 C 130 -400 190 -250 150 -70', 'rgba(255,214,168,.65)', 4);
    S('M -128 -80 C -160 -240 -112 -372 0 -446 C 112 -372 160 -240 128 -80', 'rgba(255,214,168,.28)', 2.5);
    g.strokeStyle = 'rgba(255,224,176,.8)'; g.lineWidth = 4; g.beginPath(); g.arc(0, -322, 80, 0, TAU); g.stroke();
    // crossed legs
    B('M -158 -8 C -170 -58 -120 -86 -64 -88 L 64 -88 C 120 -86 170 -58 158 -8 C 90 6 -90 6 -158 -8 Z', shade);
    B('M -158 -8 C -170 -58 -120 -86 -64 -88 L -10 -86 C -70 -70 -110 -44 -104 -4 Z', stone);
    S('M -120 -14 C -70 -48 -10 -50 40 -20 M 122 -14 C 74 -50 20 -46 -22 -26', line, 3.5);
    // torso, arms and robe
    B('M -92 -70 C -100 -128 -96 -196 -76 -222 C -60 -240 -34 -246 -18 -250 L 18 -250 C 34 -246 60 -240 76 -222 C 96 -196 100 -128 92 -70 C 40 -52 -40 -52 -92 -70 Z', stone);
    B('M -18 -250 C -50 -242 -80 -232 -88 -200 C -100 -160 -98 -110 -92 -70 L -66 -66 C -74 -140 -58 -214 -4 -248 Z', lite);
    B('M -84 -208 C -112 -182 -118 -112 -92 -86 C -70 -70 -36 -74 -14 -84 L -18 -100 C -46 -94 -70 -98 -74 -112 C -80 -134 -70 -166 -60 -184 Z', lite);
    B('M 84 -208 C 112 -182 118 -112 92 -86 C 70 -70 36 -74 14 -84 L 18 -100 C 46 -94 70 -98 74 -112 C 80 -134 70 -166 60 -184 Z', shade);
    B('M -20 -250 L 0 -204 L 20 -250 Z', lite);
    S('M -22 -250 C 4 -190 40 -160 78 -150 M -34 -232 C -8 -168 30 -132 80 -122 M -50 -206 C -30 -150 8 -114 56 -100', line, 2.6);
    // neck with its folds
    B('M -17 -276 L 17 -276 L 20 -246 C 8 -240 -8 -240 -20 -246 Z', stone);
    S('M -13 -258 C -4 -254 4 -254 13 -258 M -15 -250 C -5 -245 5 -245 15 -250', line, 1.8);
    // long ears
    for (const s of [-1, 1]) { g.save(); g.scale(s, 1); B('M 33 -334 C 46 -338 48 -318 45 -300 C 44 -286 42 -272 36 -272 C 31 -272 32 -284 33 -292 Z', s < 0 ? lite : shade); S('M 39 -324 C 43 -314 40 -302 37 -296', line, 1.6); g.restore(); }
    // face: soft oval narrowing to the chin, shaded from the right
    const fg = g.createLinearGradient(-36, 0, 36, 0); fg.addColorStop(0, '#dab0ac'); fg.addColorStop(0.5, '#bd96a4'); fg.addColorStop(1, '#8d7192');
    B('M 0 -364 C 27 -364 37 -345 36 -320 C 35 -294 20 -270 0 -268 C -20 -270 -35 -294 -36 -320 C -37 -345 -27 -364 0 -364 Z', fg);
    // brows flowing into the nose, heavy lowered lids, small calm mouth
    S('M -27 -325 C -21 -333 -10 -333 -4 -325 L -3.5 -304 M 27 -325 C 21 -333 10 -333 4 -325', line, 1.6);
    S('M -4 -304 C -6 -299 -2 -298 0 -299 C 2 -298 6 -299 4 -304', line, 1.4);
    for (const s of [-1, 1]) { g.save(); g.scale(s, 1); B('M 8 -318 C 13 -323 22 -322 27 -317 C 21 -315 14 -315 8 -318 Z', '#a98499'); S('M 8 -318 C 14 -314.5 21 -314.5 28 -317.5', '#4f3a60', 1.8); g.restore(); }
    B('M -9 -287 C -5 -291 -2 -290 0 -289 C 2 -290 5 -291 9 -287 C 4 -286 -4 -286 -9 -287 Z', '#8a5a76'); B('M -9 -287 C -5 -282.5 5 -282.5 9 -287 C 4 -285.8 -4 -285.8 -9 -287 Z', '#a86e82');
    circ(g, 0, -340, 2.4, '#ffe6ac');
    // hair cap of tight curls with the crown knot
    const hair = '#4f3f68';
    B('M -38 -326 C -44 -362 -26 -380 0 -380 C 26 -380 44 -362 38 -326 C 34 -340 30 -346 22 -348 C 12 -350 6 -346 0 -344 C -6 -346 -12 -350 -22 -348 C -30 -346 -34 -340 -38 -326 Z', hair);
    oval(g, 0, -384, 19, 15, hair); oval(g, 0, -401, 5, 7, '#ffd9a0');
    for (let row = 0; row < 4; row++) for (let i = -4; i <= 4; i++) { const cx = i * 8.4 + (row % 2) * 4, cy = -352 - row * 7.5; if (Math.hypot(cx / 37, (cy + 340) / 38) < 0.98) circ(g, cx, cy, 2.5, '#6d5884'); }
    for (const [cx, cy] of [[-10, -386], [0, -391], [10, -386], [-5, -378], [6, -378]]) circ(g, cx, cy, 2.5, '#6d5884');
    // rim light from the low sun
    S('M -34 -338 C -38 -312 -26 -284 -8 -271 M -76 -222 C -96 -196 -100 -128 -92 -84 M -158 -14 C -164 -52 -130 -78 -94 -85', rim, 2.5);
    // lotus plinth
    for (const [yy, n, w, hh, col] of [[14, 11, 30, 30, '#8a6c90'], [20, 12, 27, 24, '#b78d9e']]) for (let i = 0; i < n; i++) { const px = (i - (n - 1) / 2) * w; g.fillStyle = col; g.beginPath(); g.moveTo(px - w * 0.6, yy - hh * 0.55); g.quadraticCurveTo(px - w * 0.55, yy + hh * 0.4, px, yy + hh * 0.55); g.quadraticCurveTo(px + w * 0.55, yy + hh * 0.4, px + w * 0.6, yy - hh * 0.55); g.quadraticCurveTo(px, yy - hh * 0.2, px - w * 0.6, yy - hh * 0.55); g.fill(); }
    g.fillStyle = '#5c4672'; g.fillRect(-178, 32, 356, 14); g.fillRect(-196, 46, 392, 16);
    for (let i = -7; i <= 7; i++) { U.glow(g, i * 24, 40, 10, 'rgba(255,178,104,A)', 0.9); circ(g, i * 24, 40, 2.2, '#ffdc9a'); }
    g.restore();
  }
  function ranges(g, W, ly, seed) { karstRange(g, W, ly - 90, 100, 250, 100, 210, '#675083', seed, 'rgba(255,170,175,.17)'); mist(g, W, ly - 62, 150, '226,146,164', 0.6); }
  function near(g, W, ly, seed, x0, x1) { for (const [a, b, hh] of [[0, x0, 130], [x1, W, 150]]) if (b - a > 60) karstRange2(g, a, b, ly, hh, seed); ridge(g, W, ly + 3, 16, '#453a68', seed + 3); }
  function karstRange2(g, a, b, ly, hh, seed) { const q = U.rng(seed + a); for (let x = a - 40; x < b - 60; x += 70 + q() * 50) { const w = 90 + q() * 70, top = 50 + q() * (hh - 50); g.fillStyle = '#44386a'; g.beginPath(); g.moveTo(x, ly + 4); g.bezierCurveTo(x + w * 0.12, ly - top * 0.5, x + w * 0.12, ly - top * 1.1, x + w * 0.5, ly - top); g.bezierCurveTo(x + w * 0.9, ly - top, x + w * 0.86, ly - top * 0.45, x + w, ly + 4); g.fill(); } }
  function shrineCliff(g, W, H, ly, bx) {
    haze(g, W, H, ly, (x) => {
      const r = U.rng(5), pts = [[bx - 400, ly + 6], [bx - 300, ly - 250]]; for (let px = bx - 260; px <= bx + 260; px += 52) pts.push([px, ly - H * 0.47 + Math.abs(px - bx) * 0.28 + r() * 36]); pts.push([bx + 305, ly - 230], [bx + 410, ly + 6]); poly(x, pts, '#5b497b');
      x.save(); path(x, pts); x.clip(); for (let px = bx - 400; px < bx + 410; px += 20 + r() * 34) { x.fillStyle = 'rgba(255,170,170,.13)'; x.fillRect(px, 0, 5 + r() * 17, ly); x.fillStyle = 'rgba(30,22,62,.2)'; x.fillRect(px - 5, 0, 5, ly); } x.restore(); for (const [px, py] of pts.slice(2, -2)) pineTuft(x, px, py - 3, 0.6 + r() * 0.6, '#38355c');
      x.fillStyle = '#3d3060'; x.beginPath(); x.moveTo(bx - 150, ly - 70); x.lineTo(bx - 150, ly - 270); x.quadraticCurveTo(bx - 140, ly - 440, bx, ly - 468); x.quadraticCurveTo(bx + 140, ly - 440, bx + 150, ly - 270); x.lineTo(bx + 150, ly - 70); x.fill();
      buddha(x, bx, ly - 118, H / 1080 * 0.72);
    }, 0.24);
  }
  // one craggy mountain that grows out of the lake, flat summit at (px, top)
  function crag(g, px, ly, top, w, seed, k) { // a = half width of the flat summit
    const q = U.rng(seed), h = ly - top, a = 78 * k;
    const pts = [[px - w, ly + 8], [px - w * 0.8, ly - h * 0.2], [px - w * 0.6, ly - h * 0.27], [px - a - w * 0.28, ly - h * 0.56], [px - a - w * 0.13, ly - h * 0.65], [px - a - w * 0.09, ly - h * 0.9], [px - a, top], [px + a, top], [px + a + w * 0.07, ly - h * 0.86], [px + a + w * 0.19, ly - h * 0.75], [px + a + w * 0.23, ly - h * 0.47], [px + w * 0.66, ly - h * 0.36], [px + w * 0.78, ly - h * 0.14], [px + w, ly + 8]];
    poly(g, pts, grad(g, top, ly, [[0, '#40336a'], [1, '#4c3c70']])); g.save(); path(g, pts); g.clip();
    poly(g, [[px + w * 0.06, top - 4], [px + w * 1.1, top - 4], [px + w * 1.1, ly + 8], [px + w * 0.36, ly + 8], [px + w * 0.2, ly - h * 0.36], [px + w * 0.24, ly - h * 0.6]], 'rgba(255,158,170,.15)');
    for (let i = 0; i < 70; i++) { const x = px - w + q() * w * 2, y = top + q() * h; g.fillStyle = q() < 0.55 ? 'rgba(24,18,54,.24)' : 'rgba(255,180,180,.09)'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 + q() * 12, y + 8); g.lineTo(x + 2 + q() * 8, y + 40 + q() * 70); g.lineTo(x - 5, y + 30 + q() * 40); g.fill(); }
    g.restore();
    // pines grow on the rock face just under the skyline; one is only planted where its whole crown stays on the rock
    const inside = (x, y) => { let hit = false; for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [xa, ya] = pts[a], [xb, yb] = pts[b]; if ((ya > y) !== (yb > y) && x < (xb - xa) * (y - ya) / (yb - ya) + xa) hit = !hit; } return hit; };
    const grove = [];
    for (let tries = 0, planted = 0; tries < 600 && planted < 22; tries++) {
      const x = px + (q() - 0.5) * w * 1.8, sz = 0.55 + q() * 0.6, ry = U.ridgeY(pts, x); if (ry == null) continue;
      const y = ry + 12 + q() * 34; if (y > ly - 40) continue;
      if (![[-18, 0], [18, 0], [-12, -9], [15, -9], [0, 11]].every(([dx, dy]) => inside(x + dx * sz, y + dy * sz))) continue;
      if (grove.some(([gx, gy]) => Math.hypot(gx - x, (gy - y) * 2) < 40) || (Math.abs(x - px) < a + 8 && y < top + 34)) continue; // spaced out, and clear of the pagoda's base
      grove.push([x, y]); pineTuft(g, x, y, sz, '#2e2b52'); planted++;
    }
    return pts;
  }
  function onePagoda(g, x, top, k, tiers) {
    U.glow(g, x, top - 90 * k, 230 * k, 'rgba(255,152,104,A)', 0.42);
    poly(g, [[x - 66 * k, top + 6], [x - 50 * k, top - 13 * k], [x + 50 * k, top - 13 * k], [x + 66 * k, top + 6]], '#40336a'); g.fillStyle = '#7a5a7e'; g.fillRect(x - 50 * k, top - 14 * k, 100 * k, 3);
    hall(g, x, top - 12 * k, k, tiers, '#8a3c48', '#241c40', '#ffd88c');
  }
  function stairway(g, pts) { g.strokeStyle = 'rgba(255,206,176,.4)'; g.lineWidth = 2.5; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); for (const [x, y] of pts.slice(1, -1)) { U.glow(g, x, y - 5, 13, 'rgba(255,180,100,A)', 0.85); circ(g, x, y - 5, 2.2, '#ffdc9a'); } }
  function paper(g, x, y, s) { U.glow(g, x, y, s * 3.4, 'rgba(255,150,80,A)', 0.5); g.beginPath(); g.moveTo(x - s * 0.72, y - s * 0.5); g.quadraticCurveTo(x - s * 0.75, y - s * 1.15, x, y - s * 1.15); g.quadraticCurveTo(x + s * 0.75, y - s * 1.15, x + s * 0.72, y - s * 0.5); g.lineTo(x + s * 0.45, y + s * 0.75); g.lineTo(x - s * 0.45, y + s * 0.75); g.closePath(); g.fillStyle = grad(g, y - s, y + s * 0.75, [[0, '#d96a52'], [1, '#ffdc92']]); g.fill(); g.fillStyle = '#fff1c4'; g.fillRect(x - s * 0.3, y + s * 0.55, s * 0.6, s * 0.2); }
  let res = 1; // screen pixels per painting unit (the painting is composed 1080 units tall)
  const PAGODA = { h: 0.3, w: 0.19, k: 1.45, tiers: 6 };
  // o: bx = x of the Buddha's shrine, px = x of the pagoda, sun = {x, y, r}, scale; all in painting units
  function paint(g, W, H, ly, o) {
    res = o.scale || 1;
    const q = U.rng(89); twilight(g, W, H, ly, o.sun, q); ranges(g, W, ly, 27); shrineCliff(g, W, H, ly, o.bx);
    mist(g, W, ly - 24, 105, '224,148,166', 0.62);
    const px = o.px, h = H * PAGODA.h, top = ly - h, w = Math.min(W, 1920) * PAGODA.w, d = px > o.bx ? 1 : -1;
    const pts = crag(g, px, ly, top, w, 31, PAGODA.k);
    g.save(); path(g, pts); g.clip(); stairway(g, [[-0.66, -8, 0], [-0.3, 0, 0.22], [-0.48, 0, 0.4], [-0.12, 0, 0.58], [-0.3, 0, 0.76], [0, 3, 1]].map(([dx, dy, t]) => [px + d * w * dx, t === 1 ? top + dy : ly + dy - h * t])); g.restore();
    onePagoda(g, px, top + 2, PAGODA.k, PAGODA.tiers);
    near(g, W, ly, 41, W * 0.04, W * 0.95); mist(g, W, ly + 2, 38, '236,170,176', 0.5);
  }
  // where the sky lanterns leave the pagoda
  const release = (H, ly) => ly - H * PAGODA.h - PAGODA.k * PAGODA.tiers * 24;
  const LS = 10; // lantern sprite is drawn at this size, in an 80 x 80 box
  const lanternSprite = () => U.sprite(80, (g) => paper(g, 0, 0, LS));
  return { paint, release, lanternSprite, LS };
})();

'use strict';
// ZEN GARDEN - side view of a Japanese karst landscape at dusk. Every icon group is a tall misty rock pillar with moss,
// twisted pines, a pagoda, a torii or stone lanterns on top; the pillars rise out of a still lake that mirrors them.
// A cherry tree and a red arched bridge stand on the shore, a waterfall drops into the lake, a sampan drifts by,
// cranes fly over in a V, koi jump, fireflies come out. Cursor = wind (pushes the petals), click = temple bell
// (rings spread over the water).
Modes.zen = function (E) {
  const TAU = U.TAU;
  let bg = null, mist = null, cliffs = [], falls = [], lights = [], sun = null, petals = [], flies = [], ripples = [], cranes = null, boat = null, koi = null;
  let quipCool = 6, craneT = 14, koiT = 6, treeAt = null;
  const lakeY = () => E.h - (E.safeBottom || 0) - 150;

  function karst(g, W, base, hMin, hMax, wMin, wMax, seed) { const q = U.rng(seed); g.beginPath(); g.moveTo(-40, base + 600); let x = -40; g.lineTo(x, base); while (x < W + 40) { const w = wMin + q() * (wMax - wMin), h = hMin + q() * (hMax - hMin); g.bezierCurveTo(x + w * 0.04, base - h * 1.08, x + w * 0.96, base - h * 1.08, x + w, base); x += w * 0.9; g.lineTo(x, base + 4); } g.lineTo(W + 40, base + 600); g.closePath(); }

  function makeBg() {
    const W = E.w, H = E.h, ly = lakeY(), q = U.rng(2);
    sun = { x: W * 0.68, y: ly - Math.min(220, H * 0.2), r: Math.min(W, H) * 0.06 };
    bg = U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, ly); gr.addColorStop(0, '#272a57'); gr.addColorStop(0.4, '#6e4f86'); gr.addColorStop(0.72, '#d98a86'); gr.addColorStop(1, '#ffd2a0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + q() * 0.5})`; g.fillRect(q() * W, q() * ly * 0.35, 1.3, 1.3); }
      U.glow(g, sun.x, sun.y, sun.r * 7, 'rgba(255,190,150,A)', 0.55); U.glow(g, sun.x, sun.y, sun.r * 2.6, 'rgba(255,225,190,A)', 0.8);
      g.fillStyle = '#fff3dc'; U.circle(g, sun.x, sun.y, sun.r); g.fill();
      // long thin dusk clouds
      for (let i = 0; i < 9; i++) { const y = ly * (0.12 + q() * 0.5), x = q() * W, w = 200 + q() * 420; g.fillStyle = `rgba(255,${180 + q() * 40 | 0},${170 + q() * 30 | 0},${0.18 + q() * 0.2})`; g.beginPath(); g.ellipse(x, y, w, 6 + q() * 8, 0, 0, TAU); g.fill(); }
      // misty karst ranges (far -> near), each fading into mist at its foot
      for (const [base, hMin, hMax, col, seed] of [[ly - 60, 120, 260, 'rgba(190,140,170,.55)', 3], [ly - 20, 90, 200, 'rgba(140,105,150,.75)', 4], [ly + 4, 60, 140, 'rgba(92,78,118,.9)', 5]]) {
        g.fillStyle = col; karst(g, W, base, hMin, hMax, 80, 190, seed); g.fill();
        const mg = g.createLinearGradient(0, base - 90, 0, base + 4); mg.addColorStop(0, 'rgba(255,214,200,0)'); mg.addColorStop(1, 'rgba(255,214,200,.55)'); g.fillStyle = mg; g.fillRect(0, base - 90, W, 94);
      }
    });
    mist = U.cache(1600, 220, (g) => { const q2 = U.rng(9); for (let i = 0; i < 60; i++) { const x = 40 + q2() * 1520, y = 60 + q2() * 110, r = 40 + q2() * 90; for (const ox of [-1600, 0, 1600]) U.glow(g, x + ox, y, r, 'rgba(255,225,215,A)', 0.22); } }, true);
    petals = []; flies = [];
  }
  makeBg();

  function pine(g, x, y, s, dir) {
    g.strokeStyle = '#2a1f25'; g.lineCap = 'round'; g.lineWidth = 4.5 * s;
    const tx = x + dir * 26 * s, ty = y - 34 * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - dir * 10 * s, y - 20 * s, tx, ty); g.stroke();
    g.lineWidth = 2.5 * s; g.beginPath(); g.moveTo(x + dir * 2 * s, y - 14 * s); g.quadraticCurveTo(x + dir * 22 * s, y - 16 * s, x + dir * 40 * s, y - 12 * s); g.stroke();
    for (const [px, py, w] of [[tx, ty - 4 * s, 26], [x + dir * 40 * s, y - 14 * s, 20], [tx - dir * 18 * s, ty + 8 * s, 18], [tx + dir * 8 * s, ty - 14 * s, 15]]) { g.fillStyle = '#26402f'; U.ellipse(g, px, py, w * s, 6.5 * s); g.fill(); g.fillStyle = '#3f6247'; U.ellipse(g, px - 2 * s, py - 2.5 * s, w * 0.8 * s, 3.5 * s); g.fill(); }
  }
  function pagoda(g, x, y) {
    for (let i = 0; i < 4; i++) { const w = 34 - i * 6, by = y - i * 26;
      g.fillStyle = '#6a2620'; g.fillRect(x - w * 0.55, by - 18, w * 1.1, 18); g.fillStyle = '#ffcf7a'; g.fillRect(x - 5, by - 13, 3.5, 6); g.fillRect(x + 2, by - 13, 3.5, 6); lights.push({ x, y: by - 10, k: 'win' });
      g.fillStyle = '#231a22'; g.beginPath(); g.moveTo(x - w - 12, by - 16); g.quadraticCurveTo(x - w, by - 20, x - w * 0.5, by - 26); g.lineTo(x + w * 0.5, by - 26); g.quadraticCurveTo(x + w, by - 20, x + w + 12, by - 16); g.lineTo(x + w * 0.6, by - 19); g.lineTo(x - w * 0.6, by - 19); g.closePath(); g.fill(); }
    g.strokeStyle = '#231a22'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y - 104); g.lineTo(x, y - 128); g.stroke(); for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x - 4, y - 108 - k * 5); g.lineTo(x + 4, y - 108 - k * 5); g.stroke(); }
  }
  function torii(g, x, y) { g.fillStyle = '#c0392b'; g.fillRect(x - 20, y - 44, 5, 44); g.fillRect(x + 15, y - 44, 5, 44); g.fillRect(x - 24, y - 36, 48, 4); g.fillStyle = '#1e1418'; g.beginPath(); g.moveTo(x - 32, y - 46); g.quadraticCurveTo(x, y - 41, x + 32, y - 46); g.lineTo(x + 30, y - 51); g.quadraticCurveTo(x, y - 47, x - 30, y - 51); g.closePath(); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(x - 26, y - 45, 52, 4); }
  function lantern(g, x, y) { g.fillStyle = '#8f8a86'; g.fillRect(x - 2.5, y - 12, 5, 12); g.fillRect(x - 6, y - 14, 12, 3); g.fillStyle = '#b3aca5'; g.fillRect(x - 5, y - 22, 10, 8); g.fillStyle = '#ffcf7a'; g.fillRect(x - 3, y - 20, 6, 4); g.fillStyle = '#6f6a66'; g.beginPath(); g.moveTo(x - 9, y - 22); g.lineTo(x, y - 30); g.lineTo(x + 9, y - 22); g.fill(); lights.push({ x, y: y - 18, k: 'lamp' }); }

  const terrain = U.terrain(E, (g, icons) => {
    const W = E.w, H = E.h, ly = lakeY();
    cliffs = U.landforms(icons).map((p) => ({ ...p, pts: U.massif(E, p, { shape: 'dome', lift: 54, padX: 46, spread: 0.12, rough: 0.7 }) }));
    falls = []; lights = [];
    const order = cliffs.slice().sort((a, b) => b.icons.length - a.icons.length);
    for (const c of cliffs) {
      const q = U.rng(c.seed + 2), pts = c.pts, cx = (c.x0 + c.x1) / 2, litRight = cx < sun.x;
      const gr = g.createLinearGradient(c.x0 - 140, 0, c.x1 + 140, 0); gr.addColorStop(0, litRight ? '#3b3c5a' : '#b5837f'); gr.addColorStop(0.5, '#5e5873'); gr.addColorStop(1, litRight ? '#b5837f' : '#3b3c5a'); g.fillStyle = gr; U.poly(g, pts); g.fill();
      g.save(); U.poly(g, pts); g.clip();
      for (let i = 0; i < 70; i++) { const x = U.lerp(c.x0 - 200, c.x1 + 200, q()), y = U.lerp(c.y0 - 60, ly, q()), len = 30 + q() * 120; g.strokeStyle = q() < 0.7 ? 'rgba(25,22,45,.22)' : 'rgba(255,220,210,.12)'; g.lineWidth = 1 + q() * 2.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + (q() - 0.5) * 16, y + len * 0.5, x + (q() - 0.5) * 10, y + len); g.stroke(); }
      for (let i = 0; i < 7; i++) { const x = U.lerp(c.x0 - 140, c.x1 + 140, q()), ry = U.ridgeY(pts, x); if (ry == null) continue; const y = U.lerp(ry + 40, ly - 30, q()); if (U.onIcon(icons, x, y, 10)) continue; g.fillStyle = 'rgba(60,95,62,.75)'; U.ellipse(g, x, y, 14 + q() * 22, 4 + q() * 3); g.fill(); }
      const mg = g.createLinearGradient(0, ly - 200, 0, ly); mg.addColorStop(0, 'rgba(255,220,210,0)'); mg.addColorStop(1, 'rgba(255,220,210,.6)'); g.fillStyle = mg; g.fillRect(c.x0 - 600, ly - 200, c.x1 - c.x0 + 1200, 200);
      g.restore();
      // moss cap along the top edge
      const top = pts.filter(([x, y]) => y < c.y0 + 10); if (top.length > 1) { g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#3f5f40'; g.lineWidth = 12; U.poly(g, top, false); g.stroke(); g.strokeStyle = '#6d8f5a'; g.lineWidth = 5; g.save(); g.translate(0, -3); U.poly(g, top, false); g.stroke(); g.restore(); for (const [x, y] of top) { g.fillStyle = '#4c7050'; U.circle(g, x + (q() - 0.5) * 10, y - 4, 6 + q() * 6); g.fill(); } }
      // pines leaning out from the shoulders
      for (const [i, dir] of [[6, -1], [pts.length - 7, 1]]) { const p = pts[i]; if (p && !U.onIcon(icons, p[0] + dir * 20, p[1] - 20, 6)) pine(g, p[0] + dir * 4, p[1] + 6, 0.9 + q() * 0.4, dir); }
      for (const [i, dir] of [[3, -1], [pts.length - 4, 1]]) { const p = pts[i]; if (p && p[1] < ly - 60 && !U.onIcon(icons, p[0] + dir * 20, p[1] - 20, 6) && q() < 0.6) pine(g, p[0], p[1], 0.7 + q() * 0.3, dir); }
      const s = U.summit(pts);
      if (c === order[0]) { const k = U.clamp((s[1] - 6) / 132, 0.45, 1); g.save(); g.translate(s[0], s[1] + 4); g.scale(k, k); pagoda(g, 0, 0); g.restore(); for (const l of lights) if (l.k === 'win' && l.raw !== false) { l.x = s[0] + l.x * k; l.y = s[1] + 4 + l.y * k; l.raw = false; } } else if (c === order[1]) torii(g, s[0], s[1] + 4); else { lantern(g, s[0] - 10, s[1] + 4); if (q() < 0.5) pine(g, s[0] + 14, s[1] + 6, 0.8, 1); }
      // waterfall: a spring cave in the rock face below the icons, the water runs down the face into the lake
      if ((c === order[0] || c === order[2] || (c === order[1] && cliffs.length < 3)) && falls.length < 2) {
        const ys = c.y1 + 96;
        if (ly - ys > 90) {
          let fx = null;
          for (const u of [0.5, 0.32, 0.68, 0.2, 0.8]) { const x = U.lerp(c.x0, c.x1, u) + (q() - 0.5) * 16, ry = U.ridgeY(pts, x); if (ry == null || ry > ys - 30) continue; let ok = true; for (let y = ys - 8; y < ly; y += 14) if (U.onIcon(icons, x, y, 6)) { ok = false; break; } if (ok) { fx = x; break; } }
          if (fx != null) {
            const fw = 15 + q() * 6;
            // the cave mouth with a mossy lip
            g.fillStyle = 'rgba(30,24,40,.55)'; U.ellipse(g, fx, ys + 2, fw * 1.25, 13); g.fill();
            g.fillStyle = '#1a1424'; U.ellipse(g, fx, ys, fw * 0.95, 10); g.fill();
            g.fillStyle = '#0c0a14'; U.ellipse(g, fx, ys + 2, fw * 0.7, 6); g.fill();
            g.fillStyle = '#4c7050'; for (let k = 0; k < 7; k++) { U.circle(g, fx - fw * 1.2 + k * fw * 0.4, ys - 9 + Math.abs(k - 3) * 1.5 + q() * 2, 3 + q() * 3); g.fill(); }
            g.strokeStyle = '#3f5f40'; g.lineWidth = 1.4; for (let k = 0; k < 5; k++) { const vx = fx - fw * 1.1 + q() * fw * 2.2; g.beginPath(); g.moveTo(vx, ys - 6); g.quadraticCurveTo(vx + (q() - 0.5) * 8, ys + 8, vx + (q() - 0.5) * 6, ys + 14 + q() * 16); g.stroke(); }
            // wet dark streak down the rock behind the water
            const wg = g.createLinearGradient(0, ys, 0, ly); wg.addColorStop(0, 'rgba(20,18,36,.45)'); wg.addColorStop(1, 'rgba(20,18,36,.15)'); g.fillStyle = wg; g.beginPath(); g.moveTo(fx - fw * 0.8, ys + 4); g.lineTo(fx - fw * 1.5, ly); g.lineTo(fx + fw * 1.5, ly); g.lineTo(fx + fw * 0.8, ys + 4); g.fill();
            for (const sx of [-1, 1]) { g.fillStyle = 'rgba(70,110,72,.8)'; U.ellipse(g, fx + sx * fw * 1.9, ly - 6, 14 + q() * 8, 5); g.fill(); }
            falls.push({ x: fx, y: ys + 4, w: fw });
          }
        }
      }
    }
    // shore: cherry tree and arched bridge in the widest gaps between the pillars
    const free = []; let run = null; for (let x = 40; x < W - 40; x += 10) { const busy = cliffs.some((c) => { const ry = U.ridgeY(c.pts, x); return ry != null && ry < ly - 40; }); if (!busy) { if (!run) run = [x, x]; else run[1] = x; } else if (run) { free.push(run); run = null; } } if (run) free.push(run);
    free.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0]));
    treeAt = null;
    if (free[0] && free[0][1] - free[0][0] > 160) { const x = (free[0][0] + free[0][1]) / 2; treeAt = { x, y: ly + 4 }; cherry(g, x, ly + 4, Math.min(1.3, (free[0][1] - free[0][0]) / 300), icons); }
    if (free[1] && free[1][1] - free[1][0] > 220) bridge(g, (free[1][0] + free[1][1]) / 2, ly + 10, Math.min(300, free[1][1] - free[1][0] - 20));
  });

  function cherry(g, x, y, s, icons) {
    const q = U.rng(31); g.fillStyle = '#3a2c33'; U.ellipse(g, x, y + 2, 70 * s, 9); g.fill(); g.fillStyle = '#4f6b45'; U.ellipse(g, x, y - 2, 64 * s, 7); g.fill();
    g.strokeStyle = '#2c1f26'; g.lineCap = 'round'; const br = (px, py, a, len, w, d) => { const nx = px + Math.cos(a) * len, ny = py + Math.sin(a) * len; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + Math.cos(a + 0.3) * len * 0.5, py + Math.sin(a + 0.3) * len * 0.5, nx, ny); g.stroke(); if (d < 4) { br(nx, ny, a - 0.45 - q() * 0.3, len * 0.72, w * 0.68, d + 1); br(nx, ny, a + 0.4 + q() * 0.3, len * 0.7, w * 0.68, d + 1); } else blooms.push([nx, ny]); };
    const blooms = []; br(x, y, -Math.PI / 2 - 0.15, 70 * s, 11 * s, 0);
    for (const [bx, by] of blooms) { if (U.onIcon(icons, bx, by, 20)) continue; for (let k = 0; k < 5; k++) { const cx = bx + (q() - 0.5) * 40 * s, cy = by + (q() - 0.5) * 26 * s, r = (10 + q() * 14) * s; g.fillStyle = ['#f6a9c4', '#f9c4d6', '#fde3ec', '#ec8fb2'][(q() * 4) | 0]; U.circle(g, cx, cy, r); g.fill(); } }
  }
  function bridge(g, x, y, w) {
    const h = w * 0.22; g.strokeStyle = '#a8322a'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y - h * 2, x + w / 2, y); g.stroke();
    g.strokeStyle = '#d0453a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - w / 2, y - 18); g.quadraticCurveTo(x, y - h * 2 - 18, x + w / 2, y - 18); g.stroke();
    for (let i = 0; i <= 10; i++) { const u = i / 10, bx = U.lerp(x - w / 2, x + w / 2, u), by = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * (y - h * 2) + u * u * y; g.fillStyle = '#a8322a'; g.fillRect(bx - 1.5, by - 18, 3, 18); }
    for (const u of [0.15, 0.85]) { const bx = U.lerp(x - w / 2, x + w / 2, u), by = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * (y - h * 2) + u * u * y; g.fillStyle = '#2a1f25'; g.fillRect(bx - 1, by - 34, 2, 16); g.fillStyle = '#ffd08a'; g.fillRect(bx - 4, by - 42, 8, 9); lights.push({ x: bx, y: by - 38, k: 'lamp' }); }
    g.fillStyle = '#6a1f1a'; for (const u of [0.25, 0.5, 0.75]) { const bx = U.lerp(x - w / 2, x + w / 2, u), by = (1 - u) * (1 - u) * y + 2 * u * (1 - u) * (y - h * 2) + u * u * y; g.fillRect(bx - 3, by, 6, y + 40 - by); }
  }

  function update(dt) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, ly = lakeY(); quipCool -= dt;
    terrain.tick();
    if (!petals.length) petals = Array.from({ length: Math.round(W * H / 30000) }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: 0, a: Math.random() * TAU, v: U.rand(16, 32), s: U.rand(2.5, 4.5), ph: Math.random() * 6 }));
    if (!flies.length) flies = Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: ly - Math.random() * 160, ph: Math.random() * 6, sp: U.rand(0.3, 0.8) }));
    for (const p of petals) { p.vx += ((Math.sin(t * 0.5 + p.ph) * 14 + 18) - p.vx) * dt; if (m.power > 0.3) { const d = Math.hypot(p.x - m.x, p.y - m.y); if (d < 180) { p.vx += m.vx * 0.02 * (1 - d / 180); p.y += m.vy * 0.01 * (1 - d / 180); } } p.x += p.vx * dt; p.y += p.v * dt; p.a += dt * 1.4; if (p.y > ly + 20 || p.x > W + 10 || p.x < -10) { p.y = -6; p.x = treeAt && Math.random() < 0.4 ? treeAt.x + U.rand(-120, 80) : Math.random() * W; if (treeAt && Math.random() < 0.4) p.y = ly - U.rand(60, 160); p.vx = 0; } }
    for (const f of flies) { f.ph += dt * f.sp; f.x += Math.cos(f.ph * 1.7) * 12 * dt; f.y += Math.sin(f.ph * 2.3) * 8 * dt; }
    for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += dt; if (ripples[i].t > ripples[i].dur) ripples.splice(i, 1); }
    craneT -= dt; if (craneT < 0 && !cranes) { craneT = U.rand(35, 60); const dir = Math.random() < 0.5 ? 1 : -1; cranes = { x: dir > 0 ? -200 : W + 200, y: U.rand(H * 0.08, H * 0.22), dir, ph: 0 }; }
    if (cranes) { cranes.x += cranes.dir * 60 * dt; cranes.ph += dt * 3.2; if (cranes.x < -400 || cranes.x > W + 400) cranes = null; }
    if (!boat) boat = { x: -60, dir: 1, v: 12 }; boat.x += boat.dir * boat.v * dt; if (boat.x > W + 80) { boat.dir = -1; } if (boat.x < -80 && boat.dir < 0) boat.dir = 1;
    koiT -= dt; if (koiT < 0 && !koi) { koiT = U.rand(7, 14); const x = U.rand(W * 0.05, W * 0.95); koi = { x0: x, x1: x + U.rand(40, 80) * (Math.random() < 0.5 ? 1 : -1), t: 0, dur: 0.9, h: U.rand(30, 55) }; ripples.push({ x, t: 0, dur: 2.4, big: false }); }
    if (koi) { koi.t += dt; if (koi.t > koi.dur) { ripples.push({ x: koi.x1, t: 0, dur: 2.4, big: false }); koi = null; } }
    if (quipCool < 0 && Math.random() < dt * 0.03) { const l = U.pick(lights.length ? lights : [{ x: W / 2, y: H / 2 }]); E.say(l.x, l.y - 30, U.pick(['breathe in. Ctrl+S. breathe out.', 'the pond has no deadlines', 'inner peace: 87% downloaded', 'the rake teaches patience. and blisters.']), 3.2); quipCool = 25; }
  }

  function draw(g) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, ly = lakeY();
    g.drawImage(bg, 0, 0, W, H);
    if (cranes) { for (let i = 0; i < 7; i++) { const row = Math.ceil(i / 2), side = i % 2 ? -1 : 1, x = cranes.x - cranes.dir * row * 34, y = cranes.y + (i ? side * row * 18 : 0), f = Math.sin(cranes.ph + i * 0.6); g.save(); g.translate(x, y); g.scale(cranes.dir, 1); g.strokeStyle = '#2a2236'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(12, 0); g.stroke(); g.fillStyle = '#f4ece6'; g.beginPath(); g.moveTo(-4, 0); g.lineTo(2, -12 * f); g.lineTo(6, 0); g.fill(); g.beginPath(); g.moveTo(-4, 0); g.lineTo(2, 12 * f * 0.6); g.lineTo(6, 0); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(11, -1.5, 3, 2.5); g.restore(); } }
    if (terrain.canvas) g.drawImage(terrain.canvas, 0, 0, W, H);
    // drifting mist around the feet of the pillars
    const ox = (t * 9) % 1600; g.globalAlpha = 0.85; for (let x = -ox; x < W; x += 1600) g.drawImage(mist, x, ly - 190, 1600, 220); const ox2 = (t * 4) % 1600; g.globalAlpha = 0.5; for (let x = -ox2 - 600; x < W; x += 1600) g.drawImage(mist, x, ly - 330, 1600, 220); g.globalAlpha = 1;
    // waterfalls
    for (const f of falls) {
      const top = f.y, lipY = top + 12, hw0 = f.w * 0.55, hw1 = f.w * 0.95;
      if (!f.grad) { f.grad = g.createLinearGradient(0, top, 0, ly); f.grad.addColorStop(0, 'rgba(225,235,255,.92)'); f.grad.addColorStop(0.6, 'rgba(235,236,252,.72)'); f.grad.addColorStop(1, 'rgba(255,240,236,.55)'); }
      g.fillStyle = f.grad;
      // water spills over the cave lip in a short arc, then drops down the face, widening slightly
      g.beginPath(); g.moveTo(f.x - hw0, top); g.quadraticCurveTo(f.x - hw0 - 2, lipY - 4, f.x - hw0 + 1, lipY + 6); g.lineTo(f.x - hw1, ly); g.lineTo(f.x + hw1, ly); g.lineTo(f.x + hw0 - 1, lipY + 6); g.quadraticCurveTo(f.x + hw0 + 2, lipY - 4, f.x + hw0, top); g.closePath(); g.fill();
      g.save(); g.lineCap = 'round';
      for (let k = 0; k < 5; k++) { const u = (k + 0.5) / 5 - 0.5, sp = 90 + k * 23; g.setLineDash([6 + k * 2, 14 + k * 3]); g.lineDashOffset = -t * sp; g.strokeStyle = k % 2 ? 'rgba(255,255,255,.75)' : 'rgba(140,150,195,.45)'; g.lineWidth = k % 2 ? 1.6 : 1.2; g.beginPath(); g.moveTo(f.x + u * hw0 * 1.7, top + 6); g.lineTo(f.x + u * hw1 * 1.8, ly); g.stroke(); }
      g.restore();
      g.fillStyle = 'rgba(255,255,255,.8)'; U.ellipse(g, f.x, top + 2, hw0, 3); g.fill();
      // churning splash pool
      for (let k = 0; k < 6; k++) { const a = t * 2.2 + k * 1.05, r = 5 + ((t * 9 + k * 3) % 9); g.fillStyle = `rgba(255,250,248,${0.65 - r * 0.04})`; U.ellipse(g, f.x + Math.sin(a) * f.w * 0.9, ly - 3 + Math.cos(a * 1.3) * 2, r * 1.3, r * 0.6); g.fill(); }
      for (let k = 0; k < 4; k++) U.glow(g, f.x + Math.sin(t * 1.3 + k * 2) * 14, ly - 8 - k * 7, 22 + k * 7, 'rgba(255,240,240,A)', 0.32);
      if (Math.random() < E.dt * 2) ripples.push({ x: f.x + U.rand(-6, 6), t: 0, dur: 2, big: false });
    }
    // lake: mirrored sky + reflection of everything above it
    const wg = g.createLinearGradient(0, ly, 0, H); wg.addColorStop(0, '#f2bf9f'); wg.addColorStop(0.35, '#a7758f'); wg.addColorStop(1, '#3a3762'); g.fillStyle = wg; g.fillRect(0, ly, W, H - ly);
    if (terrain.canvas) { g.save(); g.beginPath(); g.rect(0, ly, W, H - ly); g.clip(); g.globalAlpha = 0.32; g.translate(0, ly * 2 + 4); g.scale(1, -1); g.drawImage(terrain.canvas, 0, 0, W, H); g.restore(); }
    g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { const y = ly + 6 + i * 5, w = (40 - i * 1.5) * (0.6 + 0.4 * Math.sin(t * 2 + i * 1.7)); g.fillStyle = `rgba(255,220,170,${0.5 - i * 0.025})`; g.fillRect(sun.x - w / 2 + Math.sin(t * 1.3 + i) * 6, y, w, 2); } g.restore();
    g.strokeStyle = 'rgba(255,235,220,.22)'; g.lineWidth = 1; for (let i = 0; i < 12; i++) { const y = ly + 8 + i * ((H - ly) / 12); g.beginPath(); for (let x = 0; x <= W; x += 50) { const yy = y + Math.sin(x * 0.02 + t * 0.8 + i) * 1.5; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
    g.fillStyle = 'rgba(255,240,225,.55)'; g.fillRect(0, ly, W, 1.5);
    for (const r of ripples) { const k = r.t / r.dur, rad = (r.big ? 320 : 60) * k; g.strokeStyle = `rgba(255,240,230,${(r.big ? 0.7 : 0.5) * (1 - k)})`; g.lineWidth = r.big ? 2 : 1.5; for (let j = 0; j < (r.big ? 3 : 2); j++) { const rr = rad - j * (r.big ? 26 : 12); if (rr > 0) { U.ellipse(g, r.x, ly + 14 + (r.big ? 16 : 0), rr, rr * 0.16); g.stroke(); } } }
    // sampan with a lantern
    if (boat) { const bx = boat.x, by = ly + 22, bob = Math.sin(t * 1.4) * 1.5; g.save(); g.translate(bx, by + bob); g.scale(boat.dir, 1); g.fillStyle = '#2a1f25'; g.beginPath(); g.moveTo(-30, -4); g.quadraticCurveTo(0, 8, 30, -6); g.lineTo(22, 2); g.quadraticCurveTo(0, 10, -24, 2); g.closePath(); g.fill(); g.fillStyle = '#3a2c33'; g.beginPath(); g.moveTo(-10, -4); g.quadraticCurveTo(-2, -16, 10, -4); g.fill(); g.fillStyle = '#2a1f25'; U.circle(g, -18, -12, 3.5); g.fill(); g.beginPath(); g.moveTo(-25, -13); g.lineTo(-18, -19); g.lineTo(-11, -13); g.fill(); g.fillRect(-20, -10, 4, 8); g.strokeStyle = '#2a1f25'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-17, -6); g.lineTo(-40, 8); g.stroke(); g.beginPath(); g.moveTo(22, -4); g.lineTo(22, -22); g.lineTo(28, -22); g.stroke(); g.fillStyle = '#ffcf7a'; g.fillRect(25, -22, 6, 7); g.restore(); g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, bx + boat.dir * 28, by - 18 + bob, 26, 'rgba(255,200,120,A)', 0.6); U.glow(g, bx + boat.dir * 28, by + 30, 18, 'rgba(255,200,120,A)', 0.3); g.restore(); }
    if (koi) { const u = koi.t / koi.dur, x = U.lerp(koi.x0, koi.x1, u), y = ly + 10 - Math.sin(u * Math.PI) * koi.h, a = Math.atan2(-Math.cos(u * Math.PI) * koi.h * Math.PI, koi.x1 - koi.x0); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ff7a2f'; U.ellipse(g, 0, 0, 11, 4.5); g.fill(); g.fillStyle = '#fff4e6'; U.ellipse(g, 3, -1, 4, 2.5); g.fill(); g.fillStyle = '#ff7a2f'; g.beginPath(); g.moveTo(-9, 0); g.lineTo(-17, -5); g.lineTo(-17, 5); g.fill(); g.restore(); }
    // lamps + fireflies
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const l of lights) U.glow(g, l.x, l.y, l.k === 'win' ? 22 : 30, 'rgba(255,190,110,A)', 0.55 + Math.sin(t * 5 + l.x) * 0.08);
    for (const f of flies) { const b = Math.max(0, Math.sin(t * 2 + f.ph * 3)); if (b > 0.05) U.glow(g, f.x, f.y, 10, 'rgba(220,255,150,A)', b * 0.9); }
    g.restore();
    for (const p of petals) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = 'rgba(250,180,205,.92)'; U.ellipse(g, 0, 0, p.s, p.s * 0.55); g.fill(); g.restore(); }
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power * 0.5; g.strokeStyle = '#fff4ee'; g.lineWidth = 1.5; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const y = m.y - 8 + k * 8; g.beginPath(); g.moveTo(m.x - 22 + k * 4, y); g.quadraticCurveTo(m.x, y - 6 - Math.sin(t * 4 + k) * 3, m.x + 20, y); g.stroke(); } g.restore(); }
  }

  function click(x, y) {
    ripples.push({ x, t: 0, dur: 4, big: true });
    for (let i = 0; i < 26; i++) petals.push({ x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), vx: U.rand(-90, 90), a: Math.random() * TAU, v: U.rand(10, 40), s: U.rand(2.5, 4.5), ph: Math.random() * 6 });
    if (petals.length > 260) petals.splice(0, petals.length - 260);
    E.say(x, y - 10, U.pick(['the bell remembers every ring', 'gong-ratulations, you are enlightened. for a second.', 'that sound was your inbox leaving']), 2.2);
  }
  return { update, draw, click, resize() { makeBg(); terrain.tick(); } };
};

'use strict';
// ZEN GARDEN - side view of a Japanese karst landscape at dusk. Every icon group is a tall misty rock pillar with moss,
// twisted pines, a pagoda, a torii or stone lanterns on top; the pillars rise out of a still lake that mirrors them.
// A cherry tree and a red arched bridge stand on the shore, a waterfall drops into the lake, a sampan drifts by,
// cranes fly over in a V, koi jump, fireflies come out. Cursor = wind (pushes the petals), click = temple bell
// (rings spread over the water). Big event: a golden koi climbs a waterfall and turns into a jade dragon that coils
// through the sky behind the pillars, leaving a soft rain on the lake.
Modes.zen = function (E) {
  const TAU = U.TAU;
  let bg = null, mist = null, cliffs = [], falls = [], lights = [], sun = null, petals = [], flies = [], ripples = [], cranes = null, boat = null, koi = null;
  let quipCool = 6, craneT = 14, koiT = 6, treeAt = null, legend = null, legendT = 60, rain = [];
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
    updLegend(dt);
    if (quipCool < 0 && Math.random() < dt * 0.03) { const l = U.pick(lights.length ? lights : [{ x: W / 2, y: H / 2 }]); E.say(l.x, l.y - 30, U.pick(['breathe in. Ctrl+S. breathe out.', 'the pond has no deadlines', 'inner peace: 87% downloaded', 'the rake teaches patience. and blisters.']), 3.2); quipCool = 25; }
  }

  // ------------------------------------------------------------ big event: the koi that became a dragon
  // A golden koi swims to a waterfall and climbs it; at the top it bursts into light and a long jade dragon rises from
  // behind the pillar, coils through the sky (always BEHIND the pillars that hold the icons) and vanishes into the
  // clouds, leaving a soft rain on the lake.
  const DSEG = 70, DGAP = 19, DK = 1.6; // segments, spacing, thickness scale
  function updLegend(dt) {
    legendT -= dt; const W = E.w, H = E.h, ly = lakeY();
    if (!legend && legendT < 0) { legendT = U.rand(170, 250);
      const f = falls.length ? U.pick(falls) : null, fx = f ? f.x : U.rand(W * 0.2, W * 0.8), top = f ? f.y + 10 : H * 0.35;
      legend = { state: 'swim', t: 0, f, fx, top, kx: fx + (Math.random() < 0.5 ? -1 : 1) * U.rand(160, 260), ky: ly + 14, trail: [], hx: 0, hy: 0, ha: -Math.PI / 2, wp: [], rain: 0, flash: 0, dir: fx < W / 2 ? 1 : -1 };
      legend.kx = U.clamp(legend.kx, 40, W - 40);
      if (quipCool < 0) { E.say(legend.kx, ly - 30, U.pick(['This koi has been training for a thousand years. Today is the day.', 'Up the waterfall? With fins? Bold.', 'Every koi has a dream. This one dreams BIG.']), 3); quipCool = 8; } }
    const L = legend; if (!L) return; L.t += dt; L.flash = Math.max(0, L.flash - dt * 1.2);
    if (L.state === 'swim') { const d = L.fx - L.kx; L.kx += Math.sign(d) * Math.min(Math.abs(d), 60 * dt); if (Math.abs(d) < 2) { L.state = 'climb'; L.t = 0; L.ky = ly; } if (Math.random() < dt * 3) ripples.push({ x: L.kx, t: 0, dur: 1.6, big: false }); }
    else if (L.state === 'climb') { const dur = Math.max(4, (ly - L.top) / 45); const u = Math.min(1, L.t / dur); L.ky = U.lerp(ly, L.top, u - Math.sin(u * 20) * 0.01); L.kx = L.fx + Math.sin(L.t * 9) * 4;
      if (u >= 1) { L.state = 'rise'; L.t = 0; L.flash = 1; L.hx = L.fx; L.hy = L.top - 20; L.ha = -Math.PI / 2; L.rain = 0;
        const dir = L.dir; L.wp = [[L.fx + dir * 80, H * 0.1], [L.fx + dir * W * 0.25, H * 0.05], [L.fx + dir * W * 0.4, H * 0.22], [L.fx + dir * W * 0.55, H * 0.06], [L.fx + dir * W * 0.3, H * 0.04], [L.fx + dir * W * 0.1, H * 0.16], [L.fx - dir * W * 0.1, H * 0.05], [L.fx - dir * W * 0.3, -500]].map(([x, y]) => [U.clamp(x, -200, W + 200), y]);
        if (quipCool < 0) { E.say(L.fx, Math.max(60, L.top - 60), U.pick(['It made it! The koi is a DRAGON now!', 'Told you. Thousand years of leg day. Fin day.', 'Gentlemen, that is a dragon. Bow politely.']), 3); quipCool = 8; } } }
    else if (L.state === 'rise') { // the head steers through its waypoints; the body follows the head's trail
      const [tx, ty] = L.wp[0] || [L.hx, -400], want = Math.atan2(ty - L.hy, tx - L.hx), sp = 190;
      L.ha = U.turn(L.ha, want + Math.sin(L.t * 3) * 0.35, 2.2 * dt); L.hx += Math.cos(L.ha) * sp * dt; L.hy += Math.sin(L.ha) * sp * dt;
      if (L.wp.length && U.dist(L.hx, L.hy, tx, ty) < 90) L.wp.shift();
      L.trail.unshift([L.hx, L.hy]); if (L.trail.length > 700) L.trail.length = 700;
      L.rain = Math.min(1, L.rain + dt * 0.15);
      const tailGone = L.trail.length > 60 && L.trail.every((q, i) => i % 20 || q[1] < -60);
      if ((!L.wp.length && tailGone) || L.t > 40) { L.state = 'rain'; L.t = 0; L.trail = []; } }
    else if (L.state === 'rain') { L.rain = Math.max(0, 1 - L.t / 14); if (L.t > 14) { legend = null; rain = []; return; } }
    // a soft rain while the dragon passes and a while after
    if (L.rain > 0) { if (rain.length < 140 * L.rain) rain.push({ x: Math.random() * W, y: -10, v: U.rand(380, 520) }); for (let i = rain.length - 1; i >= 0; i--) { const r = rain[i]; r.y += r.v * dt; r.x += 30 * dt; if (r.y > ly + U.rand(0, H - ly)) { if (Math.random() < 0.15) ripples.push({ x: r.x, t: 0, dur: 1.2, big: false }); rain.splice(i, 1); } } }
  }
  // body points sampled along the head's trail at a fixed spacing
  function dragonPts(L) {
    const tr = L.trail, out = []; if (tr.length < 2) return out; let acc = 0, k = 0; out.push(tr[0]);
    for (let i = 1; i < tr.length && out.length < DSEG; i++) { const d = U.dist(tr[i][0], tr[i][1], tr[i - 1][0], tr[i - 1][1]); acc += d; while (acc >= DGAP && out.length < DSEG) { acc -= DGAP; out.push(tr[i]); } k = i; }
    void k; return out;
  }
  // the jade dragon: a long FLOWING serpentine body (smoothed spine, dark silhouette + cel bands), rows of small
  // OVERLAPPING scales stamped from a cached sprite with subtle gradient shading, a smooth cream belly, graceful
  // tapered dorsal spines swept back along the ridge, four slim clawed legs with proper paws, an elegant tapered
  // tail, an Eastern head with antlers, a parting jaw, long flowing whiskers and a GLOWING eye. While it rises out
  // of the light it trails golden sparks. No per-frame heavy gradients, no shadowBlur: the scale is a cached sprite.
  const DOUT = '#0c2a20'; // dark outline, shared with the rest of the world
  let dScale = null; // cached scale sprite
  function scaleSprite() {
    if (dScale) return dScale;
    const W = 28, H = 22;
    dScale = U.shared(() => U.cache(W, H, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#7fe0b4'); gr.addColorStop(0.45, '#3fae82'); gr.addColorStop(0.78, '#2a8a66'); gr.addColorStop(1, '#1f6a50');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(W * 0.5, 0.6); g.quadraticCurveTo(W - 1, 0.8, W - 1, H * 0.5); g.quadraticCurveTo(W - 1, H - 2, W * 0.5, H - 1); g.quadraticCurveTo(1, H - 2, 1, H * 0.5); g.quadraticCurveTo(1, 0.8, W * 0.5, 0.6); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(10,38,28,.5)'; g.lineWidth = 1; g.stroke();
      // seam where this scale laps over the one below
      g.strokeStyle = 'rgba(8,30,22,.55)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(2, H - 2.4); g.quadraticCurveTo(W * 0.5, H - 0.5, W - 2, H - 2.4); g.stroke();
      // soft top-left sheen + inner shadow at the belly edge
      g.fillStyle = 'rgba(224,255,240,.4)'; g.beginPath(); g.ellipse(W * 0.34, H * 0.30, W * 0.19, H * 0.15, -0.5, 0, TAU); g.fill();
      g.fillStyle = 'rgba(12,42,32,.45)'; g.beginPath(); g.ellipse(W * 0.5, H * 0.72, W * 0.30, H * 0.12, 0, 0, TAU); g.fill();
    }, true));
    return dScale;
  }
  // smooth closed/open polyline through points (quadratic through midpoints); always begins a new path
  function smoothPath(g, pts, close) {
    const n = pts.length; if (n < 2) return; g.beginPath();
    if (close) { g.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2); for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.closePath(); }
    else { g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < n - 1; i++) { const p = pts[i], q = pts[i + 1]; g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); } g.lineTo(pts[n - 1][0], pts[n - 1][1]); }
  }
  // one graceful TAPERED dorsal spine: slim curved leaf rising off the back (nx,ny = back normal; ux,uy = sweep toward the tail)
  function dSpine(g, x, y, nx, ny, ux, uy, h, w, col, out) {
    const baseLift = 0.4, wl = w * 0.5;
    const cx0 = x + nx * baseLift, cy0 = y + ny * baseLift;
    const ax = cx0 - ux * wl, ay = cy0 - uy * wl, bx = cx0 + ux * wl, by = cy0 + uy * wl; // narrow base
    const tx = cx0 + nx * h + ux * (h * 0.5 + wl), ty = cy0 + ny * h + uy * (h * 0.5 + wl); // sharp swept tip
    g.fillStyle = col;
    g.beginPath(); g.moveTo(ax, ay);
    g.quadraticCurveTo(cx0 + nx * h * 0.5 + ux * wl * 0.4, cy0 + ny * h * 0.5 + uy * wl * 0.4, tx, ty); // outer curve
    g.quadraticCurveTo(cx0 + nx * h * 0.72, cy0 + ny * h * 0.72, bx, by); // inner curve back to the base
    g.closePath(); g.fill();
    g.strokeStyle = out; g.lineWidth = 0.8; g.lineJoin = 'round'; g.stroke();
    // slim highlight rib down the spine
    g.strokeStyle = 'rgba(255,240,200,.5)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(cx0 + nx * 0.5, cy0 + ny * 0.5); g.quadraticCurveTo(cx0 + nx * h * 0.5 + ux * wl * 0.3, cy0 + ny * h * 0.5 + uy * wl * 0.3, tx, ty); g.stroke();
  }
  function drawDragon(g, t) {
    const L = legend;
    if (L.flash > 0) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, L.fx, L.top, 300 * (1.4 - L.flash * 0.4), 'rgba(255,230,150,A)', L.flash); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + t, rr = 60 + (1 - L.flash) * 220; U.glow(g, L.fx + Math.cos(a) * rr, L.top + Math.sin(a) * rr * 0.6, 26, 'rgba(255,220,120,A)', L.flash * 0.8); } g.restore(); } // behind the pillars
    if (L.state !== 'rise') return; const pts = dragonPts(L); const n = pts.length; if (n < 3) return;
    const r = (i) => DK * (4 + 16 * Math.sin(Math.min(1, (i + 3) / (n * 0.35)) * Math.PI / 2) * (1 - i / (DSEG * 1.15)));
    const nrm0 = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = a[0] - b[0], dy = a[1] - b[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; });
    const B = nrm0[Math.min(3, n - 1)][1] < 0 ? 1 : -1, nrm = nrm0.map(([x, y]) => [x * B, y * B]); // +normal = the back, facing up at the head
    const side = (k) => pts.map((p, i) => [p[0] + nrm[i][0] * r(i) * k, p[1] + nrm[i][1] * r(i) * k]);
    const band = (k0, k1) => smoothPath(g, side(k0).concat(side(k1).slice().reverse()), true);
    // a strong reptile leg: muscular thigh, forearm, four-taloned foot, a flame tuft at the elbow. sd = +1 far / -1 near
    const legAt = (li, sd) => { if (!pts[li + 1]) return; const [x, y] = pts[li], a = Math.atan2(nrm[li][1], nrm[li][0]), R = r(li); const bx = x - nrm[li][0] * R * 0.35, by = y - nrm[li][1] * R * 0.35, sw = Math.sin(t * 3 + li) * 0.28;
      const tgx = pts[li + 1][0] - pts[li - 1 < 0 ? 0 : li - 1][0], tgy = pts[li + 1][1] - pts[li - 1 < 0 ? 0 : li - 1][1], ta = Math.atan2(tgy, tgx); // toward the tail
      const ka = a + Math.PI + (sd > 0 ? -0.35 : 0.25) * 1 + sw - Math.sin(ta - a) * 0, kx = bx + Math.cos(ka) * 15 * DK, ky = by + Math.sin(ka) * 15 * DK;
      const fa = ka + 0.9 * (Math.sin(ta - ka) >= 0 ? -1 : 1), fx = kx + Math.cos(fa) * 12 * DK, fy = ky + Math.sin(fa) * 12 * DK;
      const far = sd > 0, C = far ? '#1f6a50' : '#34a37c', C2 = far ? '#174e3b' : '#2a8a66';
      g.lineCap = 'round'; g.lineJoin = 'round';
      // tapered limb segments: a muscular thigh swelling out of the body, a slimmer shin
      const seg = (x0, y0, x1, y1, w0, w1, fill) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, px = -dy / l, py = dx / l, bul = (w0 + w1) * 0.25;
        g.beginPath(); g.moveTo(x0 + px * w0, y0 + py * w0); g.quadraticCurveTo((x0 + x1) / 2 + px * (w0 + w1) / 2 + px * bul, (y0 + y1) / 2 + py * (w0 + w1) / 2 + py * bul, x1 + px * w1, y1 + py * w1);
        g.arc(x1, y1, w1, Math.atan2(py, px), Math.atan2(-py, -px)); g.quadraticCurveTo((x0 + x1) / 2 - px * (w0 + w1) / 2, (y0 + y1) / 2 - py * (w0 + w1) / 2, x0 - px * w0, y0 - py * w0); g.closePath();
        g.fillStyle = fill; g.fill(); g.strokeStyle = DOUT; g.lineWidth = 1; g.stroke(); };
      seg(kx, ky, fx, fy, 3.2 * DK, 2.2 * DK, C2);
      seg(bx, by, kx, ky, 5.5 * DK, 3.4 * DK, C);
      g.fillStyle = 'rgba(200,255,225,.22)'; U.ellipse(g, U.lerp(bx, kx, 0.4), U.lerp(by, ky, 0.4), 3 * DK, 1.6 * DK, Math.atan2(ky - by, kx - bx)); g.fill(); // muscle sheen
      // flame tuft streaming back from the elbow
      g.fillStyle = far ? '#a83222' : '#d9452b'; for (let q = 0; q < 3; q++) { const qa = ta + Math.PI * 0.0 + (q - 1) * 0.35, L = (7 + q * 2) * DK; g.beginPath(); g.moveTo(kx, ky); g.quadraticCurveTo(kx + Math.cos(qa + 0.5) * L * 0.6, ky + Math.sin(qa + 0.5) * L * 0.6, kx + Math.cos(qa) * L, ky + Math.sin(qa) * L); g.quadraticCurveTo(kx + Math.cos(qa - 0.2) * L * 0.4, ky + Math.sin(qa - 0.2) * L * 0.4, kx, ky); g.fill(); }
      // the foot: palm + four curved talons fanned forward
      g.save(); g.translate(fx, fy); g.rotate(fa);
      g.fillStyle = C2; g.strokeStyle = DOUT; g.lineWidth = 0.9; U.ellipse(g, 1.5 * DK, 0, 3.6 * DK, 3 * DK); g.fill(); g.stroke();
      for (let c = 0; c < 4; c++) { const ca = -0.75 + c * 0.5, cx0 = Math.cos(ca) * 3 * DK + 1.5 * DK, cy0 = Math.sin(ca) * 3 * DK;
        g.strokeStyle = DOUT; g.lineWidth = 2.6 * DK; g.beginPath(); g.moveTo(cx0, cy0); g.quadraticCurveTo(cx0 + Math.cos(ca) * 3.5 * DK, cy0 + Math.sin(ca) * 3.5 * DK, cx0 + Math.cos(ca + 0.7) * 5.5 * DK, cy0 + Math.sin(ca + 0.7) * 5.5 * DK); g.stroke();
        g.strokeStyle = '#f6e6b8'; g.lineWidth = 1.4 * DK; g.stroke(); }
      g.restore(); };
    // golden sparks shed while it climbs
    g.save(); g.globalCompositeOperation = 'lighter'; for (let k = 0; k < 10; k++) { const i = Math.min(n - 1, 6 + k * 5), q = (t * 0.8 + k * 0.37) % 1; if (!pts[i]) break; U.glow(g, pts[i][0] + Math.sin(k * 7) * 20, pts[i][1] + q * 40, 7 * DK, 'rgba(255,210,110,A)', 0.6 * (1 - q)); } g.restore();
    for (const li of [12, 40]) legAt(li, 1); // far legs
    // ---- dorsal crest: ONE continuous flowing fin of swept-back flame spines joined by membrane, tallest behind the head
    { const top = side(0.92), tips = [], bases = [];
      for (let i = 2; i < n - 5; i += 2) { const [x, y] = top[i], R = r(i), nx = nrm[i][0], ny = nrm[i][1], sx = pts[i + 2][0] - pts[i][0], sy = pts[i + 2][1] - pts[i][1], sl = Math.hypot(sx, sy) || 1;
        const h = Math.max(3, R * 1.05) * (1 - (i / n) * 0.5) * (1 + Math.sin(t * 3.2 - i * 0.35) * 0.1);
        bases.push([x, y]); tips.push([x + nx * h + sx / sl * h * 0.75, y + ny * h + sy / sl * h * 0.75]); }
      if (bases.length > 1) {
        const fin = () => { g.beginPath(); g.moveTo(bases[0][0], bases[0][1]); for (let k = 0; k < tips.length; k++) { const b0 = bases[k], b1 = bases[k + 1] || bases[k], tp = tips[k]; g.quadraticCurveTo((b0[0] + tp[0]) / 2 - (tp[0] - b0[0]) * 0.15, (b0[1] + tp[1]) / 2 - (tp[1] - b0[1]) * 0.15, tp[0], tp[1]); g.quadraticCurveTo((tp[0] + b1[0]) / 2, (tp[1] + b1[1]) / 2, b1[0], b1[1]); } for (let k = bases.length - 1; k >= 0; k--) g.lineTo(bases[k][0], bases[k][1]); g.closePath(); }; // back along the spine, never across a bend
        g.fillStyle = '#c63a24'; fin(); g.fill(); g.strokeStyle = '#6e1a10'; g.lineWidth = 1; g.stroke();
        g.save(); fin(); g.clip(); g.strokeStyle = 'rgba(255,170,80,.75)'; g.lineWidth = 1.2; g.beginPath(); for (let k = 0; k < tips.length; k++) { g.moveTo(bases[k][0], bases[k][1]); g.lineTo(tips[k][0], tips[k][1]); } g.stroke(); // spine rays
        g.fillStyle = 'rgba(255,150,70,.35)'; g.beginPath(); for (let k = 0; k < bases.length; k++) { const b = bases[k], tp = tips[Math.min(k, tips.length - 1)]; k ? g.lineTo(U.lerp(b[0], tp[0], 0.35), U.lerp(b[1], tp[1], 0.35)) : g.moveTo(b[0], b[1]); } for (let k = bases.length - 1; k >= 0; k--) g.lineTo(bases[k][0], bases[k][1]); g.fill(); g.restore(); } } // warm membrane glow near the back
    // ---- body: dark outline, jade flank, lighter back
    g.lineJoin = 'round';
    g.fillStyle = '#1b5e47'; band(1, -1); g.fill(); g.strokeStyle = DOUT; g.lineWidth = 1.7; g.stroke();
    g.fillStyle = '#2a8a66'; band(0.95, -0.55); g.fill();
    g.fillStyle = '#3fae84'; band(0.9, 0.25); g.fill();
    // ---- scales: overlapping crescent rows whose free edge points down the body (like a carp's), lighter on the back
    for (const [k, dark, lite] of [[0.62, 'rgba(14,60,42,.7)', 'rgba(190,255,220,.35)'], [0.28, 'rgba(12,54,38,.65)', 'rgba(170,240,205,.28)'], [-0.06, 'rgba(10,46,32,.6)', 'rgba(150,225,190,.22)'], [-0.38, 'rgba(10,42,30,.55)', null]]) {
      const dk = new Path2D(), lt = new Path2D();
      for (let i = 1 + (k < 0.3 && k > 0 ? 1 : 0) % 2; i < n - 3; i += 2) { const [x, y] = pts[i], R = r(i); if (R < 5) continue;
        const ux = pts[i + 1][0] - pts[i - 1][0], uy = pts[i + 1][1] - pts[i - 1][1], rot = Math.atan2(uy, ux), sw = R * 0.32, sh = R * 0.3;
        const cx = x + nrm[i][0] * R * k, cy = y + nrm[i][1] * R * k;
        dk.moveTo(cx + Math.cos(rot - Math.PI / 2) * sh, cy + Math.sin(rot - Math.PI / 2) * sh); dk.ellipse(cx, cy, sw, sh, rot, -Math.PI / 2, Math.PI / 2);
        if (lite) { lt.moveTo(cx + Math.cos(rot - 1.2) * sw * 0.7, cy + Math.sin(rot - 1.2) * sh * 0.7); lt.ellipse(cx, cy, sw * 0.7, sh * 0.7, rot, -1.2, -0.2); } }
      g.lineCap = 'round'; g.strokeStyle = dark; g.lineWidth = 1.3; g.stroke(dk); if (lite) { g.strokeStyle = lite; g.lineWidth = 1.1; g.stroke(lt); } }
    // ---- belly: one continuous cream band of overlapping plates along the underside
    g.fillStyle = '#ecd395'; band(-0.5, -0.97); g.fill();
    g.fillStyle = 'rgba(255,248,215,.5)'; band(-0.56, -0.72); g.fill();
    g.strokeStyle = 'rgba(150,110,45,.6)'; g.lineWidth = 1; g.beginPath();
    for (let i = 2; i < n - 3; i += 2) { const [x, y] = pts[i], R = r(i), nx = -nrm[i][0], ny = -nrm[i][1]; if (R < 5) continue; const ux = pts[i + 1][0] - pts[i - 1][0], uy = pts[i + 1][1] - pts[i - 1][1], ul = Math.hypot(ux, uy) || 1, bow = R * 0.18;
      const ax = x + nx * R * 0.52, ay = y + ny * R * 0.52, bx2 = x + nx * R * 0.95, by2 = y + ny * R * 0.95; g.moveTo(ax, ay); g.quadraticCurveTo((ax + bx2) / 2 + ux / ul * bow, (ay + by2) / 2 + uy / ul * bow, bx2, by2); }
    g.stroke();
    // light along the back edge
    g.strokeStyle = 'rgba(190,255,220,.35)'; g.lineWidth = 1.2; const sp = side(0.9); g.beginPath(); sp.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    // ---- tail: a flowing flame plume
    { const [x, y] = pts[n - 1], [px, py] = pts[n - 3], a = Math.atan2(y - py, x - px), sw = Math.sin(t * 4) * 0.3; g.save(); g.translate(x, y); g.rotate(a); g.lineJoin = 'round';
      for (const [sd, col, L] of [[-1, '#a83222', 20], [1, '#c63a24', 22], [0, '#e8683a', 26]]) { g.fillStyle = col; g.strokeStyle = '#6e1a10'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-2 * DK, 0); g.bezierCurveTo(6 * DK, sd * 7 * DK + sw * 5, 14 * DK, sd * 8 * DK - sw * 4, L * DK, sd * 5 * DK + sw * 8); g.quadraticCurveTo(10 * DK, sd * 2 * DK, -2 * DK, 0); g.closePath(); g.fill(); g.stroke(); }
      g.restore(); }
    for (const li of [10, 38]) legAt(li, -1); // near legs
    // ---- head: long snout, heavy brow, branching antlers, flame mane, beard, open jaw, whiskers
    const [hx, hy] = pts[0], [nx2, ny2] = pts[2], a = Math.atan2(hy - ny2, hx - nx2), fl = Math.cos(a) >= 0 ? 1 : -1;
    g.save(); g.translate(hx, hy); g.rotate(a); g.scale(DK * 1.15, DK * 1.15 * fl); g.lineCap = 'round'; g.lineJoin = 'round';
    // flame mane streaming back
    for (let k = 0; k < 7; k++) { const w = Math.sin(t * 3 + k) * 3, y0 = -10 + k * 3.2; g.fillStyle = k % 2 ? '#c63a24' : '#e0583a'; g.beginPath(); g.moveTo(-2, y0); g.bezierCurveTo(-12, y0 - 8 + w, -24, y0 - 2 + w, -36 - k, y0 + 2 + w * 1.4); g.quadraticCurveTo(-20, y0 + 4, -4, y0 + 4); g.closePath(); g.fill(); }
    // branching antlers
    for (const o of [0, 6]) { const c = o ? '#c9a24a' : '#f0cd6a'; g.strokeStyle = DOUT; g.lineWidth = 4.2; g.beginPath(); g.moveTo(-2 + o, -13); g.quadraticCurveTo(-10 + o, -24, -24 + o, -30); g.moveTo(-10 + o, -22); g.quadraticCurveTo(-8 + o, -30, -12 + o, -34); g.moveTo(-17 + o, -27); g.lineTo(-20 + o, -36); g.stroke(); g.strokeStyle = c; g.lineWidth = 2.6; g.stroke(); }
    // lower jaw (opens and closes) with fangs and a gold beard under the chin
    const jaw = 0.12 + Math.max(0, Math.sin(t * 1.8)) * 0.22;
    g.save(); g.rotate(jaw);
    g.fillStyle = '#e8b84a'; for (let k = 0; k < 4; k++) { const w = Math.sin(t * 2.5 + k) * 2; g.beginPath(); g.moveTo(4 + k * 5, 12); g.quadraticCurveTo(2 + k * 5, 20 + w, -2 + k * 4, 26 + k * 1.5 + w); g.quadraticCurveTo(6 + k * 5, 18, 8 + k * 5, 12); g.fill(); } // beard
    g.fillStyle = '#1b5e47'; g.strokeStyle = DOUT; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-4, 5); g.quadraticCurveTo(16, 10, 33, 8); g.lineTo(32, 13); g.quadraticCurveTo(14, 18, -6, 12); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#7a1f24'; g.beginPath(); g.moveTo(-2, 6); g.quadraticCurveTo(16, 10, 31, 8.5); g.quadraticCurveTo(14, 12, -2, 9); g.closePath(); g.fill(); // mouth
    g.fillStyle = '#fff6e0'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(10 + k * 6, 9); g.lineTo(12 + k * 6, 5); g.lineTo(14 + k * 6, 9); g.fill(); }
    g.restore();
    // skull + snout: rounded cranium, long muzzle ending in a bulbous nose
    const skull = () => { g.beginPath(); g.moveTo(-12, 2); g.bezierCurveTo(-12, -12, -2, -19, 10, -15); g.bezierCurveTo(20, -12, 28, -11, 34, -10); g.bezierCurveTo(40, -9, 42, -2, 38, 3); g.quadraticCurveTo(26, 6, 14, 6); g.quadraticCurveTo(2, 9, -8, 10); g.quadraticCurveTo(-13, 7, -12, 2); g.closePath(); };
    { const hg = g.createLinearGradient(0, -16, 0, 8); hg.addColorStop(0, '#4cc093'); hg.addColorStop(0.5, '#2a8a66'); hg.addColorStop(1, '#1b5e47'); g.fillStyle = hg; skull(); g.fill(); g.strokeStyle = DOUT; g.lineWidth = 1.2; g.stroke(); }
    g.save(); skull(); g.clip(); g.strokeStyle = 'rgba(12,54,38,.55)'; g.lineWidth = 0.9; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(-6 + k * 5, -4 + (k % 2) * 3, 3, 2.6, 0, -Math.PI / 2, Math.PI / 2); g.stroke(); } g.restore(); // cheek scales
    g.fillStyle = '#f2dfa0'; g.beginPath(); g.moveTo(8, 4); g.quadraticCurveTo(24, 5, 38, 2.5); g.quadraticCurveTo(24, 7.5, 8, 6.5); g.closePath(); g.fill(); // upper lip
    g.fillStyle = '#fff6e0'; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(14 + k * 7, 5); g.lineTo(16 + k * 7, 9); g.lineTo(18 + k * 7, 5); g.fill(); } g.beginPath(); g.moveTo(30, 4); g.lineTo(31.5, 11); g.lineTo(33.5, 3.5); g.fill(); // upper teeth + fang
    g.strokeStyle = '#1b5e47'; g.lineWidth = 1.4; g.beginPath(); g.arc(36, -5, 2.4, 0.6, 4.6); g.stroke(); // curled nostril
    g.fillStyle = 'rgba(200,255,225,.4)'; g.beginPath(); g.moveTo(10, -14); g.bezierCurveTo(20, -12, 28, -11, 34, -9.5); g.quadraticCurveTo(22, -10, 10, -11.5); g.closePath(); g.fill(); // snout highlight
    g.fillStyle = '#d9452b'; g.strokeStyle = '#6e1a10'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(2, -10); g.quadraticCurveTo(10, -19, 21, -11); g.quadraticCurveTo(14, -12, 6, -7); g.closePath(); g.fill(); g.stroke(); // heavy brow
    // GLOWING eye: cached additive halo + warm iris + slit pupil + catchlight
    g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 12, -7, 9.5, 'rgba(255,215,110,A)', 0.55); g.restore();
    g.fillStyle = '#ffe08a'; U.ellipse(g, 12, -7, 3.7, 2.6, -0.1); g.fill(); g.fillStyle = '#1a1a1a'; U.ellipse(g, 12.5, -7, 1.0, 2.3); g.fill(); g.fillStyle = '#fff'; U.circle(g, 11.3, -8.1, 0.8); g.fill();
    // long flowing whiskers from the nose
    g.strokeStyle = '#f2c14e'; g.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const w1 = Math.sin(t * 3 + sd) * 6, w2 = Math.sin(t * 2.4 + sd) * 8, w3 = Math.sin(t * 2 + sd) * 6;
      g.lineWidth = 1.4; g.beginPath(); g.moveTo(36, sd * 2 - 2); g.bezierCurveTo(50, sd * 8 + w1, 36, sd * 24, 52, sd * 32 + w2); g.bezierCurveTo(60, sd * 38, 48, sd * 46, 58, sd * 52 + w3); g.stroke();
      g.lineWidth = 1.0; g.beginPath(); g.moveTo(35, sd * 4 - 2); g.quadraticCurveTo(46, sd * 14 + w1 * 0.5, 51, sd * 24 + w2 * 0.5); g.stroke();
    }
    g.restore();
  }

  function drawLegendFront(g, t) {
    const L = legend, W = E.w, H = E.h, ly = lakeY();
    if (L.state === 'swim' || L.state === 'climb') { // the golden koi (on the lake, then up the falling water)
      const up = L.state === 'climb'; g.save(); g.translate(L.kx, L.ky); g.rotate(up ? -Math.PI / 2 + Math.sin(t * 9) * 0.25 : (L.fx > L.kx ? 0 : Math.PI)); const sw = Math.sin(t * 14) * 0.4;
      if (!up) { g.globalAlpha = 0.8; g.scale(1, 0.55); }
      g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, 0, 0, 26, 'rgba(255,200,80,A)', 0.5); g.restore();
      g.fillStyle = '#f2a03a'; U.ellipse(g, 0, 0, 13, 5.5); g.fill(); g.fillStyle = '#fff3dc'; U.ellipse(g, 3, -1.5, 5, 2.4); g.fill();
      g.fillStyle = '#e8702a'; g.save(); g.translate(-12, 0); g.rotate(sw); g.beginPath(); g.moveTo(0, 0); g.lineTo(-9, -6); g.lineTo(-7, 0); g.lineTo(-9, 6); g.closePath(); g.fill(); g.restore();
      g.fillStyle = '#111'; U.circle(g, 9, -1.5, 1); g.fill(); g.restore();
      if (up && Math.random() < 0.5) { g.fillStyle = 'rgba(255,255,255,.7)'; U.circle(g, L.kx + U.rand(-8, 8), L.ky + U.rand(4, 14), 1.6); g.fill(); } }
    if (L.flash > 0.5) { g.save(); g.globalCompositeOperation = 'lighter'; U.glow(g, L.fx, L.top, 36, 'rgba(255,240,190,A)', (L.flash - 0.5) * 2); g.restore(); }
    if (rain.length) { g.save(); g.strokeStyle = 'rgba(232,232,255,.5)'; g.lineWidth = 1.3; g.beginPath(); for (const r of rain) { g.moveTo(r.x, r.y); g.lineTo(r.x - 1.5, r.y - 12); } g.stroke(); g.restore(); }
  }
  function draw(g) {
    const W = E.w, H = E.h, t = E.time, m = E.mouse, ly = lakeY();
    g.drawImage(bg, 0, 0, W, H);
    if (cranes) { for (let i = 0; i < 7; i++) { const row = Math.ceil(i / 2), side = i % 2 ? -1 : 1, x = cranes.x - cranes.dir * row * 34, y = cranes.y + (i ? side * row * 18 : 0), f = Math.sin(cranes.ph + i * 0.6); g.save(); g.translate(x, y); g.scale(cranes.dir, 1); g.strokeStyle = '#2a2236'; g.lineWidth = 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(12, 0); g.stroke(); g.fillStyle = '#f4ece6'; g.beginPath(); g.moveTo(-4, 0); g.lineTo(2, -12 * f); g.lineTo(6, 0); g.fill(); g.beginPath(); g.moveTo(-4, 0); g.lineTo(2, 12 * f * 0.6); g.lineTo(6, 0); g.fill(); g.fillStyle = '#c0392b'; g.fillRect(11, -1.5, 3, 2.5); g.restore(); } }
    if (legend) drawDragon(g, t);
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
    if (legend) drawLegendFront(g, t);
    for (const p of petals) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = 'rgba(250,180,205,.92)'; U.ellipse(g, 0, 0, p.s, p.s * 0.55); g.fill(); g.restore(); }
    if (m.power > 0.05) { g.save(); g.globalAlpha = m.power * 0.5; g.strokeStyle = '#fff4ee'; g.lineWidth = 1.5; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { const y = m.y - 8 + k * 8; g.beginPath(); g.moveTo(m.x - 22 + k * 4, y); g.quadraticCurveTo(m.x, y - 6 - Math.sin(t * 4 + k) * 3, m.x + 20, y); g.stroke(); } g.restore(); }
  }

  function click(x, y) {
    ripples.push({ x, t: 0, dur: 4, big: true });
    for (let i = 0; i < 26; i++) petals.push({ x: x + U.rand(-20, 20), y: y + U.rand(-20, 20), vx: U.rand(-90, 90), a: Math.random() * TAU, v: U.rand(10, 40), s: U.rand(2.5, 4.5), ph: Math.random() * 6 });
    if (petals.length > 260) petals.splice(0, petals.length - 260);
    E.say(x, y - 10, U.pick(['the bell remembers every ring', 'gong-ratulations, you are enlightened. for a second.', 'that sound was your inbox leaving']), 2.2);
  }
  return { dbg: () => ({ legend, falls, summon(k) { if (k === 'dragon') legendT = 0; } }), update, draw, click, resize() { makeBg(); terrain.tick(); } };
};
